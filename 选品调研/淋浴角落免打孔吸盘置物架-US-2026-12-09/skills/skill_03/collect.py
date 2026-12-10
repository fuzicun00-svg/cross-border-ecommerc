# -*- coding: utf-8 -*-
"""Skill 03: 关键词需求分析 — 采集全量关键词数据"""
import json, collections, re
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent.parent
EVIDENCE = HERE / 'evidence'
TARGET_ASIN = 'B0HF43SC3H'
COMPS = ['B0FF9TC3D2', 'B0FMY17ZG5', 'B0G572NXY9', 'B0GY46JDW1', 'B0FG2QLKVD',
         'B0GH5P1F64', 'B0D1C6J36J', 'B09687GWCL', 'B0D1C6DC81', 'B07MTVD1ZG']
SEEDS = [TARGET_ASIN] + COMPS

# 从现有 ledger 读取关键词数据
recs = [json.loads(l) for l in (EVIDENCE / 'ledger.jsonl').open(encoding='utf-8')]

# 提取 ASINRequestKeyword 数据（已采集的流量词）
kw_rows = {}  # {asin: [keyword rows]}
for r in recs:
    if r['tool'] != 'ASINRequestKeyword': continue
    a = r['params']['asin']
    kw_rows.setdefault(a, [])
    for row in (r['payload'].get('Data') or []):
        k = row.get('Keyword')
        k = json.loads(k) if isinstance(k, str) else k
        w = (k.get('Keyword') or '').strip().lower()
        if w: kw_rows[a].append({'word': w, 'data': k, 'raw_row': row})

print(f'已读取 {sum(len(v) for v in kw_rows.values())} 条流量词')

# 计算覆盖度
word_pool = collections.defaultdict(lambda: {'asins': set(), 'samples': []})
for a, rows in kw_rows.items():
    for r in rows:
        w = r['word']
        word_pool[w]['asins'].add(a)
        if len(word_pool[w]['samples']) < 1:
            word_pool[w]['samples'].append(r['data'])

# 按覆盖 ASIN 数排序
sorted_words = sorted(
    word_pool.items(),
    key=lambda x: (-len(x[1]['asins']), -(x[1]['samples'][0].get('SearchVolume') or 0))
)

print(f'\n去重后 {len(sorted_words)} 个关键词')
print(f'11个ASIN共享: {len([w for w in sorted_words if len(w[1]["asins"]) >= 11])} 个')
print(f'≥3个ASIN共享: {len([w for w in sorted_words if len(w[1]["asins"]) >= 3])} 个\n')

# 生成 JSON 输出
out = {
    'metadata': {'skill': 'keyword-demand-analysis v3.2', 'asOf': '2026-12-09', 'target': TARGET_ASIN, 'seeds': SEEDS},
    'summary': {
        'totalKeywords': len(sorted_words),
        'universalKeywords': len([w for w in sorted_words if len(w[1]['asins']) >= 11]),
        'coreKeywords': len([w for w in sorted_words if len(w[1]['asins']) >= 3]),
        'byTier': {
            'head': len([w for w in sorted_words if (w[1]['samples'][0].get('SearchVolume') or 0) >= 50000]),
            'mid': len([w for w in sorted_words if 10000 <= (w[1]['samples'][0].get('SearchVolume') or 0) < 50000]),
            'long': len([w for w in sorted_words if (w[1]['samples'][0].get('SearchVolume') or 0) < 10000]),
        },
    },
    'keywordsByAsin': {a: len(rows) for a, rows in kw_rows.items()},
    'topKeywords': [
        {
            'keyword': w,
            'coverage': len(word_pool[w]['asins']),
            'searchVolume': word_pool[w]['samples'][0].get('SearchVolume'),
            'cpc': word_pool[w]['samples'][0].get('Cpc'),
            'productCount': word_pool[w]['samples'][0].get('ProductCount'),
            'asins': sorted(word_pool[w]['asins']),
        }
        for w, _ in sorted_words[:100]
    ],
}

(HERE / 'data' / TARGET_ASIN / 'skill-03-keywords.json').write_text(
    json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
print('✅ 已输出 data/B0HF43SC3H/skill-03-keywords.json')
