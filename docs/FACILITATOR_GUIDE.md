# Facilitator Guide

How to run PhishGuard as a 30–45 minute awareness session, a self-study task, or
an onboarding module.

## Before the session

1. Serve the folder over HTTP — ES modules do not load from `file://`:
   `python -m http.server 4173 --bind 127.0.0.1` (or `npm start`), then open
   <http://127.0.0.1:4173/>.
2. Project it on a shared screen or send the URL to participants. Each browser
   stores its own progress in `localStorage`, so a shared laptop keeps one
   learner's results — use the **Reset progress** button on the home page (top
   right of the course outline) between learners.
3. Optional: print or share the 10-point checklist from Module 6 as a takeaway.

## Suggested run of show

| Time | Activity | App view |
|---|---|---|
| 0:00–0:05 | Warm-up question: "Have you ever received a message that felt *almost* right?" Share the three headline stats on the home page. | `#/` |
| 0:05–0:12 | **Phishing 101** — walk through the ten types and the attack chain. Emphasise that phishing is a business model: cheap to send, profitable if even 1% click. | `#/module/1` |
| 0:12–0:25 | **Spot the Email** — do sample 1 together, letting participants call out red flags before you click. Then let them try the bank and CEO samples in pairs. | `#/module/2` |
| 0:25–0:32 | **Fake Websites & URL Lab** — demo URL anatomy, then run the nine-URL challenge as a show of hands. Highlight `rnicrosoft`, subdomain tricks and homoglyphs. | `#/module/3` |
| 0:32–0:40 | **Social Engineering** — ask which of the eight levers they have experienced. Run the decision-point scenario and discuss why the "helpful" option is the trap. | `#/module/4` |
| 0:40–0:47 | **Real-World Cases** — pick two or three cases that match your audience (finance: Google/Facebook, FACC; IT/ops: RSA, Twitter, MGM). | `#/module/5` |
| 0:47–0:55 | **Stay Safe** — build a personal checklist from the ten habits; go through the six response steps. Stress that reporting early is always better than staying quiet. | `#/module/6` |
| 0:55–1:05 | **Final quiz** — 15 questions, 80% to pass. Participants who pass can print their certificate with their name. | `#/quiz` → `#/certificate` |

A 15-minute lightning version: home page stats, email sample 1, URL lab,
scenario, the six response steps and the quiz.

## Discussion prompts

* **Module 2:** Which single detail would have made you pause on the real
  sample? What would you do to verify the request out-of-band?
* **Module 3:** What is the difference between `paypal.com/verify` and
  `paypal.com.verify-login.xyz`? Why does HTTPS alone not prove a site is honest?
* **Module 4:** Recall a time urgency or authority made you act faster than you
  normally would. What is your personal "pause phrase"?
* **Module 6:** Name the exact channel you would report a suspicious email to at
  work today. If you cannot name it, that is the gap to fix.

## Assessment & follow-up

* Pass mark is **80% (12 of 15)**. Learners can retry immediately; the result
  screen shows every question with the correct answer and an explanation, and the
  best score is kept on the home page/quiz intro.
* The certificate ID (`CA-PAT-XXXXXXXX`) is a deterministic hash of name, score
  and pass date for training purposes only — set that expectation clearly.
* Strong follow-up is an internal simulated-phishing campaign run under a
  written policy, with a reporting button and a blame-free culture. This module
  is awareness training, not a substitute for technical controls: enable
  phishing-resistant MFA, publish SPF/DKIM/DMARC, and keep browsers patched.

## Customising

All copy lives in `js/data.js`. To translate or localise the course, edit the
strings there (keeping object shapes the same) and the labels in `js/app.js`.
Suggested quiz bank size is 15 questions with at least one per module — the unit
test `quiz bank has 15 valid questions covering every module` enforces this.
After editing, run `npm test` (logic) and `npm run e2e` (browser walkthrough with
the static server running).

## Troubleshooting

| Symptom | Fix |
|---|---|
| Blank page or console warning about modules | Open via `http://`, not `file://` |
| `npm run e2e` cannot find Chrome | Set `CHROME_PATH` to chrome.exe / msedge.exe |
| Progress not saved | Private/incognito windows or blocked `localStorage`; use a normal window |
| Certificate print shows the toolbar | Use the **Print / Save as PDF** button, enable background graphics, choose landscape |
