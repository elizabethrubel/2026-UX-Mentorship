#!/usr/bin/env python3
"""
Bundle app/ into a single self-contained HTML file (`dist/2026_ux_mentorship_prototype.html`)
for easy offline sharing or static preview.
"""

from __future__ import annotations
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / "app"
DATA = ROOT / "data" / "mentorship_data.json"


def export_bundle(out_path: Path) -> None:
    html = (APP / "index.html").read_text()
    css = (APP / "styles.css").read_text()
    data_minified = json.dumps(json.loads(DATA.read_text()), separators=(",", ":"))
    charts_js = (APP / "charts.js").read_text()
    playbook_js = (APP / "playbook.js").read_text()
    gif_js = (APP / "gif-exporter.js").read_text()
    studio_js = (APP / "studio.js").read_text()

    bundle = html.replace(
        '<link rel="stylesheet" href="styles.css" />',
        f"<style>\n{css}\n</style>",
    )
    bundle = bundle.replace(
        '<script src="data.js"></script>\n  <script src="charts.js"></script>\n  <script src="playbook.js"></script>\n  <script src="gif-exporter.js"></script>\n  <script src="studio.js"></script>',
        f"<script>window.MENTORSHIP_DATA={data_minified};</script>\n"
        f"<script>\n{charts_js}\n</script>\n"
        f"<script>\n{playbook_js}\n</script>\n"
        f"<script>\n{gif_js}\n</script>\n"
        f"<script>\n{studio_js}\n</script>",
    )
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(bundle)
    print(f"Wrote standalone prototype ({len(bundle):,} bytes) -> {out_path}")


if __name__ == "__main__":
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "dist" / "2026_ux_mentorship_prototype.html"
    export_bundle(target)
