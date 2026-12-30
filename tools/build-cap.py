#!/usr/bin/env python3
"""把 docs/公民_會考題_111-115.md 轉成 data/cap.js。題庫更新後重跑一次：python3 tools/build-cap.py"""
import csv, io, json, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
md = (root/'docs/公民_會考題_111-115.md').read_text(encoding='utf-8')
BASE = {'': 0, '1b-': 10, '2a-': 20, '2b-': 30, '3a-': 40, '3b-': 50}   # 和各課資料檔的 no 相同
def ch(path):
    m = re.fullmatch(r'data/(..-)?l0(\d)\.js', path)
    return BASE[m[1] or ''] + int(m[2])
rows = list(csv.DictReader(io.StringIO(re.search(r'```csv\n(.*?)```', md, re.S)[1])))
out = []
for r in rows:
    assert None not in r and r['answer'] in 'ABCD' and 0 < float(r['pass_rate']) < 1, r
    out.append(dict(id=f"{r['year']}-{int(r['q_no'])}", y=int(r['year']), n=int(r['q_no']), ch=ch(r['app_lesson']),
                    t=r['topic_summary'], k=r['key_point'], a=r['answer'], p=float(r['pass_rate']),
                    grp=int('題組' in r['question_type']), fig=int('圖表' in r['question_type'])))
assert len(out) == len({q['id'] for q in out}) == int(re.search(r'question_count: (\d+)', md)[1])
easy = {}                                                            # 第 5 節「容易錯的地方」
for line in md.splitlines():
    c = [x.strip() for x in line.strip('|').split('|')]
    if len(c) == 7 and re.fullmatch(r'`data/.*\.js`', c[6]):
        easy[ch(c[6].strip('`'))] = c[3]
assert len(easy) == 32
js = ('/* 由 tools/build-cap.py 從 docs/公民_會考題_111-115.md 產生，請改 docs 再重跑，不要直接改這裡。\n'
      '   y 年份 n 題號 ch 對應的課 t 考點 k 解題關鍵 a 答案 p 全國通過率 grp 題組 fig 有圖表 */\n'
      'window.CAP=[\n' + ',\n'.join(json.dumps(q, ensure_ascii=False, separators=(',', ':')) for q in out) + '\n];\n'
      '/* 每一課容易錯的地方（整理的，不是官方統計） */\n'
      'window.CAPEASY=' + json.dumps(easy, ensure_ascii=False, indent=1) + ';\n')
(root/'data/cap.js').write_text(js, encoding='utf-8')
print(len(out), '題')
