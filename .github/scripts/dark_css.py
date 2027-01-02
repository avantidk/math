"""The dark look of the public pages (owner's order, 1 Jan 2027). Makes the block between the DARK marks at the end of site.css, games/games.css and free.css from the light rules
above it, so a new light rule never needs a second, hand-written dark one: run `python3 .github/scripts/dark_css.py` after every change of these files (build_seo.py does it too).
It works by use: light surfaces become dark, dark words become light, thin lines become dim; dark and coloured surfaces (headings, buttons, gold) stay, with their words.
What the rules below cannot know is corrected by hand in site-dark-extra (EXTRA). Only on the screen: prints and PDFs are always light. A printed paper (.pq-sheet, .pq-a4) stays white."""
import re, colorsys, sys, os
MARK = '/* ===== DARK, made by .github/scripts/dark_css.py: never edit below this line ===== */'
H = 'html[data-theme="dark"]'
VARS = {}
NAMED = {'white': '#ffffff', 'black': '#000000', 'red': '#ff0000'}
COL = re.compile(r'#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|var\(--(?![ckl]\))[\w-]+\)|\b(?:white|black|red)\b')
def rgb(c):
    c = c.strip()
    if c.startswith('var('):
        v = VARS.get(c[4:-1]); return rgb(v) if v else None
    c = NAMED.get(c, c)
    if c[0] == '#':
        h = c[1:]; h = ''.join(x * 2 for x in h) if len(h) < 6 else h
        return [int(h[i:i + 2], 16) for i in (0, 2, 4)] + [int(h[6:8], 16) / 255 if len(h) == 8 else 1]
    p = [x for x in re.split(r'[,\s/]+', c[c.index('(') + 1:-1]) if x]
    return [float(x) for x in p[:3]] + [float(p[3].rstrip('%')) if len(p) > 3 else 1]
def hls(c): return colorsys.rgb_to_hls(*[x / 255 for x in c[:3]])
def out(h, l, s, a=1):
    r = [round(255 * x) for x in colorsys.hls_to_rgb(h, l, s)]
    return '#%02x%02x%02x' % tuple(r) if a >= 1 else 'rgba(%d,%d,%d,%s)' % (*r, ('%.3f' % a).rstrip('0').rstrip('.'))
def chroma(c): return (max(c[:3]) - min(c[:3])) / 255
def surface(m):
    c = rgb(m)
    if not c: return m
    h, l, s = hls(c)
    if l < .8 or c[3] < .5: return m if not m.startswith('var') else out(h, l, s, c[3])
    k = chroma(c)
    if k < .012: return out(.617, .137, .40, c[3])              # white
    if .55 < h < .70: return out(.617, min(.13 + (1 - l) * .9, .27), .40, c[3])   # the bluish greys of the site
    return out(h, min(.13 + k * .22, .2), .42, c[3])              # a pale colour: the same colour, dark
def ink(m):
    c = rgb(m)
    if not c: return m
    h, l, s = hls(c)
    if c[3] < .999 and l > .7: return m
    if l >= .72: return out(h, l, s, c[3])
    if l < .30 and chroma(c) < .35: return out(.617, .91 - l * .25, .45, c[3])
    return out(h, max(.72, min(.84, 1.05 - l * .62)), min(s, .8), c[3])
def line(m):
    c = rgb(m)
    if not c: return m
    h, l, s = hls(c)
    if c[3] < .6: return m
    if l >= .70: return out(h if chroma(c) > .02 else .617, .27, min(s, .32), c[3])
    if l < .32: return out(h, .62, min(s, .5), c[3])
    return out(h, l, s, c[3])
def isdark(v):
    """True when a background stays as it is (dark, gold, coloured): then the words on it stay too."""
    cs = [rgb(x) for x in COL.findall(v)]; cs = [c for c in cs if c and c[3] >= .5]
    return bool(cs) and not all(hls(c)[1] >= .8 for c in cs)
def decls(body):
    d, o, depth, cur = [], [], 0, ''
    for ch in body:
        if ch == '(': depth += 1
        if ch == ')': depth -= 1
        if ch == ';' and not depth: d.append(cur); cur = ''
        else: cur += ch
    d.append(cur); d = [x.split(':', 1) for x in d if ':' in x]; d = [(a.strip().lower(), b.strip()) for a, b in d]
    bg = next((v for p, v in reversed(d) if p in ('background', 'background-color', 'background-image') and COL.search(v)), ''); keep = isdark(bg)
    sub = lambda f, v: COL.sub(lambda m: f(m[0]), v)
    for p, v in d:
        imp = ' !important' if '!important' in v else ''; w = v.replace('!important', '').strip()
        if p in ('background', 'background-color'):
            if 'gradient' in w or 'url(' in w:
                if 'url(' in w and 'gradient' not in w and not COL.search(w): continue
                o.append(f'background-image:{re.sub(r"(\)) +[^,()]*$", r"\1", w if isdark(w) else sub(surface, w))}{imp}')
                if re.search(r'\)\s*,?\s*(#[0-9a-f]{3,6}|var\(--[\w-]+\))$', w): o[-1] = f'background:{w if isdark(w) else sub(surface, w)}{imp}'
            else:
                m = COL.search(w); o.append(f'background-color:{surface(m[0]) if m else ("transparent" if w in ("none", "0", "0 0", "transparent") else w)}{imp}')
        elif p == 'background-image' and COL.search(w): o.append(f'{p}:{w if isdark(w) else sub(surface, w)}{imp}')
        elif p in ('color', 'caret-color', '-webkit-text-fill-color', 'fill', 'stroke', 'text-decoration-color'):
            if not COL.search(w): o.append(f'{p}:{w}{imp}'); continue
            if p in ('fill', 'stroke') and rgb(COL.search(w)[0]) and hls(rgb(COL.search(w)[0]))[1] > .82: o.append(f'{p}:{line(COL.search(w)[0])}{imp}')
            else: o.append(f'{p}:{sub(lambda m: (out(*hls(rgb(m))) if rgb(m) and rgb(m)[3] >= 1 else m) if keep else ink(m), w)}{imp}')
        elif re.match(r'(border|outline|column-rule)(-(top|right|bottom|left|block|inline)(-(start|end))?)?(-color)?$', p):
            m = COL.search(w)
            if m: o.append(f'{p if p.endswith("color") else p + "-color"}:{sub(line, w) if p.endswith("color") else line(m[0])}{imp}')
        elif p == 'box-shadow' and COL.search(w):
            n = sub(lambda m: m if not rgb(m) or rgb(m)[3] < .6 else line(m), w)
            if n != w: o.append(f'{p}:{n}{imp}')
        elif p.startswith('--') and COL.fullmatch(w) and rgb(w): VARS[p] = w
    return ';'.join(o)
def rules(css, skip):
    o, i, n = [], 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0: break
        sel = css[i:j].strip(); sel = sel.split(';')[-1].strip(); k, depth = j + 1, 1
        while depth: depth += {'{': 1, '}': -1}.get(css[k], 0); k += 1
        body = css[j + 1:k - 1]; i = k
        if sel.startswith('@'):
            if re.match(r'@(font-face|keyframes|-webkit-keyframes|page)', sel) or 'print' in sel: continue
            r = rules(body, skip)
            if r: o.append(f'{sel}{{{r}}}')
            continue
        d = decls(body)
        if not d: continue
        ss = []
        for s in re.split(r',(?![^()]*\))', sel):
            s = s.strip()
            if skip.search(s) or '::-webkit-scrollbar' in s: continue
            if s in (':root', 'html'): continue
            last = re.split(r'[\s>+~]+', s)[-1]
            if re.match(r'^[a-z][a-z0-9]*(:[\w-]+(\([^)]*\))?)*$', last) and s.startswith(('.pg', '.site', '.an-', '.qp-')): s = re.sub(r'(::[\w-]+)?$', r':not(.pq-sheet *,.pq-a4 *)\1', s, count=1)
            ss.append(re.sub(r'^html(?=[.\[:])', H, s) if re.match(r'html[.\[:]', s) else H + ' ' + s if not s.startswith(':root') else H + s[5:])
        if ss: o.append(f'{",".join(ss)}{{{d}}}')
    return '\n'.join(o)
EXTRA = {'site.css': '''H{color-scheme:dark;background:#0c1322}
H body,H .site{background-color:#0c1322}
H .pq-sheet,H .pq-a4{background:#fff;color:#111;color-scheme:light}
H .qp-fig,H .ln-fig img,H .qp-q img,H .qp-s img,H .qp-opt img,H .fpt img.fig{background:#fff;border-radius:8px;padding:6px;box-sizing:border-box}
H .clock{background-image:linear-gradient(180deg,#0c1322,#12235a 60%,#0c1322)}
H .mbox-g a small{color:#4a3a05}
H .c1{--c:#3f68dd;--k:#17234a;--l:#33488c}H .c2{--c:#1f8a57;--k:#12302a;--l:#2a5c49}H .c3{--c:#b06a10;--k:#33280f;--l:#6a5222}H .c4{--c:#7d4bc6;--k:#271d42;--l:#4f3c82}H .c5{--c:#c92d6b;--k:#3a1a2c;--l:#6e3352}H .ln-ph h3 small{color:#cfd8ed}
H .ln-abf,H .ln-cont .ln-lc>.ln-th{background-color:#fff}
H .know-g,H .know-g b{color:#0c1a3d}H .know-g span{color:#4a3a0c}H .know-g .know-btn{background-color:#0c1a3d}
H .sim-f{background-color:#fff}
H .sh-logo img,H .lm-logo{content:url(/img/ankit-logo-dark-sm.png)}
'''}
def make(path):
    global VARS
    s = open(path, encoding='utf-8').read(); light = s.split('\n' + MARK)[0].rstrip('\n'); c = re.sub(r'/\*.*?\*/', '', light, flags=re.S)
    if path == 'site.css': VARS.clear(); VARS.update({m[1]: m[2].strip() for m in re.finditer(r'(--[\w-]+)\s*:\s*([^;}]+)', re.search(r':root\{[^}]*\}', c)[0])})
    d = rules(c, re.compile(r'\.pq-(?!wrap|bar|side|lt|more|pn|an|tp|vh|hint|alt)|print'))
    new = light + '\n' + MARK + '\n@media screen{\n' + d + '\n' + re.sub(r'(?m)(?<![\w-])H(?=[ {])', H, EXTRA.get(path, '')) + '}\n'
    if new != s: open(path, 'w', encoding='utf-8').write(new)
    return len(new) - len(light)
def main(): return [(p, make(p)) for p in ('site.css', 'games/games.css', 'free.css')]
if __name__ == '__main__': os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); print(main())
