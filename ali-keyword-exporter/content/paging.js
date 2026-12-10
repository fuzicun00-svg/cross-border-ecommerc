(() => {
  async function collectAll({ read, navigate, commit, isStopped, sleep, now = Date.now, timeout = 15000 }) {
    const active = () => !isStopped();
    let initial;

    function verify(state) {
      if (initial && state.context != null && state.context !== initial.context) {
        throw new Error("词表、筛选条件或排序已变化。");
      }
      if (initial && state.pages && state.pages !== initial.pages) {
        throw new Error("总页数已变化。");
      }
    }

    // Wait for both the selected page and fresh, settled rows; the pager can update first.
    async function ready(expected, previous) {
      const start = now();
      let last = null;
      while (active() && now() - start < timeout) {
        const state = read();
        verify(state);
        if (state.context != null && state.pages && state.page && state.capture?.rows.length && !state.loading
          && (!expected || state.page === expected) && state.signature !== previous) {
          if (last?.page === state.page && last?.signature === state.signature
            && last?.context === state.context && last?.pages === state.pages) return state;
          last = state;
        } else {
          last = null;
        }
        await sleep(350);
      }
      if (!active()) return null;
      throw new Error(expected
        ? `无法确认第 ${expected} 页已加载。`
        : "未能识别已加载的表格和分页。");
    }

    async function go(current, nextPage) {
      const state = read();
      verify(state);
      if (state.page !== current.page || state.signature !== current.signature || state.loading) {
        throw new Error("页面内容已变化。");
      }
      if (!navigate(state, nextPage)) throw new Error(`找不到前往第 ${nextPage} 页的按钮。`);
      return ready(nextPage, current.signature);
    }

    initial = await ready();
    if (!active() || !initial) return;
    let current = initial.page === 1 ? initial : await go(initial, 1);
    while (active() && current) {
      const state = read();
      verify(state);
      if (state.page !== current.page || state.signature !== current.signature || state.loading) {
        throw new Error("页面内容已变化。");
      }
      if (!(await commit(current.capture, current.page, initial.pages))) return;
      if (current.page === initial.pages) {
        if (!current.atEnd) throw new Error("无法确认已到末页。");
        return;
      }
      await sleep(650);
      if (active()) current = await go(current, current.page + 1);
    }
  }

  globalThis.AliKeywordPaging = { collectAll };
  if (typeof module !== "undefined") module.exports = globalThis.AliKeywordPaging;
})();
