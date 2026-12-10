# -*- coding: utf-8 -*-
"""Build competitor.json (amz-competitor-deconstruction v3.1) from evidence/ledger.jsonl.

Observed values come straight from ledger payloads (record_id kept per block).
Derived values carry a method note. Missing data stays null and is listed in `gaps`.
"""
import collections
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
OUT = ROOT / "competitor.json"
NARR = HERE / "competitor_narrative.json"

TARGET = "B0HF43SC3H"
COMPS = ["B0FF9TC3D2", "B0FMY17ZG5", "B0G572NXY9", "B0GY46JDW1", "B0FG2QLKVD",
         "B0GH5P1F64", "B0D1C6J36J", "B09687GWCL", "B0D1C6DC81", "B07MTVD1ZG"]
ALL = [TARGET] + COMPS

recs = [json.loads(l) for l in (HERE / "ledger.jsonl").open(encoding="utf-8")]
gaps = []


def data_of(r):
    p = r.get("payload")
    return p.get("Data") if isinstance(p, dict) else None


def pairs(t):
    if isinstance(t, str):
        try:
            t = json.loads(t)
        except ValueError:
            return []
    if not isinstance(t, list):
        return []
    return [(t[i], t[i + 1]) for i in range(0, len(t) - 1, 2)]


def last_val(t):
    p = pairs(t)
    return p[-1][1] if p else None


def kv_list(s):
    try:
        arr = json.loads(s) if isinstance(s, str) else (s or [])
    except ValueError:
        return {}
    return {arr[i]: arr[i + 1] for i in range(0, len(arr) - 1, 2)}


def cents(v):
    return None if v is None or v < 0 else round(v / 100, 2)


# ---------------------------------------------------------------- products + CustomersSay
prod, prod_rid, cs, cs_rid = {}, {}, {}, {}
for r in recs:
    if r["stage"] != "G9":
        continue
    if r["tool"] == "ProductRequest":
        d = data_of(r)
        for x in (d if isinstance(d, list) else [d]):
            if x and x.get("Asin") in ALL:
                prod[x["Asin"]], prod_rid[x["Asin"]] = x, r["record_id"]
    elif r["tool"] == "ProductCustomersSay":
        cs[r["params"]["asin"]] = data_of(r) or {}
        cs_rid[r["params"]["asin"]] = r["record_id"]


def cs_score(asin):
    det = (cs.get(asin) or {}).get("Details") or []
    m = sum(d.get("Mention") or 0 for d in det)
    p = sum(d.get("Positive") or 0 for d in det)
    return (round(p / m * 100, 1) if m else None), m


matrix = []
for a in ALL:
    x = prod.get(a)
    if not x:
        gaps.append({"asin": a, "item": "ProductRequest", "status": "MISSING"})
        continue
    prop, info = kv_list(x.get("Property")), kv_list(x.get("ProductInfo"))
    price, fba = cents(x.get("Price")), cents(x.get("FbaFee"))
    if fba is None:
        gaps.append({"asin": a, "item": "FBA fee", "status": "MISSING (FbaFee=-1)", "record": prod_rid[a]})
    score, mention = cs_score(a)
    bsr = (x.get("BsrCategory") or [[None, None, None]])[0]
    photo = x.get("Photo")
    matrix.append({
        "asin": a, "role": "target" if a == TARGET else "competitor", "parentAsin": x.get("ParentAsin"),
        "title": x.get("Title"), "brand": x.get("Brand"),
        "photo": photo[0] if isinstance(photo, list) and photo else photo,
        "price": price, "rating": x.get("Ratings"), "reviews": x.get("RatingsCount"),
        "monthlyUnits": last_val(x.get("ListingSalesVolumeOfMonthTrend")),
        "monthlyRevenue": cents(last_val(x.get("ListingSalesOfMonthTrend"))),
        "sellerOrigin": x.get("BuyboxSellerAddress"), "seller": x.get("BuyboxSeller"),
        "material": prop.get("Material") or info.get("Material Type") or info.get("Material"),
        "capacity": info.get("Capacity") or prop.get("Maximum Weight Recommendation"),
        "itemCount": info.get("Number of Items") or info.get("Number of Packs"),
        "weightG": x.get("Weight") if (x.get("Weight") or 0) > 0 else None,
        "fbaFee": fba, "fbaPctOfPrice": round(fba / price * 100, 1) if fba and price else None,
        "profitRate": x.get("ProfitRate"), "onlineDays": x.get("OnlineDays"), "onlineDate": x.get("OnlineDate"),
        "featureScore": score, "featureMentions": mention,
        "badge": x.get("ProductBadge") or [], "variations": x.get("VariationASINCount"),
        "bsrRank": int(bsr[2]) if bsr[2] not in (None, "") else None, "bsrNode": bsr[0],
        "aplus": x.get("APlus"), "video": x.get("HasVideo"), "brandStore": x.get("HasBrandStore"),
        "source": {"product": prod_rid.get(a), "customersSay": cs_rid.get(a)},
    })
M = {m["asin"]: m for m in matrix}

# ---------------------------------------------------------------- ASIN pool (KeywordSearchResults)
pool, pool_kw, pool_rids = {}, [], []
for r in recs:
    if r["tool"] != "KeywordSearchResults":
        continue
    kw, d = r["params"].get("Keyword"), data_of(r)
    if not d:
        pool_kw.append({"keyword": kw, "status": "NO DATA", "record": r["record_id"], "count": 0})
        gaps.append({"asin": None, "item": "KeywordSearchResults '%s'" % kw, "status": "NO DATA (Code 11)",
                     "record": r["record_id"]})
        continue
    prods = d.get("Products") or []
    pool_kw.append({"keyword": kw, "status": "OK", "record": r["record_id"], "count": len(prods),
                    "pageCount": d.get("PageCount")})
    pool_rids.append(r["record_id"])
    for i, p in enumerate(prods):
        e = pool.setdefault(p.get("Asin"), {
            "asin": p.get("Asin"), "brand": p.get("Brand"), "title": (p.get("Title") or "")[:110],
            "price": cents(p.get("Price")), "monthlyUnits": p.get("ListingSalesVolumeOfMonth"),
            "rating": p.get("Ratings"), "reviews": p.get("RatingsCount"), "onlineDays": p.get("OnlineDays"),
            "sellerOrigin": p.get("BuyboxSellerAddress"), "keywords": [], "bestPos": None})
        e["keywords"].append(kw)
        e["bestPos"] = i + 1 if e["bestPos"] is None else min(e["bestPos"], i + 1)

FORM = re.compile(r"suction|corner|adhesive|no drill|drill.?free|wall mount", re.I)
pool_list = []
for e in pool.values():
    e["keywords"] = sorted(set(e["keywords"]))
    e["hits"] = len(e["keywords"])
    why = []
    if not FORM.search(e["title"] or ""):
        why.append("form")
    if e["price"] is None or not 15 <= e["price"] <= 50:
        why.append("price")
    if (e["monthlyUnits"] or 0) < 300:
        why.append("units<300")
    if e["hits"] < 2:
        why.append("1 keyword")
    e["excluded"], e["inSet"] = why, e["asin"] in ALL
    pool_list.append(e)
pool_list.sort(key=lambda e: (-e["hits"], -(e["monthlyUnits"] or 0)))
passed = [e for e in pool_list if not e["excluded"]]

# ---------------------------------------------------------------- reviews -> theme maps
NEG = {
    "suction_fail": r"fall|fell|drop|n.?t stick|not stick|slid|slip|lose suction|lost suction|came off|come off|stay up|stay on|won.?t hold|didn.?t hold",
    "weak_bend": r"bend|bent|flimsy|weak|broke|broken|crack|snap|cheap",
    "rust": r"\brust|corro",
    "size_fit": r"too small|tiny|narrow|shallow|doesn.?t fit|won.?t fit|didn.?t fit|not fit|bigger bottle|large bottle",
    "install": r"install|hard to (put|mount|attach|assemble|tighten|get)|difficult to|confus|unclear|no instructions",
    "water_mold": r"drain|mold|mould|mildew|soap scum|standing water",
    "defect": r"missing|damaged|scratch|defect|dent|wrong item|wrong color",
    "wall_damage": r"residue|paint|peel|damaged? (my |the )?wall|ruin",
}
POS = {
    "sturdy": r"sturdy|strong|solid|holds|heavy duty|secure|stays",
    "easy_install": r"easy to install|easy install|easy to put|easy to set|installed|simple",
    "space": r"space|room|storage|capacity|plenty|organiz",
    "looks": r"look|nice|beautiful|modern|sleek|pretty|stylish|cute",
    "no_drill": r"no drill|without drill|no hole|drill|renter|rental|apartment",
    "rustproof": r"rust|durable|last",
    "value": r"price|value|worth|money|deal",
    "drain_dry": r"drain|dry",
}
reviews = {}
for r in recs:
    if r["tool"] != "ProductReviewsQuery":
        continue
    a, star = r["params"]["asin"], r["params"]["star"]
    side = "neg" if star == "10" else "pos"
    d = data_of(r)
    ent = reviews.setdefault(a, {"neg": None, "pos": None, "negRecord": None, "posRecord": None})
    ent[side + "Record"] = r["record_id"]
    ent[side] = d if isinstance(d, list) else None
    if not isinstance(d, list):
        gaps.append({"asin": a, "item": "ProductReviewsQuery star=%s" % star,
                     "status": "NO DATA (Code 11)", "record": r["record_id"]})


def theme_map(side, regs):
    out = []
    used = set()  # do not reuse one review as the sample for several themes
    for theme, pat in regs.items():
        rx = re.compile(pat, re.I)
        row = {"theme": theme, "cells": {}, "samples": []}
        for a in ALL:
            lst = (reviews.get(a) or {}).get(side)
            if lst is None:
                row["cells"][a] = None
                continue
            hit = [v for v in lst if rx.search("%s %s" % (v.get("Title") or "", v.get("Content") or ""))]
            row["cells"][a] = {"n": len(hit), "of": len(lst),
                               "pct": round(len(hit) / len(lst) * 100, 1) if lst else None}
            for v in sorted(hit, key=lambda v: -(v.get("Helpful") or 0)):
                if len(row["samples"]) < 3 and v.get("ReviewId") not in used:
                    used.add(v.get("ReviewId"))
                    txt = re.sub(r"\s+", " ", v.get("Content") or "")
                    row["samples"].append({
                        "queriedAsin": a, "reviewAsin": v.get("Asin"), "reviewId": v.get("ReviewId"),
                        "star": v.get("Star"), "date": v.get("ReviewsDate"),
                        "text": txt if len(txt) <= 220 else txt[:220].rsplit(" ", 1)[0] + " ..."})
                    break
        vals = [c["pct"] for c in row["cells"].values() if c and c["pct"] is not None]
        row["avgPct"] = round(sum(vals) / len(vals), 1) if vals else None
        row["asinsCovered"] = len(vals)
        out.append(row)
    out.sort(key=lambda r: -(r["avgPct"] or 0))
    return out


review_meta = {a: {"negN": len(v["neg"]) if v["neg"] is not None else None,
                   "posN": len(v["pos"]) if v["pos"] is not None else None,
                   "negRecord": v["negRecord"], "posRecord": v["posRecord"]} for a, v in reviews.items()}
neg_map, pos_map = theme_map("neg", NEG), theme_map("pos", POS)

# ---------------------------------------------------------------- CustomersSay feature cross
feat = collections.defaultdict(dict)
for a in ALL:
    for d in (cs.get(a) or {}).get("Details") or []:
        k = (d.get("Keyword") or "").strip().lower()
        if k and d.get("Mention"):
            feat[k][a] = {"m": d.get("Mention"), "p": d.get("Positive"), "n": d.get("Negative"),
                          "pct": round((d.get("Positive") or 0) / d["Mention"] * 100)}
feature_cross = []
for k, cells in feat.items():
    tm = sum(c["m"] for c in cells.values())
    tp = sum(c["p"] or 0 for c in cells.values())
    feature_cross.append({"feature": k, "asins": len(cells), "mentions": tm,
                          "posPct": round(tp / tm * 100, 1) if tm else None, "cells": cells})
feature_cross.sort(key=lambda f: (-f["asins"], -f["mentions"]))
customer_say = {a: (cs.get(a) or {}).get("CustomerSay") for a in ALL}

# ---------------------------------------------------------------- traffic keywords
REL = re.compile(r"shower|caddy|caddie|bath|corner|suction|shel(f|ves)|organi[sz]er|soap|shampoo|rack|basket|toiletr|ducha|bano", re.I)
seen, kwrows, kwinfo, kw_rids = set(), collections.defaultdict(dict), {}, collections.defaultdict(list)
for r in recs:
    if r["tool"] != "ASINRequestKeyword":
        continue
    key = (r["params"]["asin"], r["params"]["pageIndex"])
    if key in seen:  # duplicate page capture
        continue
    seen.add(key)
    a = r["params"]["asin"]
    kw_rids[a].append(r["record_id"])
    for row in data_of(r) or []:
        k = row.get("Keyword")
        k = json.loads(k) if isinstance(k, str) else k
        w = (k.get("Keyword") or "").strip().lower()
        if w:
            kwrows[w][a] = row
            kwinfo[w] = k


def tier(sv):
    if sv is None:
        return "unknown"
    return "head" if sv >= 50000 else ("mid" if sv >= 10000 else "long")


def yoy(tr):
    if len(tr) >= 13 and tr[-13][1]:
        return round((tr[-1][1] - tr[-13][1]) / tr[-13][1] * 100, 1)
    return None


def peak_month(tr):
    m = collections.defaultdict(list)
    for d, v in tr:
        m[int(str(d)[4:6])].append(v)
    return max(m, key=lambda x: sum(m[x]) / len(m[x])) if m else None


keywords = []
for w, by in kwrows.items():
    k = kwinfo[w]
    trend = pairs(k.get("SearchVolumeTrend"))[-24:]
    tg = by.get(TARGET)
    keywords.append({
        "keyword": w, "cn": k.get("KeywordCNName"), "category": k.get("KeywordCategory"),
        "relevant": bool(REL.search(w)), "searchVolume": k.get("SearchVolume"), "tier": tier(k.get("SearchVolume")),
        "cpc": cents(k.get("Cpc")), "cpcRange": [cents(v) for v in (k.get("CpcRange") or [])],
        "productCount": k.get("ProductCount"), "searchCvr": k.get("SearchConversionRate"),
        "clickShareTop3": k.get("ViewMonopoly"), "convShareTop3": k.get("BuyMonopoly"),
        "top3Brand": k.get("Top3Brand"), "coverage": len(by), "asins": sorted(by.keys()),
        "targetPos": tg.get("SearchPosition") if tg else None,
        "targetShowShare": tg.get("ShowShare") if tg else None,
        "trend24": trend, "yoyPct": yoy(trend), "peakMonth": peak_month(trend),
    })
keywords.sort(key=lambda k: -(k["searchVolume"] or 0))
rel = [k for k in keywords if k["relevant"]]
core = [k for k in rel if k["coverage"] >= 3]
gap_words = [k for k in rel if TARGET not in k["asins"] and k["coverage"] >= 5 and (k["searchVolume"] or 0) >= 3000]
TREND_WORDS = ["shower caddy", "shower shelves", "shower organizer", "corner shower caddy",
               "shower caddy corner", "suction shower caddy", "shower caddy suction", "shower caddy adhesive",
               "corner shower shelf"]

# ---------------------------------------------------------------- traffic attribution (inferred)
attribution = []
for a in ALL:
    rows = [(w, by[a]) for w, by in kwrows.items() if a in by]
    num = den = 0.0
    organic_only = ad_any = 0
    types, top = collections.Counter(), []
    for w, row in rows:
        wgt = (kwinfo[w].get("SearchVolume") or 0) * (row.get("ShowShare") or 0)
        ratio = row.get("OrganicTrafficRatio")
        if ratio is not None and ratio >= 0:
            num += wgt * ratio
            den += wgt
        pt = row.get("PositionType") or []
        if any("广告" in p for p in pt):
            ad_any += 1
        elif "自然流量" in pt:
            organic_only += 1
        for t in row.get("KeywordType") or []:
            types[t] += 1
        top.append((wgt, w, row.get("ShowShare"), ratio, "/".join(pt)))
    top.sort(reverse=True)
    org = round(num / den, 1) if den else None
    cls = None if org is None else ("organic" if org >= 65 else ("ad" if org <= 35 else "mixed"))
    attribution.append({
        "asin": a, "keywords": len(rows), "organicWeightedPct": org, "class": cls,
        "organicOnlyWords": organic_only, "adWords": ad_any,
        "adWordPct": round(ad_any / len(rows) * 100, 1) if rows else None,
        "keywordTypes": dict(types.most_common(6)),
        "topWords": [{"keyword": w, "showShare": s, "organicRatio": rt, "positionType": p} for _, w, s, rt, p in top[:5]],
        "records": kw_rids[a],
    })
ATTR = {x["asin"]: x for x in attribution}

# ---------------------------------------------------------------- weighted scorecard (model)
DIMS = [
    ("demand", "月销规模", 0.20, True, lambda a: M[a]["monthlyUnits"]),
    ("rating", "星级", 0.15, True, lambda a: M[a]["rating"]),
    ("reviewMoat", "评论数", 0.15, True, lambda a: M[a]["reviews"]),
    ("voc", "口碑正向率", 0.15, True, lambda a: M[a]["featureScore"]),
    # ProfitRate without an FBA fee is not comparable, so it is excluded rather than trusted.
    ("margin", "平台费后毛利率", 0.15, True, lambda a: M[a]["profitRate"] if M[a]["fbaFee"] is not None else None),
    ("price", "低价竞争力", 0.10, False, lambda a: M[a]["price"]),
    ("organic", "自然流量占比", 0.10, True, lambda a: ATTR[a]["organicWeightedPct"]),
]
score_rows = [{"asin": m["asin"], "brand": m["brand"], "dims": {}, "total": 0.0, "w": 0.0} for m in matrix]
for key, _, w, hib, g in DIMS:
    vals = [g(r["asin"]) for r in score_rows if g(r["asin"]) is not None]
    lo, hi = (min(vals), max(vals)) if vals else (0, 0)
    for r in score_rows:
        v = g(r["asin"])
        if v is None:
            r["dims"][key] = None
            continue
        s = 50.0 if hi == lo else (v - lo) / (hi - lo) * 100
        s = s if hib else 100 - s
        r["dims"][key] = round(s, 1)
        r["total"] += s * w
        r["w"] += w
for r in score_rows:
    r["total"] = round(r["total"] / r["w"], 1) if r["w"] else None
    del r["w"]
score_rows.sort(key=lambda r: -(r["total"] or 0))

# ---------------------------------------------------------------- assemble
comp_units = [M[a]["monthlyUnits"] for a in COMPS if a in M and M[a]["monthlyUnits"]]
out = {
    "metadata": {"skill": "amz-competitor-deconstruction v3.1", "asOf": "2026-12-09", "marketplace": "Amazon US",
                 "target": TARGET, "competitors": COMPS, "provider": "Sorftime CLI (domain 1)"},
    "summary": {
        "poolAsins": len(pool_list), "poolKeywordsOk": sum(1 for k in pool_kw if k["status"] == "OK"),
        "poolKeywordsTried": len(pool_kw), "poolPassed": len(passed),
        "setInPool": sum(1 for e in pool_list if e["inSet"]),
        "uniqueKeywords": len(keywords), "relevantKeywords": len(rel), "coreKeywords": len(core),
        "tierCount": dict(collections.Counter(k["tier"] for k in rel)), "gapWords": len(gap_words),
        "compUnitsTotal": sum(comp_units),
        "compAvgPrice": round(sum(M[a]["price"] for a in COMPS if a in M) / len(COMPS), 2),
    },
    "pool": {"keywords": pool_kw, "records": pool_rids, "top": pool_list[:60],
             "passed": [e["asin"] for e in passed]},
    "matrix": matrix,
    "reviews": {"meta": review_meta, "negative": neg_map, "positive": pos_map},
    "customerSay": customer_say,
    "featureCross": feature_cross,
    "keywords": {"core": core[:40], "gap": gap_words[:25],
                 "trend": [k for w in TREND_WORDS for k in rel if k["keyword"] == w]},
    "attribution": attribution,
    "scorecard": {"dims": [{"key": k, "label": l, "weight": w} for k, l, w, _, _ in DIMS], "rows": score_rows},
    "narrative": json.loads(NARR.read_text(encoding="utf-8")) if NARR.exists() else {},
    "gaps": gaps,
}
OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print("wrote", OUT.name, OUT.stat().st_size)
