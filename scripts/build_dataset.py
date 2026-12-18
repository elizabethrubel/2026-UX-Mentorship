#!/usr/bin/env python3
"""
Compile anonymized mentee_registry.json + config.json into:
  - data/mentorship_data.json
  - app/data.js  (window.MENTORSHIP_DATA for zero-build local & static hosting)

Computes both:
  - "live"         : all 2026 sessions in the registry
  - "nov_baseline" : sessions through config.baseline_cutoff_date (2026-11-13)
                     matching the original Nov 20 blog post snapshot.
"""

from __future__ import annotations
import json
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
APP_DIR = ROOT / "app"

MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

INDUSTRY_ORDER = [
    "FinTech & Banking",
    "Enterprise & B2B SaaS",
    "Agency & Consultancy",
    "Freelance & Early Startup",
    "Student & Job Seeker",
    "Consumer & Travel Tech",
    "Tech & Hardware",
    "Public Sector & Nonprofit",
    "Healthcare",
    "Academia",
]

REGION_ORDER = [
    ("United Kingdom", "London & UK-wide"),
    ("India", "Deep multi-session coaching"),
    ("Europe (ex-UK)", "DK · DE · NL · PL · CH · AZ"),
    ("United States", "East & West Coast"),
    ("Middle East & Africa", "Egypt · Tanzania"),
    ("Asia-Pacific", "Australia"),
]

THEME_META = [
    ("ai", "Any AI discussion", "terracotta"),
    ("side_projects", "Side projects & indie builds", "gold"),
    ("senior_leveling", "Senior leveling & scope", "slate"),
    ("vibe_coding", "Vibe coding & prototyping", "sage"),
    ("career_anxiety", "Career anxiety & burnout*", "muted"),
    ("agents", "Designing for agents", "terracotta"),
]


def pct(num: int, den: int) -> int:
    return int((100 * num) / den + 0.5) if den else 0


def format_date_short(iso_date: str) -> str:
    dt = datetime.strptime(iso_date, "%Y-%m-%d")
    return dt.strftime("%b %-d, %Y")


def compute_snapshot(mentees: list[dict], config: dict, cutoff_date: str | None = None) -> dict:
    # Filter sessions by optional cutoff_date
    filtered = []
    for m in mentees:
        sess = [d for d in m.get("sessions_2026", []) if not cutoff_date or d <= cutoff_date]
        if sess:
            copy = dict(m)
            copy["sessions_2026"] = sorted(sess)
            filtered.append(copy)

    all_dates = sorted(d for m in filtered for d in m["sessions_2026"])
    total_sessions = len(all_dates)
    total_mentees = len(filtered)
    latest_date = all_dates[-1] if all_dates else "2026-11-13"
    latest_month = int(latest_date.split("-")[1])

    # Monthly counts (show through Nov if no Dec sessions, else through Dec)
    max_month = 12 if latest_month >= 12 else 11
    mc = Counter(int(d.split("-")[1]) for d in all_dates)
    monthly = [
        {
            "month": m_idx,
            "label": MONTH_NAMES[m_idx - 1],
            "count": mc[m_idx],
            "is_pause": m_idx in config["meta"]["summer_pause_months"],
        }
        for m_idx in range(1, max_month + 1)
    ]
    max_month_val = max((x["count"] for x in monthly), default=0)
    for x in monthly:
        x["is_peak"] = x["count"] == max_month_val and max_month_val > 0

    h1_sessions = sum(mc[m] for m in range(1, 7))
    h2_sessions = sum(mc[m] for m in range(10, 13))

    # Seniority
    sen_counts = Counter(m["seniority"] for m in filtered)
    sen_known = sum(v for k, v in sen_counts.items() if k != "Unknown")
    seniority_2026 = {
        "known_n": sen_known,
        "unknown_n": sen_counts.get("Unknown", 0),
        "Junior & Student": {"count": sen_counts["Junior & Student"], "pct": pct(sen_counts["Junior & Student"], sen_known)},
        "Mid-level": {"count": sen_counts["Mid-level"], "pct": pct(sen_counts["Mid-level"], sen_known)},
        "Senior & Lead": {"count": sen_counts["Senior & Lead"], "pct": pct(sen_counts["Senior & Lead"], sen_known)},
    }

    # Industry
    ind_counts = Counter(m["industry"] for m in filtered)
    ind_known = sum(v for k, v in ind_counts.items() if k != "Unknown")
    industries = []
    for name in INDUSTRY_ORDER:
        c = ind_counts.get(name, 0)
        if c > 0:
            industries.append({"name": name, "count": c, "pct": pct(c, ind_known)})
    # Include any custom industries added later
    for name, c in ind_counts.items():
        if name != "Unknown" and name not in INDUSTRY_ORDER and c > 0:
            industries.append({"name": name, "count": c, "pct": pct(c, ind_known)})
    industries.sort(key=lambda x: (-x["count"], x["name"]))

    # Regions
    reg_m = Counter(m["region"] for m in filtered)
    reg_s = Counter()
    countries = set()
    for m in filtered:
        reg_s[m["region"]] += len(m["sessions_2026"])
        if m.get("country"):
            countries.add(m["country"])
    reg_known_m = sum(v for k, v in reg_m.items() if k != "Unknown")
    regions = []
    for name, sub in REGION_ORDER:
        mc_r = reg_m.get(name, 0)
        sc_r = reg_s.get(name, 0)
        regions.append({
            "name": name,
            "subtitle": sub,
            "mentees": mc_r,
            "mentees_pct": pct(mc_r, reg_known_m),
            "sessions": sc_r,
            "sessions_pct": pct(sc_r, total_sessions),
        })
    uk_eu_pct = pct(reg_m["United Kingdom"] + reg_m["Europe (ex-UK)"], reg_known_m)

    # Repeat vs One-off Pareto
    returned_list = [m for m in filtered if m.get("returned_from_2025")]
    repeat_2026_only = [m for m in filtered if not m.get("returned_from_2025") and len(m["sessions_2026"]) >= 2]
    single_list = [m for m in filtered if not m.get("returned_from_2025") and len(m["sessions_2026"]) == 1]

    multi_group = returned_list + repeat_2026_only
    multi_sessions = sum(len(m["sessions_2026"]) for m in multi_group)
    returned_sessions = sum(len(m["sessions_2026"]) for m in returned_list)

    bubbles = []
    for m in sorted(filtered, key=lambda x: (-len(x["sessions_2026"]), not x.get("returned_from_2025"), x["id"])):
        n_s = len(m["sessions_2026"])
        if m.get("returned_from_2025"):
            kind = "returned"
        elif n_s >= 2:
            kind = "repeat"
        else:
            kind = "single"
        bubbles.append({
            "id": m["id"],
            "sessions": n_s,
            "kind": kind,
            "seniority": m["seniority"],
            "industry": m["industry"],
            "region": m["region"],
        })

    # Transcripts
    tr_cfg = config["transcripts_summary"]
    h2_tr = [t for t in tr_cfg["h2_sessions"] if not cutoff_date or t["date"] <= cutoff_date]
    h2_n = len(h2_tr)
    h2_ai = sum(1 for t in h2_tr if t.get("ai"))
    h2_anx = sum(1 for t in h2_tr if t.get("anxiety"))
    h2_ag = sum(1 for t in h2_tr if t.get("agents"))
    total_transcripts = tr_cfg["h1_count"] + h2_n

    # Themes (apples-to-apples notes comparison)
    b25 = config["benchmarks_2025"]
    t_counts_26 = Counter(
        t
        for m in filtered
        for t in (m.get("themes_nov_baseline", m.get("themes", [])) if cutoff_date else m.get("themes", []))
    )
    themes_rows = []
    for key, label, color in THEME_META:
        c25 = b25["themes"][key]
        p25 = pct(c25, b25["themes_notes_n"])
        c26 = t_counts_26[key]
        p26 = pct(c26, total_mentees)
        rate25 = c25 / b25["themes_notes_n"] if b25["themes_notes_n"] else 0
        rate26 = c26 / total_mentees if total_mentees else 0
        mult = round(rate26 / rate25) if key == "agents" and rate25 > 0 else None
        display_label = f"{label} ({mult}×)" if mult and mult >= 2 else label
        themes_rows.append({
            "key": key,
            "label": display_label,
            "base_label": label,
            "color": color,
            "count_2025": c25,
            "pct_2025": p25,
            "count_2026": c26,
            "pct_2026": p26,
        })

    # Awards (filter by announced_date against cutoff if baseline)
    awards = [
        a for a in config["awards_2026"]
        if not cutoff_date or a.get("announced_date", f"2026-{a['month']:02d}-01") <= cutoff_date
    ]
    overall_cfg = config.get("awards_overall_2026")
    awards_overall = (
        overall_cfg
        if overall_cfg and (not cutoff_date or overall_cfg.get("announced_date", "2026-12-18") <= cutoff_date)
        else None
    )
    awards_2025_origin = config.get("awards_2025_origin")

    wrapped_cfg = config.get("adplist_wrapped_2026")
    wrapped = (
        wrapped_cfg
        if wrapped_cfg and (not cutoff_date or wrapped_cfg.get("announced_date", "2026-12-18") <= cutoff_date)
        else None
    )

    # Reviews (use Nov baseline slice when cutoff_date is active)
    reviews_cfg = config["adplist_reviews"]
    if cutoff_date and "2026_nov_baseline" in reviews_cfg:
        reviews = {
            "2025": reviews_cfg["2025"],
            "2026": reviews_cfg["2026_nov_baseline"],
            "featured_quotes": reviews_cfg["featured_quotes"],
        }
    else:
        reviews = {
            "2025": reviews_cfg["2025"],
            "2026": reviews_cfg["2026"],
            "featured_quotes": reviews_cfg["featured_quotes"],
        }

    # Demographics extras
    non_ux_n = sum(1 for m in filtered if m.get("non_ux_origin"))
    between_n = sum(1 for m in filtered if m.get("between_roles"))

    return {
        "cutoff_date": cutoff_date,
        "latest_session_date": latest_date,
        "latest_session_label": format_date_short(latest_date),
        "totals": {
            "sessions": total_sessions,
            "sessions_2025": b25["total_sessions"],
            "sessions_yoy_pct": round(100 * (total_sessions - b25["total_sessions"]) / b25["total_sessions"]),
            "mentees": total_mentees,
            "transcripts": total_transcripts,
            "h1_transcripts": tr_cfg["h1_count"],
            "h2_transcripts": h2_n,
            "countries_confirmed": max(12, len(countries)),
            "awards_count": len(awards),
            "top1_awards_count": sum(1 for a in awards if a["tier"] == "top1"),
            "has_overall_award": awards_overall is not None,
            "h1_sessions": h1_sessions,
            "h2_sessions": h2_sessions,
            "non_ux_origin_pct": pct(non_ux_n, total_mentees),
            "between_roles_pct": pct(between_n, total_mentees),
        },
        "monthly": monthly,
        "awards": awards,
        "awards_overall": awards_overall,
        "awards_2025_origin": awards_2025_origin,
        "wrapped": wrapped,
        "seniority": {
            "2025": b25["seniority"],
            "2026": seniority_2026,
        },
        "industries": {
            "known_n": ind_known,
            "unknown_n": ind_counts.get("Unknown", 0),
            "items": industries,
        },
        "global_reach": {
            "known_mentees": reg_known_m,
            "unstated_mentees": reg_m.get("Unknown", 0),
            "unstated_sessions": reg_s.get("Unknown", 0),
            "uk_europe_pct": uk_eu_pct,
            "uk_europe_2025_pct": b25["uk_europe_share_pct"],
            "regions": regions,
        },
        "pareto": {
            "multi_mentees": len(multi_group),
            "multi_mentees_pct": pct(len(multi_group), total_mentees),
            "multi_sessions": multi_sessions,
            "multi_sessions_pct": pct(multi_sessions, total_sessions),
            "repeat_2026_count": len(repeat_2026_only),
            "returned_2025_count": len(returned_list),
            "returned_2025_sessions": returned_sessions,
            "returned_2025_sessions_pct": pct(returned_sessions, total_sessions),
            "single_count": len(single_list),
            "single_pct": pct(len(single_list), total_mentees),
            "bubbles": bubbles,
        },
        "ai_surge": {
            "pct_2025": b25["ai_sessions_pct"],
            "h1_pct": pct(tr_cfg["h1_ai_count"], tr_cfg["h1_count"]),
            "h2_ai_count": h2_ai,
            "h2_total": h2_n,
            "h2_pct": pct(h2_ai, h2_n),
            "h2_anxiety_count": h2_anx,
            "h2_anxiety_pct": pct(h2_anx, h2_n),
            "h2_agents_count": h2_ag,
            "h2_agents_pct": pct(h2_ag, h2_n),
            "notes_ai_pct": pct(t_counts_26["ai"], total_mentees),
        },
        "themes": {
            "n_2025": b25["themes_notes_n"],
            "n_2026": total_mentees,
            "rows": themes_rows,
        },
        "reviews": reviews,
    }


def main() -> None:
    config = json.loads((DATA_DIR / "config.json").read_text())
    registry = json.loads((DATA_DIR / "mentee_registry.json").read_text())
    mentees = registry["mentees"]

    output = {
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "anonymized": True,
        "meta": config["meta"],
        "post_2025_impact": config["post_2025_impact"],
        "snapshots": {
            "live": compute_snapshot(mentees, config, cutoff_date=None),
            "nov_baseline": compute_snapshot(mentees, config, cutoff_date=config["baseline_cutoff_date"]),
        },
        "raw_registry": mentees,
        "config": {
            "benchmarks_2025": config["benchmarks_2025"],
            "awards_2026": config["awards_2026"],
            "awards_overall_2026": config.get("awards_overall_2026"),
            "awards_2025_origin": config.get("awards_2025_origin"),
            "adplist_wrapped_2026": config.get("adplist_wrapped_2026"),
            "transcripts_summary": config["transcripts_summary"],
            "adplist_reviews": config["adplist_reviews"],
            "post_2025_impact": config["post_2025_impact"],
            "meta": config["meta"],
            "baseline_cutoff_date": config["baseline_cutoff_date"],
        },
    }

    (DATA_DIR / "mentorship_data.json").write_text(json.dumps(output, indent=2) + "\n")
    APP_DIR.mkdir(parents=True, exist_ok=True)
    (APP_DIR / "data.js").write_text(
        "// Auto-generated by scripts/build_dataset.py — do not hand-edit.\n"
        f"window.MENTORSHIP_DATA = {json.dumps(output, indent=2)};\n"
    )

    live = output["snapshots"]["live"]["totals"]
    base = output["snapshots"]["nov_baseline"]["totals"]
    print(f"Built mentorship_data.json & app/data.js")
    print(f"  Nov 20 Baseline : {base['sessions']} sessions · {base['mentees']} mentees · {base['transcripts']} transcripts (through {output['snapshots']['nov_baseline']['latest_session_label']})")
    print(f"  Live Data       : {live['sessions']} sessions · {live['mentees']} mentees · {live['transcripts']} transcripts (through {output['snapshots']['live']['latest_session_label']})")


if __name__ == "__main__":
    main()
