"""Phase 1: polite crawl of missindianz.co.nz into legacy/raw/."""
import json, os, re, sys, time, hashlib
from urllib.parse import urljoin, urlparse, urlunparse
import requests
from bs4 import BeautifulSoup

ROOT = sys.argv[1]  # legacy dir
RAW = os.path.join(ROOT, "raw")
BASE = "https://missindianz.co.nz"
HOSTS = {"missindianz.co.nz", "www.missindianz.co.nz"}
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
DELAY = 0.8
S = requests.Session()
S.headers["User-Agent"] = UA
log = []


def get(url, **kw):
    time.sleep(DELAY)
    try:
        r = S.get(url, timeout=40, **kw)
    except Exception as e:
        log.append({"url": url, "error": str(e)})
        return None
    log.append({"url": url, "status": r.status_code})
    return r


def save(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(data if isinstance(data, bytes) else data.encode())


# --- sitemaps
sitemap_urls = {}  # url -> {lastmod, sitemap}
idx = get(BASE + "/sitemap_index.xml")
children = re.findall(r"<loc>([^<]+)</loc>", idx.text)
for c in children:
    r = get(c)
    if not r:
        continue
    save(os.path.join(RAW, "sitemaps", os.path.basename(urlparse(c).path)), r.content)
    for block in re.findall(r"<url>(.*?)</url>", r.text, re.S):
        loc = re.search(r"<loc>([^<]+)</loc>", block).group(1).strip()
        lm = re.search(r"<lastmod>([^<]+)</lastmod>", block)
        sitemap_urls[loc] = {"lastmod": lm.group(1) if lm else "", "sitemap": os.path.basename(c)}

# --- REST API
rest = {}
for ep in ["pages", "posts", "media", "categories", "tags"]:
    items, page, status = [], 1, None
    while True:
        r = get(f"{BASE}/wp-json/wp/v2/{ep}", params={"per_page": 100, "page": page})
        if r is None:
            status = "error"; break
        status = r.status_code
        if r.status_code != 200:
            save(os.path.join(RAW, "json", f"{ep}_page{page}_HTTP{r.status_code}.txt"), r.content[:5000])
            break
        save(os.path.join(RAW, "json", f"{ep}_page{page}.json"), r.content)
        data = r.json()
        items.extend(data)
        tp = int(r.headers.get("X-WP-TotalPages", "1") or 1)
        if page >= tp or not data:
            break
        page += 1
    rest[ep] = {"status": status, "count": len(items)}
    with open(os.path.join(RAW, "json", f"{ep}_all.json"), "w") as f:
        json.dump(items, f, indent=1)

# --- HTML crawl
def norm(u):
    p = urlparse(u)
    if p.scheme not in ("http", "https") or p.netloc.lower() not in HOSTS:
        return None
    path = p.path or "/"
    if re.search(r"\.(jpe?g|png|gif|webp|svg|pdf|mp4|mov|zip|docx?|xlsx?|css|js|ico|xml|txt)$", path, re.I):
        return None
    if re.match(r"^/(wp-(content|admin|includes|json|login\.php)|feed|xmlrpc|cdn-cgi)", path) or "/feed" in path:
        return None
    if p.query and not re.match(r"^(p|page_id)=\d+$", p.query):
        return None
    if not path.endswith("/") and "." not in path.rsplit("/", 1)[-1]:
        path += "/"
    return urlunparse(("https", "missindianz.co.nz", path, "", p.query, ""))


def fname(u):
    p = urlparse(u)
    s = p.path.strip("/").replace("/", "__") or "_home"
    if p.query:
        s += "__" + re.sub(r"\W", "_", p.query)
    return s[:150] + ".html"


queue = [BASE + "/"] + [norm(u) or u for u in sitemap_urls]
for ep in ("pages", "posts"):
    for it in json.load(open(os.path.join(RAW, "json", f"{ep}_all.json"))):
        if it.get("link"):
            n = norm(it["link"])
            if n: queue.append(n)
seen, html_index = set(), {}
discovered_from = {}
MAX = 600
while queue and len(seen) < MAX:
    u = queue.pop(0)
    if u in seen:
        continue
    seen.add(u)
    r = get(u, allow_redirects=True)
    if r is None:
        html_index[u] = {"status": "error"}
        continue
    final = r.url
    entry = {"status": r.status_code, "final_url": final,
             "redirected": final.rstrip("/") != u.rstrip("/"),
             "last_modified": r.headers.get("Last-Modified", ""),
             "content_type": r.headers.get("Content-Type", "")}
    if "text/html" in entry["content_type"]:
        fn = fname(u)
        save(os.path.join(RAW, "html", fn), r.content)
        entry["file"] = fn
        soup = BeautifulSoup(r.text, "lxml")
        for a in soup.find_all("a", href=True):
            n = norm(urljoin(final, a["href"].split("#")[0]))
            if n and n not in seen:
                queue.append(n)
                discovered_from.setdefault(n, u)
    html_index[u] = entry
    print(len(seen), r.status_code, u, flush=True)

json.dump({"sitemap_urls": sitemap_urls, "rest": rest, "html_index": html_index,
           "discovered_from": discovered_from, "log": log},
          open(os.path.join(RAW, "crawl_index.json"), "w"), indent=1)
print("REST", rest, "sitemap urls", len(sitemap_urls), "html", len(html_index))
