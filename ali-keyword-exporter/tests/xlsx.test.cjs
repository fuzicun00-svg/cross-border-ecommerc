const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");
const { execFileSync } = require("node:child_process");

const scriptPath = path.join(__dirname, "..", "popup", "xlsx.js");
const sandbox = {
  Blob,
  TextEncoder,
  window: {}
};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(scriptPath, "utf8"), sandbox);

async function main() {
  const blob = sandbox.window.AliXlsx.createWorkbook(
    [
      ["搜索词", "搜索指数", "变化", "关键词中文翻译"],
      ["=word<&>", 298, { percent: -0.125 }, "关键词"]
    ],
    "选词数据"
  );
  assert.equal(
    blob.type,
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );

  const bytes = Buffer.from(await blob.arrayBuffer());
  assert.deepEqual([...bytes.subarray(0, 4)], [0x50, 0x4b, 0x03, 0x04]);

  const filePath = path.join(os.tmpdir(), `ali-keyword-test-${process.pid}.xlsx`);
  try {
    fs.writeFileSync(filePath, bytes);
    const entries = execFileSync("tar.exe", ["-tf", filePath], { encoding: "utf8" });
    assert.match(entries, /xl\/worksheets\/sheet1\.xml/);
    assert.match(entries, /xl\/workbook\.xml/);
    const sheet = execFileSync("tar.exe", ["-xOf", filePath, "xl/worksheets/sheet1.xml"], { encoding: "utf8" });
    assert.match(sheet, /<c r="B2"><v>298<\/v><\/c>/);
    assert.match(sheet, /<c r="C2" s="1"><v>-0.125<\/v><\/c>/);
    assert.match(sheet, /t="inlineStr"><is><t xml:space="preserve">=word&lt;&amp;&gt;/);
    assert.doesNotMatch(sheet, /<f[>\s]/);
    assert.match(sheet, /<autoFilter ref="A1:D2"\/>/);
  } finally {
    fs.rmSync(filePath, { force: true });
  }

  console.log("XLSX package structure verified.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
