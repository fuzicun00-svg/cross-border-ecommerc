const test = require("node:test");
const assert = require("node:assert/strict");
const { collectAll } = require("../content/paging.js");

function fixture({ start = 1, pages = 3, load = true, onCommit, update } = {}) {
  let time = 0;
  let page = start;
  let displayed = start;
  let available = 0;
  let stopped = false;
  const saved = [];
  const clicks = [];

  function read() {
    if (time >= available && load) displayed = page;
    const capture = { rows: [[`keyword-${displayed}`]] };
    const state = {
      page,
      pages,
      capture,
      context: "hot/global",
      loading: time < available,
      atEnd: page === pages,
      signature: JSON.stringify(capture.rows)
    };
    return update ? update(state, { displayed, time }) : state;
  }

  const dependencies = {
    read,
    navigate: (_state, next) => {
      clicks.push(next);
      page = next;
      available = time + 500;
      return true;
    },
    commit: async (capture, number) => {
      saved.push([number, capture.rows[0][0]]);
      onCommit?.(() => { stopped = true; });
      return true;
    },
    isStopped: () => stopped,
    sleep: async (ms) => { time += ms; },
    now: () => time,
    timeout: 1800
  };
  return { saved, clicks, run: () => collectAll(dependencies) };
}

test("returns to page one, then saves each refreshed page through the last", async () => {
  const task = fixture({ start: 3 });
  await task.run();
  assert.deepEqual(task.clicks, [1, 2, 3]);
  assert.deepEqual(task.saved, [[1, "keyword-1"], [2, "keyword-2"], [3, "keyword-3"]]);
});

test("completes a single page without clicking pagination", async () => {
  const task = fixture({ pages: 1 });
  await task.run();
  assert.deepEqual(task.clicks, []);
  assert.deepEqual(task.saved, [[1, "keyword-1"]]);
});

test("keeps saved pages and stops before the next click", async () => {
  const task = fixture({ onCommit: (stop) => stop() });
  await task.run();
  assert.deepEqual(task.clicks, []);
  assert.deepEqual(task.saved, [[1, "keyword-1"]]);
});

test("times out if the page indicator changes but the old rows remain", async () => {
  const task = fixture({ load: false });
  await assert.rejects(task.run(), /无法确认第 2 页/);
  assert.deepEqual(task.clicks, [2]);
  assert.deepEqual(task.saved, [[1, "keyword-1"]]);
});

test("does not save a page after the filters change", async () => {
  const task = fixture({
    update: (state) => state.page === 2 ? { ...state, context: "hot/US" } : state
  });
  await assert.rejects(task.run(), /筛选条件/);
  assert.deepEqual(task.saved, [[1, "keyword-1"]]);
});

test("fails visibly when the pager cannot confirm the last page", async () => {
  const task = fixture({ pages: 2, update: (state) => ({ ...state, atEnd: false }) });
  await assert.rejects(task.run(), /无法确认已到末页/);
  assert.deepEqual(task.saved, [[1, "keyword-1"], [2, "keyword-2"]]);
});
