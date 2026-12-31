"""Production build: preview/ -> site/. Strips the private preview notes, uses clean addresses,
adds the live site's analytics tag, sitemap, robots and Netlify config. Nothing is deployed."""
import re, shutil, pathlib
SRC = pathlib.Path('./preview')
OUT = pathlib.Path('./site')
if OUT.exists(): shutil.rmtree(OUT)
shutil.copytree(SRC, OUT)
(OUT/'review.html').unlink()
shutil.rmtree(OUT/'img'/'review')
GA = '''<script async src="https://www.googletagmanager.com/gtag/js?id=G-95H2SH44RC"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-95H2SH44RC');</script>
'''
def clean_url(href, prefix):
    # relative page link -> site-absolute clean address
    if re.match(r'^(https?:|mailto:|tel:|#|/)', href): return href
    path, _, frag = href.partition('#')
    if path.startswith('../'): path = path[3:]
    elif prefix and not path.startswith(('css/','js/','img/')): pass
    if path.endswith('.html'):
        path = '/' if path == 'index.html' else '/' + path[:-5]
    else:
        path = '/' + path
    return path + ('#' + frag if frag else '')
pages = sorted(OUT.rglob('*.html'))
for f in pages:
    rel = f.relative_to(OUT).as_posix(); prefix = '../' if '/' in rel else ''
    s = f.read_text(encoding='utf-8')
    s = re.sub(r'<div class="preview-bar">.*?</div>\n', '', s, count=1, flags=re.S)
    s = re.sub(r'\s*<span class="rv">.*?</span>', '', s, flags=re.S)
    s = re.sub(r'\s*<div class="rv-box">.*?</div></div>', '', s, flags=re.S)   # boxes end with </ul></div>
    s = re.sub(r'\s*<div class="rv-box">.*?</div>', '', s, flags=re.S)
    s = re.sub(r'<meta name="robots" content="noindex,nofollow">\n', '', s)
    s = re.sub(r'<meta name="claude:search" content="[^"]*">\n', '', s)
    s = s.replace('<link rel="stylesheet" href="css/site.css">', '<link rel="stylesheet" href="/css/site.css">').replace('<link rel="stylesheet" href="../css/site.css">', '<link rel="stylesheet" href="/css/site.css">')
    s = s.replace('<script src="js/site.js" defer></script>', GA + '<script src="/js/site.js" defer></script>').replace('<script src="../js/site.js" defer></script>', GA + '<script src="/js/site.js" defer></script>')
    s = re.sub(r'<script type="module">const h=self\.claude.*?</script>\n', '', s, flags=re.S)   # artifact hot-reload helper
    s = re.sub(r'(href|src)="([^"]+)"', lambda m: f'{m.group(1)}="{clean_url(m.group(2), prefix)}"', s)
    s = re.sub(r'data-inquire="[^"]*"', 'data-inquire="/inquire"', s)
    s = re.sub(r"data-legacy='([^']*)'", lambda m: "data-legacy='" + re.sub(r'"(#[^"]+)": "([a-z-]+)\.html(#[^"]*)?"', lambda n: f'"{n.group(1)}": "/{n.group(2)}{n.group(3) or ""}"', m.group(1)) + "'", s)
    f.write_text(s, encoding='utf-8')
urls = ['/', '/website-design', '/business-launch', '/local-seo', '/pricing', '/work', '/work/ethereal', '/work/bella-mia', '/about', '/journal', '/journal/five-pages-new-business-website', '/journal/local-seo-first-90-days', '/inquire', '/library', '/privacy']
(OUT/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>https://atelierlaunchco.com{u}</loc><lastmod>2026-12-31</lastmod></url>\n' for u in urls) + '</urlset>\n')
(OUT/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: https://atelierlaunchco.com/sitemap.xml\n')
(OUT/'_redirects').write_text('# Old homepage anchors are forwarded in the browser by js/site.js (data-legacy on <html>).\n# Trailing-slash and .html variants of the new pages:\n/index.html / 301\n/*.html /:splat 301\n')
(OUT/'netlify.toml').write_text('[build]\n  publish = "."\n\n[[headers]]\n  for = "/*"\n  [headers.values]\n    X-Frame-Options = "DENY"\n    X-Content-Type-Options = "nosniff"\n    Referrer-Policy = "strict-origin-when-cross-origin"\n')
left = [str(f) for f in pages if re.search(r'preview-bar|class="rv|\.html"|claude:search', f.read_text(encoding='utf-8'))]
print('built', len(pages), 'pages; leftovers:', left)
