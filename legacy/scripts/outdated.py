import json, os, sys
ROOT = sys.argv[1]
ex = json.load(open(os.path.join(ROOT, "raw", "extract.json")))
out = ["# LEGACY - DO NOT CARRY OVER",
       "",
       "Every place on the old site with time-bound information: dates, years used as \"this year\", entry fees and prices,",
       "ticket links, application deadlines and old form details. **None of this should be copied into the new site** —",
       "Rhythm House will supply current 2027 dates, fees and application details.",
       "",
       "Detection was automated (pattern match on each page's text) and then grouped by page, so expect a few false",
       "positives. Contestant names, winners, results and past event write-ups are **historical content to keep** for the",
       "Hall of Fame and are deliberately *not* flagged on archive pages (/previous-events/, judge and team profiles,",
       "2025 contestant and award posts).",
       "",
       "Each page's `legacy_flags` front matter in `pages/<slug>.md` carries the same list.",
       ""]
total = 0
for r in sorted(ex["pages"], key=lambda r: (-len(r.get("flags", [])), r["url"])):
    fl = r.get("flags") or []
    if not fl: continue
    total += len(fl)
    out.append(f"## {r['title']}  ")
    out.append(f"`{r['url']}` → [{r['md_file']}]({r['md_file']}) · last modified {r.get('modified','')[:10] or 'unknown'}")
    out.append("")
    for lab, txt in fl:
        out.append(f"- **LEGACY - DO NOT CARRY OVER** · _{lab}_ — {txt.replace('|', '/')}")
    if r.get("forms"):
        out.append("")
        out.append("  Old form fields (for reference when rebuilding the application form; do not reuse wording about fees/dates):")
        for f in r["forms"]:
            for fld in f:
                out.append(f"  - {fld}")
    out.append("")
out.insert(13, f"**{total} flagged items across {sum(1 for r in ex['pages'] if r.get('flags'))} pages.**\n")
open(os.path.join(ROOT, "OUTDATED.md"), "w").write("\n".join(out) + "\n")
print(total)
