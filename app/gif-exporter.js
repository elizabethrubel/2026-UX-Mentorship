/* ==========================================================================
   Zero-Dependency Client-Side Animated GIF89a Exporter
   Renders frame-accurate SVG motion (multi-state morphs + CSS reveal/orbit
   choreography) to crisp, delta-compressed animated GIFs right in the browser.
   ========================================================================== */

(function () {
  const BG_HEX = "#211c18";

  /* ------------------------------------------------------------------------
     1. Exact Cubic-Bezier Easing (matches styles.css editorial curve)
     ------------------------------------------------------------------------ */
  function makeCubicBezier(p1x, p1y, p2x, p2y) {
    const cx = 3 * p1x;
    const bx = 3 * (p2x - p1x) - cx;
    const ax = 1 - cx - bx;
    const cy = 3 * p1y;
    const by = 3 * (p2y - p1y) - cy;
    const ay = 1 - cy - by;
    const sampleX = (t) => ((ax * t + bx) * t + cx) * t;
    const sampleY = (t) => ((ay * t + by) * t + cy) * t;
    const derivX = (t) => (3 * ax * t + 2 * bx) * t + cx;
    return function (x) {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 6; i++) {
        const dx = sampleX(t) - x;
        if (Math.abs(dx) < 1e-4) break;
        const d = derivX(t);
        if (Math.abs(d) < 1e-6) break;
        t -= dx / d;
      }
      t = Math.max(0, Math.min(1, t));
      return sampleY(t);
    };
  }

  const EASE_EDITORIAL = makeCubicBezier(0.22, 1, 0.36, 1);

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function hexToRgb(hex) {
    const h = hex.replace("#", "");
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
    ];
  }

  function lerpHex(hexA, hexB, t) {
    const [r1, g1, b1] = hexToRgb(hexA);
    const [r2, g2, b2] = hexToRgb(hexB);
    const r = Math.round(r1 + (r2 - r1) * t);
    const g = Math.round(g1 + (g2 - g1) * t);
    const b = Math.round(b1 + (b2 - b1) * t);
    return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
  }

  /* ------------------------------------------------------------------------
     2. Median-Cut 255-Color Adaptive Palette Quantizer (index 255 = transparent)
     ------------------------------------------------------------------------ */
  function buildAdaptivePalette(sampleImageDatas) {
    // 5-bit per channel histogram (32,768 buckets)
    const hist = new Uint32Array(32768);
    const sumR = new Float64Array(32768);
    const sumG = new Float64Array(32768);
    const sumB = new Float64Array(32768);

    for (let f = 0; f < sampleImageDatas.length; f++) {
      const data = sampleImageDatas[f];
      // Sample every 2nd pixel for speed while catching thin strokes and AA text
      for (let i = 0; i < data.length; i += 8) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
        hist[key]++;
        sumR[key] += r;
        sumG[key] += g;
        sumB[key] += b;
      }
    }

    const entries = [];
    for (let k = 0; k < 32768; k++) {
      const c = hist[k];
      if (c > 0) {
        entries.push({
          r: Math.round(sumR[k] / c),
          g: Math.round(sumG[k] / c),
          b: Math.round(sumB[k] / c),
          count: c,
        });
      }
    }

    const MAX_COLORS = 255; // Reserve 255 for frame-delta transparency
    if (entries.length <= MAX_COLORS) {
      const palette = new Uint8Array(256 * 3);
      for (let i = 0; i < entries.length; i++) {
        palette[i * 3] = entries[i].r;
        palette[i * 3 + 1] = entries[i].g;
        palette[i * 3 + 2] = entries[i].b;
      }
      return { palette, colorCount: Math.max(1, entries.length) };
    }

    function makeBox(list) {
      let minR = 255, maxR = 0, minG = 255, maxG = 0, minB = 255, maxB = 0;
      let total = 0;
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        if (e.r < minR) minR = e.r;
        if (e.r > maxR) maxR = e.r;
        if (e.g < minG) minG = e.g;
        if (e.g > maxG) maxG = e.g;
        if (e.b < minB) minB = e.b;
        if (e.b > maxB) maxB = e.b;
        total += e.count;
      }
      const dR = maxR - minR;
      const dG = maxG - minG;
      const dB = maxB - minB;
      const span = Math.max(dR, dG, dB);
      return { list, dR, dG, dB, span, total };
    }

    const boxes = [makeBox(entries)];
    while (boxes.length < MAX_COLORS) {
      // Pick splittable box with highest perceptual priority (span * log(count))
      let bestIdx = -1;
      let bestScore = -1;
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i];
        if (b.list.length < 2 || b.span === 0) continue;
        const score = b.span * Math.log2(b.total + 2);
        if (score > bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }
      if (bestIdx === -1) break;
      const box = boxes.splice(bestIdx, 1)[0];
      const axis = box.dR >= box.dG && box.dR >= box.dB ? "r" : box.dG >= box.dB ? "g" : "b";
      box.list.sort((a, b) => a[axis] - b[axis]);

      // Split near weighted median (always leaving at least 1 entry per side)
      const half = box.total / 2;
      let acc = 0;
      let split = 1;
      for (let i = 0; i < box.list.length - 1; i++) {
        acc += box.list[i].count;
        split = i + 1;
        if (acc >= half) break;
      }
      boxes.push(makeBox(box.list.slice(0, split)));
      boxes.push(makeBox(box.list.slice(split)));
    }

    const palette = new Uint8Array(256 * 3);
    const colorCount = Math.min(MAX_COLORS, boxes.length);
    for (let i = 0; i < colorCount; i++) {
      const list = boxes[i].list;
      let rSum = 0, gSum = 0, bSum = 0, wSum = 0;
      for (let j = 0; j < list.length; j++) {
        const e = list[j];
        rSum += e.r * e.count;
        gSum += e.g * e.count;
        bSum += e.b * e.count;
        wSum += e.count;
      }
      palette[i * 3] = Math.round(rSum / wSum);
      palette[i * 3 + 1] = Math.round(gSum / wSum);
      palette[i * 3 + 2] = Math.round(bSum / wSum);
    }
    return { palette, colorCount };
  }

  function createColorMapper(palette, colorCount) {
    const cache = new Int16Array(32768);
    cache.fill(-1);
    return function mapRgbaToIndices(rgba, out) {
      const n = out.length;
      for (let i = 0, p = 0; i < n; i++, p += 4) {
        const r = rgba[p];
        const g = rgba[p + 1];
        const b = rgba[p + 2];
        const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
        let idx = cache[key];
        if (idx === -1) {
          let best = 0;
          let bestDist = Infinity;
          for (let c = 0; c < colorCount; c++) {
            const dr = r - palette[c * 3];
            const dg = g - palette[c * 3 + 1];
            const db = b - palette[c * 3 + 2];
            const dist = dr * dr * 2 + dg * dg * 4 + db * db;
            if (dist < bestDist) {
              bestDist = dist;
              best = c;
              if (dist === 0) break;
            }
          }
          cache[key] = best;
          idx = best;
        }
        out[i] = idx;
      }
    };
  }

  /* ------------------------------------------------------------------------
     3. GIF89a + Variable-Width LZW Encoder (supports delta-transparency)
     ------------------------------------------------------------------------ */
  class ByteBuffer {
    constructor(initialCapacity = 65536) {
      this.buf = new Uint8Array(initialCapacity);
      this.len = 0;
    }
    ensure(extra) {
      if (this.len + extra <= this.buf.length) return;
      let nextCap = this.buf.length * 2;
      while (nextCap < this.len + extra) nextCap *= 2;
      const next = new Uint8Array(nextCap);
      next.set(this.buf.subarray(0, this.len));
      this.buf = next;
    }
    writeByte(b) {
      this.ensure(1);
      this.buf[this.len++] = b & 0xff;
    }
    writeU16(v) {
      this.ensure(2);
      this.buf[this.len++] = v & 0xff;
      this.buf[this.len++] = (v >> 8) & 0xff;
    }
    writeBytes(arr) {
      this.ensure(arr.length);
      this.buf.set(arr, this.len);
      this.len += arr.length;
    }
    writeAscii(str) {
      this.ensure(str.length);
      for (let i = 0; i < str.length; i++) {
        this.buf[this.len++] = str.charCodeAt(i);
      }
    }
    toUint8Array() {
      return this.buf.subarray(0, this.len);
    }
  }

  // Fast open-addressed hash table LZW encoder (minCodeSize = 8)
  const LZW_HASH_SIZE = 8192;
  const LZW_HASH_MASK = LZW_HASH_SIZE - 1;

  function encodeLzw(indices, out) {
    const minCodeSize = 8;
    const clearCode = 256;
    const eoiCode = 257;
    out.writeByte(minCodeSize);

    const keys = new Int32Array(LZW_HASH_SIZE);
    const vals = new Int16Array(LZW_HASH_SIZE);
    keys.fill(-1);

    let nextCode = eoiCode + 1;
    let codeSize = minCodeSize + 1;
    let maxCode = 1 << codeSize;

    const block = new Uint8Array(255);
    let blockLen = 0;
    let bitAcc = 0;
    let bitCount = 0;

    function flushBlock() {
      if (blockLen > 0) {
        out.writeByte(blockLen);
        out.writeBytes(block.subarray(0, blockLen));
        blockLen = 0;
      }
    }

    function emit(code) {
      bitAcc |= code << bitCount;
      bitCount += codeSize;
      while (bitCount >= 8) {
        block[blockLen++] = bitAcc & 0xff;
        bitAcc >>= 8;
        bitCount -= 8;
        if (blockLen === 255) flushBlock();
      }
    }

    emit(clearCode);
    if (indices.length === 0) {
      emit(eoiCode);
      if (bitCount > 0) {
        block[blockLen++] = bitAcc & 0xff;
      }
      flushBlock();
      out.writeByte(0);
      return;
    }

    let prefix = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const key = (prefix << 8) | k;
      let slot = ((key * 2654435761) >>> 19) & LZW_HASH_MASK;
      let found = -1;
      while (keys[slot] !== -1) {
        if (keys[slot] === key) {
          found = vals[slot];
          break;
        }
        slot = (slot + 1) & LZW_HASH_MASK;
      }
      if (found !== -1) {
        prefix = found;
      } else {
        emit(prefix);
        if (nextCode < 4096) {
          keys[slot] = key;
          vals[slot] = nextCode++;
          if (nextCode > maxCode && codeSize < 12) {
            codeSize++;
            maxCode = 1 << codeSize;
          }
        } else {
          emit(clearCode);
          keys.fill(-1);
          nextCode = eoiCode + 1;
          codeSize = minCodeSize + 1;
          maxCode = 1 << codeSize;
        }
        prefix = k;
      }
    }
    emit(prefix);
    emit(eoiCode);
    if (bitCount > 0) {
      block[blockLen++] = bitAcc & 0xff;
    }
    flushBlock();
    out.writeByte(0); // Block terminator
  }

  function encodeGif89a(width, height, framesRgba, delaysCs) {
    // Sample up to 5 evenly-spaced frames for adaptive palette generation
    const sampleCount = Math.min(5, framesRgba.length);
    const samples = [];
    for (let i = 0; i < sampleCount; i++) {
      const idx = Math.round((i * (framesRgba.length - 1)) / Math.max(1, sampleCount - 1));
      samples.push(framesRgba[idx]);
    }
    const { palette, colorCount } = buildAdaptivePalette(samples);
    const mapFrame = createColorMapper(palette, colorCount);

    const out = new ByteBuffer(Math.max(131072, width * height));
    // Header
    out.writeAscii("GIF89a");
    // Logical Screen Descriptor
    out.writeU16(width);
    out.writeU16(height);
    out.writeByte(0xf7); // Global Color Table = 1, Color Res = 7, Sort = 0, Size = 7 (256 colors)
    out.writeByte(0);    // Background Color Index
    out.writeByte(0);    // Pixel Aspect Ratio
    // Global Color Table (768 bytes)
    out.writeBytes(palette);
    // NETSCAPE2.0 Infinite Looping Application Extension
    out.writeBytes([0x21, 0xff, 0x0b]);
    out.writeAscii("NETSCAPE2.0");
    out.writeBytes([0x03, 0x01, 0x00, 0x00, 0x00]);

    const TRANSPARENT = 255;
    let prevIndices = null;
    const currIndices = new Uint8Array(width * height);

    for (let f = 0; f < framesRgba.length; f++) {
      mapFrame(framesRgba[f], currIndices);
      const delay = Math.max(2, Math.round(delaysCs[f] || 6));

      if (f === 0 || !prevIndices) {
        // Graphic Control Extension (no transparency on frame 0, disposal = 1 keep)
        out.writeBytes([0x21, 0xf9, 0x04, 0x04]);
        out.writeU16(delay);
        out.writeByte(0);
        out.writeByte(0);
        // Image Descriptor (full frame)
        out.writeByte(0x2c);
        out.writeU16(0);
        out.writeU16(0);
        out.writeU16(width);
        out.writeU16(height);
        out.writeByte(0);
        encodeLzw(currIndices, out);
        prevIndices = new Uint8Array(currIndices);
      } else {
        // Compute tight dirty rectangle of changed pixels
        let minX = width, maxX = -1, minY = height, maxY = -1;
        for (let y = 0; y < height; y++) {
          const rowOff = y * width;
          for (let x = 0; x < width; x++) {
            const p = rowOff + x;
            if (currIndices[p] !== prevIndices[p]) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        if (maxX < minX) {
          // Identical frame — emit 1×1 transparent no-op with desired delay
          out.writeBytes([0x21, 0xf9, 0x04, 0x05]);
          out.writeU16(delay);
          out.writeByte(TRANSPARENT);
          out.writeByte(0);
          out.writeByte(0x2c);
          out.writeU16(0);
          out.writeU16(0);
          out.writeU16(1);
          out.writeU16(1);
          out.writeByte(0);
          encodeLzw(new Uint8Array([TRANSPARENT]), out);
        } else {
          const subW = maxX - minX + 1;
          const subH = maxY - minY + 1;
          const sub = new Uint8Array(subW * subH);
          for (let y = 0; y < subH; y++) {
            const srcRow = (minY + y) * width + minX;
            const dstRow = y * subW;
            for (let x = 0; x < subW; x++) {
              const cVal = currIndices[srcRow + x];
              const pVal = prevIndices[srcRow + x];
              sub[dstRow + x] = cVal === pVal ? TRANSPARENT : cVal;
            }
          }
          // Graphic Control Extension (disposal = 1 keep previous, transparent = 1)
          out.writeBytes([0x21, 0xf9, 0x04, 0x05]);
          out.writeU16(delay);
          out.writeByte(TRANSPARENT);
          out.writeByte(0);
          // Image Descriptor (dirty sub-rect)
          out.writeByte(0x2c);
          out.writeU16(minX);
          out.writeU16(minY);
          out.writeU16(subW);
          out.writeU16(subH);
          out.writeByte(0);
          encodeLzw(sub, out);
          prevIndices.set(currIndices);
        }
      }
    }

    out.writeByte(0x3b); // GIF Trailer
    return new Blob([out.toUint8Array()], { type: "image/gif" });
  }

  /* ------------------------------------------------------------------------
     4. SVG -> Canvas Frame Rasterizer
     ------------------------------------------------------------------------ */
  function rasterizeSvgString(svgXml, width, height, canvas, ctx) {
    return new Promise((resolve, reject) => {
      const blob = new Blob([svgXml], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = BG_HEX;
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        URL.revokeObjectURL(url);
        resolve(ctx.getImageData(0, 0, width, height).data);
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }

  function serializeSvg(svgNode, targetW, targetH) {
    svgNode.setAttribute("width", String(targetW));
    svgNode.setAttribute("height", String(targetH));
    return new XMLSerializer().serializeToString(svgNode);
  }

  function yieldFrame() {
    return new Promise((r) => setTimeout(r, 0));
  }

  /* ------------------------------------------------------------------------
     5. Dedicated Multi-State Storyboard Renderers (gif01 & gif02)
     ------------------------------------------------------------------------ */
  function buildSeniorityFrames(snap) {
    const MC = window.MentorshipCharts;
    const baseSvgStr = MC.renderSeniorityFlip(snap, "2025");
    const parser = new DOMParser();
    const doc = parser.parseFromString(baseSvgStr, "image/svg+xml");
    const svg = doc.documentElement;

    const s25 = snap.seniority["2025"];
    const s26 = snap.seniority["2026"];
    const baseLineY = 468, maxBarH = 266, scaleMax = 48;
    const m25 = {
      junPct: s25["Junior & Student"],
      senPct: s25["Senior & Lead"],
      junH: Math.round((s25["Junior & Student"] / scaleMax) * maxBarH),
      senH: Math.round((s25["Senior & Lead"] / scaleMax) * maxBarH),
    };
    m25.junY = baseLineY - m25.junH;
    m25.senY = baseLineY - m25.senH;

    const m26 = {
      junPct: s26["Junior & Student"].pct,
      senPct: s26["Senior & Lead"].pct,
      junH: Math.round((s26["Junior & Student"].pct / scaleMax) * maxBarH),
      senH: Math.round((s26["Senior & Lead"].pct / scaleMax) * maxBarH),
    };
    m26.junY = baseLineY - m26.junH;
    m26.senY = baseLineY - m26.senH;

    const junBar = svg.querySelector('[data-role="sen-jun-bar"]');
    const senBar = svg.querySelector('[data-role="sen-sen-bar"]');
    const overlap = svg.querySelector('[data-role="sen-overlap"]');
    const junPctEl = svg.querySelector('[data-role="sen-jun-pct"]');
    const junLblEl = svg.querySelector('[data-role="sen-jun-lbl"]');
    const senPctEl = svg.querySelector('[data-role="sen-sen-pct"]');
    const senLblEl = svg.querySelector('[data-role="sen-sen-lbl"]');
    const yearEl = svg.querySelector('[data-role="sen-year"]');
    const subEl = svg.querySelector('[data-role="sen-sub"]');

    function applyState(fromM, toM, toIs2026, progress) {
      const e = EASE_EDITORIAL(clamp01(progress));
      const jH = fromM.junH + (toM.junH - fromM.junH) * e;
      const sH = fromM.senH + (toM.senH - fromM.senH) * e;
      const jY = baseLineY - jH;
      const sY = baseLineY - sH;
      const ovY = Math.max(jY, sY);
      const jP = Math.round(fromM.junPct + (toM.junPct - fromM.junPct) * e);
      const sP = Math.round(fromM.senPct + (toM.senPct - fromM.senPct) * e);

      junBar.setAttribute("y", jY.toFixed(1));
      junBar.setAttribute("height", jH.toFixed(1));
      senBar.setAttribute("y", sY.toFixed(1));
      senBar.setAttribute("height", sH.toFixed(1));
      overlap.setAttribute("y", ovY.toFixed(1));
      overlap.setAttribute("height", Math.max(0, baseLineY - ovY).toFixed(1));

      junPctEl.setAttribute("y", (jY - 34).toFixed(1));
      junPctEl.textContent = `${jP}%`;
      junLblEl.setAttribute("y", (jY - 12).toFixed(1));
      senPctEl.setAttribute("y", (sY - 34).toFixed(1));
      senPctEl.textContent = `${sP}%`;
      senLblEl.setAttribute("y", (sY - 12).toFixed(1));

      const showTarget = progress >= 0.45;
      const is26 = showTarget ? toIs2026 : !toIs2026;
      yearEl.textContent = is26 ? "2026" : "2025";
      subEl.textContent = is26 ? "Senior+ rose to #1" : "Junior-majority cohort";
      subEl.setAttribute("fill", is26 ? MC.PALETTE.terracotta : MC.PALETTE.sand);
    }

    const frames = [];
    // 1. Hold 2025
    applyState(m25, m26, true, 0);
    frames.push({ xml: serializeSvg(svg, 960, 560), delayCs: 125 });
    // 2. Smooth morph 2025 -> 2026
    const stepsFwd = 18;
    for (let i = 1; i <= stepsFwd; i++) {
      applyState(m25, m26, true, i / stepsFwd);
      frames.push({ xml: serializeSvg(svg, 960, 560), delayCs: i === stepsFwd ? 185 : 4 });
    }
    // 3. Smooth morph back 2026 -> 2025 for seamless loop
    const stepsBack = 16;
    for (let i = 1; i < stepsBack; i++) {
      applyState(m26, m25, false, i / stepsBack);
      frames.push({ xml: serializeSvg(svg, 960, 560), delayCs: 4 });
    }
    return { width: 960, height: 560, frames };
  }

  function buildAiWaffleFrames(snap) {
    const MC = window.MentorshipCharts;
    const ai = snap.ai_surge;
    const baseSvgStr = MC.renderAiWaffle(snap, "2025");
    const parser = new DOMParser();
    const doc = parser.parseFromString(baseSvgStr, "image/svg+xml");
    const svg = doc.documentElement;

    const phases = [
      { eyebrow: "2025 BASELINE", pct: ai.pct_2025, caption: "Early curiosity & side experiments", holdCs: 125 },
      { eyebrow: "EARLY 2026 (H1)", pct: ai.h1_pct, caption: `${snap.totals.h1_transcripts} recorded H1 sessions`, holdCs: 125 },
      { eyebrow: "LATE 2026 (H2)", pct: ai.h2_pct, caption: `Near-universal table stakes (${ai.h2_ai_count} of ${ai.h2_total} calls)`, holdCs: 195 },
    ];

    const dots = Array.from(svg.querySelectorAll("[data-wdot]"));
    dots.forEach((d) => d.removeAttribute("style"));
    const pctEl = svg.querySelector('[data-role="waffle-pct"]');
    const eyeEl = svg.querySelector('[data-role="waffle-eyebrow"]');
    const capEl = svg.querySelector('[data-role="waffle-caption"]');

    function applyTransition(fromPhase, toPhase, tSec, totalSec) {
      const pGlobal = clamp01(tSec / totalSec);
      const easeNum = 1 - Math.pow(1 - pGlobal, 3);
      const currPct = Math.round(fromPhase.pct + (toPhase.pct - fromPhase.pct) * easeNum);
      pctEl.textContent = `${currPct}%`;

      const showTarget = pGlobal >= 0.2;
      const meta = showTarget ? toPhase : fromPhase;
      eyeEl.textContent = meta.eyebrow;
      capEl.textContent = meta.caption;

      // Diagonal wave matching renderAiWaffle's (row + col) * 24ms delay + 340ms color fade
      for (let i = 0; i < dots.length; i++) {
        const col = i % 10;
        const row = Math.floor(i / 10);
        const startActive = i < fromPhase.pct;
        const endActive = i < toPhase.pct;
        if (startActive === endActive) {
          dots[i].setAttribute("fill", endActive ? MC.PALETTE.terracotta : MC.PALETTE.gold);
        } else {
          const delaySec = (row + col) * 0.024;
          const localP = EASE_EDITORIAL(clamp01((tSec - delaySec) / 0.34));
          const colHex = startActive
            ? lerpHex(MC.PALETTE.terracotta, MC.PALETTE.gold, localP)
            : lerpHex(MC.PALETTE.gold, MC.PALETTE.terracotta, localP);
          dots[i].setAttribute("fill", colHex);
        }
      }
    }

    const frames = [];
    // Initial hold on 2025
    applyTransition(phases[0], phases[0], 0, 1);
    frames.push({ xml: serializeSvg(svg, 960, 560), delayCs: phases[0].holdCs });

    const transitions = [
      [phases[0], phases[1], phases[1].holdCs],
      [phases[1], phases[2], phases[2].holdCs],
      [phases[2], phases[0], 0], // Seamless reset back to frame 0
    ];

    transitions.forEach(([fromP, toP, holdAfter]) => {
      const totalSec = 0.80; // covers max diagonal delay 18*0.024=0.432 + 0.34 fade
      const steps = 16;
      const lastStep = holdAfter > 0 ? steps : steps - 1;
      for (let s = 1; s <= lastStep; s++) {
        const t = (s / steps) * totalSec;
        applyTransition(fromP, toP, t, totalSec);
        frames.push({
          xml: serializeSvg(svg, 960, 560),
          delayCs: s === steps && holdAfter > 0 ? holdAfter : 5,
        });
      }
    });

    return { width: 960, height: 560, frames };
  }

  /* ------------------------------------------------------------------------
     6. Generic CSS-Choreography SVG Frame Renderer (all other 19 screens!)
     Evaluates .anim-draw, .anim-arc, .anim-bar-y/left/right, .anim-pop,
     .anim-fade-up, .anim-dot, .orbit-ring, and .beacon-halo deterministically
     using exact getBBox() pivots measured from the live DOM SVG.
     ------------------------------------------------------------------------ */
  function parseCssNum(styleStr, prop, fallback) {
    if (!styleStr) return fallback;
    const m = styleStr.match(new RegExp(`${prop}\\s*:\\s*([\\d.+-]+)`));
    return m ? parseFloat(m[1]) : fallback;
  }

  const ANIM_SELECTOR = [
    ".anim-draw",
    ".anim-arc",
    ".anim-bar-y",
    ".anim-bar-left",
    ".anim-bar-right",
    ".anim-pop",
    ".anim-fade-up",
    ".anim-dot",
    ".orbit-ring",
    ".beacon-halo",
  ].join(",");

  function buildChoreographyFrames(containerEl) {
    const liveSvg = containerEl.querySelector("svg");
    if (!liveSvg) return null;

    const vb = liveSvg.getAttribute("viewBox").split(/\s+/).map(Number);
    const targetW = Math.min(960, vb[2]);
    const targetH = Math.round((targetW * vb[3]) / vb[2]);

    // Measure untransformed bounding boxes on the live DOM before cloning
    const liveNodes = Array.from(liveSvg.querySelectorAll(ANIM_SELECTOR));
    const specs = liveNodes.map((node) => {
      let bbox = { x: 0, y: 0, width: 0, height: 0 };
      try {
        bbox = node.getBBox();
      } catch (_) {
        // Fallback for non-rendered elements
      }
      const cl = node.classList;
      const styleStr = node.getAttribute("style") || "";
      const delay = parseCssNum(styleStr, "--delay", 0);
      let kind = "none";
      let dur = 0.6;
      if (cl.contains("anim-draw")) { kind = "draw"; dur = parseCssNum(styleStr, "--dur", 1.05); }
      else if (cl.contains("anim-arc")) { kind = "arc"; dur = 1.25; }
      else if (cl.contains("anim-bar-y")) { kind = "bar-y"; dur = 0.65; }
      else if (cl.contains("anim-bar-left")) { kind = "bar-left"; dur = 0.72; }
      else if (cl.contains("anim-bar-right")) { kind = "bar-right"; dur = 0.72; }
      else if (cl.contains("anim-pop")) { kind = "pop"; dur = 0.56; }
      else if (cl.contains("anim-fade-up")) { kind = "fade-up"; dur = 0.58; }
      else if (cl.contains("anim-dot")) { kind = "dot"; dur = 0.42; }

      return {
        kind,
        isOrbit: cl.contains("orbit-ring"),
        isBeacon: cl.contains("beacon-halo"),
        delay: kind === "arc" ? 0.15 : delay,
        dur,
        dashLen: parseCssNum(styleStr, "--dash-len", 1200),
        arcLen: parseCssNum(styleStr, "--arc-len", 1120),
        arcTarget: parseCssNum(styleStr, "--arc-target", 160),
        baseTransform: node.getAttribute("transform") || "",
        baseOpacity: node.getAttribute("opacity") !== null ? parseFloat(node.getAttribute("opacity")) : 1,
        bbox,
      };
    });

    const hasContinuous = specs.some((s) => s.isOrbit || s.isBeacon);
    let maxRevealEnd = 1.0;
    specs.forEach((s) => {
      if (s.kind !== "none") {
        maxRevealEnd = Math.max(maxRevealEnd, s.delay + s.dur);
      }
    });
    const revealDur = Math.min(2.2, Math.max(0.9, maxRevealEnd));

    // Clone SVG once and reuse across all frames
    const clone = liveSvg.cloneNode(true);
    const cloneNodes = Array.from(clone.querySelectorAll(ANIM_SELECTOR));
    cloneNodes.forEach((n) => {
      n.classList.remove(
        "anim-draw", "anim-arc", "anim-bar-y", "anim-bar-left", "anim-bar-right",
        "anim-pop", "anim-fade-up", "anim-dot", "orbit-ring", "beacon-halo"
      );
    });

    function setTransform(el, baseT, animT) {
      if (baseT && animT) el.setAttribute("transform", `${baseT} ${animT}`);
      else if (animT) el.setAttribute("transform", animT);
      else if (baseT) el.setAttribute("transform", baseT);
      else el.removeAttribute("transform");
    }

    function applyAtTime(t) {
      for (let i = 0; i < cloneNodes.length; i++) {
        const el = cloneNodes[i];
        const s = specs[i];
        const cx = s.bbox.x + s.bbox.width / 2;
        const cy = s.bbox.y + s.bbox.height / 2;
        let animT = "";
        let op = s.baseOpacity;

        if (s.kind !== "none") {
          const raw = (t - s.delay) / Math.max(0.01, s.dur);
          const p = EASE_EDITORIAL(clamp01(raw));

          if (s.kind === "draw") {
            el.setAttribute("stroke-dasharray", String(s.dashLen));
            el.setAttribute("stroke-dashoffset", (s.dashLen * (1 - p)).toFixed(1));
          } else if (s.kind === "arc") {
            el.setAttribute("stroke-dasharray", String(s.arcLen));
            el.setAttribute("stroke-dashoffset", (s.arcLen + (s.arcTarget - s.arcLen) * p).toFixed(1));
          } else if (s.kind === "bar-y") {
            const py = s.bbox.y + s.bbox.height;
            const sy = Math.max(0.001, p);
            animT = `translate(${cx.toFixed(1)} ${py.toFixed(1)}) scale(1 ${sy.toFixed(4)}) translate(${(-cx).toFixed(1)} ${(-py).toFixed(1)})`;
            op = raw < 0 ? 0 : s.baseOpacity * (0.2 + 0.8 * p);
          } else if (s.kind === "bar-left") {
            const px = s.bbox.x + s.bbox.width;
            const sx = Math.max(0.001, p);
            animT = `translate(${px.toFixed(1)} ${cy.toFixed(1)}) scale(${sx.toFixed(4)} 1) translate(${(-px).toFixed(1)} ${(-cy).toFixed(1)})`;
            op = raw < 0 ? 0 : s.baseOpacity * (0.25 + 0.75 * p);
          } else if (s.kind === "bar-right") {
            const px = s.bbox.x;
            const sx = Math.max(0.001, p);
            animT = `translate(${px.toFixed(1)} ${cy.toFixed(1)}) scale(${sx.toFixed(4)} 1) translate(${(-px).toFixed(1)} ${(-cy).toFixed(1)})`;
            op = raw < 0 ? 0 : s.baseOpacity * (0.25 + 0.75 * p);
          } else if (s.kind === "pop") {
            const sc = 0.76 + 0.24 * p;
            animT = `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${sc.toFixed(4)}) translate(${(-cx).toFixed(1)} ${(-cy).toFixed(1)})`;
            op = raw < 0 ? 0 : s.baseOpacity * p;
          } else if (s.kind === "dot") {
            const sc = 0.4 + 0.6 * p;
            animT = `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${sc.toFixed(4)}) translate(${(-cx).toFixed(1)} ${(-cy).toFixed(1)})`;
            op = raw < 0 ? 0 : s.baseOpacity * p;
          } else if (s.kind === "fade-up") {
            const dy = 10 * (1 - p);
            animT = `translate(0 ${dy.toFixed(2)})`;
            op = raw < 0 ? 0 : s.baseOpacity * p;
          }
        }

        if (s.isOrbit) {
          const deg = (t * 18) % 360;
          const rot = `rotate(${deg.toFixed(2)} ${cx.toFixed(1)} ${cy.toFixed(1)})`;
          animT = animT ? `${animT} ${rot}` : rot;
        }
        if (s.isBeacon) {
          const wave = 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 2.2);
          const sc = 0.95 + 0.17 * wave;
          const bT = `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${sc.toFixed(4)}) translate(${(-cx).toFixed(1)} ${(-cy).toFixed(1)})`;
          animT = animT ? `${animT} ${bT}` : bT;
          op = 0.16 + 0.18 * wave;
        }

        if (s.kind !== "draw" && s.kind !== "arc") {
          setTransform(el, s.baseTransform, animT);
          el.setAttribute("opacity", op.toFixed(3));
        }
      }
    }

    const frames = [];
    const fpsStepSec = 0.06; // ~16.7 fps for smooth, lightweight editorial GIFs
    const revealSteps = Math.max(14, Math.min(34, Math.round(revealDur / fpsStepSec)));

    for (let i = 0; i <= revealSteps; i++) {
      const t = (i / revealSteps) * revealDur;
      applyAtTime(t);
      const isLast = i === revealSteps;
      frames.push({
        xml: serializeSvg(clone, targetW, targetH),
        delayCs: isLast && !hasContinuous ? 190 : 6,
      });
    }

    // If screen has continuous ambient motion (orbit rings / breathing beacon),
    // append a smooth ambient settle hold so the shimmer keeps moving gracefully.
    if (hasContinuous) {
      const holdSteps = 14;
      const holdDur = 1.68;
      for (let i = 1; i <= holdSteps; i++) {
        const t = revealDur + (i / holdSteps) * holdDur;
        applyAtTime(t);
        frames.push({
          xml: serializeSvg(clone, targetW, targetH),
          delayCs: 12,
        });
      }
    }

    return { width: targetW, height: targetH, frames };
  }

  /* ------------------------------------------------------------------------
     7. Public Export Entry Point
     ------------------------------------------------------------------------ */
  async function exportScreenGif({ containerId, filename, snap, onProgress }) {
    const containerEl = document.getElementById(containerId);
    if (!containerEl) throw new Error(`Container not found: ${containerId}`);

    let plan;
    if (containerId === "screen-seniority") {
      plan = buildSeniorityFrames(snap);
    } else if (containerId === "screen-ai-waffle") {
      plan = buildAiWaffleFrames(snap);
    } else {
      plan = buildChoreographyFrames(containerEl);
    }

    if (!plan || !plan.frames.length) {
      throw new Error("No animation frames available for this screen.");
    }

    const { width, height, frames } = plan;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    const rgbaFrames = [];
    const delaysCs = [];

    for (let i = 0; i < frames.length; i++) {
      const data = await rasterizeSvgString(frames[i].xml, width, height, canvas, ctx);
      rgbaFrames.push(data);
      delaysCs.push(frames[i].delayCs);
      if (onProgress) {
        onProgress(Math.round(((i + 1) / frames.length) * 78));
      }
      if (i % 4 === 0) await yieldFrame();
    }

    if (onProgress) onProgress(85);
    await yieldFrame();

    const gifBlob = encodeGif89a(width, height, rgbaFrames, delaysCs);
    if (onProgress) onProgress(100);

    const url = URL.createObjectURL(gifBlob);
    const a = document.createElement("a");
    a.download = `${filename}.gif`;
    a.href = url;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);

    return {
      bytes: gifBlob.size,
      frames: frames.length,
      width,
      height,
    };
  }

  window.MentorshipGifExporter = {
    exportScreenGif,
    ANIM_SELECTOR,
  };
})();
