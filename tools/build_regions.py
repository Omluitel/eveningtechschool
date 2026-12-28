#!/usr/bin/env python3
"""Build us/ and jp/ from the Australian pages. Run after editing them: python3 tools/build_regions.py

Prices are fixed, not live converted. Set from rates of 24 Dec 2026 (A$1 = US$0.6517 = JPY 105.54):
US matches the AUD price; Japan is half of it."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGES = ["index.html", "syllabus.html", "home-lab.html"]
REGIONS = {
    "us": dict(lang="en-US", area="US", country="United States",
               full="US$1,295", deposit="US$325", part="US$485", lab="US$325"),
    "jp": dict(lang="en-JP", area="JP", country="Japan",
               full="¥105,000", deposit="¥26,400", part="¥39,300", lab="¥26,400"),
}

for code, r in REGIONS.items():
    (ROOT / code).mkdir(exist_ok=True)
    for page in PAGES:
        s = (ROOT / page).read_text(encoding="utf-8")
        s = s.replace("A$500 deposit, then 2 payments of A$745",
                      f"{r['deposit']} deposit, then 2 payments of {r['part']}")
        s = s.replace("A$1,990", r["full"]).replace("A$500", r["lab"])
        s = s.replace("A$745", r["part"])
        s = s.replace('lang="en-AU" data-region="au"', f'lang="{r["lang"]}" data-region="{code}"')
        s = s.replace('"areaServed": "AU"', f'"areaServed": "{r["area"]}"')
        s = s.replace('content="en_AU"', f'content="{r["lang"].replace("-", "_")}"')
        # Shared files live at the site root.
        s = re.sub(r'(src|href)="(analytics\.js|region\.js|favicon\.ico|favicon\.png|apple-touch-icon\.png)"', r'\1="/\2"', s)
        s = s.replace("'thank-you.html?", "'/thank-you.html?")
        # This page's own address.
        tail = "" if page == "index.html" else page
        for attr in ('rel="canonical" href', 'property="og:url" content'):
            s = s.replace(f'{attr}="https://eveningtechschool.com/{tail}"',
                          f'{attr}="https://eveningtechschool.com/{code}/{tail}"')
        # Preselect the country on the application form.
        s = s.replace(f"<option>{r['country']}</option>", f"<option selected>{r['country']}</option>")
        (ROOT / code / page).write_text(s, encoding="utf-8")
