"""사이트 점검. 사용법: python tools/check_site.py .

Static site check: every relative href/src resolves, sw.js FILES exist,
blog is linked from home, and every blog page has the PWA head tags."""
import os, re, sys
from urllib.parse import urlsplit, unquote

root = sys.argv[1]
broken, problems = [], []

def html_files():
    for d, _, fs in os.walk(root):
        if ".git" in d or "docs" in d or "tools" in d:
            continue
        for f in fs:
            if f.endswith(".html"):
                yield os.path.join(d, f)

for path in html_files():
    s = open(path, encoding="utf-8").read()
    for ref in re.findall(r'(?:href|src)="([^"]+)"', s):
        u = urlsplit(ref)
        if u.scheme or ref.startswith(("#", "mailto:", "//")):
            continue
        p = unquote(u.path)
        if not p:
            continue
        target = os.path.normpath(os.path.join(os.path.dirname(path), p))
        if p.endswith("/"):
            target = os.path.join(target, "index.html")
        if not os.path.exists(target):
            broken.append(f"{os.path.relpath(path, root)} -> {ref}")
    if os.path.relpath(path, root).startswith("blog"):
        for need in ('rel="manifest"', 'name="theme-color"', 'rel="apple-touch-icon"', 'app.js"'):
            if need not in s:
                problems.append(f"{os.path.relpath(path, root)} missing {need}")

sw = open(os.path.join(root, "sw.js"), encoding="utf-8").read()
files = re.findall(r'"\./([^"]*)"', sw)
for f in files:
    t = os.path.join(root, f) if f else os.path.join(root, "index.html")
    if f.endswith("/"):
        t = os.path.join(root, f, "index.html")
    if not os.path.exists(t):
        broken.append(f"sw.js FILES -> ./{f}")
blog_pages = [os.path.relpath(p, root).replace(os.sep, "/") for p in html_files() if os.path.relpath(p, root).startswith("blog")]
if not blog_pages:
    problems.append("no blog pages")
for bp in blog_pages:
    if bp not in files and not (bp.endswith("index.html") and bp[:-10] in files):
        problems.append(f"sw.js does not cache {bp}")
if 'CACHE = "ypc-v1"' in sw:
    problems.append("cache version not bumped")
home = open(os.path.join(root, "index.html"), encoding="utf-8").read()
if 'href="blog/"' not in home:
    problems.append("home has no blog link")

for b in broken + problems:
    print("FAIL", b)
print(f"{len(broken)} broken, {len(problems)} problems")

# --- NETWORK page checks ---
net = os.path.join(root, "network", "index.html")
p2 = []
if not os.path.exists(net):
    p2.append("no network page")
else:
    ns = open(net, encoding="utf-8").read()
    for org in ["영남대학교 재활학과", "영산대학교 재활학과", "수성대학교 치료재활학과", "대구중학교", "수성구청", "유치원"]:
        txt = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", ns))
        if org not in txt:
            p2.append(f"network list missing {org}")
    # list must be plain HTML (readable without JS): names inside <ul class="list">
    lst = re.search(r'<div class="list">(.*?)</div>\s*<!--/list-->', ns, re.S)
    if not lst:
        p2.append("network list block missing")
    else:
        for org in ["수성구청", "대구중학교", "유치원"]:
            if org not in re.sub(r"<[^>]+>", " ", lst.group(1)):
                p2.append(f"static list missing {org}")
if 'href="network/"' not in home:
    p2.append("home has no network link")
if '"./network/"' not in sw:
    p2.append("sw.js does not cache network")
if not re.search(r'CACHE = "ypc-v\d+"', sw):
    p2.append("cache version missing")
# --- every section page links to the other three ---
for target in ["blog/", "network/", "store/"]:
    if f'href="{target}"' not in home:
        p2.append(f"home nav/quick links missing {target}")
if home.count('class="go-card"') != 3:
    p2.append("home quick-link cards != 3")
if '"./store/"' not in sw:
    p2.append("sw.js does not cache store")
pages = {"blog/index.html": ["../network/", "../store/"],
         "blog/posts/desk-stretch.html": ["../../network/", "../../store/"],
         "network/index.html": ["../blog/", "../store/"],
         "store/index.html": ["../blog/", "../network/"]}
for pg, need in pages.items():
    fp = os.path.join(root, pg)
    if not os.path.exists(fp):
        p2.append(f"missing {pg}"); continue
    t = open(fp, encoding="utf-8").read()
    for n in need:
        if f'href="{n}"' not in t:
            p2.append(f"{pg} has no link to {n}")
# --- app helpers: every public page loads app.js, sw caches app.js + offline page ---
for pg in ["index.html", "blog/index.html", "blog/posts/desk-stretch.html", "network/index.html", "store/index.html"]:
    fp = os.path.join(root, pg)
    if os.path.exists(fp):
        t = open(fp, encoding="utf-8").read()
        if 'app.js"' not in t:
            p2.append(f"{pg} does not load app.js")
        if "serviceWorker.register" in t:
            p2.append(f"{pg} still registers the service worker inline")
for f in ['"./app.js"', '"./offline.html"']:
    if f not in sw:
        p2.append(f"sw.js does not cache {f}")
if "offline.html" not in sw.split("respondWith")[1] if "respondWith" in sw else True:
    p2.append("sw.js navigation fallback is not offline.html")
for b in p2:
    print("FAIL", b)
print(f"network: {len(p2)} problems")
sys.exit(1 if (broken or problems or p2) else 0)
