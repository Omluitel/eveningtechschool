#!/usr/bin/env python3
"""Build us/, jp/, nz/ and ca/ from the Australian pages. Run after editing them: python3 tools/build_regions.py

Prices are fixed, not live converted. From ECB rates of 24 Dec 2026, then rounded to tidy figures.
US, NZ and Canada match the AUD price; Japan is about half of it.

The application form (Google Form) only accepts its exact course options, which quote AUD, so the
$('#choice') line is never rewritten. The price the visitor saw goes in the "about you" answer."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGES = ["index.html", "syllabus.html", "home-lab.html"]
REGIONS = {
    "us": dict(lang="en-US", area="US", country="United States",
               full="US$1,299", deposit="US$299", part="US$500", lab="US$329"),
    "jp": dict(lang="en-JP", area="JP", country="Japan",
               full="¥99,800", deposit="¥25,800", part="¥37,000", lab="¥24,800"),
    "nz": dict(lang="en-NZ", area="NZ", country="New Zealand",
               full="NZ$2,399", deposit="NZ$599", part="NZ$900", lab="NZ$599"),
    "ca": dict(lang="en-CA", area="CA", country="Canada",
               full="C$1,849", deposit="C$449", part="C$700", lab="C$469"),
}

for code, r in REGIONS.items():
    (ROOT / code).mkdir(exist_ok=True)
    for page in PAGES:
        s = (ROOT / page).read_text(encoding="utf-8")
        lines = s.split("\n")
        for i, line in enumerate(lines):
            if line.startswith("$('#choice').value="):
                continue
            line = line.replace("A$500 deposit, then 2 payments of A$745",
                                f"{r['deposit']} deposit, then 2 payments of {r['part']}")
            lines[i] = line.replace("A$1,990", r["full"]).replace("A$500", r["lab"])
        s = "\n".join(lines)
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
