"""Copie dans le site les photos d'illustration venues d'ailleurs que Commons.

Le site sert lui-même ces photos (public/photos/illustrations/) : leurs hôtes
d'origine, Flickr en tête, sont bloqués ou lents en Chine. Chaque photo est
réduite à 1600 px de large au plus et réenregistrée en JPEG.

Entrée : scripts/photos/to-import.json, une liste de
  {"key": "barbecue", "file": "barbecue-chuanr-1", "url": ..., "page": ...,
   "license": ..., "artist": ...}
Sortie : <dossier>/public/photos/illustrations/<file>.jpg et
<dossier>/entries.json, les entrées prêtes pour illustrations.json.

Usage : python3 scripts/photos/import-illustrations.py <dossier>
"""

import io
import json
import sys
import urllib.request
from pathlib import Path

from PIL import Image, ImageOps

UA = "Sinora/1.0 (https://sinora.ramzibenmansour.com; github.com/ramyozi/sinora)"
MAX_WIDTH = 1600

items = json.loads(Path("scripts/photos/to-import.json").read_text())
outdir = Path(sys.argv[1])
photos = outdir / "public" / "photos" / "illustrations"
photos.mkdir(parents=True, exist_ok=True)

entries: dict[str, list[dict]] = {}
for item in items:
    req = urllib.request.Request(item["url"], headers={"User-Agent": UA})
    data = urllib.request.urlopen(req, timeout=60).read()
    img = ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("RGB")
    if img.width > MAX_WIDTH:
        img = img.resize((MAX_WIDTH, round(img.height * MAX_WIDTH / img.width)))
    name = f"{item['file']}.jpg"
    img.save(photos / name, quality=80, optimize=True, progressive=True)
    entries.setdefault(item["key"], []).append(
        {
            "url": f"/photos/illustrations/{name}",
            "page": item["page"],
            "license": item["license"],
            "artist": item["artist"],
        }
    )
    print(name, img.size, (photos / name).stat().st_size // 1024, "Ko")

(outdir / "entries.json").write_text(
    json.dumps(entries, ensure_ascii=False, indent=2) + "\n"
)
