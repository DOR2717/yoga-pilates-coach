"""sitemap.xml 만들기. 사용법 (저장소 맨 위 폴더에서):  python tools/make_sitemap.py .

공개 페이지(offline.html 제외)를 찾아 sitemap.xml 을 다시 만듭니다.
블로그 글을 추가한 뒤 make_blog.py 다음에 실행하세요."""
import os, sys
BASE = "https://dor2717.github.io/yoga-pilates-coach/"
root = sys.argv[1]
urls = []
for d, _, fs in os.walk(root):
    if any(x in d for x in (".git", "docs", "tools", "icons")):
        continue
    for f in fs:
        if not f.endswith(".html") or f == "offline.html":
            continue
        rel = os.path.relpath(os.path.join(d, f), root).replace(os.sep, "/")
        urls.append(BASE + ("" if rel == "index.html" else rel[:-10] if rel.endswith("/index.html") else rel))
urls.sort(key=lambda u: (u.count("/"), u))
out = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
out += "".join(f"  <url><loc>{u}</loc></url>\n" for u in urls) + "</urlset>\n"
open(os.path.join(root, "sitemap.xml"), "w", encoding="utf-8").write(out)
print(f"sitemap.xml: {len(urls)} urls")
