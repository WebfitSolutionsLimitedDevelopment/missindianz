# Legacy archive — missindianz.co.nz

Snapshot of the live WordPress site (WordPress 6.9.7, Astra theme, Elementor 4.0.1 + Elementor Pro, Unlimited Elements, Yoast SEO),
taken 2026-12-02 before the redesign. Read-only crawl of public URLs only: no wp-admin login, nothing changed on the live site.

## Counts

| What | Count |
|---|---|
| WordPress pages (REST) | 9 |
| WordPress posts (REST) | 16 |
| Categories (REST) | 9 (tags: 0) |
| Media library items (REST) | 383 |
| URLs in inventory | 58 (attachment 10, category 9, other 14, page 9, post 16) |
| HTTP status of inventory URLs | 200: 43, 404: 12, not fetched: 3 |
| Markdown pages written (`pages/`) | 33 |
| Unique images in manifest | 392 |
| Images downloaded (full size) | 388 — 335 MB |
| Images not downloaded | 4 |
| Unique videos | 13 Vimeo/YouTube videos (60 rows in `video-embeds.csv` incl. channel/playlist links and 4 self-hosted media-library videos) |
| Outdated-content flags (`OUTDATED.md`) | 43 |

## Where things are

| Path | Contents |
|---|---|
| `url-inventory.csv` | Every known URL with title, type, HTTP status, last modified, **suggested new path** for redirects, notes |
| `pages/<slug>.md` | One file per page/post/archive: front matter (url, title, seo_title, meta_description, og_image, canonical, date, modified, type, wp_id, `legacy_flags`) + body as markdown. Elementor wrappers, header, footer, nav and popup removed; forms replaced by `[LEGACY FORM: fields]`, iframes by `[embed: url]` |
| `media-manifest.csv` | Every image: canonical full-size URL, download URL, local path, bytes, width/height, alt text, pages that use it, where it was found (img/srcset/CSS background/og:image/REST), REST media id, resized variants seen |
| `video-embeds.csv` | Every Vimeo/YouTube iframe, Elementor video widget and link: provider, id, url, page, title (from oEmbed) |
| `OUTDATED.md` | Dates, fees, ticket links, deadlines and form details marked **LEGACY - DO NOT CARRY OVER** |
| `media/<year>/<month>/` | Full-size images, same paths as WordPress `wp-content/uploads/` |
| `scripts/` | The Python scripts that produced this archive (crawl → extract → media → report → outdated → readme) |
| `raw/sitemaps/` | robots.txt, Yoast sitemap index and child sitemaps |
| `raw/json/` | REST API responses (`<type>_pageN.json`) and merged `<type>_all.json` for pages, posts, media, categories, tags |
| `raw/html/` | Rendered HTML of every crawled URL (404 pages included, for evidence) |
| `raw/css/` | Elementor per-post CSS (source of section background images) |
| `raw/crawl_index.json`, `raw/extract.json`, `raw/media_sizes.json` | Machine-readable crawl log and extraction data |

## Images

Total full-size image weight is 335 MB, committed under `media/<year>/<month>/` (WordPress uploads path preserved).

For each image the un-resized original was downloaded (the `-WxH` suffix stripped; WordPress `-scaled` files are the largest served copy).

Not downloaded (404 on the server, referenced in REST media or page HTML but the file is gone):
- `https://missindianz.co.nz/wp-content/uploads/2024/08/Zoya.jpg` — 404
- `https://missindianz.co.nz/wp-content/uploads/2024/09/Sarah.jpeg` — 404
- `https://missindianz.co.nz/wp-content/uploads/2024/09/Sindhu-Kalamraju.jpg` — 404
- `https://missindianz.co.nz/wp-content/uploads/2025/08/Miss-IndiaNZ-2025-Contestants-scaled.png` — 404

### Videos and PDFs in the media library

These live only on the old server, so they were downloaded too, but **not committed** (317 MB; the 260 MB intro video is over GitHub's 100 MB file limit). They are kept outside the repo on the Mac that ran the archive, at `~/GitHub/missindianz-legacy-media/<year>/<month>/` (that folder also holds a second copy of every image). Upload them to Vimeo / Supabase Storage when building the new site.

| File | Type | Size | Status |
|---|---|---|---|
| `2025/08/Miss-IndiaNZ-2025-poster.pdf` | application/pdf | 18.9 MB | 200 |
| `2025/07/Miss-IndiaNZ-2025.mp4` | video/mp4 | 3.9 MB | 200 |
| `2025/07/Miss-IndiaNZ-2025-Sponsorship-Proposal.pdf` | application/pdf | 6.8 MB | 200 |
| `2024/05/MINZ-2024-Sqare-promo.mp4` | video/mp4 | 13.9 MB | 200 |
| `2024/05/MINZ-2024-Insta-Promo-1.mp4` | video/mp4 | 13.5 MB | 200 |
| `2023/09/MINZ-2023-Intro.mp4` | video/mp4 | 260.2 MB | 200 |

## Crawl notes

- **REST API open:** yes — `/wp-json/wp/v2/` pages, posts, media, categories, tags all returned 200 (100 per page).
- **Sitemaps open:** yes — Yoast `sitemap_index.xml` with post, page, category and author sitemaps (32 URLs). robots.txt allows everything.
- **`www.missindianz.co.nz` is not serving WordPress.** DNS for `www` is a CNAME to `custom-domains.chatgpt.site` behind Cloudflare, which
  answers every request with a JavaScript challenge (HTTP 403). The WordPress site itself is served on the bare domain
  `missindianz.co.nz` (A record 204.11.59.34, nameservers ns1/ns2.360degreeinfo.co), which is also the site's configured URL
  and canonical, so the whole crawl used `https://missindianz.co.nz`. Check the `www` DNS record before the domain cut-over.
- **Broken links:** 12 old 2023 contestant profile URLs linked from `/previous-events/` return 404; another 10 contestant slugs
  301-redirect straight to the contestant's photo (attachment pages). All are mapped to the Hall of Fame in `url-inventory.csv`.
- 3 categories have no posts and were not crawled (contestant, Miss IndiaNZ 2022 contestant / contest profiles).
- Pages on this site for **Miss India South Pacific Fiji/Australia 2026** belong to the separate Miss India South Pacific site; they are archived here but flagged.
- Every page carries a site-wide Elementor popup and footer form; these were stripped from the page markdown.
- No Google Analytics / GTM tag was found in the page HTML.
- Polite crawl: one request at a time with a delay, normal browser User-Agent.

## Redirects

`suggested_new_path` in `url-inventory.csv` is the proposed 301 target for each old URL. `drop -> /` means junk
(author/category archives, uncategorised) that should redirect to the homepage.
