"""Phase 2: build markdown pages, media + video manifests from legacy/raw."""
import csv, json, os, re, sys, html as htmlmod
from urllib.parse import urljoin, urlparse, unquote
from bs4 import BeautifulSoup
from markdownify import markdownify as md
import requests, time

ROOT = sys.argv[1]
RAW = os.path.join(ROOT, "raw")
idx = json.load(open(os.path.join(RAW, "crawl_index.json")))
J = lambda n: json.load(open(os.path.join(RAW, "json", f"{n}_all.json"))) if os.path.exists(os.path.join(RAW, "json", f"{n}_all.json")) else []
rest_pages, rest_posts, rest_media, rest_cats = J("pages"), J("posts"), J("media"), J("categories")

def key(u):
    p = urlparse(u)
    return (p.path.rstrip("/") or "/") + (("?" + p.query) if p.query else "")

rest_by_path = {}
for typ, items in (("page", rest_pages), ("post", rest_posts)):
    for it in items:
        rest_by_path[key(it["link"])] = (typ, it)
cat_by_path = {key(c["link"]): c for c in rest_cats}

UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
S = requests.Session(); S.headers["User-Agent"] = UA

# ---------- fetch Elementor / theme CSS for background images
css_dir = os.path.join(RAW, "css"); os.makedirs(css_dir, exist_ok=True)
css_bg = {}  # css file url -> [image urls]
css_post_map = {}  # elementor post id -> css url

def css_images(text, base):
    out = []
    for m in re.finditer(r"url\(\s*['\"]?([^'\")]+)['\"]?\s*\)", text):
        u = m.group(1).strip()
        if u.startswith("data:"): continue
        u = urljoin(base, u)
        if re.search(r"\.(jpe?g|png|gif|webp|svg|avif)(\?|$)", u, re.I):
            out.append(u)
    return out

pages_html = {u: e for u, e in idx["html_index"].items() if e.get("file") and e.get("status") == 200}
css_links = set()
for u, e in pages_html.items():
    s = BeautifulSoup(open(os.path.join(RAW, "html", e["file"]), "rb").read(), "lxml")
    for l in s.find_all("link", rel="stylesheet"):
        h = l.get("href", "")
        if "missindianz.co.nz" in h and "/uploads/" in h:
            css_links.add(h.split("?")[0])
for c in sorted(css_links):
    fn = os.path.join(css_dir, os.path.basename(urlparse(c).path))
    if not os.path.exists(fn):
        time.sleep(0.5)
        r = S.get(c, timeout=30)
        if r.status_code != 200: continue
        open(fn, "wb").write(r.content)
    css_bg[c] = css_images(open(fn, encoding="utf-8", errors="ignore").read(), c)

# ---------- helpers
SIZE_RE = re.compile(r"-(\d+)x(\d+)(?=\.[a-z0-9]+$)", re.I)

def norm_img(u):
    u = htmlmod.unescape(u.strip())
    u = re.sub(r"^https?://(www\.)?missindianz\.co\.nz", "https://missindianz.co.nz", u)
    return u.split("?")[0].split("#")[0]

def original_of(u):
    return SIZE_RE.sub("", u)

def largest_srcset(ss):
    best, bw = None, -1
    for part in ss.split(","):
        bits = part.strip().split()
        if not bits: continue
        w = int(re.sub(r"\D", "", bits[1]) or 0) if len(bits) > 1 else 0
        if w > bw: best, bw = bits[0], w
    return best

VIDEO_RE = re.compile(r"(https?:)?//(www\.|player\.)?(vimeo\.com|youtube\.com|youtube-nocookie\.com|youtu\.be)/[^\s\"'<>\\]+", re.I)

def video_id(u):
    m = re.search(r"vimeo\.com/(?:video/)?(\d+)", u)
    if m: return "vimeo", m.group(1)
    m = re.search(r"(?:youtu\.be/|v=|embed/|shorts/)([\w-]{11})", u)
    if m: return "youtube", m.group(1)
    m = re.search(r"list=([\w-]+)", u)
    if m: return "youtube-playlist", m.group(1)
    m = re.search(r"youtube\.com/(@[\w.-]+|channel/[\w-]+|c/[\w-]+|user/[\w-]+)", u)
    if m: return "youtube-channel", m.group(1)
    m = re.search(r"vimeo\.com/([A-Za-z][\w-]*)", u)
    if m: return "vimeo-channel", m.group(1)
    return ("vimeo" if "vimeo" in u else "youtube"), ""

def slug_for(u):
    p = urlparse(u)
    m = re.match(r"^/author/([^/]+)/(?:page/(\d+)/?)?$", p.path)
    if m: return "author-" + m.group(1) + (f"-page-{m.group(2)}" if m.group(2) else "")
    s = p.path.strip("/").split("/")[-1] if p.path.strip("/") else "home"
    if p.query: s += "-" + re.sub(r"\W", "-", p.query)
    return unquote(s) or "home"

OUTDATED_PATTERNS = [
    ("entry fee / price", r"(?:NZ)?\$\s?\d[\d,]*(?:\.\d\d)?|\b\d+\s?(?:NZD|dollars)\b|entry fee|registration fee|early bird|ticket price|\bfees?\b"),
    ("tickets / booking", r"tickets?|book now|eventbrite|iticket|ticketek|ticketmaster|buy now"),
    ("application / deadline", r"apply now|applications? (?:are )?(?:open|close)|deadline|closing date|registrations? (?:open|close)|register now|last date|entries close|submit your application|application form|registration form"),
    ("event date", r"\b(?:\d{1,2}(?:st|nd|rd|th)?\s+(?:of\s+)?(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)\b(?:,?\s+\d{4})?|(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?|\d{1,2}/\d{1,2}/\d{2,4})"),
    ("upcoming / countdown", r"coming soon|countdown|save the date|upcoming|this year|grand finale (?:will|is)|auditions? (?:will|are|on)|venue"),
]

MANUAL = {
    "/": [("event date", "Home 'Contestant' card links to /entries-now-open/ with 'On Saturday 16th Sep ... SkyCity' (2023 event)"),
          ("application / deadline", "'Applications for both Miss IndiaNZ and Miss India South Pacific are now open' - replace with current status")],
    "/registrations/": [("event year", "'Miss IndiaNZ 2027 ... now accepting entries' / 'Entry form for Miss IndiaNZ 2027!' - confirm 2027 dates and status before reuse"),
                        ("event year", "Main Titles list ends with 'Miss IndiaNZ 2026' (stale year)"),
                        ("entry fee / price", "'Fees, terms, and conditions apply' with no fee shown - get current fee from Rhythm House")],
    "/contact/": [("sponsorship proposal", "Embedded Miss-IndiaNZ-2025-Sponsorship-Proposal.pdf (2025 proposal) - needs a 2027 version"),
                  ("tickets / booking", "Page title 'Contact Us for Ticket Sales & Sponsorship Enquiries'")],
    "/previous-events/": [("contact / call to action", "'For those looking to be part of the magic next year ... contact Hemant at 021 629 359' (2024 call to action)")],
    "/miss-india-south-pacific-fiji/": [("event year", "Miss India South Pacific Fiji 2026 page (title, meta, headings) - belongs on the Miss India South Pacific site")],
    "/miss-india-south-pacific-fiji-2026-apply-now/": [("event year", "Miss India South Pacific Fiji 2026 apply page - belongs on the Miss India South Pacific site")],
    "/miss-india-south-pacific-australia/": [("event year", "Miss India South Pacific Australia 2026 page; Melbourne 31 May, rehearsals 9-10 & 30 May - belongs on the Miss India South Pacific site")],
    "/entries-now-open/": [("event year", "2023 'entries now open' post (Miss IndiaNZ 2023, SkyCity Sat 16 Sep)")],
    "/sponsor/": [("sponsorship", "Old front-page 'Sponsor' teaser post (2023) - replace with new /partners content")],
    "/to-volunteer/": [("volunteer", "Old front-page 'Volunteer' teaser post (2023) - check current volunteer contact before reuse")],
}

HISTORICAL = re.compile(r"previous-events|judges|mahima|duane|nirang|maria-siayngco|parita|hemant|dharmesh|swapna|event-management|inspiring-women|role-model-award|desi-threads")

def flag_text(text):
    hits = []
    for line in text.splitlines():
        l = line.strip()
        if not l or l.startswith("![") or len(l) > 600: continue
        for label, pat in OUTDATED_PATTERNS:
            if re.search(pat, l, re.I):
                hits.append((label, l[:300])); break
    return hits

# ---------- main loop
pages_dir = os.path.join(ROOT, "pages"); os.makedirs(pages_dir, exist_ok=True)
media = {}   # canonical url -> dict
videos = {}  # (provider,id,url,page) -> dict
page_records = []
used_slugs = set()

def add_media(u, page, alt="", w="", h="", source=""):
    if not u: return
    u = norm_img(urljoin(page, u))
    if not re.search(r"\.(jpe?g|png|gif|webp|svg|avif)$", u, re.I): return
    if "s.w.org/images/core/emoji" in u: return
    orig = original_of(u) if "/wp-content/uploads/" in u else u
    m = media.setdefault(orig, {"url": orig, "variants": set(), "pages": set(), "alt": set(), "width": "", "height": "", "sources": set()})
    m["variants"].add(u); m["pages"].add(page); m["sources"].add(source)
    if alt: m["alt"].add(alt.strip())
    if w and not m["width"] and u == orig: m["width"], m["height"] = w, h

for u, e in sorted(pages_html.items()):
    raw = open(os.path.join(RAW, "html", e["file"]), "rb").read()
    s = BeautifulSoup(raw, "lxml")
    k = key(u)
    final_k = key(e.get("final_url", u))
    if e.get("redirected") and final_k != k and any(key(x) == final_k for x in pages_html):
        page_records.append({"url": u, "redirect_to": e["final_url"], "status": e["status"], "type": "other", "title": "", "last_modified": "", "flags": []})
        continue
    typ, item = rest_by_path.get(k, (None, None))
    if not typ:
        if k in cat_by_path: typ = "category"
        elif "/author/" in k: typ = "other"
        elif re.search(r"/attachment/|attachment_id=", k) or s.find("body", class_=re.compile("attachment")): typ = "attachment"
        else:
            b = " ".join(s.body.get("class", [])) if s.body else ""
            typ = "post" if "single-post" in b else "page" if "page-template" in b or " page " in f" {b} " else "other"
    def meta(**kw):
        t = s.find("meta", attrs=kw); return t.get("content", "").strip() if t else ""
    title_tag = (s.title.get_text(strip=True) if s.title else "")
    h1 = s.find("h1")
    title = htmlmod.unescape(item["title"]["rendered"]) if item else (h1.get_text(" ", strip=True) if h1 else title_tag.split(" - ")[0])
    canon = s.find("link", rel="canonical")
    rec = {
        "url": u, "title": title, "seo_title": title_tag, "meta_description": meta(name="description"),
        "og_image": meta(property="og:image"), "canonical": canon.get("href", "") if canon else "",
        "date": (item or {}).get("date", "") or meta(property="article:published_time"),
        "modified": (item or {}).get("modified", "") or meta(property="article:modified_time"),
        "type": typ, "status": e["status"], "last_modified": "", "wp_id": (item or {}).get("id", ""),
    }
    rec["last_modified"] = rec["modified"] or e.get("last_modified", "") or idx["sitemap_urls"].get(u, {}).get("lastmod", "")
    if rec["og_image"]: add_media(rec["og_image"], u, source="og:image")

    # --- media + video from whole document (incl. header/footer) but content-scoped for markdown
    for img in s.find_all("img"):
        src = img.get("data-src") or img.get("data-lazy-src") or img.get("src")
        ss = img.get("data-srcset") or img.get("srcset")
        add_media(src, u, img.get("alt", ""), img.get("width", ""), img.get("height", ""), "img")
        if ss: add_media(largest_srcset(ss), u, img.get("alt", ""), source="srcset")
    for el in s.find_all(style=True):
        for iu in css_images(el["style"], u): add_media(iu, u, source="inline-style")
    for st in s.find_all("style"):
        for iu in css_images(st.get_text(), u): add_media(iu, u, source="style-block")
    for el in s.find_all(attrs={"data-settings": True}):
        ds = htmlmod.unescape(el["data-settings"])
        for iu in re.findall(r'"url":"([^"]+\.(?:jpe?g|png|gif|webp))"', ds.replace("\\/", "/"), re.I): add_media(iu, u, source="elementor-settings")
    for l in s.find_all("link", rel="stylesheet"):
        h = (l.get("href") or "").split("?")[0]
        if h in css_bg:
            for iu in css_bg[h]: add_media(iu, u, source="css:" + os.path.basename(h))
    for a in s.find_all("a", href=True):
        if re.search(r"/wp-content/uploads/.+\.(jpe?g|png|gif|webp)$", a["href"], re.I): add_media(a["href"], u, source="link")
    doc = raw.decode("utf-8", "ignore").replace("\\/", "/")
    for m in VIDEO_RE.finditer(htmlmod.unescape(doc)):
        vu = m.group(0)
        if vu.startswith("//"): vu = "https:" + vu
        vu = re.sub(r"[&?]?#t=$", "", vu).rstrip("\\,;")
        prov, vid = video_id(vu)
        if not vid and re.search(r"youtube\.com/(?:iframe_api|s/|embed/?$)|vimeo\.com/api", vu): continue
        kind = "iframe" if "player.vimeo" in vu or "/embed/" in vu or "/video/" in vu else "link"
        videos.setdefault((prov, vid, u), {"provider": prov, "video_id": vid, "url": vu, "page": u, "kind": kind})

    # --- body content
    main = s.select_one('[data-elementor-type="wp-page"], [data-elementor-type="wp-post"], [data-elementor-type="single-post"], [data-elementor-type="single-page"], [data-elementor-type="archive"]') \
        or s.select_one(".entry-content") or s.find("main") or s.body
    main = BeautifulSoup(str(main), "lxml")
    for t in main.select('script, style, noscript, nav, header.elementor-location-header, footer, [data-elementor-type="popup"], .elementor-location-popup, svg, .screen-reader-text, .elementor-nav-menu, .elementor-menu-toggle'):
        t.decompose()
    forms = []
    for f in main.find_all("form"):
        fields = []
        for inp in f.find_all(["input", "select", "textarea"]):
            if inp.get("type") in ("hidden", "submit"): continue
            lab = None
            if inp.get("id"): lab = main.find("label", attrs={"for": inp["id"]})
            fields.append((lab.get_text(" ", strip=True) if lab else "") or inp.get("placeholder") or inp.get("name", ""))
        forms.append([x for x in fields if x])
        f.replace_with(BeautifulSoup(f"<p>[LEGACY FORM: {', '.join(x for x in fields if x)}]</p>", "lxml").p)
    for ifr in main.find_all("iframe"):
        ifr.replace_with(BeautifulSoup(f"<p>[embed: {ifr.get('src') or ifr.get('data-src') or ifr.get('data-lazy-load','')}]</p>", "lxml").p)
    for vid in main.select("[data-settings]"):
        ds = htmlmod.unescape(vid["data-settings"]).replace("\\/", "/")
        m = re.search(r'"(?:youtube_url|vimeo_url)":"([^"]+)"', ds)
        if m and "elementor-widget-video" in " ".join(vid.get("class", [])):
            vid.insert(0, BeautifulSoup(f"<p>[video: {m.group(1)}]</p>", "lxml").p)
    for img in main.select("img.emoji, img[src*='s.w.org/images/core/emoji']"):
        img.replace_with(img.get("alt", ""))
    for img in main.find_all("img"):
        src = img.get("data-src") or img.get("src") or ""
        if src.startswith("data:"):
            src = img.get("data-lazy-src") or ""
        img["src"] = norm_img(original_of(src)) if src else ""
    body = md(str(main), heading_style="ATX", bullets="-", strip=["span", "div", "section", "article", "html", "body"])
    body = re.sub(r"[ \t]+\n", "\n", body)
    body = re.sub(r"\n{3,}", "\n\n", body).strip()
    # collapse duplicated adjacent lines (Elementor often renders desktop+mobile copies)
    lines, prev = [], None
    for ln in body.split("\n"):
        if ln.strip() and ln == prev: continue
        lines.append(ln); prev = ln
    body = "\n".join(lines)

    hits = flag_text(body)
    # historical archive pages: past event dates/results are Hall of Fame content, not outdated info
    if HISTORICAL.search(urlparse(u).path) or typ in ("category", "other"):
        hits = [h for h in hits if h[0] not in ("event date", "upcoming / countdown")]
    for lab, txt in MANUAL.get(urlparse(u).path, []):
        hits.append((lab + " (manual review)", txt))
    if forms: hits.append(("form", "Page contains form(s): " + " | ".join(", ".join(f) for f in forms)[:400]))
    rec["flags"] = hits
    rec["forms"] = forms
    rec["body_chars"] = len(body)

    slug = slug_for(u)
    if typ == "category": slug = "category-" + slug
    base_slug, n = slug, 2
    while slug in used_slugs:
        slug = f"{base_slug}-{n}"; n += 1
    used_slugs.add(slug)
    rec["md_file"] = f"pages/{slug}.md"
    flag_list = sorted({f"{lab}: {txt[:140]}" for lab, txt in hits})
    fm = ["---"]
    for kf in ("url", "title", "seo_title", "meta_description", "og_image", "canonical", "date", "modified"):
        fm.append(f"{kf}: {json.dumps(rec[kf] if kf not in ('og_image',) else rec[kf], ensure_ascii=False)}")
    fm.append(f"type: {typ}")
    fm.append(f"wp_id: {json.dumps(rec['wp_id'])}")
    fm.append("legacy_flags:" + ("" if flag_list else " []"))
    for fl in flag_list:
        fm.append(f"  - {json.dumps('LEGACY - DO NOT CARRY OVER - ' + fl, ensure_ascii=False)}")
    fm.append("---\n")
    open(os.path.join(ROOT, rec["md_file"]), "w").write("\n".join(fm) + f"# {title}\n\n" + body + "\n")
    page_records.append(rec)

# REST media items never seen in HTML
for it in rest_media:
    su = norm_img(it.get("source_url", ""))
    if not su: continue
    if not it.get("mime_type", "").startswith("image"):
        if it.get("mime_type", "").startswith("video"):
            videos.setdefault(("self-hosted", str(it["id"]), ""), {"provider": "self-hosted", "video_id": str(it["id"]), "url": su, "page": "", "kind": "media-library (file kept outside repo)", "title": it["title"]["rendered"]})
        continue
    md_ = it.get("media_details") or {}
    orig = original_of(su)
    if orig not in media and su in media: orig = su
    m = media.setdefault(orig, {"url": orig, "variants": set(), "pages": set(), "alt": set(), "width": "", "height": "", "sources": set()})
    m["variants"].add(su); m["sources"].add("rest-media")
    if it.get("alt_text"): m["alt"].add(it["alt_text"])
    m["width"], m["height"] = md_.get("width", m["width"]), md_.get("height", m["height"])
    m["rest_source_url"] = su
    m["rest_id"] = it.get("id")
    m["mime"] = it.get("mime_type", "")
    m["filesize_rest"] = md_.get("filesize", "")
    if md_.get("original_image"):
        m["original_image"] = su.rsplit("/", 1)[0] + "/" + md_["original_image"]
    if it.get("post"): m.setdefault("attached_to", it["post"])
    if it.get("mime_type", "").startswith("video"):
        videos.setdefault(("self-hosted", str(it["id"]), ""), {"provider": "self-hosted", "video_id": str(it["id"]), "url": su, "page": "", "kind": "media-library", "title": it["title"]["rendered"]})

json.dump({"pages": page_records,
           "media": {k: {**v, "variants": sorted(v["variants"]), "pages": sorted(v["pages"]), "alt": sorted(v["alt"]), "sources": sorted(v["sources"])} for k, v in media.items()},
           "videos": list(videos.values())}, open(os.path.join(RAW, "extract.json"), "w"), indent=1, default=str)
print("pages", len(page_records), "media", len(media), "videos", len(videos), "css", len(css_bg))
