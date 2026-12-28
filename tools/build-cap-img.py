#!/usr/bin/env python3
"""從會考社會科試題本切出公民題的圖片，放到 img/cap/。需要 pip install pymupdf pillow
用法：python3 tools/build-cap-img.py <放 111.pdf～115.pdf 的資料夾>
試題本來源：111–114 年 https://cap.rcpet.edu.tw/exam/<年>/<年>P_Society.pdf；115 年由會考官網歷屆試題頁連到的雲端硬碟。
輸出：q<年>-<題號>.webp 是題目；g<年>-<第一題>.webp 是題組的選文。data/capimg.js 記錄圖片尺寸和題組選文。"""
import json, pathlib, re, sys
import pymupdf
from PIL import Image
root = pathlib.Path(__file__).resolve().parent.parent
src = pathlib.Path(sys.argv[1]); out = root/'img/cap'; out.mkdir(parents=True, exist_ok=True)
cap = json.loads('[' + re.search(r'window\.CAP=\[\n(.*?)\n\];', (root/'data/cap.js').read_text(encoding='utf-8'), re.S)[1] + ']')
S = 2.2                                      # 每 pt 幾個像素
L, R = 50, 545                               # 版心左右
size, group = {}, {}
dark = lambda im: im.convert('L').point(lambda v: 255 if v < 232 else 0)
def overhang(ink, b, lo, hi):
    """題與題的交界 b 上有圖表跨過去時，回傳 (x0, 上緣, 下緣)（pt）。右側圖表常比題號高，也可能拖到下一題旁邊。"""
    px = lambda v: round(v*S)
    band = ink.crop((px(300-L), px(b-2), ink.width, px(b+1))).getbbox()
    if not band: return None
    x0 = px(300-L)+band[0]
    def left(y0, y1, x0):                    # 圖表往左長到哪裡：中間空白超過 8pt 就停
        c = ink.crop((0, px(y0), ink.width, px(y1))).resize((ink.width, 1), Image.BOX).point(lambda v: 255 if v else 0)
        x, gap = x0, 0
        while x > 0 and gap < px(8):
            x -= 1; gap = 0 if c.getpixel((x, 0)) else gap+1
        return x+gap
    x0 = left(b-2, b+1, x0)
    col = ink.crop((x0, 0, ink.width, ink.height))
    rows = [bool(col.crop((0, y, col.width, y+1)).getbbox()) for y in range(col.height)]
    def walk(y, d, stop):
        gap = 0
        while 0 < y < len(rows)-1 and gap < px(5.5) and (y-stop)*d < 0:
            y += d; gap = 0 if rows[y] else gap+1
        return (y-gap*d)/S
    return x0/S, walk(px(b), -1, px(lo)), walk(px(b), 1, px(hi))
for y in sorted({q['y'] for q in cap}):
    doc = pymupdf.open(src/f'{y}.pdf'); want = 1
    for p in range(1, len(doc)):
        lines = sorted((l['bbox'][1], l['bbox'][0], ''.join(s['text'] for s in l['spans']).strip())
                       for b in doc[p].get_text('dict')['blocks'] for l in b.get('lines', []))
        marks, foot = [], 770
        for top, x, t in lines:
            if top > 735 and re.search('翻頁|背面|試題結束|次頁|下頁', t): foot = min(foot, top-9)
            if x > 70: continue
            g = re.match(r'閱讀下列選文，回答第\s*(\d+)\s*至\s*(\d+)\s*題', t); n = re.match(r'(\d{1,2})\s*[.．]', t)
            if g: marks.append((top-4, 'g', int(g[1]), int(g[2])))
            elif n and int(n[1]) == want: marks.append((top-4, 'q', want, want)); want += 1
            elif re.match('[一二]、', t): marks.append((top-4, 'x', 0, 0))
        pix = doc[p].get_pixmap(matrix=pymupdf.Matrix(S, S), clip=pymupdf.Rect(L, 0, R, foot))
        page = Image.frombytes('RGB', (pix.width, pix.height), pix.samples); ink = dark(page)
        tops = [m[0] for m in marks]+[foot]
        area = [[(0, tops[i], tops[i+1])] for i in range(len(marks))]; cut = [[] for _ in marks]
        for i in range(1, len(marks)):
            o = overhang(ink, tops[i], tops[i-1], tops[i+1])
            if not o: continue
            x, up, down = o; b = tops[i]; nxt = down-b >= b-up      # 圖表大半在哪一題旁邊，就算哪一題的
            print(y, marks[i][2], '圖表跨題', [round(v) for v in o], '歸下一題' if nxt else '歸上一題')
            if nxt: area[i].append((x, up-3, b)); cut[i-1].append((x, up-3, b))
            else: area[i-1].append((x, b, down+3)); cut[i].append((x, b, down+3))
        for i, (top, kind, a, b) in enumerate(marks):
            mine = [q for q in cap if q['y'] == y and a <= q['n'] <= b]
            if kind == 'x' or not mine: continue
            name = f"{kind}{y}-{a}"; im = Image.new('RGB', page.size, 'white')
            box = lambda r: tuple(round(v*S) for v in (r[0], r[1], R-L, r[2]))
            for r in area[i]: im.paste(page.crop(box(r)), box(r)[:2])
            for r in cut[i]: im.paste('white', box(r))
            if i and marks[i-1][1] == 'x': im.paste('white', box((0, top, top+4)))   # 大題標題的殘影
            bb = dark(im).getbbox(); im = im.crop((0, max(0, bb[1]-8), im.width, min(im.height, bb[3]+8)))   # 只裁上下，字才會一樣大
            im.save(out/f'{name}.webp', quality=82, method=6); size[name] = im.size
            if kind == 'g':
                for q in mine: group[q['id']] = name
    assert want == 55, (y, want)
for q in cap:
    assert 'q'+q['id'] in size and bool(q['grp']) == (q['id'] in group), q
(root/'data/capimg.js').write_text('/* 由 tools/build-cap-img.py 產生：原題圖片尺寸、題組選文 */\nwindow.CAPIMG=' + json.dumps(size, separators=(',', ':'))
    + ';\nwindow.CAPGRP=' + json.dumps(group, separators=(',', ':')) + ';\n', encoding='utf-8')
print(len(size), '張', sum(f.stat().st_size for f in out.iterdir())//1024, 'KB')
