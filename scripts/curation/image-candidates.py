"""Photos candidates pour les événements, depuis Wikimedia Commons.

Pour chaque événement : la photo actuelle (page Wikipédia) puis les
meilleurs résultats de recherche Commons. Produit candidates.json et des
planches contact numérotées (sheets/*.jpg) pour choisir à l'œil la photo
qui montre vraiment l'événement.

Usage : python3 image-candidates.py events.json [slug ...]
Avec un fichier QUERIES (variable d'environnement) au format
« slug | requête | requête », seuls ces événements sont traités, avec ces
requêtes en plus des requêtes automatiques.
"""
import json, os, re, sys, time, urllib.parse, urllib.request
import concurrent.futures as cf
from io import BytesIO
from PIL import Image, ImageDraw, ImageFont

UA = {"User-Agent": "Sinora/1.4 (+https://github.com/ramyozi/sinora) image curation"}
PER_EVENT = 7
TILE = (300, 200)
ROWS_PER_SHEET = 6
SKIP = re.compile(r"\.(svg|pdf|tiff?|gif|webm|ogv|djvu|png)$", re.I)
KW = {"lantern": "lanterns", "ice-snow": "ice sculpture", "food": "food",
      "festival": "festival", "music": "concert", "national": "crowd",
      "sport": "", "art": "", "religious": "", "tech": ""}


def get(url, tries=8):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read()
        except Exception:
            time.sleep(5 * (i + 1))
    return None


def api(host, **p):
    p.update(format="json", formatversion="2")
    raw = get(f"https://{host}/w/api.php?" + urllib.parse.urlencode(p))
    data = json.loads(raw) if raw else {}
    if "error" in data:  # recherche saturée : attendre et réessayer
        time.sleep(20)
        raw = get(f"https://{host}/w/api.php?" + urllib.parse.urlencode(p))
        data = json.loads(raw) if raw else {}
    return data


def current_images(events):
    titles = sorted({e["wikiTitle"] for e in events if e["wikiTitle"]})
    found = {}
    for i in range(0, len(titles), 50):
        q = api("en.wikipedia.org", action="query", prop="pageimages",
                piprop="name", redirects=1, titles="|".join(titles[i:i + 50])).get("query", {})
        ren = {x["from"]: x["to"] for x in q.get("normalized", [])}
        red = {x["from"]: x["to"] for x in q.get("redirects", [])}
        pages = {p["title"]: p for p in q.get("pages", [])}
        for t in titles[i:i + 50]:
            r = ren.get(t, t)
            r = red.get(r, r)
            if pages.get(r, {}).get("pageimage"):
                found[t] = "File:" + pages[r]["pageimage"]
    return found


def search(q):
    d = api("commons.wikimedia.org", action="query", list="search",
            srnamespace=6, srlimit=10, srsearch=q + " filetype:bitmap")
    time.sleep(1.5)
    return [x["title"] for x in d.get("query", {}).get("search", [])]


def infos(files):
    out = {}
    for i in range(0, len(files), 50):
        q = api("commons.wikimedia.org", action="query", prop="imageinfo",
                iiprop="url|size", iiurlwidth=500, titles="|".join(files[i:i + 50])).get("query", {})
        ren = {x["to"]: x["from"] for x in q.get("normalized", [])}
        for p in q.get("pages", []):
            ii = (p.get("imageinfo") or [{}])[0]
            if ii.get("thumburl") and ii.get("width", 0) >= 1000:
                out[ren.get(p["title"], p["title"])] = {
                    "thumb": ii["thumburl"], "url": ii["url"],
                    "width": ii["width"], "height": ii["height"]}
    return out


def main():
    events = json.load(open(sys.argv[1]))
    only = set(sys.argv[2:])
    extra = {}
    qfile = os.environ.get("QUERIES")
    if qfile and os.path.exists(qfile):
        for line in open(qfile, encoding="utf-8"):
            parts = [p.strip() for p in line.split("|")]
            if parts[0] and not parts[0].startswith("#"):
                extra[parts[0]] = [p for p in parts[1:] if p]
        only |= set(extra)
    if only:
        events = [e for e in events if e["slug"] in only]
    current = current_images(events)
    cands = {}
    for e in events:
        files = [current[e["wikiTitle"]]] if e.get("wikiTitle") in current else []
        queries = extra.get(e["slug"], []) + [e["title"], f'{e["city"]} {e["venue"] or ""} {KW.get(e["category"], "")}']
        for q in queries:
            for f in search(" ".join(q.split())):
                if f not in files and not SKIP.search(f):
                    files.append(f)
        cands[e["slug"]] = files[:PER_EVENT + 6]
        print(e["slug"], len(cands[e["slug"]]), flush=True)

    meta = infos(sorted({f for fs in cands.values() for f in fs}))
    for slug in cands:
        cands[slug] = [f for f in cands[slug] if f in meta][:PER_EVENT]
    json.dump({"candidates": cands, "files": meta}, open("candidates.json", "w"), indent=1)

    os.makedirs("thumbs", exist_ok=True)
    def fetch(f):
        path = "thumbs/" + re.sub(r"[^A-Za-z0-9._-]", "_", f)[:150] + ".jpg"
        if not os.path.exists(path):
            raw = get(meta[f]["thumb"], tries=4)
            if raw:
                open(path, "wb").write(raw)
        return f, path
    with cf.ThreadPoolExecutor(4) as pool:
        paths = dict(pool.map(fetch, sorted({f for fs in cands.values() for f in fs})))

    os.makedirs("sheets", exist_ok=True)
    font = ImageFont.load_default(size=16)
    rows = [e for e in events if cands.get(e["slug"])]
    for s in range(0, len(rows), ROWS_PER_SHEET):
        chunk = rows[s:s + ROWS_PER_SHEET]
        sheet = Image.new("RGB", (TILE[0] * PER_EVENT, (TILE[1] + 30) * len(chunk)), "white")
        draw = ImageDraw.Draw(sheet)
        for r, e in enumerate(chunk):
            y = r * (TILE[1] + 30)
            draw.text((6, y + 6), f'{e["slug"]} | {e["title"]} ({e["city"]})', fill="black", font=font)
            for c, f in enumerate(cands[e["slug"]]):
                try:
                    im = Image.open(paths[f]).convert("RGB")
                    im.thumbnail(TILE)
                    sheet.paste(im, (c * TILE[0], y + 30))
                except Exception:
                    pass
                draw.rectangle((c * TILE[0], y + 30, c * TILE[0] + 26, y + 52), fill="black")
                draw.text((c * TILE[0] + 7, y + 32), str(c), fill="white", font=font)
        sheet.save(f"sheets/sheet_{s // ROWS_PER_SHEET:02d}.jpg", quality=80)
    print("planches :", len(os.listdir("sheets")))


main()
