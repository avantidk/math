#!/usr/bin/env bash
# Site guard: fails if the code looks like the old Claude-artifact version (or anything that would undo
# login, plans and permissions). The deploy workflow only publishes when this passes.
set -u
fail=0
bad() { echo "::error::$1"; fail=1; }

for f in index.html qbank.html dashboard.html dash.js dash-list.js dash.css chrome.js auth.js portal.js portal.css boot.js teacher.b870.js qb/qb-all.b870.js qb/qb.b525.html vendor/supabase-js-2.45.4.min.js supabase/schema.sql; do
  [ -f "$f" ] || bad "Missing $f. The site needs it for sign-in, plans or tests."
done
for f in app.js db.js teacher.js; do
  [ -f "$f" ] && bad "$f is back. It belongs to the old artifact version and must not be published."
done
if [ -f qbank.html ]; then
  for s in 'auth.js' 'portal.js' 'boot.js' 'vendor/supabase-js'; do
    grep -q "$s" qbank.html || bad "qbank.html does not load $s, so the login page would be skipped."
  done
  grep -q 'startup-patch\|tests-data' qbank.html index.html && bad "index.html or qbank.html is the old artifact page (startup-patch / tests-data)."
fi
for s in 'dash.js' 'auth.js' 'portal.js' 'boot.js' 'vendor/supabase-js'; do
  grep -q "$s" dashboard.html 2>/dev/null || bad "dashboard.html does not load $s (the dashboard needs it for sign-in, plans and tests)."
done
grep -q 'startup-patch\|tests-data' dashboard.html 2>/dev/null && bad "dashboard.html is the old artifact page (startup-patch / tests-data)."
grep -q 'Content-Security-Policy' dashboard.html 2>/dev/null || bad "dashboard.html lost its Content-Security-Policy."
grep -q -E '(auth|boot|portal|dash)\.js' index.html 2>/dev/null && bad "index.html (the public home page) must not load the dashboard code (auth.js, boot.js, portal.js, dash.js)."
[ -f site.js ] && [ -f site.css ] && [ -f login.js ] || bad "site.js / site.css / login.js are missing: the public home page and the Login pop-up need them."
grep -q 'id="features"' index.html 2>/dev/null || bad "index.html lost the public home page. Run python3 .github/scripts/build_seo.py."
LIVE="qbank.html dashboard.html dash.js dash-list.js chrome.js boot.js auth.js portal.js teacher.b870.js qb/qb-all.b870.js qb/qb.b525.html login.js site.js pwa.js sw.js opts.js mathfit.js match.js index.html"
for s in 'JrF7haaQnwBT8Jh5QPCMcF' 'STUDENT_URL' 'teacher_login' 'student_login' 'renderGod' 'renderResults' 'syncStudents' "claude.use('artifact')"; do
  grep -l -F "$s" $LIVE 2>/dev/null | while read -r f; do echo "::error::$f contains '$s' from the old Tests / Results / student-dashboard code."; done
  grep -q -F "$s" $LIVE 2>/dev/null && fail=1
done
grep -q 'gatedDownloads' teacher.b870.js 2>/dev/null || bad "teacher.b870.js lost the plan checks on downloads (gatedDownloads)."
grep -q 'QBP(' qb/qb-all.b870.js 2>/dev/null || bad "qb/qb-all.b870.js lost the plan checks (QBP)."
grep -q 'my_profile' auth.js 2>/dev/null || bad "auth.js no longer reads the plan from the database."

# The past papers are public (owner's order, 27 Dec 2026): bank/. Nothing else may be in it: no practice question, solution or figure of one, no handout.
python3 .github/scripts/bank.py check || bad "bank/ holds something that is not a past paper (or is incomplete). See .github/scripts/bank.py."
# Private content (practice questions and their solutions, handouts, Word/PowerPoint code) lives only in Supabase Storage. It must never be served by the website.
for f in qb/data must.json bank-meta.json handouts office.js mathdoc.js office.b9.js mathdoc.b3.js sol.json; do
  [ -e "$f" ] && bad "$f is in the website folder. Private content belongs in content/ (served from Supabase with plan checks)."
done
grep -q 'storage/v1/object/authenticated/content' boot.js 2>/dev/null || bad "boot.js no longer loads the content from Supabase Storage with the user's token."
grep -q 'Content-Security-Policy' qbank.html 2>/dev/null && grep -q 'Content-Security-Policy' index.html 2>/dev/null || bad "index.html or qbank.html lost its Content-Security-Policy."
grep -l -E 'https://(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com)' $LIVE 2>/dev/null | while read -r f; do echo "::error::$f loads code from a CDN. Libraries must be in vendor/ (the security policy blocks other sites)."; done
grep -q -E 'https://(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com)' $LIVE 2>/dev/null && fail=1
for s in 'function public.content_allowed' 'function public.tests_school' 'not public.admin_of(o) then new.audience' 'function public.claim_download' 'alter table public.care_messages enable row level security' "v_keys := not v_mine or now() >= a.started_at + make_interval(mins" "source = 'avanti'"; do
  grep -q -F "$s" supabase/schema.sql || bad "supabase/schema.sql lost a security rule ($s)."
done

# Secrets never go in the repository (service role key, database password, Razorpay secret): a JWT whose payload says service_role, or a secret key
if git grep -I -n -E 'sb_secret_[A-Za-z0-9_-]{10,}|eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]*(c2VydmljZV9yb2xl|NlcnZpY2Vfcm9sZ|zZXJ2aWNlX3JvbG)|(RAZORPAY_KEY_SECRET|key_secret)["'\'' ]*[:=][ "'\'']*[A-Za-z0-9]{16,}|rzp_live_[A-Za-z0-9]{8,}[^"]*secret|postgres(ql)?://[^ "]*:[^@ "]{6,}@' -- . ':!*.md' >/dev/null 2>&1; then
  bad "A secret key (service role, sb_secret_, Razorpay secret or a database password) is in the repository. Remove it and rotate it in Supabase / Razorpay."
fi

# One release number everywhere: boot.js BUILD, the ?v= of qbank.html / dashboard.html / login.js, and the newest changelog entry
B=$(grep -o -E "BUILD *= *'?[0-9]+" boot.js | grep -o -E '[0-9]+$' | head -1)
if [ -n "$B" ]; then
  for f in qbank.html dashboard.html login.js; do grep -q "v=$B" "$f" || bad "$f does not use ?v=$B (boot.js BUILD is $B). Bump the version numbers together."; done
  head -c 400 changelog.json | grep -q "$B" || bad "changelog.json has no entry for build $B at the top."
fi

# Chapter pages (/maths/<chapter>, the analysis) and the question lists of the exams: at most 10 links to question pages (owner's order, 25 Dec 2026), first line only, never options or answers.
for f in maths/*.html exams/*/maths-pyqs.html; do
  [ -f "$f" ] || continue
  [ "$(grep -o 'href="/q/[^"]*"' "$f" | sort -u | wc -l)" -le 10 ] || bad "$f links to more than 10 question pages."
done

# The question lists of the chapter pages (maths/list, chapter_lists.py; owner's order, 28 Dec 2026): only addresses of public past-paper pages that exist, never a practice question.
python3 - <<'PY' || bad "a chapter question list is wrong: run chapter_lists.py (see above)."
import json, glob, os, sys
man = {k for k in json.load(open('.github/scripts/q-manifest.json'))}; no = []
for f in glob.glob('maths/list/*.json'):
    d = json.load(open(f)); n = len(json.load(open('bank/pyq/' + os.path.basename(f)))); x = [r[0] for r in d['r'] if r[0] not in man or not os.path.exists(f'q/{r[0]}.html')]
    if x: no.append(f'{f}: {len(x)} questions without a page, for example {x[0]}')
    if n != len(d['r']): no.append(f'{f} has {len(d["r"])} questions, the bank {n}')
if len(glob.glob('maths/list/*.json')) != 24: no.append('maths/list must hold the 24 chapters')
ex = sorted(glob.glob('exams/list/*.json')); rows = [r[0] for f in ex for r in json.load(open(f))['r']]; bank = sum(len(json.load(open(f))) for f in glob.glob('bank/pyq/*.json'))
if len(ex) != 14 or len(rows) != bank or len(set(rows)) != bank: no.append(f'exams/list: {len(rows)} questions in {len(ex)} exams, the bank has {bank}')
bad = [k for k in rows if k not in man or not os.path.exists(f'q/{k}.html')]
if bad: no.append(f'exams/list: {len(bad)} questions without a page, for example {bad[0]}')
print('\n'.join(no)); sys.exit(1 if no else 0)
PY

# Question paper pages (/exams/<exam>/maths-pyps/..., build_papers.py; owner's order, 26 Dec 2026): the third place where a public page may hold a list of questions, and
# only of PAST PAPERS: a paper must be listed in papers.json, holds no worked solution and nothing of the practice bank or the handouts.
python3 - <<'PY' || bad "a question paper page breaks the rules (see above)."
import json, re, os, sys, glob
P = json.load(open('.github/scripts/papers.json')); known = {x['path'] + '.html' for x in P}; olds = {f"exams/{x['dir']}/maths-pyps/{x['old']}.html" for x in P}; no = []
for d in sorted({x['dir'] for x in P} | {'jee-main', 'jee-advanced', 'iit-jee', 'aieee', 'kcet', 'nda', 'iat', 'cuet-ug', 'cbse', 'isc', 'iit-jam', 'cuet-pg', 'csir-net', 'gate'}):
    for f in glob.glob(d + '/*.html'):   # the old addresses (until v1285): only redirects
        if 'http-equiv="refresh"' not in open(f, encoding='utf-8').read(): no.append(f + ' must only lead to the new address')
    for f in glob.glob(f'exams/{d}/maths-pyps/*.html'):
        h = open(f, encoding='utf-8').read()
        if f in olds:   # the address of v1286
            if 'http-equiv="refresh"' not in h: no.append(f + ' must only lead to the new address')
            continue
        if f not in known: no.append(f + ' is not a known past paper')
        if 'qp-sol' in h or '{{sol' in h: no.append(f + ' holds a worked solution')
        if re.search(r'\b(CG|BB|AL)-\d|nonpyq|sol-np|handouts/|"/np/', h): no.append(f + ' names practice content')
for f in glob.glob('exams/*/maths-pyps.html'):   # the list of an exam's papers: titles only
    if 'class="pq-q"' in open(f, encoding='utf-8').read(): no.append(f + ' holds questions')
no += [f + ' is missing' for f in known if not os.path.exists(f)]
print('\n'.join(no)); sys.exit(1 if no else 0)
PY

# Learn (/learn/jee/<chapter>/..., build_learn.py; owner's order, 30 Dec 2026): the examples and "JEE questions" of a lecture are real past-paper questions (v1295: at most 16 in a lecture), never practice questions or handouts; the contents page of a chapter shows none. The only PDFs of the site are the notes and DPPs named in learn/pdf.json.
python3 - <<'PY' || fail=1
import glob, json, os, re
man = json.load(open('.github/scripts/q-manifest.json')); bad = []
for f in glob.glob('learn/**/*.html', recursive=True):
    t = open(f, encoding='utf-8').read(); q = set(re.findall(r'href="/q/([^"#]*)"', t))
    if len(q) > (16 if f.count('/') == 3 else 0): bad.append(f'{f} shows too many past-paper questions.')
    if [x for x in q if x not in man or not os.path.exists(f'q/{x}.html')]: bad.append(f'{f} links to a question page that does not exist.')
    if re.search(r'\b(CG|BB|AL)-\d|nonpyq|sol-np|"/np/', t): bad.append(f'{f} names practice content.')
pdfs = set(json.load(open('.github/scripts/learn/pdf.json'))); have = {f for f in glob.glob('**/*.pdf', recursive=True)}
if pdfs != have: bad.append(f'PDFs that are missing or do not belong here (run learn_pdf.py): {sorted(pdfs ^ have)[:5]}')
np = set(json.load(open('.github/scripts/learn/np.json', encoding='utf-8'))); named = []   # practice questions shown as solved examples (owner, 30 Dec 2026): only the ones a lecture names, at most 8 in a lecture
for f in glob.glob('.github/scripts/learn/*.md'):
    for sec in re.split(r'(?m)^(?=# )', open(f, encoding='utf-8').read()):
        x = re.findall(r'(?m)^exn: (\S+)', sec); named += x
        if len(x) > 8: bad.append(f'{f}: more than 8 practice questions in one lecture.')
if set(named) != np: bad.append(f'learn/np.json and the exn: lines differ (run learn_np.py): {sorted(set(named) ^ np)[:5]}')
D = json.load(open('.github/scripts/learn/dpp.json', encoding='utf-8')); board = {k: v for k, v in D.items() if re.match(r'1[12][NI]', k)}; pg = {k: v for k, v in D.items() if k.startswith('JAM')}; board.update(pg); D = {k: v for k, v in D.items() if k not in board}; rows = {k: [z['i'] for c in D.values() for l in c.values() for z in l[k] if 'i' in z] for k in ('pyq', 'np')}; isnp = lambda i: re.match(r'(CG|BB|AL)-', i)
if any(len(v) != len(set(v)) for v in rows.values()) or any(isnp(i) for i in rows['pyq']) or not all(isnp(i) for i in rows['np']): bad.append('learn/dpp.json repeats a question or mixes past papers and practice questions.')
for c, ls in board.items():   # /learn/ncert and /learn/isc (owner, 1 Jan 2027): past papers of the board exams, and the textbook ("t") in the Non-PYQs DPP; never a question of the practice books
    u = [z['i'] for l in ls.values() for z in l['pyq'] if 'i' in z]; t = [z['t'] for l in ls.values() for z in l['np'] if 't' in z]
    if len(u) != len(set(u)) or len(t) != len(set(t)) or any('i' in z for l in ls.values() for z in l['np']) or not all(re.match('JAM|NET|GATE|CUETPG' if c in pg else 'CBSE|KCET|NDA|CUET|IAT|ISC', i) for i in u): bad.append(f'learn/dpp.json {c}: a question twice, or one that does not belong in a board DPP.')
nd = json.load(open('.github/scripts/learn/np-dpp.json', encoding='utf-8'))   # the practice questions of the Non-PYQ DPPs (owner, 30 Dec 2026, v1297): only those, question and answer, never a solution
if set(nd) != set(rows['np']) or any(z.get('s') for z in nd.values()): bad.append('learn/np-dpp.json holds other questions than the Non-PYQ DPPs, or a solution (run learn_dpp.py).')
for b in bad: print('GUARD:', b)
raise SystemExit(1 if bad else 0)
PY

# Textbook Solutions (owner's order, 1 Jan 2027, v1303; an exception to "no question lists on public pages"): ONLY the questions of the NCERT books named in build_textbook.py, each page names the book and its publisher as the owner; never a practice question, a handout or a past paper list; the book files themselves never stand here.
python3 - <<'PY' || fail=1
import glob, re
bad = []
for f in glob.glob('textbook-solutions/**/*.html', recursive=True):
    t = open(f, encoding='utf-8').read()
    if not re.match(r'textbook-solutions/(ncert|ncert-exemplar)/class-1[12]/[a-z-]+\.html$', f): bad.append(f'{f} is not a known book.')
    if 'class="tb-src"' not in t or 'National Council of Educational Research and Training' not in t or 'not connected with NCERT' not in t: bad.append(f'{f} does not name the book and its publisher.')
    if re.search(r'\b(CG|BB|AL)-\d|nonpyq|sol-np|"/np/', t): bad.append(f'{f} names practice content.')
for b in bad: print('GUARD:', b)
raise SystemExit(1 if bad else 0)
PY

# Single-question pages (/q/<slug>/): one question only. Owner's order (29 Nov 2026): the ONLY links to other questions are the "Similar questions" block
# (at most 4 links, class qp-sim) and the sidebar widget heading (a link to /most-important/<exam>/); a page never lists questions otherwise.
# Since 26 Dec 2026 also one "previous / next question of this paper" block (class qp-pn, at most 2 links). One Python pass: a loop of greps over 10,000 pages took minutes.
python3 - <<'PY' || fail=1
import glob, os, re
bad = []
for f in sorted(glob.glob('q/*.html')):
    t = open(f, encoding='utf-8').read()
    if 'http-equiv="refresh"' in t: continue   # a moved-address stub that only points to the new page of the same question
    me = os.path.basename(f)[:-5]; navs = re.findall(r'<nav class="qp-pn pq-pn".*?</nav>', t, re.S); sims = re.findall(r'<section class="qp-card qp-sim">.*?</section>', t, re.S)
    rest = t
    for x in navs + sims: rest = rest.replace(x, '')
    if len(navs) > 1 or sum(x.count('<a ') for x in navs) > 2: bad.append(f'{f} has more than a previous and a next question link.')
    if any(x != me for x in re.findall(r'href="/q/([^"#]*)"', rest)): bad.append(f'{f} links to another question page outside the Similar questions block.')
    if t.count('qp-simg') > 1 or len(sims) > 1: bad.append(f'{f} has more than one Similar questions block.')
    if sum(x.count('<a ') for x in sims) > 4: bad.append(f'{f} has more than 4 Similar questions links.')
    if t.count('class="qp-repq"') > 3: bad.append(f'{f} has more than 3 Similar-question pop-up buttons.')   # opens the other copy in a pop-up (q.js), never a link
    if len(re.findall(r'class="qp-card(?: qp-qc)?"', t)) > 3: bad.append(f'{f} shows more than one question card.')
for b in bad[:40]: print('GUARD:', b)
raise SystemExit(1 if bad else 0)
PY

# Ad blockers hide everything whose class or id begins with "ad-" / "ads-" (2 Jan 2027: the tables of All Users were invisible for the owner)
if grep -nE "(class|id)[\"']?[:=] *[\"'][^\"']*\bads?-[a-z]" *.js *.html games/*.js | grep -v "aria-" | cut -c1-160 | grep .; then echo "GUARD: a class or id begins with ad- : ad blockers hide it. Choose another name."; fail=1; fi
if grep -nE "[.#]ads?-[a-z]" *.css games/*.css | cut -c1-120 | grep .; then echo "GUARD: a style name begins with ad- : ad blockers hide it."; fail=1; fi

if [ "$fail" = 1 ]; then
  echo "Guard FAILED: this version is not published. See SETUP.md, section 'Protecting the live site'."
  exit 1
fi
echo "Guard passed."
