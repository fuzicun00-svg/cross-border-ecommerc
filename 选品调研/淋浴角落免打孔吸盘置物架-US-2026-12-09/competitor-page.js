/* Renders 竞品分析.html from ./competitor.json. Missing values render as "缺失", never estimated. */
(function () {
  "use strict";
  var NEG = { suction_fail: "吸附失效/掉落", weak_bend: "承重弱/变形断裂", rust: "生锈/腐蚀", size_fit: "尺寸/空间不符",
    install: "安装困难/说明差", water_mold: "积水/发霉", defect: "缺件/破损/瑕疵", wall_damage: "残胶/伤墙" };
  var POS = { sturdy: "牢固承重", easy_install: "安装简单", space: "空间/收纳", looks: "外观好看",
    no_drill: "免打孔/租房友好", rustproof: "防锈耐用", value: "性价比", drain_dry: "沥水速干" };
  var TIER = { head: "大词", mid: "中词", long: "长尾词", unknown: "未知" };
  var CLS = { organic: "自然驱动", ad: "广告驱动", mixed: "混合" };
  var EXCL = { form: "形态不符", price: "价格带外", "units<300": "月销<300", "1 keyword": "仅 1 词出现" };
  var NA = '<span class="na">缺失</span>';

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function has(v) { return v !== null && v !== undefined && v !== ""; }
  function num(v, d) { return has(v) ? Number(v).toLocaleString("en-US", { maximumFractionDigits: d == null ? 0 : d, minimumFractionDigits: d || 0 }) : NA; }
  function usd(v) { return has(v) ? "$" + Number(v).toFixed(2) : NA; }
  function pct(v, d) { return has(v) ? Number(v).toFixed(d == null ? 1 : d) + "%" : NA; }
  function asinTag(a) { return '<span class="asin">' + esc(a) + "</span>"; }
  function table(id, head, rows, numCols) {
    numCols = numCols || [];
    var h = "<thead><tr>" + head.map(function (t, i) { return '<th class="' + (numCols.indexOf(i) >= 0 ? "num" : "") + '">' + t + "</th>"; }).join("") + "</tr></thead>";
    var b = "<tbody>" + rows.map(function (r) {
      var cls = r.cls ? ' class="' + r.cls + '"' : "";
      return "<tr" + cls + ">" + r.cells.map(function (c, i) {
        var k = numCols.indexOf(i) >= 0 ? "num" : (r.wrap && r.wrap.indexOf(i) >= 0 ? "wrap" : "");
        return '<td class="' + k + '">' + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody>";
    $(id).innerHTML = h + b;
  }
  function heatCell(c, color) {
    if (!c) return '<td class="heat">' + NA + "</td>";
    var a = Math.min(1, c.pct / 80) * 0.75 + 0.04;
    var ink = c.pct >= 45 ? "#fff" : "#1a302e";
    return '<td class="heat" style="background:rgba(' + color + "," + a.toFixed(2) + ");color:" + ink + '" title="' + c.n + " / " + c.of + ' 条">' + c.pct.toFixed(0) + "%</td>";
  }
  function bar(v, max, color) {
    if (!has(v)) return NA;
    return '<div style="display:flex;gap:8px;align-items:center"><div class="bar"><i style="width:' + Math.max(0, Math.min(100, v / max * 100)) + "%;background:" + (color || "#135c56") + '"></i></div><span>' + Number(v).toFixed(1) + "</span></div>";
  }

  function render(d) {
    var M = {}; d.matrix.forEach(function (m) { M[m.asin] = m; });
    var order = d.matrix.map(function (m) { return m.asin; });
    var T = M[d.metadata.target], S = d.summary;
    function brand(a) { return M[a] ? esc(M[a].brand) : ""; }
    var negTop = d.reviews.negative[0];

    $("hero-target").innerHTML = asinTag(T.asin) + " " + esc(T.brand) + " · " + usd(T.price) + " · " + num(T.monthlyUnits) + " 件/月";
    $("hero-facts").innerHTML = [
      ["竞品集合", "10 个竞品 ASIN · 合计 " + num(S.compUnitsTotal) + " 件/月"],
      ["ASIN 池", num(S.poolAsins) + " 个 ASIN · " + S.poolKeywordsOk + " / " + S.poolKeywordsTried + " 个词有数据"],
      ["第一痛点", NEG[negTop.theme] + " · 平均 " + pct(negTop.avgPct) + " 差评"],
      ["对标流量", CLS[(d.attribution.filter(function (x) { return x.asin === T.asin; })[0] || {}).class] || "缺失"]
    ].map(function (f) { return '<div class="hero-fact"><span>' + f[0] + "</span><strong>" + f[1] + "</strong></div>"; }).join("");

    // 1-2 pool
    $("pool-metrics").innerHTML = [
      [num(S.poolAsins), "去重后 ASIN"], [num(S.poolPassed), "通过 4 项过滤"],
      [S.setInPool + " / 11", "本次拆解 ASIN 在池内命中"], [usd(S.compAvgPrice), "10 竞品平均售价"]
    ].map(function (m) { return '<div class="metric"><b>' + m[0] + "</b><span>" + m[1] + "</span></div>"; }).join("");
    table("pool-kw", ["关键词", "返回数", "状态"], d.pool.keywords.map(function (k) {
      return { cells: [esc(k.keyword), num(k.count), k.status === "OK" ? '<span class="tag good">OK</span>' : '<span class="tag missing">无数据</span>'] };
    }), [1]);
    table("pool-top", ["ASIN", "品牌", "价格", "月销", "词数", "最佳位", "结论"], d.pool.top.slice(0, 15).map(function (e) {
      var concl = e.inSet ? '<span class="tag good">已拆解</span>' : (e.excluded.length ? '<span class="tag warn">' + e.excluded.map(function (x) { return EXCL[x] || x; }).join(" / ") + "</span>" : '<span class="tag info">可补充</span>');
      return { cells: [asinTag(e.asin), esc(e.brand), usd(e.price), num(e.monthlyUnits), e.hits, num(e.bestPos), concl] };
    }), [2, 3, 4, 5]);
    $("pool-src").textContent = "来源：Sorftime KeywordSearchResults（PositionType 0，PageSize 200），记录 " + d.pool.keywords.map(function (k) { return k.record; }).join(", ") +
      "。本次拆解的 10 个竞品来自选品阶段节点 ProductSearch，其中 B0FMY17ZG5、B0G572NXY9、B0GY46JDW1、B0D1C6J36J 未出现在这 10 个词的前 200 结果中。";

    // 3 matrix
    table("matrix", ["ASIN", "标题", "品牌", "价格", "星级", "评论数", "月销(估)", "月销售额(估)", "卖家地", "材质", "承重", "重量 g", "FBA", "毛利率(估)", "上架天数", "特征分", "BSR"],
      d.matrix.map(function (m) {
        return { cls: m.role === "target" ? "target" : "", cells: [asinTag(m.asin), '<span class="title-cell" title="' + esc(m.title) + '">' + esc(m.title) + "</span>", esc(m.brand), usd(m.price), num(m.rating, 1), num(m.reviews), num(m.monthlyUnits),
          has(m.monthlyRevenue) ? "$" + num(m.monthlyRevenue) : NA, esc(m.sellerOrigin || "") || NA, esc(m.material || "") || NA, esc(m.capacity || "") || NA, num(m.weightG), usd(m.fbaFee),
          has(m.fbaFee) ? pct(m.profitRate, 2) : pct(m.profitRate, 2) + ' <span class="na" title="FBA fee missing; not used in scorecard">*</span>', num(m.onlineDays), has(m.featureScore) ? m.featureScore.toFixed(1) + ' <span class="muted">(' + m.featureMentions + ")</span>" : NA, has(m.bsrRank) ? "#" + m.bsrRank : NA] };
      }), [3, 4, 5, 6, 7, 11, 12, 13, 14, 15]);
    $("matrix-src").textContent = "来源：Sorftime ProductRequest " + Array.from(new Set(d.matrix.map(function (m) { return m.source.product; }))).join(", ") + "；CustomersSay 每个 ASIN 一条记录（见 competitor.json → matrix[].source）。B0GY46JDW1 的 FBA 费数据商返回 -1，记为缺失；其 84.99% 毛利率标 *（可能未扣 FBA），评分卡中不采用。";

    // 5 triangle
    drawTriangle(d.matrix);
    table("triangle-table", ["ASIN", "价格", "重量 g", "FBA", "FBA/售价"], d.matrix.map(function (m, i) {
      return { cls: m.role === "target" ? "target" : "", cells: ['<span class="pin' + (m.role === "target" ? " t" : "") + '">' + (i + 1) + "</span>" + asinTag(m.asin), usd(m.price), num(m.weightG), usd(m.fbaFee), pct(m.fbaPctOfPrice)] };
    }), [1, 2, 3, 4]);

    // 4 reviews
    function mapTable(id, rows, labels, color) {
      var head = "<thead><tr><th>主题</th><th class=\"num\">平均</th>" + order.map(function (a) { return '<th class="heat"><span class="asin">' + a + "</span><br>" + brand(a) + "</th>"; }).join("") + "</tr></thead>";
      var body = "<tbody>" + rows.map(function (r) {
        return "<tr><td><b>" + labels[r.theme] + '</b></td><td class="num">' + pct(r.avgPct) + "</td>" + order.map(function (a) { return heatCell(r.cells[a], color); }).join("") + "</tr>";
      }).join("") + "</tbody>";
      var meta = "<tfoot><tr><td class=\"muted\">样本条数</td><td></td>" + order.map(function (a) {
        var x = d.reviews.meta[a] || {}; var n = id === "neg-map" ? x.negN : x.posN;
        return '<td class="heat muted">' + (has(n) ? n : NA) + "</td>"; }).join("") + "</tr></tfoot>";
      $(id).innerHTML = head + body + meta;
    }
    mapTable("neg-map", d.reviews.negative, NEG, "179,72,61");
    mapTable("pos-map", d.reviews.positive, POS, "8,125,89");
    $("neg-quotes").innerHTML = "<h3>差评原文样本（前 3 个痛点）</h3>" + d.reviews.negative.slice(0, 3).map(function (r) {
      return r.samples.slice(0, 2).map(function (s) {
        return '<p class="quote"><b>' + NEG[r.theme] + "</b> · " + asinTag(s.reviewAsin) + (s.reviewAsin !== s.queriedAsin ? ' <span class="muted">（变体，父链接 ' + esc(s.queriedAsin) + "）</span>" : "") +
          " · " + s.star + " 星 · " + esc(s.date) + " · " + esc(s.reviewId) + "<br>" + esc(s.text) + "</p>"; }).join("");
    }).join("");
    $("rev-src").textContent = "来源：Sorftime ProductReviewsQuery 第 1 页（star=10 为 1-3 星，star=11 为 4-5 星，每页最多 100 条）。B0HF43SC3H 与 B0GY46JDW1 两次查询均返回 No data，显示为缺失；平均值只基于有数据的 9 个 ASIN。";

    // 6 feature cross
    var feats = d.featureCross.filter(function (f) { return f.asins >= 2; });
    $("feature-cross").innerHTML = "<thead><tr><th>特征</th><th class=\"num\">ASIN 数</th><th class=\"num\">总提及</th><th class=\"num\">合计正向率</th>" +
      order.map(function (a) { return '<th class="heat"><span class="asin">' + a + "</span></th>"; }).join("") + "</tr></thead><tbody>" +
      feats.map(function (f) {
        return "<tr><td><b>" + esc(f.feature) + '</b></td><td class="num">' + f.asins + '</td><td class="num">' + num(f.mentions) + '</td><td class="num">' + pct(f.posPct) + "</td>" +
          order.map(function (a) {
            var c = f.cells[a]; if (!c) return '<td class="heat muted">-</td>';
            var col = c.pct >= 70 ? "8,125,89" : (c.pct >= 50 ? "167,97,16" : "179,72,61");
            return '<td class="heat" style="background:rgba(' + col + ',.14)">' + c.pct + '% <span class="muted">(' + c.m + ")</span></td>";
          }).join("") + "</tr>";
      }).join("") + "</tbody>";

    // 7 keywords
    var tc = S.tierCount;
    $("kw-metrics").innerHTML = [[num(S.uniqueKeywords), "去重流量词（相关 " + num(S.relevantKeywords) + "）"], [num(S.coreKeywords), "核心词（≥3 ASIN 共有）"],
      [num(tc.head || 0) + " / " + num(tc.mid || 0) + " / " + num(tc.long || 0), "大词 / 中词 / 长尾"], [num(S.gapWords), "对标缺口词"]]
      .map(function (m) { return '<div class="metric"><b>' + m[0] + "</b><span>" + m[1] + "</span></div>"; }).join("");
    $("sparks").innerHTML = d.keywords.trend.map(spark).join("") || '<p class="na">趋势数据缺失</p>';
    function kwRow(k, withTarget) {
      var c = [esc(k.keyword), esc(k.cn || ""), TIER[k.tier], num(k.searchVolume), usd(k.cpc), k.cpcRange.length ? usd(k.cpcRange[0]) + "-" + usd(k.cpcRange[1]) : NA,
        num(k.productCount), pct(k.searchCvr, 2), pct(k.clickShareTop3), k.coverage + " / 11", pct(k.yoyPct), has(k.peakMonth) ? k.peakMonth + " 月" : NA];
      if (withTarget) c.splice(10, 0, esc(k.targetPos || "") || '<span class="muted">未出现</span>');
      return { cells: c };
    }
    table("core-kw", ["关键词", "中文", "分级", "月搜索量", "CPC", "CPC 区间", "商品数", "搜索 CVR", "Top3 点击集中", "覆盖", "对标自然位", "同比(11月)", "峰值月"],
      d.keywords.core.slice(0, 25).map(function (k) { return kwRow(k, true); }), [3, 4, 6, 7, 8, 11]);
    table("gap-kw", ["关键词", "中文", "分级", "月搜索量", "CPC", "CPC 区间", "商品数", "搜索 CVR", "Top3 点击集中", "覆盖", "同比(11月)", "峰值月"],
      d.keywords.gap.slice(0, 15).map(function (k) { return kwRow(k, false); }), [3, 4, 6, 7, 8, 10]);

    // 8 attribution
    table("attr", ["ASIN", "品牌", "流量词", "加权自然占比", "归类", "含广告位词占比", "曝光最大的 3 个词"], d.attribution.map(function (x) {
      var tag = x.class === "organic" ? "good" : (x.class === "ad" ? "missing" : "warn");
      return { cls: x.asin === T.asin ? "target" : "", wrap: [6], cells: [asinTag(x.asin), brand(x.asin), num(x.keywords), bar(x.organicWeightedPct, 100),
        x.class ? '<span class="tag ' + tag + '">' + CLS[x.class] + "</span>" : NA, pct(x.adWordPct),
        x.topWords.slice(0, 3).map(function (w) { return esc(w.keyword) + ' <span class="muted">' + (has(w.showShare) ? w.showShare + "%" : "") + "</span>"; }).join("<br>")] };
    }), [2, 5]);

    // 9 scorecard + ROI
    var dims = d.scorecard.dims;
    table("score", ["#", "ASIN", "品牌"].concat(dims.map(function (x) { return x.label + " ×" + x.weight; })).concat(["加权总分"]),
      d.scorecard.rows.map(function (r, i) {
        return { cls: r.asin === T.asin ? "target" : "", cells: [i + 1, asinTag(r.asin), esc(r.brand)].concat(dims.map(function (x) { return has(r.dims[x.key]) ? r.dims[x.key].toFixed(0) : NA; })).concat([bar(r.total, 100)]) };
      }), dims.map(function (_, i) { return i + 3; }));
    var N = d.narrative || {};
    table("roi", ["ROI 排序", "差异化方向", "对应痛点", "数据依据（按 ASIN）", "影响", "成本"], (N.roi || []).map(function (r) {
      return { wrap: [1, 3], cells: ["<b>" + r.roi + "</b>", esc(r.option), NEG[r.pain] || esc(r.pain), esc(r.evidence), esc(r.impact), esc(r.cost)] };
    }));

    // 10 strategies
    $("strategies").innerHTML = (N.strategies || []).map(function (s) {
      return '<div class="strategy"><span class="rank">' + s.rank + "</span><div><strong>" + esc(s.name) + '</strong> <span class="muted">· ' + esc(s.fit) + "</span><p><strong>做法：</strong>" + esc(s.how) + "</p><p><strong>风险：</strong>" + esc(s.risk) + "</p></div></div>";
    }).join("");
    $("timeline").innerHTML = (N.timeline || []).map(function (t) { return "<li><b>" + esc(t.when) + "</b><span>" + esc(t.what) + "</span></li>"; }).join("");

    // 11 risks
    $("risks").innerHTML = (N.risks || []).map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("");
    table("gaps", ["ASIN", "项目", "状态", "记录号"], d.gaps.map(function (g) {
      return { cells: [g.asin ? asinTag(g.asin) : '<span class="muted">-</span>', esc(g.item), '<span class="tag missing">' + esc(g.status) + "</span>", '<span class="muted">' + esc(g.record || "") + "</span>"] };
    }));
  }

  function drawTriangle(rows) {
    var W = 640, H = 360, L = 56, R = 20, Tp = 16, B = 44;
    var pts = rows.filter(function (m) { return has(m.price) && has(m.weightG); });
    var x0 = 15, x1 = 35, y0 = 300, y1 = 1200;
    function X(v) { return L + (v - x0) / (x1 - x0) * (W - L - R); }
    function Y(v) { return H - B - (v - y0) / (y1 - y0) * (H - Tp - B); }
    var s = "";
    for (var gx = 15; gx <= 35; gx += 5) s += '<line x1="' + X(gx) + '" x2="' + X(gx) + '" y1="' + Tp + '" y2="' + (H - B) + '" stroke="#edf1f0"/><text x="' + X(gx) + '" y="' + (H - B + 16) + '" font-size="11" fill="#647774" text-anchor="middle">$' + gx + "</text>";
    for (var gy = 300; gy <= 1200; gy += 300) s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(gy) + '" y2="' + Y(gy) + '" stroke="#edf1f0"/><text x="' + (L - 8) + '" y="' + (Y(gy) + 4) + '" font-size="11" fill="#647774" text-anchor="end">' + gy + "g</text>";
    s += '<text x="' + ((W + L) / 2) + '" y="' + (H - 8) + '" font-size="11" fill="#647774" text-anchor="middle">售价</text>';
    var idx = {}; rows.forEach(function (m, i) { idx[m.asin] = i + 1; });
    pts.sort(function (a, b) { return (b.fbaPctOfPrice || 0) - (a.fbaPctOfPrice || 0); }).forEach(function (m) {
      var cx = X(m.price), cy = Y(m.weightG), r = has(m.fbaPctOfPrice) ? 4 + m.fbaPctOfPrice * 0.45 : 8;
      var col = m.role === "target" ? "#e39a2d" : "#135c56";
      s += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + (has(m.fbaFee) ? col : "#fff") + '" fill-opacity="' + (has(m.fbaFee) ? .55 : 1) + '" stroke="' + col + '" stroke-width="1.5"><title>' + m.asin + " " + m.brand + " $" + m.price + " " + m.weightG + "g FBA " + (has(m.fbaFee) ? "$" + m.fbaFee : "缺失") + "</title></circle>";
      s += '<text x="' + cx.toFixed(1) + '" y="' + (cy + 4).toFixed(1) + '" font-size="11" font-weight="700" fill="' + (has(m.fbaFee) ? "#fff" : col) + '" text-anchor="middle" pointer-events="none">' + idx[m.asin] + "</text>";
    });
    $("triangle").innerHTML = s;
  }

  function spark(k) {
    var t = k.trend24; if (!t || !t.length) return "";
    var W = 300, H = 70, vals = t.map(function (p) { return p[1]; });
    var mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
    var pts = t.map(function (p, i) { return (i / (t.length - 1) * W).toFixed(1) + "," + (H - 4 - (p[1] - mn) / ((mx - mn) || 1) * (H - 10)).toFixed(1); }).join(" ");
    var last = t[t.length - 1];
    var yo = has(k.yoyPct) ? '<b style="color:' + (k.yoyPct < 0 ? "#b3483d" : "#087d59") + '">' + (k.yoyPct > 0 ? "+" : "") + k.yoyPct + "%</b>" : NA;
    return '<div class="spark"><div class="spark-title">' + esc(k.keyword) + "<span>" + num(last[1]) + " · 同比 " + yo + '</span></div><svg viewBox="0 0 ' + W + " " + H + '" class="chart" preserveAspectRatio="none" style="height:70px"><polyline fill="none" stroke="#135c56" stroke-width="2" points="' + pts + '"/></svg><div class="muted" style="font-size:11.5px">' +
      t[0][0] + " - " + last[0] + " · 峰值月 " + (k.peakMonth || "-") + " 月 · 覆盖 " + k.coverage + "/11 ASIN</div></div>";
  }

  fetch("./competitor.json", { cache: "no-store" }).then(function (r) {
    if (!r.ok) throw new Error("HTTP " + r.status); return r.json();
  }).then(render).catch(function (e) {
    var el = $("err"); el.style.display = "block";
    el.textContent = "competitor.json 加载失败（" + e.message + "）。请通过本地服务器打开本页，例如 http://127.0.0.1:8765/竞品分析.html";
  });
})();
