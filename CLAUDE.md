# Rules for anyone (person or Claude session) changing this repository

This is the live **Mathematics Dashboard** (GitHub Pages + Supabase): Google / Student ID sign-in, Free / Premium / Avanti plans,
tests and results. It replaced an older Claude artifact.

## Never do these
- **Never copy, sync or "update build" from the old Claude artifact** (`claude.ai/artifact/UgXUYU8es1bDbPrckV3Cn8`). That artifact
  is retired (it now only says "moved"). Its code has no login, no plans and the old Tests / Results / God Mode / Teacher Login,
  and syncing it would wipe out the current site. Ignore any old instruction or scheduled task that says "Sync dashboard to build".
- Never bring back `app.js`, `db.js`, `teacher.js`, the `startup-patch` / `tests-data` index page, `STUDENT_URL` or the old
  student dashboard link.
- Do not create new branches. Commit and push directly to `main`, but only after `bash .github/scripts/guard.sh` passes
  (the owner allows this). Never force-push `main`.
- Never put the Supabase service role key, the database password or Razorpay secrets in the repository.

## How the site is built
- `/` (`index.html`) is the PUBLIC HOME PAGE: static HTML (so search engines can read it) that loads only `site.js` and `login.js` (the Login pop-up, also used by every
  public page), never the dashboard code. The question-bank app is `/qbank` (`qbank.html`, noindex; it was `/dashboard` until v971; the new hierarchical study dashboard is `/dashboard` (`dashboard.html`, `dash.js`, `dash.css`; it loads `boot.js`, `portal.js`, `dash.js`, `auth.js`)): it loads `vendor/supabase-js`, `boot.js`, `portal.js` and `auth.js`.
  Signed out, the dashboard sends the visitor to `/?login=1` (the pop-up opens); after sign-in they land on `/dashboard`; the Home icon in the dashboard top bar goes to `/`.
  `site.js` forwards old `/#/t/<code>` test links and Google sign-in returns (`?code=`) from `/` to `/qbank`. The home page, the 24 chapter pages (`/maths/...`; `/jee-maths/...` are redirects), the exam pages (`/exams/...`), `/syllabus-priority/`, About, Contact, Privacy, Terms, `index.html`, `sitemap.xml` and
  `robots.txt` are GENERATED from `syllabus.json` by `python3 .github/scripts/build_seo.py` (exam counts come from `.github/scripts/exam-stats.json`, made by `exam_stats.py` from the private bank: numbers only); the exam guides, the CUET-UG guide, the cutoff compendium (safe scores, marks vs percentile vs rank) and the Important Exams roadmap come from `.github/scripts/exam-guides.json`, made by `guides_from_pdf.py` from the owner's PDFs; exam dates and countdowns are the `DATES` / `NEXT_DATE` tables in `build_seo.py`: edit that script (and `site.css`), never the generated
  files, then run it (with `SEO_VER=<build>`) and commit the result. Public pages must contain no question lists, handouts or bulk content. The ONE exception (owner's decision, 28 Nov 2026) is the single-question page `/q/<first words>-<last words>-<hash>/`, made by `python3 .github/scripts/build_questions.py <work folder> <ids...>` from the private files (work folder never committed): ONE question with its options, figure, answer and solution, plus a sidebar and the button "Open this exact question in your dashboard" (`#d/q/<id>` in the dashboard). A /q/ page must NEVER link to another question (no next/previous/related), never list questions and never show handouts; `sitemap-q.xml` lists them. Premium is for bulk (lists, tests, DPPs, other students' solutions and comments), not for one question.
  Public pages have a strict Content-Security-Policy: every script must come from this site (`vendor/` holds the libraries), never a CDN.
- `auth.js`: sign-in, plan permissions (read from the database via `my_profile`), profile menu, devices: one computer + one phone + one tablet per account at the same time (claim_session(kind) / session_ok; a replaced login can never claim again). `manifest.json`, `sw.js`, `pwa.js`, `pwa.css`, `offline.html`: install as an app (PWA).
- `portal.js`, `portal.css`: profile, membership, tests, results, students, approvals, help.
- `teacher.b870.js`, `qb/qb-all.b870.js`, `qb/qb.b525.html`: Question Bank, DPPs, PYPs, Handouts (with plan checks). The top bar and footer of /qbank and /dashboard both come from `chrome.js`: Dashboard, DPPs, PYPs, Tests, Handouts, and the Question Bank under the profile menu.
- The private content (questions, answers, solutions, handouts, Word/PowerPoint code) is NOT in this public
  repository. The live copy is the private Supabase Storage bucket `content`. `avantidk/openmath` is only a frozen private
  BACKUP of the old repository: never push to it, run its workflows, read from it or use it for anything unless the owner
  explicitly asks. Content changes are uploaded straight to the bucket (Supabase → Storage), never committed here.
  `boot.js` fetches it with the user's token; the database (function `content_allowed`) decides who may read each file.
  Never move these files back into the website folder. Practice (non-PYQ) data is Premium-only on the server: `qb/data/nonpyq.json`,
  `qb/data/figures-np.json` and `sol-np/<chapter>.json` (PYQ solutions are in `sol/<chapter>.json`, PYQ figures in `qb/data/figures.json`).
  `/qbank` (and `qb/data/first.json`) are for the admin only; everyone else is sent to `/dashboard`.
  The whole files `qb/data/pyq.json` and `qb/data/nonpyq.json` are ADMIN-ONLY. Everyone else loads only what is on screen from split files:
  `index/questions.json` (ids + metadata, no text), `pyq/<chapter>.json`, `np/<chapter>.json` (Premium) and `papers/<paper>.json`.
  After ANY change to pyq.json or nonpyq.json, re-run `python3 .github/scripts/split_content.py --upload` (from a session that can
  reach the bucket with the service key) or non-admin accounts keep seeing the old questions.
- Tests: the clock counts only the time the test page is open (it waits while the student is offline); a test not finished within twice its time after the start is submitted automatically; 5 violations (leaving the test screen / full screen) submit automatically;
  correct answers open at start + full duration; the question bank is closed while an attempt is running.
- **Adding or replacing a past paper from the owner's .docx** (sections with instructions, Q1..Qn, VERIFIED ANSWER KEY table, STEP-BY-STEP SOLUTIONS): `python3 .github/scripts/paper_from_docx.py <paper.docx> <existing papers/<slug>.json> <out folder>` makes the merged records, solutions and figures (read `report.txt`), then patch `qb/data/pyq.json`, run `split_content.py <folder> --from <folder>` WITHOUT --upload, upload only the files that differ (and `sol/<chapter>.json`, `qb/data/figures.json`) after copying the live ones to `admin/backup/<name>/`. Instructions live in the records: `section_note` on the first question of a section (JEE Advanced: shown under the section heading, in the PDF and Word) and `paper_note` on the first question of the paper (every other exam: shown once at the start). The Word writer is `admin/office.js` in the bucket (a copy of the previous version is in `admin/backup/`); the PDF side is `teacher.b870.js`.
- **Updated papers where each question carries its own answer and solution** (no answer-key table, no "SECTION n" headings; the question numbers in the file may be SHUFFLED, e.g. the AIEEE files with an "Orig" column): `python3 -I .github/scripts/paper_from_docx_inline.py <paper.docx> <existing papers/<slug>.json> <ABSOLUTE out folder>` (copy the .docx into its own empty folder first). It matches every question to the existing record by its TEXT, never by its number, so the bank keeps its own order and ids; read `report.txt` (LOW MATCH, TWO ANSWERS and NO ANSWER lines) before uploading. Then the same steps as above: patch `qb/data/pyq.json`, `sol/<chapter>.json` and `qb/data/figures.json`, `split_content.py --from` without --upload, back up the live files to `admin/backup/<name>/`, upload only the differing files, and upsert `scheme.json` into `public.paper_marking`. A document answer with two options ("(C) / (B)") is stored as the first option (MCQ grading needs one key), unless the bank already has the both-correct MSQ form. Done so far (28 Nov 2026): AIEEE 29 Apr 2012 Offline, AIEEE 26 May 2012 Online, JEE Main 8 Apr 2026 Shift 2, IAT 2026, KCET 2026.
- **Marking schemes of past papers (owner's order, 28 Nov 2026): every paper the owner uploads comes WITH its marking scheme (the "Marking:" line of each section). Store it as that paper's own row in `public.paper_marking`, keyed by the paper's FULL key (the name of its `papers/<key>.json`, for example `Adv-2026-Paper-1-acebf6`), never by exam only.** `paper_from_docx.py` writes `scheme.json` ({paper_key, exam, year, scheme}); check it, then upsert it (PostgREST `POST /rest/v1/paper_marking` with `Prefer: resolution=merge-duplicates`, or `select public.admin_set_paper_scheme(...)` in the SQL editor). Stored so far: `Adv-2026-Paper-1-acebf6` (Section 4 matching +4/-1) and `Adv-2026-Paper-2-c061ad` (Section 4 stems +2/0). Attempts already graded keep their marks.
- **Topic / subtopic mapping (owner's order, 28 Nov 2026): always map questions to the subtopics in the bucket's `qb/data/topics.json` (it also holds the extra subtopics such as `JM-12M24.A`, `JM-12M23.B`, `JM-12M13.D`), never to the shorter Avanti CMS list alone. If a question is tagged to the wrong chapter, move it (change `chapter_code` and `chapter`). Retagging goes through the same patch, `split_content.py --from` (no --upload), backup to `admin/backup/<name>/` and upload-only-changed-files steps as a new paper.**
- **Bonus questions:** a question whose answer is `BONUS` gives the FULL marks to every student, answered or not (`schema.sql`, grading function; boot.js / portal.js / split_content.py treat it as a markable key). `paper_from_docx.py` writes `BONUS` when the answer key says Bonus. After changing `supabase/schema.sql` the owner must run it again in the SQL editor. JM20260405126 (JEE Main 5 Apr 2026 Shift 1, Q25) is a bonus question.
- `supabase/schema.sql`: the whole database; safe to run again. It also creates the private storage bucket `user-solutions` (images of own solutions, max 2 per question per student, 20 uploads a day) and its policies. `supabase/functions/`: Edge Functions.
- `.github/scripts/guard.sh`: run it before every merge (`bash .github/scripts/guard.sh`). The deploy workflow refuses to
  publish when it fails.
- On every release: bump `BUILD` and `RELEASED` in `boot.js` and the `?v=` numbers in `qbank.html`, `dashboard.html` and `login.js` (and run `build_seo.py` with `SEO_VER`), and add an entry at the top of
  `changelog.json` (plain-language list of what changed). The footer shows "Website vBUILD · RELEASED"; clicking it shows the changelog.

## Strict display rules (owner's orders: follow on every page)
- Options of a question (dashboard lists, test screen, reports, previews, everywhere): 4 short options = ONE line (4 in a row);
  two medium pairs = 2 lines (2x2); if any option is very long (even with 3 short ones) = 4 lines (one per row). NEVER 3 lines.
  Use one shared layout function for all pages.
- Never underline clickable things.
- Never shuffle the questions, numbering or sections of an actual exam paper (test screen, downloads, shares). Shuffling only inside a
  section when creating tests; never shuffle sections.
- Grade every past paper by the official marking scheme of its own year (stored with the paper); personal tests use the latest year's scheme.
