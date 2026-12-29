# Sources & Accuracy Notes

PhishGuard is a training product, so its facts should be checkable. This page
lists where the headline statistics, case studies and further-reading links come
from, and which parts of the course are deliberately fictional.

## Headline statistics (home page `STATS`)

| Stat used in the app | Source |
|---|---|
| 68% of data breaches involve a human element | Verizon *Data Breach Investigations Report* 2024 |
| 298,878 phishing/spoofing complaints to IC3 in 2023 (most-reported crime) | FBI *Internet Crime Report* 2023 (IC3) |
| $2.9 billion in reported losses from business email compromise in 2023 | FBI *Internet Crime Report* 2023 (IC3) |

Statistics are refreshed on the home page by editing `STATS` in `js/data.js`.
Always cite the latest report year when updating a number.

## Real-world cases (Module 5)

| Case | Years | Basis for the summary |
|---|---|---|
| **Google & Facebook** invoice fraud | 2014–2015 (scheme ran 2013–2015) | U.S. Department of Justice press releases (2018–2019) on the Evaldas Rimasauskas case; reports describe fake invoices and emails impersonating a hardware vendor totalling over $100M |
| **RSA Security (EMC)** SecurID breach | 2011 | RSA's letter to customers and contemporaneous reporting: a small-group phishing email with a zero-day Excel attachment led to the compromise of SecurID seeding data |
| **Sony Pictures Entertainment** | 2014 | Widely reported incident summaries: spear-phishing led to credential theft and a large data leak |
| **FACC AG** CEO fraud | 2016 | Contemporaneous international reporting: a spoofed executive email led to a fraudulent transfer (about €50M) |
| **Twitter** account takeover | 2020 | Company statements and court records: vishing of employees led to admin-tool access and hijacking of high-profile accounts |
| **MGM Resorts** | 2023 | MGM public statements and security reporting: a help-desk vishing call (Scattered Spider / ALPHV) disrupted operations for days |

Case cards describe the publicly reported outline and the defensive lesson. They
intentionally omit technical playbooks and are not legal or forensic accounts.

## Further reading (Module 6 `RESOURCES`)

* [FBI IC3](https://www.ic3.gov) — report internet crime and read annual reports
* [APWG](https://apwg.org) — Anti-Phishing Working Group trend reports
* [FTC — How to recognize and avoid phishing scams](https://consumer.ftc.gov/articles/how-recognize-and-avoid-phishing-scams)
* [CISA — Phishing guidance](https://www.cisa.gov/topics/cyber-threats-and-advisories/phishing)
* [Have I Been Pwned](https://haveibeenpwned.com) — check whether an address appears in a breach
* [FIA Cyber Crime Wing (Pakistan)](https://www.fia.gov.pk) — local reporting portal

Some resources list a generic landing page rather than a deep link so they stay
valid as sites reorganise. Verify links before running a live session — external
sites change.

## What is fictional

* All three emails in Module 2, including `novabank-verify.top` and
  `login.microsoftonline.secure-verify.xyz`.
* All nine URLs and the lookalike domains in Module 3
  (`paypal-secure-login.com`, `rnicrosoft-login.com`, `amaz0n-refunds.top`, …).
  These are teaching examples; the screenshot-style URLs are never live links in
  the UI. Lookalike domains may be registered by third parties — do not visit
  them.
* The scenario in Module 4 and every quiz question.

## Design & technical references

* Password-less public-suffix awareness: Module 3's `splitUrl()` follows the
  simple "registrable domain = last two labels" rule and documents that
  multi-part suffixes (`.com.pk`, `.co.uk`) are simplified for basic training.
* WCAG 2.1 AA contrast targets, focus-visible outlines, `prefers-reduced-motion`
  support and semantic landmarks were applied throughout the CSS and HTML.
