/* ==========================================================================
   Live Data Engine, Interactive Studio, Blog Interpolation & 2× PNG Exporter
   ========================================================================== */

(function () {
  const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const INDUSTRY_ORDER = [
    "FinTech & Banking", "Enterprise & B2B SaaS", "Agency & Consultancy",
    "Freelance & Early Startup", "Student & Job Seeker", "Consumer & Travel Tech",
    "Tech & Hardware", "Public Sector & Nonprofit", "Healthcare", "Academia",
  ];
  const REGION_ORDER = [
    ["United Kingdom", "London & UK-wide"],
    ["India", "Deep multi-session coaching"],
    ["Europe (ex-UK)", "DK · DE · NL · PL · CH · AZ"],
    ["United States", "East & West Coast"],
    ["Middle East & Africa", "Egypt · Tanzania"],
    ["Asia-Pacific", "Australia"],
  ];
  const THEME_META = [
    ["ai", "Any AI discussion", "terracotta"],
    ["side_projects", "Side projects & indie builds", "gold"],
    ["senior_leveling", "Senior leveling & scope", "slate"],
    ["vibe_coding", "Vibe coding & prototyping", "sage"],
    ["career_anxiety", "Career anxiety & burnout*", "muted"],
    ["agents", "Designing for agents", "terracotta"],
  ];

  const baseData = window.MENTORSHIP_DATA;
  const state = {
    datasetMode: "live", // "live" | "nov_baseline"
    viewMode: "blog",    // "blog" | "screens"
    screenFilter: "all", // "all" | "data" | "playbook"
    seniorityYear: "2026",
    seniorityAuto: false,
    wafflePhase: "h2",
    waffleAuto: false,
    sandboxSessions: [], // added interactively by user in browser
    sandboxAwards: [],
    sandboxReviews: [],
  };

  let seniorityTimer = null;
  let waffleTimer = null;

  function pct(n, d) {
    return d ? Math.round((100 * n) / d) : 0;
  }

  function formatDateShort(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return `${MONTH_NAMES[m - 1]} ${d}, ${y}`;
  }

  /* ------------------------------------------------------------------------
     Client-side live snapshot aggregator (mirrors scripts/build_dataset.py)
     ------------------------------------------------------------------------ */
  function buildLiveSnapshot() {
    if (state.datasetMode === "nov_baseline") {
      return baseData.snapshots.nov_baseline;
    }

    // Start from deep copy of registry + config, then merge any sandbox additions!
    const mentees = JSON.parse(JSON.stringify(baseData.raw_registry));
    const config = JSON.parse(JSON.stringify(baseData.config));

    state.sandboxSessions.forEach((s, idx) => {
      if (s.mode === "existing") {
        const target = mentees.find((m) => m.id === s.menteeId);
        if (target) {
          target.sessions_2026 = [...target.sessions_2026, s.date].sort();
          target.themes = Array.from(new Set([...target.themes, ...s.themes]));
        }
      } else {
        mentees.push({
          id: `m_${mentees.length + 1}`,
          doc_hash: `sandbox_${idx}`,
          seniority: s.seniority,
          industry: s.industry,
          region: s.region,
          country: s.region === "Unknown" ? null : s.region,
          non_ux_origin: s.non_ux_origin,
          between_roles: s.between_roles,
          returned_from_2025: false,
          sessions_2026: [s.date],
          themes: s.themes,
        });
      }
      if (s.hasTranscript) {
        config.transcripts_summary.h2_sessions.push({
          date: s.date,
          ai: s.themes.includes("ai"),
          anxiety: s.themes.includes("career_anxiety"),
          agents: s.themes.includes("agents"),
        });
      }
    });

    state.sandboxAwards.forEach((a) => config.awards_2026.push(a));

    state.sandboxReviews.forEach((r) => {
      config.adplist_reviews["2026"].n += 1;
      r.badges.forEach((b) => {
        config.adplist_reviews["2026"].badges[b] = (config.adplist_reviews["2026"].badges[b] || 0) + 1;
      });
    });

    // Aggregate identical to Python build_dataset.py
    const allDates = mentees.flatMap((m) => m.sessions_2026).sort();
    const totalSessions = allDates.length;
    const totalMentees = mentees.length;
    const latestDate = allDates[allDates.length - 1] || "2026-12-11";
    const latestMonth = Number(latestDate.split("-")[1]);
    const maxMonth = latestMonth >= 12 ? 12 : 11;

    const mc = {};
    allDates.forEach((d) => { const mm = Number(d.split("-")[1]); mc[mm] = (mc[mm] || 0) + 1; });
    const monthly = [];
    for (let m = 1; m <= maxMonth; m++) {
      monthly.push({
        month: m,
        label: MONTH_NAMES[m - 1],
        count: mc[m] || 0,
        is_pause: config.meta.summer_pause_months.includes(m),
      });
    }
    const maxMVal = Math.max(...monthly.map((x) => x.count), 0);
    monthly.forEach((x) => { x.is_peak = x.count === maxMVal && maxMVal > 0; });

    const h1Sess = [1, 2, 3, 4, 5, 6].reduce((s, m) => s + (mc[m] || 0), 0);
    const h2Sess = [10, 11, 12].reduce((s, m) => s + (mc[m] || 0), 0);

    // Seniority
    const senC = { "Junior & Student": 0, "Mid-level": 0, "Senior & Lead": 0, Unknown: 0 };
    mentees.forEach((m) => { senC[m.seniority] = (senC[m.seniority] || 0) + 1; });
    const senKnown = totalMentees - (senC.Unknown || 0);
    const seniority26 = {
      known_n: senKnown,
      unknown_n: senC.Unknown || 0,
      "Junior & Student": { count: senC["Junior & Student"], pct: pct(senC["Junior & Student"], senKnown) },
      "Mid-level": { count: senC["Mid-level"], pct: pct(senC["Mid-level"], senKnown) },
      "Senior & Lead": { count: senC["Senior & Lead"], pct: pct(senC["Senior & Lead"], senKnown) },
    };

    // Industries
    const indC = {};
    mentees.forEach((m) => { indC[m.industry] = (indC[m.industry] || 0) + 1; });
    const indKnown = totalMentees - (indC.Unknown || 0);
    const indItems = INDUSTRY_ORDER
      .filter((k) => (indC[k] || 0) > 0)
      .map((k) => ({ name: k, count: indC[k], pct: pct(indC[k], indKnown) }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

    // Regions
    const regM = {}, regS = {};
    const countries = new Set();
    mentees.forEach((m) => {
      regM[m.region] = (regM[m.region] || 0) + 1;
      regS[m.region] = (regS[m.region] || 0) + m.sessions_2026.length;
      if (m.country) countries.add(m.country);
    });
    const regKnownM = totalMentees - (regM.Unknown || 0);
    const regions = REGION_ORDER.map(([name, subtitle]) => ({
      name,
      subtitle,
      mentees: regM[name] || 0,
      mentees_pct: pct(regM[name] || 0, regKnownM),
      sessions: regS[name] || 0,
      sessions_pct: pct(regS[name] || 0, totalSessions),
    }));

    // Pareto
    const returned = mentees.filter((m) => m.returned_from_2025);
    const repeat26 = mentees.filter((m) => !m.returned_from_2025 && m.sessions_2026.length >= 2);
    const singles = mentees.filter((m) => !m.returned_from_2025 && m.sessions_2026.length === 1);
    const multiGroup = [...returned, ...repeat26];
    const multiSess = multiGroup.reduce((s, m) => s + m.sessions_2026.length, 0);
    const retSess = returned.reduce((s, m) => s + m.sessions_2026.length, 0);
    const bubbles = [...mentees]
      .sort((a, b) => b.sessions_2026.length - a.sessions_2026.length || (b.returned_from_2025 ? 1 : 0) - (a.returned_from_2025 ? 1 : 0))
      .map((m) => ({
        id: m.id,
        sessions: m.sessions_2026.length,
        kind: m.returned_from_2025 ? "returned" : m.sessions_2026.length >= 2 ? "repeat" : "single",
        seniority: m.seniority,
        industry: m.industry,
        region: m.region,
      }));

    // Transcripts
    const tr = config.transcripts_summary;
    const h2 = tr.h2_sessions;
    const h2Ai = h2.filter((x) => x.ai).length;
    const h2Anx = h2.filter((x) => x.anxiety).length;
    const h2Ag = h2.filter((x) => x.agents).length;

    // Themes
    const b25 = config.benchmarks_2025;
    const t26 = {};
    mentees.forEach((m) => (m.themes || []).forEach((k) => { t26[k] = (t26[k] || 0) + 1; }));
    const themeRows = THEME_META.map(([key, label, color]) => {
      const c25 = b25.themes[key] || 0;
      const p25 = pct(c25, b25.themes_notes_n);
      const c26 = t26[key] || 0;
      const p26 = pct(c26, totalMentees);
      const r25 = c25 / b25.themes_notes_n;
      const r26 = c26 / Math.max(1, totalMentees);
      const mult = key === "agents" && r25 > 0 ? Math.round(r26 / r25) : null;
      return {
        key,
        label: mult && mult >= 2 ? `${label} (${mult}×)` : label,
        base_label: label,
        color,
        count_2025: c25,
        pct_2025: p25,
        count_2026: c26,
        pct_2026: p26,
      };
    });

    const awards = [...config.awards_2026].sort((a, b) => a.month - b.month);
    const nonUx = mentees.filter((m) => m.non_ux_origin).length;
    const between = mentees.filter((m) => m.between_roles).length;

    return {
      cutoff_date: null,
      latest_session_date: latestDate,
      latest_session_label: formatDateShort(latestDate),
      totals: {
        sessions: totalSessions,
        sessions_2025: b25.total_sessions,
        sessions_yoy_pct: Math.round((100 * (totalSessions - b25.total_sessions)) / b25.total_sessions),
        mentees: totalMentees,
        transcripts: tr.h1_count + h2.length,
        h1_transcripts: tr.h1_count,
        h2_transcripts: h2.length,
        countries_confirmed: Math.max(12, countries.size),
        awards_count: awards.length,
        top1_awards_count: awards.filter((a) => a.tier === "top1").length,
        has_overall_award: Boolean(config.awards_overall_2026),
        h1_sessions: h1Sess,
        h2_sessions: h2Sess,
        non_ux_origin_pct: pct(nonUx, totalMentees),
        between_roles_pct: pct(between, totalMentees),
      },
      monthly,
      awards,
      awards_overall: config.awards_overall_2026 || null,
      awards_2025_origin: config.awards_2025_origin || null,
      wrapped: config.adplist_wrapped_2026 || null,
      seniority: { 2025: b25.seniority, 2026: seniority26 },
      industries: { known_n: indKnown, unknown_n: indC.Unknown || 0, items: indItems },
      global_reach: {
        known_mentees: regKnownM,
        unstated_mentees: regM.Unknown || 0,
        unstated_sessions: regS.Unknown || 0,
        uk_europe_pct: pct((regM["United Kingdom"] || 0) + (regM["Europe (ex-UK)"] || 0), regKnownM),
        uk_europe_2025_pct: b25.uk_europe_share_pct,
        regions,
      },
      pareto: {
        multi_mentees: multiGroup.length,
        multi_mentees_pct: pct(multiGroup.length, totalMentees),
        multi_sessions: multiSess,
        multi_sessions_pct: pct(multiSess, totalSessions),
        repeat_2026_count: repeat26.length,
        returned_2025_count: returned.length,
        returned_2025_sessions: retSess,
        returned_2025_sessions_pct: pct(retSess, totalSessions),
        single_count: singles.length,
        single_pct: pct(singles.length, totalMentees),
        bubbles,
      },
      ai_surge: {
        pct_2025: b25.ai_sessions_pct,
        h1_pct: pct(tr.h1_ai_count, tr.h1_count),
        h2_ai_count: h2Ai,
        h2_total: h2.length,
        h2_pct: pct(h2Ai, h2.length),
        h2_anxiety_count: h2Anx,
        h2_anxiety_pct: pct(h2Anx, h2.length),
        h2_agents_count: h2Ag,
        h2_agents_pct: pct(h2Ag, h2.length),
        notes_ai_pct: pct(t26.ai || 0, totalMentees),
      },
      themes: { n_2025: b25.themes_notes_n, n_2026: totalMentees, rows: themeRows },
      reviews: config.adplist_reviews,
    };
  }

  /* ------------------------------------------------------------------------
     Render all 21 screens + update live blog prose numbers
     ------------------------------------------------------------------------ */
  function renderAll() {
    const snap = buildLiveSnapshot();
    const base = baseData.snapshots.nov_baseline;
    const MC = window.MentorshipCharts;
    const MP = window.MentorshipPlaybook;

    const map = {
      "screen-hero": MC.renderHeroHeader(snap),
      "screen-2025-impact": MC.render2025Impact(baseData.post_2025_impact),
      "screen-cadence": MC.renderMonthlyCadence(snap),
      "screen-awards": MC.renderAwardsTimeline(snap),
      "screen-wrapped": MC.renderWrappedHighlights(snap),
      "screen-seniority": MC.renderSeniorityFlip(snap, state.seniorityYear),
      "screen-industries": MC.renderIndustriesVoronoi(snap),
      "screen-global": MC.renderGlobalReach(snap),
      "screen-pareto": MC.renderRepeatPareto(snap),
      "screen-ai-waffle": MC.renderAiWaffle(snap, state.wafflePhase),
      "screen-shifts": MC.renderThematicShifts(snap),
      "screen-reviews": MC.renderReviewsDumbbell(snap),
      "screen-qa01": MP.renderQA01(),
      "screen-qa02": MP.renderQA02(),
      "screen-qa03": MP.renderQA03(),
      "screen-qa04": MP.renderQA04(),
      "screen-qa05": MP.renderQA05(),
      "screen-qa06": MP.renderQA06(),
      "screen-qa07": MP.renderQA07(),
      "screen-qa08": MP.renderQA08(),
      "screen-qa09": MP.renderQA09(),
    };

    Object.entries(map).forEach(([id, svg]) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = svg;
    });

    renderQuoteGrid(snap);
    updateLiveProse(snap);
    updateDeltaStrip(snap, base);
    updateTopbarLabels(snap, base);
    attachTooltips();
    ensureGifExportButtons();
    renderSandboxList();
  }

  function renderQuoteGrid(snap) {
    const grid = document.getElementById("reviews-quote-grid");
    const quotes = snap.reviews?.featured_quotes;
    if (!grid || !Array.isArray(quotes) || !quotes.length) return;
    grid.innerHTML = quotes
      .map((q) => {
        const tagHtml = q.tag ? `<span class="quote-tag">${q.tag}</span>` : "";
        return `
          <div class="quote-card${q.tag?.includes("Wrapped") ? " quote-featured" : ""}">
            ${tagHtml}
            <blockquote>“${q.quote}”</blockquote>
            <cite>${q.attribution}</cite>
          </div>
        `;
      })
      .join("");
  }

  function updateLiveProse(snap) {
    const t = snap.totals;
    const s26 = snap.seniority["2026"];
    const inds = snap.industries.items;
    const regs = snap.global_reach.regions;
    const byName = (arr, k) => arr.find((x) => x.name === k) || { pct: 0, count: 0, mentees_pct: 0, sessions_pct: 0 };
    const th = Object.fromEntries(snap.themes.rows.map((r) => [r.key, r]));
    const r26 = snap.reviews["2026"];
    const r25 = snap.reviews["2025"];
    const cons26 = pct(r26.badges.Constructive || 0, r26.n);
    const cons25 = pct(r25.badges.Constructive || 0, r25.n);
    const prof26 = pct(r26.badges.Professional || 0, r26.n);
    const prof25 = pct(r25.badges.Professional || 0, r25.n);
    const wr = snap.wrapped || baseData.config?.adplist_wrapped_2026;

    const fullMonthNames = { 10: "October", 11: "November", 12: "December" };
    const postPauseMonths = snap.awards
      .filter((a) => a.month >= 10)
      .map((a) => fullMonthNames[a.month] || a.month_label.split(" ")[0]);
    const postPauseLabel =
      postPauseMonths.length <= 1
        ? (postPauseMonths[0] || "October")
        : postPauseMonths.length === 2
          ? `${postPauseMonths[0]} and ${postPauseMonths[1]}`
          : `${postPauseMonths.slice(0, -1).join(", ")}, and ${postPauseMonths[postPauseMonths.length - 1]}`;

    const vals = {
      sessions: t.sessions,
      mentees: t.mentees,
      transcripts: t.transcripts,
      latest_date: snap.latest_session_label,
      awards_count: t.awards_count,
      post_pause_awards: postPauseLabel,
      wrapped_sessions: wr?.sessions_2026 || 94,
      wrapped_mentees: wr?.mentees_2026 || 41,
      wrapped_minutes: (wr?.minutes_2026 || 3060).toLocaleString(),
      wrapped_hours: wr?.hours_2026 || 51,
      wrapped_first_mentor: wr?.first_mentor_count || 7,
      wrapped_first_pct: `${wr?.first_mentor_pct || 17}%`,
      wrapped_career_sessions: wr?.career_sessions_total || 164,
      wrapped_career_minutes: (wr?.career_minutes_total || 5160).toLocaleString(),
      wrapped_career_hours: wr?.career_hours_total || 86,
      senior_pct: `${s26["Senior & Lead"].pct}%`,
      mid_pct: `${s26["Mid-level"].pct}%`,
      junior_pct: `${s26["Junior & Student"].pct}%`,
      fintech_pct: `${byName(inds, "FinTech & Banking").pct}%`,
      enterprise_pct: `${byName(inds, "Enterprise & B2B SaaS").pct}%`,
      agency_pct: `${byName(inds, "Agency & Consultancy").pct}%`,
      freelance_pct: `${byName(inds, "Freelance & Early Startup").pct}%`,
      student_ind_pct: `${byName(inds, "Student & Job Seeker").pct}%`,
      between_pct: `${t.between_roles_pct}%`,
      non_ux_pct: `${t.non_ux_origin_pct}%`,
      countries: `${t.countries_confirmed}+`,
      uk_pct: `${byName(regs, "United Kingdom").mentees_pct}%`,
      india_m_pct: `${byName(regs, "India").mentees_pct}%`,
      india_s_pct: `${byName(regs, "India").sessions_pct}%`,
      europe_pct: `${byName(regs, "Europe (ex-UK)").mentees_pct}%`,
      us_pct: `${byName(regs, "United States").mentees_pct}%`,
      single_pct: `${snap.pareto.single_pct}%`,
      single_n: snap.pareto.single_count,
      multi_pct: `${snap.pareto.multi_mentees_pct}%`,
      multi_n: snap.pareto.multi_mentees,
      multi_sess_pct: `${snap.pareto.multi_sessions_pct}%`,
      multi_sess_n: snap.pareto.multi_sessions,
      h2_ai_pct: `${snap.ai_surge.h2_pct}%`,
      h2_ai_ratio: `${snap.ai_surge.h2_ai_count} of ${snap.ai_surge.h2_total}`,
      notes_ai_pct: `${snap.ai_surge.notes_ai_pct}%`,
      agents_pct: `${th.agents?.pct_2026 || 30}%`,
      agents_mult: (th.agents?.label?.match(/\((\d+×)\)/) || [null, "12×"])[1],
      agents_h2_pct: `${snap.ai_surge.h2_agents_pct}%`,
      side_pct: `${th.side_projects?.pct_2026 || 42}%`,
      anxiety_notes_pct: `${th.career_anxiety?.pct_2026 || 28}%`,
      anxiety_h2_pct: `${snap.ai_surge.h2_anxiety_pct}%`,
      reviews_total: r25.n + r26.n,
      reviews_2026_n: r26.n,
      cons_shift: `${cons25}% → ${cons26}%`,
      prof_shift: `${prof25}% → ${prof26}%`,
      reviews_lead_phrase: prof26 >= prof25 * 2 && cons26 < cons25 * 1.9
        ? `Professional more than doubled (${prof25}% → ${prof26}%) and Constructive climbed sharply (${cons25}% → ${cons26}%)`
        : `Constructive doubled (${cons25}% → ${cons26}%)`,
    };

    document.querySelectorAll("[data-live]").forEach((el) => {
      const key = el.getAttribute("data-live");
      if (vals[key] !== undefined) {
        const nextStr = String(vals[key]);
        const prevStr = el.textContent;
        if (el.dataset.hydrated === "1" && prevStr !== nextStr) {
          el.classList.remove("changed-flash");
          void el.offsetWidth;
          el.classList.add("changed-flash");
        }
        el.textContent = nextStr;
        el.dataset.hydrated = "1";
      }
    });
  }

  function updateDeltaStrip(snap, base) {
    const strip = document.getElementById("delta-strip-content");
    if (!strip) return;
    if (state.datasetMode === "nov_baseline") {
      strip.innerHTML = `
        <div class="delta-strip-left">
          <span class="delta-tag">NOV 20 DRAFT BASELINE</span>
          <span>Showing exact snapshot used in the original blog draft (through Nov 13, 2026).</span>
        </div>
        <div class="delta-pills">
          <span class="delta-pill"><strong>82</strong> sessions</span>
          <span class="delta-pill"><strong>39</strong> designers</span>
          <span class="delta-pill"><strong>67</strong> transcripts</span>
          <span class="delta-pill"><strong>12</strong> reviews</span>
        </div>
      `;
      return;
    }
    const ds = snap.totals.sessions - base.totals.sessions;
    const dm = snap.totals.mentees - base.totals.mentees;
    const dt = snap.totals.transcripts - base.totals.transcripts;
    const dr = snap.reviews["2026"].n - base.reviews["2026"].n;
    const extraCount = state.sandboxSessions.length + state.sandboxAwards.length + state.sandboxReviews.length;
    const tag = extraCount > 0 ? `LIVE + ${extraCount} SANDBOX EDIT${extraCount > 1 ? "S" : ""}` : "LIVE DATA + 2026 ADPLIST WRAPPED";
    const wrappedPill = snap.wrapped
      ? `<span class="delta-pill">Wrapped: <strong>Top ${snap.wrapped.top_pct}% Gold</strong> · <strong>${snap.wrapped.first_mentor_count}</strong> 1st-time mentees</span>`
      : "";
    strip.innerHTML = `
      <div class="delta-strip-left">
        <span class="delta-tag">${tag}</span>
        <span>Updated through <strong>${snap.latest_session_label}</strong> vs. Nov 20 draft:</span>
      </div>
      <div class="delta-pills">
        <span class="delta-pill"><strong>${snap.totals.sessions}</strong> notes ${ds > 0 ? `<span class="delta-up">(+${ds})</span>` : ""}</span>
        <span class="delta-pill"><strong>${snap.totals.mentees}</strong> designers ${dm > 0 ? `<span class="delta-up">(+${dm})</span>` : ""}</span>
        <span class="delta-pill"><strong>${snap.totals.transcripts}</strong> transcripts ${dt > 0 ? `<span class="delta-up">(+${dt})</span>` : ""}</span>
        <span class="delta-pill"><strong>${snap.reviews["2026"].n}</strong> reviews ${dr > 0 ? `<span class="delta-up">(+${dr})</span>` : ""}</span>
        ${wrappedPill}
      </div>
    `;
  }

  function updateTopbarLabels(snap, base) {
    const btnLive = document.getElementById("btn-dataset-live");
    const btnBase = document.getElementById("btn-dataset-base");
    if (btnLive) {
      const liveSnap = state.datasetMode === "live" ? snap : buildLiveSnapshotForBadge();
      btnLive.textContent = `Live (${liveSnap.totals.sessions})`;
      btnLive.classList.toggle("active", state.datasetMode === "live");
      btnLive.classList.toggle("live-active", state.datasetMode === "live");
    }
    if (btnBase) {
      btnBase.textContent = `Nov 20 Draft (${base.totals.sessions})`;
      btnBase.classList.toggle("active", state.datasetMode === "nov_baseline");
    }
  }

  function buildLiveSnapshotForBadge() {
    const prev = state.datasetMode;
    state.datasetMode = "live";
    const s = buildLiveSnapshot();
    state.datasetMode = prev;
    return s;
  }

  /* ------------------------------------------------------------------------
     Interactive Tooltips
     ------------------------------------------------------------------------ */
  function attachTooltips() {
    const tt = document.getElementById("chart-tooltip");
    if (!tt) return;
    document.querySelectorAll(".svg-interactive[data-tt-title]").forEach((node) => {
      node.addEventListener("mouseenter", () => {
        tt.innerHTML = `<div class="tt-title">${node.dataset.ttTitle}</div><div class="tt-sub">${node.dataset.ttSub || ""}</div>`;
        tt.classList.add("visible");
      });
      node.addEventListener("mousemove", (e) => {
        const x = Math.min(window.innerWidth - 270, e.clientX + 14);
        const y = Math.max(12, e.clientY - 52);
        tt.style.left = `${x}px`;
        tt.style.top = `${y}px`;
      });
      node.addEventListener("mouseleave", () => {
        tt.classList.remove("visible");
      });
    });
  }

  /* ------------------------------------------------------------------------
     Crisp 2× PNG Exporter (always captures clean settled final state)
     ------------------------------------------------------------------------ */
  function exportScreenPng(containerId, filename) {
    const container = document.getElementById(containerId);
    const svgEl = container?.querySelector("svg");
    if (!svgEl) return;

    const vb = svgEl.getAttribute("viewBox").split(/\s+/).map(Number);
    const targetW = 1500;
    const targetH = Math.round((targetW * vb[3]) / vb[2]);
    const scale = 2;

    const clone = svgEl.cloneNode(true);
    clone.setAttribute("width", targetW);
    clone.setAttribute("height", targetH);
    // Strip entrance/loop animation classes so exported PNGs are always crisp & settled
    clone.querySelectorAll(".anim-draw, .anim-arc, .anim-bar-y, .anim-bar-left, .anim-bar-right, .anim-pop, .anim-fade-up, .anim-dot, .orbit-ring, .beacon-halo").forEach((el) => {
      el.classList.remove("anim-draw", "anim-arc", "anim-bar-y", "anim-bar-left", "anim-bar-right", "anim-pop", "anim-fade-up", "anim-dot", "orbit-ring", "beacon-halo");
    });

    const xml = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = targetW * scale;
      canvas.height = targetH * scale;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#211c18";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, targetW, targetH);
      URL.revokeObjectURL(url);

      const a = document.createElement("a");
      a.download = `${filename}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
      showToast(`Exported ${filename}.png (2× retina)`);
    };
    img.src = url;
  }

  function ensureGifExportButtons() {
    const exporter = window.MentorshipGifExporter;
    if (!exporter) return;
    document.querySelectorAll(".screen-card").forEach((card) => {
      const toolbarRight = card.querySelector(".screen-toolbar-right");
      const pngBtn = toolbarRight?.querySelector("[data-export-target]");
      if (!toolbarRight || !pngBtn) return;
      const targetId = pngBtn.dataset.exportTarget;
      const filename = pngBtn.dataset.exportName;
      const stage = document.getElementById(targetId);
      const hasMotion =
        targetId === "screen-seniority" ||
        targetId === "screen-ai-waffle" ||
        Boolean(stage?.querySelector(exporter.ANIM_SELECTOR));
      if (!hasMotion) return;

      let gifBtn = toolbarRight.querySelector("[data-export-gif]");
      if (!gifBtn) {
        gifBtn = document.createElement("button");
        gifBtn.type = "button";
        gifBtn.className = "btn btn-sm";
        gifBtn.dataset.exportGif = targetId;
        gifBtn.dataset.exportName = filename;
        gifBtn.textContent = "Export GIF";
        toolbarRight.insertBefore(gifBtn, pngBtn);
      }
      if (!gifBtn.dataset.gifBound) {
        gifBtn.dataset.gifBound = "1";
        gifBtn.addEventListener("click", () => handleExportGif(gifBtn, targetId, filename));
      }
    });
  }

  async function handleExportGif(btn, containerId, filename) {
    const exporter = window.MentorshipGifExporter;
    if (!exporter || btn.disabled) return;
    const origLabel = btn.textContent;
    btn.disabled = true;
    btn.classList.add("btn-exporting");
    btn.textContent = "GIF 0%…";
    try {
      const snap = buildLiveSnapshot();
      const res = await exporter.exportScreenGif({
        containerId,
        filename,
        snap,
        onProgress: (pctDone) => {
          btn.textContent = `GIF ${pctDone}%…`;
        },
      });
      const kb = Math.round(res.bytes / 1024);
      showToast(`Exported ${filename}.gif (${kb} KB · ${res.frames} frames)`);
    } catch (err) {
      console.error("GIF export failed:", err);
      showToast(`Could not export ${filename}.gif`);
    } finally {
      btn.disabled = false;
      btn.classList.remove("btn-exporting");
      btn.textContent = origLabel;
    }
  }

  /* ------------------------------------------------------------------------
     Copy Updated Blog Stats Modal
     ------------------------------------------------------------------------ */
  function openStatsModal() {
    const base = baseData.snapshots.nov_baseline;
    const live = buildLiveSnapshot();
    const bInd = Object.fromEntries(base.industries.items.map((x) => [x.name, x]));
    const lInd = Object.fromEntries(live.industries.items.map((x) => [x.name, x]));
    const bTh = Object.fromEntries(base.themes.rows.map((x) => [x.key, x]));
    const lTh = Object.fromEntries(live.themes.rows.map((x) => [x.key, x]));
    const wr = live.wrapped;

    const rows = [
      ["Documented 2026 Drive sessions", `${base.totals.sessions} (+${base.totals.sessions_yoy_pct}%)`, `${live.totals.sessions} (+${live.totals.sessions_yoy_pct}%)`],
      ["Official ADPList 2026 Wrapped", "—", wr ? `${wr.sessions_2026} sessions · ${wr.minutes_2026.toLocaleString()} min (${wr.hours_2026} hrs)` : "—"],
      ["ADPList 2026 Overall Rank", "—", wr ? `Top ${wr.top_pct}% (${wr.tier} · OVR ${wr.ovr_rating})` : "—"],
      ["First-time ADPList mentees", "—", wr ? `${wr.first_mentor_count} of ${wr.mentees_2026} (${wr.first_mentor_pct}%)` : "—"],
      ["2-season career total (2025–2026)", "—", wr ? `${wr.career_sessions_total} sessions · ${wr.career_minutes_total.toLocaleString()} min (${wr.career_hours_total} hrs)` : "—"],
      ["Unique designers mentored", base.totals.mentees, live.totals.mentees],
      ["Recorded transcripts (H1 + H2)", `${base.totals.transcripts} (${base.totals.h1_transcripts} + ${base.totals.h2_transcripts})`, `${live.totals.transcripts} (${live.totals.h1_transcripts} + ${live.totals.h2_transcripts})`],
      ["Latest session date", base.latest_session_label, live.latest_session_label],
      ["H2 return sessions (Oct–Dec)", base.totals.h2_sessions, live.totals.h2_sessions],
      ["ADPList awards", `${base.totals.awards_count} (Top 1% × ${base.totals.top1_awards_count})`, `${live.totals.awards_count} (Top 1% × ${live.totals.top1_awards_count}) + Top 2% Overall`],
      ["Senior & Lead share (known)", `${base.seniority["2026"]["Senior & Lead"].pct}%`, `${live.seniority["2026"]["Senior & Lead"].pct}%`],
      ["Mid-level share (known)", `${base.seniority["2026"]["Mid-level"].pct}%`, `${live.seniority["2026"]["Mid-level"].pct}%`],
      ["Junior & Student share (known)", `${base.seniority["2026"]["Junior & Student"].pct}%`, `${live.seniority["2026"]["Junior & Student"].pct}%`],
      ["FinTech & Banking share", `${bInd["FinTech & Banking"]?.pct || 0}% (${bInd["FinTech & Banking"]?.count || 0})`, `${lInd["FinTech & Banking"]?.pct || 0}% (${lInd["FinTech & Banking"]?.count || 0})`],
      ["Enterprise & B2B SaaS share", `${bInd["Enterprise & B2B SaaS"]?.pct || 0}% (${bInd["Enterprise & B2B SaaS"]?.count || 0})`, `${lInd["Enterprise & B2B SaaS"]?.pct || 0}% (${lInd["Enterprise & B2B SaaS"]?.count || 0})`],
      ["Repeat mentees → session share", `${base.pareto.multi_mentees_pct}% (${base.pareto.multi_mentees}) → ${base.pareto.multi_sessions_pct}%`, `${live.pareto.multi_mentees_pct}% (${live.pareto.multi_mentees}) → ${live.pareto.multi_sessions_pct}%`],
      ["Late-2026 (H2) calls touching AI", `${base.ai_surge.h2_pct}% (${base.ai_surge.h2_ai_count}/${base.ai_surge.h2_total})`, `${live.ai_surge.h2_pct}% (${live.ai_surge.h2_ai_count}/${live.ai_surge.h2_total})`],
      ["H2 calls mentioning career anxiety", `${base.ai_surge.h2_anxiety_pct}% (${base.ai_surge.h2_anxiety_count}/${base.ai_surge.h2_total})`, `${live.ai_surge.h2_anxiety_pct}% (${live.ai_surge.h2_anxiety_count}/${live.ai_surge.h2_total})`],
      ["Notes: Senior leveling & scope", `${bTh.senior_leveling.pct_2026}%`, `${lTh.senior_leveling.pct_2026}%`],
      ["Notes: Designing for agents", `${bTh.agents.pct_2026}%`, `${lTh.agents.pct_2026}%`],
      ["2026 ADPList reviews", `${base.reviews["2026"].n} (${base.reviews["2025"].n + base.reviews["2026"].n} total)`, `${live.reviews["2026"].n} (${live.reviews["2025"].n + live.reviews["2026"].n} total)`],
    ];

    const tbody = document.getElementById("stats-modal-tbody");
    tbody.innerHTML = rows.map(([lbl, oldV, newV]) => {
      const changed = String(oldV) !== String(newV);
      return `<tr><td>${lbl}</td><td>${oldV}</td><td class="${changed ? "changed" : ""}">${newV}</td></tr>`;
    }).join("");

    const mdLines = [
      `## 2026 UX Mentorship Live Stats (through ${live.latest_session_label})`,
      "",
      "| Metric | Nov 20 Draft | Current Live |",
      "| --- | --- | --- |",
      ...rows.map(([l, o, n]) => `| ${l} | ${o} | **${n}** |`),
    ].join("\n");

    document.getElementById("btn-copy-md-stats").onclick = () => {
      navigator.clipboard?.writeText(mdLines).then(() => showToast("Copied updated blog stats as Markdown!"));
    };

    document.getElementById("stats-modal").classList.add("open");
  }

  /* ------------------------------------------------------------------------
     Sandbox UI & Export updated JSON
     ------------------------------------------------------------------------ */
  function renderSandboxList() {
    const list = document.getElementById("sandbox-items-list");
    if (!list) return;
    const total = state.sandboxSessions.length + state.sandboxAwards.length + state.sandboxReviews.length;
    if (!total) {
      list.innerHTML = `<p style="font-size:12.5px;color:#7e7367;margin:8px 0 0;">No unsaved sandbox additions yet. Add an upcoming December session, award, or review above to preview live changes across all charts.</p>`;
      return;
    }
    let html = "";
    state.sandboxSessions.forEach((s, i) => {
      const desc = s.mode === "existing" ? `Repeat session (${s.menteeId.toUpperCase()})` : `New ${s.seniority} · ${s.industry} · ${s.region}`;
      html += `<div class="sandbox-item"><div><strong>Session · ${s.date}</strong><small>${desc}</small></div><button class="btn btn-sm" data-rm-sess="${i}">Remove</button></div>`;
    });
    state.sandboxAwards.forEach((a, i) => {
      html += `<div class="sandbox-item"><div><strong>Award · ${a.title}</strong><small>${a.month_label}</small></div><button class="btn btn-sm" data-rm-award="${i}">Remove</button></div>`;
    });
    state.sandboxReviews.forEach((r, i) => {
      html += `<div class="sandbox-item"><div><strong>2026 Review (+1)</strong><small>${r.badges.join(", ")}</small></div><button class="btn btn-sm" data-rm-rev="${i}">Remove</button></div>`;
    });
    list.innerHTML = html;

    list.querySelectorAll("[data-rm-sess]").forEach((btn) => {
      btn.onclick = () => { state.sandboxSessions.splice(Number(btn.dataset.rmSess), 1); renderAll(); };
    });
    list.querySelectorAll("[data-rm-award]").forEach((btn) => {
      btn.onclick = () => { state.sandboxAwards.splice(Number(btn.dataset.rmAward), 1); renderAll(); };
    });
    list.querySelectorAll("[data-rm-rev]").forEach((btn) => {
      btn.onclick = () => { state.sandboxReviews.splice(Number(btn.dataset.rmRev), 1); renderAll(); };
    });
  }

  function showToast(msg) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("visible");
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove("visible"), 2600);
  }

  /* ------------------------------------------------------------------------
     Wire up all DOM events on load
     ------------------------------------------------------------------------ */
  function init() {
    // Populate existing mentee dropdown in Studio
    const sel = document.getElementById("existing-mentee-select");
    if (sel) {
      const sorted = [...baseData.raw_registry].sort((a, b) => b.sessions_2026.length - a.sessions_2026.length);
      sel.innerHTML = sorted
        .map((m) => `<option value="${m.id}">${m.id.toUpperCase()} — ${m.sessions_2026.length} sess · ${m.seniority} · ${m.industry} (${m.region})</option>`)
        .join("");
    }

    // Dataset toggle
    document.getElementById("btn-dataset-live")?.addEventListener("click", () => {
      state.datasetMode = "live";
      renderAll();
    });
    document.getElementById("btn-dataset-base")?.addEventListener("click", () => {
      state.datasetMode = "nov_baseline";
      renderAll();
    });

    // View mode toggle
    document.getElementById("btn-view-blog")?.addEventListener("click", () => {
      state.viewMode = "blog";
      document.body.classList.remove("mode-screens");
      document.getElementById("btn-view-blog").classList.add("active");
      document.getElementById("btn-view-screens").classList.remove("active");
    });
    document.getElementById("btn-view-screens")?.addEventListener("click", () => {
      state.viewMode = "screens";
      document.body.classList.add("mode-screens");
      document.getElementById("btn-view-screens").classList.add("active");
      document.getElementById("btn-view-blog").classList.remove("active");
    });

    // Gallery filters (Part 1 vs Part 2)
    document.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.screenFilter = btn.dataset.filter;
        document.querySelectorAll("[data-filter]").forEach((b) => b.classList.toggle("active", b === btn));
        document.querySelectorAll(".screen-section").forEach((sec) => {
          const cat = sec.dataset.category;
          sec.classList.toggle("hidden-by-filter", state.screenFilter !== "all" && cat !== state.screenFilter);
        });
      });
    });

    // PNG Export buttons
    document.querySelectorAll("[data-export-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        exportScreenPng(btn.dataset.exportTarget, btn.dataset.exportName);
      });
    });

    // Animated Seniority Flip controls (smooth in-place morph)
    function morphSeniority(targetYear) {
      state.seniorityYear = targetYear;
      updateAnimButtons();
      const el = document.getElementById("screen-seniority");
      const snap = buildLiveSnapshot();
      if (!window.MentorshipCharts.animateSeniorityFlip(el, snap, targetYear)) {
        renderAll();
      }
    }

    document.querySelectorAll("[data-sen-year]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.seniorityAuto = false;
        state._senUserTouched = true;
        clearInterval(seniorityTimer);
        morphSeniority(btn.dataset.senYear);
      });
    });
    document.getElementById("btn-sen-play")?.addEventListener("click", () => {
      state.seniorityAuto = !state.seniorityAuto;
      state._senUserTouched = true;
      clearInterval(seniorityTimer);
      if (state.seniorityAuto) {
        morphSeniority(state.seniorityYear === "2025" ? "2026" : "2025");
        seniorityTimer = setInterval(() => {
          morphSeniority(state.seniorityYear === "2025" ? "2026" : "2025");
        }, 2400);
      }
      updateAnimButtons();
    });

    // Animated AI Waffle controls (smooth in-place diagonal wave)
    const phases = ["2025", "h1", "h2"];
    function morphWaffle(targetPhase) {
      state.wafflePhase = targetPhase;
      updateAnimButtons();
      const el = document.getElementById("screen-ai-waffle");
      const snap = buildLiveSnapshot();
      if (!window.MentorshipCharts.animateAiWaffle(el, snap, targetPhase)) {
        renderAll();
      }
    }

    document.querySelectorAll("[data-waffle-phase]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.waffleAuto = false;
        state._waffleUserTouched = true;
        clearInterval(waffleTimer);
        morphWaffle(btn.dataset.wafflePhase);
      });
    });
    document.getElementById("btn-waffle-play")?.addEventListener("click", () => {
      state.waffleAuto = !state.waffleAuto;
      state._waffleUserTouched = true;
      clearInterval(waffleTimer);
      if (state.waffleAuto) {
        const next0 = phases[(phases.indexOf(state.wafflePhase) + 1) % phases.length];
        morphWaffle(next0);
        waffleTimer = setInterval(() => {
          const next = phases[(phases.indexOf(state.wafflePhase) + 1) % phases.length];
          morphWaffle(next);
        }, 2400);
      }
      updateAnimButtons();
    });

    function updateAnimButtons() {
      document.querySelectorAll("[data-sen-year]").forEach((b) => b.classList.toggle("active", b.dataset.senYear === state.seniorityYear));
      const sp = document.getElementById("btn-sen-play");
      if (sp) sp.textContent = state.seniorityAuto ? "Pause" : "Loop";
      document.querySelectorAll("[data-waffle-phase]").forEach((b) => b.classList.toggle("active", b.dataset.wafflePhase === state.wafflePhase));
      const wp = document.getElementById("btn-waffle-play");
      if (wp) wp.textContent = state.waffleAuto ? "Pause" : "Loop";
    }

    // Drawer open/close
    const openDrawer = () => {
      document.getElementById("studio-drawer").classList.add("open");
      document.getElementById("drawer-backdrop").classList.add("open");
    };
    const closeDrawer = () => {
      document.getElementById("studio-drawer").classList.remove("open");
      document.getElementById("drawer-backdrop").classList.remove("open");
    };
    document.getElementById("btn-open-studio")?.addEventListener("click", openDrawer);
    document.getElementById("btn-close-studio")?.addEventListener("click", closeDrawer);
    document.getElementById("drawer-backdrop")?.addEventListener("click", closeDrawer);

    // Drawer tabs
    document.querySelectorAll(".drawer-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".drawer-tab").forEach((t) => t.classList.toggle("active", t === tab));
        document.querySelectorAll(".drawer-panel").forEach((p) => p.classList.toggle("active", p.id === tab.dataset.panel));
      });
    });

    // New vs Existing mentee toggle in session form
    document.getElementById("session-mentee-type")?.addEventListener("change", (e) => {
      const isNew = e.target.value === "new";
      document.getElementById("new-mentee-fields").style.display = isNew ? "block" : "none";
      document.getElementById("existing-mentee-fields").style.display = isNew ? "none" : "block";
    });

    // Add Session submit
    document.getElementById("form-add-session")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const mode = document.getElementById("session-mentee-type").value;
      const themes = Array.from(document.querySelectorAll('input[name="s-theme"]:checked')).map((i) => i.value);
      state.sandboxSessions.push({
        mode,
        date: document.getElementById("session-date").value || "2026-12-18",
        menteeId: document.getElementById("existing-mentee-select").value,
        seniority: document.getElementById("session-seniority").value,
        industry: document.getElementById("session-industry").value,
        region: document.getElementById("session-region").value,
        non_ux_origin: document.getElementById("session-non-ux").checked,
        between_roles: document.getElementById("session-between").checked,
        hasTranscript: document.getElementById("session-transcript").checked,
        themes,
      });
      state.datasetMode = "live";
      renderAll();
      showToast("Added live session — all charts updated!");
    });

    // Add Award submit
    document.getElementById("form-add-award")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const month = Number(document.getElementById("award-month").value);
      const tier = document.getElementById("award-tier").value;
      const map = { top1: ["1%", "Top 1% Mentor"], top10: ["10", "Top 10 Mentor"], top50: ["50", "Top 50 Mentor"] };
      state.sandboxAwards.push({
        month,
        month_label: `${MONTH_NAMES[month - 1]} 2026`,
        badge: map[tier][0],
        title: map[tier][1],
        tier,
      });
      state.datasetMode = "live";
      renderAll();
      showToast(`Added ${MONTH_NAMES[month - 1]} ${map[tier][1]} award!`);
    });

    // Add Review submit
    document.getElementById("form-add-review")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const badges = Array.from(document.querySelectorAll('input[name="r-badge"]:checked')).map((i) => i.value);
      state.sandboxReviews.push({ badges });
      state.datasetMode = "live";
      renderAll();
      showToast("Added 2026 ADPList review!");
    });

    // Reset sandbox
    document.getElementById("btn-reset-sandbox")?.addEventListener("click", () => {
      state.sandboxSessions = [];
      state.sandboxAwards = [];
      state.sandboxReviews = [];
      renderAll();
      showToast("Reset to synced Google Drive data");
    });

    // Download updated JSON
    document.getElementById("btn-download-json")?.addEventListener("click", () => {
      const snap = buildLiveSnapshot();
      const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "mentorship_live_snapshot.json";
      a.click();
      showToast("Downloaded live snapshot JSON");
    });

    // Stats Modal
    document.getElementById("btn-open-stats")?.addEventListener("click", openStatsModal);
    document.getElementById("btn-close-stats")?.addEventListener("click", () => {
      document.getElementById("stats-modal").classList.remove("open");
    });
    document.getElementById("stats-modal")?.addEventListener("click", (e) => {
      if (e.target.id === "stats-modal") e.target.classList.remove("open");
    });

    // Scroll-triggered reveal choreography (plays once cleanly per screen)
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const sections = Array.from(document.querySelectorAll(".screen-section"));
    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      sections.forEach((sec) => sec.classList.add("in-view"));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const sec = entry.target;
            sec.classList.add("in-view");
            observer.unobserve(sec);

            // Play a single signature 2025 -> 2026 entrance morph when Seniority Flip enters view
            if (sec.querySelector("#screen-seniority") && !state._senUserTouched) {
              const el = document.getElementById("screen-seniority");
              const snap = buildLiveSnapshot();
              el.innerHTML = window.MentorshipCharts.renderSeniorityFlip(snap, "2025");
              attachTooltips();
              state.seniorityYear = "2025";
              updateAnimButtons();
              setTimeout(() => {
                if (!state._senUserTouched) morphSeniority("2026");
              }, 750);
            }

            // Play a single signature 25% -> 95% dot wave when AI Waffle enters view
            if (sec.querySelector("#screen-ai-waffle") && !state._waffleUserTouched) {
              const el = document.getElementById("screen-ai-waffle");
              const snap = buildLiveSnapshot();
              el.innerHTML = window.MentorshipCharts.renderAiWaffle(snap, "2025");
              state.wafflePhase = "2025";
              updateAnimButtons();
              setTimeout(() => {
                if (!state._waffleUserTouched) morphWaffle("h2");
              }, 680);
            }
          });
        },
        { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
      );
      sections.forEach((sec) => observer.observe(sec));
    }

    updateAnimButtons();
    renderAll();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
