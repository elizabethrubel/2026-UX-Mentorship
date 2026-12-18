#!/usr/bin/env python3
"""
Sync live UX Mentorship data from Google Drive into the anonymized repo dataset.

Privacy guarantee:
  - Raw Google Docs (mentee notes, transcripts, reviews) are exported ONLY into
    the gitignored `.cache/drive/` directory.
  - Committed JSON files (`data/mentee_registry.json`, `data/config.json`,
    `data/mentorship_data.json`, `app/data.js`) NEVER contain mentee names,
    portfolio URLs, passwords, or raw private notes/transcripts.

Usage:
  python3 scripts/sync_drive.py
"""

from __future__ import annotations
import hashlib
import json
import os
import re
import subprocess
import sys
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
CACHE_DIR = ROOT / ".cache" / "drive"
NOTES_CACHE = CACHE_DIR / "notes"
TRANSCRIPTS_CACHE = CACHE_DIR / "transcripts"

MONTHS = (
    r"Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|"
    r"Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?"
)
PAT_DMY = re.compile(rf"^\s*(?:[\*\-•]\s*)?(\d{{1,2}})(?:st|nd|rd|th)?\s+({MONTHS})\s+(202[56])\b(.*)$", re.I)
PAT_MDY = re.compile(rf"^\s*(?:[\*\-•]\s*)?({MONTHS})\s+(\d{{1,2}})(?:st|nd|rd|th)?,?\s+(202[56])\b(.*)$", re.I)
TS_PAT = re.compile(rf"^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+(\d{{1,2}})\s+({MONTHS}),?\s+\d{{1,2}}:\d{{2}}\s*(?:am|pm)$", re.I)
M_MAP = {"jan": 1, "feb": 2, "mar": 3, "apr": 4, "may": 5, "jun": 6, "jul": 7, "aug": 8, "sep": 9, "oct": 10, "nov": 11, "dec": 12}

SKIP_PREFIXES = ("✴️", "Clarissa Kitchen Timer")
NO_SHOW_RE = re.compile(r"no[\s-]*show|cancel|reschedul", re.I)

# Topic detectors for newly added sessions / transcripts
RE_AI = re.compile(r"\b(?:ai|llm|gpt|chatgpt|claude|gemini|notebooklm|cursor|agentic|copilot|vibe[\s-]*cod|lovable|replit|figma\s*make|antigravity|mcp|gen[\s-]*ai)\b", re.I)
RE_SIDE = re.compile(r"\b(?:side\s*projects?|passion\s*projects?|personal\s*projects?|weekend\s*builds?|indie|built\s+a\s+game|own\s*app)\b", re.I)
RE_SENIOR = re.compile(r"\b(?:senior\s+(?:role|level|product|ux|designer)|level(?:ing|ling)?|l4|l5|l6|staff|lead\s+role|promotion|mid[\s-]*level)\b", re.I)
RE_VIBE = re.compile(r"\b(?:vibe[\s-]*cod|ai[\s-]*assisted\s+cod|cursor|claude\s*code|replit|lovable|ai\s*studio|figma\s*make|antigravity|bolt|v0)\b", re.I)
RE_ANX = re.compile(r"\b(?:burn\s*out|burnout|layoff|laid\s*off|redundan|imposter|impostor|anxiet|anxious|overwhelm|probation|toxic|exhaust|mental\s*health)\b", re.I)
RE_AGENT = re.compile(r"\b(?:agentic|ai\s+agent|agents|mcp|a2ui|atui|multi-agent|ux-driven\s*api|spec[\s-]*driven)\b", re.I)

REVIEW_BADGES = [
    "Amazing problem solver",
    "Technically competent",
    "Constructive",
    "Insightful",
    "Positive attitude",
    "Approachable",
    "Professional",
]


def strip_mentor_intro(text: str) -> str:
    out, skip, base_indent = [], False, 0
    for ln in text.splitlines():
        m = re.match(r"^(\s*)\*\s*Elizabeth\b", ln)
        if m:
            skip = True
            base_indent = len(m.group(1))
            continue
        if skip:
            stripped = ln.strip()
            indent = len(ln) - len(ln.lstrip(" \t"))
            if not stripped or indent > base_indent or re.search(r"Google Health|Google Cloud working on CD/CI", ln, re.I):
                continue
            skip = False
        out.append(ln)
    return "\n".join(out)


def parse_dates(text: str) -> tuple[list[str], list[str]]:
    d26, d25 = [], []
    for ln in text.splitlines():
        clean = ln.lstrip("\ufeff").strip()
        m1 = PAT_DMY.match(clean)
        m2 = PAT_MDY.match(clean)
        if m1:
            day, mon_s, yr, rest = int(m1.group(1)), m1.group(2)[:3].lower(), int(m1.group(3)), m1.group(4).strip()
        elif m2:
            mon_s, day, yr, rest = m2.group(1)[:3].lower(), int(m2.group(2)), int(m2.group(3)), m2.group(4).strip()
        else:
            continue
        if NO_SHOW_RE.search(rest):
            continue
        iso = f"{yr}-{M_MAP[mon_s]:02d}-{day:02d}"
        if yr == 2026:
            d26.append(iso)
        elif yr == 2025:
            d25.append(iso)
    return sorted(set(d26)), sorted(set(d25))


def infer_profile_from_text(raw_text: str) -> dict:
    clean = strip_mentor_intro(raw_text)
    head = clean[:1500].lower()

    # Seniority heuristic
    if re.search(r"\b(?:lead|staff|principal|head\s+of|director|senior|[6-9]\+?\s*years|1[0-9]\+?\s*years)\b", head):
        seniority = "Senior & Lead"
    elif re.search(r"\b(?:student|intern|bootcamp|graduat|entry[\s-]*level|junior|1\s*year|2\s*years|break\s+in)\b", head):
        seniority = "Junior & Student"
    elif re.search(r"\b(?:[3-5]\+?\s*years|mid[\s-]*level|product\s+designer|ux\s+designer)\b", head):
        seniority = "Mid-level"
    else:
        seniority = "Unknown"

    # Industry heuristic
    if re.search(r"\b(?:fintech|bank|jpm|jp\s*morgan|financial|payments|crypto|lending|wealth|trading|insurance)\b", head):
        industry = "FinTech & Banking"
    elif re.search(r"\b(?:b2b|saas|enterprise|servicenow|sas\b|ibm|cloudera|workday|salesforce)\b", head):
        industry = "Enterprise & B2B SaaS"
    elif re.search(r"\b(?:agency|consultan|deloitte|accenture)\b", head):
        industry = "Agency & Consultancy"
    elif re.search(r"\b(?:freelance|upwork|startup|start-up|founder|0→1|0-1)\b", head):
        industry = "Freelance & Early Startup"
    elif re.search(r"\b(?:student|university|masters|job\s*seeker|seeking\s+a\s+product)\b", head):
        industry = "Student & Job Seeker"
    elif re.search(r"\b(?:travel|ecommerce|e-commerce|consumer|retail|hospitality)\b", head):
        industry = "Consumer & Travel Tech"
    elif re.search(r"\b(?:nhs|government|public\s+sector|non-?profit|ngo)\b", head):
        industry = "Public Sector & Nonprofit"
    elif re.search(r"\b(?:health|medical|clinical|pharma)\b", head):
        industry = "Healthcare"
    elif re.search(r"\b(?:phd|academia|professor|postdoc)\b", head):
        industry = "Academia"
    else:
        industry = "Unknown"

    # Region heuristic
    if re.search(r"\b(?:london|uk|united\s+kingdom|glasgow|manchester|england|scotland)\b", head):
        region, country = "United Kingdom", "UK"
    elif re.search(r"\b(?:india|bangalore|bengaluru|mumbai|delhi|hyderabad|pune)\b", head):
        region, country = "India", "India"
    elif re.search(r"\b(?:us\b|usa|united\s+states|new\s+york|nyc|seattle|chicago|san\s+francisco|california)\b", head):
        region, country = "United States", "US"
    elif re.search(r"\b(?:germany|netherlands|rotterdam|denmark|copenhagen|switzerland|poland|france|spain|sweden|budapest|azerbaijan)\b", head):
        region, country = "Europe (ex-UK)", "Europe"
    elif re.search(r"\b(?:australia|sydney|melbourne|singapore|japan|korea)\b", head):
        region, country = "Asia-Pacific", "Australia"
    elif re.search(r"\b(?:egypt|tanzania|nigeria|kenya|dubai|uae|south\s+africa)\b", head):
        region, country = "Middle East & Africa", "MEA"
    else:
        region, country = "Unknown", None

    themes = []
    if RE_AI.search(clean): themes.append("ai")
    if RE_SIDE.search(clean): themes.append("side_projects")
    if RE_SENIOR.search(clean): themes.append("senior_leveling")
    if RE_VIBE.search(clean): themes.append("vibe_coding")
    if RE_ANX.search(clean): themes.append("career_anxiety")
    if RE_AGENT.search(clean): themes.append("agents")

    non_ux = bool(re.search(r"\b(?:pivot|transition|background\s+in|started\s+as\s+a|architect|engineer|developer|graphic\s+design|fashion|phd|industrial\s+design|economics|law)\b", head))
    between = bool(re.search(r"\b(?:layoff|laid\s+off|redundan|career\s+break|between\s+roles|unemployed|actively\s+looking)\b", head))

    return {
        "seniority": seniority,
        "industry": industry,
        "region": region,
        "country": country,
        "non_ux_origin": non_ux,
        "between_roles": between,
        "themes": themes,
    }


def parse_adplist_reviews(text: str, existing: dict) -> dict:
    date_pat = re.compile(
        r"^(?:##\s*)?(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+(202[56])$",
        re.M,
    )
    matches = list(date_pat.finditer(text))
    if not matches:
        return existing
    yr_counts = Counter()
    badge_counts = {"2025": Counter(), "2026": Counter()}
    candor_counts = {"2025": 0, "2026": 0}
    senior_counts = {"2025": 0, "2026": 0}
    candor_re = re.compile(r"\b(?:honest|honesty|open|candid|direct|no\s+formality|practical)\b", re.I)
    senior_re = re.compile(r"\b(?:senior|lead|leader|principal|staff|head|manager)\b", re.I)

    for idx, m in enumerate(matches):
        start = m.start()
        end = matches[idx + 1].start() if idx + 1 < len(matches) else len(text)
        chunk = text[start:end]
        yr = m.group(2)
        yr_counts[yr] += 1
        for b in REVIEW_BADGES:
            if re.search(rf"^(?:\*\*)?{re.escape(b)}(?:\*\*)?$", chunk, re.M):
                badge_counts[yr][b] += 1
        if candor_re.search(chunk):
            candor_counts[yr] += 1
        non_empty = [ln.strip() for ln in chunk.splitlines() if ln.strip()]
        tail = "\n".join(non_empty[-4:])
        if senior_re.search(tail):
            senior_counts[yr] += 1

    updated = json.loads(json.dumps(existing))
    for yr in ("2025", "2026"):
        if yr_counts[yr] > 0:
            updated[yr]["n"] = yr_counts[yr]
            updated[yr]["badges"] = {b: badge_counts[yr][b] for b in REVIEW_BADGES}
            # Preserve hand-verified written percentages if count unchanged; recalculate if new reviews arrive
            if yr == "2026" and yr_counts[yr] != existing["2026"]["n"]:
                updated[yr]["honest_candor_pct"] = round(100 * candor_counts[yr] / yr_counts[yr])
                updated[yr]["senior_lead_reviewers_pct"] = round(100 * senior_counts[yr] / yr_counts[yr])
    return updated


def parse_h2_transcripts(text: str) -> list[dict]:
    lines = [l.lstrip("\ufeff").strip() for l in text.splitlines()]
    starts = [i for i, l in enumerate(lines) if TS_PAT.match(l)]
    out = []
    for k, st in enumerate(starts):
        end = starts[k + 1] if k + 1 < len(starts) else len(lines)
        m = TS_PAT.match(lines[st])
        day, mon = int(m.group(1)), M_MAP[m.group(2)[:3].lower()]
        chunk = "\n".join(lines[st:end])
        out.append({
            "date": f"2026-{mon:02d}-{day:02d}",
            "ai": bool(RE_AI.search(chunk)),
            "anxiety": len(RE_ANX.findall(chunk)) >= 2,
            "agents": bool(RE_AGENT.search(chunk)),
        })
    out.sort(key=lambda x: x["date"])
    return out


def sync() -> None:
    NOTES_CACHE.mkdir(parents=True, exist_ok=True)
    TRANSCRIPTS_CACHE.mkdir(parents=True, exist_ok=True)

    config = json.loads((DATA_DIR / "config.json").read_text())
    registry = json.loads((DATA_DIR / "mentee_registry.json").read_text())
    by_hash = {m["doc_hash"]: m for m in registry["mentees"]}
    src = config["drive_sources"]

    print("1/4 Listing Mentee notes folder on Google Drive...")
    raw_ls = subprocess.check_output(
        ["gdrive", "readonly", "ls", src["mentee_notes_folder_id"], "--json"], text=True
    )
    ls_data = json.loads(raw_ls)
    items = ls_data if isinstance(ls_data, list) else ls_data.get("files", ls_data.get("items", []))
    docs_2026 = [
        it for it in items
        if it.get("mimeType") == "application/vnd.google-apps.document"
        and it.get("modifiedTime", "").startswith("2026")
        and not any(it["name"].startswith(p) for p in SKIP_PREFIXES)
    ]

    print(f"2/4 Exporting {len(docs_2026)} 2026-modified mentee notes into gitignored .cache/drive/notes/...")
    def export_doc(it: dict) -> tuple[dict, Path]:
        dest = NOTES_CACHE / f"{it['id']}.txt"
        subprocess.run(
            ["gdrive", "readonly", "export", it["id"], str(dest), "--format", "txt"],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE,
        )
        return it, dest

    with ThreadPoolExecutor(max_workers=6) as ex:
        exported = list(ex.map(export_doc, docs_2026))

    new_mentees = 0
    new_sessions = 0
    next_idx = len(registry["mentees"]) + 1

    for it, path in exported:
        doc_hash = hashlib.sha256(it["id"].encode()).hexdigest()[:12]
        text = path.read_text(errors="replace")
        d26, d25 = parse_dates(text)
        if not d26:
            # Skip docs that only contain a no-show/cancelled 2026 entry
            continue
        if doc_hash in by_hash:
            rec = by_hash[doc_hash]
            merged = sorted(set(rec["sessions_2026"]) | set(d26))
            added = len(merged) - len(rec["sessions_2026"])
            if added > 0:
                rec["sessions_2026"] = merged
                new_sessions += added
                # Also pick up any newly surfaced themes from new sessions
                inferred = infer_profile_from_text(text)
                rec["themes"] = sorted(set(rec["themes"]) | set(inferred["themes"]))
        else:
            inferred = infer_profile_from_text(text)
            rec = {
                "id": f"m_{next_idx:02d}",
                "doc_hash": doc_hash,
                **inferred,
                "returned_from_2025": len(d25) > 0,
                "sessions_2026": d26,
            }
            registry["mentees"].append(rec)
            by_hash[doc_hash] = rec
            next_idx += 1
            new_mentees += 1
            new_sessions += len(d26)

    print("3/4 Exporting ADPList Reviews and 2026 H2 Transcripts...")
    rev_path = TRANSCRIPTS_CACHE / "adplist_reviews.txt"
    h2_path = TRANSCRIPTS_CACHE / "2026_h2_transcripts.txt"
    subprocess.run(["gdrive", "readonly", "export", src["adplist_reviews_doc_id"], str(rev_path), "--format", "txt"], check=True, stdout=subprocess.DEVNULL)
    subprocess.run(["gdrive", "readonly", "export", src["transcript_2026_h2_doc_id"], str(h2_path), "--format", "txt"], check=True, stdout=subprocess.DEVNULL)

    config["adplist_reviews"] = parse_adplist_reviews(rev_path.read_text(errors="replace"), config["adplist_reviews"])
    parsed_h2 = parse_h2_transcripts(h2_path.read_text(errors="replace"))
    if len(parsed_h2) > len(config["transcripts_summary"]["h2_sessions"]):
        # Preserve baseline-verified entries and append newly detected H2 transcripts
        extra = parsed_h2[len(config["transcripts_summary"]["h2_sessions"]):]
        config["transcripts_summary"]["h2_sessions"].extend(extra)
        print(f"   Added {len(extra)} new H2 transcript(s)!")

    (DATA_DIR / "mentee_registry.json").write_text(json.dumps(registry, indent=2, ensure_ascii=False) + "\n")
    (DATA_DIR / "config.json").write_text(json.dumps(config, indent=2, ensure_ascii=False) + "\n")

    print(f"4/4 Rebuilding dataset (new mentees: {new_mentees}, new sessions: {new_sessions})...")
    subprocess.run([sys.executable, str(ROOT / "scripts" / "build_dataset.py")], check=True)


if __name__ == "__main__":
    sync()
