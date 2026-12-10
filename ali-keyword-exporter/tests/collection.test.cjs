const assert = require("node:assert/strict");
const test = require("node:test");
require("../popup/collection.js");

const { keyword, merge, exportMatrix } = globalThis.AliKeywordCollection;
const capture = {
  headers: ["搜索词", "搜索指数", "飙升幅度"],
  rows: [["fuse tester", "1,298.00 较前7日 24.69% ↑", "-1.00% 较前7日 -102.09% ↓"]],
  source: { list: "飙升词", market: "英国", from: "2026-11-25", to: "2026-12-01" }
};

test("same capture is deduplicated, but different markets are kept", () => {
  const first = merge({ headers: [], rows: [] }, capture);
  assert.equal(first.added, 1);
  assert.equal(merge(first.collection, capture).added, 0);
  assert.equal(merge(first.collection, { ...capture, source: { ...capture.source, market: "美国" } }).added, 1);
});

test("exports metrics and comparison percentages as numeric cells", () => {
  const { collection } = merge({ headers: [], rows: [] }, capture);
  const [headers, row] = exportMatrix(collection);
  assert.equal(keyword(collection.rows[0]), "fuse tester");
  assert.equal(row[headers.indexOf("搜索指数")], 1298);
  assert.deepEqual(row[headers.indexOf("搜索指数较前期变化")], { percent: 0.2469 });
  assert.deepEqual(row[headers.indexOf("飙升幅度")], { percent: -0.01 });
  assert.equal(row[headers.indexOf("趋势方向")], "下降");
  assert.equal(row[headers.indexOf("国家")], "英国");
});

test("exports coverage for each batch without assigning it to manual or legacy rows", () => {
  const withWord = (word) => ({ ...capture, rows: [[word, ...capture.rows[0].slice(1)]] });
  const initial = {
    headers: capture.headers,
    rows: [{ cells: { "搜索词": "legacy" }, source: capture.source }]
  };
  let { collection } = merge(initial, withWord("manual"));
  ({ collection } = merge(collection, withWord("complete"), { id: "a", page: 3 }));
  ({ collection } = merge(collection, withWord("partial"), { id: "b", page: 6 }));
  ({ collection } = merge(collection, withWord("stopped"), { id: "c", page: 1 }));
  collection.batches = {
    a: { phase: "done", page: 3, pages: 3 },
    b: { phase: "running", page: 6, pages: 10 },
    c: { phase: "stopped", page: 1, pages: 4 }
  };

  const [headers, ...rows] = exportMatrix(collection, "b");
  const fields = ["采集批次", "采集状态", "已保存页数", "总页数", "记录所在页"];
  const scope = (row) => fields.map((field) => row[headers.indexOf(field)]);
  assert.deepEqual(rows.map(scope), [
    ["", "覆盖范围未知", "", "", ""],
    ["", "仅当前页", 1, "", ""],
    ["a", "已采完", 3, 3, 3],
    ["b", "采集中", 6, 10, 6],
    ["c", "已停止", 1, 4, 1]
  ]);
  assert.deepEqual(scope(exportMatrix(collection)[4]), ["b", "采集中断", 6, 10, 6]);
});

test("deduplicated observations keep translations and mark incomplete exports of previous batches", () => {
  const oldBatch = { id: "old", page: 1 };
  const saved = merge({ headers: [], rows: [] }, {
    ...capture,
    rows: [...capture.rows, ["spare fuse", "700", "0%"]]
  }, oldBatch).collection;
  saved.batches.old = { phase: "done", page: 2, pages: 2 };
  saved.rows[0].translation = "保险丝测试仪";
  const result = merge(saved, capture, { id: "new", page: 2 });
  result.collection.batches.new = { phase: "stopped", page: 2, pages: 5 };
  const [headers, current, prior] = exportMatrix(result.collection);
  assert.equal(result.added, 0);
  assert.equal(current[headers.indexOf("采集批次")], "new");
  assert.equal(current[headers.indexOf("关键词中文翻译")], "保险丝测试仪");
  assert.equal(prior[headers.indexOf("采集状态")], "已采完（部分记录已更新）");
});
