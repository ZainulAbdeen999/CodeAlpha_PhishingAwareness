# Video Script — PhishGuard (≈ 2–3 minutes)

Record the browser at 1440×900 with the app running locally
(`python -m http.server 4173 --bind 127.0.0.1` → <http://127.0.0.1:4173/>).
Reset progress first so the demo starts clean.

| Time | On screen | Voice-over |
|---|---|---|
| 0:00–0:15 | Home page `#/` | "Hi, I'm Zain ul Abdeen. This is my CodeAlpha Cyber Security internship Task 2 — Phishing Awareness Training. I built an interactive course called PhishGuard that runs entirely in the browser with no dependencies." |
| 0:15–0:30 | Scroll the home page stats and module cards | "It targets the most common entry point for attackers: a believable message sent to a busy person. The course is six short modules plus a 15-question final quiz and a printable certificate." |
| 0:30–0:50 | Open `#/module/1`, briefly scroll types and attack chain, click a myth | "Module 1 covers the fundamentals — ten phishing types from mass email to vishing and business email compromise, the four-step attack chain, and three myths that get people into trouble, like 'the padlock means the site is safe.'" |
| 0:50–1:25 | Open `#/module/2`; click hotspots on sample 1 (`sender`, `subject`, `cta`), then show the bank tab and reveal-all | "Module 2 is the practical part. Here's a mock Microsoft 365 notice. I can click the sender address — lookalike domain. The subject creates urgency. And the button points to a completely different domain. Each flag has an explanation, and there are three samples — including a bank smishing-style email and a CEO fraud with no link at all. Finding every flag completes the module." |
| 1:25–1:50 | Open `#/module/3`; show URL anatomy, answer two URLs wrong and one right, finish the lab | "Module 3 teaches fake websites. First the anatomy of a URL, then a nine-link challenge: phishing, suspicious or legitimate. Watch a wrong answer — the app explains that `paypal.com.account-update.xyz` is actually the domain `account-update.xyz`, not PayPal. At the end you get a score." |
| 1:50–2:08 | Open `#/module/4`; expand one tactic card, pick a wrong option then the right one in the scenario | "Module 4 breaks down social engineering into eight psychological levers with realistic scripts, and ends with a scenario where the wrong answer is the one that feels helpful." |
| 2:08–2:20 | Open `#/module/5`; scroll cases; then `#/module/6` tick a couple of habits | "Module 5 connects this to six real incidents — Google and Facebook, RSA, Sony, FACC, Twitter and MGM Resorts. Module 6 turns it into habits: a ten-point pre-click checklist, six steps to take if you clicked, and trusted reporting links." |
| 2:20–2:50 | `#/quiz`: start, answer a couple of questions, then cut to the passed result and `#/certificate` | "Finally, the 15-question quiz with an 80% pass mark. You get a full review with explanations after submitting, and passing unlocks a personalised certificate with a print-ready layout." |
| 2:50–3:10 | Show `npm test` output and `tests/e2e_cdp.mjs` briefly, then back to home | "Under the hood it's vanilla HTML, CSS and ES modules, with progress saved locally. Ten unit tests cover the grading logic and a 73-assertion headless-browser test walks the entire course. Source and docs are on GitHub under CodeAlpha_PhishingAwareness. Thanks for watching!" |

**Tips**

* Pre-record with a script containing the deliberately wrong answer so the
  feedback states are shown; don't fumble live.
* Mention that all email addresses and URLs are fictional training samples so
  the audience knows nothing is a real phishing link.
* Close by naming the repo URL and tagging @CodeAlpha in the post.
