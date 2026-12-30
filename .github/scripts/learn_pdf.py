#!/usr/bin/env python3
"""Makes the PDFs of the lectures (owner's order, 30 Dec 2026, v1295): learn/pdf/<chapter>/<topic>-notes.pdf (the whole lecture with every solution) and <topic>-dpp.pdf (20 questions, two columns, answer key).
Run it after build_seo.py (which writes learn/.prints.json):  python3 .github/scripts/learn_pdf.py [part of a name]
Only a PDF whose text, figures or design changed is made again (fingerprints in learn/pdf.json; FORCE=1 makes all). The pages are drawn with the site's own KaTeX in Chromium (Playwright for Node)."""
import hashlib, http.server, json, os, re, shutil, subprocess, sys, tempfile, threading
from html import escape
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + '/../..')
CSS = r'''
@page{size:A4;margin:21mm 12mm 16mm}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{background:#fff;margin:0;font-size:11.5pt;line-height:1.55;color:#14213d}
.pg .ln-art{border:0;box-shadow:none;padding:0;font-size:11.5pt;line-height:1.55;background:#fff}
.tt{margin:0 0 14px;padding:14px 20px;border-radius:12px;background:#0c1a3d;color:#fff}.tt small{display:block;font-size:10.5pt;color:#ffd05c;font-weight:600}.tt h1{margin:2px 0 0;color:#fff;font-size:20pt;line-height:1.25}.tt p{margin:4px 0 0;font-size:10.5pt;color:#dbe4ff}
.ln-art>h2{margin:20px 0 8px;font-size:15pt;break-after:avoid}.ln-art p{margin:0 0 8px;orphans:3;widows:3}.ln-b h3,.ln-src{break-after:avoid}
.ln-b,.ln-q{margin:12px 0;padding:11px 16px 5px;break-inside:auto}.ln-def,.ln-thm,.ln-note,.ln-trick,.ln-fig,.ln-eq,.qp-opts{break-inside:avoid}.ln-b,.ln-q{-webkit-box-decoration-break:clone;box-decoration-break:clone}
.ln-a{margin:0 0 8px}.ln-a>summary{display:block;border:0!important;background:none!important;padding:0;color:#5b21b6;font-weight:700}.ln-a>div{margin-top:4px;padding:9px 14px;background:#f8f7fd}
.ln-fig{margin:10px auto 14px}.ln-fig img{max-height:230px;width:auto}.qp-fig{max-width:240px;max-height:210px;width:auto;height:auto;display:block;margin:6px auto}.ln-tag{font-size:9pt}
.ln-why{font-size:10.5pt}a{color:#1d4ed8;text-decoration:none}
.dp{font-size:11pt;line-height:1.5}.dp-c{columns:2;column-gap:9mm;column-rule:1px solid #cbd5e1}.dp-l{margin:2px 0 8px;padding:3px 12px;border-radius:7px;font-size:11pt;background:#e8f7ee;color:#14532d;break-after:avoid;break-inside:avoid}.dp-l.L2{background:#fff0d6;color:#7a3e00}.dp-l.L3{background:#fde8e8;color:#8f1d1d}
.dp-q{display:grid;grid-template-columns:auto minmax(0,1fr);gap:7px;margin:0 0 13px;break-inside:avoid}.dp-n{color:#0c1a3d}.dp-q .qp-q{margin:0;font-size:11pt;line-height:1.5;padding:0}.dp-q .qp-opts{margin:4px 0 0;gap:2px 10px}.dp-q .qp-opt{padding:0;border:0;background:none;font-size:11pt;min-height:0;gap:6px;display:flex;align-items:baseline}.dp-q .qp-opt b{background:none;color:#0c1a3d;width:auto;height:auto;min-width:0;padding:0;border:0;font-size:11pt}.dp-q .qp-opt b{white-space:nowrap;display:block;flex:none}.dp-q .qp-opt b:after{content:")"}
.ln-art .qp-q,.ln-art .qp-s,.ln-art .qp-opt{font-size:11.5pt;line-height:1.55}.ln-art .qp-opt{padding:4px 10px;min-height:0}
.dp-src{display:block;margin-top:3px;font-size:8.5pt;color:#64748b!important}.dp-q .qp-fig{max-width:190px;max-height:160px}
.dp-k{margin-top:14px;break-inside:avoid}.dp-k h2{margin:0 0 8px;font-size:13pt}.dp-k table{width:100%;border-collapse:collapse;table-layout:fixed}.dp-k td,.dp-k th{border:1px solid #94a3b8;padding:4px 6px;text-align:center;font-size:11pt}.dp-k th{background:#eaf0ff;color:#0c1a3d}.dp-k .lg{margin-top:10px;table-layout:auto}.dp-k .lg td{text-align:left}.dp-k .lg th{width:44px}.dp-k .two{display:grid;grid-template-columns:1fr 1fr;gap:0 9mm;align-items:start}
.dp-x{margin:12px 0 0;font-size:9.5pt;color:#64748b}'''
JS = r'''
const { chromium } = require('playwright'); const fs = require('fs'); const [,, list, port] = process.argv; const jobs = JSON.parse(fs.readFileSync(list));
const logo = 'data:image/png;base64,' + fs.readFileSync('img/ankit-logo-light.png').toString('base64'); const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
(async () => {
  const b = await chromium.launch(); let bad = 0;
  await Promise.all([0, 1, 2, 3].map(async () => {
    const p = await b.newPage({ viewport: { width: 703, height: 1000 } }); const err = []; p.on('pageerror', e => err.push(String(e))); let j;
    while ((j = jobs.shift())) {
      err.length = 0; await p.goto(`http://127.0.0.1:${port}/__p/${j.file}`, { waitUntil: 'load' });
      const r = await p.evaluate(async () => {
        const M = { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false, strict: 'ignore', trust: false };
        document.querySelectorAll('details').forEach(d => { d.open = true; }); document.querySelectorAll('img').forEach(i => { i.loading = 'eager'; });
        document.querySelectorAll('.qp-s').forEach(e => { e.innerHTML = AvantiMathFit.lines(e.innerHTML.replace(/<br\s*\/?>/g, '\n')).replace(/\n/g, '<br>'); });
        document.querySelectorAll('.qp-q,.qp-s,.qp-opt,.qp-ans,.ln-art>h2,.ln-art>p,.ln-art>ul,.ln-art>ol,.ln-eq,.ln-b,.ln-fig figcaption,.dp-k,.dp-q').forEach(e => renderMathInElement(e, M));
        await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => { throw new Error('picture ' + i.src); })));
        AvantiOpts.layoutAll(document.body); AvantiMathFit.fit(document.body); await new Promise(r => setTimeout(r, 250)); await document.fonts.ready; AvantiOpts.layoutAll(document.body);
        const W = document.body.clientWidth, over = [...document.querySelectorAll('.katex-html,.qp-opt,.dp-q')].filter(e => { const x = e.getBoundingClientRect(); return x.width && x.right > W + 3; }).length;
        return { over, err: document.querySelectorAll('.katex-error').length, raw: /\\\(|\\\[|\\frac/.test(document.body.innerText) };
      });
      if (r.over || r.err || r.raw || err.length) { bad++; console.log('CHECK', j.pdf, JSON.stringify(r), err.join(' ')); }
      const st = 'font-family:Arial,sans-serif;font-size:8.5px;color:#475569;width:100%;margin:0 12mm;display:flex;justify-content:space-between;align-items:center;';
      fs.mkdirSync(j.pdf.replace(/\/[^/]*$/, ''), { recursive: true });
      await p.pdf({ path: j.pdf, format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true,
        headerTemplate: `<div style="${st}border-bottom:1px solid #cbd5e1;padding-bottom:5px"><img src="${logo}" style="height:26px;background:#0c1a3d;border-radius:5px;padding:2px 7px"><span>${esc(j.head)}</span></div>`,
        footerTemplate: `<div style="${st}"><span>unkganit.com/${esc(j.url)}</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>` });
    }
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})();'''
sys.path.insert(0, HERE)
from build_learn import tag, text
def key(rows):
    """The answer key in the house standard: 10 answers in a row, the number in a shaded strip above; long answers in a "number | answer" table."""
    plain = lambda a: re.sub(r'\\(frac|sqrt|left|right)|[\\(){}$ ]', '', a); short = [r for r in rows if len(plain(r[1])) <= 5 and not re.search('[=<>]', plain(r[1]))]; lg = [r for r in rows if r not in short]; o = ''
    cell = lambda a: a if '\\(' in a or '<' in a else escape(a)
    for i in range(0, len(short), 10):
        c = short[i:i + 10]; pad = 10 - len(c) if i else 0
        o += '<table><tr>' + ''.join(f'<th>{n}</th>' for n, _ in c) + '<th></th>' * pad + '</tr><tr>' + ''.join(f'<td>{cell(a)}</td>' for _, a in c) + '<td></td>' * pad + '</tr></table>'
    if lg:
        h = (len(lg) + 1) // 2; t = lambda rs: '<table class="lg">' + ''.join(f'<tr><th>{n}</th><td>{cell(a)}</td></tr>' for n, a in rs) + '</table>'
        o += f'<div class="two">{t(lg[:h])}{t(lg[h:]) if lg[h:] else ""}</div>'
    return f'<section class="dp-k"><h2>Answer key</h2>{o}<p class="dp-x">The name of the paper under a question opens its step-by-step solution on unkganit.com. A question without a paper name was written for this DPP.</p></section>'
def page(x):
    head = '<!doctype html><html lang="en"><meta charset="utf-8"><title>' + escape(f'{x["name"]} | {x["chapter"]} | {"DPP" if x["kind"] == "dpp" else "Notes"}') + '</title><link rel="stylesheet" href="/katex-q.css"><link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/__p/print.css">' + ''.join(f'<script src="/{s}"></script>' for s in ('vendor/katex-0.16.22.min.js', 'vendor/katex-auto-render-0.16.22.min.js', 'mathfit.js', 'opts.js')) + '<body class="pg">'
    if x['kind'] == 'notes':
        h = re.sub(r'<summary>Show (answer and )?solution</summary>', '<summary>Solution</summary>', x['html']).replace('href="/', 'href="https://unkganit.com/')
        return head + f'<header class="tt"><small>{escape(x["chapter"])} &middot; Lecture {x["no"]} of {x["of"]}</small><h1>{escape(x["name"])}</h1><p>Class notes for JEE Main and JEE Advanced</p></header><main class="ln-art">{h}</main>'
    q, k = x['html']; a, b, c = x['levels']
    return head + (f'<header class="tt"><small>{escape(x["chapter"])} &middot; DPP {x["no"]}</small><h1>{escape(x["name"])}</h1><p>20 questions: {a} easy, {b} medium, {c} a bit tough &middot; Suggested time: 60 minutes &middot; Answer key at the end</p></header>'
                   f'<main class="dp"><div class="dp-c">{q}</div>{key(k)}</main>')
def main():
    os.chdir(ROOT); P = json.load(open(f'{HERE}/learn/.prints.json', encoding='utf-8')); f = f'{HERE}/learn/pdf.json'; old = json.load(open(f)) if os.path.exists(f) else {}; new = {}; jobs = []
    want = {x['pdf'] for x in P}; base = hashlib.sha1((CSS + JS + open(f'{HERE}/build_learn.py').read().split('def dpp_html')[1][:1800]).encode()).hexdigest()
    tmp = tempfile.mkdtemp(prefix='learnpdf'); open(tmp + '/print.css', 'w').write(CSS); open(tmp + '/run.js', 'w').write(JS)
    for n, x in enumerate(P):
        h = page(x); g = hashlib.sha1(base.encode()); g.update(re.sub(r'\?v=\d+', '', h).encode())
        for u in sorted(set(re.findall(r'src="(/(?:img|q)/[^"?]+)', h))): g.update(open(ROOT + u, 'rb').read())
        new[x['pdf']] = g.hexdigest()[:16]
        if os.path.exists(x['pdf']) and old.get(x['pdf']) == new[x['pdf']] and not os.environ.get('FORCE') or len(sys.argv) > 1 and sys.argv[1] not in x['pdf']:
            if old.get(x['pdf']) != new[x['pdf']]: new[x['pdf']] = old.get(x['pdf'], '')
            continue
        open(f'{tmp}/{n}.html', 'w', encoding='utf-8').write(h); jobs.append({'file': f'{n}.html', 'pdf': x['pdf'], 'url': x['url'], 'head': f'{x["chapter"]}: {x["name"]}' + (f' (DPP {x["no"]})' if x['kind'] == 'dpp' else f' (Lecture {x["no"]})')})
    class H(http.server.SimpleHTTPRequestHandler):
        def translate_path(s, p): p = p.split('?')[0]; return tmp + p[4:] if p.startswith('/__p/') else ROOT + p
        def log_message(s, *a): pass
    r = 0
    if jobs:
        sv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=sv.serve_forever, daemon=True).start()
        json.dump(jobs, open(tmp + '/jobs.json', 'w')); r = subprocess.run(['node', tmp + '/run.js', tmp + '/jobs.json', str(sv.server_port)]).returncode; sv.shutdown()
    for d, _, fs in os.walk('learn/pdf'):
        for x in fs:
            if os.path.relpath(os.path.join(d, x), '.') not in want: os.remove(os.path.join(d, x))   # a lecture that was renamed
    json.dump(new, open(f, 'w'), indent=0); shutil.rmtree(tmp); print(f'{len(jobs)} of {len(P)} PDFs made'); sys.exit(r)
if __name__ == '__main__': main()
