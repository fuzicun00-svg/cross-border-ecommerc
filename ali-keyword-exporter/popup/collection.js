(() => {
  const keywordHeader = /^(搜索词|关键词|search (term|keyword)|keyword)$/i;
  const metricHeader = /^(搜索人气|搜索指数|飙升幅度|商品增长幅度|卖家增长幅度|点击率|成交转化率|竞争指数|search (index|popularity|volume)|click rate|conversion rate)$/i;
  const growthHeader = /^(飙升幅度|商品增长幅度|卖家增长幅度)$/;
  const number = /^[+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(%)?$/;
  const metricParts = /^(\S+)(?:\s+(?:较前(?:7|30)日|vs\.?\s+previous(?:\s+\d+\s+days?)?)\s+([+-]?[\d.,]+%)\s*[↑↓→▲▼]?)?$/i;
  const sourceKeys = ["list", "market", "category", "from", "to"];
  const coverageLabels = { running: "采集中", stopped: "已停止", done: "已采完", error: "采集中断" };

  function keyword(row) {
    const header = Object.keys(row.cells).find((value) => keywordHeader.test(value));
    return header ? row.cells[header].trim() : "";
  }

  function identity(row) {
    return JSON.stringify([
      sourceKeys.map((key) => row.source?.[key] || ""),
      Object.entries(row.cells).sort(([a], [b]) => a.localeCompare(b))
    ]);
  }

  function merge(current, capture, batch) {
    const headers = Array.from(new Set([...current.headers, ...capture.headers]));
    const rows = [...current.rows];
    const batches = { ...current.batches };
    const seen = new Map(rows.map((row, index) => [identity(row), index]));
    for (const values of capture.rows) {
      const row = {
        cells: Object.fromEntries(capture.headers.map((header, i) => [header, values[i] || ""])),
        source: capture.source,
        translation: "",
        ...(batch ? { batchId: batch.id, page: batch.page } : { currentPageOnly: true })
      };
      const key = identity(row);
      const index = seen.get(key);
      if (index !== undefined) {
        const previous = rows[index];
        const previousBatchId = previous.batchId;
        const shouldUpdate = batch ? previousBatchId !== batch.id : !previousBatchId && !previous.currentPageOnly;
        if (shouldUpdate) {
          if (batches[previousBatchId]) {
            batches[previousBatchId] = { ...batches[previousBatchId], replacedRows: true };
          }
          rows[index] = { ...row, translation: previous.translation };
        }
        continue;
      }
      seen.set(key, rows.length);
      rows.push(row);
    }
    return { collection: { headers, rows, batches }, added: rows.length - current.rows.length };
  }

  function typedNumber(text) {
    const match = number.exec(text);
    if (!match) return text;
    const value = Number(text.replace(/[,%]/g, ""));
    return match[1] ? { percent: value / 100 } : value;
  }

  function metric(value) {
    const match = metricParts.exec(value);
    return match ? [typedNumber(match[1]), match[2] ? typedNumber(match[2]) : ""] : [value, ""];
  }

  function exportMatrix(collection, activeBatchId) {
    const hasGrowth = collection.headers.some((header) => growthHeader.test(header));
    return [
      [
        ...collection.headers.flatMap((header) => metricHeader.test(header)
          ? [header, `${header}较前期变化`]
          : [header]),
        ...(hasGrowth ? ["趋势方向"] : []),
        "关键词中文翻译", "词表", "国家", "类目", "起始日期", "结束日期", "采集时间 (UTC)",
        "采集批次", "采集状态", "已保存页数", "总页数", "记录所在页"
      ],
      ...collection.rows.map((row) => {
        const directionHeader = Object.keys(row.cells).find((header) => growthHeader.test(header));
        const directionValue = metric(row.cells[directionHeader] || "")[0]?.percent;
        const direction = directionValue == null ? "" : directionValue > 0 ? "上升" : directionValue < 0 ? "下降" : "持平";
        const batch = row.batchId && collection.batches?.[row.batchId];
        let coverage = row.currentPageOnly ? "仅当前页" : "覆盖范围未知";
        if (batch) {
          const phase = batch.phase === "running" && row.batchId !== activeBatchId ? "error" : batch.phase;
          coverage = coverageLabels[phase] || coverage;
          if (batch.replacedRows) coverage += "（部分记录已更新）";
        }
        return [
          ...collection.headers.flatMap((header) => metricHeader.test(header)
            ? metric(row.cells[header] || "")
            : [row.cells[header] || ""]),
          ...(hasGrowth ? [direction] : []),
          row.translation || "",
          ...sourceKeys.map((key) => row.source?.[key] || ""),
          row.source?.collectedAt || "",
          row.batchId || "",
          coverage,
          batch?.page ?? (row.currentPageOnly ? 1 : ""),
          batch?.pages || "",
          row.page || ""
        ];
      })
    ];
  }

  globalThis.AliKeywordCollection = { keyword, merge, exportMatrix };
})();
