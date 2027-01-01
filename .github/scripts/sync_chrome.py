"""Puts today's top bar, footer and release number of site.css / site.js into the pages that build_seo.py does not write (the paper pages, the lists of papers, /most-important), and writes q/chrome.js for the
/q/ pages. So a change of the menu needs no full build:  SEO_VER=<build> python3 .github/scripts/sync_chrome.py   (after build_seo.py)"""
import glob, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); os.chdir(HERE + '/../..')
import build_seo as B, build_questions as Q
Q.write_chrome(); n = 0
h, f = B.clean_text(B.header(0, up='/'), 'x/x'), {s: B.clean_text(B.footer(0, up='/', share=s), 'x/x') for s in (False, True)}
for p in glob.glob('exams/**/*.html', recursive=True) + glob.glob('most-important/*.html'):
    s = open(p, encoding='utf-8').read()
    if 'class="sh-nav"' not in s: continue
    t = re.sub(r'<header class="sh">.*?</header>', lambda m: h[h.index('<header'):], s, count=1, flags=re.S)
    t = re.sub(r'<footer class="sf">.*?</footer>', lambda m: f['data-share' in m[0]], t, count=1, flags=re.S); t = re.sub(r'(/[\w./-]+\.(?:css|js|png|json))\?v=\d+', rf'\1?v={B.VER}', t)
    if t != s: open(p, 'w', encoding='utf-8').write(t); n += 1
print(n, 'pages with the new top bar')
