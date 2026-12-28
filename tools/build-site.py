#!/usr/bin/env python3
"""產生可放上 GitHub Pages 的網站版（多了 Google 登入）。用法：python3 tools/build-site.py <空資料夾>
只複製網頁需要的檔案，docs/ 的考卷分析與大綱不會放進網站。"""
import hashlib, pathlib, shutil, sys
root = pathlib.Path(__file__).resolve().parent.parent
if len(sys.argv) != 2:
    sys.exit(__doc__)
site = pathlib.Path(sys.argv[1])
if site.exists() and any(site.iterdir()):
    sys.exit(f'{site} 不是空的，請換一個資料夾')
site.mkdir(parents=True, exist_ok=True)
html = (root/'index.html').read_text(encoding='utf-8')
tag = '<script src="js/app.js"></script>'
assert html.count(tag) == 1
# app.js 最後會呼叫 cloudInit()，所以 google.js 要先載入；它只在被呼叫時才用到 app.js 的函式
html = html.replace(tag, '<script src="config.js"></script>\n<script src="js/google.js"></script>\n' + tag)
# index.html 沒有寫文件開頭（claude.ai 會自動補），網站版要自己補上
assert not html.lstrip().lower().startswith('<!doctype') and html.count('</style>') == 1
head, body = html.split('</style>')
# 圖示換了網址就跟著變，瀏覽器才不會一直用暫存的舊圖示
v = hashlib.md5((root/'icons/icon.svg').read_bytes()).hexdigest()[:8]
html = ('<!DOCTYPE html>\n<html lang="zh-Hant">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
        f'<link rel="icon" href="icons/icon-32.png?v={v}" sizes="32x32" type="image/png">\n'
        f'<link rel="icon" href="icons/icon.svg?v={v}" sizes="any" type="image/svg+xml">\n'
        f'<link rel="apple-touch-icon" href="icons/apple-touch-icon.png?v={v}">\n'
        '<style>body{margin:0}</style>\n'
        + head + '</style>\n</head>\n<body>' + body.rstrip() + '\n</body>\n</html>\n')
(site/'index.html').write_text(html, encoding='utf-8')
for d in ('data', 'js', 'icons', 'img'):
    shutil.copytree(root/d, site/d)
shutil.copy(root/'firebase-config.js', site/'config.js')
(site/'.nojekyll').write_text('')
print('site ok', site)
