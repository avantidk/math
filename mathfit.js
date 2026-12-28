/* Long formulas wrap onto the next line instead of scrolling or being cut off.
   1) CSS lets KaTeX break a formula after + - = (see dash.css / portal.css).
   2) A part that cannot break (a bracket made with \left ... \right) is drawn again with plain brackets, which can break.
   3) If something is still too wide, the formula is shrunk to fit. */
(function () {
  'use strict';

  /* Notation clean-up, for every formula on the site: A\prime B\prime is drawn as the usual A' B' (a small raised prime, not a lone slanted stroke),
     and \widehat{i}, \widehat{j} become the neat unit-vector hats on the dotless i and j. Done by wrapping KaTeX itself, so every page gets it. */
  const norm = t => typeof t !== 'string' ? t : t
    .replace(/(\w|[)\]}])\s*\\prime(?![A-Za-z])/g, "$1'")
    .replace(/'\s*\\prime(?![A-Za-z])/g, "''").replace(/'\s*\\prime(?![A-Za-z])/g, "''")   /* f\prime\prime -> f'' (it drew f'ı) */
    .replace(/\^\s*\{\s*('{1,3})\s*\}/g, '$1')   /* f^{'} / f^{''} -> f' / f'' (a prime raised twice stood far from the f) */
    .replace(/\^\s*\{\s*\{?\s*\^\s*\{?\s*\\circ\s*\}?\s*\}?\s*\}/g, '^{\\circ}')   /* 30^{^\circ} / 30^{{^\circ}} -> 30^{\circ}: a normal degree sign, not a tiny ring raised twice */
    .replace(/(^|[=(,\[+<>]|\\le|\\ge|\\leq|\\geq|\\cdot|\\times|\\Rightarrow|\\implies)(\s*)\|(\s*)-/g, '$1$2|$3{-}')   /* |-5| : the minus after an opening bar is a sign, no gap */
    /* nCr always as ^nC_r: C_r^{n} / C_{r}^{n} / C^{n}_{r} / ~^{n}C_r / ^{n}C_r  ->  {}^{n}C_{r} (a braced top only, so C_r^2 stays a square) */
    .replace(/(^|[^A-Za-z\\])C\s*_\s*(\{[^{}]*\}|[A-Za-z0-9])\s*\^\s*(\{[^{}]+\})/g, '$1{}^$3C_$2')   /* no lookbehind: it breaks the whole file on Safari before 16.4 */
    .replace(/(^|[^A-Za-z\\])C\s*\^\s*(\{[^{}]+\}|[0-9])\s*_\s*(\{[^{}]*\}|[A-Za-z0-9])/g, '$1{}^$2C_$3')
    .replace(/(^|[^\w}\)\]^\\])~?\s*\^\s*(\{[^{}]+\}|[0-9])\s*C(?![A-Za-z])/g, '$1{}^$2C')   /* never after a backslash: "\ ^{12}C" must not become "\{}^{12}C" (a literal brace that breaks the formula) */
    .replace(/\\(?:wide)?hat\{\s*i\s*\}/g, '\\hat{\\imath}').replace(/\\(?:wide)?hat\{\s*j\s*\}/g, '\\hat{\\jmath}')
    .replace(/\\widehat\{\s*([A-Za-z])\s*\}/g, '\\hat{$1}')
    /* a binomial coefficient typed as a one-column array in brackets: \binom (it was drawn small and crowded) */
    .replace(/\\left\(\s*\\begin\{array\}\{[lcr]\}\s*([^{}\\&]*?)\s*\\\\\s*([^{}\\&]*?)\s*\\end\{array\}\s*\\right\)/g, '\\binom{$1}{$2}');
  /* words of maths written as plain letters (they were drawn as italic variables a·d·j): adj, cosec, det upright; (mod 21) as \pmod.
     Never inside \text{...} / \mathrm{...} / \operatorname{...}, which are words already. */
  const WORDS = u => u    .replace(/(^|[^\\A-Za-z])adj(?![A-Za-z])/g, '$1\\operatorname{adj}')
    .replace(/(^|[^\\A-Za-z])(?:\{cosec\}|cosec)(?![A-Za-z])/g, '$1\\operatorname{cosec}')
    .replace(/(^|[^\\A-Za-z])det(?=\s*[(|\\A-Z])/g, '$1\\det ')
    .replace(/\(\s*mod\s*([0-9]+|[a-z])\s*\)/g, '\\pmod{$1}');
  const TXT = /(\\(?:text|textrm|textbf|textit|mathrm|mathbf|operatorname|mbox)\s*\{[^{}]*\})/;
  const words = t => typeof t !== 'string' || !/adj|cosec|det|mod/.test(t) ? t : t.split(TXT).map((p, n) => n % 2 ? p : WORDS(p)).join('');
  /* fractions inside a piecewise function or a matrix are drawn full size, with a little room between the rows (they were tiny and crowded) */
  const ENV = /\\begin\{(cases|matrix|pmatrix|bmatrix|vmatrix|Vmatrix)\}([\s\S]*?)\\end\{\1\}/g;
  const envFrac = t => typeof t !== 'string' || !/\\begin\{(?:cases|[pbvV]?matrix)\}/.test(t) ? t : t.replace(ENV, (m, e, b) => {
    if (!/\\(?:frac|dfrac)(?![A-Za-z])/.test(b) || /\\begin/.test(b)) return m;
    const b2 = b.replace(/\\frac(?![A-Za-z])/g, '\\dfrac').replace(/\\\\(?!\s*\[)(?=[\s\S]*\S)/g, '\\\\[6pt]');
    return '\\begin{' + e + '}' + b2 + '\\end{' + e + '}';
  });
  /* BIG BRACKETS (owner's rule, the same as the paper downloads): a ( ) or [ ] pair that holds something tall (a fraction, a sum, an integral...) grows with it.
     Pairs that already use \left \right \big..., mismatched pairs such as intervals [a, b), and anything with & or \\ inside are left alone. */
  const TALLX = /\\(?:d?frac|tfrac|sum|prod|int|oint|binom|lim|overset|underset)(?![a-zA-Z])|\\sqrt\[|\^\{[^{}]*\\d?frac|_\{[^{}]*\\d?frac/;
  let noBig = false;   /* set while a too-wide formula is drawn again with plain brackets (so it can wrap) */
  function bigBr(x) {
    if (noBig || typeof x !== 'string' || !/[(\[]/.test(x) || !TALLX.test(x)) return x;
    const st = [], pairs = [];
    for (let i = 0; i < x.length; i++) {
      const c = x[i];
      if (c === '\\') { const m = /^\\(?:left|right|bigl|bigr|Bigl|Bigr|biggl|biggr|Biggl|Biggr|big|Big|bigg|Bigg)(?![a-zA-Z])\s*(?:[()\[\]{}|.]|\\[{}|])?/.exec(x.slice(i)); i += m ? m[0].length - 1 : 1; continue; }
      if (c === '(' || c === '[') st.push({ c, i });
      else if (c === ')' || c === ']') { const o = st.pop(); if (o && ((o.c === '(' && c === ')') || (o.c === '[' && c === ']'))) pairs.push([o.i, i]); else st.length = 0; }
    }
    const open = new Set(), close = new Set();
    pairs.forEach(([a, b]) => { const inner = x.slice(a + 1, b); if (TALLX.test(inner) && !/&|\\\\|\\begin|\\end/.test(inner)) { open.add(a); close.add(b); } });
    if (!open.size) return x;
    let out = ''; for (let i = 0; i < x.length; i++) out += open.has(i) ? '\\left' + x[i] : close.has(i) ? '\\right' + x[i] : x[i];
    return out;
  }
  /* an inline fraction is drawn in full size (like a displayed one) so it is easy to read; not inside a power or a subscript */
  const bigFrac = (t, o) => {
    if (typeof t !== 'string' || (o && o.displayMode) || !/\\frac(?![A-Za-z])/.test(t)) return t;
    /* only a fraction that is not inside a power, an index or \text: find those groups first */
    const skip = []; for (let i = 0; i < t.length; i++) { const c = t[i];
      if ((c === '^' || c === '_') && i + 1 < t.length) { let k = i + 1; while (t[k] === ' ') k++; if (t[k] === '{') { let d = 0, e = k; for (; e < t.length; e++) { if (t[e] === '{') d++; else if (t[e] === '}' && --d === 0) break; } skip.push([k, e]); } else skip.push([k, k + 1]); } }
    return t.replace(/\\frac(?![A-Za-z])/g, (mm, off) => skip.some(r => off >= r[0] && off <= r[1]) ? mm : '\\dfrac');
  };
  /* a power that holds an integral or a fraction (e^{\int \frac{P}{Q}dy}) is drawn at text size instead of the tiny script size */
  const bigPow = t => {
    if (typeof t !== 'string' || !/\^\s*\{/.test(t) || !/\\(?:int|frac|dfrac)(?![A-Za-z])/.test(t)) return t;
    let out = '', i = 0;
    while (i < t.length) {
      const mm = /\^\s*\{/.exec(t.slice(i)); if (!mm) { out += t.slice(i); break; }
      const start = i + mm.index, open = start + mm[0].length - 1; let d = 0, e = open;
      for (; e < t.length; e++) { if (t[e] === '{') d++; else if (t[e] === '}' && --d === 0) break; }
      const inner = t.slice(open + 1, e);
      out += t.slice(i, open + 1) + (/\\(?:int|frac|dfrac)(?![A-Za-z])/.test(inner) && !/\\textstyle/.test(inner) ? '\\textstyle ' : '') + inner;
      i = e;   // the closing brace is copied by the next round
      if (e >= t.length) break; out += '}'; i = e + 1;
    }
    return out;
  };
  /* an inline integral is drawn in full size (displaystyle), the small inline integral sign was hard to see */
  const noPow = t => { let o = '', i = 0; while (i < t.length) { if (t[i] === '^' || t[i] === '_') { let k = i + 1; while (t[k] === ' ') k++; if (t[k] === '{') { let d = 0, e = k; for (; e < t.length; e++) { if (t[e] === '{') d++; else if (t[e] === '}' && --d === 0) break; } i = e + 1; continue; } } o += t[i++]; } return o; };   /* the formula without its powers and subscripts */
  const bigInt = (t, o) => (typeof t === 'string' && !(o && o.displayMode) && /\\o?int(?![A-Za-z])/.test(noPow(t)) && !/^\s*\\displaystyle/.test(t)) ? '\\displaystyle ' + t : t;   /* an integral inside a power (the integrating factor e^{\int P dx}) stays small */

  /* Question text: (i) (ii) (iii) (iv) and (a) (b) markers, "Assertion (A):" and "Reason (R):" are made bold (**...**); in a question the numbered parts each start on a new line.
     Only the sentences are touched, never the formulas. */
  const ROM = '(?:viii|vii|vi|iv|v|iii|ii|i|ix)';
  function prose(raw, stem) {
    const s = String(raw == null ? '' : raw); if (!s) return s;
    const parts = s.split(/(\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\])/), many = stem && (s.match(new RegExp('(?:^|\\s)\\(' + ROM + '\\)(?=[\\s,.;:]|$)', 'g')) || []).length >= 2;
    return parts.map((p, n) => {
      if (n % 2) return p;
      p = p.replace(/(\*\*)?\b(Assertion|Reason)\s*\((A|R)\)\s*:(\*\*)?/g, (m, b, w, l, e) => (b && !e ? m : '**' + w + ' (' + l + '):**' + (e && !b ? '**' : '')));   /* many papers store the label in bold already */
      p = p.replace(new RegExp('(^|\\s+)\\((' + ROM + ')\\)(?=[\\s,.;:]|$)(\\s+\\(([a-d])\\)(?=\\s))?', 'g'), (mm, pre, r, lt, l, off) => (many && (n > 0 || off > 0 && p.slice(0, off).trim()) ? '\n' : pre) + '**(' + r + ')**' + (lt ? ' **(' + l + ')**' : ''));
      return p;
    }).join('').replace(/\n{2,}/g, '\n');
  }
  const patchKatex = k => { if (!k || k.__avNorm) return k; try {
      ['render', 'renderToString'].forEach(n => { const f = k[n]; if (typeof f === 'function') k[n] = function (tex, a, b) { const o = n === 'render' ? b : a; return f.call(this, bigInt(bigPow(bigFrac(bigBr(envFrac(words(norm(tex)))), o)), o), a, b); }; });
      k.__avNorm = true; } catch (e) { /* keep KaTeX as it is */ } return k; };
  if (window.katex) patchKatex(window.katex);
  else { let kk; try { Object.defineProperty(window, 'katex', { configurable: true, get: () => kk, set: v => { kk = patchKatex(v); } }); } catch (e) { /* no patch */ } }
  /* the A4 sheets of the downloads (teacher.b870.js) have their own layout: re-measuring the page while a file is being made used to shrink the formulas in it */
  const paper = el => !!el.closest('.sheet, [data-exphost], .pq-a4:not(.pq-meas)');
  const top = el => !paper(el) && (!el.parentElement || !el.parentElement.closest('.katex'));
  const box = el => el.closest('.dl-fullq, .ex-q, .pt-qt, .ex-opt, .pt-opt, .dl-ot, .dl-sol, .dl-pane, td, li, p, div') || el.parentElement;
  const avail = c => { const s = getComputedStyle(c); return c.clientWidth - (parseFloat(s.paddingLeft) || 0) - (parseFloat(s.paddingRight) || 0); };
  const tooWide = (el, c) => { const r = c.getBoundingClientRect().left + (parseFloat(getComputedStyle(c).paddingLeft) || 0), w = avail(c); if (w <= 0) return false;
    const bases = el.querySelectorAll('.katex-html > .base'); let right = 0; (bases.length ? bases : [el]).forEach(b => { right = Math.max(right, b.getBoundingClientRect().right); });
    return right - r > w + 1; };
  const plain = t => t.replace(/\\middle\s*(?:\||\\vert(?![A-Za-z]))/g, '\\mid ').replace(/\\middle(?![A-Za-z])/g, '').replace(/\\left\s*\\?\./g, '').replace(/\\right\s*\\?\./g, '').replace(/\\left\s*(\\[{|]|\\lbrace|\\lbrack|\\langle|\\lfloor|\\lceil|[(\[|])/g, '$1').replace(/\\right\s*(\\[}|]|\\rbrace|\\rbrack|\\rangle|\\rfloor|\\rceil|[)\]|])/g, '$1');
  /* words inside a formula (\text{such that R has exactly 42 elements}) may break at their spaces: only outside braces, never in a table or a matrix */
  const softText = t => {
    if (/\\begin(?![A-Za-z])/.test(t)) return t;
    let o = '', d = 0, p = 0;   /* p: inside how many ( [ \{ ; a line may also break after a comma outside every bracket, and between two brackets that are multiplied: (...)(...) */
    for (let i = 0; i < t.length; i++) {
      if (t[i] === '\\') {
        if (d === 0 && t[i + 1] === '{') p++; else if (d === 0 && t[i + 1] === '}') p--;
        const m = d === 0 && /^\\text\{([^{}\\$]*\s[^{}\\$]*)\}/.exec(t.slice(i));
        if (m) { o += m[1].match(/\s*\S+\s*/g).map(w => '\\text{' + w + '}').join('\\allowbreak '); i += m[0].length - 1; continue; }
        o += t[i] + (t[i + 1] || ''); i++; continue;
      }
      if (t[i] === '{') d++; else if (t[i] === '}') d--;
      else if (d === 0 && (t[i] === '(' || t[i] === '[')) p++; else if (d === 0 && (t[i] === ')' || t[i] === ']')) p--;
      o += t[i];
      if (d === 0 && p === 0 && (t[i] === ',' || (t[i] === ')' && /^\s*\(/.test(t.slice(i + 1))))) o += '\\allowbreak ';
    }
    return o;
  };
  const loose = t => softText(plain(t));
  /* Display polish (owner, 5 Dec 2026): (1) a display formula stays on ONE line and is made smaller to fit (never below 85%); only a
     formula that would need more than that wraps, with the next lines indented; (2) a "." "," ";" ":" ")" right after a formula never
     starts a line of its own; (3) a fraction inside running text gets a little room above and below, so two lines of fractions do not touch. */
  const CSS = '.katex-display.av-steps{contain:inline-size;text-align:left}.katex-display.av-steps>.katex{white-space:normal;display:block;text-align:left}.katex-display.av-steps>.katex>.katex-html{display:block;white-space:normal;text-align:left}.katex-display.av-steps .av-seg{display:block;white-space:nowrap;text-align:left}.katex-display.av-steps .katex-html .base{margin:.15em 0}' +
    '.katex-display.av-steps.av-sw .av-seg{white-space:normal;padding-left:1.6em;text-indent:-1.6em}.katex-display.av-steps.av-sw .av-seg>.base{white-space:nowrap;text-indent:0;margin:.3em 0}.av-lt{border-collapse:collapse;width:100%;table-layout:fixed;margin:.45em 0;font-size:inherit;line-height:1.5}.av-lt th,.av-lt td{border:1px solid #c9d2e3;padding:.35em .6em;text-align:left;vertical-align:top;overflow-wrap:anywhere}.av-lt th{background:#eef2fb;font-weight:700}' +
    '.katex-display.av-nw{contain:inline-size}.katex-display.av-nw>.katex>.katex-html{white-space:nowrap}' +
    '.katex-display.av-hang{contain:inline-size}.katex-display.av-hang>.katex{white-space:normal;display:block}.katex-display.av-hang>.katex>.katex-html{display:block;white-space:normal;text-align:left;padding-left:1.6em;text-indent:-1.6em}.katex-display.av-hang .katex-html>.base{white-space:nowrap;text-indent:0;margin:.3em 0}' +
    '.av-pt{display:flex;gap:.45em;margin:.28em 0 .28em 1.1em}.av-pt.av-p2{margin-left:3.3em}.av-pl{flex:none;min-width:1.75em;font-weight:700}.av-pb{flex:1;min-width:0}.av-or{text-align:center;font-weight:800;letter-spacing:.08em;margin:.4em 0}@media (max-width:480px){.av-pt{margin-left:.3em}.av-pt.av-p2{margin-left:2.3em}}' +
    '.av-p{font-family:inherit;font-style:normal}' +
    '.katex:not(.katex-display>.katex) .base:has(.mfrac),.katex:not(.katex-display>.katex) .base:has(.sqrt>.vlist-t>.vlist-r>.vlist>span>.svg-align){margin:.38em 0}';
  const addCss = () => { try { if (document.getElementById('avMathFitCss')) return; const st = document.createElement('style'); st.id = 'avMathFitCss'; st.textContent = CSS; (document.head || document.documentElement).appendChild(st); } catch (e) { /* only a polish */ } };
  const PUNCT = /^[.,;:!?)\]]+/;
  /* "implies" (owner, 5 Dec 2026): EVERY => starts a new line, at the left edge.
     KaTeX ends an unbreakable piece after a relation; the arrow (and the space after it) is moved to the front of the next piece,
     which is marked as a step. Inline: a line break before each step (before the formula when it starts with the arrow).
     Displayed: one step per line, left-aligned. A => written in plain text gets a line break before it too. */
  const ARW = /^[⇒⟹]$/;   /* implies only: an "if and only if" (⇔) inside a definition stays on its line */
  const isArrow = n => n && n.classList && n.classList.contains('mrel') && ARW.test(n.textContent.trim());
  const BLOCK = /^(DIV|P|LI|UL|OL|TD|TH|TR|TABLE|BR|H[1-6]|SECTION|ARTICLE|LABEL|BUTTON|BLOCKQUOTE|PRE)$/;
  function lineStart(n) {   /* nothing visible between the start of the line and n */
    for (let x = n; x; x = x.parentElement) {
      for (let p = x.previousSibling; p; p = p.previousSibling) {
        if (p.nodeType === 3) { if (p.nodeValue.trim()) return false; continue; }
        if (p.nodeType !== 1) continue;
        if (BLOCK.test(p.tagName) || p.classList.contains('av-br') || getComputedStyle(p).display === 'block') return true;
        if (p.textContent.trim() || p.querySelector('img,svg,.katex')) return false;
      }
      const up = x.parentElement; if (!up || BLOCK.test(up.tagName) || /block|flex|grid|list-item|table-cell/.test(getComputedStyle(up).display)) return true;
    }
    return true;
  }
  const brk = () => { const b = document.createElement('br'); b.className = 'av-br'; return b; };
  function arrows(root) {
    root.querySelectorAll('.katex-html').forEach(k => {
      if (paper(k)) return;
      if (k.dataset.arw || (k.parentElement && k.parentElement.closest('.katex-html'))) return; k.dataset.arw = '1';
      const bases = [...k.children].filter(b => b.classList.contains('base'));
      if (bases[0]) { const f = [...bases[0].children].find(c => !c.classList.contains('strut') && !c.classList.contains('mspace')); if (isArrow(f)) bases[0].dataset.step = '1'; }
      for (let i = 0; i < bases.length; i++) {
        const kids = [...bases[i].children]; let j = kids.length - 1; const tail = [];
        while (j >= 0 && kids[j].classList.contains('mspace')) { tail.unshift(kids[j]); j--; }
        if (j < 0 || !isArrow(kids[j]) || kids.slice(0, j).every(c => c.classList.contains('strut') || c.classList.contains('mspace'))) continue;
        let nb = bases[i + 1];
        if (!nb) { nb = document.createElement('span'); nb.className = 'base'; k.appendChild(nb); }   /* the formula ends with the arrow */
        const st = nb.querySelector(':scope > .strut'), ref = st ? st.nextSibling : nb.firstChild;
        nb.insertBefore(kids[j], ref); tail.forEach(t => nb.insertBefore(t, ref)); nb.dataset.step = '1';
      }
      const kx = k.closest('.katex'); if (!kx || kx.closest('.katex-display')) return;
      [...k.children].forEach((b, n) => {   /* inline formula: a new line before every step */
        if (!b.dataset || !b.dataset.step) return;
        if (n === 0 || !b.previousElementSibling) { if (!lineStart(kx)) kx.parentNode.insertBefore(brk(), kx); }
        else { const nl = document.createElement('span'); nl.className = 'newline av-br'; k.insertBefore(nl, b); }
      });
    });
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: t => /[⇒⟹]/.test(t.nodeValue) && !(t.parentElement && t.parentElement.closest('.katex,script,style,textarea,annotation')) ? 1 : 2 });
    const list = []; while (w.nextNode()) list.push(w.currentNode);
    list.forEach(t => {   /* => in plain text */
      let cur = t, m;
      while (cur && (m = /[⇒⟹]/.exec(cur.nodeValue))) {
        const rest = cur.splitText(m.index);
        if (cur.nodeValue.trim() || !lineStart(cur)) { rest.parentNode.insertBefore(brk(), rest); cur.nodeValue = cur.nodeValue.replace(/\s+$/, ''); }
        cur = rest.splitText(1);
      }
    });
  }
  /* a displayed formula with =>: one step per line, all lines from the left edge */
  function steps(el) {
    const k = el.querySelector('.katex-html'); if (!k) return false; if (k.querySelector(':scope > .av-seg')) return true;
    const bases = [...k.children].filter(b => b.classList.contains('base')); if (!bases.some(b => b.dataset.step)) return false;
    let seg = null;
    [...k.children].forEach(b => { if (!b.classList.contains('base') && !seg) return; if (!seg || (b.dataset && b.dataset.step)) { seg = document.createElement('span'); seg.className = 'av-seg'; k.insertBefore(seg, b); } seg.appendChild(b); });
    el.classList.remove('av-nw'); el.classList.add('av-steps'); return true;
  }
  /* List-I / List-II and Column I / Column II (owner, 5 Dec 2026): always shown as a two-column table, the rows side by side.
     Works on the drawn question: the lines (split at <br>) "List-I:" + rows, "List-II:" + rows become one table; a line after
     List-II that does not start with a marker such as (p), (2), (IV) ("Choose the correct answer ...") stays below the table.
     The same rules as matchParts() of the paper downloads. */
  const LH = n => new RegExp('^\\s*(List|Column)[\\s\\-–]*(' + (n === 1 ? 'I|1' : 'II|2') + ')(?![IVX\\d])\\s*(\\([^)]*\\))?\\s*:?\\s*$', 'i');
  const MARK = /^\s*(\(([A-Za-z]|\d{1,2}|[IVXLCivxlc]{2,5})\)|([A-Za-z]|\d{1,2}|[IVXLCivxlc]{2,5})[.)](\s|$))/;
  function lists(root) {
    const cands = [...root.querySelectorAll('div, p, span, td, li')].filter(e => !e.dataset.avList && !paper(e) && !e.closest('.katex') && [...e.children].some(c => c.tagName === 'BR') && /(List|Column)[\s\-–]*(I|1)\b/i.test(e.textContent) && /(List|Column)[\s\-–]*(II|2)\b/i.test(e.textContent));
    cands.filter(e => !cands.some(o => o !== e && e.contains(o))).forEach(box => {
      box.dataset.avList = '1';
      const lines = [[]]; [...box.childNodes].forEach(n => { if (n.nodeType === 1 && n.tagName === 'BR') lines.push([n]); else lines[lines.length - 1].push(n); });
      const txt = l => l.filter(n => !(n.nodeType === 1 && n.tagName === 'BR')).map(n => n.textContent).join('').replace(/\*\*/g, '').trim();
      const a = lines.findIndex(l => LH(1).test(txt(l))); if (a < 0) return;
      let b = -1; for (let k = a + 1; k < lines.length; k++) if (LH(2).test(txt(lines[k]))) { b = k; break; } if (b < 0) return;
      const left = [], right = []; let end = b + 1;
      for (let k = a + 1; k < b; k++) { const t = txt(lines[k]); if (!t) continue; if (MARK.test(t) || !left.length) left.push([lines[k]]); else left[left.length - 1].push(lines[k]); }
      for (; end < lines.length; end++) { const t = txt(lines[end]); if (!t) continue; if (!MARK.test(t)) break; right.push([lines[end]]); }
      if (!left.length || !right.length) return;
      let tailNodes = [];   /* "Choose the correct answer ..." written on the same line as the last item (after a displayed formula): it stays under the table */
      { const ll = right[right.length - 1][0]; const ix = ll.findIndex(n => n.nodeType === 3 && /^\s*(Choose|Select|Then|Which|Codes?\b|Mark|Identify|The correct)/i.test(n.nodeValue) && ll.slice(0, ll.indexOf(n)).some(x => x.nodeType === 1 && /\S/.test(x.textContent))); if (ix > 0) tailNodes = ll.splice(ix); }
      const head = l => txt(l).replace(/\s*:\s*$/, '').replace(/^(List)\s*[\-–]?\s*/i, 'List-').replace(/^(Column)\s*[\-–]?\s*/i, 'Column ').replace(/^LIST/, 'List');
      const tb = document.createElement('table'); tb.className = 'av-lt';
      const vis = n => n.nodeType !== 1 ? n.textContent : n.classList.contains('katex') ? (n.querySelector('.katex-html') || n).textContent : [...n.childNodes].map(vis).join(''); const wl = g => Math.max(8, ...g.map(x => x.map(l => l.map(vis).join('')).join(' ').trim().length)), la = wl(left), lb = wl(right), wa = Math.max(40, Math.min(70, Math.round(100 * la / (la + lb))));
      const cg = document.createElement('colgroup'); [wa, 100 - wa].forEach(w => { const c = document.createElement('col'); c.style.width = w + '%'; cg.appendChild(c); }); tb.appendChild(cg);
      const tr0 = document.createElement('tr'); [lines[a], lines[b]].forEach(l => { const th = document.createElement('th');
        if (l.some(n => n.nodeType === 1 && (n.matches('.katex') || n.querySelector('.katex')))) {   /* a formula in the heading, "List-II (Value of \u0394)": the drawn formula, not its code */
          l.forEach(n => { if (!(n.nodeType === 1 && n.tagName === 'BR')) th.appendChild(n.cloneNode(true)); }); const e = th.lastChild; if (e && e.nodeType === 3) e.nodeValue = e.nodeValue.replace(/\s*:\s*$/, '');
        } else th.textContent = head(l);
        tr0.appendChild(th); });
      const th = document.createElement('thead'); th.appendChild(tr0); tb.appendChild(th); const bd = document.createElement('tbody'); tb.appendChild(bd);
      const fill = (td, grp) => { if (!grp) return; grp.forEach((l, gi) => l.forEach(n => { if (n.nodeType === 1 && n.tagName === 'BR') { if (gi) td.appendChild(document.createTextNode(' ')); n.remove(); } else td.appendChild(n); })); };
      for (let i = 0; i < Math.max(left.length, right.length); i++) { const tr = document.createElement('tr'); const c1 = document.createElement('td'), c2 = document.createElement('td'); fill(c1, left[i]); fill(c2, right[i]); tr.appendChild(c1); tr.appendChild(c2); bd.appendChild(tr); }
      /* the table goes where "List-I" was; the header lines and the <br> in front of them go away */
      const first = lines[a][0]; box.insertBefore(tb, first);
      [lines[a], lines[b]].forEach(l => l.forEach(n => n.remove()));
      for (let k = a + 1; k < end; k++) lines[k].forEach(n => { if (n.parentNode === box) n.remove(); });
      if (tailNodes.length) { const after = tb.nextSibling; tailNodes.forEach(x => box.insertBefore(x, after)); if (tailNodes[0].nodeType === 3) tailNodes[0].nodeValue = tailNodes[0].nodeValue.replace(/^\s+/, ''); }
      else if (lines[end] && lines[end][0] && lines[end][0].tagName === 'BR') lines[end][0].remove();   /* the table is a block: no extra empty line under it */
      const pv = tb.previousSibling; if (pv && pv.nodeType === 1 && pv.tagName === 'BR') pv.remove();
    });
  }
  /* the size of a formula written step by step: a step that would need less than 75% wraps (next lines indented); then only its widest unbreakable piece decides the size */
  function stepSize(el, c, pad) {
    const w = avail(c); if (w <= 0) return; el.classList.remove('av-sw'); el.style.fontSize = '';
    const most = q => { let m = 0; el.querySelectorAll(q).forEach(g => { m = Math.max(m, g.getBoundingClientRect().width, q === '.av-seg' ? g.scrollWidth : 0); }); return m; };
    let r = w / Math.max(1, most('.av-seg') + pad); if (r >= 1) return;
    if (r < .75) { el.classList.add('av-sw'); r = w / Math.max(1, most('.av-seg > .base') + 32); }
    if (r < 1) el.style.fontSize = Math.max(45, Math.floor(r * 100)) + '%';
  }
  function allSteps(root) { root.querySelectorAll('.katex-display').forEach(el => { if (top(el)) steps(el); }); }
  function glue(root) {
    root.querySelectorAll('.katex').forEach(el => {
      if (!top(el) || el.closest('.katex-display') || el.dataset.glued) return;
      let nx = el.nextSibling;
      if (!nx && el.parentElement && el.parentElement.tagName === 'SPAN' && el.parentElement.children.length === 1 && !el.parentElement.classList.contains('katex')) nx = el.parentElement.nextSibling;   /* /q/ pages wrap each formula in a span */
      if (!nx || nx.nodeType !== 3) return; const m = PUNCT.exec(nx.nodeValue); if (!m) return;
      const html = el.querySelector('.katex-html'), bases = html ? html.querySelectorAll(':scope > .base') : [], last = bases[bases.length - 1]; if (!last) return;
      const p = document.createElement('span'); p.className = 'av-p'; p.textContent = m[0]; last.appendChild(p);   /* inside the last unbreakable piece: it travels with it */
      nx.nodeValue = nx.nodeValue.slice(m[0].length); el.dataset.glued = '1';
    });
  }
  /* SOLUTIONS (owner, 28 Dec 2026): never a running paragraph. A full stop ends the line, "Hence" starts a new one, ", so" becomes a new line with an implies arrow.
     Works on the stored text (formulas as \( \) / \[ \]), so the lists, the reports, the public pages and the PDF all share it. */
  function lines(raw) {
    const s = String(raw == null ? '' : raw); if (!s) return s;
    const F = [], K = '\ue000', t0 = s.replace(/\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\]|\{\{[a-z]+(?::[a-z0-9-]+)?\}\}|<\/?[a-z][^<>\n]*>/g, m => { F.push(m); return m[0] === '\\' ? K : '\ue010'; }), t = t0;
    /* the fixed phrases of a solution as signs (owner: "more mathematical language, less English"); the formulas and their order are never touched */
    let at = 0;
    function signs(l) {
      const ks = []; for (const c of l) if (c === K || c === '\ue010') ks.push(at++);
      if (/^\s*(\**|\ue010)(Note|Remark)\b/i.test(l)) return l;
      const rel = n => /=|<|>|\\(le|ge|lt|gt|ne|neq|leq|geq|leqslant|geqslant|in|notin|equiv|parallel|perp|subset|subseteq|to|approx|mid|nmid)(?![A-Za-z])/.test(F[ks[n]] || ''), nth = (o, x) => (x.slice(0, o).match(/[\ue000\ue010]/g) || []).length;
      const open = x => (x.match(/\(/g) || []).length > (x.match(/\)/g) || []).length || (x.match(/\*\*/g) || []).length % 2;
      l = l.replace(/\b(Hence|Thus|So|Therefore|Then|Now|Also|Here|Similarly),? we (?:have|get|obtain|find)(?: that)?:? (?=\ue000)/g, '$1 ').replace(/^(\s*)We (?:have|get|obtain|know that|find that) (?=\ue000)/, '$1');
      const m = /^(?:Since|Because|As) ([^,]+), (?:then |so |it follows that |we (?:have|get|obtain|see|find|conclude)(?: that)? )?(.+)$/.exec(l);
      if (m && !open(m[1]) && m[1][0] === K) {
        const n = nth(m[1].length, m[1]), words = /\b(is|are|has|have|lies|lie|passes|pass|divides|touches|meets|must|does|do|can|cannot|satisfies|increases|decreases|contains)\b/.test(m[1]), list = m[2][0] === K && (!rel(n) || /^\ue000(,| and \ue000[ ,]+(is|are|has|have)\b)/.test(m[2]) && !words);
        if ((words || rel(n - 1) && /^\ue000( and \ue000| for \ue000)?$/.test(m[1])) && !list && !/^(and|or|where|which|while|but|with|for|not)\b/.test(m[2])) l = '\ue003' + m[1] + '\n\ue002' + m[2];
      }
      l = l.replace(/^(\s*)(?:By |On )?[Ss]ubstituting (?=\ue000)/, '$1Put ').replace(/^(\s*Put \ue000) into (?=\ue000)/, '$1 in ');
      l = l.replace(/,? (?:which|this) (?:gives|yields|implies|means)(?: that)?:? (?=\ue000)|, (?:giving|yielding) (?=\ue000)|(?<=\ue000)(?: \([^()]*\))? (?:gives|yields|implies)(?: that)?:? (?=\ue000)|,? (?:that is|i\.e\.),? (?=\ue000)/g, (x, o, all) => { const pre = all.slice(0, o); if (open(pre) || !rel(nth(o + x.length, all)) || !pre.trim() || /\b(and|or|if|when|only|both|where|what|that)\s*$/i.test(pre)) return x; const br = /^ \([^()]*\)/.exec(x); return (br ? br[0] : '') + '\n\ue001'; });
      l = l.replace(/^(\s*)(?:This|It|That) (?:gives|yields|implies|means)(?: that)?:? (?=\ue000)/, '$1\ue001');
      l = l.replace(/^((?:Solving|Adding|Subtracting|Comparing|Equating|Simplifying|Squaring|Integrating|Differentiating|Expanding|Multiplying|Dividing|Eliminating|Rationalising|Cancelling|Factorising)\b[^,;:]*?),? (?:gives|yields|we (?:get|have|obtain|find)):? (?=\ue000)/, (x, a) => (open(a) ? x : a + ': '));
      l = l.replace(/^((?:From|By|Using|For|When|At|If|Put|Let|On|In|With|Hence|Then|Now|Again)\b[^,;:]*), we (?:have|get|obtain|find)(?: that)?:? (?=\ue000)/, (x, a) => (open(a) ? x : a + ': '));
      l = l.replace(/(?<=\ue000),? for (?:all|every|each|any) (?=\ue000)/g, (x, o, all) => (/^\\\(/.test(F[ks[nth(o + x.length, all)]] || '') && rel(nth(o, all) - 1) ? ' \ue004' : x));
      return l.replace(/(?<=\ue000) is perpendicular to (?=\ue000)/g, ' \\(\\perp\\) ').replace(/(?<=\ue000) is parallel to (?=\ue000)/g, ' \\(\\parallel\\) ').replace(/(?<=\ue000),? if and only if (?=\ue000)/g, ' \\(\\Leftrightarrow\\) ');
    }
    const out = t.split('\n').map(l => {
      if (/^\s*(\**|<b>)(Note|Remark)\b/i.test(l)) return l;
      let d = 0, b = 0, r = '';
      for (let i = 0; i < l.length; i++) {
        const c = l[i], bef = l.slice(0, i), aft = l.slice(i + 1);
        if (c === '*' && l[i + 1] === '*') { b ^= 1; r += '**'; i++; continue; }
        if (c === '(') d++; else if (c === ')') d = Math.max(0, d - 1);
        if (!d && !b) {
          let m;
          if (/[.;]/.test(c) && (m = /^\s+(?=(\*\*)?[A-Z(\[\ue000\ue010∴⇒])/.exec(aft)) && !(c === ';' && !/^\s+(Hence|So|Thus|Therefore)\b/.test(aft))
            && !(/(^|[\s(])(i\.e|e\.g|w\.r\.t|[A-Z](\.[A-Z])+|vs|viz|etc|Fig|No|Eq|Q|resp|Ex)$/.test(bef) || /^\s*([A-Za-z]|\(?[ivx]+|\d+)$/.test(bef))) { r += c + '\n'; i += m[0].length; continue; }
          if (c === ',' && (m = /^\s+(?:and )?so,? (?!that\b|on\b|far\b|many\b|much\b|long\b|also\b|called\b|as\b|is\b|are\b|does\b|do\b|it does\b)/.exec(aft))) { r += '\n\ue001'; i += m[0].length; continue; }
        }
        r += c;
      }
      return r;
    }).join('\n').split('\n').map(signs).join('\n').replace(/(^|\n)(?:So|Thus|Therefore|Consequently),? (?=[A-Za-z\ue000\ue010])(?!that\b|far\b|on\b|many\b|much\b)/g, '$1\ue002');
    let k = 0;
    return out.replace(/([\ue001-\ue004]?)[\ue000\ue010]|[\ue001-\ue004]/g, (m, a) => {
      const sg = x => x === '\ue001' ? '\\Rightarrow ' : x === '\ue002' ? '\\therefore ' : x === '\ue003' ? '\\because ' : x === '\ue004' ? '\\forall ' : '';
      if (!/[\ue000\ue010]/.test(m)) return '\\(' + sg(m) + '\\) ';
      const f = F[k++]; if (a && !/^\\[([]/.test(f)) return '\\(' + sg(a) + '\\) ' + f; return a ? (/^\\[([]/.test(f) && !/^\\[([]\s*\\(Rightarrow|therefore|because|forall|implies)/.test(f) ? f.slice(0, 2) + sg(a) + f.slice(2) : f) : f;
    });
  }

  /* SUB-PARTS (owner, 28 Dec 2026), everywhere a question or a solution is shown (lists, tests, reports, public pages, PDF): lines that begin with (i) (ii) (iii), (a) (b), (1) (2) ...
     are indented, their label is bold, longer text hangs under its own first word; "OR" between two choices (also stored as "[OR]") stands bold in the middle. */
  const KINDS = [['r', ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii']], ['a', 'abcdefghjklm'.split('')], ['n', '1 2 3 4 5 6 7 8 9'.split(' ')], ['R', ['I', 'II', 'III', 'IV', 'V', 'VI']],
    ['P', 'PQRSTU'.split('')], ['p', 'pqrstu'.split('')], ['A', 'ABCDEF'.split('')], ['S', ['S1', 'S2', 'S3', 'S4']]];
  const LAB = /^\s*((?:\((?:[ivx]{1,4}|[a-u]|[1-9]|[IVX]{1,3}|[A-FP-U]|S[1-4])\)\s*){1,2})(?=[\s\S])/, ORL = /^\s*\[?OR\]?\s*$/, ORB = /^\s*\[OR\]\s*/;
  function plan(txt, sol, force) {   /* txt: the text of each line -> for each line null or { labs, cut, d, or } */
    const st = [], out = []; let n = 0, last = -1;
    const put = v => {
      for (let k = st.length - 1; k >= 0; k--) { const ls = KINDS.find(x => x[0] === st[k][0])[1], j = ls.indexOf(v); if (j >= 0 && (j === st[k][1] + 1 || j === st[k][1])) { if (j !== st[k][1]) st.length = k + 1; st[k][1] = j; return k; } }
      const kd = KINDS.find(x => x[1][0] === v) || (force && !n && KINDS.find(x => x[1].includes(v))); if (!kd) return -1;
      const same = st.findIndex(x => x[0] === kd[0]); if (same >= 0) st.length = same; else if (!(st.length === 1 && /[ran]/.test(st[0][0]) && /[ra]/.test(kd[0]))) st.length = 0;
      st.push([kd[0], kd[1].indexOf(v)]); return st.length - 1;
    };
    txt.forEach((t, i) => {
      if (ORL.test(t)) { out.push({ or: 1 }); return; }
      const m = LAB.exec(t); if (!m) { out.push(null); return; }
      const labs = m[1].match(/\(\w+\)/g), keep = st.map(x => x.slice()), a = put(labs[0].slice(1, -1)); if (a < 0) { out.push(null); return; }
      let cut = m[0].length, use = labs;
      if (labs[1]) { const b = put(labs[1].slice(1, -1)); if (b <= a) { use = [labs[0]]; cut = t.indexOf(labs[1]); if (b >= 0 && keep) st.length = Math.max(1, a + 1); } }
      const ob = ORB.exec(t.slice(cut)); out.push({ labs: use, d: a, cut: cut + (ob ? ob[0].length : 0), orb: !!ob }); n++; last = i;
    });
    if (n < 2 && !(force && n)) return out.some(x => x && x.or) ? out.map(x => (x && x.or ? x : null)) : null;
    /* a line without a label belongs to the part above it; what follows the last part belongs to it only in a solution (not the closing "Hence, option (B) is correct.") */
    let cur = null, end = false;
    return out.map((x, i) => { if (x) { if (!x.or) cur = x; return x; } if (!cur || (i > last && (!sol || end || (end = /^\s*(\**\s*(Note|Remark|Hints?)\b|Every student|(Hence|Therefore|So|Thus|∴),? .{0,40}(option|answer|correct|matching)|Ans)/i.test(txt[i]))))) return null; return { more: 1 }; });
  }
  /* the same plan for the Word and PowerPoint writer (admin/office.js in the bucket): text -> one row per line { s, labs, d, or, more }, or null when there is nothing to lay out */
  function rows(raw, sol) {
    const F = [], ls = String(raw == null ? '' : raw).replace(/\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\]/g, m => { F.push(m); return '\ue000'; }).split('\n'), pl = plan(ls, sol); if (!pl) return null;
    let k = 0; const back = s => s.replace(/\ue000/g, () => F[k++]);
    return ls.map((l, i) => { const p = pl[i]; return p && p.or ? { or: 1, s: '' } : p && p.labs ? { labs: p.labs, d: p.d, orb: p.orb, s: back(l.slice(p.cut)) } : { more: !!(p && p.more), s: back(l) }; });
  }
  const QBOX = '.qp-q,.qp-s,.dl-fullq,.dl-sol,.ex-q,.pt-qt,.pt-rv-sol,.fp-q', isBr = n => n.nodeType === 1 && (n.tagName === 'BR' || n.classList.contains('pq-or') || n.classList.contains('av-or'));
  function parts(root, force) {
    addCss();
    const own = root.matches && (force || root.matches(QBOX)) ? [root] : [];
    own.concat(force ? [] : [...root.querySelectorAll(QBOX)]).forEach(box => {
      if (box.dataset.avParts || (!force && paper(box))) return; box.dataset.avParts = '1';
      const sol = force === 'sol' || /\b(qp-s|dl-sol|pt-rv-sol|fp-solt)\b/.test(box.className);
      if (force) [...box.childNodes].forEach(n => { if (n.nodeType !== 3 || n.nodeValue.indexOf('\n') < 0) return; const f = document.createDocumentFragment(); n.nodeValue.split('\n').forEach((t, i) => { if (i) f.appendChild(document.createElement('br')); if (t) f.appendChild(document.createTextNode(t)); }); n.replaceWith(f); });
      const lines = [{ br: null, k: [] }]; [...box.childNodes].forEach(n => { if (isBr(n)) lines.push({ br: n, k: [] }); else if (n.nodeType === 1 && n.tagName === 'TABLE') lines.push({ br: null, k: [n], tb: 1 }, { br: null, k: [] }); else lines[lines.length - 1].k.push(n); });
      const text = n => (n.nodeType === 3 ? n.nodeValue : n.nodeType !== 1 ? '' : n.classList.contains('katex') || n.querySelector('.katex') || /^(IMG|TABLE)$/.test(n.tagName) ? '\ue000' : n.textContent);
      const pl = plan(lines.map(l => (l.tb ? '\ue000' : l.k.map(text).join(''))), sol, force === 'q1'); if (!pl) return;
      let cont = null; const mk = (t, c) => { const e = document.createElement(t); e.className = c; return e; };
      const orl = at => { const o = mk('div', 'av-or'); o.textContent = 'OR'; box.insertBefore(o, at); };
      const drop = (nodes, n) => { for (const x of nodes) { if (n <= 0) break; const w = document.createTreeWalker(x, NodeFilter.SHOW_TEXT), ts = x.nodeType === 3 ? [x] : []; while (w.nextNode()) ts.push(w.currentNode); for (const t of ts) { const c = Math.min(n, t.nodeValue.length); t.nodeValue = t.nodeValue.slice(c); n -= c; if (n <= 0) break; } if (x.nodeType === 1 && !x.textContent) x.remove(); } };
      lines.forEach((l, i) => {
        const p = pl[i], hard = l.br && l.br.tagName !== 'BR';
        if (!p) { if (cont && l.br && !hard) l.br.remove(); cont = null; return; }
        const at = l.k[0] || l.br || null;
        if (p.or) { if (at) orl(at); l.k.forEach(n => n.remove()); if (l.br) l.br.remove(); cont = null; return; }
        if (p.more) { if (hard) { cont = null; return; } if (cont) { if (l.br) cont.appendChild(l.br); l.k.forEach(n => cont.appendChild(n)); } return; }
        const row = mk('div', 'av-pt' + (p.d ? ' av-p2' : '')), body = mk('div', 'av-pb');
        if (p.orb) orl(at); box.insertBefore(row, at); if (l.br && !hard) l.br.remove();
        p.labs.forEach(t => { const b = mk('b', 'av-pl'); b.textContent = t; row.appendChild(b); }); drop(l.k, p.cut); l.k.forEach(n => body.appendChild(n)); row.appendChild(body); cont = body;
      });
      /* the line right after a part or an OR needs no <br>: they are blocks */
      box.querySelectorAll(':scope > .av-or + br, :scope > .av-pt + br').forEach(b => { let p = b.previousSibling; while (p && p.nodeType === 3 && !p.nodeValue.trim()) p = p.previousSibling; if (p && p.nodeType === 1 && /av-(or|pt)/.test(p.className)) b.remove(); });
    });
  }
  function fit(root, again) {
    if (!root || !root.querySelectorAll) return;
    addCss();
    /* the KaTeX fonts load late: measured with the narrower stand-in font a long formula looks short enough, so measure again once they are in */
    if (!again && document.fonts && document.fonts.status !== 'loaded') { try { document.fonts.ready.then(() => fit(root, true)); try { lists(root); parts(root); arrows(root); glue(root); allSteps(root); } catch (e) { /* only a polish */ } return; } catch (e) { /* measure now */ } }
    try { lists(root); parts(root); arrows(root); glue(root); allSteps(root); } catch (e) { /* only a polish */ }
    root.querySelectorAll('.katex-display.av-steps').forEach(el => { if (!top(el)) return; const c = box(el); if (!c) return; stepSize(el, c, 8); el.dataset.fit = '1';
      const ann = parseFloat(el.style.fontSize) < 75 && !el.dataset.loose && window.katex && el.querySelector('annotation[encoding="application/x-tex"]');   /* one piece is far too wide: draw it with brackets that can break */
      if (!ann) return; el.dataset.loose = '1'; const tx = loose(ann.textContent); if (tx === ann.textContent) return;
      try { const host = document.createElement('span'); noBig = true; try { window.katex.render(tx, host, { displayMode: true, throwOnError: false }); } finally { noBig = false; }
        const n = host.firstChild; if (!n || host.querySelector('.katex-error') || !n.classList.contains('katex-display')) return;
        n.dataset.loose = '1'; el.replaceWith(n); arrows(n.parentNode); if (steps(n)) stepSize(n, c, 8); else n.classList.add('av-hang'); n.dataset.fit = '1'; } catch (e) { /* keep the first drawing */ } });
    root.querySelectorAll('.katex-display').forEach(el => { if (top(el) && !el.classList.contains('av-hang') && !el.classList.contains('av-steps') && !el.style.fontSize) el.classList.add('av-nw'); });
    root.querySelectorAll('.katex-display, .katex').forEach(el => {
      if (el.classList.contains('katex') && el.closest('.katex-display')) return;
      if (!top(el) || (el.dataset.fit === '1' && !again) || el.classList.contains('av-steps')) return;
      const c = box(el); if (!c) return;
      if (!tooWide(el, c)) return;
      const display = el.classList.contains('katex-display'), ann = el.querySelector('annotation[encoding="application/x-tex"]');
      let cur = el;
      if (ann && window.katex && el.dataset.fit !== '1' && loose(ann.textContent) !== ann.textContent) {
        try { const host = document.createElement('span'); noBig = true; try { window.katex.render(loose(ann.textContent), host, { displayMode: display, throwOnError: false }); } finally { noBig = false; } const n = host.firstChild; if (n && !host.querySelector('.katex-error') && !(n.classList && n.classList.contains('katex-error'))) { if (display && n.classList) n.classList.add('av-nw'); const pp = el.querySelector('.av-p'); if (pp && !display) { const lb = n.querySelectorAll('.katex-html > .base'); if (lb.length) { lb[lb.length - 1].appendChild(pp); n.dataset.glued = '1'; } } el.replaceWith(n); cur = n; try { arrows(n.parentNode || n); } catch (e) { /* polish */ } } } catch (e) { /* keep the first drawing */ }
      }
      cur.dataset.fit = '1';
      if (tooWide(cur, c)) {   /* still too wide: smaller, never a scroll bar */
        let bases = cur.querySelectorAll('.katex-html > .base'), right = 0, left = c.getBoundingClientRect().left + (parseFloat(getComputedStyle(c).paddingLeft) || 0); bases.forEach(b => { right = Math.max(right, b.getBoundingClientRect().right); });
        const need = avail(c) / Math.max(1, right - left);
        if (display) {   /* one line, smaller (font size, measured again), or wrapped with indented next lines when it would get below 85% */
          if (steps(cur)) {   /* new line at an arrow; a step that is still wider than the space is made smaller */
            stepSize(cur, c, 30);
            return;
          }
          for (let k = 0, f = Math.floor(need * 100) - 1; k < 4 && f >= 85; k++, f -= 3) { cur.style.fontSize = f + '%'; if (!tooWide(cur, c)) return; }
          cur.style.fontSize = ''; cur.classList.remove('av-nw'); cur.classList.add('av-hang');
          if (tooWide(cur, c)) {   /* one piece that cannot wrap (a table, a wide matrix): smaller */
            let w = 0; cur.querySelectorAll('.katex-html > .base').forEach(b => { w = Math.max(w, b.getBoundingClientRect().width); });
            const bs = cur.querySelectorAll('.katex-html > .base').length, ht = cur.querySelector('.katex-html'), ind = bs > 1 && ht ? parseFloat(getComputedStyle(ht).paddingLeft) || 0 : 0;   /* the next lines start at the indent */
            const r = avail(c) / Math.max(1, w + 12 + ind); if (r < 1) cur.style.fontSize = Math.max(45, Math.floor(r * 100)) + '%';
          }
          return;
        }
        const ratio = Math.max(0.45, need); if (ratio < 1) cur.style.zoom = String(ratio);
      }
    });
  }
  /* only a real change of width (a phone turned, a window resized; not the address bar of a phone showing or hiding): what was fitted
     for the old width is undone and measured again, so a formula shrunk in portrait is full size in landscape and the other way round */
  let t = null, lastW = window.innerWidth;
  const redo = () => {
    if (!document.querySelector('.ex, .dl, #viewPortal, main')) return;
    document.querySelectorAll('[data-fit="1"]').forEach(el => { if (el.classList.contains('av-steps') || !el.getClientRects().length) return;   /* a hidden one keeps its size: it cannot be measured */ el.style.fontSize = ''; el.style.zoom = ''; if (el.classList.contains('av-hang')) { el.classList.remove('av-hang'); el.classList.add('av-nw'); } });
    fit(document.body, true);
  };
  window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (window.innerWidth === lastW) return; lastW = window.innerWidth; redo(); }, 250); });
  /* document.fonts says "loaded" also BEFORE the first formula has asked for its font: a formula measured then was too wide once the real font came in. Measure again after every font that arrives. */
  try { let f = null; document.fonts.addEventListener('loadingdone', () => { clearTimeout(f); f = setTimeout(redo, 60); }); } catch (e) { /* only a polish */ }
  addCss();   /* at once: the room around fractions must not come in after a page has measured its text (it cut the options of the games) */
  window.AvantiMathFit = Object.freeze({ fit, prose, lines, parts, rows });
})();
