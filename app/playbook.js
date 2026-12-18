/* ==========================================================================
   2026 Mentee Q&A Playbook Visual Screens (QA 01 – QA 09)
   Pixel-faithful SVG recreations with restrained editorial scroll reveals.
   ========================================================================== */

(function () {
  const C = window.MentorshipCharts.PALETTE;
  const { svgShell, headerTitle } = window.MentorshipCharts;

  /* QA 01 — Seven ways UX designers influence AI beyond the front end */
  function renderQA01() {
    const w = 1500, h = 840;
    return svgShell(w, h, `
      ${headerTitle(w, "Seven ways UX designers influence AI beyond the front end")}
      <rect x="68" y="148" width="1364" height="638" rx="28" fill="${C.deep}"/>

      <g class="anim-fade-up" style="--delay:0.06s;"><g class="focus-item">
        <path d="M98,176 H584 Q608,176 608,200 V414 Q608,434 590,446 L496,522 Q478,536 456,530 L108,452 Q86,446 86,422 V200 Q86,176 98,176 Z" fill="${C.terracottaFill}"/>
        <text x="348" y="294" text-anchor="middle" fill="${C.ivory}" font-size="28" font-weight="700">Human Taste &amp;</text>
        <text x="348" y="328" text-anchor="middle" fill="${C.ivory}" font-size="28" font-weight="700">Problem Framing</text>
        <text x="348" y="366" text-anchor="middle" fill="${C.terracotta}" font-size="18.5">Solving novel problems</text>
        <text x="348" y="391" text-anchor="middle" fill="${C.terracotta}" font-size="18.5">AI cannot extrapolate</text>
      </g></g>

      <g class="anim-fade-up" style="--delay:0.13s;"><g class="focus-item">
        <path d="M640,176 H984 Q1008,176 1008,200 V406 Q1008,426 992,438 L874,514 Q856,526 838,514 L640,420 Q624,412 624,392 V200 Q624,176 640,176 Z" fill="${C.goldFill}"/>
        <text x="816" y="286" text-anchor="middle" fill="${C.ivory}" font-size="27" font-weight="700">Dynamic UIs &amp;</text>
        <text x="816" y="320" text-anchor="middle" fill="${C.ivory}" font-size="27" font-weight="700">Infinite CUJs</text>
        <text x="816" y="356" text-anchor="middle" fill="${C.gold}" font-size="18">A2UI: data + library</text>
        <text x="816" y="380" text-anchor="middle" fill="${C.gold}" font-size="18">+ user intent</text>
      </g></g>

      <g class="anim-fade-up" style="--delay:0.20s;"><g class="focus-item">
        <path d="M1044,176 H1394 Q1416,176 1416,200 V460 Q1416,482 1396,490 L1186,536 Q1166,540 1150,526 L1038,448 Q1024,438 1024,416 V200 Q1024,176 1044,176 Z" fill="${C.sageFill}"/>
        <text x="1220" y="302" text-anchor="middle" fill="${C.ivory}" font-size="28" font-weight="700">UX-Driven</text>
        <text x="1220" y="336" text-anchor="middle" fill="${C.ivory}" font-size="28" font-weight="700">APIs</text>
        <text x="1220" y="374" text-anchor="middle" fill="${C.sage}" font-size="18.5">Shaping backend data for</text>
        <text x="1220" y="399" text-anchor="middle" fill="${C.sage}" font-size="18.5">both humans &amp; agents</text>
      </g></g>

      <g class="anim-fade-up" style="--delay:0.27s;"><g class="focus-item">
        <path d="M108,472 L462,550 Q482,554 482,576 V744 Q482,764 460,764 H108 Q86,764 86,744 V494 Q86,468 108,472 Z" fill="${C.surface}"/>
        <text x="278" y="608" text-anchor="middle" fill="${C.ivory}" font-size="23" font-weight="700">Spec-Driven</text>
        <text x="278" y="636" text-anchor="middle" fill="${C.ivory}" font-size="23" font-weight="700">Guardrails</text>
        <text x="278" y="672" text-anchor="middle" fill="${C.sand}" font-size="17">Encoding UX standards</text>
        <text x="278" y="696" text-anchor="middle" fill="${C.sand}" font-size="17">into code checks</text>
      </g></g>

      <g class="anim-fade-up" style="--delay:0.33s;"><g class="focus-item">
        <path d="M510,554 L608,452 Q624,436 644,448 L826,536 Q842,544 842,566 V744 Q842,764 820,764 H518 Q498,764 498,744 V576 Q498,564 510,554 Z" fill="${C.surface}"/>
        <text x="670" y="592" text-anchor="middle" fill="${C.ivory}" font-size="23" font-weight="700">Trust, Logs &amp;</text>
        <text x="670" y="620" text-anchor="middle" fill="${C.ivory}" font-size="23" font-weight="700">Reversibility</text>
        <text x="670" y="656" text-anchor="middle" fill="${C.sand}" font-size="17">Human vs. agent actions</text>
        <text x="670" y="680" text-anchor="middle" fill="${C.sand}" font-size="17">with clean undo</text>
      </g></g>

      <g class="anim-fade-up" style="--delay:0.39s;"><g class="focus-item">
        <path d="M864,552 L992,468 Q1010,456 1028,470 L1120,546 Q1134,558 1134,578 V744 Q1134,764 1112,764 H876 Q856,764 856,744 V572 Q856,558 864,552 Z" fill="${C.slateFill}"/>
        <text x="995" y="600" text-anchor="middle" fill="${C.ivory}" font-size="22" font-weight="700">Custom Skills</text>
        <text x="995" y="628" text-anchor="middle" fill="${C.ivory}" font-size="22" font-weight="700">&amp; MCPs</text>
        <text x="995" y="664" text-anchor="middle" fill="${C.slate}" font-size="16.5">Reusable UX context</text>
        <text x="995" y="688" text-anchor="middle" fill="${C.slate}" font-size="16.5">for coding agents</text>
      </g></g>

      <g class="anim-fade-up" style="--delay:0.45s;"><g class="focus-item">
        <path d="M1164,556 L1394,508 Q1416,504 1416,526 V744 Q1416,764 1394,764 H1168 Q1148,764 1148,744 V578 Q1148,560 1164,556 Z" fill="${C.surface}"/>
        <text x="1282" y="614" text-anchor="middle" fill="${C.ivory}" font-size="21.5" font-weight="700">Research Eval &amp;</text>
        <text x="1282" y="642" text-anchor="middle" fill="${C.ivory}" font-size="21.5" font-weight="700">Stress-Testing</text>
        <text x="1282" y="676" text-anchor="middle" fill="${C.sand}" font-size="16.5">Validating AI outputs</text>
        <text x="1282" y="700" text-anchor="middle" fill="${C.sand}" font-size="16.5">with real users</text>
      </g></g>
    `, "has-hover-soft");
  }

  /* QA 02 — Intentional AI Compass & A BOSS Prompting Architecture */
  function renderQA02() {
    const w = 1500, h = 775;
    const boss = [
      { l: "A", t: "Actor", d: "Define the expert role (e.g. Staff UX Researcher)", hi: true },
      { l: "B", t: "Background", d: "Product context, target users &amp; constraints", hi: false },
      { l: "O", t: "Objective", d: "The exact deliverable or decision needed", hi: true },
      { l: "S", t: "Style", d: "Tone, fidelity, format &amp; level of rigor", hi: false },
      { l: "S", t: "Stipulations", d: "Guardrails, edge cases &amp; what to leave out", hi: false },
    ];
    let bossSvg = `<line class="anim-draw" style="--dash-len:420;--dur:0.85s;--delay:0.12s;" x1="828" y1="266" x2="828" y2="646" stroke="${C.rule}" stroke-width="1.5"/>`;
    boss.forEach((b, i) => {
      const y = 266 + i * 95;
      const delay = (0.16 + i * 0.09).toFixed(2);
      bossSvg += `<g class="anim-fade-up" style="--delay:${delay}s;">`;
      bossSvg += `<circle cx="828" cy="${y}" r="28" fill="${b.hi ? C.terracottaFill : C.surface}" stroke="${b.hi ? C.terracotta : C.muted}" stroke-width="${b.hi ? 2.2 : 1.4}"/>`;
      bossSvg += `<text x="828" y="${y + 9}" text-anchor="middle" fill="${C.terracotta}" font-size="24" font-weight="700">${b.l}</text>`;
      bossSvg += `<text x="880" y="${y - 2}" fill="${C.ivory}" font-size="22" font-weight="700">${b.t}</text>`;
      bossSvg += `<text x="880" y="${y + 24}" fill="${C.sand}" font-size="17.5">${b.d}</text>`;
      bossSvg += `</g>`;
    });

    const leftItems = [
      { old: "Listing AI tools used", now: "Tie AI directly to a UX outcome", sub1: "Stress-testing 3 directions, live-data prototypes, or", sub2: "halving synthesis time." },
      { old: "Generating polished UI mocks", now: "Show AI across the full lifecycle", sub1: "NotebookLM for synthesis, heuristic audits on", sub2: "recordings, prioritization." },
      { old: "Waiting on regulated IT approval", now: "Ship a time-boxed weekend build", sub1: "Use free tools (AI Studio, Gemini Canvas, Claude) to", sub2: "prove agency." },
    ];
    let leftSvg = "";
    leftItems.forEach((it, i) => {
      const y = 240 + i * 165;
      const delay = (0.08 + i * 0.11).toFixed(2);
      if (i > 0) leftSvg += `<line x1="70" y1="${y - 36}" x2="682" y2="${y - 36}" stroke="${C.rule}" stroke-width="1"/>`;
      leftSvg += `<g class="anim-fade-up" style="--delay:${delay}s;">`;
      leftSvg += `<text x="70" y="${y}" fill="${C.muted}" font-size="18.5" text-decoration="line-through">${it.old}</text>`;
      leftSvg += `<text x="70" y="${y + 36}" fill="${C.ivory}" font-size="25" font-weight="700">${it.now}</text>`;
      leftSvg += `<text x="70" y="${y + 66}" fill="${C.sand}" font-size="17.5">${it.sub1}</text>`;
      leftSvg += `<text x="70" y="${y + 90}" fill="${C.sand}" font-size="17.5">${it.sub2}</text>`;
      leftSvg += `</g>`;
    });

    return svgShell(w, h, `
      ${headerTitle(w, "Hiring teams don’t care that you used AI — they care why")}
      <text x="70" y="176" fill="${C.muted}" font-size="15.5" font-weight="700" letter-spacing="2.2">REFRAMING AI IN YOUR PORTFOLIO</text>
      ${leftSvg}

      <line x1="740" y1="146" x2="740" y2="718" stroke="${C.rule}" stroke-width="1"/>
      <text x="800" y="176" fill="${C.terracotta}" font-size="15.5" font-weight="700" letter-spacing="2.2">THE “A BOSS” PROMPTING ARCHITECTURE</text>
      <text x="800" y="206" fill="${C.sand}" font-size="17.5">Tooling churns monthly — long, context-rich prompts endure</text>
      ${bossSvg}
    `);
  }

  /* QA 03 — Skim, Dip, Dive + Live Interview Deck */
  function renderQA03() {
    const w = 1500, h = 775;
    const steps = [
      { n: "01", t: "Sizzle Reel Opener", d1: "Hook the panel in 60 seconds with", d2: "your sharpest outcome before", d3: "rewinding.", fill: C.terracotta, stroke: C.terracotta, numCol: C.darkInk },
      { n: "02", t: "“Light” Story Deck", d1: "Visual-first slides with minimal", d2: "text so listeners watch you, not", d3: "paragraphs.", fill: C.bg, stroke: C.terracotta, numCol: C.ivory },
      { n: "03", t: "“Heavy” Q&amp;A Appendix", d1: "Backup slides with metrics, edge", d2: "cases &amp; research ready on demand.", d3: "", fill: C.bg, stroke: C.terracotta, numCol: C.ivory },
    ];
    let rightSvg = `<line class="anim-draw" style="--dash-len:360;--dur:0.8s;--delay:0.22s;" x1="1008" y1="278" x2="1008" y2="604" stroke="${C.terracotta}" stroke-width="1.6" opacity="0.7"/>`;
    steps.forEach((s, i) => {
      const y = 278 + i * 162;
      const delay = (0.24 + i * 0.13).toFixed(2);
      rightSvg += `<g class="anim-fade-up" style="--delay:${delay}s;">`;
      rightSvg += `<circle cx="1008" cy="${y}" r="20" fill="${s.fill}" stroke="${s.stroke}" stroke-width="2"/>`;
      rightSvg += `<text x="1008" y="${y + 6}" text-anchor="middle" fill="${s.numCol}" font-size="14" font-weight="800">${s.n}</text>`;
      rightSvg += `<text x="1048" y="${y + 6}" fill="${C.ivory}" font-size="24" font-weight="700">${s.t}</text>`;
      rightSvg += `<text x="1048" y="${y + 38}" fill="${C.sand}" font-size="17.5">${s.d1}</text>`;
      rightSvg += `<text x="1048" y="${y + 62}" fill="${C.sand}" font-size="17.5">${s.d2}</text>`;
      if (s.d3) rightSvg += `<text x="1048" y="${y + 86}" fill="${C.sand}" font-size="17.5">${s.d3}</text>`;
      rightSvg += `</g>`;
    });

    return svgShell(w, h, `
      ${headerTitle(w, "Two formats, two audiences: a 30-second website and a visual live deck")}
      <text x="70" y="172" fill="${C.muted}" font-size="15.5" font-weight="700" letter-spacing="2.2">OFFLINE WEBSITE · PROGRESSIVE DISCLOSURE</text>

      <!-- Funnel tiers cascade top-to-bottom mirroring progressive disclosure -->
      <g class="anim-fade-up" style="--delay:0.08s;"><g class="focus-item">
        <polygon points="70,204 880,204 858,348 92,348" fill="${C.terracottaFill}" stroke="${C.terracotta}" stroke-width="1.6"/>
        <text x="108" y="272" fill="${C.terracotta}" font-size="40" font-weight="800">30s</text>
        <text x="108" y="302" fill="${C.ivory}" font-size="14" font-weight="700" letter-spacing="2.5">SKIM</text>
        <text x="224" y="264" fill="${C.ivory}" font-size="20" font-weight="700">Niche, role &amp; headline outcome visible above the fold.</text>
        <text x="224" y="294" fill="${C.sand}" font-size="17">Recruiter screening · 79% scan, not read (NN/g)</text>
      </g></g>

      <g class="anim-fade-up" style="--delay:0.20s;"><g class="focus-item">
        <polygon points="110,368 840,368 818,512 132,512" fill="${C.goldFill}" stroke="${C.gold}" stroke-width="1.6"/>
        <text x="148" y="436" fill="${C.gold}" font-size="40" font-weight="800">2m</text>
        <text x="148" y="466" fill="${C.ivory}" font-size="14" font-weight="700" letter-spacing="2.5">DIP</text>
        <text x="266" y="428" fill="${C.ivory}" font-size="20" font-weight="700">Annotated key screens, constraints &amp; P0–P2 impact.</text>
        <text x="266" y="458" fill="${C.sand}" font-size="17">Hiring manager scan</text>
      </g></g>

      <g class="anim-fade-up" style="--delay:0.32s;"><g class="focus-item">
        <polygon points="150,532 800,532 778,674 172,674" fill="${C.sageFill}" stroke="${C.sage}" stroke-width="1.6"/>
        <text x="188" y="600" fill="${C.sage}" font-size="40" font-weight="800">5m+</text>
        <text x="188" y="630" fill="${C.ivory}" font-size="14" font-weight="700" letter-spacing="2.5">DIVE</text>
        <text x="306" y="592" fill="${C.ivory}" font-size="20" font-weight="700">Scrappy WIP sketches, rejected paths &amp; research.</text>
        <text x="306" y="622" fill="${C.sand}" font-size="17">Deep-dive evaluator</text>
      </g></g>

      <text x="475" y="726" text-anchor="middle" fill="${C.muted}" font-size="17">Test with a 30-second phone timer — you’re selling your impact, not the product</text>

      <line x1="930" y1="146" x2="930" y2="718" stroke="${C.rule}" stroke-width="1"/>
      <text x="988" y="172" fill="${C.terracotta}" font-size="15.5" font-weight="700" letter-spacing="2.2">LIVE INTERVIEW DECK</text>
      <text x="988" y="204" fill="${C.sand}" font-size="17.5">Strip prose — your voice carries the narrative</text>
      ${rightSvg}
    `, "has-hover-soft");
  }

  /* QA 04 — Show the Struggle */
  function renderQA04() {
    const w = 1500, h = 775;
    return svgShell(w, h, `
      ${headerTitle(w, "In an era of AI-polished mocks, messy process is your proof of craft")}

      <text x="70" y="172" fill="${C.muted}" font-size="15.5" font-weight="700" letter-spacing="2.2">TRIGGERS SKEPTICISM · LINEAR &amp; FLAT</text>
      <rect x="70" y="200" width="576" height="316" rx="18" fill="${C.surface}" stroke="${C.rule}" stroke-width="1.4" stroke-dasharray="4 4"/>
      ${[110, 288, 466].map((x) => `
        <rect x="${x}" y="242" width="142" height="196" rx="12" fill="${C.bg}" stroke="${C.rule}" stroke-width="1.4"/>
        <rect x="${x + 18}" y="264" width="106" height="54" rx="6" fill="${C.surface2}"/>
        <line x1="${x + 18}" y1="342" x2="${x + 116}" y2="342" stroke="${C.rule}" stroke-width="4" stroke-linecap="round"/>
        <line x1="${x + 18}" y1="362" x2="${x + 98}" y2="362" stroke="${C.rule}" stroke-width="4" stroke-linecap="round"/>
        <line x1="${x + 18}" y1="382" x2="${x + 108}" y2="382" stroke="${C.rule}" stroke-width="4" stroke-linecap="round"/>
      `).join("")}
      <text x="358" y="484" text-anchor="middle" fill="${C.muted}" font-size="17.5">Unannotated final screens · “Everything went to plan”</text>

      <line x1="70" y1="560" x2="90" y2="560" stroke="${C.muted}" stroke-width="2.5"/>
      <text x="108" y="566" fill="${C.sand}" font-size="18.5">Fairy-tale linear path with zero constraints or pushback</text>
      <line x1="70" y1="606" x2="90" y2="606" stroke="${C.muted}" stroke-width="2.5"/>
      <text x="108" y="612" fill="${C.sand}" font-size="18.5">Flat UI galleries hiding what you actually owned</text>
      <line x1="70" y1="652" x2="90" y2="652" stroke="${C.muted}" stroke-width="2.5"/>
      <text x="108" y="658" fill="${C.sand}" font-size="18.5">Only the winning design — reads like a template or marketing</text>

      <line x1="698" y1="146" x2="698" y2="718" stroke="${C.rule}" stroke-width="1"/>

      <text x="748" y="172" fill="${C.terracotta}" font-size="15.5" font-weight="700" letter-spacing="2.2">PROVES REAL THINKING · SHOW THE STRUGGLE</text>
      <rect x="748" y="200" width="682" height="316" rx="18" fill="${C.bg}" stroke="${C.rule}" stroke-width="1.5"/>

      <!-- WIP Sketch -->
      <g class="anim-fade-up" style="--delay:0.08s;">
        <text x="854" y="264" text-anchor="middle" fill="${C.gold}" font-size="14" font-weight="700" letter-spacing="1.4">WIP SKETCH</text>
        <rect x="784" y="286" width="142" height="132" rx="14" fill="${C.surface}" stroke="${C.gold}" stroke-width="1.8" stroke-dasharray="6 5"/>
        <path d="M810,322 Q854,310 898,322" fill="none" stroke="${C.gold}" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="810" y1="354" x2="896" y2="354" stroke="${C.gold}" stroke-width="2" opacity="0.8"/>
        <line x1="810" y1="376" x2="872" y2="376" stroke="${C.gold}" stroke-width="2" opacity="0.8"/>
      </g>

      <!-- Branching curves draw out -->
      <path d="M926,352 C966,352 978,278 1024,278" fill="none" stroke="${C.muted}" stroke-width="2" stroke-dasharray="4 5"/>
      <path class="anim-draw" style="--dash-len:180;--dur:0.65s;--delay:0.26s;" d="M926,352 C966,352 978,412 1024,412" fill="none" stroke="${C.terracotta}" stroke-width="3"/>

      <!-- Option A killed -->
      <g class="anim-fade-up" style="--delay:0.22s;">
        <rect x="1024" y="242" width="156" height="72" rx="10" fill="${C.surface}" stroke="${C.rule}" stroke-width="1.4"/>
        <text x="1102" y="274" text-anchor="middle" fill="${C.muted}" font-size="16" font-weight="600">Option A (Killed)</text>
        <text x="1102" y="297" text-anchor="middle" fill="${C.muted}" font-size="14">Failed user test</text>
      </g>

      <!-- Pivot Option B -->
      <g class="anim-fade-up" style="--delay:0.36s;">
        <rect x="1024" y="372" width="156" height="78" rx="10" fill="${C.terracottaFill}" stroke="${C.terracotta}" stroke-width="1.8"/>
        <text x="1102" y="405" text-anchor="middle" fill="${C.ivory}" font-size="16" font-weight="700">Pivot → Option B</text>
        <text x="1102" y="429" text-anchor="middle" fill="${C.terracotta}" font-size="14">Stakeholder trade-off</text>
      </g>

      <!-- Arrow to Annotated Ship -->
      <line class="anim-draw" style="--dash-len:80;--dur:0.45s;--delay:0.52s;" x1="1180" y1="412" x2="1236" y2="412" stroke="${C.sage}" stroke-width="2.4"/>
      <path class="anim-fade-up" style="--delay:0.62s;" d="M1228,404 L1238,412 L1228,420" fill="none" stroke="${C.sage}" stroke-width="2.4" stroke-linecap="round"/>

      <!-- Annotated Ship -->
      <g class="anim-fade-up" style="--delay:0.56s;">
        <text x="1320" y="244" text-anchor="middle" fill="${C.sage}" font-size="14" font-weight="700" letter-spacing="1.4">ANNOTATED SHIP</text>
        <rect x="1244" y="262" width="152" height="202" rx="14" fill="${C.sageFill}" stroke="${C.sage}" stroke-width="1.8"/>
        <rect x="1262" y="284" width="116" height="66" rx="8" fill="${C.bg}" stroke="${C.sage}" stroke-width="1.2"/>
        <rect x="1262" y="366" width="116" height="78" rx="8" fill="${C.bg}"/>
        <circle class="anim-pop" style="--delay:0.74s;" cx="1366" cy="296" r="10" fill="${C.terracotta}"/>
        <text class="anim-pop" style="--delay:0.74s;" x="1366" y="301" text-anchor="middle" fill="${C.darkInk}" font-size="12" font-weight="800">1</text>
        <circle class="anim-pop" style="--delay:0.84s;" cx="1276" cy="400" r="10" fill="${C.gold}"/>
        <text class="anim-pop" style="--delay:0.84s;" x="1276" y="405" text-anchor="middle" fill="${C.darkInk}" font-size="12" font-weight="800">2</text>
      </g>

      <circle cx="756" cy="560" r="5.5" fill="${C.terracotta}"/>
      <text x="776" y="566" fill="${C.ivory}" font-size="18.5" font-weight="600">Include scrappy receipts: sketches, Excalidraw flows &amp; sticky notes</text>
      <circle cx="756" cy="606" r="5.5" fill="${C.terracotta}"/>
      <text x="776" y="612" fill="${C.ivory}" font-size="18.5" font-weight="600">Document rejected directions and the user quote or heuristic that killed them</text>
      <circle cx="756" cy="652" r="5.5" fill="${C.terracotta}"/>
      <text x="776" y="658" fill="${C.ivory}" font-size="18.5" font-weight="600">Zoom, blur noise &amp; annotate exact decisions you personally drove</text>
    `);
  }

  /* QA 05 — Mid vs Senior Signals */
  function renderQA05() {
    const w = 1500, h = 775;
    const rows = [
      { dim: "PORTFOLIO BREADTH", mid: "1–2 polished case studies", sen: "3–4 varied projects across complex domains" },
      { dim: "PROBLEM SPACE", mid: "Well-scoped feature ticket", sen: "Ambiguous, cross-team problem framing" },
      { dim: "TEAM INFLUENCE", mid: "Executing PM requirements", sen: "Shaping roadmap, scope &amp; trade-offs" },
      { dim: "CORE ARTIFACTS", mid: "Polished screens &amp; specs", sen: "Systems diagrams, alignment &amp; diplomacy" },
      { dim: "SCALE &amp; STAKES", mid: "Local UI polish or flow", sen: "Org-wide, regulated, or multi-market impact" },
    ];
    let body = "";
    rows.forEach((r, i) => {
      const y = 246 + i * 108;
      const delay = (0.08 + i * 0.09).toFixed(2);
      const endDelay = (0.42 + i * 0.09).toFixed(2);
      if (i > 0) body += `<line x1="70" y1="${y - 54}" x2="1430" y2="${y - 54}" stroke="${C.rule}" stroke-width="1" opacity="0.7"/>`;
      body += `<g class="focus-item">`;
      body += `<rect x="70" y="${y - 44}" width="1360" height="88" fill="transparent"/>`;
      body += `<text x="524" y="${y + 7}" text-anchor="end" fill="${C.sand}" font-size="21">${r.mid}</text>`;
      body += `<line class="anim-draw" style="--dash-len:390;--dur:0.72s;--delay:${delay}s;" x1="550" y1="${y}" x2="926" y2="${y}" stroke="${C.terracotta}" stroke-width="3.2"/>`;
      body += `<circle cx="550" cy="${y}" r="8" fill="${C.bg}" stroke="${C.sand}" stroke-width="2.4"/>`;
      body += `<circle class="beacon-halo" style="animation-delay:${(i * 0.55).toFixed(2)}s;" cx="926" cy="${y}" r="18" fill="${C.terracotta}" opacity="0.22"/>`;
      body += `<circle class="anim-pop" style="--delay:${endDelay}s;" cx="926" cy="${y}" r="9" fill="${C.terracotta}"/>`;
      body += `<text x="738" y="${y - 18}" text-anchor="middle" fill="${C.muted}" font-size="13.5" font-weight="700" letter-spacing="2">${r.dim}</text>`;
      body += `<text class="anim-fade-up" style="--delay:${endDelay}s;" x="954" y="${y + 7}" fill="${C.ivory}" font-size="21" font-weight="700">${r.sen}</text>`;
      body += `</g>`;
    });

    return svgShell(w, h, `
      ${headerTitle(w, "Senior scope shows up in breadth, ambiguity, and influence — not just craft")}
      <text x="524" y="170" text-anchor="end" fill="${C.muted}" font-size="15" font-weight="700" letter-spacing="2.2">SIGNALS MID-LEVEL</text>
      <text x="954" y="170" fill="${C.terracotta}" font-size="15" font-weight="700" letter-spacing="2.2">SIGNALS SENIOR &amp; LEAD</text>
      ${body}
    `, "has-hover-soft");
  }

  /* QA 06 — P0 / P1 / P2 Impact Pyramid & Rewrites */
  function renderQA06() {
    const w = 1500, h = 775;
    return svgShell(w, h, `
      ${headerTitle(w, "No live analytics? Step cleanly down the P0 → P1 → P2 hierarchy")}

      <g class="anim-fade-up" style="--delay:0.28s;"><g class="focus-item">
        <polygon points="338,168 454,322 222,322" fill="${C.terracotta}"/>
        <text x="338" y="254" text-anchor="middle" fill="${C.darkInk}" font-size="29" font-weight="800">P0</text>
        <text x="338" y="284" text-anchor="middle" fill="${C.darkInk}" font-size="17" font-weight="700">Live Analytics</text>
        <text x="338" y="307" text-anchor="middle" fill="${C.darkInk}" font-size="14" opacity="0.85">Adoption · Tickets · Revenue</text>
      </g></g>

      <g class="anim-fade-up" style="--delay:0.18s;"><g class="focus-item">
        <polygon points="210,338 466,338 538,492 138,492" fill="${C.gold}"/>
        <text x="338" y="400" text-anchor="middle" fill="${C.darkInk}" font-size="29" font-weight="800">P1</text>
        <text x="338" y="432" text-anchor="middle" fill="${C.darkInk}" font-size="18.5" font-weight="700">UX Research Metrics</text>
        <text x="338" y="458" text-anchor="middle" fill="${C.darkInk}" font-size="15" opacity="0.85">Task success · SUS · Confidence</text>
      </g></g>

      <g class="anim-fade-up" style="--delay:0.08s;"><g class="focus-item">
        <polygon points="126,510 550,510 622,672 54,672" fill="${C.sage}"/>
        <text x="338" y="576" text-anchor="middle" fill="${C.darkInk}" font-size="29" font-weight="800">P2</text>
        <text x="338" y="608" text-anchor="middle" fill="${C.darkInk}" font-size="18.5" font-weight="700">Guerrilla &amp; Process Metrics</text>
        <text x="338" y="634" text-anchor="middle" fill="${C.darkInk}" font-size="15" opacity="0.85">Clicks cut · Speed · Eng rework saved</text>
      </g></g>

      <text x="338" y="724" text-anchor="middle" fill="${C.muted}" font-size="17">Pairs with NN/g’s CASTLE framework for internal tools</text>

      <line x1="680" y1="146" x2="680" y2="718" stroke="${C.rule}" stroke-width="1"/>
      <text x="734" y="166" fill="${C.terracotta}" font-size="15" font-weight="700" letter-spacing="2.2">BEFORE → AFTER IMPACT REWRITES</text>

      <g class="anim-fade-up" style="--delay:0.14s;">
        <text x="734" y="226" fill="${C.sage}" font-size="14.5" font-weight="700" letter-spacing="1.8">P2 · PROCESS</text>
        <text x="734" y="260" fill="${C.muted}" font-size="18.5" text-decoration="line-through">“Built a new design system for our platform.”</text>
        <text x="734" y="298" fill="${C.ivory}" font-size="22" font-weight="700">“Built a shared design system that cut engineering</text>
        <text x="734" y="328" fill="${C.ivory}" font-size="22" font-weight="700">rework and helped 3 regulated markets ship faster.”</text>
      </g>
      <line x1="734" y1="364" x2="1430" y2="364" stroke="${C.rule}" stroke-width="1"/>

      <g class="anim-fade-up" style="--delay:0.26s;">
        <text x="734" y="402" fill="${C.gold}" font-size="14.5" font-weight="700" letter-spacing="1.8">P1 · RESEARCH</text>
        <text x="734" y="436" fill="${C.muted}" font-size="18.5" text-decoration="line-through">“Redesigned the internal lending workflow.”</text>
        <text x="734" y="474" fill="${C.ivory}" font-size="22" font-weight="700">“Lifted usability task completion from 2/10 to 10/10</text>
        <text x="734" y="504" fill="${C.ivory}" font-size="22" font-weight="700">and eliminated 4 manual approval steps.”</text>
      </g>
      <line x1="734" y1="538" x2="1430" y2="538" stroke="${C.rule}" stroke-width="1"/>

      <g class="anim-fade-up" style="--delay:0.38s;">
        <text x="734" y="576" fill="${C.terracotta}" font-size="14.5" font-weight="700" letter-spacing="1.8">P0 · LIVE SCALE</text>
        <text x="734" y="610" fill="${C.muted}" font-size="18.5" text-decoration="line-through">“Improved order tracking screens for customers.”</text>
        <text x="734" y="648" fill="${C.ivory}" font-size="22" font-weight="700">“Redesigned order tracking across 2M+ users,</text>
        <text x="734" y="678" fill="${C.ivory}" font-size="22" font-weight="700">deflecting 35% of customer support tickets.”</text>
      </g>
    `, "has-hover-soft");
  }

  /* QA 07 — 4-Beat Stakeholder Diplomacy Sequence */
  function renderQA07() {
    const w = 1500, h = 700;
    const beats = [
      { n: "01", col: C.sage, title: "Pause 3 Seconds", lines: ["Interrupt defensiveness", "and buy space to respond", "with curiosity."] },
      { n: "02", col: C.gold, title: "“Likes” → “Works”", lines: ["Ask: “How does this", "prevent us from hitting", "goal X?”"] },
      { n: "03", col: C.terracotta, title: "PSI + Back Pocket", lines: ["Problem → Solution →", "Impact. Present 1 choice;", "keep backups ready."] },
      { n: "04", col: C.terracotta, title: "Evidence Escalation", lines: ["“I tried A, B, and C. What", "else would you recommend I", "try?”"] },
    ];
    let svg = `
      <line x1="90" y1="356" x2="1410" y2="356" stroke="${C.rule}" stroke-width="1.4" stroke-dasharray="5 6"/>
      <path class="anim-draw" style="--dash-len:1450;--dur:1.15s;--delay:0.08s;" d="M90,356 Q270,290 430,356 T770,356 T1110,356 T1410,356" fill="none" stroke="${C.muted}" stroke-width="1.6" opacity="0.65"/>
    `;
    beats.forEach((b, i) => {
      const cx = 208 + i * 362;
      const delay = (0.14 + i * 0.14).toFixed(2);
      svg += `<g class="anim-fade-up" style="--delay:${delay}s;">`;
      svg += `<text x="${cx}" y="262" text-anchor="middle" fill="${b.col}" font-size="68" font-weight="800">${b.n}</text>`;
      svg += `<text x="${cx}" y="312" text-anchor="middle" fill="${C.ivory}" font-size="24" font-weight="700">${b.title}</text>`;
      svg += `<circle cx="${cx}" cy="356" r="16" fill="${b.col}" opacity="0.22"/>`;
      svg += `<circle cx="${cx}" cy="356" r="7.5" fill="${b.col}"/>`;
      b.lines.forEach((ln, j) => {
        svg += `<text x="${cx}" y="${412 + j * 27}" text-anchor="middle" fill="${C.sand}" font-size="17.5">${ln}</text>`;
      });
      svg += `</g>`;
    });

    return svgShell(w, h, `
      ${headerTitle(w, "Navigating pushback is a calm, four-beat diplomatic sequence")}
      ${svg}
      <line x1="68" y1="598" x2="1432" y2="598" stroke="${C.rule}" stroke-width="1"/>
      <text x="750" y="644" text-anchor="middle" font-size="18.5">
        <tspan fill="${C.sand}">Before beat 01: </tspan>
        <tspan fill="${C.ivory}" font-weight="700">“Make it modern” is not a UX brief</tspan>
        <tspan fill="${C.sand}"> — align on HMWs, CUJs &amp; a Stakeholder Empathy Map first.</tspan>
      </text>
    `);
  }

  /* QA 08 — Pivot Translation Map */
  function renderQA08() {
    const w = 1500, h = 750;
    const rows = [
      { col: C.terracotta, title: "PhD &amp; Academia", sub: "Research rigor &amp; synthesis", trap: "Walls of dense prose", b1: "Show, not say — translate papers into", b2: "visual CUJs" },
      { col: C.sage, title: "Software Eng", sub: "Technical &amp; AI prototyping", trap: "Jumping straight to build", b1: "Prove user problem framing before", b2: "implementation" },
      { col: C.gold, title: "Visual &amp; Graphic", sub: "High craft &amp; visual polish", trap: "Hiding the messy process", b1: "Lead with annotated wireframes &amp;", b2: "trade-offs" },
      { col: C.slate, title: "Career Break", sub: "Fresh perspective &amp; drive", trap: "AI-gap overwhelm", b1: "Ship one focused weekend AI side", b2: "project" },
    ];
    let body = "";
    rows.forEach((r, i) => {
      const y = 248 + i * 114;
      const delay = (0.08 + i * 0.1).toFixed(2);
      const endDelay = (0.36 + i * 0.1).toFixed(2);
      if (i > 0) body += `<line x1="70" y1="${y - 54}" x2="1430" y2="${y - 54}" stroke="${C.rule}" stroke-width="1" opacity="0.7"/>`;
      body += `<g class="focus-item">`;
      body += `<rect x="70" y="${y - 46}" width="1360" height="92" fill="transparent"/>`;
      body += `<line x1="70" y1="${y - 30}" x2="70" y2="${y + 24}" stroke="${r.col}" stroke-width="4" stroke-linecap="round"/>`;
      body += `<text x="92" y="${y - 4}" fill="${C.ivory}" font-size="22" font-weight="700">${r.title}</text>`;
      body += `<text x="92" y="${y + 24}" fill="${C.sand}" font-size="17">${r.sub}</text>`;
      body += `<line x1="396" y1="${y}" x2="492" y2="${y}" stroke="${C.muted}" stroke-width="1.6"/>`;
      body += `<text x="606" y="${y + 6}" text-anchor="middle" fill="${C.muted}" font-size="18.5" text-decoration="line-through">${r.trap}</text>`;
      body += `<line class="anim-draw" style="--dash-len:230;--dur:0.62s;--delay:${delay}s;" x1="720" y1="${y}" x2="932" y2="${y}" stroke="${r.col}" stroke-width="2.4"/>`;
      body += `<circle class="anim-pop" style="--delay:${endDelay}s;" cx="932" cy="${y}" r="7.5" fill="${r.col}"/>`;
      body += `<g class="anim-fade-up" style="--delay:${endDelay}s;">`;
      body += `<text x="958" y="${y - 4}" fill="${C.ivory}" font-size="21" font-weight="700">${r.b1}</text>`;
      body += `<text x="958" y="${y + 24}" fill="${C.ivory}" font-size="21" font-weight="700">${r.b2}</text>`;
      body += `</g></g>`;
    });

    return svgShell(w, h, `
      ${headerTitle(w, "Keep your origin edge — and bridge the exact gap teams worry about")}
      <text x="70" y="170" fill="${C.sage}" font-size="15" font-weight="700" letter-spacing="2.2">ORIGIN &amp; EDGE</text>
      <text x="606" y="170" text-anchor="middle" fill="${C.muted}" font-size="15" font-weight="700" letter-spacing="2.2">COMMON TRAP</text>
      <text x="958" y="170" fill="${C.terracotta}" font-size="15" font-weight="700" letter-spacing="2.2">2026 BRIDGE MOVE</text>
      ${body}
      <line x1="70" y1="664" x2="1430" y2="664" stroke="${C.rule}" stroke-width="1"/>
      <text x="70" y="706" font-size="17.5">
        <tspan fill="${C.sand}">On Master’s degrees: </tspan>
        <tspan fill="${C.ivory}" font-weight="700">mostly worth it for the network &amp; internship pipeline</tspan>
        <tspan fill="${C.sand}"> — with 3–4+ yrs experience, invest in shipped work instead.</tspan>
      </text>
    `, "has-hover-soft");
  }

  /* QA 09 — Burnout & Confidence Reset Manifesto */
  function renderQA09() {
    const w = 1500, h = 750;
    const cols = [
      { n: "01", col: C.terracotta, t1: "Protect", t2: "Leverage", p: ["Take days off now to reset.", "Decide to leave if you must", "— just try not to quit", "before landing your next", "role."] },
      { n: "02", col: C.sage, t1: "Zoom", t2: "Out", p: ["“Careers are long, jobs are", "short.” One layoff, toxic", "lead, or rough probation", "never erases years of real", "craft."] },
      { n: "03", col: C.gold, t1: "Evidence", t2: "Over Emotion", p: ["Imposter syndrome feeds on", "feelings. Keep a Kudos File", "of praise &amp; shipped wins and", "read it before interviews."] },
      { n: "04", col: C.terracotta, t1: "Rebuild", t2: "Agency", p: ["Run a 1-hour “Quick Win”", "prompt to feel momentum", "again — or mentor someone a", "step behind you."] },
    ];
    let svg = "";
    cols.forEach((c, i) => {
      const x = 70 + i * 350;
      const delay = (0.08 + i * 0.11).toFixed(2);
      if (i > 0) svg += `<line x1="${x - 36}" y1="168" x2="${x - 36}" y2="626" stroke="${C.rule}" stroke-width="1"/>`;
      svg += `<g class="anim-fade-up" style="--delay:${delay}s;">`;
      svg += `<line class="anim-bar-right" style="--delay:${delay}s;" x1="${x}" y1="176" x2="${x + 56}" y2="176" stroke="${c.col}" stroke-width="3.5" stroke-linecap="round"/>`;
      svg += `<text x="${x}" y="276" fill="${c.col}" font-size="78" font-weight="800">${c.n}</text>`;
      svg += `<text x="${x}" y="334" fill="${C.ivory}" font-size="28" font-weight="700">${c.t1}</text>`;
      svg += `<text x="${x}" y="368" fill="${C.ivory}" font-size="28" font-weight="700">${c.t2}</text>`;
      c.p.forEach((ln, j) => {
        svg += `<text x="${x}" y="${418 + j * 30}" fill="${C.sand}" font-size="18.5">${ln}</text>`;
      });
      svg += `</g>`;
    });

    return svgShell(w, h, `
      ${headerTitle(w, "Burnout is a workplace stress response — rebuild leverage and proof first")}
      ${svg}
      <line x1="70" y1="664" x2="1430" y2="664" stroke="${C.rule}" stroke-width="1"/>
      <text x="70" y="706" fill="${C.muted}" font-size="17">WHO (ICD-11) classifies burnout as chronic unmanaged workplace stress · If exhaustion persists, consult a health professional (Mayo Clinic)</text>
    `);
  }

  window.MentorshipPlaybook = {
    renderQA01,
    renderQA02,
    renderQA03,
    renderQA04,
    renderQA05,
    renderQA06,
    renderQA07,
    renderQA08,
    renderQA09,
  };
})();
