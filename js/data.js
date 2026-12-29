/*
 * PhishGuard — course content for the CodeAlpha Phishing Awareness Training.
 *
 * Everything here is static training data. No real organisations are targeted:
 * email samples are simulated, and the case studies summarise publicly reported
 * incidents (see docs/SOURCES.md).
 */

export const COURSE = {
  name: "PhishGuard",
  title: "Phishing Awareness Training",
  tagline: "Think before you click.",
  description:
    "Learn how phishing emails, fake websites and social engineering tricks actually work — then practise spotting them in a safe, interactive lab.",
  org: "CodeAlpha Cyber Security Internship — Task 2",
  passPercent: 80,
  estimatedMinutes: 25,
  version: "1.0.0"
};

export const STATS = [
  {
    value: "68%",
    label: "of data breaches involve a human element — from simple mistakes to social engineering.",
    source: "Verizon Data Breach Investigations Report, 2024"
  },
  {
    value: "298,878",
    label: "phishing / spoofing complaints were reported to the FBI's IC3 in 2023 — the most-reported crime.",
    source: "FBI Internet Crime Report, 2023"
  },
  {
    value: "$2.9B",
    label: "in reported losses came from business email compromise (BEC) schemes in 2023.",
    source: "FBI Internet Crime Report, 2023"
  }
];

export const MODULES = [
  {
    id: 1,
    slug: "phishing-101",
    short: "Phishing 101",
    title: "Phishing 101",
    duration: "4 min",
    icon: "hook",
    summary:
      "What phishing is, why it works, the many shapes it takes and the four stages of a typical attack.",
    outcomes: [
      "Define phishing and explain why it is still the #1 way attackers get in",
      "Recognise at least eight phishing variants (email, smishing, vishing, BEC and more)",
      "Describe the research → lure → hook → harvest attack chain"
    ]
  },
  {
    id: 2,
    slug: "spot-the-email",
    short: "Spot the Email",
    title: "Spot the Phishing Email",
    duration: "5 min",
    icon: "mail",
    summary:
      "Open three simulated emails and click on every red flag: sender, Reply-To, urgency, links and more.",
    outcomes: [
      "Inspect the sender address and Reply-To instead of trusting the display name",
      "Spot urgency, threats and generic greetings that pressure you to act",
      "Check where a link really goes before you click it"
    ]
  },
  {
    id: 3,
    slug: "fake-website",
    short: "Fake Websites",
    title: "Spot the Fake Website",
    duration: "4 min",
    icon: "globe",
    summary:
      "Learn to read a URL like an analyst — subdomains, typosquats and why HTTPS does not mean trustworthy.",
    outcomes: [
      "Break a URL into scheme, subdomain, registered domain, path and query",
      "Identify the real registered domain behind subdomain and lookalike tricks",
      "Explain why the HTTPS padlock alone does not make a site safe"
    ]
  },
  {
    id: 4,
    slug: "social-engineering",
    short: "Social Engineering",
    title: "Social Engineering Tactics",
    duration: "4 min",
    icon: "brain",
    summary:
      "Attackers hack people, not just computers. Learn the psychological levers they pull — and how to counter them.",
    outcomes: [
      "Name common levers: authority, urgency, fear, greed, curiosity and social proof",
      "Match an attacker's script to the tactic behind it",
      "Use a simple verification habit to defuse a social engineering attempt"
    ]
  },
  {
    id: 5,
    slug: "real-cases",
    short: "Real Cases",
    title: "Real-World Attacks",
    duration: "4 min",
    icon: "briefcase",
    summary:
      "Six real incidents — from a $100M fake-invoice scam to a vishing call that took down a casino — and the lessons they teach.",
    outcomes: [
      "Explain how real organisations lost money and data to phishing",
      "Identify the missing control or habit that made each attack possible",
      "Connect the lessons to your own daily workflow"
    ]
  },
  {
    id: 6,
    slug: "stay-safe",
    short: "Stay Safe",
    title: "Stay Safe & Respond",
    duration: "4 min",
    icon: "shield",
    summary:
      "Practical habits for every inbox, plus exactly what to do if you clicked, typed a password or suspect fraud.",
    outcomes: [
      "Apply a simple pre-click checklist to every unexpected message",
      "Use password managers and phishing-resistant MFA",
      "Respond quickly and correctly if you think you were phished"
    ]
  }
];

export const PHISHING_TYPES = [
  {
    name: "Email phishing",
    icon: "mail",
    description:
      "Mass emails that impersonate a trusted brand — a bank, a cloud provider, a courier — and push you to a fake login page."
  },
  {
    name: "Spear phishing",
    icon: "target",
    description:
      "A targeted message researched for one person or team: your name, your manager, a real project or conference you attended."
  },
  {
    name: "Whaling",
    icon: "crown",
    description:
      "Spear phishing aimed at senior executives or finance leaders, often with fake legal notices, board documents or wire requests."
  },
  {
    name: "Business Email Compromise",
    icon: "briefcase",
    description:
      "Impersonating a CEO, vendor or colleague to trigger a payment, gift-card purchase or change of bank details. No malware needed."
  },
  {
    name: "Clone phishing",
    icon: "copy",
    description:
      "A copy of a real email you already received, resent with a swapped link or attachment such as “updated invoice”."
  },
  {
    name: "Vishing (voice)",
    icon: "phone",
    description:
      "A phone call from a fake IT help desk, bank fraud team or government officer creating urgency on the spot."
  },
  {
    name: "Smishing & QR phishing",
    icon: "message",
    description:
      "Text messages or malicious QR codes (“quishing”) pretending to be parcel notices, tolls, parking fines or MFA prompts."
  },
  {
    name: "Angler phishing",
    icon: "at",
    description:
      "Fake customer-support accounts on social media reply to your complaint and ask for account details or send a phishing link."
  },
  {
    name: "Pharming",
    icon: "globe",
    description:
      "Malware or a poisoned DNS/hosts file redirects you to a fake site even when you typed the right address."
  },
  {
    name: "AiTM & MFA fatigue",
    icon: "lock",
    description:
      "Adversary-in-the-middle proxies steal your session cookie after you log in — or attackers spam MFA push prompts until you approve one."
  }
];

export const ATTACK_CHAIN = [
  {
    step: "Recon",
    icon: "search",
    description:
      "The attacker studies the target: public profiles, job posts, breach dumps, vendor relationships and email formats."
  },
  {
    step: "Lure",
    icon: "mail",
    description:
      "A believable pretext lands — a shared document, an expiring password, an unpaid invoice, a delivery notice."
  },
  {
    step: "Hook",
    icon: "hook",
    description:
      "You click a link, open an attachment or call a number. The fake page or script does its work and captures credentials, codes or payment."
  },
  {
    step: "Harvest & cash out",
    icon: "coins",
    description:
      "The attacker logs in, bypasses MFA with the stolen session, moves laterally, demands ransom or redirects payments."
  }
];

/* -------------------------------------------------------------------------- */
/* Module 2 — Email inspector                                                 */
/* -------------------------------------------------------------------------- */

export const EMAIL_SAMPLES = [
  {
    id: "m365",
    tab: "Sample 1 · Microsoft 365",
    fromName: "Microsoft 365 Security",
    fromAddr: "no-reply@micros0ft-account.com",
    replyTo: "support@microsoft-verify.help",
    to: "you@example.com",
    subject: "Final notice: your password expires today",
    time: "Today, 9:14 AM",
    greeting: "Dear valued user,",
    body: [
      "Our system shows that the password for your Microsoft 365 account expires today.",
      "To avoid losing access to your email, OneDrive and Teams files, you must verify your account immediately. Failure to act within 24 hours will result in permanent suspension."
    ],
    ctaLabel: "Keep my current password",
    ctaUrl: "https://login.microsoftonline.secure-verify.xyz/auth?id=88213",
    attachment: null,
    footer: "Microsoft Corporation · One Microsoft Way · Redmond, WA",
    flags: [
      {
        id: "sender",
        label: "Lookalike sender domain",
        detail:
          "micros0ft-account.com uses a zero (0) instead of the letter “o” and is not microsoft.com. Anyone can set a friendly display name like “Microsoft 365 Security”."
      },
      {
        id: "replyto",
        label: "Reply-To points somewhere else",
        detail:
          "Replies would go to microsoft-verify.help — a completely unrelated domain. A mismatch between the sender and Reply-To is a classic phishing clue."
      },
      {
        id: "subject",
        label: "Urgency in the subject line",
        detail:
          "“Final notice” and “expires today” are engineered to make you act before you think. Real providers rarely threaten you in the subject line."
      },
      {
        id: "greeting",
        label: "Generic greeting",
        detail:
          "“Dear valued user” instead of your name suggests the attacker does not know who you are — a mass campaign sent to thousands of inboxes."
      },
      {
        id: "body",
        label: "Threat and pressure tactics",
        detail:
          "The message combines fear (lose your files) with a countdown (24 hours). Legitimate services do not ask you to re-enter a password from an email link."
      },
      {
        id: "cta",
        label: "Link goes to an attacker-controlled domain",
        detail:
          "The button claims to keep your password, but it leads to login.microsoftonline.secure-verify.xyz — the registered domain is secure-verify.xyz, not microsoft.com. Never sign in from an email link; open the site directly."
      }
    ]
  },
  {
    id: "bank",
    tab: "Sample 2 · Bank alert",
    fromName: "NovaBank Alerts",
    fromAddr: "alerts@novabank-secure.net",
    replyTo: null,
    to: "you@example.com",
    subject: "URGENT: Unusual transaction of Rs 84,500 detected",
    time: "Today, 2:07 AM",
    greeting: "Dear Customer,",
    body: [
      "We detected a transaction of Rs 84,500 from your account ending in 4412 at 02:03 AM.",
      "If this was not you, your card will be blocked within 12 hours unless you confirm your identity immediately."
    ],
    ctaLabel: "Review transaction now",
    ctaUrl: "http://novabank-verify.top/secure/login",
    attachment: "Transaction_Statement.pdf",
    footer: "NovaBank Limited · Customer Support · This is a simulated training email.",
    flags: [
      {
        id: "sender",
        label: "Lookalike bank domain",
        detail:
          "The real bank domain would be novabank.com — “novabank-secure.net” adds words and uses a different top-level domain. Display names are not verified."
      },
      {
        id: "subject",
        label: "Alarmist subject with a fake amount",
        detail:
          "A large unexpected amount plus all-caps URGENT is designed to trigger panic. Check your account only through the bank's official app or the number on your card."
      },
      {
        id: "greeting",
        label: "Generic greeting",
        detail:
          "Banks that hold your account know your name. “Dear Customer” is a sign the sender does not."
      },
      {
        id: "body",
        label: "Threat of losing access",
        detail:
          "“Blocked within 12 hours” pressures you to act now. Real fraud teams do not threaten you into clicking a link."
      },
      {
        id: "cta",
        label: "Insecure link on a wrong domain",
        detail:
          "The link uses plain http:// (no encryption) and points to novabank-verify.top — not the bank's domain. Any password typed there goes straight to the attacker."
      },
      {
        id: "attachment",
        label: "Unexpected attachment",
        detail:
          "You did not request a statement. Attachments can carry malware or lead to credential-harvesting pages. Never open an attachment from an unexpected alert."
      }
    ]
  },
  {
    id: "ceo",
    tab: "Sample 3 · CEO request",
    fromName: "Sara Malik (CEO)",
    fromAddr: "sara.malik@company-finance.org",
    replyTo: "sara.malik.ceo@gmail.com",
    to: "you@example.com",
    subject: "Quick favour — need this handled today",
    time: "Today, 11:42 AM",
    greeting: "Hi,",
    body: [
      "I'm heading into a board meeting and can't talk on the phone right now. I need you to process an urgent wire transfer of $28,500 to a new supplier before the bank cut-off at 3 PM.",
      "Please keep this between us for now — the acquisition isn't public yet. Reply here with confirmation once it's done."
    ],
    ctaLabel: null,
    ctaUrl: null,
    attachment: null,
    footer: "Sent from my iPhone",
    flags: [
      {
        id: "sender",
        label: "Display name is not an identity",
        detail:
          "The display name says “Sara Malik (CEO)”, but the address is @company-finance.org — not your company's real domain. Attackers can type any name they like."
      },
      {
        id: "replyto",
        label: "Reply-To is a free email account",
        detail:
          "Replies go to sara.malik.ceo@gmail.com. A CEO asking for a confidential payment from a personal Gmail address is a huge red flag."
      },
      {
        id: "subject",
        label: "Vague but urgent subject",
        detail:
          "“Quick favour” sounds personal and harmless. Vague subjects hide the real request from filters and from anyone glancing over your shoulder."
      },
      {
        id: "greeting",
        label: "No name",
        detail:
          "Your CEO knows your name. A bare “Hi,” suggests a template sent to many employees."
      },
      {
        id: "body",
        label: "Secrecy, urgency and a payment",
        detail:
          "“Can't talk on the phone”, “before 3 PM” and “keep this between us” are classic BEC pressure tactics. They isolate you from the verification that would expose the scam. No legitimate payment should bypass your finance approval process."
      }
    ]
  }
];

/* -------------------------------------------------------------------------- */
/* Module 3 — URL lab                                                         */
/* -------------------------------------------------------------------------- */

export const URL_CHALLENGE = [
  {
    url: "https://www.paypal.com/signin",
    verdict: "legit",
    domain: "paypal.com",
    explanation:
      "The registered domain is exactly paypal.com, the connection is HTTPS and the extra words are only a path (/signin) after the domain. Always type or bookmark the address yourself.",
    clues: ["Registered domain: paypal.com", "/signin is a path, not a domain", "HTTPS encrypts the connection"]
  },
  {
    url: "https://paypal-secure-login.com/verify",
    verdict: "phishing",
    domain: "paypal-secure-login.com",
    explanation:
      "The domain is paypal-secure-login.com — the whole thing is the registered domain, and it is not paypal.com. Adding the brand name with hyphens does not make it official.",
    clues: ["Brand name only appears inside a different domain", "Not paypal.com", "Hyphens and extra words are common lookalike tricks"]
  },
  {
    url: "https://www.paypal.com.account-update.xyz/login",
    verdict: "phishing",
    domain: "account-update.xyz",
    explanation:
      "Read domains right to left: the real registered domain is account-update.xyz. “www.paypal.com” is merely a subdomain an attacker created to fool you. The site is not PayPal.",
    clues: ["Registered domain is account-update.xyz", "paypal.com is only a subdomain prefix", ".xyz is often used for throwaway phishing sites"]
  },
  {
    url: "https://accounts.google.com/signin/v2",
    verdict: "legit",
    domain: "google.com",
    explanation:
      "The registered domain is google.com with accounts as a subdomain — Google really does use accounts.google.com for sign-in.",
    clues: ["Registered domain: google.com", "Subdomain: accounts", "Path: /signin/v2"]
  },
  {
    url: "https://rnicrosoft-login.com/",
    verdict: "phishing",
    domain: "rnicrosoft-login.com",
    explanation:
      "This is typosquatting: “rn” together looks like “m”, so rnicrosoft looks like microsoft. The real domain would be microsoft.com.",
    clues: ["Lookalike spelling: rn instead of m", "Not microsoft.com", "Brand name wrapped in a fake domain"]
  },
  {
    url: "https://amaz0n-refunds.top/claim",
    verdict: "phishing",
    domain: "amaz0n-refunds.top",
    explanation:
      "The letter “o” was swapped for the digit “0” (amaz0n), and the registered domain ends in .top — it has nothing to do with amazon.com.",
    clues: ["Digit 0 replaces the letter o", "Registered domain: amaz0n-refunds.top", "Not amazon.com"]
  },
  {
    url: "https://www.amazon.com/gp/your-account/order-history",
    verdict: "legit",
    domain: "amazon.com",
    explanation:
      "The registered domain is amazon.com; /gp/your-account/order-history is just the path inside Amazon's site.",
    clues: ["Registered domain: amazon.com", "Everything after the first single slash is a path", "Meaningful words in the path do not change who owns the site"]
  },
  {
    url: "https://bit.ly/3xYzAbC",
    verdict: "suspicious",
    domain: "bit.ly",
    explanation:
      "bit.ly is a legitimate link shortener, but the real destination is hidden. Never enter credentials after following a shortened link — expand it first or navigate to the service directly.",
    clues: ["Shortened URLs hide the final domain", "No way to see the destination until you click", "Treat unsolicited short links as suspicious"]
  },
  {
    url: "http://192.168.1.10:8080/login",
    verdict: "suspicious",
    domain: "192.168.1.10",
    explanation:
      "This uses a raw IP address and unencrypted HTTP for a login page. Legitimate public services use domain names and HTTPS — do not type credentials here.",
    clues: ["Raw IP address instead of a domain", "http:// sends credentials in clear text", "Port 8080 is unusual for public login pages"]
  }
];

export const URL_ANATOMY = [
  { part: "https://", label: "Scheme", tone: "scheme", note: "HTTPS encrypts traffic — it says nothing about who owns the site." },
  { part: "accounts.", label: "Subdomain", tone: "sub", note: "Anything before the registered domain can be created by the site owner." },
  { part: "google", label: "Domain name", tone: "domain", note: "The organisation's name — read right to left." },
  { part: ".com", label: "TLD", tone: "tld", note: "Top-level domain; together with the name it forms the registered domain." },
  { part: "/signin/v2", label: "Path", tone: "path", note: "A page inside the site. Words here cannot change the owner." }
];

/* -------------------------------------------------------------------------- */
/* Module 4 — Social engineering                                              */
/* -------------------------------------------------------------------------- */

export const TACTICS = [
  {
    name: "Authority",
    tagline: "“This is the IT director / your bank's fraud team.”",
    attackerLine:
      "“Hi, this is the IT service desk. We detected a breach on your account and need your password to secure it.”",
    whyItWorks: "People are trained to comply with authority figures and fear getting in trouble.",
    defense: "Legitimate IT staff never ask for your password or one-time code. Hang up and call the official number."
  },
  {
    name: "Urgency",
    tagline: "“Act within 24 hours or your account will be closed.”",
    attackerLine:
      "“Your parcel is held at customs and will be returned tomorrow unless you pay the fee now.”",
    whyItWorks: "Time pressure short-circuits careful thinking — you act before you verify.",
    defense: "Any message that rushes you is a trigger to slow down. Verify independently."
  },
  {
    name: "Fear",
    tagline: "“Unusual login detected — your card will be blocked.”",
    attackerLine:
      "“We detected a transfer of $2,480 from your account. Confirm your identity immediately or we will freeze it.”",
    whyItWorks: "Threats to money, security or reputation trigger a panic response.",
    defense: "Close the message and check your real account via the official app or card number."
  },
  {
    name: "Greed / reward",
    tagline: "“You have won a gift card / a refund is waiting.”",
    attackerLine:
      "“Congratulations! Your refund of $150 is ready. Claim it with your bank details here.”",
    whyItWorks: "A reward feels good and makes people drop their guard.",
    defense: "Unexpected money or prizes are bait. Check only in the official app."
  },
  {
    name: "Curiosity",
    tagline: "“Is this really you in the photo?”",
    attackerLine:
      "“Someone is using your photos on social media — check this link.”",
    whyItWorks: "Curiosity is strong; people click to see what others say about them.",
    defense: "Do not click. If you are concerned, message the friend separately."
  },
  {
    name: "Social proof",
    tagline: "“Your colleagues have already completed this.”",
    attackerLine:
      "“This survey is mandatory for all staff — 80% of your team has already filled it in.”",
    whyItWorks: "If everyone else is doing it, it feels safe and legitimate.",
    defense: "Verify with your manager or intranet — popularity is not proof of legitimacy."
  },
  {
    name: "Reciprocity",
    tagline: "“I helped you last week — can you just do this one thing?”",
    attackerLine:
      "“Remember I covered for you at the meeting? Could you send me the gift card codes for the client event?”",
    whyItWorks: "People feel obliged to return a favour.",
    defense: "Separate the past favour from today's unusual request. Verify through official channels."
  },
  {
    name: "Sympathy / liking",
    tagline: "“I am new here and desperate for help.”",
    attackerLine:
      "“Hi, I'm a new intern and locked out of my account. Could you share your login just until I'm set up?”",
    whyItWorks: "Empathy and similarity make us want to help.",
    defense: "Being kind never means sharing credentials. Point them to the official IT onboarding process."
  }
];

export const SCENARIO = {
  title: "Decision point: the help-desk call",
  setup:
    "You work at a front desk. A caller says they are the IT director and need the one-time code just sent to an employee's phone, so they can fix an urgent server problem. The caller ID shows the company's main number.",
  question: "What is the best response?",
  options: [
    {
      text: "Read out the code — the caller knows the director's name and the caller ID is correct.",
      correct: false,
      feedback:
        "Caller IDs and names can be spoofed, and urgency is a classic vishing lever. Never read a one-time code to anyone."
    },
    {
      text: "Hang up and call the IT director back on the number listed in the company directory to verify.",
      correct: true,
      feedback:
        "Correct. Always hang up and call back on a known, official number. Real IT teams will not ask for somebody else's one-time code."
    },
    {
      text: "Ask the caller to send an email from any address requesting the code.",
      correct: false,
      feedback:
        "An email can come from any address — it does not prove identity. Use a verified phone number or an official ticket."
    },
    {
      text: "Give the code if the caller promises to reset it again afterwards.",
      correct: false,
      feedback:
        "Promises are not controls. Once a one-time code is shared, the attacker can sign in and enrol their own MFA."
    }
  ]
};

/* -------------------------------------------------------------------------- */
/* Module 5 — Real-world cases                                                */
/* -------------------------------------------------------------------------- */

export const CASES = [
  {
    year: "2013–2015",
    org: "Google & Facebook",
    type: "Business Email Compromise",
    summary:
      "Evaldas Rimasauskas impersonated Quanta Computer, a real Taiwanese hardware manufacturer that worked with both companies. Phishing emails and fake invoices persuaded finance teams to wire more than $100 million to accounts he controlled.",
    impact: "Over $100M transferred; roughly $49M recovered. He was sentenced to five years in prison in 2019.",
    lesson:
      "A familiar vendor name and a realistic invoice are not proof. Bank-detail changes must be verified out-of-band.",
    prevention: [
      "Call the vendor on a previously known number to confirm any bank-change request",
      "Require two-person approval for large payments",
      "Train finance teams on BEC pretexts and invoice fraud"
    ],
    source: "U.S. Department of Justice press releases, 2018–2019"
  },
  {
    year: "2011",
    org: "RSA Security (EMC)",
    type: "Spear phishing + malicious attachment",
    summary:
      "An RSA employee received a carefully written email with an Excel file titled “2011 Recruitment plan”. The spreadsheet carried a Flash zero-day exploit that installed a backdoor, leading to the compromise of SecurID token-related information.",
    impact: "SecurID data was compromised; EMC later reported roughly $66M in related costs.",
    lesson:
      "One opened attachment can undo years of security work. Patching and email attachment protection matter, but so does verifying unexpected files.",
    prevention: [
      "Do not open unexpected attachments — confirm with the sender using another channel",
      "Keep browsers, plugins and Office updated or sandboxed",
      "Segment sensitive systems and monitor outbound access"
    ],
    source: "RSA letter to customers and contemporaneous press reporting"
  },
  {
    year: "2014",
    org: "Sony Pictures Entertainment",
    type: "Spear phishing + credential theft",
    summary:
      "Employees received spear-phishing emails disguised as Apple ID verification alerts. Stolen credentials gave the attackers access to Sony's network; they moved laterally, stole data and wiped systems.",
    impact: "Massive leak of internal emails, films and employee data; significant remediation costs.",
    lesson:
      "Credential reuse and weak MFA let one fake login page become a full network breach.",
    prevention: [
      "Use unique passwords via a password manager",
      "Enable MFA on every account that supports it",
      "Monitor for unusual logins and limit admin privileges"
    ],
    source: "Widely reported incident summaries, 2014–2015"
  },
  {
    year: "2016",
    org: "FACC AG",
    type: "CEO fraud / BEC",
    summary:
      "The Austrian aerospace parts supplier lost about €50 million after employees received fake emails appearing to come from leadership and transferred money as part of a purported acquisition project.",
    impact: "About €50M lost; the company's CEO was later dismissed.",
    lesson:
      "Executive urgency and secrecy were used to bypass financial controls. No payment should skip the two-person rule.",
    prevention: [
      "Two-person approval for every payment above a threshold",
      "Verify unusual requests through a known phone number",
      "Give staff permission to challenge unusual instructions"
    ],
    source: "Contemporaneous international news reporting"
  },
  {
    year: "2020",
    org: "Twitter",
    type: "Vishing (phone spear phishing)",
    summary:
      "Attackers called Twitter employees and posed as IT support, harvesting credentials. They accessed internal admin tools and took over 130 high-profile accounts to post a cryptocurrency scam.",
    impact: "130 accounts compromised; about $118,000 in Bitcoin sent to scam addresses; three people faced charges.",
    lesson:
      "A phone call can bypass technical controls when employees are afraid to question IT or use weak MFA.",
    prevention: [
      "Help-desk identity verification checks before any reset",
      "Phishing-resistant MFA (FIDO2 / passkeys)",
      "Least-privilege access to internal admin tools"
    ],
    source: "Company statements and court records, 2020"
  },
  {
    year: "2023",
    org: "MGM Resorts",
    type: "Vishing + help-desk MFA reset",
    summary:
      "Members of Scattered Spider, working with the ALPHV/BlackCat ransomware gang, reportedly called MGM's help desk and social-engineered a password and MFA reset. The intrusion caused a multi-day outage across hotel and casino systems.",
    impact: "Widespread operational outage; MGM reported a roughly $100M negative impact to results.",
    lesson:
      "Help desks are a high-value target. Strong identity verification and fast incident response are critical.",
    prevention: [
      "Do not reset MFA on a single support call — require identity proof and a callback",
      "Train front-line staff to recognise vishing and urgency",
      "Test and rehearse ransomware response plans"
    ],
    source: "MGM public statements and security research reporting, 2023–2024"
  }
];

/* -------------------------------------------------------------------------- */
/* Module 6 — Habits, response, resources                                     */
/* -------------------------------------------------------------------------- */

export const CHECKLIST = [
  "I slow down when a message creates urgency, fear or excitement.",
  "I inspect the sender address — not just the display name.",
  "I hover or long-press a link to see where it really goes before clicking.",
  "I never sign in to an account by following a link in an email or message.",
  "I use a password manager and a unique password for every account.",
  "I have MFA turned on, preferably with an authenticator app or passkey.",
  "I verify unexpected payment, gift-card or bank-change requests by phone using a number I already trust.",
  "I keep my devices and software updated.",
  "I report suspicious messages instead of just deleting or forwarding them.",
  "I know exactly who to contact if I think I clicked or typed a password."
];

export const RESPONSE_STEPS = [
  {
    title: "Stop and disconnect",
    text: "Do not type anything else, download an attachment or call the number in the message. Close the page or email."
  },
  {
    title: "Report it immediately",
    text: "Tell your IT/security team (or your bank for a financial phish). In a workplace, use the report-phishing button so others can be protected too."
  },
  {
    title: "Change the password and revoke sessions",
    text: "From a different, trusted device, change the password for the affected account (and anywhere you reused it). Sign out of all active sessions so a stolen cookie stops working."
  },
  {
    title: "Upgrade your MFA",
    text: "If you do not have MFA, enable it. If you only use SMS or push approvals, move to an authenticator app or a passkey/FIDO2 key."
  },
  {
    title: "Watch for follow-up signs",
    text: "Monitor bank statements, account activity and sent mail for unusual changes. Run a malware scan if you opened an attachment."
  },
  {
    title: "Report fraud to the authorities",
    text: "If money or identity was stolen, contact your bank and local law enforcement — in Pakistan the FIA Cyber Crime Wing; in the US, report fraud to the FBI IC3."
  }
];

export const RESOURCES = [
  { name: "FBI IC3 — report internet crime & learn about scams", url: "https://www.ic3.gov" },
  { name: "APWG — Anti-Phishing Working Group", url: "https://apwg.org" },
  { name: "FTC — How to recognize and avoid phishing scams", url: "https://consumer.ftc.gov/articles/how-recognize-and-avoid-phishing-scams" },
  { name: "CISA — Phishing guidance & resources", url: "https://www.cisa.gov/topics/cyber-threats-and-advisories/phishing" },
  { name: "Have I Been Pwned — check whether your email was in a breach", url: "https://haveibeenpwned.com" },
  { name: "FIA Cyber Crime Wing (Pakistan)", url: "https://www.fia.gov.pk" }
];

/* -------------------------------------------------------------------------- */
/* Final quiz — 15 questions (80% = 12 correct to pass)                       */
/* -------------------------------------------------------------------------- */

export const QUIZ = [
  {
    id: "q1",
    module: 2,
    question:
      "A link in an email shows “https://www.paypal.com/verify” but its real destination is “https://paypal.com.account-update.xyz/login”. Which registered domain would you actually visit?",
    options: ["paypal.com", "www.paypal.com", "account-update.xyz", "paypal.com.account-update.xyz"],
    correctIndex: 2,
    explanation:
      "Read a domain from right to left. The registered domain is account-update.xyz; “paypal.com” is only a subdomain the attacker created."
  },
  {
    id: "q2",
    module: 3,
    question: "What does the padlock / HTTPS icon in the browser really tell you?",
    options: [
      "The website is owned by a trustworthy company",
      "The connection is encrypted, but anyone can obtain a certificate for a lookalike domain",
      "The site has been verified by your bank",
      "The website cannot contain malware"
    ],
    correctIndex: 1,
    explanation:
      "HTTPS encrypts the connection to whatever site you reached. Attackers use free certificates too — a padlock says nothing about who owns the site."
  },
  {
    id: "q3",
    module: 1,
    question: "Which best describes spear phishing?",
    options: [
      "A mass email sent to millions of random inboxes",
      "A phone call that asks for a one-time code",
      "A targeted message researched and customised for a specific person or organisation",
      "A fake website that copies a login page"
    ],
    correctIndex: 2,
    explanation:
      "Spear phishing is tailored using research — your name, role, colleagues or projects — which makes it much harder to spot than bulk phishing."
  },
  {
    id: "q4",
    module: 4,
    question:
      "An email from “your bank” says your account will be frozen in two hours unless you click a link. Which social engineering levers are being pulled?",
    options: [
      "Authority and urgency / fear",
      "Reciprocity and curiosity",
      "Social proof and liking",
      "Scarcity only"
    ],
    correctIndex: 0,
    explanation:
      "The bank's name supplies authority; the two-hour deadline and threat of a frozen account supply urgency and fear."
  },
  {
    id: "q5",
    module: 2,
    question: "Which detail is the strongest clue that an email claiming to be from Microsoft is phishing?",
    options: [
      "It was sent on a Monday morning",
      "The sender is no-reply@micros0ft-account.xyz and Reply-To goes to a different domain",
      "It contains the Microsoft logo",
      "It has a link in it"
    ],
    correctIndex: 1,
    explanation:
      "A lookalike domain (micros0ft with a zero) plus a Reply-To on another domain is a clear identity mismatch. Logos are trivial to copy."
  },
  {
    id: "q6",
    module: 1,
    question: "What is vishing?",
    options: [
      "Phishing through fake QR codes",
      "Phishing by SMS text message",
      "Voice / phone phishing where an attacker calls or leaves a voicemail",
      "Phishing through social media advertisements"
    ],
    correctIndex: 2,
    explanation:
      "Vishing uses phone calls or voicemail. SMS phishing is smishing, and QR-code phishing is called quishing."
  },
  {
    id: "q7",
    module: 4,
    question:
      "You get a message that looks like it is from your CEO asking you to urgently buy gift cards or wire money. What should you do?",
    options: [
      "Reply to the email and ask if it is really them",
      "Do it immediately — the CEO is asking",
      "Verify the request through a separate, known channel such as calling the CEO's number from the company directory, and report the message",
      "Forward it to a colleague to handle"
    ],
    correctIndex: 2,
    explanation:
      "Never reply to the suspicious message or use contact details it supplies. Call the person on a number you already trust and report the attempt."
  },
  {
    id: "q8",
    module: 6,
    question:
      "You just typed your password into a page you now realise was a phishing site. What is the best first step?",
    options: [
      "Do nothing — it was only one password",
      "Change the password immediately from a clean device, sign out of active sessions, then report it",
      "Wait a week to see if anything happens",
      "Just close the tab and forget it"
    ],
    correctIndex: 1,
    explanation:
      "Act fast: change the password from a trusted device, revoke active sessions (to kill stolen cookies), enable MFA and report the incident."
  },
  {
    id: "q9",
    module: 6,
    question: "Which authentication method is most resistant to phishing?",
    options: [
      "SMS one-time codes",
      "Six-digit codes from an authenticator app",
      "Passkeys or FIDO2 hardware security keys",
      "Security questions"
    ],
    correctIndex: 2,
    explanation:
      "Passkeys/FIDO2 are bound to the real website's origin, so they will not be sent to a lookalike domain. Codes and questions can be phished or reused."
  },
  {
    id: "q10",
    module: 3,
    question: "Which URL is the safest for logging in to your Amazon account?",
    options: [
      "https://amaz0n-refunds.top/login",
      "https://www.amazon.com/gp/signin",
      "https://amazon.com.secure-login.xyz/",
      "https://amazon-login.co/"
    ],
    correctIndex: 1,
    explanation:
      "Only amazon.com is Amazon's registered domain. The others are lookalike domains or use amazon.com as a subdomain of an attacker-controlled site."
  },
  {
    id: "q11",
    module: 6,
    question: "Why is reusing the same password across sites dangerous?",
    options: [
      "It makes websites load more slowly",
      "One breach can be used to log in to your other accounts through credential stuffing",
      "It uses more computer memory",
      "Passwords become shorter over time"
    ],
    correctIndex: 1,
    explanation:
      "Attackers replay leaked email/password pairs across many services (credential stuffing). A password manager makes unique passwords easy."
  },
  {
    id: "q12",
    module: 5,
    question:
      "Cases like the Google/Facebook invoice fraud, FACC and the MGM Resorts breach succeeded mainly because…",
    options: [
      "The attackers found unpatched software on public web servers",
      "Employees were tricked by believable impersonation and urgency rather than a technical flaw",
      "Victims reused the same password manager for every account",
      "The companies had no email servers"
    ],
    correctIndex: 1,
    explanation:
      "All three relied on social engineering — a fake vendor invoice, a CEO-fraud email and a help-desk vishing call. Technology alone did not stop a convincing story; verification processes and trained people do."
  },
  {
    id: "q13",
    module: 2,
    question:
      "An unexpected email from a supplier includes an invoice attachment and asks you to update their bank details today. What is the best action?",
    options: [
      "Open the attachment and pay promptly",
      "Reply to the email asking for confirmation",
      "Call the supplier using a phone number you already trust to verify the change, then report the email",
      "Forward the email to your whole team"
    ],
    correctIndex: 2,
    explanation:
      "A reply goes to the attacker. Verify bank-detail changes out-of-band using a known number, and report the suspicious email."
  },
  {
    id: "q14",
    module: 3,
    question: "Which is a common sign of a phishing website?",
    options: [
      "It loads quickly",
      "The domain is a lookalike such as “rnicrosoft.com” or has the real brand as a subdomain of another domain",
      "It uses a blue colour scheme",
      "It has a contact page"
    ],
    correctIndex: 1,
    explanation:
      "Lookalike spellings (rn vs m, 0 vs o) and brand-as-subdomain tricks are classic phishing domain patterns."
  },
  {
    id: "q15",
    module: 6,
    question: "What is the best thing to do after receiving a suspicious email at work?",
    options: [
      "Click the link to check if it is real",
      "Forward it to colleagues to ask if they got it too",
      "Report it using the organisation's report-phishing button and avoid clicking links or attachments",
      "Reply asking the sender to unsubscribe"
    ],
    correctIndex: 2,
    explanation:
      "Reporting lets security teams block the sender and warn other recipients. Clicking or forwarding spreads risk; never interact with the sender."
  }
];

export const MODULE_QUIZ_COUNTS = QUIZ.reduce((acc, q) => {
  acc[q.module] = (acc[q.module] || 0) + 1;
  return acc;
}, {});
