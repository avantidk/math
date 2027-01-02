# अंक-IT Mathematics Dashboard

**Free maths practice for Class 11 and 12: JEE Main, JEE Advanced, CBSE, ISC, CUET-UG, KCET, NDA, IAT, IIT JAM, CUET-PG, CSIR-NET and GATE.**
Previous year questions and papers with full solutions, practice questions, DPPs, handwritten handouts, NTA-style online tests and maths games.

**Website: [unkganit.com](https://unkganit.com)**

---

## What you can do here

| Feature | What it gives you |
|---|---|
| **Study: Learn** | Lecture-wise class notes with figures, solved examples from past papers, a PDF of every lecture and two DPPs with answer keys. Ready: Straight Lines, Circle, Conic Sections, Three Dimensional Geometry |
| **PYQs** | 13,600+ previous year questions of 10 exams, 2000 to 2026, chapterwise and topicwise, each with its answer and full solution |
| **Past papers** | 385 whole papers with answer keys and free PDFs: JEE Main, JEE Advanced, IIT-JEE, AIEEE, CBSE Class 12, ISC Class 12, CUET-UG, KCET, NDA, IAT, IIT JAM, CUET-PG, CSIR-NET and GATE |
| **Non-PYQs** | 10,000+ practice questions from books and sheets, by chapter, subtopic and level (L1 easy, L2 medium, L3 hard) |
| **DPPs/Exercises** | Ready-made practice sheets, or your own from the Mix DPP Maker (PYQs, Non-PYQs or both) |
| **Handouts** | Handwritten-style revision notes for Class 11 and 12 |
| **Tests/Exams** | The real exam window with timer, question palette and official marking: past papers, chapter-wise and full-length mocks, or a test you design |
| **Reports** | Score, accuracy, your rank, topic analysis and time per question |
| **Chapterwise analysis** | How often each exam asks every chapter and topic, year by year |
| **Games** | Tug of War, Cricket Run Chase and Relay Race with real exam questions, made for the classroom smart board |
| **I am with you** | Write privately to Ankit about studies, stress, family or the future, and get a personal answer. Helplines and short self-help pages are open to everybody |

## Open to everyone, no login needed

- [Learn](https://unkganit.com/learn): lecture-wise notes for JEE Main and JEE Advanced
- [Maths chapterwise analysis](https://unkganit.com/maths): every chapter and exam in numbers
- [Chapterwise questions (PYQs)](https://unkganit.com/maths-pyqs): for example [JEE Main](https://unkganit.com/exams/jee-main/maths-pyqs). Click the paper name or any option to open the question with its solution
- [Previous year papers (PYPs)](https://unkganit.com/maths-pyps): whole papers with answer key and PDF
- [Syllabus](https://unkganit.com/syllabus) and [marking scheme](https://unkganit.com/marking-scheme) of every exam
- [Exams](https://unkganit.com/exams): pattern, dates, cutoffs and colleges
- [Free latest papers](https://unkganit.com/free-paper): take the latest paper of an exam as a timed test, with the full result
- [I am with you](https://unkganit.com/i-am-with-you): short pages for a hard day, and helplines
- [Games](https://unkganit.com/games): play online or download to play offline

## Why sign up?

Signing up is free, and **all Premium features are free for the first 7 days** (no payment details, nothing is charged by itself). You need an account:

- to **save your scores and track your performance**
- to open **Non-PYQs (practice questions) and handouts**, which are only in the dashboard. Most of them are part of Premium

## How to start

1. Open **[unkganit.com](https://unkganit.com)** and click **Login**.
2. Sign in with **Google** (Avanti students can use their Avanti ID).
3. A short form opens. Every field is optional, and you can skip it. There is one kind of account for everybody.
4. Your dashboard opens at [unkganit.com/dashboard](https://unkganit.com/dashboard).

## Plans

| Plan | Price | What you get |
|---|---|---|
| **Free** | ₹0 | All PYQs with answers and solutions, PDFs of past papers and PYQs with answer key, tests and mocks from PYQs, reports with topic analysis, the first Class 11 and Class 12 handouts to view, three questions in I am with you |
| **Premium** | ₹365 a year, the same for everybody | Adds all practice questions, DPPs and the Mix DPP Maker (files with up to 50 practice questions a day), all handouts, PDFs with worked solutions, your rank, and I am with you without a limit |

Avanti Fellows students and staff get Premium free.

---

## Help and contact

- Email: **unkganit@gmail.com**
- Contact page: [unkganit.com/contact](https://unkganit.com/contact)
- Found a wrong question or solution? Email us the link of the question or a screenshot.

---

## For developers

This repository is the public website. Hosting is **GitHub Pages** (behind Cloudflare); sign-in, plans, tests, results and the paid content run on **Supabase**.

| Path | What it is |
|---|---|
| `index.html`, `maths*`, `exams/`, `q/`, `learn/`, `games/` ... | Public pages. Most are generated: never edit them by hand |
| `dashboard.html`, `dash.js`, `dash-list.js`, `dash.css` | The dashboard (`/dashboard`) |
| `portal.js`, `portal.css` | Profile, membership, tests, reports, contact |
| `care.js`, `admin.js` | I am with you; the admin's tables (All Users, Other Tests Results). Loaded only when opened |
| `boot.js`, `auth.js`, `login.js` | Content loader, sign-in and plan permissions, Login pop-up |
| `chrome.js` | Top bar and footer of the dashboard |
| `teacher.b870.js`, `qb/`, `qbank.html` | The question bank engine, DPP Maker and PDFs (`/qbank` is for the admin only) |
| `site.js`, `site.css`, `chq.js`, `q.js`, `free.js` | Scripts and style of the public pages |
| `bank/` | The master copy of every past-paper question, answer, solution and figure |
| `games/` | The games, with their pictures and questions |
| `.github/scripts/build_seo.py` | Generates the home page, chapter, exam and analysis pages |
| `.github/scripts/build_questions.py`, `build_papers.py` | Generate the question pages (`/q/...`) and the whole papers |
| `.github/scripts/guard.sh`, `seo_check.py` | Checks to run before every release |
| `supabase/schema.sql` | The whole database (safe to run again) |
| `supabase/functions/` | Edge Functions: `content`, `avanti-login`, `telegram-login`, `razorpay`, `send-emails` |
| `SETUP.md` | Step-by-step setup for Supabase, Google sign-in and Razorpay |
| `CLAUDE.md` | Rules for anyone changing this repository |

Practice questions, their solutions and the handouts are **not** in this repository. They live in a private Supabase Storage bucket and are served only to signed-in users, according to their plan.

To rebuild the public pages after a change:

```bash
SEO_VER=<build number> python3 .github/scripts/build_seo.py
```

```bash
bash .github/scripts/guard.sh
```

Only the public publishable key is in this repository. Never commit the Supabase service role key, the database password or Razorpay secrets.

---

© अंक-IT Mathematics Dashboard
