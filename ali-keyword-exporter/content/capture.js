(() => {
  const keywordHeader = /^(搜索词|关键词|search (term|keyword)|keyword)$/i;
  const metricHeader = /^(搜索人气|搜索指数|飙升幅度|商品增长幅度|卖家增长幅度|点击率|成交转化率|竞争指数|search (index|popularity|volume)|click rate|conversion rate)$/i;
  const panelNames = /^(热搜词|飙升词|零少词)$/;
  const rowSelector = "tr, [role='row']";
  const headingSelector = ":scope > th, :scope > [role='columnheader']";

  function visible(element) {
    return element.getClientRects().length && getComputedStyle(element).visibility === "visible"
      && !element.closest("[aria-hidden='true']");
  }

  function tidy(text) {
    return (text || "").replace(/[\u200b\u00ad]/g, "").replace(/\s+/g, " ").trim();
  }

  function cells(row) {
    const elements = Array.from(row.querySelectorAll(
      ":scope > th, :scope > td, :scope > [role='columnheader'], :scope > [role='gridcell'], :scope > [role='cell']"
    ));
    return elements.filter(visible).map((cell) => tidy(cell.innerText));
  }

  function headerText(value) {
    return tidy(value.replace(/[?？↑↓▲▼]+$/g, ""));
  }

  function candidate(root) {
    const rows = Array.from(root.querySelectorAll(rowSelector)).filter(visible);
    const heading = rows.find((row) => row.querySelector(headingSelector)
      && cells(row).map(headerText).some((value) => keywordHeader.test(value)));
    if (!heading) return null;

    const headers = cells(heading).map(headerText);
    const keyword = headers.findIndex((header) => keywordHeader.test(header));
    if (!headers.some((header) => metricHeader.test(header))) return null;

    const included = headers.map((header, index) => ({ header, index }))
      .filter(({ header }) => header && !/^(操作|actions?)$/i.test(header));
    const data = rows.slice(rows.indexOf(heading) + 1)
      .filter((row) => !row.querySelector(headingSelector))
      .map(cells)
      .filter((row) => row.length === headers.length && row[keyword]
        && !keywordHeader.test(row[keyword]));
    return {
      root,
      headers: included.map(({ header }) => header),
      rows: data.map((row) => included.map(({ index }) => row[index])),
      score: headers.filter((header) => metricHeader.test(header)).length * 100 + data.length
    };
  }

  function table() {
    const roots = new Set();
    for (const element of document.querySelectorAll("table, [role='grid'], [role='table']")) {
      if (!visible(element)) continue;
      roots.add(element);
      // Fixed headers can live in a separate table from the data rows.
      const wrapper = element.closest(".ait-table, .next-table, .ant-table");
      if (wrapper) roots.add(wrapper);
    }
    return Array.from(roots, candidate)
      .filter(Boolean)
      .sort((left, right) => Number(!!right.rows.length) - Number(!!left.rows.length)
        || right.score - left.score)[0];
  }

  function filterValue(label) {
    const labels = Array.from(document.querySelectorAll("span, label")).filter(
      (element) => visible(element) && tidy(element.innerText) === label
    );
    for (const element of labels) {
      let parent = element.parentElement;
      for (let depth = 0; depth < 3 && parent; depth += 1, parent = parent.parentElement) {
        const text = tidy(parent.innerText);
        if (!text.startsWith(label)) continue;
        const value = text.slice(label.length).trim();
        const otherLabel = label === "国家" ? /类目|翻译为英文/ : /国家|翻译为英文/;
        if (value && value.length <= 80 && !otherLabel.test(value)) return value;
      }
    }
    return "";
  }

  function source() {
    const activePanel = Array.from(document.querySelectorAll(
      "[role='tab'][aria-selected='true'], .ait-tabs-tab-active, .next-tabs-tab.active, .next-tabs-tab-active, .ant-tabs-tab-active"
    )).find((element) => visible(element) && panelNames.test(tidy(element.innerText)));
    const dates = Array.from(document.querySelectorAll("input"))
      .filter((element) => visible(element) && /^\d{4}-\d{2}-\d{2}$/.test(element.value))
      .map((element) => element.value);
    return {
      list: activePanel ? tidy(activePanel.innerText) : "",
      market: filterValue("国家"),
      category: filterValue("类目"),
      from: dates[0] || "",
      to: dates[1] || "",
      collectedAt: new Date().toISOString()
    };
  }

  globalThis.AliKeywordPage = { table, source, tidy, visible };
  const result = table();
  if (!result?.rows.length) return { error: "未找到选词表格。请等列表加载后再试。" };
  return { headers: result.headers, rows: result.rows, source: source() };
})();
