# 2026 UX Mentorship Insights — Live Data Prototype

An interactive, live-data prototype and repeatable Google Drive data pipeline matching every visualization screen in Elizabeth Rubel's **2026 UX Mentorship Insights** blog post.

## What's Inside

- **`app/`** — Zero-build interactive web prototype (HTML + Vanilla CSS + SVG/JS) featuring:
  - **All 12 live data-driven screens** (`header_2026_mentorship`, `chart_2025_impact`, `chart_monthly_cadence`, `chart_adplist_awards`, `chart_adplist_wrapped`, `gif01_seniority_flip`, `chart_industries_voronoi`, `chart_global_reach`, `chart_repeat_pareto`, `gif02_ai_waffle_surge`, `chart_2026_shifts`, `chart_adplist_reviews`)
  - **All 9 Q&A Playbook screens** (`qa01` – `qa09`) in the same warm charcoal editorial design system
  - **Blog Post View vs. Screens Only Gallery** toggle with live-interpolated blog stats
  - **Nov 20 Draft vs. Live Drive Data** toggle to see exact deltas as new December sessions arrive
  - **Live Data Studio (`+ Play with Data`)** to test adding upcoming sessions, ADPList awards, or reviews right in the browser
  - **One-click 2× Retina PNG export (`1500px` wide) & animated GIF export** on every screen with motion — ready to drop straight into Squarespace or Google Docs
- **`scripts/sync_drive.py`** — One-command Google Drive sync that pulls new mentee notes, H2 transcripts, and ADPList reviews into a gitignored `.cache/drive/` folder, anonymizes them, updates `data/`, and rebuilds `app/data.js`.
- **`scripts/build_dataset.py`** — Deterministic aggregator compiling `data/mentee_registry.json` + `data/config.json` into `data/mentorship_data.json` and `app/data.js`.

## Privacy First (Public Repository Safe)

Because this repository is public, **no raw mentee names, portfolio links, passwords, private session notes, or transcripts are ever committed**:

- All mentee records in `data/mentee_registry.json` use anonymous sequential IDs (`m_01`…) and one-way SHA-256 hashes of Google Drive file IDs.
- `.gitignore` strictly excludes `.cache/`, `raw_exports/`, `raw_notes/`, and `raw_transcripts/`.

## How to Run Locally

Open `app/index.html` directly in your browser, or run a local static server:

```bash
python3 -m http.server 8000 --directory app
```

## How to Update When You Add New Sessions

### Option 1: Sync directly from Google Drive
```bash
python3 scripts/sync_drive.py
```
This exports your latest Mentee notes, `2026 H2 UX Mentorship Transcripts`, and `✴️ ADPList Reviews` into gitignored `.cache/drive/`, skips `(no show)` / `(cancelled)` entries automatically, appends any new anonymized sessions/mentees, and rebuilds `data/mentorship_data.json` + `app/data.js`.

### Option 2: Manual quick edit
Edit `data/mentee_registry.json` (add a session date or new anonymized mentee) or `data/config.json` (add a Nov/Dec ADPList award or update reviews), then run:

```bash
python3 scripts/build_dataset.py
```
