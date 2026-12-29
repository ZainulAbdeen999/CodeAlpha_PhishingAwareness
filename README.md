# CodeAlpha — Phishing Awareness Training

> **CodeAlpha Cyber Security Internship — Task 2**
> **PhishGuard** is a self-paced, interactive phishing awareness course that runs
> entirely in the browser. Six short modules teach you to recognise phishing
> emails, fake websites and social engineering tactics, then a 15-question final
> quiz unlocks a printable certificate.

Built with **zero dependencies** — plain HTML, CSS and ES modules. No build step,
no frameworks, no telemetry, no network calls except the resource links you
choose to open. Progress is stored only in your browser's `localStorage`.

![Home page](screenshots/01-home.png)

---

## What it does (PDF requirements → features)

| PDF requirement | How this project delivers it |
|---|---|
| Create a presentation or online module to train users | A complete six-module interactive web course (`index.html` + `js/app.js`) with progress tracking, keyboard-friendly controls and a responsive mobile layout |
| Recognize phishing emails | **Module 2 — Spot the Email:** three realistic mock inbox samples (Microsoft 365, bank, CEO fraud). Click highlighted hotspots to reveal 6, 6 and 5 red flags, each with a plain-English explanation and a "reveal all" fallback |
| Recognize fake websites / malicious URLs | **Module 3 — Fake Websites & URL Lab:** interactive URL anatomy (scheme, subdomain, domain, TLD, path) plus a nine-URL verdict challenge with instant feedback and a scored summary |
| Understand social engineering tactics | **Module 4 — Social Engineering:** eight psychological levers (authority, urgency, fear, greed, trust, curiosity, reciprocity, empathy) with realistic attacker scripts, plus a decision-point scenario |
| Provide real-world examples | **Module 5 — Real-World Cases:** six documented incidents — Google & Facebook (2013–15), RSA (2011), Sony Pictures (2014), FACC (2016), Twitter (2020), MGM Resorts (2023) — with impact, lesson and prevention tips |
| Best practices / preventive measures | **Module 6 — Stay Safe:** a persistent 10-point pre-click checklist, six-step "what to do if you clicked" response plan, and curated links to IC3, APWG, FTC, CISA, HIBP and FIA |
| Include interactive quizzes / assessments | **Final quiz:** 15 scenario-based questions covering all six modules, one at a time with previous/next navigation, 80% pass mark (12/15), unlimited retries, full answer review with explanations on submit |
| (Bonus) Certificate | Pass the quiz to unlock a personalised, printable **Certificate of Completion** with a deterministic certificate ID and print-optimised layout (landscape A4) |

**Foundations — Module 1 (Phishing 101):** what phishing is, why it works, ten
phishing types (email, spear, whaling, vishing, smishing, pharming, clone,
angler, BEC, QR/"quishing"), the four-step attack chain, and three myth-busting
cards.

---

## Quick start

The app is static files — any web server works. ES modules require HTTP rather
than `file://`.

```bash
# Option A: npm script (starts a Python static server on port 4173)
npm start

# Option B: run a server directly
python -m http.server 4173 --bind 127.0.0.1
# or
npx.cmd serve .

# Then open http://127.0.0.1:4173/
```

No `npm install` is needed — `package.json` only defines convenience scripts and
uses Node's built-in test runner.

### Tests

```bash
npm test          # 10 unit tests for the quiz/URL logic and content banks (node --test)
npm run e2e       # 73-assertion end-to-end browser walk-through + screenshots
```

* `npm test` needs only Node 18+ and runs in under a second.
* `npm run e2e` drives an installed Chrome or Edge headlessly through the DevTools
  Protocol (set `CHROME_PATH` if it is not in the default location). Start the
  static server first. It completes the whole course like a learner — including a
  deliberately failed quiz attempt and a passing one — checks for console errors
  and horizontal overflow at mobile width, and refreshes the images in
  `screenshots/`.

---

## Course map

| Route | View | Completion trigger |
|---|---|---|
| `#/` | Course overview, stats, module cards | — |
| `#/module/1` | Phishing 101 | "Mark as complete" button |
| `#/module/2` | Spot the Email | Auto: all red flags found in all three samples |
| `#/module/3` | Fake Websites & URL Lab | Auto: finish the nine-URL challenge |
| `#/module/4` | Social Engineering | Auto: solve the decision-point scenario |
| `#/module/5` | Real-World Cases | "Mark as complete" button |
| `#/module/6` | Stay Safe & Respond | "Mark as complete" button |
| `#/quiz` | Final quiz (intro → questions → result + review) | Pass with ≥ 80% |
| `#/certificate` | Printable certificate of completion | Unlocks after passing |

Progress (modules `m1`–`m6`, `quiz`, checklist ticks and certificate name) is
saved under the `localStorage` key `phishguard.v1`. The **Reset progress**
button on the home page clears it — handy for facilitators running the course
on a shared laptop.

### Shared screens

| Module 2 — Spot the Email | Module 3 — URL Lab |
|---|---|
| ![Email inspector](screenshots/04-module2-email-found.png) | ![URL lab](screenshots/06-module3-url-lab.png) |

| Final quiz result | Certificate |
|---|---|
| ![Quiz result](screenshots/15-quiz-result-passed.png) | ![Certificate](screenshots/16-certificate.png) |

More screenshots (all 18) are in [`screenshots/`](screenshots/).

---

## Project structure

```
CodeAlpha_PhishingAwareness/
├── index.html               App shell: top bar, progress bar, #app, toast
├── css/
│   ├── base.css             Design tokens, layout, header/footer, home page
│   ├── modules.css          Email window, URL lab, tactics, cases, checklist
│   └── quiz.css             Quiz cards, result rings, review, certificate, @media print
├── js/
│   ├── data.js              All training content + quiz bank (single source of truth)
│   ├── quiz.js              Pure logic: URL splitting, grading, certificate ID
│   ├── icons.js             Inline SVG icon set
│   └── app.js               Views, state/localStorage, router, interactions
├── tests/
│   ├── quiz_logic.test.mjs  10 unit tests (node:test)
│   └── e2e_cdp.mjs          73-assertion headless Chrome walkthrough + screenshots
├── screenshots/             18 captured views (desktop, print, mobile)
├── docs/
│   ├── SOURCES.md           Where the facts, cases and links come from
│   ├── FACILITATOR_GUIDE.md How to run the training in a session
│   ├── LINKEDIN_POST.md     Ready-to-adapt LinkedIn post
│   └── VIDEO_SCRIPT.md      ~2-minute walkthrough script for the internship video
├── package.json             Scripts: start, test, e2e (no dependencies)
├── LICENSE                  MIT
└── README.md
```

### How it is built

* **Vanilla ES modules** — `js/app.js` imports content from `data.js` and pure
  helpers from `quiz.js`; no bundler, no runtime dependencies.
* **Hash routing** (`#/`, `#/module/N`, `#/quiz`, `#/certificate`) so the app
  can be hosted on GitHub Pages or any sub-path without server rewrites.
* **Safe rendering** — every dynamic string goes through `esc()` before it is
  inserted as HTML; the certificate name is length-capped and rendered as text.
* **Accessible** — semantic landmarks, skip link, `aria-checked` quiz options,
  keyboard-operable buttons, visible focus states, reduced-motion support.
* **Deterministic certificate** — `CA-PAT-XXXXXXXX` is an FNV-1a hash of
  normalised name + score + pass date. It is a training artefact, not a formal
  accreditation (stated on the certificate page and in the footer).
* **Fictional samples** — every email address, URL and brand in the exercises is
  invented for training; lookalike domains use reserved or clearly fake
  patterns and are not clickable.

---

## Notes & limitations

* Progress lives in one browser profile only. It is not synchronised across
  devices and there is no server-side reporting — by design, so the module can
  be shared as a static site without collecting any learner data.
* Completing the course does not send anything to CodeAlpha; submit your
  GitHub repo and LinkedIn video separately as described in the task brief.
* The course teaches awareness. It is not a substitute for organisational
  controls such as phishing-resistant MFA, email authentication (SPF/DKIM/DMARC)
  or link filtering.

## Credits & licence

Content written for the CodeAlpha Cyber Security internship (M1, Task 2) by
**Zain ul Abdeen**. Statistics and case summaries are drawn from public reports
listed in [`docs/SOURCES.md`](docs/SOURCES.md). Released under the
[MIT License](LICENSE).
