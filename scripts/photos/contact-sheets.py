"""Planches contact des candidats d'illustration, une par famille.

Usage : python3 scripts/photos/contact-sheets.py <candidats.json> <dossier>
"""

import io
import json
import sys
import time
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw

UA = "Sinora/1.0 (https://sinora.ramzibenmansour.com; github.com/ramyozi/sinora)"
W, H, COLS = 360, 240, 6

candidates = json.loads(Path(sys.argv[1]).read_text())
outdir = Path(sys.argv[2])
outdir.mkdir(parents=True, exist_ok=True)

for key, items in candidates.items():
    if not items:
        continue
    rows = (len(items) + COLS - 1) // COLS
    sheet = Image.new("RGB", (COLS * W, rows * H), "white")
    draw = ImageDraw.Draw(sheet)
    for i, item in enumerate(items):
        x, y = (i % COLS) * W, (i // COLS) * H
        if not item.get("thumb"):
            continue
        try:
            req = urllib.request.Request(item["thumb"], headers={"User-Agent": UA})
            data = urllib.request.urlopen(req, timeout=30).read()
            img = Image.open(io.BytesIO(data)).convert("RGB")
            img.thumbnail((W - 4, H - 4))
            sheet.paste(img, (x + 2, y + 2))
        except Exception as exc:  # noqa: BLE001
            draw.text((x + 8, y + 30), f"erreur {exc}"[:40], fill="red")
        draw.rectangle((x + 2, y + 2, x + 34, y + 26), fill="black")
        draw.text((x + 8, y + 8), str(i), fill="white")
        time.sleep(0.2)
    sheet.save(outdir / f"{key}.jpg", quality=80)
    print(key, len(items))
