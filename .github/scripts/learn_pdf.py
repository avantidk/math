#!/usr/bin/env python3
"""Makes the PDFs of the lectures (owner's order, 30 Dec 2026, v1295): learn/pdf/<chapter>/<topic>-notes.pdf (the whole lecture with every solution), <topic>-dpp.pdf (exactly 4 pages: 3 of questions in ONE column, 1 with the answer key and hints) and <topic>-np-dpp.pdf (Non-PYQs, exactly 2 pages with the answer key): owner's orders, v1297.
Run it after build_seo.py (which writes learn/.prints.json):  python3 .github/scripts/learn_pdf.py [part of a name]
Only a PDF whose text, figures or design changed is made again (fingerprints in learn/pdf.json; FORCE=1 makes all). The pages are drawn with the site's own KaTeX in Chromium (Playwright for Node)."""
import hashlib, http.server, json, os, re, shutil, subprocess, sys, tempfile, threading
from html import escape
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + '/../..')
CSS = r'''
@page{size:A4;margin:21mm 12mm 16mm}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{background:#fff;margin:0;font-size:11.5pt;line-height:1.55;color:#14213d}
.pg .ln-art{border:0;box-shadow:none;padding:0;font-size:11.5pt;line-height:1.55;background:#fff}
.tt{margin:0 0 14px;padding:12.5px 18.5px;border:1.5px solid #000;border-radius:12px;background:#fff;color:#000}.tt small{display:block;font-size:10.5pt;color:#000;font-weight:600}.tt h1{margin:2px 0 0;color:#000;font-size:20pt;line-height:1.25}.tt p{margin:4px 0 0;font-size:10.5pt;color:#1f2937}
.ln-art>h2{margin:20px 0 8px;font-size:15pt;break-after:avoid}.ln-art p{margin:0 0 8px;orphans:3;widows:3}.ln-b h3,.ln-src{break-after:avoid}
.ln-b,.ln-q{margin:12px 0;padding:11px 16px 5px;break-inside:auto}.ln-def,.ln-thm,.ln-note,.ln-trick,.ln-fig,.ln-eq,.qp-opts{break-inside:avoid}.ln-b,.ln-q{-webkit-box-decoration-break:clone;box-decoration-break:clone}
.ln-a{margin:0 0 8px}.ln-a>summary{display:block;border:0!important;background:none!important;padding:0;color:#5b21b6;font-weight:700}.ln-a>div{margin-top:4px;padding:9px 14px;background:#f8f7fd}
.ln-fig{margin:10px auto 14px}.ln-fig img{max-height:230px;width:auto}.qp-fig{max-width:240px;max-height:210px;width:auto;height:auto;display:block;margin:6px auto}.ln-tag{font-size:9pt}
.ln-why{font-size:10.5pt}a{color:#1d4ed8;text-decoration:none}
.dp{font-size:10.5pt;line-height:1.45}.pgx{height:257mm;display:flex;flex-direction:column;justify-content:space-between;break-after:page;overflow:hidden}.pgx:last-child{break-after:auto}
.dp-l{margin:0 0 2.5mm;padding:1px 11px;border:1px solid #14532d;border-radius:7px;font-size:11pt;background:#fff;color:#14532d;break-after:avoid;break-inside:avoid}.dp-l.L2{border-color:#7a3e00;color:#7a3e00}.dp-l.L3{border-color:#8f1d1d;color:#8f1d1d}
.dp-q{display:grid;grid-template-columns:auto minmax(0,1fr);gap:7px;margin:0;break-inside:avoid}.dp-n{color:#0c1a3d}.dp-q .qp-q{margin:0;font-size:10.5pt;line-height:1.45;padding:0}.dp-m{color:#5b21b6;font-style:normal;font-weight:600}.dp-q .qp-opts{margin:4px 0 0;gap:2px 10px}.dp-q .qp-opt{padding:0;border:0;background:none;font-size:10.5pt;line-height:1.4;min-height:0;gap:6px;display:flex;align-items:baseline}.dp-q .qp-opt b{background:none;color:#0c1a3d;width:auto;height:auto;min-width:0;padding:0;border:0;font-size:11pt}.dp-q .qp-opt b{white-space:nowrap;display:block;flex:none}.dp-q .qp-opt b:after{content:")"}
.ln-art .qp-q,.ln-art .qp-s,.ln-art .qp-opt{font-size:11.5pt;line-height:1.55}.ln-art .qp-opt{padding:4px 10px;min-height:0}
.dp-src{display:block;margin-top:2px;line-height:1.3;font-size:8.5pt;color:#64748b!important}.dp-q .qp-fig{max-width:190px;max-height:150px;margin:4px auto}
.dp-k{break-inside:avoid}.dp-k h2,.dp-h h2{margin:0 0 5px;font-size:12.5pt;line-height:1.3;color:#0c1a3d}.dp-k table{width:100%;border-collapse:collapse;table-layout:fixed;margin:0 0 4px}.dp-k td,.dp-k th{border:1px solid #94a3b8;padding:2px 5px;text-align:center;font-size:10.5pt;line-height:1.4}.dp-k th{background:#eaf0ff;color:#0c1a3d}.dp-k .lg{table-layout:auto}.dp-k .lg td{text-align:left}.dp-k .lg th{width:38px}.dp-k .two{display:grid;grid-template-columns:1fr 1fr;gap:0 6mm;align-items:start}
.hk{justify-content:flex-start;gap:5mm}.dp-h{flex:1;display:flex;flex-direction:column;min-height:0}.dp-h ol{flex:1;display:flex;flex-direction:column;justify-content:space-between;list-style:none;margin:0;padding:0}.dp-h li{display:grid;grid-template-columns:24px minmax(0,1fr);gap:4px;padding:0 0 1px;border-bottom:1px solid #e2e8f0;font-size:10.5pt;line-height:1.4}.dp-h li b{color:#0c1a3d}.dp-h .katex{font-size:1.04em}.dp-h .katex .base{margin:.1em 0!important}.dp-q .qp-opts{align-items:baseline}
.dp-x{margin:0;font-size:9pt;line-height:1.35;color:#64748b}'''
JS = r'''
const { chromium } = require('playwright'); const fs = require('fs'); const [,, list, port] = process.argv; const jobs = JSON.parse(fs.readFileSync(list));
const logo = 'data:image/png;base64,' + fs.readFileSync('img/ankit-logo-light.png').toString('base64'); const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
(async () => {
  const b = await chromium.launch(); let bad = 0;
  await Promise.all([0, 1, 2, 3].map(async () => {
    const p = await b.newPage({ viewport: { width: 703, height: 1000 } }); const err = []; p.on('pageerror', e => err.push(String(e))); let j;
    while ((j = jobs.shift())) {
      err.length = 0; await p.goto(`http://127.0.0.1:${port}/__p/${j.file}`, { waitUntil: 'load' });
      const r = await p.evaluate(async () => { const sm = [];
        const M = { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false, strict: 'ignore', trust: false };
        document.querySelectorAll('details').forEach(d => { d.open = true; }); document.querySelectorAll('img').forEach(i => { i.loading = 'eager'; });
        document.querySelectorAll('.qp-s').forEach(e => { e.innerHTML = AvantiMathFit.lines(e.innerHTML.replace(/<br\s*\/?>/g, '\n')).replace(/\n/g, '<br>'); });
        document.querySelectorAll('.qp-q,.qp-s,.qp-opt,.qp-ans,.ln-art>h2,.ln-art>p,.ln-art>ul,.ln-art>ol,.ln-eq,.ln-b,.ln-fig figcaption,.dp-k,.dp-q,.dp-h').forEach(e => renderMathInElement(e, M));
        await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => { throw new Error('picture ' + i.src); })));
        AvantiOpts.layoutAll(document.body); AvantiMathFit.fit(document.body); await new Promise(r => setTimeout(r, 250)); await document.fonts.ready; AvantiOpts.layoutAll(document.body);
        for (const g of document.querySelectorAll('.pgx')) {   // the last fit: a page that is a little too full is made a little smaller, the hints fill their page
          const full = () => { const b = g.getBoundingClientRect().bottom + 1, x = g.querySelector('.dp-x'), l = g.querySelector('.dp-h li:last-child'); return (x && l.getBoundingClientRect().bottom > x.getBoundingClientRect().top - 2) || [...g.querySelectorAll('.dp-w,.dp-k,.dp-h li,.dp-x')].some(e => e.getBoundingClientRect().bottom > b) || g.scrollHeight > g.clientHeight + 1; };
          let z = g.classList.contains('hk') ? 1.12 : 1; const set = () => [...g.children].forEach(e => { if (!e.classList.contains('tt')) e.style.zoom = z; }); set();
          while (full() && z > .8) { z -= .01; set(); } if (z < .85) sm.push(+z.toFixed(2)); if (full()) sm.push('FULL');
        }
        const W = document.body.clientWidth, over = [...document.querySelectorAll('.katex-html,.qp-opt,.dp-q')].filter(e => { const x = e.getBoundingClientRect(); return x.width && x.right > W + 3; }).length;
        return { sm: sm.join(), over, err: document.querySelectorAll('.katex-error').length, raw: /\\\(|\\\[|\\frac/.test(document.body.innerText) };
      });
      if (r.sm || r.over || r.err || r.raw || err.length) { bad++; console.log('CHECK', j.pdf, JSON.stringify(r), err.join(' ')); }
      const st = 'font-family:Arial,sans-serif;font-size:8.5px;color:#475569;width:100%;margin:0 12mm;display:flex;justify-content:space-between;align-items:center;';
      fs.mkdirSync(j.pdf.replace(/\/[^/]*$/, ''), { recursive: true });
      const out = await p.pdf({ path: j.pdf, format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true,
        headerTemplate: `<div style="${st}border-bottom:1px solid #cbd5e1;padding-bottom:5px"><img src="${logo}" style="height:26px"><span>${esc(j.head)}</span></div>`,
        footerTemplate: `<div style="${st}"><span>unkganit.com/${esc(j.url)}</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>` });
      const n = (out.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length; if (j.pages && n !== j.pages) { bad++; console.log('CHECK', j.pdf, 'has', n, 'pages, not', j.pages); }
    }
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})();'''
sys.path.insert(0, HERE)
from build_learn import tag, text, dq
def key(rows):
    """The answer key in the house standard: 10 answers in a row, the number in a shaded strip above; long answers in a "number | answer" table."""
    plain = lambda a: re.sub(r'\^\\circ|\\(frac|sqrt|left|right)|[\\(){}$ ]', '', a); short = [r for r in rows if len(plain(r[1]).replace(',', '')) <= 5 and not re.search('[=<>]', plain(r[1]))]; lg = [r for r in rows if r not in short]; o = ''
    cell = lambda a: a if '\\(' in a or '<' in a else escape(a)
    for i in range(0, len(short), 10):
        c = short[i:i + 10]; pad = 10 - len(c) if i else 0
        o += '<table><tr>' + ''.join(f'<th>{n}</th>' for n, _ in c) + '<th></th>' * pad + '</tr><tr>' + ''.join(f'<td>{cell(a)}</td>' for _, a in c) + '<td></td>' * pad + '</tr></table>'
    if lg:
        h = (len(lg) + 1) // 2; t = lambda rs: '<table class="lg">' + ''.join(f'<tr><th>{n}</th><td>{cell(a)}</td></tr>' for n, a in rs) + '</table>'
        o += f'<div class="two">{t(lg[:h])}{t(lg[h:]) if lg[h:] else ""}</div>'
    return f'<section class="dp-k"><h2>Answer key</h2>{o}</section>'
def measure(items):
    """The printed height (mm) of DPP questions {key: row of dpp.json}, for learn_dpp.py."""
    man = json.load(open(f'{HERE}/q-manifest.json', encoding='utf-8')); so = {}
    for sl, r in man.items(): so[r['id']] = sl; so['label', r['id']] = r['cp']
    ks = list(items); tmp = tempfile.mkdtemp(prefix='learnms'); open(tmp + '/print.css', 'w').write(CSS); h = ''
    for k in ks: q, a, src = dq(None, items[k], so); h += f'<section class="dp-q"><b class="dp-n">22.</b><div>{q}{src}</div></section>'
    open(tmp + '/m.html', 'w', encoding='utf-8').write(HEAD.replace('@T', 'measure') + f'<main class="dp">{h}</main>')
    js = JS[:JS.index('const logo')].replace('const jobs = JSON.parse(fs.readFileSync(list));', '') + '''(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 703, height: 1000 } }); await p.goto(`http://127.0.0.1:${port}/__p/m.html`, { waitUntil: 'load' }); await p.emulateMedia({ media: 'print' });
      const r = await p.evaluate(async () => {''' + JS[JS.index('const M = {'):JS.index('for (const g of document')] + '''return [...document.querySelectorAll('.dp-q')].map(e => e.getBoundingClientRect().height); }); fs.writeFileSync(list, JSON.stringify(r)); await b.close(); })();'''
    open(tmp + '/m.js', 'w').write(js); sv = serve(tmp); r = subprocess.run(['node', tmp + '/m.js', tmp + '/out.json', str(sv.server_port)]).returncode; sv.shutdown()
    if r: raise SystemExit('measure failed')
    v = json.load(open(tmp + '/out.json')); shutil.rmtree(tmp); assert len(v) == len(ks); return {k: x / 96 * 25.4 for k, x in zip(ks, v)}
def serve(tmp):
    class H(http.server.SimpleHTTPRequestHandler):
        def translate_path(s, p): p = p.split('?')[0]; return tmp + p[4:] if p.startswith('/__p/') else ROOT + p
        def log_message(s, *a): pass
    sv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=sv.serve_forever, daemon=True).start(); return sv
HEAD = '<!doctype html><html lang="en"><meta charset="utf-8"><title>@T</title><link rel="stylesheet" href="/katex-q.css"><link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/__p/print.css">' + ''.join(f'<script src="/{s}"></script>' for s in ('vendor/katex-0.16.22.min.js', 'vendor/katex-auto-render-0.16.22.min.js', 'mathfit.js', 'opts.js')) + '<body class="pg">'
def page(x):
    np = x['kind'] == 'np-dpp'; head = HEAD.replace('@T', escape(f'{x["name"]} | {x["chapter"]} | {"Notes" if x["kind"] == "notes" else "Non-PYQs DPP" if np else "PYQs DPP"}'))
    if x['kind'] == 'notes':
        h = re.sub(r'<summary>Show (answer and )?solution</summary>', '<summary>Solution</summary>', x['html']).replace('href="/', 'href="https://unkganit.com/')
        return head + f'<header class="tt"><small>{escape(x["chapter"])} &middot; Lecture {x["no"]} of {x["of"]}</small><h1>{escape(x["name"])}</h1><p>Class notes for {x.get("for", "JEE Main and JEE Advanced")}</p></header><main class="ln-art">{h}</main>'
    pages, k, hs = x['html']; lv = ', '.join(f'{v} {w}' for v, w in zip(x['levels'], ('easy', 'medium', 'a bit tough')) if v); t = 'Practice questions (Non-PYQs)' if np else x.get('past', 'Past questions, mainly JEE Main and JEE Advanced')
    top = (f'<header class="tt"><small>{escape(x["chapter"])} &middot; {"Non-PYQs DPP" if np else "PYQs DPP"} &middot; Lecture {x["no"]} &middot; {t}</small><h1>{escape(x["name"])}</h1><p>{len(k)} questions: {lv} &middot; Suggested time: {round(len(k) * 3 / 5) * 5} minutes &middot; Answer key{"" if np else " and hints"} on the last page</p></header>')
    o = [f'<section class="pgx">{top if n == 0 else ""}{q}{key(k) if np and n == len(pages) - 1 else ""}</section>' for n, q in enumerate(pages)]
    if hs: o.append(f'<section class="pgx hk">{key(k)}<div class="dp-h"><h2>Hints</h2><ol>' + ''.join(f'<li><b>{n}.</b><span>{h}</span></li>' for n, h in hs) + '</ol></div><p class="dp-x">' + ('The name of an IIT JAM, CSIR-NET or GATE paper under a question opens its step-by-step solution on unkganit.com.' if 'CUET-PG' in x.get('for', '') else 'The name of the paper under a question opens its step-by-step solution on unkganit.com.') + '</p></section>')
    return head + f'<main class="dp">{"".join(o)}</main>'
def main():
    os.chdir(ROOT); P = json.load(open(f'{HERE}/learn/.prints.json', encoding='utf-8')); f = f'{HERE}/learn/pdf.json'; old = json.load(open(f)) if os.path.exists(f) else {}; new = {}; jobs = []
    want = {x['pdf'] for x in P}; base = hashlib.sha1((CSS + JS + open(f'{HERE}/build_learn.py').read().split('def dq(')[1].split('def build(')[0]).encode()).hexdigest()
    tmp = tempfile.mkdtemp(prefix='learnpdf'); open(tmp + '/print.css', 'w').write(CSS); open(tmp + '/run.js', 'w').write(JS)
    for n, x in enumerate(P):
        h = page(x); g = hashlib.sha1(base.encode()); g.update(re.sub(r'\?v=\d+', '', h).encode())
        for u in sorted(set(re.findall(r'src="(/(?:img|q)/[^"?]+)', h))): g.update(open(ROOT + u, 'rb').read())
        new[x['pdf']] = g.hexdigest()[:16]
        if os.path.exists(x['pdf']) and old.get(x['pdf']) == new[x['pdf']] and not os.environ.get('FORCE') or len(sys.argv) > 1 and sys.argv[1] not in x['pdf']:
            if old.get(x['pdf']) != new[x['pdf']]: new[x['pdf']] = old.get(x['pdf'], '')
            continue
        open(f'{tmp}/{n}.html', 'w', encoding='utf-8').write(h); jobs.append({'file': f'{n}.html', 'pdf': x['pdf'], 'url': x['url'], 'pages': {'dpp': 4, 'np-dpp': 2, 'notes': 0, **x.get('pages', {})}[x['kind']], 'head': f'{x["chapter"]}: {x["name"]}' + {'dpp': ' (PYQs DPP)', 'np-dpp': ' (Non-PYQs DPP)', 'notes': f' (Lecture {x["no"]})'}[x['kind']]})
    r = 0
    if jobs:
        sv = serve(tmp)
        json.dump(jobs, open(tmp + '/jobs.json', 'w')); r = subprocess.run(['node', tmp + '/run.js', tmp + '/jobs.json', str(sv.server_port)]).returncode; sv.shutdown()
    for d, _, fs in os.walk('learn/pdf'):
        for x in fs:
            if os.path.relpath(os.path.join(d, x), '.') not in want: os.remove(os.path.join(d, x))   # a lecture that was renamed
    json.dump(new, open(f, 'w'), indent=0); shutil.rmtree(tmp); print(f'{len(jobs)} of {len(P)} PDFs made'); sys.exit(r)
if __name__ == '__main__': main()
