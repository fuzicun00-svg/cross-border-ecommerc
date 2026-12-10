# -*- coding: utf-8 -*-
"""Collect competitor-deconstruction evidence through evidence_ledger.py capture-cli.

Usage:
  python competitor_collect.py products      # ProductRequest / CustomersSay / reviews / traffic terms
  python competitor_collect.py keywords kw1 kw2 ...   # KeywordRequest / KeywordTrendRequest / KeywordSearchResults
Every call is appended to ledger.jsonl with its raw stdout in raw/.
"""
import argparse
import importlib.util
import io
import json
import subprocess
import sys
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path

HERE = Path(__file__).resolve().parent
LEDGER = HERE / "ledger.jsonl"
RAW = HERE / "raw"
TOOL = Path(r"C:\Users\14924\.codex\skills\Amazon全链路-卖家版\evidence_ledger.py")
NODE = r"D:\Develop\nodejs\node.exe"
SORFTIME_JS = r"D:\开发环境\npm-global\node_modules\sorftime-cli\dist\index.js"

_spec = importlib.util.spec_from_file_location("evidence_ledger", TOOL)
ledger = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ledger)
_orig_run = subprocess.run


def _run(cmd, *args, **kwargs):
    # On Windows `sorftime` is a .cmd shim that CreateProcess cannot resolve; call the CLI entry directly.
    if isinstance(cmd, list) and cmd and cmd[0] == "sorftime":
        cmd = [NODE, SORFTIME_JS] + cmd[1:]
        kwargs.setdefault("encoding", "utf-8")
        kwargs.setdefault("errors", "replace")
    return _orig_run(cmd, *args, **kwargs)


ledger.subprocess.run = _run
import shutil as _shutil
_which = _shutil.which
_shutil.which = lambda name, *a, **k: SORFTIME_JS if name == "sorftime" else _which(name, *a, **k)

TARGET = "B0HF43SC3H"
COMPETITORS = [
    "B0FF9TC3D2", "B0FMY17ZG5", "B0G572NXY9", "B0GY46JDW1", "B0FG2QLKVD",
    "B0GH5P1F64", "B0D1C6J36J", "B09687GWCL", "B0D1C6DC81", "B07MTVD1ZG",
]
ALL = [TARGET] + COMPETITORS


def capture(endpoint, params, stage, notes):
    args = argparse.Namespace(ledger=str(LEDGER), endpoint=endpoint, stage=stage,
                              params=json.dumps(params, ensure_ascii=False), domain=1, profile=None,
                              timeout=180, source_label="Sorftime CLI", notes=notes, raw_dir=str(RAW),
                              record_errors=True, allow_sensitive=False)
    out, err = io.StringIO(), io.StringIO()
    with redirect_stdout(out), redirect_stderr(err):
        try:
            code = ledger.capture_cli_command(args)
        except Exception as exc:  # keep the batch going; report the failure
            print(f"EXC {exc!r}", file=sys.stderr)
            code = 99
    rid = next((l.split(": ", 1)[1].strip() for l in out.getvalue().splitlines() if l.startswith("已采集")), None)
    payload = last_payload(rid) if rid else None
    left = payload.get("RequestLeft") if isinstance(payload, dict) else None
    msg = payload.get("Message") if isinstance(payload, dict) else None
    print(f"[{'ok' if code == 0 else 'code=' + str(code)}] {endpoint} {json.dumps(params, ensure_ascii=False)} "
          f"-> {rid} msg={msg} left={left} {err.getvalue().strip()[-200:]}", flush=True)
    return rid


def last_payload(record_id):
    for line in reversed(LEDGER.read_text(encoding="utf-8").splitlines()):
        if record_id and record_id in line:
            rec = json.loads(line)
            return rec["payload"]
    return None


def products():
    for chunk in (ALL[:10], ALL[10:]):
        capture("ProductRequest", {"asin": ",".join(chunk), "trend": 1}, "G9",
                "Competitor deconstruction: 15-dimension product detail")
    for asin in ALL:
        capture("ProductCustomersSay", {"asin": asin}, "G9", f"{asin} CustomerSay VOC")
        for star, label in (("10", "negative 1-3 star"), ("11", "positive 4-5 star")):
            capture("ProductReviewsQuery", {"asin": asin, "pageIndex": 1, "star": star}, "G9",
                    f"{asin} reviews {label}, page 1 (latest 100)")
        page = 1
        while True:
            rid = capture("ASINRequestKeyword", {"asin": asin, "pageIndex": page, "pageSize": 200}, "G6",
                          f"{asin} reverse traffic terms page {page}")
            payload = last_payload(rid) or {}
            data = payload.get("Data") if isinstance(payload, dict) else None
            rows = data if isinstance(data, list) else (data or {}).get("Keywords") or (data or {}).get("List") or []
            if len(rows) < 200 or page >= 10:
                break
            page += 1


def keywords(words):
    for kw in words:
        capture("KeywordRequest", {"keyword": kw}, "G6", f"keyword detail: {kw}")
        capture("KeywordTrendRequest", {"Keyword": kw, "Type": 1}, "G6", f"keyword monthly trend: {kw}")
        capture("KeywordSearchResults", {"keyword": kw, "positionType": 0, "pageIndex": 1, "pageSize": 200}, "G6",
                f"keyword search results (organic+ad, top 200): {kw}")


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else ""
    if mode == "products":
        products()
    elif mode == "keywords":
        keywords(sys.argv[2:])
    elif mode == "one":
        capture(sys.argv[2], json.loads(sys.argv[3]), sys.argv[4], sys.argv[5] if len(sys.argv) > 5 else "")
    else:
        print(__doc__)
