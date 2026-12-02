"""Phase 4: size check (mode=head) then download (mode=get DEST_ROOT)."""
import json, os, re, sys, time
from urllib.parse import urlparse, unquote
import requests

ROOT, MODE = sys.argv[1], sys.argv[2]
DEST = sys.argv[3] if len(sys.argv) > 3 else os.path.join(ROOT, "media")
RAW = os.path.join(ROOT, "raw")
ex = json.load(open(os.path.join(RAW, "extract.json")))
out_p = os.path.join(RAW, "media_sizes.json")
sizes = json.load(open(out_p)) if os.path.exists(out_p) else {}
S = requests.Session()
S.headers["User-Agent"] = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
SIZE_RE = re.compile(r"-(\d+)x(\d+)(?=\.[a-z0-9]+$)", re.I)

def area(u):
    m = SIZE_RE.search(u)
    return int(m.group(1)) * int(m.group(2)) if m else 10**12

for k, m in ex["media"].items():
    host = urlparse(k).netloc
    if host != "missindianz.co.nz" or "/wp-content/uploads/" not in k:
        sizes[k] = {"status": "external - not downloaded", "download_url": ""}
        continue
    cands = [k] + sorted([v for v in m["variants"] if v != k], key=area, reverse=True)
    if MODE == "head":
        if k in sizes and sizes[k].get("status") == 200: continue
        for c in cands:
            time.sleep(0.3)
            try: r = S.head(c, timeout=30, allow_redirects=True)
            except Exception as e: sizes[k] = {"status": f"error {e}"}; continue
            if r.status_code == 200:
                sizes[k] = {"status": 200, "download_url": c, "bytes": int(r.headers.get("Content-Length", 0) or 0)}
                break
            sizes[k] = {"status": r.status_code, "download_url": ""}
    else:
        s = sizes.get(k, {})
        if s.get("status") != 200: continue
        rel = unquote(urlparse(s["download_url"]).path.split("/wp-content/uploads/", 1)[1])
        dest = os.path.join(DEST, rel)
        s["local_path"] = os.path.relpath(dest, ROOT) if DEST.startswith(ROOT) else dest
        if os.path.exists(dest) and os.path.getsize(dest) > 0:
            s["bytes"] = os.path.getsize(dest); continue
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        r = None
        for attempt in range(5):
            time.sleep(1 + attempt * 10)
            try:
                r = S.get(s["download_url"], timeout=180); break
            except Exception as ex_:
                print("retry", attempt, s["download_url"], ex_, flush=True)
        if r is None:
            s["status"] = "error: connection dropped"; s.pop("local_path", None)
        elif r.status_code == 200:
            open(dest, "wb").write(r.content); s["bytes"] = len(r.content)
        else:
            s["status"] = r.status_code; s.pop("local_path", None)
    json.dump(sizes, open(out_p, "w"), indent=1)

if MODE == "get":
    other = {}
    for it in json.load(open(os.path.join(RAW, "json", "media_all.json"))):
        if it.get("mime_type", "").startswith("image"): continue
        su = it["source_url"]; rel = unquote(urlparse(su).path.split("/wp-content/uploads/", 1)[1])
        dest = os.path.join(DEST, rel)
        rec = {"url": su, "mime": it["mime_type"], "title": it["title"]["rendered"], "local_path": dest, "status": ""}
        if not (os.path.exists(dest) and os.path.getsize(dest) > 0):
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            for attempt in range(5):
                time.sleep(1 + attempt * 10)
                try:
                    with S.get(su, timeout=600, stream=True) as r:
                        rec["status"] = r.status_code
                        if r.status_code == 200:
                            with open(dest + ".part", "wb") as f:
                                for ch in r.iter_content(1 << 20): f.write(ch)
                            os.rename(dest + ".part", dest)
                    break
                except Exception as ex_:
                    rec["status"] = f"error {ex_}"
        else:
            rec["status"] = 200
        rec["bytes"] = os.path.getsize(dest) if os.path.exists(dest) else 0
        other[su] = rec
    json.dump(other, open(os.path.join(RAW, "other_media.json"), "w"), indent=1)
    print("other media", {k: (v["status"], v["bytes"]) for k, v in other.items()})

ok = [v for v in sizes.values() if v.get("status") == 200]
print(MODE, "ok", len(ok), "total MB", round(sum(v.get("bytes", 0) for v in ok) / 1e6, 1),
      "failed", {str(v.get("status")) for v in sizes.values() if v.get("status") != 200},
      sum(1 for v in sizes.values() if v.get("status") != 200))
