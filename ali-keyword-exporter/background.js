importScripts("popup/collection.js");

const JOB_KEY = "aliKeywordBatch";
const STORAGE_KEY = "aliKeywordCollection";
let queue = Promise.resolve();

function serial(operation) {
  const next = queue.then(operation);
  queue = next.catch(() => {});
  return next;
}

async function getJob() {
  return (await chrome.storage.session.get(JOB_KEY))[JOB_KEY];
}

function saveJob(job) {
  return chrome.storage.session.set({ [JOB_KEY]: job });
}

function saveCollectionBatch(collection, job) {
  const { id, phase, page, pages } = job;
  const batches = { ...collection.batches, [id]: { phase, page, pages } };
  return chrome.storage.local.set({ [STORAGE_KEY]: { ...collection, batches } });
}

async function finishJob(job, phase, error = "") {
  const next = { ...job, phase, error };
  const saved = await chrome.storage.local.get(STORAGE_KEY);
  const collection = saved[STORAGE_KEY];
  if (collection?.batches?.[job.id]) await saveCollectionBatch(collection, next);
  await saveJob(next);
}

function sendToTab(job, type) {
  return chrome.tabs.sendMessage(job.tabId, { type, id: job.id }, { documentId: job.documentId });
}

async function start(tabId, job) {
  if (job?.phase === "running") throw new Error("已有一个采集任务正在进行。");
  const tab = await chrome.tabs.get(tabId);
  const url = tab.url && new URL(tab.url);
  if (url?.origin !== "https://csp.aliexpress.com" || !/\/keywordAnalysis\/?$/i.test(url.pathname)) {
    throw new Error("请先打开速卖通选词专家页面。");
  }
  const [frame] = await chrome.scripting.executeScript({
    target: { tabId },
    files: ["content/capture.js", "content/paging.js", "content/runner.js"]
  });
  const next = {
    id: crypto.randomUUID(), tabId, documentId: frame.documentId,
    phase: "running", page: 0, pages: 0, added: 0
  };
  await saveJob(next);
  try {
    if (!(await sendToTab(next, "ali:run-batch"))) throw new Error("采集任务未启动。");
  } catch {
    await saveJob({ ...next, phase: "error", error: "未能启动采集，请刷新选词专家后重试。" });
  }
}

async function handle(request, sender) {
  const job = await getJob();
  if (sender.url === chrome.runtime.getURL("popup/popup.html")) {
    if (request.type === "ali:start-batch") await start(request.tabId, job);
    if (request.type === "ali:stop-batch" && job?.id === request.id && job.phase === "running") {
      await finishJob(job, "stopped");
      await sendToTab(job, "ali:stop-run").catch(() => {});
    }
    return { ok: true };
  }
  if (job?.phase !== "running" || job.id !== request.id
    || job.tabId !== sender.tab?.id || job.documentId !== sender.documentId) {
    return { ok: true, accepted: false };
  }

  if (request.type === "ali:batch-page") {
    const { page, pages, capture } = request;
    if (page !== job.page + 1 || page > pages || (job.pages && pages !== job.pages)) {
      throw new Error("页码不连续，已停止采集。");
    }
    const saved = await chrome.storage.local.get(STORAGE_KEY);
    const current = saved[STORAGE_KEY] || { headers: [], rows: [] };
    const merged = AliKeywordCollection.merge(current, capture, { id: job.id, page });
    const next = { ...job, page, pages, added: job.added + merged.added };
    await saveCollectionBatch(merged.collection, next);
    await saveJob(next);
  }
  if (request.type === "ali:batch-end") {
    const error = request.error || (!job.pages || job.page !== job.pages ? "尚未确认采集到末页。" : "");
    await finishJob(job, error ? "error" : "done", error);
  }
  return { ok: true, accepted: true };
}

chrome.runtime.onMessage.addListener((request, sender, respond) => {
  if (!["ali:start-batch", "ali:stop-batch", "ali:batch-page", "ali:batch-end"].includes(request.type)) return;
  serial(() => handle(request, sender)).then(respond, (error) => {
    respond({ ok: false, error: error.message });
  });
  return true;
});

function interrupt(tabId) {
  void serial(async () => {
    const job = await getJob();
    if (job?.tabId === tabId && job.phase === "running") {
      await finishJob(job, "error", "选词专家标签页已关闭、刷新或离开。");
      await sendToTab(job, "ali:stop-run").catch(() => {});
    }
  }).catch(() => {});
}

chrome.tabs.onRemoved.addListener(interrupt);
chrome.tabs.onUpdated.addListener((tabId, changes) => {
  if (changes.status === "loading" || changes.discarded === true) interrupt(tabId);
});
