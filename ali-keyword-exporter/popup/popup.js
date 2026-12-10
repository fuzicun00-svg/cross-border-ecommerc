const STORAGE_KEY = "aliKeywordCollection";
const JOB_KEY = "aliKeywordBatch";
const $ = (id) => document.getElementById(id);

const pageStatus = $("pageStatus");
const pageTitle = $("pageTitle");
const rowCount = $("rowCount");
const previewList = $("previewList");
const message = $("message");
const collectButton = $("collectButton");
const batchButton = $("batchButton");
const batchLabel = $("batchLabel");
const batchStartIcon = $("batchStartIcon");
const batchStopIcon = $("batchStopIcon");
const batchReloadIcon = $("batchReloadIcon");
const exportButton = $("exportButton");
const translateButton = $("translateButton");
const clearButton = $("clearButton");
const statusDot = document.querySelector(".status-dot");

let collection = { headers: [], rows: [] };
let pageReady = false;
let busy = false;
let job = null;
let batchNeedsReload = !chrome.runtime.getManifest().background?.service_worker;

function setMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("error", isError);
}

function updateButtons() {
  const running = job?.phase === "running";
  collectButton.disabled = busy || running || !pageReady;
  batchButton.disabled = busy || (!batchNeedsReload && !running && !pageReady);
  batchButton.classList.toggle("stop", running && !batchNeedsReload);
  batchLabel.textContent = batchNeedsReload ? "重新加载扩展" : running ? "停止采集" : "采集全部页";
  batchStartIcon.toggleAttribute("hidden", running || batchNeedsReload);
  batchStopIcon.toggleAttribute("hidden", !running || batchNeedsReload);
  batchReloadIcon.toggleAttribute("hidden", !batchNeedsReload);
  exportButton.disabled = busy || collection.rows.length === 0;
  translateButton.disabled = running || exportButton.disabled;
  clearButton.disabled = running || exportButton.disabled;
}

function setBusy(value) {
  busy = value;
  updateButtons();
}

function setPageState(text, state = "") {
  pageStatus.textContent = text;
  statusDot.classList.remove("ready", "error");
  if (state) statusDot.classList.add(state);
}

async function loadCollection() {
  const saved = await chrome.storage.local.get(STORAGE_KEY);
  collection = saved[STORAGE_KEY] || { headers: [], rows: [] };
  renderCollection();
}

function renderJob(next) {
  job = next || null;
  updateButtons();
  if (batchNeedsReload) {
    setMessage("采集后台未启动。重新加载扩展后再试，已采集的数据会保留。", true);
    return;
  }
  if (!job) return;
  const saved = `已保存 ${job.page} 页，新增 ${job.added} 条。`;
  switch (job.phase) {
    case "running":
      setMessage(job.pages
        ? `采集中：${job.page}/${job.pages} 页已保存，新增 ${job.added} 条。`
        : "正在准备，先定位第 1 页…");
      break;
    case "stopped":
      setMessage(`已停止。${saved}`);
      break;
    case "done":
      setMessage(`全部采集完成。${saved}`);
      break;
    case "error":
      setMessage(`${job.error}${saved}`, true);
      break;
  }
}

async function toggleBatch() {
  if (batchNeedsReload) {
    setBusy(true);
    setMessage("正在重新加载扩展…");
    try {
      chrome.runtime.reload();
    } catch (error) {
      console.warn("Could not reload the extension", error);
      setMessage("请在 Edge 或 Chrome 的扩展管理页重新加载本扩展。", true);
      setBusy(false);
    }
    return;
  }

  const stopping = job?.phase === "running";
  setBusy(true);
  setMessage(stopping ? "正在停止…" : "正在启动采集…");
  try {
    const tab = stopping ? null : await getActiveTab();
    if (!stopping && !isKeywordPage(tab)) throw new Error("请先打开速卖通选词专家页面。");
    const request = stopping ? { type: "ali:stop-batch", id: job.id }
      : { type: "ali:start-batch", tabId: tab.id };
    const response = await chrome.runtime.sendMessage(request);
    if (!response?.ok) throw new Error(response?.error || "采集操作未成功。");
    const saved = await chrome.storage.session.get(JOB_KEY);
    renderJob(saved[JOB_KEY]);
  } catch (error) {
    if (/Receiving end does not exist|message port closed|Extension context invalidated/i.test(error.message)) {
      batchNeedsReload = true;
      renderJob(job);
    } else {
      setMessage(error.message || "采集操作未成功。", true);
    }
  } finally {
    setBusy(false);
  }
}

async function saveCollection(nextCollection = collection) {
  await chrome.storage.local.set({ [STORAGE_KEY]: nextCollection });
  collection = nextCollection;
  renderCollection();
}

function renderCollection() {
  rowCount.textContent = String(collection.rows.length);
  updateButtons();
  previewList.replaceChildren();

  if (!collection.rows.length) {
    const item = document.createElement("li");
    item.className = "empty";
    item.textContent = "还没有收集记录";
    previewList.append(item);
    return;
  }

  collection.rows.slice(-4).reverse().forEach((row) => {
    const item = document.createElement("li");
    item.textContent = AliKeywordCollection.keyword(row);
    item.title = item.textContent;
    previewList.append(item);
  });
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab || null;
}

function isKeywordPage(tab) {
  if (!tab?.id || !tab.url) return false;
  const url = new URL(tab.url);
  return url.origin === "https://csp.aliexpress.com"
    && /\/keywordAnalysis\/?$/i.test(url.pathname);
}

async function checkPage() {
  const tab = await getActiveTab();
  pageReady = isKeywordPage(tab);
  if (!pageReady) {
    setPageState("请切换到速卖通选词专家页面", "error");
    pageTitle.textContent = "仅支持 csp.aliexpress.com";
    return;
  }

  pageTitle.textContent = "速卖通选词专家";
  setPageState("已打开选词专家", "ready");
}

async function captureCurrentPage() {
  setMessage("正在读取当前页…");
  setBusy(true);
  try {
    const tab = await getActiveTab();
    if (!isKeywordPage(tab)) throw new Error("请先打开速卖通选词专家页面。");

    const [{ result: capture }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["content/capture.js"]
    });
    if (!capture?.rows?.length) throw new Error(capture?.error || "读取页面失败。");

    const merged = AliKeywordCollection.merge(collection, capture);
    await saveCollection(merged.collection);
    setPageState("已读取当前页", "ready");
    pageTitle.textContent = [capture.source.list, capture.source.market, capture.source.category]
      .filter(Boolean).join(" · ") || "速卖通选词专家";
    setMessage(`本页 ${capture.rows.length} 条，新增 ${merged.added} 条。`);
  } catch (error) {
    setMessage(error.message || "读取失败。请刷新选词专家页面后重试。", true);
  } finally {
    setBusy(false);
  }
}

function dateForFilename() {
  const date = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}`;
}

async function exportWorkbook() {
  if (!collection.rows.length) return;
  setBusy(true);
  try {
    const [saved, session] = await Promise.all([
      chrome.storage.local.get(STORAGE_KEY),
      chrome.storage.session.get(JOB_KEY)
    ]);
    const snapshot = saved[STORAGE_KEY];
    if (!snapshot?.rows.length) throw new Error("当前没有可下载的数据。");
    const activeJob = session[JOB_KEY];
    const matrix = AliKeywordCollection.exportMatrix(snapshot, activeJob?.phase === "running" ? activeJob.id : null);
    const blob = AliXlsx.createWorkbook(matrix, "选词数据");
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `速卖通选词数据_${dateForFilename()}.xlsx`;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    setMessage(`已生成 ${snapshot.rows.length} 条数据的 Excel。`);
  } catch (error) {
    setMessage(error.message || "生成 Excel 失败。", true);
  } finally {
    setBusy(false);
  }
}

async function translateMissing(permissionRequest) {
  if (!collection.rows.length) return;
  setMessage("");
  setBusy(true);
  translateButton.textContent = "申请翻译权限";
  let completed = 0;
  try {
    const granted = await permissionRequest;
    if (!granted) throw new Error("未获翻译权限，未发送任何关键词。");

    const pending = new Map();
    for (const row of collection.rows) {
      const keyword = AliKeywordCollection.keyword(row);
      if (!keyword || row.translation) continue;
      if (!pending.has(keyword) && pending.size === 100) continue;
      if (!pending.has(keyword)) pending.set(keyword, []);
      pending.get(keyword).push(row);
    }

    if (!pending.size) {
      setMessage("没有待翻译的关键词。");
      return;
    }

    translateButton.textContent = "正在翻译";
    for (const [keyword, rows] of pending) {
      const query = new URLSearchParams({
        client: "gtx",
        sl: "auto",
        tl: "zh-CN",
        dt: "t",
        q: keyword
      });
      const response = await fetch(`https://translate.googleapis.com/translate_a/single?${query}`, {
        signal: AbortSignal.timeout(8000),
        credentials: "omit"
      });
      if (!response.ok) throw new Error(`翻译服务返回 ${response.status}。`);
      const result = await response.json();
      const translation = Array.isArray(result?.[0])
        ? result[0].map((segment) => segment?.[0] || "").join("")
        : "";
      if (!translation) throw new Error("翻译服务没有返回结果。");
      rows.forEach((row) => { row.translation = translation; });
      await saveCollection();
      completed += 1;
      setMessage(`翻译中 ${completed}/${pending.size}`);
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    setMessage(`已翻译 ${completed} 个关键词。`);
  } catch (error) {
    const reason = error.name === "TimeoutError" ? "翻译服务连接超时。" : error.message;
    setMessage(`翻译未完成：${reason || "请检查网络。"} 已保存 ${completed} 个。`, true);
  } finally {
    setBusy(false);
    translateButton.textContent = "翻译未翻译关键词";
  }
}

async function clearCollection() {
  if (!collection.rows.length) return;
  const confirmed = window.confirm(`清空本机保存的 ${collection.rows.length} 条记录？`);
  if (!confirmed) return;
  setBusy(true);
  try {
    await chrome.storage.local.remove(STORAGE_KEY);
    collection = { headers: [], rows: [] };
    renderCollection();
    setMessage("本地记录已清空。");
  } catch (error) {
    setMessage(error.message || "清空失败。", true);
  } finally {
    setBusy(false);
  }
}

setBusy(true);
collectButton.addEventListener("click", captureCurrentPage);
batchButton.addEventListener("click", toggleBatch);
exportButton.addEventListener("click", exportWorkbook);
translateButton.addEventListener("click", () => {
  const permissionRequest = chrome.permissions.request({
    origins: ["https://translate.googleapis.com/*"]
  });
  void translateMissing(permissionRequest);
});
clearButton.addEventListener("click", clearCollection);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "session" && changes[JOB_KEY]) renderJob(changes[JOB_KEY].newValue);
  if (area === "local" && changes[STORAGE_KEY] && job?.phase === "running") {
    collection = changes[STORAGE_KEY].newValue || { headers: [], rows: [] };
    renderCollection();
  }
});

Promise.all([
  loadCollection(), checkPage(),
  chrome.storage.session.get(JOB_KEY).then((saved) => renderJob(saved[JOB_KEY]))
])
  .catch(() => setPageState("扩展初始化失败", "error"))
  .finally(() => setBusy(false));
