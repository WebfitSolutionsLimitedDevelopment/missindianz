"""Phase 3: url-inventory.csv, media-manifest.csv, video-embeds.csv, OUTDATED.md."""
import csv, json, os, re, sys
from urllib.parse import urlparse

ROOT = sys.argv[1]
RAW = os.path.join(ROOT, "raw")
idx = json.load(open(os.path.join(RAW, "crawl_index.json")))
ex = json.load(open(os.path.join(RAW, "extract.json")))
sizes = json.load(open(os.path.join(RAW, "media_sizes.json"))) if os.path.exists(os.path.join(RAW, "media_sizes.json")) else {}
rest_media = json.load(open(os.path.join(RAW, "json", "media_all.json")))
rec_by_url = {r["url"]: r for r in ex["pages"]}

def suggest(u, title, typ):
    p = urlparse(u).path.strip("/").lower()
    t = (title or "").lower()
    if p == "": return "/", ""
    rules = [
        (r"^about-us$", "/about"),
        (r"^contact$", "/contact"),
        (r"^registrations?$|entries-now-open|apply", "/enter"),
        (r"^previous-events$", "/hall-of-fame"),
        (r"fashion-forward", "/fashion-forward-foundation"),
        (r"^sponsor$|partnering-with|sponsors?", "/partners"),
        (r"to-volunteer|volunteer", "/volunteer"),
        (r"^agreement$", "/terms"),
        (r"privacy", "/privacy"),
        (r"faq", "/faq"),
        (r"miss-india-south-pacific", "/competition#miss-india-south-pacific"),
        (r"role-model-award", "/hall-of-fame"),
        (r"inspiring-women-to-take-the-stage", "/hall-of-fame/2025"),
        (r"event-management-professionals|event-producer|master-of-ceremony|creative-director", "/about#team"),
        (r"gallery", "/gallery"),
    ]
    for pat, dest in rules:
        if re.search(pat, p): return dest, ""
    if typ == "category":
        m = re.search(r"(20\d\d)", p)
        if "judges" in p and m: return f"/hall-of-fame/{m.group(1)}", "judges archive"
        if m: return f"/hall-of-fame/{m.group(1)}", ""
        return "drop -> /", "category archive"
    if "/author/" in "/" + p: return "drop -> /", "author archive"
    return None, ""

rows = []
all_urls = set(idx["html_index"]) | set(idx["sitemap_urls"])
from_rest = {}
for n, typ in (("pages", "page"), ("posts", "post")):
    for it in json.load(open(os.path.join(RAW, "json", f"{n}_all.json"))):
        from_rest[it["link"]] = (typ, it)
        all_urls.add(it["link"])
for c in json.load(open(os.path.join(RAW, "json", "categories_all.json"))):
    from_rest.setdefault(c["link"], ("category", c)); all_urls.add(c["link"])

def year_of(rec, u):
    m = re.search(r"(20\d\d)", (rec or {}).get("title", "") + " " + u)
    return m.group(1) if m else None

for u in sorted(all_urls):
    e = idx["html_index"].get(u, {})
    rec = rec_by_url.get(u)
    typ = (rec or {}).get("type") or from_rest.get(u, ("other",))[0]
    title = (rec or {}).get("title", "")
    if not title and u in from_rest:
        it = from_rest[u][1]
        title = it.get("name") or it.get("title", {}).get("rendered", "")
    status = e.get("status", "not fetched")
    notes = []
    if u in idx["sitemap_urls"]: notes.append("in " + idx["sitemap_urls"][u]["sitemap"])
    else: notes.append("not in sitemap")
    if u in idx.get("discovered_from", {}): notes.append("linked from " + idx["discovered_from"][u])
    if e.get("redirected") and "/wp-content/uploads/" not in e.get("final_url", ""): notes.append("redirects to " + e.get("final_url", ""))
    if rec and rec.get("flags"): notes.append(f"{len(rec['flags'])} outdated-content flags")
    lm = (rec or {}).get("last_modified") or idx["sitemap_urls"].get(u, {}).get("lastmod", "") or e.get("last_modified", "")
    fu = e.get("final_url", "")
    if "/wp-content/uploads/" in fu:
        typ = "attachment"; title = title or urlparse(fu).path.rsplit("/", 1)[-1]
        notes.append("attachment page; 301 to image " + fu)
        y = re.search(r"/uploads/(20\d\d)/", fu)
        dest, n2 = (f"/hall-of-fame/{y.group(1)}" if y else "/hall-of-fame"), "old contestant profile slug"
    else:
        dest, n2 = suggest(u, title, typ)
    if n2: notes.append(n2)
    if dest is None:
        if status == 404:
            # 2022/2023 contestant profile pages that no longer exist
            dest = "/hall-of-fame"; notes.append("BROKEN LINK (404) - old contestant profile; redirect to Hall of Fame")
        elif typ == "post":
            y = year_of(rec, u) or ((rec or {}).get("date", "") or "")[:4]
            dest = f"/hall-of-fame/{y}" if y else "/hall-of-fame"; notes.append("contestant/judge profile -> Hall of Fame year")
        else:
            dest = "drop -> /"; notes.append("no obvious equivalent")
    elif status == 404:
        notes.append("BROKEN LINK (404)")
    rows.append({"url": u, "title": title, "type": typ, "http_status": status, "last_modified": lm,
                 "suggested_new_path": dest, "notes": "; ".join(notes)})

with open(os.path.join(ROOT, "url-inventory.csv"), "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)

# media manifest
mrows = []
for k, m in sorted(ex["media"].items()):
    sz = sizes.get(k, {})
    mrows.append({
        "url": k, "download_url": sz.get("download_url", ""), "local_path": sz.get("local_path", ""),
        "bytes": sz.get("bytes", ""), "http_status": sz.get("status", ""),
        "width": m.get("width", ""), "height": m.get("height", ""), "alt": " | ".join(m["alt"]),
        "used_on_pages": " ".join(m["pages"]), "sources": " ".join(m["sources"]),
        "rest_media_id": m.get("rest_id", ""), "variants_seen": " ".join(v for v in m["variants"] if v != k),
    })
with open(os.path.join(ROOT, "media-manifest.csv"), "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(mrows[0])); w.writeheader(); w.writerows(mrows)

# videos
vt = {}
for p in ex["pages"]:
    pass
vrows = sorted(ex["videos"], key=lambda v: (v["provider"], v["video_id"], v["page"]))
titles = json.load(open(os.path.join(RAW, "video_titles.json"))) if os.path.exists(os.path.join(RAW, "video_titles.json")) else {}
with open(os.path.join(ROOT, "video-embeds.csv"), "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=["provider", "video_id", "url", "page", "kind", "title"])
    w.writeheader()
    for v in vrows:
        w.writerow({**{k: v.get(k, "") for k in ["provider", "video_id", "url", "page", "kind"]},
                    "title": v.get("title") or titles.get(f"{v['provider']}:{v['video_id']}", "")})

json.dump({"inventory_rows": len(rows), "media_rows": len(mrows), "video_rows": len(vrows),
           "statuses": {str(s): sum(1 for r in rows if str(r["http_status"]) == str(s)) for s in {r["http_status"] for r in rows}}},
          open(os.path.join(RAW, "report_counts.json"), "w"), indent=1)
print(open(os.path.join(RAW, "report_counts.json")).read())
