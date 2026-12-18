/* ==========================================================================
   Live Data-Driven SVG Visualizations (Screens 0–10)
   Exact visual match to Elizabeth Rubel's 2026 UX Mentorship blog screens,
   enhanced with restrained editorial motion and in-place state morphing.
   ========================================================================== */

(function () {
  const PALETTE = {
    bg: "#211c18",
    deep: "#171310",
    surface: "#2b241f",
    surface2: "#332b25",
    rule: "#3d342d",
    ivory: "#f3ece0",
    sand: "#ada193",
    muted: "#7e7367",
    terracotta: "#dc8463",
    terracottaFill: "#4a2e23",
    gold: "#e0b05b",
    goldFill: "#453620",
    sage: "#8fa888",
    sageFill: "#2a3528",
    slate: "#98a49e",
    slateFill: "#2b312f",
    darkInk: "#171310",
  };

  const FONT = "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function svgShell(w, h, inner, extraClass = "") {
    const clsAttr = extraClass ? ` class="${extraClass}"` : "";
    return `<svg xmlns="http://www.w3.org/2000/svg"${clsAttr} viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="font-family:${FONT};background:${PALETTE.bg};">
      <rect width="${w}" height="${h}" fill="${PALETTE.bg}"/>
      ${inner}
    </svg>`;
  }

  function headerTitle(w, title) {
    return `
      <text x="68" y="88" fill="${PALETTE.ivory}" font-size="38" font-weight="700" letter-spacing="-0.8">${esc(title)}</text>
      <line x1="68" y1="116" x2="${w - 68}" y2="116" stroke="${PALETTE.rule}" stroke-width="1"/>
    `;
  }

  function countWord(n) {
    const map = { 0: "zero times", 1: "once", 2: "twice", 3: "three times", 4: "four times", 5: "five times", 6: "six times" };
    return map[n] || `${n} times`;
  }

  function scallopPath(cx, cy, r, lobes = 14, amp = 4.2) {
    const pts = 180;
    let d = "";
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const rad = r + Math.sin(a * lobes) * amp;
      const x = cx + Math.cos(a) * rad;
      const y = cy + Math.sin(a) * rad;
      d += (i === 0 ? "M" : "L") + x.toFixed(2) + "," + y.toFixed(2);
    }
    return d + "Z";
  }

  /* ------------------------------------------------------------------------
     0. HERO HEADER (header_2026_mentorship)
     ------------------------------------------------------------------------ */
  function renderHeroHeader(snap) {
    const t = snap.totals;
    const w = 1200, h = 675;
    const months = snap.monthly;
    const maxM = Math.max(...months.map((m) => m.count), 15);
    const lastMonLabel = months[months.length - 1]?.label || "Nov";

    // Mini bar chart in Col 1
    const barBaseY = 556;
    const barMaxH = 84;
    const barCount = months.length;
    const barAreaW = 224;
    const barStep = barAreaW / barCount;
    const barW = Math.min(14, barStep - 4);
    let barsSvg = "";
    months.forEach((m, i) => {
      const bx = 72 + i * barStep;
      const delay = (0.12 + i * 0.032).toFixed(2);
      if (m.is_pause || m.count === 0) {
        barsSvg += `<circle class="anim-dot" style="--delay:${delay}s;" cx="${(bx + barW / 2).toFixed(1)}" cy="${barBaseY - 3}" r="2.6" fill="${PALETTE.muted}"/>`;
      } else {
        const bh = Math.max(10, (m.count / maxM) * barMaxH);
        const col = m.is_peak ? PALETTE.terracotta : PALETTE.gold;
        barsSvg += `<rect class="svg-interactive anim-bar-y" style="--delay:${delay}s;" data-tt-title="${m.label} 2026" data-tt-sub="${m.count} sessions" x="${bx.toFixed(1)}" y="${(barBaseY - bh).toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="3.5" fill="${col}"/>`;
      }
    });

    const mayIdx = 4, octIdx = 9;
    const mayX = 72 + mayIdx * barStep + barW / 2;
    const octX = 72 + octIdx * barStep + barW / 2;

    // Col 2: Designers dot matrix
    const dots = [];
    for (let i = 0; i < snap.pareto.returned_2025_count; i++) dots.push("returned");
    for (let i = 0; i < snap.pareto.repeat_2026_count; i++) dots.push("repeat");
    for (let i = 0; i < snap.pareto.single_count; i++) dots.push("single");
    let dotSvg = "";
    const colsPerRow = Math.min(15, Math.max(13, Math.ceil(dots.length / 3)));
    const colSpacing = colsPerRow >= 15 ? 15.4 : 16.5;
    dots.forEach((kind, i) => {
      const col = i % colsPerRow;
      const row = Math.floor(i / colsPerRow);
      const dx = 368 + col * colSpacing;
      const dy = 486 + row * 21;
      const delay = (0.18 + (col + row * 2) * 0.018).toFixed(2);
      if (kind === "returned") {
        dotSvg += `<circle class="anim-dot" style="--delay:${delay}s;" cx="${dx}" cy="${dy}" r="5.5" fill="${PALETTE.terracotta}"/>`;
      } else if (kind === "repeat") {
        dotSvg += `<circle class="anim-dot" style="--delay:${delay}s;" cx="${dx}" cy="${dy}" r="5.5" fill="${PALETTE.ivory}"/>`;
      } else {
        dotSvg += `<circle class="anim-dot" style="--delay:${delay}s;" cx="${dx}" cy="${dy}" r="5.2" fill="none" stroke="${PALETTE.muted}" stroke-width="1.3"/>`;
      }
    });

    // Col 3: Countries stacked horizontal bar
    const regs = snap.global_reach.regions;
    const uk = regs.find((r) => r.name === "United Kingdom") || { mentees_pct: 32 };
    const india = regs.find((r) => r.name === "India") || { mentees_pct: 26, sessions_pct: 52 };
    const eur = regs.find((r) => r.name === "Europe (ex-UK)") || { mentees_pct: 18 };
    const us = regs.find((r) => r.name === "United States") || { mentees_pct: 15 };
    const otherPct = Math.max(0, 100 - uk.mentees_pct - india.mentees_pct - eur.mentees_pct - us.mentees_pct);
    const segs = [
      { pct: uk.mentees_pct, col: PALETTE.sage, label: `UK ${uk.mentees_pct}%` },
      { pct: india.mentees_pct, col: PALETTE.terracotta, label: `India ${india.mentees_pct}%` },
      { pct: eur.mentees_pct, col: PALETTE.gold, label: `Europe ${eur.mentees_pct}%` },
      { pct: us.mentees_pct, col: PALETTE.slate, label: `US ${us.mentees_pct}%` },
      { pct: otherPct, col: "#7a6d62", label: `Other ${otherPct}%` },
    ];
    let sx = 626;
    const totalBarW = 214;
    let stackSvg = "";
    segs.forEach((s, idx) => {
      if (s.pct <= 0) return;
      const sw = Math.max(10, (s.pct / 100) * (totalBarW - 12));
      const delay = (0.2 + idx * 0.06).toFixed(2);
      stackSvg += `<rect class="anim-bar-right" style="--delay:${delay}s;" x="${sx.toFixed(1)}" y="492" width="${sw.toFixed(1)}" height="21" rx="4" fill="${s.col}"/>`;
      sx += sw + 3;
    });

    // Col 4: Mini Awards timeline
    const awards = snap.awards;
    const compact = awards.length >= 6;
    const awStart = compact ? 900 : 906;
    const awSpan = compact ? 222 : 192;
    const awStep = awards.length > 1 ? awSpan / (awards.length - 1) : 0;
    let awSvg = `<line class="anim-draw" style="--dash-len:240;--dur:0.75s;--delay:0.2s;" x1="${awStart}" y1="510" x2="${awStart + awSpan}" y2="510" stroke="${PALETTE.rule}" stroke-width="1.2"/>`;
    awards.forEach((a, i) => {
      const ax = awStart + i * awStep;
      const isTop1 = a.tier === "top1";
      const isTop10 = a.tier === "top10";
      const fill = isTop1 ? PALETTE.terracotta : isTop10 ? PALETTE.gold : PALETTE.surface;
      const stroke = isTop1 || isTop10 ? "none" : PALETTE.sand;
      const txtCol = isTop1 || isTop10 ? PALETTE.darkInk : PALETTE.ivory;
      const r = isTop1 ? (compact ? 15.5 : 19.5) : (compact ? 13 : 16);
      const delay = (0.24 + i * 0.065).toFixed(2);
      awSvg += `<g class="anim-pop" style="--delay:${delay}s;">`;
      if (isTop1) {
        awSvg += `<circle class="orbit-ring" cx="${ax.toFixed(1)}" cy="510" r="${compact ? 19.5 : 24}" fill="none" stroke="${PALETTE.terracotta}" stroke-width="1.1" stroke-dasharray="2.5 3" opacity="0.8"/>`;
      }
      awSvg += `<circle class="svg-interactive" data-tt-title="${esc(a.title)}" data-tt-sub="ADPList Community Recognition · ${esc(a.month_label)}" cx="${ax.toFixed(1)}" cy="510" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>`;
      awSvg += `<text x="${ax.toFixed(1)}" y="${compact ? 514 : 514.5}" text-anchor="middle" fill="${txtCol}" font-size="${compact ? 10.5 : 11.5}" font-weight="800" pointer-events="none">${esc(a.badge)}</text>`;
      awSvg += `<text x="${ax.toFixed(1)}" y="546" text-anchor="middle" fill="${PALETTE.muted}" font-size="${compact ? 10 : 10.5}">${esc(a.month_label.split(" ")[0])}</text>`;
      awSvg += `</g>`;
    });

    const senPct = snap.seniority["2026"]["Senior & Lead"].pct;
    const wrapped = snap.wrapped;
    const overall = snap.awards_overall;
    const col2Footer = wrapped
      ? `First ADPList mentor to ${wrapped.first_mentor_count} designers`
      : `${snap.pareto.single_count} focused single-session calls`;
    const col4Sub = overall
      ? `Top ${wrapped?.top_pct || 2}% overall · ${t.top1_awards_count}× Top 1%`
      : `Top 1% ${countWord(t.top1_awards_count)}`;
    const col4Footer = wrapped
      ? `2026 Wrapped Gold · ${wrapped.sessions_2026} bookings · ${wrapped.hours_2026} hrs`
      : `Community Recognition in 2026`;

    return svgShell(w, h, `
      <!-- Eyebrow -->
      <line class="anim-bar-right" style="--delay:0.05s;" x1="72" y1="66" x2="142" y2="66" stroke="${PALETTE.terracotta}" stroke-width="2.5" stroke-linecap="round"/>
      <text x="156" y="71" fill="${PALETTE.sand}" font-size="12.5" font-weight="600" letter-spacing="2.4">ANNUAL RETROSPECTIVE · ELIZABETH RUBEL</text>

      <!-- Main Hero Display Title -->
      <text x="70" y="206" font-size="110" font-weight="800" letter-spacing="-4">
        <tspan fill="${PALETTE.terracotta}">2026</tspan>
        <tspan fill="${PALETTE.ivory}" font-size="72" font-weight="700" letter-spacing="-2.4"> UX Mentorship</tspan>
      </text>
      <text x="72" y="292" fill="${PALETTE.ivory}" font-size="74" font-weight="700" letter-spacing="-2.4">Insights</text>

      <!-- Hero Subtitle -->
      <text x="385" y="264" fill="${PALETTE.sand}" font-size="18.5" font-weight="500">Notes, ${t.transcripts} session transcripts &amp; ADPList reviews</text>
      <text x="385" y="288" fill="${PALETTE.muted}" font-size="17" font-weight="400">analyzed year-over-year against 2025${wrapped ? " · + 2026 ADPList Wrapped" : ""}</text>

      <!-- Horizontal divider -->
      <line x1="72" y1="362" x2="1128" y2="362" stroke="${PALETTE.rule}" stroke-width="1"/>

      <!-- Vertical column dividers -->
      <line x1="336" y1="382" x2="336" y2="612" stroke="${PALETTE.rule}" stroke-width="1" opacity="0.7"/>
      <line x1="600" y1="382" x2="600" y2="612" stroke="${PALETTE.rule}" stroke-width="1" opacity="0.7"/>
      <line x1="864" y1="382" x2="864" y2="612" stroke="${PALETTE.rule}" stroke-width="1" opacity="0.7"/>

      <!-- Col 1: Sessions -->
      <text x="72" y="425" fill="${PALETTE.ivory}" font-size="50" font-weight="700" letter-spacing="-1.8">${t.sessions}</text>
      <text x="142" y="408" fill="${PALETTE.ivory}" font-size="15.5" font-weight="600">sessions</text>
      <text x="142" y="426" fill="${PALETTE.muted}" font-size="12">Jan–${lastMonLabel} · summer pause</text>
      ${barsSvg}
      <text x="72" y="579" fill="${PALETTE.muted}" font-size="10.5">Jan</text>
      <text x="${mayX.toFixed(1)}" y="579" text-anchor="middle" fill="${PALETTE.terracotta}" font-size="10.5" font-weight="600">May (${months[4]?.count || 15})</text>
      <text x="${octX.toFixed(1)}" y="579" text-anchor="middle" fill="${PALETTE.terracotta}" font-size="10.5" font-weight="600">Oct (${months[9]?.count || 15})</text>
      <text x="72" y="603" fill="${PALETTE.muted}" font-size="11.5">+${t.sessions_yoy_pct}% vs. ${t.sessions_2025} sessions in 2025</text>

      <!-- Col 2: Designers -->
      <text x="362" y="425" fill="${PALETTE.ivory}" font-size="50" font-weight="700" letter-spacing="-1.8">${t.mentees}</text>
      <text x="430" y="408" fill="${PALETTE.ivory}" font-size="15.5" font-weight="600">designers</text>
      <text x="430" y="426" fill="${PALETTE.muted}" font-size="12">${senPct}% Senior &amp; Lead</text>
      ${dotSvg}
      <circle cx="366" cy="566" r="3.6" fill="${PALETTE.ivory}"/>
      <text x="376" y="570" fill="${PALETTE.sand}" font-size="11">${snap.pareto.multi_mentees} repeat (${snap.pareto.multi_sessions_pct}% of sessions)</text>
      <text x="362" y="603" fill="${wrapped ? PALETTE.terracotta : PALETTE.muted}" font-size="11.5" font-weight="${wrapped ? "600" : "400"}">${esc(col2Footer)}</text>

      <!-- Col 3: Countries -->
      <text x="626" y="425" fill="${PALETTE.ivory}" font-size="50" font-weight="700" letter-spacing="-1.8">${t.countries_confirmed}+</text>
      <text x="712" y="408" fill="${PALETTE.ivory}" font-size="15.5" font-weight="600">countries</text>
      <text x="712" y="426" fill="${PALETTE.muted}" font-size="12">across 4 continents</text>
      ${stackSvg}
      <rect x="626" y="532" width="8" height="8" rx="2" fill="${PALETTE.sage}"/>
      <text x="639" y="540" fill="${PALETTE.sand}" font-size="11">UK ${uk.mentees_pct}%</text>
      <rect x="731" y="532" width="8" height="8" rx="2" fill="${PALETTE.terracotta}"/>
      <text x="744" y="540" fill="${PALETTE.sand}" font-size="11">India ${india.mentees_pct}%</text>
      <rect x="626" y="553" width="8" height="8" rx="2" fill="${PALETTE.gold}"/>
      <text x="639" y="561" fill="${PALETTE.sand}" font-size="11">Europe ${eur.mentees_pct}%</text>
      <rect x="731" y="553" width="8" height="8" rx="2" fill="${PALETTE.slate}"/>
      <text x="744" y="561" fill="${PALETTE.sand}" font-size="11">US ${us.mentees_pct}% · Other ${otherPct}%</text>
      <text x="626" y="603" fill="${PALETTE.muted}" font-size="11.5">India drove ${india.sessions_pct}% of session volume</text>

      <!-- Col 4: ADPList Awards -->
      <text x="890" y="425" fill="${PALETTE.terracotta}" font-size="50" font-weight="700" letter-spacing="-1.8">${t.awards_count}</text>
      <text x="928" y="408" fill="${PALETTE.ivory}" font-size="15.5" font-weight="600">ADPList awards</text>
      <text x="928" y="426" fill="${overall ? PALETTE.gold : PALETTE.muted}" font-size="11.5" font-weight="${overall ? "600" : "400"}">${esc(col4Sub)}</text>
      ${awSvg}
      <text x="890" y="603" fill="${PALETTE.muted}" font-size="11.5">${esc(col4Footer)}</text>
    `);
  }

  /* ------------------------------------------------------------------------
     1. 2025 POST IMPACT (chart_2025_impact)
     ------------------------------------------------------------------------ */
  function render2025Impact(impact) {
    const w = 1500, h = 720;
    const total = impact.unique_readers || 55;
    const terracottaIdx = new Set([0, 7, 14, 21, 28, 35, 42, 49]);
    const goldIdx = new Set([5, 10, 15, 20, 25, 30, 40, 45, 50]);
    let dots = "";
    const cols = 11;
    for (let i = 0; i < total; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const cx = 104 + c * 50;
      const cy = 392 + r * 50;
      const fill = terracottaIdx.has(i) ? PALETTE.terracotta : goldIdx.has(i) ? PALETTE.gold : PALETTE.sage;
      const delay = (0.06 + (c + r) * 0.025).toFixed(2);
      dots += `<circle class="anim-dot" style="--delay:${delay}s;" cx="${cx}" cy="${cy}" r="15.5" fill="${fill}"/>`;
    }

    const gcx = 1118, gcy = 382, gr = 178;
    const circ = 2 * Math.PI * gr;
    const frac = Math.min(0.98, (impact.avg_time_seconds || 307) / 360);
    const arcTarget = (circ * (1 - frac)).toFixed(2);
    const arcLen = circ.toFixed(2);

    const tickLabels = ["0", "1m", "2m", "3m", "4m", "5m"];
    let ticks = "";
    tickLabels.forEach((lbl, idx) => {
      const ang = (-90 + idx * 60) * (Math.PI / 180);
      const x1 = gcx + Math.cos(ang) * (gr + 22);
      const y1 = gcy + Math.sin(ang) * (gr + 22);
      const x2 = gcx + Math.cos(ang) * (gr + 34);
      const y2 = gcy + Math.sin(ang) * (gr + 34);
      const tx = gcx + Math.cos(ang) * (gr + 52);
      const ty = gcy + Math.sin(ang) * (gr + 52) + 5;
      ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${PALETTE.muted}" stroke-width="1.5"/>`;
      ticks += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" fill="${PALETTE.sand}" font-size="18">${lbl}</text>`;
    });

    return svgShell(w, h, `
      ${headerTitle(w, `Last year’s post reached ${total} readers — who stayed over 5 minutes`)}

      <text x="90" y="254" fill="${PALETTE.ivory}" font-size="126" font-weight="700" letter-spacing="-4">${total}</text>
      <text x="92" y="294" fill="${PALETTE.terracotta}" font-size="28" font-weight="600">unique readers</text>
      <text x="92" y="328" fill="${PALETTE.sand}" font-size="19">Each circle represents one visitor to the 2025 post</text>
      ${dots}

      <line x1="738" y1="150" x2="738" y2="656" stroke="${PALETTE.rule}" stroke-width="1"/>

      <circle cx="${gcx}" cy="${gcy}" r="${gr}" fill="none" stroke="${PALETTE.surface2}" stroke-width="30"/>
      <circle class="anim-arc" style="--arc-len:${arcLen};--arc-target:${arcTarget};"
        cx="${gcx}" cy="${gcy}" r="${gr}" fill="none" stroke="${PALETTE.terracotta}" stroke-width="30"
        stroke-linecap="round" stroke-dasharray="${arcLen}" stroke-dashoffset="${arcTarget}" transform="rotate(-90 ${gcx} ${gcy})"/>
      ${ticks}

      <line x1="${gcx + gr - 24}" y1="${gcy}" x2="${gcx + gr + 24}" y2="${gcy}" stroke="${PALETTE.ivory}" stroke-width="2.4" stroke-dasharray="4 4"/>
      <text x="${gcx + gr + 34}" y="${gcy - 5}" fill="${PALETTE.ivory}" font-size="18" font-weight="600">${esc(impact.typical_skim_label || "~1:30")}</text>
      <text x="${gcx + gr + 34}" y="${gcy + 18}" fill="${PALETTE.sand}" font-size="16">typical skim</text>

      <text x="${gcx}" y="${gcy + 16}" text-anchor="middle" fill="${PALETTE.ivory}" font-size="78" font-weight="700" letter-spacing="-2">${esc(impact.avg_time_label || "05:07")}</text>
      <text x="${gcx}" y="${gcy + 56}" text-anchor="middle" fill="${PALETTE.sand}" font-size="22">avg. time on page</text>
      <text x="${gcx}" y="672" text-anchor="middle" fill="${PALETTE.sand}" font-size="20">${esc(impact.caption)}</text>
    `);
  }

  /* ------------------------------------------------------------------------
     2. MONTHLY CADENCE (chart_monthly_cadence)
     ------------------------------------------------------------------------ */
  function renderMonthlyCadence(snap) {
    const w = 1500, h = 750;
    const months = snap.monthly;
    const n = months.length;
    const leftX = 128, rightX = 1394;
    const topY = 216, bottomY = 618;
    const maxCount = Math.max(15, ...months.map((m) => m.count));
    const yCeil = Math.ceil(maxCount / 5) * 5;
    const stepX = (rightX - leftX) / (n - 1);

    const xOf = (i) => leftX + i * stepX;
    const yOf = (val) => bottomY - (val / yCeil) * (bottomY - topY);

    let grid = "";
    for (let v = 0; v <= yCeil; v += 5) {
      const y = yOf(v);
      grid += `<line x1="86" y1="${y.toFixed(1)}" x2="1432" y2="${y.toFixed(1)}" stroke="${PALETTE.rule}" stroke-width="1" opacity="0.65"/>`;
      grid += `<text x="72" y="${(y + 6).toFixed(1)}" text-anchor="end" fill="${PALETTE.muted}" font-size="16">${v}</text>`;
    }
    months.forEach((m, i) => {
      const x = xOf(i);
      if (!m.is_pause) {
        grid += `<line x1="${x.toFixed(1)}" y1="168" x2="${x.toFixed(1)}" y2="${bottomY}" stroke="${PALETTE.rule}" stroke-width="1" opacity="0.5"/>`;
      }
      const isLastPartial = i === n - 1 && m.month === 11;
      const lbl = isLastPartial ? `${m.label}*` : m.label;
      grid += `<text x="${x.toFixed(1)}" y="666" text-anchor="middle" fill="${m.is_pause ? PALETTE.muted : PALETTE.ivory}" font-size="19" font-weight="${m.is_pause ? "500" : "600"}">${lbl}</text>`;
    });

    function smoothPath(pts) {
      if (pts.length < 2) return "";
      let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[Math.min(pts.length - 1, i + 2)];
        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;
        d += ` C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
      }
      return d;
    }

    const h1Pts = months.map((m, i) => ({ x: xOf(i), y: yOf(m.count), m })).filter((p) => p.m.month <= 6);
    const h2Pts = months.map((m, i) => ({ x: xOf(i), y: yOf(m.count), m })).filter((p) => p.m.month >= 10);
    const h1Path = smoothPath(h1Pts);
    const h2Path = smoothPath(h2Pts);

    const pauseX1 = xOf(6) - stepX * 0.44;
    const pauseX2 = xOf(8) + stepX * 0.44;
    const pauseCX = (pauseX1 + pauseX2) / 2;

    let bubblesSvg = "";
    months.forEach((m, i) => {
      const cx = xOf(i);
      if (m.is_pause) {
        bubblesSvg += `<circle cx="${cx.toFixed(1)}" cy="${bottomY}" r="7" fill="${PALETTE.surface}" stroke="${PALETTE.sand}" stroke-width="1.5"/>`;
        return;
      }
      const cy = yOf(m.count);
      const r = 24 + Math.sqrt(Math.max(1, m.count)) * 7.2;
      const fill = m.is_peak ? PALETTE.terracotta : PALETTE.gold;
      const pctShare = Math.round((100 * m.count) / Math.max(1, snap.totals.sessions));
      const delay = (m.month <= 6 ? 0.14 + i * 0.08 : 0.78 + (i - 9) * 0.1).toFixed(2);
      bubblesSvg += `<g class="anim-pop" style="--delay:${delay}s;">`;
      bubblesSvg += `<g class="svg-interactive bubble-lift" data-tt-title="${m.label} 2026" data-tt-sub="${m.count} completed sessions (${pctShare}% of 2026 total)">`;
      if (m.is_peak) {
        bubblesSvg += `<circle class="orbit-ring" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r + 11).toFixed(1)}" fill="none" stroke="${PALETTE.terracotta}" stroke-width="1.6" stroke-dasharray="4 5" opacity="0.85"/>`;
      }
      bubblesSvg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}" stroke="${PALETTE.darkInk}" stroke-width="2.5"/>`;
      bubblesSvg += `<text x="${cx.toFixed(1)}" y="${(cy + 8).toFixed(1)}" text-anchor="middle" fill="${PALETTE.darkInk}" font-size="22" font-weight="800" pointer-events="none">${m.count}</text>`;
      bubblesSvg += `</g></g>`;
    });

    const lastM = months[months.length - 1];
    const h2Range = lastM.month >= 12 ? "Oct–Dec" : "Oct–Nov*";
    const footnote = `H1 (Jan–Jun): ${snap.totals.h1_sessions} sessions · H2 return (${h2Range}): ${snap.totals.h2_sessions} sessions · through ${snap.latest_session_label}`;

    return svgShell(w, h, `
      ${headerTitle(w, `${snap.totals.sessions} sessions across 2026 — even with an intentional summer pause`)}
      ${grid}

      <!-- Summer Pause Panel -->
      <rect class="anim-fade-up" style="--delay:0.42s;" x="${pauseX1.toFixed(1)}" y="168" width="${(pauseX2 - pauseX1).toFixed(1)}" height="${bottomY - 168 + 16}" rx="18" fill="${PALETTE.surface}" stroke="${PALETTE.rule}" stroke-width="1.2"/>
      <g class="anim-fade-up" style="--delay:0.48s;">
        <text x="${pauseCX.toFixed(1)}" y="342" text-anchor="middle" fill="${PALETTE.terracotta}" font-size="16" font-weight="700" letter-spacing="2.4">SUMMER PAUSE</text>
        <text x="${pauseCX.toFixed(1)}" y="382" text-anchor="middle" fill="${PALETTE.ivory}" font-size="23" font-weight="700">Stepped back to focus</text>
        <text x="${pauseCX.toFixed(1)}" y="412" text-anchor="middle" fill="${PALETTE.ivory}" font-size="23" font-weight="700">on family &amp; mental health</text>
        <text x="${pauseCX.toFixed(1)}" y="450" text-anchor="middle" fill="${PALETTE.muted}" font-size="18">Mid-June – Early October</text>
      </g>

      <!-- Curves drawing cleanly across calendar -->
      <path class="anim-draw" style="--dash-len:1200;--dur:0.9s;--delay:0.08s;" d="${h1Path}" fill="none" stroke="${PALETTE.goldFill}" stroke-width="18" stroke-linecap="round" opacity="0.8"/>
      <path class="anim-draw" style="--dash-len:1200;--dur:0.9s;--delay:0.08s;" d="${h1Path}" fill="none" stroke="${PALETTE.gold}" stroke-width="3" stroke-linecap="round" opacity="0.85"/>
      <path class="anim-draw" style="--dash-len:700;--dur:0.65s;--delay:0.68s;" d="${h2Path}" fill="none" stroke="${PALETTE.goldFill}" stroke-width="18" stroke-linecap="round" opacity="0.8"/>
      <path class="anim-draw" style="--dash-len:700;--dur:0.65s;--delay:0.68s;" d="${h2Path}" fill="none" stroke="${PALETTE.gold}" stroke-width="3" stroke-linecap="round" opacity="0.85"/>

      ${bubblesSvg}

      <text x="86" y="710" fill="${PALETTE.muted}" font-size="17">${esc(footnote)}</text>
    `);
  }

  /* ------------------------------------------------------------------------
     3. ADPLIST COMMUNITY RECOGNITION AWARDS (chart_adplist_awards)
     ------------------------------------------------------------------------ */
  function renderAwardsTimeline(snap) {
    const w = 1500;
    const awards = snap.awards;
    const overall = snap.awards_overall;
    const origin = snap.awards_2025_origin;
    const hasOverall = Boolean(overall);
    const h = hasOverall ? 650 : 600;

    const prePause = awards.filter((a) => a.month <= 6);
    const postPause = awards.filter((a) => a.month >= 10);

    const slots = [
      ...prePause.map((a) => ({ type: "award", data: a })),
      { type: "pause" },
      ...postPause.map((a) => ({ type: "award", data: a })),
    ];
    const dense = slots.length >= 7 || hasOverall;
    const startX = hasOverall ? 132 : dense ? 162 : 195;
    const endX = hasOverall ? 1084 : dense ? 1338 : 1305;
    const step = slots.length > 1 ? (endX - startX) / (slots.length - 1) : 0;
    const cy = 326;

    const lineEnd = hasOverall ? 1152 : w - 88;
    let itemsSvg = `<line class="anim-draw" style="--dash-len:1340;--dur:0.95s;--delay:0.05s;" x1="88" y1="${cy}" x2="${lineEnd}" y2="${cy}" stroke="${PALETTE.rule}" stroke-width="1.5"/>`;

    slots.forEach((slot, idx) => {
      const cx = startX + idx * step;
      const delay = (0.14 + idx * 0.08).toFixed(2);
      if (slot.type === "pause") {
        const pw = hasOverall ? 132 : dense ? 162 : 186;
        const ph = hasOverall ? 248 : 270;
        itemsSvg += `<g class="anim-fade-up" style="--delay:${delay}s;">
          <rect x="${(cx - pw / 2).toFixed(1)}" y="${cy - ph / 2}" width="${pw}" height="${ph}" rx="18" fill="${PALETTE.surface}" stroke="${PALETTE.rule}" stroke-width="1.2"/>
          <text x="${cx.toFixed(1)}" y="${cy - 10}" text-anchor="middle" fill="${PALETTE.sand}" font-size="${hasOverall ? 16.5 : 18}" font-weight="600">Summer</text>
          <text x="${cx.toFixed(1)}" y="${cy + 14}" text-anchor="middle" fill="${PALETTE.sand}" font-size="${hasOverall ? 16.5 : 18}" font-weight="600">pause</text>
          <text x="${cx.toFixed(1)}" y="${cy + 44}" text-anchor="middle" fill="${PALETTE.muted}" font-size="${hasOverall ? 14 : 15.5}">Jul – Sep</text>
        </g>`;
        return;
      }
      const a = slot.data;
      const isTop1 = a.tier === "top1";
      const isTop10 = a.tier === "top10";
      const r = hasOverall
        ? (isTop1 ? 54 : isTop10 ? 49 : 46)
        : dense
          ? (isTop1 ? 62 : isTop10 ? 56 : 52)
          : (isTop1 ? 70 : isTop10 ? 62 : 58);
      const fill = isTop1 ? PALETTE.terracotta : isTop10 ? PALETTE.gold : PALETTE.slateFill;
      const stroke = isTop1 ? "none" : isTop10 ? "none" : PALETTE.slate;
      const innerRing = isTop1 ? "#b8684b" : isTop10 ? "#c09342" : PALETTE.slate;
      const txtCol = isTop1 || isTop10 ? PALETTE.darkInk : PALETTE.ivory;
      const scopeSub = a.cadence && a.category ? `${a.cadence} · ${a.category}` : "";
      const ttSub = scopeSub
        ? `${scopeSub} · ${a.month_label}`
        : `ADPList Community Recognition · ${a.month_label}`;

      itemsSvg += `<g class="anim-pop" style="--delay:${delay}s;">`;
      itemsSvg += `<g class="svg-interactive focus-lift" data-tt-title="${esc(a.title)}" data-tt-sub="${esc(ttSub)}">`;
      if (isTop1) {
        itemsSvg += `<circle class="orbit-ring" cx="${cx.toFixed(1)}" cy="${cy}" r="${r + (hasOverall ? 15 : dense ? 18 : 22)}" fill="none" stroke="${PALETTE.terracotta}" stroke-width="1.6" stroke-dasharray="4 5" opacity="0.8"/>`;
      }
      itemsSvg += `<path d="${scallopPath(cx, cy, r, 14, hasOverall ? 3.8 : 4.5)}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
      itemsSvg += `<circle cx="${cx.toFixed(1)}" cy="${cy}" r="${r - 12}" fill="none" stroke="${innerRing}" stroke-width="1.2" opacity="0.75"/>`;
      itemsSvg += `<text x="${cx.toFixed(1)}" y="${cy + 10}" text-anchor="middle" fill="${txtCol}" font-size="${isTop1 ? (hasOverall ? 30 : dense ? 34 : 38) : (hasOverall ? 26 : dense ? 29 : 32)}" font-weight="800" pointer-events="none">${esc(a.badge)}</text>`;
      itemsSvg += `<text x="${cx.toFixed(1)}" y="${cy + (hasOverall ? 116 : 122)}" text-anchor="middle" fill="${PALETTE.ivory}" font-size="${hasOverall ? 17.5 : dense ? 19.5 : 21}" font-weight="700">${esc(a.title)}</text>`;
      itemsSvg += `<text x="${cx.toFixed(1)}" y="${cy + (hasOverall ? 142 : 150)}" text-anchor="middle" fill="${PALETTE.sand}" font-size="${hasOverall ? 15.5 : 18}">${esc(a.month_label)}</text>`;
      if (scopeSub && hasOverall) {
        itemsSvg += `<text x="${cx.toFixed(1)}" y="${cy + 164}" text-anchor="middle" fill="${PALETTE.muted}" font-size="13">${esc(scopeSub)}</text>`;
      }
      itemsSvg += `</g></g>`;
    });

    // Right Capstone: 2026 Overall Top 2% Gold Seal (ADPList Wrapped)
    let capstoneSvg = "";
    if (hasOverall) {
      const capX = 1316;
      const capR = 64;
      const wrapped = snap.wrapped;
      const sessionsNote = wrapped ? `${wrapped.sessions_2026} sessions · ${wrapped.minutes_2026.toLocaleString()} min` : "Full-year platform ranking";
      capstoneSvg = `
        <line x1="1182" y1="168" x2="1182" y2="534" stroke="${PALETTE.rule}" stroke-width="1.2" stroke-dasharray="4 6"/>
        <text x="${capX}" y="196" text-anchor="middle" fill="${PALETTE.gold}" font-size="13" font-weight="700" letter-spacing="2">2026 WRAPPED · GOLD</text>
        <g class="anim-pop" style="--delay:0.74s;">
          <g class="svg-interactive focus-lift" data-tt-title="${esc(overall.title)} (Gold)" data-tt-sub="${esc(overall.description)}">
            <circle class="orbit-ring" cx="${capX}" cy="${cy}" r="${capR + 20}" fill="none" stroke="${PALETTE.gold}" stroke-width="1.8" stroke-dasharray="5 5" opacity="0.88"/>
            <circle cx="${capX}" cy="${cy}" r="${capR + 10}" fill="none" stroke="${PALETTE.gold}" stroke-width="1" opacity="0.35"/>
            <path d="${scallopPath(capX, cy, capR, 16, 4.4)}" fill="${PALETTE.gold}" stroke="none"/>
            <circle cx="${capX}" cy="${cy}" r="${capR - 13}" fill="none" stroke="#9e7426" stroke-width="1.4" opacity="0.85"/>
            <text x="${capX}" y="${cy - 14}" text-anchor="middle" fill="${PALETTE.darkInk}" font-size="13" font-weight="800" letter-spacing="1.6" pointer-events="none">TOP</text>
            <text x="${capX}" y="${cy + 22}" text-anchor="middle" fill="${PALETTE.darkInk}" font-size="38" font-weight="800" pointer-events="none">${esc(overall.badge)}</text>
            <text x="${capX}" y="${cy + 118}" text-anchor="middle" fill="${PALETTE.gold}" font-size="21" font-weight="800">${esc(overall.title)}</text>
            <text x="${capX}" y="${cy + 144}" text-anchor="middle" fill="${PALETTE.ivory}" font-size="15.5" font-weight="600">More than ${wrapped?.percentile_beat_pct || 98}% of mentors</text>
            <text x="${capX}" y="${cy + 167}" text-anchor="middle" fill="${PALETTE.muted}" font-size="13.5">${esc(sessionsNote)}</text>
          </g>
        </g>
      `;
    }

    const originFooter = hasOverall && origin
      ? `
        <line x1="68" y1="566" x2="${w - 68}" y2="566" stroke="${PALETTE.rule}" stroke-width="1" opacity="0.7"/>
        <text x="68" y="608" fill="${PALETTE.muted}" font-size="16">
          <tspan fill="${PALETTE.sand}" font-weight="600">2025 origin milestone:</tspan> ${esc(origin.title)} in ${esc(origin.category)} (${esc(origin.month_label)}, ${esc(origin.cadence)}) · 2026: 4× monthly Top 1% in Design + 2× quarterly UX Design → <tspan fill="${PALETTE.gold}" font-weight="600">Top 2% overall</tspan>
        </text>
      `
      : "";

    const top1Count = snap.totals.top1_awards_count;
    const headline = hasOverall
      ? `${awards.length} awards in 2026 — Top 1% ${countWord(top1Count)} & Top 2% overall`
      : `${awards.length} ADPList Community Recognition awards in 2026 — Top 1% ${countWord(top1Count)}`;

    return svgShell(w, h, `
      ${headerTitle(w, headline)}
      ${itemsSvg}
      ${capstoneSvg}
      ${originFooter}
    `);
  }

  /* ------------------------------------------------------------------------
     3b. 2026 ADPLIST WRAPPED HIGHLIGHTS (chart_adplist_wrapped)
     ------------------------------------------------------------------------ */
  function renderWrappedHighlights(snap) {
    const w = 1500, h = 780;
    const wr = snap.wrapped;

    if (!wr) {
      return svgShell(w, h, `
        ${headerTitle(w, "2026 ADPList Wrapped — released December 2026")}
        <rect x="68" y="168" width="1364" height="496" rx="22" fill="${PALETTE.surface}" stroke="${PALETTE.rule}" stroke-width="1.2"/>
        <text x="750" y="392" text-anchor="middle" fill="${PALETTE.ivory}" font-size="28" font-weight="700">Not yet published in the Nov 20 Draft snapshot</text>
        <text x="750" y="434" text-anchor="middle" fill="${PALETTE.sand}" font-size="19">Switch back to Live Data above to explore Elizabeth’s 2026 Gold Wrapped — including Top 2% overall &amp; 7 first-time mentees.</text>
      `);
    }

    // Left Zone: 41-mentee grid with 7 highlighted "First Mentor" beacons
    const totalGrid = wr.mentees_2026 || 41;
    const firstN = wr.first_mentor_count || 7;
    const cols = 11;
    let gridSvg = "";
    for (let i = 0; i < totalGrid; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = 92 + col * 64;
      const cy = 348 + row * 48;
      const isFirst = i < firstN;
      const delay = (0.08 + (col + row) * 0.022).toFixed(2);
      if (isFirst) {
        gridSvg += `<g class="anim-pop" style="--delay:${delay}s;">
          <g class="svg-interactive bubble-lift" data-tt-title="First-Time ADPList Mentee #${i + 1}" data-tt-sub="Elizabeth was their very first mentor on ADPList in 2026">
            <circle class="orbit-ring" cx="${cx}" cy="${cy}" r="21" fill="none" stroke="${PALETTE.gold}" stroke-width="1.4" stroke-dasharray="3 4" opacity="0.85"/>
            <circle cx="${cx}" cy="${cy}" r="15.5" fill="${PALETTE.terracotta}" stroke="${PALETTE.darkInk}" stroke-width="1.5"/>
            <text x="${cx}" y="${cy + 5}" text-anchor="middle" fill="${PALETTE.darkInk}" font-size="13" font-weight="800" pointer-events="none">1st</text>
          </g>
        </g>`;
      } else {
        gridSvg += `<circle class="svg-interactive anim-dot" style="--delay:${delay}s;" data-tt-title="2026 Grid Mentee #${i + 1}" data-tt-sub="1 of ${totalGrid} mentees across ${wr.countries_2026} countries in 2026" cx="${cx}" cy="${cy}" r="13.5" fill="${PALETTE.surface2}" stroke="${PALETTE.sage}" stroke-opacity="0.45" stroke-width="1.4"/>`;
      }
    }

    // 2-Season Career Minutes Bar (2025 vs 2026)
    const min25 = wr.minutes_2025 || 2100;
    const min26 = wr.minutes_2026 || 3060;
    const minTot = wr.career_minutes_total || (min25 + min26);
    const yoyMinPct = Math.round((100 * (min26 - min25)) / Math.max(1, min25));
    const barX = 92, barY = 618, barTotalW = 676, barH = 30;
    const gap = 6;
    const w25 = Math.round(((min25 / minTot) * (barTotalW - gap)));
    const w26 = barTotalW - gap - w25;

    return svgShell(w, h, `
      ${headerTitle(w, `ADPList Wrapped 2026: Top ${wr.top_pct}% overall — and ${firstN} mentees’ first-ever mentor`)}

      <!-- Left Column: Stewards' Note — 7 People's First Mentor -->
      <text x="68" y="160" fill="${PALETTE.terracotta}" font-size="14" font-weight="700" letter-spacing="2.2">STEWARDS’ NOTE · FIRST MENTOR</text>

      <text x="64" y="274" fill="${PALETTE.terracotta}" font-size="118" font-weight="800" letter-spacing="-4">${firstN}</text>
      <text x="158" y="220" fill="${PALETTE.ivory}" font-size="29" font-weight="700" letter-spacing="-0.4">people’s first ADPList mentor</text>
      <text x="158" y="254" fill="${PALETTE.sand}" font-size="18.5" font-weight="500">${wr.first_mentor_pct}% of the ${totalGrid} designers on my 2026 grid</text>
      <text x="158" y="284" fill="${PALETTE.gold}" font-size="16.5" font-weight="500">“${esc(wr.first_mentor_note)}”</text>

      ${gridSvg}

      <!-- Grid Legend -->
      <circle cx="80" cy="536" r="7.5" fill="${PALETTE.terracotta}" stroke="${PALETTE.gold}" stroke-width="1.5"/>
      <text x="98" y="542" fill="${PALETTE.ivory}" font-size="15.5" font-weight="600">First ADPList mentor (${firstN} · ${wr.first_mentor_pct}%)</text>
      <circle cx="378" cy="536" r="7" fill="${PALETTE.surface2}" stroke="${PALETTE.sage}" stroke-opacity="0.6" stroke-width="1.4"/>
      <text x="396" y="542" fill="${PALETTE.sand}" font-size="15.5">Other 2026 mentees (${totalGrid - firstN})</text>

      <!-- 2-Season Career Arc Box -->
      <g class="anim-fade-up" style="--delay:0.32s;">
        <rect x="68" y="566" width="724" height="134" rx="16" fill="${PALETTE.surface}" stroke="${PALETTE.rule}" stroke-width="1.1"/>
        <text x="92" y="598" fill="${PALETTE.muted}" font-size="13" font-weight="700" letter-spacing="1.6">${wr.career_seasons} SEASONS (${esc(wr.career_span.toUpperCase())})</text>
        <text x="768" y="598" text-anchor="end" fill="${PALETTE.ivory}" font-size="16" font-weight="700">${wr.career_sessions_total} sessions · ${minTot.toLocaleString()} min (${wr.career_hours_total} hrs)</text>

        <rect class="svg-interactive anim-bar-right" style="--delay:0.38s;" data-tt-title="2025 Season" data-tt-sub="${min25.toLocaleString()} minutes (${wr.hours_2025} hours) mentored on ADPList" x="${barX}" y="${barY}" width="${w25}" height="${barH}" rx="7" fill="${PALETTE.slateFill}" stroke="${PALETTE.slate}" stroke-width="1"/>
        <text x="${barX + w25 / 2}" y="${barY + 20}" text-anchor="middle" fill="${PALETTE.ivory}" font-size="13.5" font-weight="600" pointer-events="none">2025 · ${wr.hours_2025} hrs (${min25.toLocaleString()} min)</text>

        <rect class="svg-interactive anim-bar-right" style="--delay:0.46s;" data-tt-title="2026 Season (Gold)" data-tt-sub="${min26.toLocaleString()} minutes (${wr.hours_2026} hours) across ${wr.sessions_2026} ADPList sessions (+${yoyMinPct}% YoY)" x="${barX + w25 + gap}" y="${barY}" width="${w26}" height="${barH}" rx="7" fill="${PALETTE.terracotta}"/>
        <text x="${barX + w25 + gap + w26 / 2}" y="${barY + 20}" text-anchor="middle" fill="${PALETTE.darkInk}" font-size="14" font-weight="800" pointer-events="none">2026 · ${wr.hours_2026} hrs (${min26.toLocaleString()} min)</text>

        <text x="92" y="678" fill="${PALETTE.sand}" font-size="14.5"><tspan fill="${PALETTE.terracotta}" font-weight="700">+${yoyMinPct}%</tspan> more minutes given in 2026 — from session one in Jan 2025 to ${wr.career_sessions_total} and counting</text>
      </g>

      <!-- Vertical Divider -->
      <line x1="840" y1="152" x2="840" y2="700" stroke="${PALETTE.rule}" stroke-width="1"/>

      <!-- Right Column: Official 2026 Season Pack Highlights -->
      <text x="880" y="160" fill="${PALETTE.gold}" font-size="14" font-weight="700" letter-spacing="2">${esc(wr.season.toUpperCase())} · ${esc(wr.tier.toUpperCase())} (OVR ${wr.ovr_rating})</text>

      <!-- Block 1: Race Classification -->
      <g class="anim-fade-up" style="--delay:0.22s;">
        <text x="880" y="256" fill="${PALETTE.gold}" font-size="48" font-weight="800" letter-spacing="-1.5">Top ${wr.top_pct}%</text>
        <text x="1076" y="226" fill="${PALETTE.ivory}" font-size="19.5" font-weight="700">Overall 2026 mentor rank</text>
        <text x="1076" y="253" fill="${PALETTE.sand}" font-size="15.5">${wr.sessions_2026} sessions · ${min26.toLocaleString()} min (${wr.hours_2026} hrs)</text>
        <text x="1076" y="277" fill="${PALETTE.sand}" font-size="15.5">More than ${wr.percentile_beat_pct}% of mentors on ADPList</text>
        <text x="1076" y="301" fill="${PALETTE.muted}" font-size="14.5">across ${totalGrid} mentees in ${wr.countries_2026} countries</text>
      </g>
      <line x1="880" y1="330" x2="1432" y2="330" stroke="${PALETTE.rule}" stroke-width="1"/>

      <!-- Block 2: Unofficial Promotion & Superpower -->
      <g class="anim-fade-up" style="--delay:0.34s;">
        <text x="880" y="366" fill="${PALETTE.muted}" font-size="12.5" font-weight="700" letter-spacing="1.6">DRIVER OF THE DAY · FASTEST LAP</text>
        <text x="880" y="414" fill="${PALETTE.terracotta}" font-size="34" font-weight="800" letter-spacing="-0.8">“${esc(wr.persona_title)}”</text>
        <text x="880" y="448" fill="${PALETTE.ivory}" font-size="17" font-weight="600">Superpower: ${esc(wr.superpower_headline)}</text>
        <text x="880" y="476" fill="${PALETTE.sand}" font-size="15.5">“${esc(wr.superpower_sub)}”</text>
      </g>
      <line x1="880" y1="506" x2="1432" y2="506" stroke="${PALETTE.rule}" stroke-width="1"/>

      <!-- Block 3: Deepest Arc & Team Radio -->
      <g class="anim-fade-up" style="--delay:0.46s;">
        <text x="880" y="578" fill="${PALETTE.ivory}" font-size="52" font-weight="800" letter-spacing="-1.5">${wr.top_repeat_sessions}×</text>
        <text x="984" y="556" fill="${PALETTE.ivory}" font-size="19.5" font-weight="700">Deepest single-mentee arc</text>
        <text x="984" y="582" fill="${PALETTE.sand}" font-size="15.5">One designer kept showing up (${esc(wr.top_repeat_window)})</text>

        <rect x="880" y="610" width="552" height="90" rx="12" fill="${PALETTE.surface}" stroke="${PALETTE.rule}" stroke-width="1"/>
        <rect x="880" y="610" width="4" height="90" rx="2" fill="${PALETTE.sage}"/>
        <text x="902" y="636" fill="${PALETTE.sage}" font-size="11.5" font-weight="700" letter-spacing="1.5">TEAM RADIO PICK · DECEMBER REVIEW</text>
        <text x="902" y="661" fill="${PALETTE.ivory}" font-size="14.5" font-weight="500">“Specific, structured feedback on my portfolio case study, with concrete</text>
        <text x="902" y="683" fill="${PALETTE.ivory}" font-size="14.5" font-weight="500">examples, clearly prioritized improvements, and relevant resources.”</text>
      </g>

      <!-- Footer -->
      <text x="68" y="746" fill="${PALETTE.muted}" font-size="15.5">Source: Official 2026 ADPList Wrapped (${wr.sessions_2026} platform bookings · ${totalGrid} mentees · ${wr.countries_2026} countries) · Deep qualitative breakdown below reflects ${snap.totals.sessions} documented Drive session notes</text>
    `);
  }

  /* ------------------------------------------------------------------------
     4. SENIORITY FLIP (gif01_seniority_flip — real in-place spring morph!)
     ------------------------------------------------------------------------ */
  function seniorityMetrics(snap, year) {
    const s25 = snap.seniority["2025"];
    const s26 = snap.seniority["2026"];
    const is2026 = year === "2026";
    const junPct = is2026 ? s26["Junior & Student"].pct : s25["Junior & Student"];
    const senPct = is2026 ? s26["Senior & Lead"].pct : s25["Senior & Lead"];
    const baseLineY = 468, maxBarH = 266, scaleMax = 48;
    const junH = Math.round((junPct / scaleMax) * maxBarH);
    const senH = Math.round((senPct / scaleMax) * maxBarH);
    return {
      is2026,
      junPct,
      senPct,
      mid25: s25["Mid-level"],
      mid26: s26["Mid-level"].pct,
      baseLineY,
      maxBarH,
      junH,
      senH,
      junY: baseLineY - junH,
      senY: baseLineY - senH,
    };
  }

  function renderSeniorityFlip(snap, activeYear = "2026") {
    const w = 960, h = 560;
    const m = seniorityMetrics(snap, activeYear);
    const junX = 310, junW = 190;
    const senX = 472, senW = 190;

    return svgShell(w, h, `
      <text x="56" y="58" fill="${PALETTE.ivory}" font-size="25" font-weight="700" letter-spacing="-0.5">Junior and Senior mentees flipped in a single year</text>
      <line x1="56" y1="76" x2="904" y2="76" stroke="${PALETTE.rule}" stroke-width="1"/>

      <text data-role="sen-year" x="96" y="158" fill="${PALETTE.ivory}" font-size="60" font-weight="800" letter-spacing="-2">${activeYear}</text>
      <text data-role="sen-sub" x="98" y="186" fill="${m.is2026 ? PALETTE.terracotta : PALETTE.sand}" font-size="16" font-weight="500">${m.is2026 ? "Senior+ rose to #1" : "Junior-majority cohort"}</text>

      <line x1="96" y1="${m.baseLineY - m.maxBarH}" x2="864" y2="${m.baseLineY - m.maxBarH}" stroke="${PALETTE.rule}" stroke-width="1.2" stroke-dasharray="6 8"/>

      <rect data-role="sen-jun-bar" class="svg-interactive" data-tt-title="Junior &amp; Student (${activeYear})" data-tt-sub="${m.junPct}% of known mentees (0–2 yrs experience)"
        x="${junX}" y="${m.junY}" width="${junW}" height="${m.junH}" rx="10" fill="${PALETTE.sage}"/>
      <rect data-role="sen-sen-bar" class="svg-interactive" data-tt-title="Senior &amp; Lead (${activeYear})" data-tt-sub="${m.senPct}% of known mentees (6+ yrs experience)"
        x="${senX}" y="${m.senY}" width="${senW}" height="${m.senH}" rx="10" fill="${PALETTE.terracotta}" fill-opacity="0.92"/>
      <rect data-role="sen-overlap" x="${senX}" y="${Math.max(m.junY, m.senY)}" width="${junX + junW - senX}" height="${m.baseLineY - Math.max(m.junY, m.senY)}" fill="#8b5943" opacity="0.65"/>

      <text data-role="sen-jun-pct" x="${junX + junW / 2 - 14}" y="${m.junY - 34}" text-anchor="middle" fill="${PALETTE.ivory}" font-size="34" font-weight="800">${m.junPct}%</text>
      <text data-role="sen-jun-lbl" x="${junX + junW / 2 - 14}" y="${m.junY - 12}" text-anchor="middle" fill="${PALETTE.sand}" font-size="14">Junior &amp; Student</text>

      <text data-role="sen-sen-pct" x="${senX + senW / 2 + 12}" y="${m.senY - 34}" text-anchor="middle" fill="${PALETTE.ivory}" font-size="34" font-weight="800">${m.senPct}%</text>
      <text data-role="sen-sen-lbl" x="${senX + senW / 2 + 12}" y="${m.senY - 12}" text-anchor="middle" fill="${PALETTE.sand}" font-size="14">Senior &amp; Lead</text>

      <text x="${junX + junW / 2 - 14}" y="${m.baseLineY - 22}" text-anchor="middle" fill="${PALETTE.darkInk}" font-size="14" font-weight="700" pointer-events="none">0–2 yrs</text>
      <text x="${senX + senW / 2 + 12}" y="${m.baseLineY - 22}" text-anchor="middle" fill="${PALETTE.darkInk}" font-size="14" font-weight="700" pointer-events="none">6+ yrs</text>

      <line x1="96" y1="${m.baseLineY}" x2="864" y2="${m.baseLineY}" stroke="${PALETTE.muted}" stroke-width="1.2" opacity="0.7"/>
      <text data-role="sen-foot" x="480" y="520" text-anchor="middle" fill="${PALETTE.muted}" font-size="14">Mid-level mentees (3–5 yrs) held steady at ${m.mid25}% → ${m.mid26}%</text>
    `);
  }

  function animateSeniorityFlip(container, snap, targetYear) {
    const svg = container?.querySelector("svg");
    if (!svg) return false;
    const junBar = svg.querySelector('[data-role="sen-jun-bar"]');
    const senBar = svg.querySelector('[data-role="sen-sen-bar"]');
    const overlap = svg.querySelector('[data-role="sen-overlap"]');
    const junPctEl = svg.querySelector('[data-role="sen-jun-pct"]');
    const junLblEl = svg.querySelector('[data-role="sen-jun-lbl"]');
    const senPctEl = svg.querySelector('[data-role="sen-sen-pct"]');
    const senLblEl = svg.querySelector('[data-role="sen-sen-lbl"]');
    const yearEl = svg.querySelector('[data-role="sen-year"]');
    const subEl = svg.querySelector('[data-role="sen-sub"]');
    const footEl = svg.querySelector('[data-role="sen-foot"]');
    if (!junBar || !senBar) return false;

    const to = seniorityMetrics(snap, targetYear);
    const from = {
      junH: parseFloat(junBar.getAttribute("height")),
      senH: parseFloat(senBar.getAttribute("height")),
      junPct: parseInt(junPctEl.textContent, 10) || to.junPct,
      senPct: parseInt(senPctEl.textContent, 10) || to.senPct,
    };

    if (yearEl) yearEl.textContent = targetYear;
    if (subEl) {
      subEl.textContent = to.is2026 ? "Senior+ rose to #1" : "Junior-majority cohort";
      subEl.setAttribute("fill", to.is2026 ? PALETTE.terracotta : PALETTE.sand);
    }
    if (footEl) footEl.textContent = `Mid-level mentees (3–5 yrs) held steady at ${to.mid25}% → ${to.mid26}%`;
    junBar.dataset.ttTitle = `Junior & Student (${targetYear})`;
    junBar.dataset.ttSub = `${to.junPct}% of known mentees (0–2 yrs experience)`;
    senBar.dataset.ttTitle = `Senior & Lead (${targetYear})`;
    senBar.dataset.ttSub = `${to.senPct}% of known mentees (6+ yrs experience)`;

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (container._rafId) cancelAnimationFrame(container._rafId);

    function applyFrame(t) {
      const ease = 1 - Math.pow(1 - t, 3);
      const jH = from.junH + (to.junH - from.junH) * ease;
      const sH = from.senH + (to.senH - from.senH) * ease;
      const jY = to.baseLineY - jH;
      const sY = to.baseLineY - sH;
      const ovY = Math.max(jY, sY);
      const ovH = Math.max(0, to.baseLineY - ovY);
      const jP = Math.round(from.junPct + (to.junPct - from.junPct) * ease);
      const sP = Math.round(from.senPct + (to.senPct - from.senPct) * ease);

      junBar.setAttribute("y", jY.toFixed(1));
      junBar.setAttribute("height", jH.toFixed(1));
      senBar.setAttribute("y", sY.toFixed(1));
      senBar.setAttribute("height", sH.toFixed(1));
      overlap.setAttribute("y", ovY.toFixed(1));
      overlap.setAttribute("height", ovH.toFixed(1));
      junPctEl.setAttribute("y", (jY - 34).toFixed(1));
      junPctEl.textContent = `${jP}%`;
      junLblEl.setAttribute("y", (jY - 12).toFixed(1));
      senPctEl.setAttribute("y", (sY - 34).toFixed(1));
      senPctEl.textContent = `${sP}%`;
      senLblEl.setAttribute("y", (sY - 12).toFixed(1));
    }

    if (reduced) {
      applyFrame(1);
      return true;
    }
    const start = performance.now();
    const dur = 640;
    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      applyFrame(p);
      if (p < 1) container._rafId = requestAnimationFrame(tick);
    }
    container._rafId = requestAnimationFrame(tick);
    return true;
  }

  /* ------------------------------------------------------------------------
     5. INDUSTRIES WEIGHTED VORONOI (chart_industries_voronoi)
     ------------------------------------------------------------------------ */
  function clipPolygonHalfPlane(poly, a, b, c) {
    if (!poly.length) return [];
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const p1 = poly[i];
      const p2 = poly[(i + 1) % poly.length];
      const d1 = a * p1[0] + b * p1[1] - c;
      const d2 = a * p2[0] + b * p2[1] - c;
      const in1 = d1 <= 1e-6;
      const in2 = d2 <= 1e-6;
      if (in1 && in2) {
        out.push(p2);
      } else if (in1 && !in2) {
        const t = d1 / (d1 - d2);
        out.push([p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])]);
      } else if (!in1 && in2) {
        const t = d1 / (d1 - d2);
        out.push([p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])]);
        out.push(p2);
      }
    }
    return out;
  }

  function polyAreaAndCentroid(poly) {
    let a = 0, cx = 0, cy = 0;
    for (let i = 0; i < poly.length; i++) {
      const [x0, y0] = poly[i];
      const [x1, y1] = poly[(i + 1) % poly.length];
      const cross = x0 * y1 - x1 * y0;
      a += cross;
      cx += (x0 + x1) * cross;
      cy += (y0 + y1) * cross;
    }
    a *= 0.5;
    if (Math.abs(a) < 1e-5) return { area: 0, cx: 0, cy: 0 };
    return { area: Math.abs(a), cx: cx / (6 * a), cy: cy / (6 * a) };
  }

  function insetPolygon(poly, margin) {
    let p = poly.slice();
    const { area } = polyAreaAndCentroid(p);
    if (area < 10) return p;
    let signed = 0;
    for (let i = 0; i < p.length; i++) {
      const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length];
      signed += (x0 * y1 - x1 * y0);
    }
    if (signed < 0) p.reverse();
    for (let i = 0; i < p.length; i++) {
      const [x0, y0] = p[i];
      const [x1, y1] = p[(i + 1) % p.length];
      const dx = x1 - x0, dy = y1 - y0;
      const len = Math.hypot(dx, dy);
      if (len < 1e-6) continue;
      const nx = dy / len, ny = -dx / len;
      const c = nx * x0 + ny * y0 - margin;
      p = clipPolygonHalfPlane(p, nx, ny, c);
      if (!p.length) return poly;
    }
    return p;
  }

  function roundedPolygonPath(poly, radius = 26) {
    if (poly.length < 3) return "";
    let d = "";
    const n = poly.length;
    for (let i = 0; i < n; i++) {
      const prev = poly[(i - 1 + n) % n];
      const curr = poly[i];
      const next = poly[(i + 1) % n];
      const v1x = prev[0] - curr[0], v1y = prev[1] - curr[1];
      const v2x = next[0] - curr[0], v2y = next[1] - curr[1];
      const l1 = Math.hypot(v1x, v1y), l2 = Math.hypot(v2x, v2y);
      const r = Math.min(radius, l1 * 0.36, l2 * 0.36);
      const sx = curr[0] + (v1x / l1) * r;
      const sy = curr[1] + (v1y / l1) * r;
      const ex = curr[0] + (v2x / l2) * r;
      const ey = curr[1] + (v2y / l2) * r;
      d += (i === 0 ? `M${sx.toFixed(1)},${sy.toFixed(1)}` : ` L${sx.toFixed(1)},${sy.toFixed(1)}`);
      d += ` Q${curr[0].toFixed(1)},${curr[1].toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`;
    }
    return d + " Z";
  }

  function computeWeightedVoronoi(items, x0, y0, width, height) {
    const anchorMap = {
      "FinTech & Banking": [0.21, 0.36],
      "Enterprise & B2B SaaS": [0.82, 0.36],
      "Agency & Consultancy": [0.49, 0.25],
      "Academia": [0.65, 0.12],
      "Tech & Hardware": [0.61, 0.45],
      "Consumer & Travel Tech": [0.16, 0.84],
      "Healthcare": [0.33, 0.87],
      "Freelance & Early Startup": [0.47, 0.78],
      "Student & Job Seeker": [0.69, 0.80],
      "Public Sector & Nonprofit": [0.89, 0.83],
    };

    const total = items.reduce((s, it) => s + it.count, 0) || 1;
    const totalArea = width * height;
    const sites = items.map((it, idx) => {
      const a = anchorMap[it.name] || [0.2 + ((idx * 0.31) % 0.65), 0.25 + ((idx * 0.43) % 0.55)];
      return {
        item: it,
        x: x0 + a[0] * width,
        y: y0 + a[1] * height,
        w: (it.count / total) * totalArea * 0.25,
        targetArea: (it.count / total) * totalArea,
      };
    });

    const box = [
      [x0, y0],
      [x0 + width, y0],
      [x0 + width, y0 + height],
      [x0, y0 + height],
    ];

    function buildCells() {
      return sites.map((si, i) => {
        let poly = box;
        for (let j = 0; j < sites.length; j++) {
          if (i === j) continue;
          const sj = sites[j];
          const a = 2 * (sj.x - si.x);
          const b = 2 * (sj.y - si.y);
          const c = sj.x * sj.x + sj.y * sj.y - sj.w - (si.x * si.x + si.y * si.y - si.w);
          poly = clipPolygonHalfPlane(poly, a, b, c);
          if (!poly.length) break;
        }
        return poly;
      });
    }

    for (let iter = 0; iter < 38; iter++) {
      const cells = buildCells();
      for (let i = 0; i < sites.length; i++) {
        const { area, cx, cy } = polyAreaAndCentroid(cells[i]);
        if (area > 1) {
          sites[i].x = sites[i].x * 0.72 + cx * 0.28;
          sites[i].y = sites[i].y * 0.72 + cy * 0.28;
          const err = (sites[i].targetArea - area) / totalArea;
          sites[i].w += err * totalArea * 0.52;
        } else {
          sites[i].w += sites[i].targetArea * 0.4;
        }
      }
      const avgW = sites.reduce((s, x) => s + x.w, 0) / sites.length;
      sites.forEach((s) => { s.w -= avgW; });
    }

    const finalCells = buildCells();
    return sites.map((s, i) => ({
      item: s.item,
      poly: finalCells[i],
      ...polyAreaAndCentroid(finalCells[i]),
    }));
  }

  function renderIndustriesVoronoi(snap) {
    const w = 1500, h = 840;
    const items = snap.industries.items;
    const trayX = 68, trayY = 148, trayW = 1364, trayH = 640;
    const pad = 16;

    const cells = computeWeightedVoronoi(items, trayX + pad, trayY + pad, trayW - pad * 2, trayH - pad * 2);

    const styleMap = {
      "FinTech & Banking": { fill: PALETTE.terracottaFill, sub: PALETTE.terracotta },
      "Enterprise & B2B SaaS": { fill: PALETTE.sageFill, sub: PALETTE.sage },
      "Consumer & Travel Tech": { fill: PALETTE.goldFill, sub: PALETTE.gold },
    };

    let cellsSvg = "";
    cells.forEach((c, idx) => {
      if (!c.poly || c.poly.length < 3) return;
      const shrunk = insetPolygon(c.poly, 6.5);
      const pathD = roundedPolygonPath(shrunk, 26);
      const st = styleMap[c.item.name] || { fill: PALETTE.surface, sub: PALETTE.sand };

      const words = c.item.name.split(" ");
      let line1 = c.item.name, line2 = "";
      if (words.length >= 3) {
        const mid = Math.ceil(words.length / 2);
        line1 = words.slice(0, mid).join(" ");
        line2 = words.slice(mid).join(" ");
      } else if (words.length === 2 && c.item.name.length > 13) {
        line1 = words[0];
        line2 = words[1];
      }

      const big = c.item.pct >= 18;
      const med = c.item.pct >= 8;
      const fs = big ? 28 : med ? 22 : 17.5;
      const subFs = big ? 20 : med ? 17 : 15;
      const baseY = line2 ? c.cy - 10 : c.cy - 2;
      const delay = (0.06 + idx * 0.045).toFixed(2);

      cellsSvg += `<g class="anim-fade-up" style="--delay:${delay}s;">`;
      cellsSvg += `<g class="svg-interactive focus-item" data-tt-title="${esc(c.item.name)}" data-tt-sub="${c.item.pct}% of known mentees (${c.item.count} of ${snap.industries.known_n})">`;
      cellsSvg += `<path d="${pathD}" fill="${st.fill}"/>`;
      cellsSvg += `<text x="${c.cx.toFixed(1)}" y="${baseY.toFixed(1)}" text-anchor="middle" fill="${PALETTE.ivory}" font-size="${fs}" font-weight="700" pointer-events="none">${esc(line1)}</text>`;
      if (line2) {
        cellsSvg += `<text x="${c.cx.toFixed(1)}" y="${(baseY + fs * 1.2).toFixed(1)}" text-anchor="middle" fill="${PALETTE.ivory}" font-size="${fs}" font-weight="700" pointer-events="none">${esc(line2)}</text>`;
      }
      const subY = line2 ? baseY + fs * 1.2 + subFs * 1.65 : baseY + subFs * 1.7;
      cellsSvg += `<text x="${c.cx.toFixed(1)}" y="${subY.toFixed(1)}" text-anchor="middle" fill="${st.sub}" font-size="${subFs}" font-weight="600" pointer-events="none">${c.item.pct}% (${c.item.count})</text>`;
      cellsSvg += `</g></g>`;
    });

    const topTwoPct = (items[0]?.pct || 0) + (items[1]?.pct || 0);
    const halfPhrase = topTwoPct >= 50 ? "half" : "nearly half";

    return svgShell(w, h, `
      ${headerTitle(w, `FinTech and Enterprise B2B made up ${halfPhrase} of all mentees`)}
      <rect x="${trayX}" y="${trayY}" width="${trayW}" height="${trayH}" rx="28" fill="${PALETTE.deep}"/>
      ${cellsSvg}
    `, "has-hover-soft");
  }

  /* ------------------------------------------------------------------------
     6. GLOBAL REACH BUTTERFLY CHART (chart_global_reach)
     ------------------------------------------------------------------------ */
  function renderGlobalReach(snap) {
    const w = 1500, h = 750;
    const gr = snap.global_reach;
    const regions = gr.regions;
    const leftAxisX = 534;
    const rightAxisX = 966;
    const maxBarPx = 330;
    const rowStartY = 232;
    const rowGap = 76;

    const topSessReg = [...regions].sort((a, b) => b.sessions - a.sessions)[0];
    const topMenteeReg = [...regions].sort((a, b) => b.mentees - a.mentees)[0];

    let rowsSvg = "";
    regions.forEach((r, i) => {
      const y = rowStartY + i * rowGap;
      const isHighlight = r.name === topSessReg?.name;
      const leftW = Math.max(8, (r.mentees_pct / 50) * maxBarPx);
      const rightW = Math.max(8, (r.sessions_pct / 50) * maxBarPx);
      const delay = (0.1 + i * 0.065).toFixed(2);

      rowsSvg += `<g class="svg-interactive focus-item" data-tt-title="${esc(r.name)}" data-tt-sub="${r.mentees} mentees (${r.mentees_pct}%) · ${r.sessions} sessions (${r.sessions_pct}%)">`;
      rowsSvg += `<rect x="70" y="${y - 34}" width="1360" height="66" rx="10" fill="${PALETTE.surface}" opacity="${isHighlight ? "0.88" : "0.001"}"/>`;
      rowsSvg += `<rect class="anim-bar-left" style="--delay:${delay}s;" x="${(leftAxisX - leftW).toFixed(1)}" y="${y - 16}" width="${leftW.toFixed(1)}" height="32" rx="6" fill="${PALETTE.sage}" opacity="${isHighlight || i === 0 ? 1 : 0.72}"/>`;
      rowsSvg += `<text class="anim-fade-up" style="--delay:${(0.22 + i * 0.065).toFixed(2)}s;" x="${(leftAxisX - leftW - 14).toFixed(1)}" y="${y + 6}" text-anchor="end" font-size="19">
        <tspan fill="${PALETTE.ivory}" font-weight="700">${r.mentees_pct}%</tspan>
        <tspan fill="${PALETTE.muted}" font-weight="500"> (${r.mentees})</tspan>
      </text>`;

      rowsSvg += `<text x="750" y="${y - 2}" text-anchor="middle" fill="${isHighlight ? PALETTE.terracotta : PALETTE.ivory}" font-size="21" font-weight="700">${esc(r.name)}</text>`;
      rowsSvg += `<text x="750" y="${y + 21}" text-anchor="middle" fill="${PALETTE.muted}" font-size="15.5">${esc(r.subtitle)}</text>`;

      rowsSvg += `<rect class="anim-bar-right" style="--delay:${delay}s;" x="${rightAxisX}" y="${y - 16}" width="${rightW.toFixed(1)}" height="32" rx="6" fill="${PALETTE.terracotta}" opacity="${isHighlight ? 1 : 0.76}"/>`;
      rowsSvg += `<text class="anim-fade-up" style="--delay:${(0.22 + i * 0.065).toFixed(2)}s;" x="${(rightAxisX + rightW + 14).toFixed(1)}" y="${y + 6}" text-anchor="start" font-size="19">
        <tspan fill="${isHighlight ? PALETTE.terracotta : PALETTE.ivory}" font-weight="700">${r.sessions_pct}%</tspan>
        <tspan fill="${PALETTE.muted}" font-weight="500"> (${r.sessions})</tspan>
      </text>`;
      rowsSvg += `</g>`;
    });

    const leadShort = topMenteeReg?.name === "United Kingdom" ? "UK" : (topMenteeReg?.name || "UK");
    const overHalf = (topSessReg?.sessions_pct || 0) > 50 ? "over half" : `${topSessReg?.sessions_pct || 50}%`;

    return svgShell(w, h, `
      ${headerTitle(w, `${leadShort} led in unique mentees, while ${topSessReg?.name || "India"} drove ${overHalf} of all sessions`)}

      <text x="${leftAxisX}" y="164" text-anchor="end" fill="${PALETTE.sage}" font-size="16" font-weight="700" letter-spacing="1.6">SHARE OF MENTEES (n = ${gr.known_mentees} known)</text>
      <text x="750" y="164" text-anchor="middle" fill="${PALETTE.muted}" font-size="16" font-weight="700" letter-spacing="1.6">REGION · ${snap.totals.countries_confirmed}+ COUNTRIES</text>
      <text x="${rightAxisX}" y="164" text-anchor="start" fill="${PALETTE.terracotta}" font-size="16" font-weight="700" letter-spacing="1.6">SHARE OF SESSIONS (n = ${snap.totals.sessions})</text>

      <line x1="${leftAxisX - maxBarPx / 2}" y1="184" x2="${leftAxisX - maxBarPx / 2}" y2="660" stroke="${PALETTE.rule}" stroke-width="1" stroke-dasharray="4 5"/>
      <line x1="${leftAxisX - maxBarPx}" y1="184" x2="${leftAxisX - maxBarPx}" y2="660" stroke="${PALETTE.rule}" stroke-width="1" stroke-dasharray="4 5"/>
      <line x1="${rightAxisX + maxBarPx / 2}" y1="184" x2="${rightAxisX + maxBarPx / 2}" y2="660" stroke="${PALETTE.rule}" stroke-width="1" stroke-dasharray="4 5"/>
      <line x1="${rightAxisX + maxBarPx}" y1="184" x2="${rightAxisX + maxBarPx}" y2="660" stroke="${PALETTE.rule}" stroke-width="1" stroke-dasharray="4 5"/>

      <line x1="${leftAxisX}" y1="182" x2="${leftAxisX}" y2="660" stroke="${PALETTE.muted}" stroke-width="1.2" opacity="0.6"/>
      <line x1="${rightAxisX}" y1="182" x2="${rightAxisX}" y2="660" stroke="${PALETTE.muted}" stroke-width="1.2" opacity="0.6"/>

      ${rowsSvg}

      <text x="${leftAxisX - maxBarPx}" y="688" text-anchor="middle" fill="${PALETTE.muted}" font-size="14">50%</text>
      <text x="${leftAxisX - maxBarPx / 2}" y="688" text-anchor="middle" fill="${PALETTE.muted}" font-size="14">25%</text>
      <text x="${rightAxisX + maxBarPx / 2}" y="688" text-anchor="middle" fill="${PALETTE.muted}" font-size="14">25%</text>
      <text x="${rightAxisX + maxBarPx}" y="688" text-anchor="middle" fill="${PALETTE.muted}" font-size="14">50%</text>

      <text x="750" y="726" text-anchor="middle" fill="${PALETTE.muted}" font-size="17">UK &amp; Europe combined reached ${gr.uk_europe_pct}% of known mentees (up from ${gr.uk_europe_2025_pct}% in 2025) · ${gr.unstated_mentees} mentees unstated (${gr.unstated_sessions} sessions)</text>
    `, "has-hover-soft");
  }

  /* ------------------------------------------------------------------------
     7. REPEAT VS ONE-OFF PARETO PACKED BUBBLES (chart_repeat_pareto)
     ------------------------------------------------------------------------ */
  function packBubbles(bubbles) {
    const items = bubbles.map((b) => {
      const r = b.sessions >= 12 ? 54 : b.sessions >= 7 ? 45 : b.sessions >= 4 ? 34 : b.sessions >= 2 ? 26 : 23;
      return { ...b, r, x: 0, y: 0 };
    });

    const placed = [];
    const pad = 6;
    items.forEach((item, idx) => {
      if (idx === 0) {
        item.x = -72;
        item.y = -70;
        placed.push(item);
        return;
      }
      const biasX = item.kind === "single" ? 95 : -55;
      const biasY = (idx % 2 === 0 ? -1 : 1) * 18;
      let best = null;
      let bestDist = Infinity;

      for (let rad = 0; rad < 420; rad += 7) {
        const steps = Math.max(12, Math.round((2 * Math.PI * Math.max(rad, 16)) / 10));
        for (let s = 0; s < steps; s++) {
          const ang = (s / steps) * Math.PI * 2 + idx * 0.7;
          const cx = biasX + Math.cos(ang) * rad;
          const cy = biasY + Math.sin(ang) * rad * 0.86;
          let ok = true;
          for (let j = 0; j < placed.length; j++) {
            const p = placed[j];
            const minD = item.r + p.r + pad + (item.kind === "returned" ? 4 : 0) + (p.kind === "returned" ? 4 : 0);
            if ((cx - p.x) ** 2 + (cy - p.y) ** 2 < minD * minD) {
              ok = false;
              break;
            }
          }
          if (ok) {
            const score = Math.hypot(cx - biasX * 0.6, cy * 1.12);
            if (score < bestDist) {
              bestDist = score;
              best = { x: cx, y: cy };
            }
          }
        }
        if (best) break;
      }
      item.x = best ? best.x : biasX;
      item.y = best ? best.y : biasY;
      placed.push(item);
    });

    const minX = Math.min(...placed.map((p) => p.x - p.r));
    const maxX = Math.max(...placed.map((p) => p.x + p.r));
    const minY = Math.min(...placed.map((p) => p.y - p.r));
    const maxY = Math.max(...placed.map((p) => p.y + p.r));
    const ox = (minX + maxX) / 2;
    const oy = (minY + maxY) / 2;
    placed.forEach((p) => { p.x -= ox; p.y -= oy; });
    return { placed, height: maxY - minY };
  }

  function renderRepeatPareto(snap) {
    const w = 1500, h = 775;
    const p = snap.pareto;
    const { placed, height: clusterH } = packBubbles(p.bubbles);
    const centerX = 720, centerY = 415;
    const scale = clusterH > 450 ? 450 / clusterH : 1;

    let bubblesSvg = "";
    placed.forEach((b, idx) => {
      const cx = centerX + b.x * scale;
      const cy = centerY + b.y * scale;
      const r = b.r * scale;
      const kindLbl = b.kind === "returned" ? "Returned from 2025" : b.kind === "repeat" ? "Repeat in 2026" : "Single focused session";
      const ttSub = `${b.sessions} session${b.sessions === 1 ? "" : "s"} · ${kindLbl} · ${b.seniority} · ${b.industry}`;
      const delay = (0.06 + Math.min(idx, 36) * 0.018).toFixed(2);

      bubblesSvg += `<g class="anim-pop" style="--delay:${delay}s;">`;
      bubblesSvg += `<g class="svg-interactive focus-item bubble-lift" data-tt-title="Mentee ${b.id.toUpperCase()}" data-tt-sub="${esc(ttSub)}">`;
      if (b.kind === "returned") {
        bubblesSvg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r + 6).toFixed(1)}" fill="none" stroke="${PALETTE.terracotta}" stroke-width="2.6"/>`;
        bubblesSvg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${PALETTE.ivory}"/>`;
      } else if (b.kind === "repeat") {
        bubblesSvg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${PALETTE.ivory}"/>`;
      } else {
        bubblesSvg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${PALETTE.bg}" stroke="${PALETTE.sand}" stroke-width="1.5" opacity="0.85"/>`;
      }
      if (b.sessions >= 4) {
        bubblesSvg += `<text x="${cx.toFixed(1)}" y="${(cy + 6).toFixed(1)}" text-anchor="middle" fill="${PALETTE.darkInk}" font-size="${b.sessions >= 10 ? 19 : 16}" font-weight="800" pointer-events="none">${b.sessions}</text>`;
      }
      bubblesSvg += `</g></g>`;
    });

    return svgShell(w, h, `
      ${headerTitle(w, `${p.multi_mentees_pct}% of mentees drove ${p.multi_sessions_pct}% of all 2026 mentorship sessions`)}

      <text x="112" y="382" fill="${PALETTE.ivory}" font-size="68" font-weight="800" letter-spacing="-2">${p.multi_mentees_pct}%</text>
      <text x="112" y="416" fill="${PALETTE.ivory}" font-size="22" font-weight="600">of mentees</text>
      <text x="112" y="446" fill="${PALETTE.muted}" font-size="18">${p.multi_mentees} multi-session &amp;</text>
      <text x="112" y="470" fill="${PALETTE.muted}" font-size="18">returning mentees</text>
      <line class="anim-bar-right" style="--delay:0.25s;" x1="306" y1="402" x2="430" y2="402" stroke="${PALETTE.muted}" stroke-width="1.4" opacity="0.7"/>

      ${bubblesSvg}

      <path class="anim-draw" style="--dash-len:520;--dur:0.8s;--delay:0.35s;" d="M1126,184 L1144,184 L1144,640 L1126,640" fill="none" stroke="${PALETTE.muted}" stroke-width="1.4" opacity="0.65"/>
      <text x="1176" y="382" fill="${PALETTE.terracotta}" font-size="68" font-weight="800" letter-spacing="-2">${p.multi_sessions_pct}%</text>
      <text x="1176" y="416" fill="${PALETTE.ivory}" font-size="22" font-weight="600">of all sessions</text>
      <text x="1176" y="446" fill="${PALETTE.muted}" font-size="18">${p.multi_sessions} of ${snap.totals.sessions} total sessions</text>

      <circle cx="112" cy="720" r="8.5" fill="${PALETTE.ivory}"/>
      <text x="132" y="726" fill="${PALETTE.sand}" font-size="17">Repeat in 2026 (${p.repeat_2026_count})</text>

      <circle cx="354" cy="720" r="11.5" fill="none" stroke="${PALETTE.terracotta}" stroke-width="2.2"/>
      <circle cx="354" cy="720" r="8" fill="${PALETTE.ivory}"/>
      <text x="378" y="726" fill="${PALETTE.sand}" font-size="17">Returned from 2025 → 2026 (${p.returned_2025_count} · drove ${p.returned_2025_sessions_pct}% of sessions)</text>

      <circle cx="888" cy="720" r="8.5" fill="none" stroke="${PALETTE.sand}" stroke-width="1.5"/>
      <text x="908" y="726" fill="${PALETTE.sand}" font-size="17">Single focused session (${p.single_count})</text>
    `, "has-hover-soft");
  }

  /* ------------------------------------------------------------------------
     8. AI SURGE WAFFLE (gif02_ai_waffle_surge — real in-place dot wave!)
     ------------------------------------------------------------------------ */
  function waffleMeta(snap, phase) {
    const ai = snap.ai_surge;
    return {
      "2025": { eyebrow: "2025 BASELINE", pct: ai.pct_2025, caption: "Early curiosity & side experiments" },
      "h1":   { eyebrow: "EARLY 2026 (H1)", pct: ai.h1_pct, caption: `${snap.totals.h1_transcripts} recorded H1 sessions` },
      "h2":   { eyebrow: "LATE 2026 (H2)", pct: ai.h2_pct, caption: `Near-universal table stakes (${ai.h2_ai_count} of ${ai.h2_total} calls)` },
    }[phase] || { eyebrow: "LATE 2026 (H2)", pct: ai.h2_pct, caption: "Near-universal table stakes" };
  }

  function renderAiWaffle(snap, phase = "h2") {
    const w = 960, h = 560;
    const ai = snap.ai_surge;
    const cfg = waffleMeta(snap, phase);

    let dots = "";
    const startX = 460, startY = 114, step = 41, r = 17.5;
    for (let i = 0; i < 100; i++) {
      const col = i % 10;
      const row = Math.floor(i / 10);
      const cx = startX + col * step;
      const cy = startY + row * step;
      const active = i < cfg.pct;
      const waveMs = (row + col) * 24;
      dots += `<circle data-wdot="${i}" cx="${cx}" cy="${cy}" r="${r}" fill="${active ? PALETTE.terracotta : PALETTE.gold}" style="transition: fill 0.34s ease ${waveMs}ms;"/>`;
    }

    return svgShell(w, h, `
      <text x="56" y="56" fill="${PALETTE.ivory}" font-size="24" font-weight="700" letter-spacing="-0.4">AI went from a ~${ai.pct_2025}% novelty to ${ai.h2_pct}% of late-2026 sessions</text>
      <line x1="56" y1="74" x2="904" y2="74" stroke="${PALETTE.rule}" stroke-width="1"/>

      <text data-role="waffle-eyebrow" x="64" y="168" fill="${PALETTE.gold}" font-size="13.5" font-weight="700" letter-spacing="2.2">${esc(cfg.eyebrow)}</text>
      <text data-role="waffle-pct" x="60" y="274" fill="${PALETTE.terracotta}" font-size="94" font-weight="800" letter-spacing="-3">${cfg.pct}%</text>
      <text x="64" y="328" fill="${PALETTE.ivory}" font-size="25" font-weight="600">of sessions</text>
      <text x="64" y="358" fill="${PALETTE.ivory}" font-size="25" font-weight="600">discussed AI</text>
      <line x1="64" y1="386" x2="232" y2="386" stroke="${PALETTE.rule}" stroke-width="1.2"/>
      <text data-role="waffle-caption" x="64" y="420" fill="${PALETTE.sand}" font-size="16">${esc(cfg.caption)}</text>

      <circle cx="72" cy="480" r="7" fill="${PALETTE.terracotta}"/>
      <text x="90" y="485" fill="${PALETTE.ivory}" font-size="14.5" font-weight="500">Discussed AI</text>
      <circle cx="218" cy="480" r="7" fill="${PALETTE.gold}"/>
      <text x="236" y="485" fill="${PALETTE.sand}" font-size="14.5">No AI mention</text>

      ${dots}
    `);
  }

  function animateAiWaffle(container, snap, targetPhase) {
    const svg = container?.querySelector("svg");
    if (!svg) return false;
    const pctEl = svg.querySelector('[data-role="waffle-pct"]');
    const eyeEl = svg.querySelector('[data-role="waffle-eyebrow"]');
    const capEl = svg.querySelector('[data-role="waffle-caption"]');
    if (!pctEl) return false;

    const cfg = waffleMeta(snap, targetPhase);
    if (eyeEl) eyeEl.textContent = cfg.eyebrow;
    if (capEl) capEl.textContent = cfg.caption;

    // Flip all 100 dots in-place so their CSS diagonal wave fires smoothly
    svg.querySelectorAll("[data-wdot]").forEach((dot) => {
      const i = Number(dot.getAttribute("data-wdot"));
      dot.setAttribute("fill", i < cfg.pct ? PALETTE.terracotta : PALETTE.gold);
    });

    const fromPct = parseInt(pctEl.textContent, 10) || cfg.pct;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (container._rafId) cancelAnimationFrame(container._rafId);
    if (reduced || fromPct === cfg.pct) {
      pctEl.textContent = `${cfg.pct}%`;
      return true;
    }
    const start = performance.now();
    const dur = 580;
    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      pctEl.textContent = `${Math.round(fromPct + (cfg.pct - fromPct) * ease)}%`;
      if (p < 1) container._rafId = requestAnimationFrame(tick);
    }
    container._rafId = requestAnimationFrame(tick);
    return true;
  }

  /* ------------------------------------------------------------------------
     9. 2025 -> 2026 THEMATIC SHIFTS SLOPEGRAPH (chart_2026_shifts)
     ------------------------------------------------------------------------ */
  function spreadPositions(items, minGap) {
    const arr = items.map((it) => ({ ...it })).sort((a, b) => a.y - b.y);
    for (let pass = 0; pass < 12; pass++) {
      for (let i = 1; i < arr.length; i++) {
        const diff = arr[i].y - arr[i - 1].y;
        if (diff < minGap) {
          const push = (minGap - diff) / 2;
          arr[i - 1].y -= push;
          arr[i].y += push;
        }
      }
    }
    return arr;
  }

  function renderThematicShifts(snap) {
    const w = 1500, h = 813;
    const th = snap.themes;
    const rows = th.rows;
    const x25 = 470, x26 = 970;
    const topY = 230, botY = 690;
    const maxPct = Math.max(76, ...rows.map((r) => Math.max(r.pct_2025, r.pct_2026)));
    const yOf = (p) => botY - (p / maxPct) * (botY - topY);

    const colorMap = {
      terracotta: PALETTE.terracotta,
      gold: PALETTE.gold,
      slate: PALETTE.slate,
      sage: PALETTE.sage,
      muted: PALETTE.sand,
    };

    const leftLabels = spreadPositions(rows.map((r) => ({ key: r.key, y: yOf(r.pct_2025), r })), 34);
    const rightLabels = spreadPositions(rows.map((r) => ({ key: r.key, y: yOf(r.pct_2026), r })), 34);
    const leftMap = Object.fromEntries(leftLabels.map((x) => [x.key, x.y]));
    const rightMap = Object.fromEntries(rightLabels.map((x) => [x.key, x.y]));

    let linesSvg = "";
    rows.forEach((r, idx) => {
      const y1 = yOf(r.pct_2025);
      const y2 = yOf(r.pct_2026);
      const len = Math.ceil(Math.hypot(x26 - x25, y2 - y1)) + 8;
      const col = colorMap[r.color] || PALETTE.sand;
      const isHighlight = r.color === "terracotta";
      const delay = (0.1 + idx * 0.08).toFixed(2);
      const endDelay = (0.55 + idx * 0.08).toFixed(2);

      linesSvg += `<g class="svg-interactive focus-item" data-tt-title="${esc(r.label)}" data-tt-sub="2025: ${r.pct_2025}% (${r.count_2025}/${th.n_2025}) → 2026: ${r.pct_2026}% (${r.count_2026}/${th.n_2026})">`;
      // Invisible wider hit area for effortless line hovering
      linesSvg += `<line x1="${x25}" y1="${y1.toFixed(1)}" x2="${x26}" y2="${y2.toFixed(1)}" stroke="transparent" stroke-width="22"/>`;
      linesSvg += `<line class="anim-draw" style="--dash-len:${len};--dur:0.8s;--delay:${delay}s;" x1="${x25}" y1="${y1.toFixed(1)}" x2="${x26}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="${isHighlight ? 4 : 3.2}" stroke-linecap="round"/>`;
      linesSvg += `<circle cx="${x25}" cy="${y1.toFixed(1)}" r="7.5" fill="${PALETTE.bg}" stroke="${col}" stroke-width="3"/>`;
      linesSvg += `<circle class="anim-pop" style="--delay:${endDelay}s;" cx="${x26}" cy="${y2.toFixed(1)}" r="7.5" fill="${col}"/>`;

      const ly = leftMap[r.key];
      linesSvg += `<text x="${x25 - 22}" y="${(ly + 6).toFixed(1)}" text-anchor="end" fill="${PALETTE.sand}" font-size="19.5" font-weight="600">${r.pct_2025}%</text>`;
      linesSvg += `<text x="${x25 - 76}" y="${(ly + 6).toFixed(1)}" text-anchor="end" fill="${PALETTE.sand}" font-size="19.5">${esc(r.label)}</text>`;

      const ry = rightMap[r.key];
      linesSvg += `<text class="anim-fade-up" style="--delay:${endDelay}s;" x="${x26 + 22}" y="${(ry + 6).toFixed(1)}" text-anchor="start" fill="${PALETTE.ivory}" font-size="19.5" font-weight="700">${r.pct_2026}%</text>`;
      linesSvg += `<text class="anim-fade-up" style="--delay:${endDelay}s;" x="${x26 + 82}" y="${(ry + 6).toFixed(1)}" text-anchor="start" fill="${isHighlight ? PALETTE.terracotta : PALETTE.ivory}" font-size="19.5" font-weight="700">${esc(r.label)}</text>`;
      linesSvg += `</g>`;
    });

    const agRow = rows.find((r) => r.key === "agents");
    const multMatch = agRow?.label.match(/\((\d+×)\)/);
    const multStr = multMatch ? multMatch[1] : "10×";
    const footN = th.n_2025 === th.n_2026 ? `n = ${th.n_2025} in 2025 &amp; 2026` : `n = ${th.n_2025} in 2025 · n = ${th.n_2026} in 2026`;

    return svgShell(w, h, `
      ${headerTitle(w, `Agentic UX jumped ${multStr} — alongside side projects and career anxiety`)}

      <text x="${x25}" y="165" text-anchor="middle" fill="${PALETTE.sand}" font-size="26" font-weight="700">2025</text>
      <text x="${x26}" y="165" text-anchor="middle" fill="${PALETTE.ivory}" font-size="26" font-weight="700">2026</text>
      <line x1="${x25}" y1="184" x2="${x25}" y2="726" stroke="${PALETTE.rule}" stroke-width="1.2"/>
      <line x1="${x26}" y1="184" x2="${x26}" y2="726" stroke="${PALETTE.rule}" stroke-width="1.2"/>

      ${linesSvg}

      <text x="750" y="776" text-anchor="middle" fill="${PALETTE.muted}" font-size="17">Apples-to-apples share of full-year mentee notes (${footN}) · *Career anxiety surged to ${snap.ai_surge.h2_anxiety_pct}% of H2 transcripts</text>
    `, "has-hover-focus");
  }

  /* ------------------------------------------------------------------------
     10. ADPLIST REVIEWS DUMBBELL PLOT (chart_adplist_reviews)
     ------------------------------------------------------------------------ */
  function renderReviewsDumbbell(snap) {
    const w = 1500, h = 750;
    const rev = snap.reviews;
    const r25 = rev["2025"], r26 = rev["2026"];
    const badges = [
      { key: "Amazing problem solver", accent: "sage" },
      { key: "Technically competent", accent: "sage" },
      { key: "Constructive", accent: "terracotta" },
      { key: "Insightful", accent: "sand" },
      { key: "Positive attitude", accent: "sage" },
      { key: "Approachable", accent: "sage" },
      { key: "Professional", accent: "terracotta" },
    ];

    const x0 = 354, x100 = 884;
    const xOf = (p) => x0 + (p / 100) * (x100 - x0);
    const startY = 230, gapY = 69;

    let rowsSvg = "";
    badges.forEach((b, i) => {
      const y = startY + i * gapY;
      const p25 = Math.round((100 * (r25.badges[b.key] || 0)) / Math.max(1, r25.n));
      const p26 = Math.round((100 * (r26.badges[b.key] || 0)) / Math.max(1, r26.n));
      const col = b.accent === "terracotta" ? PALETTE.terracotta : b.accent === "sage" ? PALETTE.sage : PALETTE.sand;
      const isTerr = b.accent === "terracotta";
      const xA = xOf(p25), xB = xOf(p26);
      const delay = (0.1 + i * 0.065).toFixed(2);
      const spanLen = Math.max(12, Math.ceil(Math.abs(xB - xA)));

      rowsSvg += `<g class="svg-interactive focus-item" data-tt-title="${esc(b.key)}" data-tt-sub="2025: ${p25}% (${r25.badges[b.key] || 0}/${r25.n}) → 2026: ${p26}% (${r26.badges[b.key] || 0}/${r26.n})">`;
      rowsSvg += `<rect x="64" y="${y - 26}" width="944" height="52" fill="transparent"/>`;
      rowsSvg += `<line x1="${x0}" y1="${y}" x2="${x100}" y2="${y}" stroke="${PALETTE.surface2}" stroke-width="4" stroke-linecap="round"/>`;
      rowsSvg += `<text x="${x0 - 26}" y="${y + 7}" text-anchor="end" fill="${isTerr ? PALETTE.terracotta : PALETTE.ivory}" font-size="20" font-weight="${isTerr ? 700 : 600}">${esc(b.key)}</text>`;

      if (p25 === 100 && p26 === 100) {
        rowsSvg += `<line class="anim-draw" style="--dash-len:540;--dur:0.75s;--delay:${delay}s;" x1="${x0}" y1="${y}" x2="${x100}" y2="${y}" stroke="${PALETTE.sage}" stroke-width="4" opacity="0.7"/>`;
        rowsSvg += `<circle class="anim-pop" style="--delay:${(0.45 + i * 0.06).toFixed(2)}s;" cx="${x100}" cy="${y}" r="8.5" fill="${PALETTE.sage}"/>`;
        rowsSvg += `<text x="${x100 + 18}" y="${y + 6}" fill="${PALETTE.sage}" font-size="17" font-weight="600">100% both yrs</text>`;
      } else {
        rowsSvg += `<line class="anim-draw" style="--dash-len:${spanLen};--dur:0.65s;--delay:${delay}s;" x1="${xA.toFixed(1)}" y1="${y}" x2="${xB.toFixed(1)}" y2="${y}" stroke="${col}" stroke-width="${isTerr ? 5.5 : 3.6}"/>`;
        rowsSvg += `<circle cx="${xA.toFixed(1)}" cy="${y}" r="8" fill="${PALETTE.bg}" stroke="${PALETTE.sand}" stroke-width="2.5"/>`;
        rowsSvg += `<circle class="anim-pop" style="--delay:${(0.38 + i * 0.065).toFixed(2)}s;" cx="${xB.toFixed(1)}" cy="${y}" r="${isTerr ? 9.5 : 8}" fill="${col}"/>`;
        const maxX = Math.max(xA, xB);
        rowsSvg += `<text x="${(maxX + 18).toFixed(1)}" y="${y + 6}" fill="${isTerr ? PALETTE.terracotta : PALETTE.sand}" font-size="17.5" font-weight="${isTerr ? 700 : 600}">${p25}% → ${p26}%</text>`;
      }
      rowsSvg += `</g>`;
    });

    const cons25 = Math.round((100 * (r25.badges["Constructive"] || 0)) / Math.max(1, r25.n));
    const cons26 = Math.round((100 * (r26.badges["Constructive"] || 0)) / Math.max(1, r26.n));
    const prof25 = Math.round((100 * (r25.badges["Professional"] || 0)) / Math.max(1, r25.n));
    const prof26 = Math.round((100 * (r26.badges["Professional"] || 0)) / Math.max(1, r26.n));
    const profMult = prof25 > 0 ? prof26 / prof25 : 2;
    const consMult = cons25 > 0 ? Math.round(cons26 / cons25) : 2;
    const profLed = profMult >= 2.0 && cons26 < cons25 * 1.9;

    const headline = profLed
      ? `“Professional” more than doubled & “Constructive” rose ${cons25}% → ${cons26}%`
      : `“Constructive” doubled in 2026 as mentees sought honest, direct candor`;

    const c1Num = profLed ? `${profMult.toFixed(1)}×` : `${consMult}×`;
    const c1Title = profLed ? "“Professional” surged" : "“Constructive” doubled";
    const c1Line1 = profLed
      ? `${prof25}% → ${prof26}%, while “Constructive”`
      : `${cons25}% → ${cons26}% as senior mentees`;
    const c1Line2 = profLed
      ? `climbed ${cons25}% → ${cons26}% (+${cons26 - cons25} pts)`
      : `sought direct structural critique`;

    return svgShell(w, h, `
      ${headerTitle(w, headline)}

      <circle cx="${x0 + 10}" cy="160" r="7" fill="${PALETTE.bg}" stroke="${PALETTE.sand}" stroke-width="2.2"/>
      <text x="${x0 + 26}" y="166" fill="${PALETTE.sand}" font-size="17">2025 (n = ${r25.n})</text>
      <circle cx="${x0 + 188}" cy="160" r="7" fill="${PALETTE.terracotta}"/>
      <text x="${x0 + 204}" y="166" fill="${PALETTE.ivory}" font-size="17" font-weight="600">2026 (n = ${r26.n})</text>

      <line x1="${x0}" y1="196" x2="${x0}" y2="672" stroke="${PALETTE.rule}" stroke-width="1" stroke-dasharray="4 5"/>
      <line x1="${xOf(50)}" y1="196" x2="${xOf(50)}" y2="672" stroke="${PALETTE.rule}" stroke-width="1" stroke-dasharray="4 5"/>
      <line x1="${x100}" y1="196" x2="${x100}" y2="672" stroke="${PALETTE.rule}" stroke-width="1" stroke-dasharray="4 5"/>

      ${rowsSvg}

      <text x="${x0}" y="704" text-anchor="middle" fill="${PALETTE.muted}" font-size="15">0%</text>
      <text x="${xOf(50)}" y="704" text-anchor="middle" fill="${PALETTE.muted}" font-size="15">50%</text>
      <text x="${x100}" y="704" text-anchor="middle" fill="${PALETTE.muted}" font-size="15">100%</text>

      <!-- Right callout panel -->
      <line x1="1028" y1="176" x2="1028" y2="680" stroke="${PALETTE.rule}" stroke-width="1"/>
      <text x="1062" y="210" fill="${PALETTE.muted}" font-size="15" font-weight="700" letter-spacing="2">IN WRITTEN REVIEWS</text>

      <g class="anim-fade-up" style="--delay:0.25s;">
        <text x="1062" y="282" fill="${PALETTE.terracotta}" font-size="44" font-weight="800">${c1Num}</text>
        <text x="1196" y="264" fill="${PALETTE.ivory}" font-size="19" font-weight="700">${esc(c1Title)}</text>
        <text x="1196" y="290" fill="${PALETTE.sand}" font-size="15.5">${esc(c1Line1)}</text>
        <text x="1196" y="313" fill="${PALETTE.sand}" font-size="15.5">${esc(c1Line2)}</text>
      </g>
      <line x1="1062" y1="354" x2="1434" y2="354" stroke="${PALETTE.rule}" stroke-width="1"/>

      <g class="anim-fade-up" style="--delay:0.38s;">
        <text x="1062" y="440" fill="${PALETTE.ivory}" font-size="42" font-weight="800">${r26.honest_candor_pct}%</text>
        <text x="1196" y="424" fill="${PALETTE.ivory}" font-size="19" font-weight="700">Honest, open candor</text>
        <text x="1196" y="450" fill="${PALETTE.sand}" font-size="15.5">Up from ${r25.honest_candor_pct}% in 2025 —</text>
        <text x="1196" y="473" fill="${PALETTE.sand}" font-size="15.5">practical, structured conversations</text>
      </g>
      <line x1="1062" y1="518" x2="1434" y2="518" stroke="${PALETTE.rule}" stroke-width="1"/>

      <g class="anim-fade-up" style="--delay:0.50s;">
        <text x="1062" y="604" fill="${PALETTE.ivory}" font-size="42" font-weight="800">${r26.senior_lead_reviewers_pct}%</text>
        <text x="1196" y="588" fill="${PALETTE.ivory}" font-size="19" font-weight="700">Senior &amp; Lead reviewers</text>
        <text x="1196" y="614" fill="${PALETTE.sand}" font-size="15.5">More than doubled from ${r25.senior_lead_reviewers_pct}%,</text>
        <text x="1196" y="637" fill="${PALETTE.sand}" font-size="15.5">praising live notes &amp; action lists</text>
      </g>
    `, "has-hover-focus");
  }

  window.MentorshipCharts = {
    PALETTE,
    svgShell,
    headerTitle,
    renderHeroHeader,
    render2025Impact,
    renderMonthlyCadence,
    renderAwardsTimeline,
    renderWrappedHighlights,
    renderSeniorityFlip,
    animateSeniorityFlip,
    renderIndustriesVoronoi,
    renderGlobalReach,
    renderRepeatPareto,
    renderAiWaffle,
    animateAiWaffle,
    renderThematicShifts,
    renderReviewsDumbbell,
  };
})();
