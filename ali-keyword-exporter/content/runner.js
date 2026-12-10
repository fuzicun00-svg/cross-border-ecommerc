(() => {
  if (globalThis.aliKeywordRunner) return;
  globalThis.aliKeywordRunner = true;
  const { table, source, tidy, visible } = globalThis.AliKeywordPage;
  const { collectAll } = globalThis.AliKeywordPaging;
  const pagerSelector = "ul.ait-pagination";
  let running = null;

  function pagerFor(tableRoot) {
    for (let parent = tableRoot; parent && parent !== document.body; parent = parent.parentElement) {
      const matches = Array.from(parent.querySelectorAll(pagerSelector)).filter(visible);
      if (matches.length === 1) return matches[0];
      if (matches.length > 1) return null;
    }
    return null;
  }

  function pageNumber(element) {
    const text = element?.getAttribute("title") || tidy(element?.innerText);
    return /^[1-9]\d*$/.test(text) ? Number(text) : 0;
  }

  function disabled(element) {
    return !element || element.matches(".ait-pagination-disabled, [aria-disabled='true'], :disabled")
      || !!element.querySelector("button:disabled");
  }

  function read() {
    const result = table();
    const filters = source();
    const translation = Array.from(document.querySelectorAll("label")).find(
      (label) => visible(label) && tidy(label.innerText) === "翻译为英文"
    )?.querySelector("input[type='checkbox']");
    const sort = Array.from(result?.root.querySelectorAll("[aria-sort], .ait-table-column-sorter .active") || [])
      .filter(visible)
      .map((element) => [tidy(element.closest("th")?.innerText),
        element.getAttribute("aria-sort") || element.className]);
    const { collectedAt, ...filterKey } = filters;
    const pager = pagerFor(result?.root);
    const spin = result?.root.closest(".ait-spin-nested-loading");
    const controls = pager ? Array.from(pager.children).filter(visible) : [];
    const options = controls.find((item) => item.matches(".ait-pagination-options"));
    const size = tidy(options?.innerText).match(/\d+\s*条\s*\/\s*页/)?.[0];
    const context = pager ? JSON.stringify([location.href, filterKey, translation?.checked, sort, size]) : null;
    const items = controls.filter((item) => item.matches(".ait-pagination-item"));
    const selected = items.find((item) => item.matches(".ait-pagination-item-active, [aria-current='page']"));
    const first = items.find((item) => pageNumber(item) === 1);
    const next = controls.find((item) => item.matches(".ait-pagination-next"));
    const previous = controls.find((item) => item.matches(".ait-pagination-prev"));
    const capture = result && { headers: result.headers, rows: result.rows, source: filters };
    return {
      context,
      page: pageNumber(selected),
      pages: next && previous ? Math.max(0, ...items.map(pageNumber)) : 0,
      first,
      next,
      atEnd: !!next && disabled(next),
      loading: !!spin && (spin.matches("[aria-busy='true']")
        || Array.from(spin.querySelectorAll(".ait-spin-spinning, [aria-busy='true']")).some(visible)),
      capture,
      signature: capture && JSON.stringify([capture.headers, capture.rows])
    };
  }

  function navigate(state, page) {
    const control = page === 1 ? state.first : state.next;
    if (disabled(control) || !control.isConnected) return false;
    (control.querySelector("button, a") || control).click();
    return true;
  }

  async function send(type, run, details) {
    const response = await chrome.runtime.sendMessage({ type, id: run.id, ...details });
    if (!response?.ok) throw new Error(response?.error || "无法保存采集进度。");
    return response;
  }

  async function runBatch(run) {
    try {
      await collectAll({
        read,
        navigate,
        commit: async (capture, page, pages) => {
          const response = await send("ali:batch-page", run, { capture, page, pages });
          if (!response.accepted) run.stopped = true;
          return response.accepted;
        },
        isStopped: () => run.stopped,
        sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms))
      });
      if (!run.stopped) await send("ali:batch-end", run);
    } catch (error) {
      if (!run.stopped) {
        await send("ali:batch-end", run, { error: error.message }).catch(() => {});
      }
    } finally {
      if (running === run) running = null;
    }
  }

  chrome.runtime.onMessage.addListener((request, _sender, respond) => {
    if (request.type === "ali:run-batch" && !running) {
      running = { id: request.id, stopped: false };
      const run = running;
      respond(true);
      void runBatch(run);
    } else if (request.type === "ali:stop-run" && running?.id === request.id) {
      running.stopped = true;
      running = null;
      respond(true);
    }
  });
})();
