/*
 * PhishGuard — Phishing Awareness Training (CodeAlpha Cyber Security · Task 2)
 *
 * Single-page app with hash routing (#/, #/module/1..6, #/quiz, #/certificate).
 * No build step, no frameworks, no network requests. Progress is saved in
 * localStorage under "phishguard.v1".
 */

import {
  ATTACK_CHAIN,
  CASES,
  CHECKLIST,
  COURSE,
  EMAIL_SAMPLES,
  MODULES,
  PHISHING_TYPES,
  QUIZ,
  RESOURCES,
  RESPONSE_STEPS,
  SCENARIO,
  STATS,
  TACTICS,
  URL_ANATOMY,
  URL_CHALLENGE
} from "./data.js";
import { PASS_PERCENT, certificateId, gradeQuiz, scoreMessage } from "./quiz.js";
import { icon } from "./icons.js";

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const STORAGE_KEY = "phishguard.v1";
const TOTAL_STEPS = MODULES.length + 1; // 6 modules + final quiz

const app = document.getElementById("app");
const toastEl = document.getElementById("toast");

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
}

function freshState() {
  return {
    completed: {},
    emails: {},
    urls: {},
    scenario: false,
    checklist: [],
    quiz: { attempts: 0, bestPercent: 0, passed: false, passedOn: "" },
    quizSession: null,
    name: ""
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw) || {};
    const base = freshState();
    return {
      ...base,
      ...parsed,
      completed: { ...(parsed.completed || {}) },
      emails: { ...(parsed.emails || {}) },
      urls: { ...(parsed.urls || {}) },
      checklist: Array.isArray(parsed.checklist) ? parsed.checklist : [],
      quiz: { ...base.quiz, ...(parsed.quiz || {}) },
      quizSession:
        parsed.quizSession && Array.isArray(parsed.quizSession.answers)
          ? parsed.quizSession
          : null
    };
  } catch {
    return freshState();
  }
}

let state = loadState();
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage may be unavailable (private mode / file://) — app still works */
  }
}

let toastTimer = null;
function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2400);
}

function moduleTitle(id) {
  const mod = MODULES.find((m) => m.id === id);
  return mod ? mod.title : "";
}

/* -------------------------------------------------------------------------- */
/* Progress + completion                                                      */
/* -------------------------------------------------------------------------- */

function isDone(key) {
  return Boolean(state.completed[key]);
}

function doneCount() {
  const modulesDone = MODULES.filter((m) => isDone(`m${m.id}`)).length;
  return modulesDone + (isDone("quiz") ? 1 : 0);
}

function updateChrome() {
  const done = doneCount();
  const label = document.getElementById("progress-label");
  if (label) label.textContent = `${done} / ${TOTAL_STEPS} done`;
  const fill = document.getElementById("progress-fill");
  if (fill) fill.style.width = `${Math.round((done / TOTAL_STEPS) * 100)}%`;
}

function syncCompleteButton() {
  const btn = document.getElementById("complete-btn");
  if (!btn) return;
  const done = isDone(btn.dataset.key);
  btn.className = `btn ${done ? "btn-done" : "btn-primary"}`;
  btn.innerHTML = done ? `${icon("check")} Completed` : `${icon("check")} Mark as complete`;
}

function markComplete(key, message) {
  if (state.completed[key]) return false;
  state.completed[key] = true;
  save();
  updateChrome();
  syncCompleteButton();
  if (message) showToast(message);
  return true;
}

function completeButton(key) {
  const done = isDone(key);
  return `<button type="button" id="complete-btn" data-key="${key}" class="btn ${done ? "btn-done" : "btn-primary"}">${icon("check")} ${done ? "Completed" : "Mark as complete"}</button>`;
}

/* -------------------------------------------------------------------------- */
/* Top navigation                                                             */
/* -------------------------------------------------------------------------- */

function buildNav() {
  const nav = document.getElementById("topnav");
  if (!nav) return;
  const home = `<a href="#/" data-nav="home" title="Course overview">${icon("home")}<span class="nav-text">Overview</span></a>`;
  const mods = MODULES.map(
    (m) =>
      `<a href="#/module/${m.id}" data-nav="m${m.id}" title="${esc(m.title)}"><span class="nav-num">${m.id}</span><span class="nav-text">${esc(m.short)}</span></a>`
  ).join("");
  const quiz = `<a href="#/quiz" data-nav="quiz" title="Final quiz">${icon("award")}<span class="nav-text">Final quiz</span></a>`;
  nav.innerHTML = home + mods + quiz;
}

function highlightNav(key) {
  document.querySelectorAll(".topnav a").forEach((link) => {
    const active = link.dataset.nav === key;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

/* -------------------------------------------------------------------------- */
/* Home view                                                                  */
/* -------------------------------------------------------------------------- */

function renderHome() {
  document.title = `${COURSE.name} — ${COURSE.title}`;
  highlightNav("home");

  const done = doneCount();
  const firstIncomplete = MODULES.find((m) => !isDone(`m${m.id}`));
  const allModulesDone = !firstIncomplete;
  const startHref = firstIncomplete ? `#/module/${firstIncomplete.id}` : "#/quiz";
  const startLabel = done === 0 ? "Start training" : firstIncomplete ? "Continue training" : "Take the final quiz";
  const pct = Math.round((done / TOTAL_STEPS) * 100);

  const cards = MODULES.map((m) => {
    const finished = isDone(`m${m.id}`);
    return `
      <a class="module-card ${finished ? "is-done" : ""}" href="#/module/${m.id}">
        <div class="module-card-top">
          <span class="module-icon">${icon(m.icon)}</span>
          ${finished ? `<span class="pill pill-done">${icon("check")} Completed</span>` : `<span class="module-num">Module ${m.id}</span>`}
        </div>
        <h3>${esc(m.title)}</h3>
        <p>${esc(m.summary)}</p>
        <div class="module-card-meta">
          <span>${icon("clock")} ${esc(m.duration)}</span>
          <span class="go">${finished ? "Review" : "Open"} ${icon("arrowRight")}</span>
        </div>
      </a>`;
  }).join("");

  const quizLine = state.quiz.attempts
    ? `Best score: <strong>${state.quiz.bestPercent}%</strong>${state.quiz.passed ? " — passed ✓" : ` — ${PASS_PERCENT}% needed to pass`}`
    : `15 questions · ${PASS_PERCENT}% to pass · certificate on success`;

  app.innerHTML = `
    <div class="page home-page">
      <section class="hero">
        <div>
          <span class="hero-eyebrow">${icon("shield")} ${esc(COURSE.org)}</span>
          <h1>${esc(COURSE.title.split(" ")[0])} <em>${esc(COURSE.title.split(" ").slice(1).join(" "))}</em></h1>
          <p class="hero-lead">${esc(COURSE.description)}</p>
          <div class="hero-actions">
            <a class="btn btn-light btn-lg" href="${startHref}">${icon("shield")} ${startLabel}</a>
            <a class="btn btn-outline-light btn-lg" href="#/quiz">${icon("award")} Final quiz</a>
          </div>
          <div class="hero-meta">
            <span>${icon("clock")} ${COURSE.estimatedMinutes} min</span>
            <span>${icon("shield")} 6 modules + final quiz</span>
            <span>${icon("award")} ${PASS_PERCENT}% to pass</span>
            <span>${icon("info")} Works offline</span>
          </div>
        </div>
        <div class="hero-art" aria-hidden="true">
          <div class="inbox-mock">
            <div class="inbox-mock-bar"><i></i><i></i><i></i><span>Inbox · 1 new message</span></div>
            <div class="inbox-mock-body">
              <div class="inbox-from">
                <div class="inbox-avatar">M</div>
                <div><b>Microsoft 365 Security</b><small>no-reply@micros0ft-account.com</small></div>
              </div>
              <div class="inbox-subject">Final notice: your password expires today</div>
              <div class="inbox-line" style="width:92%"></div>
              <div class="inbox-line" style="width:78%"></div>
              <div class="inbox-line" style="width:55%"></div>
              <div class="inbox-flags">
                <span class="pill pill-red">${icon("alert")} Lookalike domain</span>
                <span class="pill pill-amber">${icon("clock")} Urgency</span>
                <span class="pill pill-red">${icon("link")} Fake login link</span>
              </div>
            </div>
          </div>
          <div class="hero-float">${icon("check")} 6 red flags hiding in plain sight</div>
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <div>
            <div class="eyebrow">Course outline</div>
            <h2>Six short modules, one practical skill</h2>
          </div>
          <div class="section-side">
            <p>${done > 0 ? `You have completed <strong>${done}</strong> of ${TOTAL_STEPS} steps (${pct}%).` : "Work through them in order, or jump straight to the topic you need."}</p>
            ${done > 0 ? `<button type="button" class="btn btn-ghost btn-sm" id="reset-progress">${icon("refresh")} Reset progress</button>` : ""}
          </div>
        </div>
        <div class="module-grid">${cards}</div>
      </section>

      <section class="cta-banner">
        <div>
          <h2>${allModulesDone ? "Modules done — ready for the final quiz?" : "Ready to test what you have learned?"}</h2>
          <p>${quizLine}. Score ${PASS_PERCENT}% or higher to earn your printable certificate of completion.</p>
        </div>
        <a class="btn btn-light btn-lg" href="#/quiz">${icon("award")} ${state.quiz.attempts ? "Go to final quiz" : "Start final quiz"}</a>
      </section>
    </div>`;

  const resetBtn = document.getElementById("reset-progress");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (!window.confirm("Reset all progress, quiz scores, checklist and certificate name?")) return;
      state = freshState();
      save();
      updateChrome();
      renderHome();
      showToast("Progress reset — ready for a new learner");
    });
  }
}

/* -------------------------------------------------------------------------- */
/* Module page shell                                                          */
/* -------------------------------------------------------------------------- */

function renderModulePage(id) {
  const mod = MODULES.find((m) => m.id === id);
  if (!mod) {
    renderNotFound();
    return;
  }
  document.title = `${mod.title} · ${COURSE.name}`;
  highlightNav(`m${id}`);

  const view = MODULE_VIEWS[id];
  const prev = MODULES.find((m) => m.id === id - 1);
  const next = MODULES.find((m) => m.id === id + 1);

  app.innerHTML = `
    <div class="page module-page">
      <a class="backlink" href="#/">${icon("arrowLeft")} All modules</a>
      <header class="module-head">
        <div>
          <div class="eyebrow">Module ${id} of ${MODULES.length}<span class="dot-sep">·</span>${esc(mod.duration)}</div>
          <h1>${esc(mod.title)}</h1>
          <p class="lede">${esc(mod.summary)}</p>
        </div>
        <aside class="outcomes-card" aria-label="Learning outcomes">
          <div class="outcomes-title">${icon("target")} You will learn to</div>
          <ul class="outcomes">
            ${mod.outcomes.map((o) => `<li>${icon("check")}<span>${esc(o)}</span></li>`).join("")}
          </ul>
        </aside>
      </header>

      <div id="module-body">${view ? view.body() : ""}</div>

      <div class="module-footer">
        <div>${completeButton(`m${id}`)}</div>
        <div class="module-footer-nav">
          ${prev ? `<a class="btn btn-ghost" href="#/module/${prev.id}">${icon("arrowLeft")} ${esc(prev.short)}</a>` : `<a class="btn btn-ghost" href="#/">${icon("home")} Overview</a>`}
          ${next ? `<a class="btn btn-secondary" href="#/module/${next.id}">${esc(next.short)} ${icon("arrowRight")}</a>` : `<a class="btn btn-primary" href="#/quiz">Final quiz ${icon("arrowRight")}</a>`}
        </div>
      </div>
    </div>`;

  const completeBtn = document.getElementById("complete-btn");
  if (completeBtn) {
    completeBtn.addEventListener("click", () => {
      const key = completeBtn.dataset.key;
      state.completed[key] = !state.completed[key];
      save();
      updateChrome();
      syncCompleteButton();
      showToast(state.completed[key] ? "Marked as complete" : "Marked as not started");
    });
  }
  if (view && view.bind) view.bind(mod);
}

function renderNotFound() {
  document.title = `Page not found · ${COURSE.name}`;
  highlightNav("");
  app.innerHTML = `
    <div class="page">
      <div class="card url-summary" style="margin-top:24px">
        <div class="big">404</div>
        <h3>That page does not exist</h3>
        <p>The training page you asked for is not part of this module.</p>
        <div class="actions"><a class="btn btn-primary" href="#/">${icon("home")} Back to overview</a></div>
      </div>
    </div>`;
}

/* -------------------------------------------------------------------------- */
/* Module 1 — Phishing 101                                                    */
/* -------------------------------------------------------------------------- */

const MYTHS = [
  {
    myth: "Phishing emails are full of typos and bad grammar.",
    reality:
      "Modern phishing is often flawless — and AI tools make it easy to write convincing, personalised messages. Judge the sender and the request, not the spelling."
  },
  {
    myth: "I use a password manager, so I can't be phished.",
    reality:
      "A password manager helps a lot — it will not auto-fill credentials on a lookalike domain. But an attacker can still trick you into approving an MFA prompt, downloading a file or paying a fake invoice."
  },
  {
    myth: "Only big companies get targeted.",
    reality:
      "Small businesses and individuals are targeted precisely because they have fewer defences. Automated campaigns hit thousands of inboxes at once, at almost no cost to the attacker."
  }
];

const bodyPhishing101 = () => `
  <div class="definition-card">
    <div class="quote-mark">${icon("hook")}</div>
    <p><strong>Phishing</strong> is a form of social engineering in which an attacker sends a fraudulent message — an email, text, phone call or social-media DM — designed to trick you into revealing sensitive information, clicking a malicious link, opening an attachment or approving a payment. Modern phishing is less about fake lottery wins and more about <strong>looking exactly like something you already trust</strong>.</p>
  </div>

  <section class="section">
    <div class="section-head">
      <div><div class="eyebrow">The scale of the problem</div><h2>Why it still works</h2></div>
      <p>Phishing targets people, not machines — which is why it survives every firewall upgrade.</p>
    </div>
    <div class="stats-row" style="margin-top:0">
      ${STATS.map(
        (s) => `<div class="stat-card"><div class="stat-value">${esc(s.value)}</div><div><p>${esc(s.label)}</p><cite>${esc(s.source)}</cite></div></div>`
      ).join("")}
    </div>
  </section>

  <section class="section">
    <div class="section-head">
      <div><div class="eyebrow">Know the variants</div><h2>The many faces of phishing</h2></div>
      <p>The same trick wears different costumes. Learn the pattern instead of memorising one email.</p>
    </div>
    <div class="type-grid">
      ${PHISHING_TYPES.map(
        (t) => `<article class="type-card"><div class="type-icon">${icon(t.icon)}</div><div><h3>${esc(t.name)}</h3><p>${esc(t.description)}</p></div></article>`
      ).join("")}
    </div>
  </section>

  <section class="section">
    <div class="section-head">
      <div><div class="eyebrow">How a campaign unfolds</div><h2>Anatomy of a phishing attack</h2></div>
      <p>Almost every attack follows the same four moves — spot which stage a message belongs to.</p>
    </div>
    <div class="chain">
      ${ATTACK_CHAIN.map(
        (step) => `<article class="chain-step"><div class="chain-icon">${icon(step.icon)}</div><h3>${esc(step.step)}</h3><p>${esc(step.description)}</p></article>`
      ).join("")}
    </div>
  </section>

  <section class="section">
    <div class="section-head">
      <div><div class="eyebrow">Common misconceptions</div><h2>Myth vs reality</h2></div>
      <p>Three beliefs that make people easier to phish.</p>
    </div>
    <div class="myth-grid">
      ${MYTHS.map(
        (m) => `<article class="myth-card">
          <div class="myth-label">${icon("x")} Myth</div>
          <p class="myth-q">${esc(m.myth)}</p>
          <div class="myth-label reality">${icon("check")} Reality</div>
          <p class="myth-a">${esc(m.reality)}</p>
        </article>`
      ).join("")}
    </div>
  </section>

  <div class="callout callout-teal">
    ${icon("info")}
    <div><strong>Key idea</strong>Phishing exploits trust and speed. Every defence in this course comes down to one habit: <strong>slow down and verify through a separate, trusted channel</strong>.</div>
  </div>`;

/* -------------------------------------------------------------------------- */
/* Module 2 — Spot the phishing email                                         */
/* -------------------------------------------------------------------------- */

let emailTab = EMAIL_SAMPLES[0].id;
let activeFlag = null; // { sampleId, flagId }

function emailFound(sampleId) {
  return Array.isArray(state.emails[sampleId]) ? state.emails[sampleId] : [];
}

function initials(name) {
  const parts = String(name || "")
    .replace(/[^A-Za-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("") || "?"
  );
}

function hotspot(sample, flagId, inner, extraClass = "") {
  const index = sample.flags.findIndex((f) => f.id === flagId);
  const found = emailFound(sample.id).includes(flagId);
  const badge = found ? `<span class="flag-badge" aria-hidden="true">${index + 1}</span>` : "";
  return `<button type="button" class="hotspot ${extraClass} ${found ? "found" : ""}" data-flag="${flagId}" title="Click to inspect this part">${inner}${badge}</button>`;
}

function emailTabsHtml(sample) {
  return `<div class="tabs" role="tablist" aria-label="Training email samples">
    ${EMAIL_SAMPLES.map((s) => {
      const count = emailFound(s.id).length;
      const full = count >= s.flags.length;
      return `<button type="button" role="tab" aria-selected="${s.id === sample.id}" class="tab ${s.id === sample.id ? "is-active" : ""}" data-tab="${s.id}">
        ${esc(s.tab)} <span class="tab-count ${full ? "is-done" : ""}">${count}/${s.flags.length}</span>
      </button>`;
    }).join("")}
  </div>`;
}

function emailWindowHtml(sample) {
  const body = sample.body
    .map((p) => hotspot(sample, "body", esc(p), "email-paragraph"))
    .join("");
  return `<div class="email-window">
    <div class="email-chrome"><span class="dots"><i></i><i></i><i></i></span><span>Inbox — simulated training email</span></div>
    <div class="email-head">
      <div class="email-subject-row">
        <span class="email-subject-label">Subject</span>
        ${hotspot(sample, "subject", `<span>${esc(sample.subject)}</span>`, "email-subject")}
      </div>
      <div class="email-from-row">
        <div class="email-avatar" aria-hidden="true">${esc(initials(sample.fromName))}</div>
        <div class="email-addresses">
          <div>${hotspot(sample, "sender", `<strong>${esc(sample.fromName)}</strong> <span class="addr">&lt;${esc(sample.fromAddr)}&gt;</span>`)}</div>
          <div class="email-to-line">To: ${esc(sample.to)} · ${esc(sample.time)}</div>
          ${sample.replyTo ? `<div class="email-replyto">${hotspot(sample, "replyto", `<span class="replyto-label">Reply-To:</span> ${esc(sample.replyTo)}`)}</div>` : ""}
        </div>
      </div>
    </div>
    <div class="email-body">
      ${hotspot(sample, "greeting", esc(sample.greeting), "email-greeting")}
      ${body}
      ${sample.ctaLabel ? hotspot(sample, "cta", `<span>${esc(sample.ctaLabel)}</span>`, "email-cta") : ""}
      ${sample.attachment ? hotspot(sample, "attachment", `${icon("alert")}<span>${esc(sample.attachment)}</span><span class="att-size">248 KB</span>`, "email-attachment") : ""}
    </div>
    <div class="email-footer">${esc(sample.footer)}</div>
  </div>`;
}

function findingsHtml(sample) {
  const found = emailFound(sample.id);
  const total = sample.flags.length;
  const ordered = sample.flags
    .map((flag, index) => ({ ...flag, num: index + 1 }))
    .filter((flag) => found.includes(flag.id));
  const pct = Math.round((found.length / total) * 100);
  const complete = found.length >= total;

  const list = ordered.length
    ? `<ol class="findings-list">
        ${ordered
          .map((flag) => {
            const active = activeFlag && activeFlag.sampleId === sample.id && activeFlag.flagId === flag.id;
            return `<li class="finding ${active ? "is-active" : ""}">
              <span class="finding-num">${flag.num}</span>
              <div><strong>${esc(flag.label)}</strong><p>${esc(flag.detail)}</p></div>
            </li>`;
          })
          .join("")}
      </ol>`
    : `<div class="findings-empty">${icon("search")}<span>Click on any part of the email you think is a red flag — the sender, the subject, the greeting, the link. Each flag you find is explained here.</span></div>`;

  return `<aside class="findings card" aria-live="polite">
    <div class="findings-head">
      <div>
        <div class="eyebrow">Email inspector</div>
        <h3>${found.length} of ${total} red flags found</h3>
      </div>
      <span class="pill ${complete ? "pill-done" : "pill-amber"}">${complete ? "All found" : `${pct}%`}</span>
    </div>
    <div class="progress-track"><div class="progress-fill ${complete ? "is-green" : ""}" style="width:${pct}%"></div></div>
    ${list}
    <div class="findings-actions">
      ${complete ? `<div class="all-found">${icon("check")}<span>Every red flag in this email has been found. Move on to the next sample.</span></div>` : `<button type="button" class="btn btn-ghost btn-sm" data-action="reveal-all">${icon("eye")} Reveal all flags</button>`}
    </div>
  </aside>`;
}

function emailSectionHtml() {
  const sample = EMAIL_SAMPLES.find((s) => s.id === emailTab) || EMAIL_SAMPLES[0];
  return `${emailTabsHtml(sample)}
    <div class="email-grid">
      ${emailWindowHtml(sample)}
      ${findingsHtml(sample)}
    </div>`;
}

function maybeFinishEmails() {
  const all = EMAIL_SAMPLES.every((s) => emailFound(s.id).length >= s.flags.length);
  if (all) markComplete("m2", "All three samples inspected — module complete!");
}

function paintEmailSection() {
  const holder = document.getElementById("email-section");
  if (!holder) return;
  holder.innerHTML = emailSectionHtml();
  const sample = EMAIL_SAMPLES.find((s) => s.id === emailTab) || EMAIL_SAMPLES[0];

  holder.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      emailTab = btn.dataset.tab;
      activeFlag = null;
      paintEmailSection();
    });
  });

  holder.querySelectorAll(".hotspot").forEach((btn) => {
    btn.addEventListener("click", () => {
      const flagId = btn.dataset.flag;
      if (!Array.isArray(state.emails[sample.id])) state.emails[sample.id] = [];
      if (!state.emails[sample.id].includes(flagId)) state.emails[sample.id].push(flagId);
      activeFlag = { sampleId: sample.id, flagId };
      save();
      paintEmailSection();
      maybeFinishEmails();
    });
  });

  const reveal = holder.querySelector('[data-action="reveal-all"]');
  if (reveal) {
    reveal.addEventListener("click", () => {
      state.emails[sample.id] = sample.flags.map((f) => f.id);
      activeFlag = { sampleId: sample.id, flagId: sample.flags[0].id };
      save();
      paintEmailSection();
      maybeFinishEmails();
    });
  }
}

const bodySpotEmail = () => `
  <div class="callout callout-teal" style="margin-top:0">
    ${icon("search")}
    <div><strong>How this lab works</strong>Three simulated emails are waiting in the tabs below. Click on every part you think is a red flag — each one is added to the inspector on the right with an explanation. Find all of them, then move to the next sample.</div>
  </div>
  <div class="section" style="margin-top:18px">
    <div id="email-section"></div>
  </div>
  <section class="section">
    <div class="section-head">
      <div><div class="eyebrow">Remember</div><h2>The four checks that catch most phishing</h2></div>
    </div>
    <div class="type-grid">
      <article class="type-card"><div class="type-icon">${icon("at")}</div><div><h3>1 · Sender address</h3><p>Ignore the display name. Read the domain after the @ and compare it with the real organisation — watch for lookalikes such as “rn” for “m” or “0” for “o”.</p></div></article>
      <article class="type-card"><div class="type-icon">${icon("clock")}</div><div><h3>2 · Pressure and emotion</h3><p>Urgency, threats, secrecy and “do it now” are engineered to stop you checking. A real organisation does not punish you for pausing.</p></div></article>
      <article class="type-card"><div class="type-icon">${icon("link")}</div><div><h3>3 · Links</h3><p>Hover (or long-press) to preview the real destination. If you cannot see it, do not click — open the service directly instead.</p></div></article>
      <article class="type-card"><div class="type-icon">${icon("alert")}</div><div><h3>4 · Unexpected requests</h3><p>An invoice, attachment or payment that you did not ask for is a reason to verify by phone using a number you already trust — never reply to the email.</p></div></article>
    </div>
  </section>`;

/* -------------------------------------------------------------------------- */
/* Module 3 — Fake websites & URL lab                                         */
/* -------------------------------------------------------------------------- */

const VERDICTS = [
  { key: "legit", label: "Looks legitimate", icon: "check" },
  { key: "suspicious", label: "Suspicious", icon: "alert" },
  { key: "phishing", label: "Phishing", icon: "hook" }
];

const VERDICT_TEXT = {
  legit: "a legitimate address",
  suspicious: "suspicious",
  phishing: "a phishing page"
};

let urlIndex = 0;
let urlSummaryMode = false;

function urlLabHtml() {
  const total = URL_CHALLENGE.length;
  const answeredCount = URL_CHALLENGE.filter((_, i) => state.urls[i]).length;
  const pct = Math.round((answeredCount / total) * 100);
  const header = `
    <div class="url-lab-top">
      <span class="pill pill-teal">${icon("search")} URL lab</span>
      <span class="muted" style="font-size:13px">${answeredCount} of ${total} answered</span>
    </div>
    <div class="progress-track"><div class="progress-fill ${answeredCount === total ? "is-green" : ""}" style="width:${pct}%"></div></div>`;

  if (urlSummaryMode) {
    const correct = URL_CHALLENGE.filter((_, i) => state.urls[i] && state.urls[i].correct).length;
    const percent = Math.round((correct / total) * 100);
    const message =
      percent >= 80
        ? "Excellent — you read domains like an analyst."
        : percent >= 50
          ? "Solid start. Review the ones you missed — reading domains right to left gets easier with practice."
          : "Worth another pass: focus on finding the registered domain (the last two labels before the first single slash).";
    return `${header}
      <div class="card url-summary">
        <div class="big">${correct} / ${total}</div>
        <h3>URL lab complete</h3>
        <p>${esc(message)}</p>
        <div class="actions">
          <button type="button" class="btn btn-secondary" data-action="review-urls">${icon("eye")} Review each URL</button>
          <button type="button" class="btn btn-ghost" data-action="reset-urls">${icon("refresh")} Reset lab</button>
        </div>
      </div>`;
  }

  const item = URL_CHALLENGE[urlIndex];
  const record = state.urls[urlIndex];
  const allAnswered = answeredCount === total;

  const verdictButtons = VERDICTS.map((v) => {
    let cls = `verdict-${v.key}`;
    if (record) {
      if (v.key === item.verdict) cls += " is-correct";
      if (v.key === record.picked && !record.correct) cls += " is-wrong";
      if (v.key === record.picked) cls += " is-selected";
    }
    return `<button type="button" class="verdict-btn ${cls}" data-verdict="${v.key}" ${record ? "disabled" : ""}>${icon(v.icon)}<span>${esc(v.label)}</span></button>`;
  }).join("");

  let result = "";
  if (record) {
    const pickedLabel = (VERDICTS.find((v) => v.key === record.picked) || {}).label || "";
    const banner = record.correct
      ? `<div class="result-banner correct">${icon("check")} Correct — this URL is ${VERDICT_TEXT[item.verdict]}.</div>`
      : `<div class="result-banner wrong">${icon("x")} Not quite — you chose “${esc(pickedLabel)}”, but this URL is ${VERDICT_TEXT[item.verdict]}.</div>`;
    const isLast = urlIndex === total - 1;
    const nextLabel = allAnswered || isLast ? "See results" : "Next URL";
    const nextAction = allAnswered || isLast ? "finish-urls" : "next-url";
    result = `<div class="url-result">
        ${banner}
        <p class="explain">${esc(item.explanation)}</p>
        <ul class="clue-list">
          ${item.clues.map((c) => `<li>${icon("check")}<span>${esc(c)}</span></li>`).join("")}
        </ul>
        <div class="url-result-actions">
          <button type="button" class="btn btn-primary" data-action="${nextAction}">${nextLabel} ${icon("arrowRight")}</button>
        </div>
      </div>`;
  }

  return `${header}
    <div class="card url-card">
      <div class="url-card-head">
        <span class="pill">URL ${urlIndex + 1} of ${total}</span>
        <span class="prompt">Which verdict fits best?</span>
      </div>
      <div class="url-box">${esc(item.url)}</div>
      <div class="verdict-grid">${verdictButtons}</div>
      ${result}
    </div>`;
}

function paintUrlLab() {
  const holder = document.getElementById("url-lab");
  if (!holder) return;
  holder.innerHTML = urlLabHtml();
}

function bindUrlLab() {
  urlIndex = URL_CHALLENGE.findIndex((_, i) => !state.urls[i]);
  urlSummaryMode = urlIndex === -1;
  if (urlIndex === -1) urlIndex = 0;
  paintUrlLab();

  const holder = document.getElementById("url-lab");
  if (!holder) return;
  holder.addEventListener("click", (event) => {
    const verdictBtn = event.target.closest("[data-verdict]");
    if (verdictBtn) {
      const item = URL_CHALLENGE[urlIndex];
      const picked = verdictBtn.dataset.verdict;
      state.urls[urlIndex] = { picked, correct: picked === item.verdict };
      save();
      paintUrlLab();
      if (URL_CHALLENGE.every((_, i) => state.urls[i])) {
        markComplete("m3", "URL lab finished — module complete!");
      }
      return;
    }
    const actionBtn = event.target.closest("[data-action]");
    if (!actionBtn) return;
    const action = actionBtn.dataset.action;
    if (action === "next-url") {
      urlIndex = Math.min(urlIndex + 1, URL_CHALLENGE.length - 1);
      paintUrlLab();
    } else if (action === "finish-urls") {
      urlSummaryMode = true;
      urlIndex = 0;
      paintUrlLab();
    } else if (action === "review-urls") {
      urlSummaryMode = false;
      urlIndex = 0;
      paintUrlLab();
    } else if (action === "reset-urls") {
      state.urls = {};
      save();
      urlSummaryMode = false;
      urlIndex = 0;
      paintUrlLab();
    }
  });
}

const bodyFakeWebsite = () => `
  <section class="section" style="margin-top:0">
    <div class="section-head">
      <div><div class="eyebrow">Domain literacy</div><h2>Read a URL from right to left</h2></div>
      <p>Attackers can put <em>anything</em> in a subdomain, a path or a query. Only the registered domain tells you who owns the site.</p>
    </div>
    <div class="card url-anatomy-card">
      <div class="url-anatomy" aria-label="Example URL broken into its parts">
        ${URL_ANATOMY.map((p) => `<span class="url-part tone-${p.tone}">${esc(p.part)}</span>`).join("")}
      </div>
      <ul class="anatomy-legend">
        ${URL_ANATOMY.map(
          (p) => `<li><span class="legend-chip tone-${p.tone}">${esc(p.label)}</span><span>${esc(p.note)}</span></li>`
        ).join("")}
      </ul>
    </div>
    <div class="callout callout-amber">
      ${icon("lock")}
      <div><strong>A padlock is not a safety guarantee.</strong> HTTPS only means the connection to whatever site you reached is encrypted. Anyone — including criminals — can get a free certificate for a lookalike domain in minutes, so “https://” says nothing about who owns the site.</div>
    </div>
  </section>

  <section class="section">
    <div class="section-head">
      <div><div class="eyebrow">Practice</div><h2>URL lab: you be the judge</h2></div>
      <p>For each address, decide whether it is legitimate, suspicious or a phishing page. You get an explanation after every answer.</p>
    </div>
    <div id="url-lab" class="url-lab"></div>
  </section>`;

/* -------------------------------------------------------------------------- */
/* Module 4 — Social engineering tactics + scenario                           */
/* -------------------------------------------------------------------------- */

const TACTIC_ICONS = ["crown", "clock", "alert", "coins", "eye", "users", "refresh", "message"];
let scenarioWrong = new Set();

function scenarioOptionsHtml() {
  const solved = state.scenario === true;
  return SCENARIO.options
    .map((opt, i) => {
      const letter = "ABCD"[i];
      let cls = "";
      let feedback = "";
      if (solved && opt.correct) {
        cls = "is-correct";
        feedback = `<span class="scenario-feedback ok">${icon("check")}<span>${esc(opt.feedback)}</span></span>`;
      } else if (scenarioWrong.has(i)) {
        cls = "is-wrong";
        feedback = `<span class="scenario-feedback no">${icon("x")}<span>${esc(opt.feedback)}</span></span>`;
      }
      const disabled = solved || scenarioWrong.has(i) ? "disabled" : "";
      return `<button type="button" class="scenario-opt ${cls}" data-scenario="${i}" ${disabled}>
        <span class="letter">${letter}</span>
        <span style="flex:1;display:block">${esc(opt.text)}${feedback}</span>
      </button>`;
    })
    .join("");
}

function paintScenarioOptions() {
  const holder = document.getElementById("scenario-options");
  if (holder) holder.innerHTML = scenarioOptionsHtml();
}

function bindSocialEngineering() {
  scenarioWrong = new Set();
  const holder = document.getElementById("scenario-options");
  if (!holder) return;
  holder.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-scenario]");
    if (!btn || btn.disabled) return;
    const index = Number(btn.dataset.scenario);
    const opt = SCENARIO.options[index];
    if (opt.correct) {
      state.scenario = true;
      save();
      paintScenarioOptions();
      markComplete("m4", "Scenario solved — module complete!");
    } else {
      scenarioWrong.add(index);
      paintScenarioOptions();
    }
  });
}

const bodySocialEngineering = () => `
  <div class="callout callout-amber" style="margin-top:0">
    ${icon("brain")}
    <div><strong>Attackers hack people, not just computers.</strong> Social engineering is the art of manipulating you into helping an attacker. Technical controls cannot stop a convincing story — but recognising the psychological lever behind the story can.</div>
  </div>

  <section class="section">
    <div class="section-head">
      <div><div class="eyebrow">The attacker's toolkit</div><h2>Eight psychological levers</h2></div>
      <p>Each card shows a realistic script. Open “Why it works &amp; how to defend” to see the lever being pulled and the habit that defeats it.</p>
    </div>
    <div class="tactic-grid">
      ${TACTICS.map(
        (t, i) => `<article class="tactic-card">
          <div class="tactic-head">
            <div class="tactic-icon">${icon(TACTIC_ICONS[i] || "brain")}</div>
            <h3>${esc(t.name)}</h3>
          </div>
          <p class="tagline">${esc(t.tagline)}</p>
          <blockquote class="tactic-quote">${esc(t.attackerLine)}</blockquote>
          <details>
            <summary>Why it works &amp; how to defend</summary>
            <div class="tactic-body">
              <p><b>Why it works:</b> ${esc(t.whyItWorks)}</p>
              <p class="defense"><b>Your defence:</b> ${esc(t.defense)}</p>
            </div>
          </details>
        </article>`
      ).join("")}
    </div>
  </section>

  <section class="section">
    <div class="card scenario-card" id="scenario">
      <div class="eyebrow">Decision point</div>
      <h3>${esc(SCENARIO.title)}</h3>
      <p class="scenario-setup">${esc(SCENARIO.setup)}</p>
      <p class="scenario-q">${esc(SCENARIO.question)}</p>
      <div class="scenario-options" id="scenario-options">${scenarioOptionsHtml()}</div>
    </div>
  </section>`;

/* -------------------------------------------------------------------------- */
/* Module 5 — Real-world cases                                                */
/* -------------------------------------------------------------------------- */

const bodyRealCases = () => `
  <div class="callout callout-teal" style="margin-top:0">
    ${icon("briefcase")}
    <div><strong>Why study real attacks?</strong> Every case below began with an ordinary-looking message. Notice the missing control or habit that let it succeed — then look for the same gap in your own workflow.</div>
  </div>

  <div class="section case-list">
    ${CASES.map(
      (c) => `<article class="case-card">
        <div class="case-year"><b>${esc(c.year)}</b><span>Incident</span></div>
        <div class="case-main">
          <h3>${esc(c.org)}</h3>
          <div class="case-tags"><span class="pill pill-red">${icon("hook")} ${esc(c.type)}</span></div>
          <p class="case-summary">${esc(c.summary)}</p>
          <div class="case-impact"><b>Impact:</b> ${esc(c.impact)}</div>
          <div class="case-lesson">${icon("info")}<span><b>Lesson:</b> ${esc(c.lesson)}</span></div>
          <ul class="case-prevention">
            ${c.prevention.map((p) => `<li>${icon("check")}<span>${esc(p)}</span></li>`).join("")}
          </ul>
          <div class="case-source">Source: ${esc(c.source)}</div>
        </div>
      </article>`
    ).join("")}
  </div>

  <div class="callout callout-green">
    ${icon("check")}
    <div><strong>The common thread</strong>Every one of these attacks needed a person to trust a message more than a process. A quick verification call, a two-person approval or a phishing-resistant MFA prompt would have broken the chain.</div>
  </div>`;

/* -------------------------------------------------------------------------- */
/* Module 6 — Stay safe & respond                                             */
/* -------------------------------------------------------------------------- */

function updateChecklistProgress() {
  const count = state.checklist.length;
  const label = document.getElementById("check-count");
  if (label) label.textContent = `${count} of ${CHECKLIST.length} habits checked`;
  const fill = document.getElementById("check-fill");
  if (fill) fill.style.width = `${Math.round((count / CHECKLIST.length) * 100)}%`;
}

function bindStaySafe() {
  updateChecklistProgress();
  const holder = document.getElementById("checklist");
  if (!holder) return;
  holder.addEventListener("change", (event) => {
    const box = event.target.closest("[data-check]");
    if (!box) return;
    const index = Number(box.dataset.check);
    const set = new Set(state.checklist);
    if (box.checked) set.add(index);
    else set.delete(index);
    state.checklist = [...set].sort((a, b) => a - b);
    save();
    updateChecklistProgress();
  });
}

const bodyStaySafe = () => `
  <div class="habit-layout">
    <section class="card checklist-card">
      <div class="eyebrow">Daily habits</div>
      <h3>Your pre-click checklist</h3>
      <div class="check-count" id="check-count"></div>
      <div class="progress-track"><div class="progress-fill is-green" id="check-fill" style="width:0%"></div></div>
      <div id="checklist">
        ${CHECKLIST.map(
          (item, i) => `<label class="check-item">
            <input type="checkbox" data-check="${i}" ${state.checklist.includes(i) ? "checked" : ""}>
            <span class="check-box">${icon("check")}</span>
            <span class="txt">${esc(item)}</span>
          </label>`
        ).join("")}
      </div>
    </section>

    <section>
      <div class="section-head" style="margin-bottom:10px">
        <div><div class="eyebrow">If something goes wrong</div><h2 style="font-size:21px">What to do if you clicked</h2></div>
      </div>
      <div class="response-steps">
        ${RESPONSE_STEPS.map(
          (s, i) => `<article class="response-step">
            <div class="step-num">${i + 1}</div>
            <div><h4>${esc(s.title)}</h4><p>${esc(s.text)}</p></div>
          </article>`
        ).join("")}
      </div>
    </section>
  </div>

  <div class="card resources-card">
    <div class="eyebrow">Go further</div>
    <h3 style="font-size:18px;margin-top:2px">Trusted resources</h3>
    <div class="resources-list">
      ${RESOURCES.map(
        (r) => `<a class="resource-link" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(r.name)}</span>${icon("link")}</a>`
      ).join("")}
    </div>
  </div>

  <div class="callout callout-green">
    ${icon("info")}
    <div><strong>Reporting is a superpower</strong>Reporting a suspicious email takes ten seconds and protects everyone else in your organisation. Never feel embarrassed — security teams would far rather investigate a false alarm than a breach.</div>
  </div>`;

/* -------------------------------------------------------------------------- */
/* Final quiz                                                                 */
/* -------------------------------------------------------------------------- */

let quizResult = null;

const PASS_COUNT = Math.ceil((QUIZ.length * PASS_PERCENT) / 100);

function quizModuleTag(moduleId) {
  const mod = MODULES.find((m) => m.id === moduleId);
  return mod ? mod.short : "General";
}

function quizIntroHtml() {
  const best = state.quiz;
  return `<div class="card quiz-intro">
    <div class="quiz-badge">${icon("award")}</div>
    <div class="eyebrow">Final assessment</div>
    <h2>Phishing awareness quiz</h2>
    <p class="lede">${QUIZ.length} questions covering every module · pass mark ${PASS_PERCENT}% (${PASS_COUNT} correct) · unlimited retries</p>
    <ul class="quiz-rules">
      <li>${icon("check")}<span>One question at a time — you can go back and change an answer before finishing.</span></li>
      <li>${icon("check")}<span>No feedback until you submit, so answer as you would in real life.</span></li>
      <li>${icon("check")}<span>After submitting you get an explanation for every question.</span></li>
      <li>${icon("award")}<span>Pass to unlock your printable certificate of completion.</span></li>
    </ul>
    ${best.attempts ? `<div class="best-score">Best score so far: <strong>${best.bestPercent}%</strong>${best.passed ? " · Passed ✓" : ` · ${PASS_PERCENT}% needed to pass`}</div>` : ""}
    <div><button type="button" class="btn btn-primary btn-lg" data-action="start-quiz">${icon("award")} ${best.attempts ? "Try the quiz again" : "Start final quiz"}</button></div>
  </div>`;
}

function quizQuestionHtml() {
  const session = state.quizSession;
  const q = QUIZ[session.index];
  const selected = session.answers[session.index];
  const total = QUIZ.length;
  const pct = Math.round((session.index / total) * 100);
  const isLast = session.index === total - 1;
  return `<div class="quiz-topbar">
      <span class="pill pill-teal">Question ${session.index + 1} of ${total}</span>
      <span class="muted" style="font-size:13px">Topic: ${esc(quizModuleTag(q.module))}</span>
    </div>
    <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
    <div class="card quiz-card">
      <h2 class="quiz-q">${esc(q.question)}</h2>
      <div class="options" role="radiogroup" aria-label="Answer options">
        ${q.options
          .map(
            (opt, oi) => `<button type="button" role="radio" aria-checked="${selected === oi}" class="option ${selected === oi ? "is-selected" : ""}" data-option="${oi}">
              <span class="option-letter">${"ABCD"[oi]}</span><span>${esc(opt)}</span>
            </button>`
          )
          .join("")}
      </div>
      <div class="quiz-actions">
        <button type="button" class="btn btn-ghost" data-action="prev-q" ${session.index === 0 ? "disabled" : ""}>${icon("arrowLeft")} Previous</button>
        <button type="button" class="btn btn-primary" data-action="next-q" ${selected == null ? "disabled" : ""}>${isLast ? "Finish quiz" : "Next question"} ${icon("arrowRight")}</button>
      </div>
    </div>`;
}

function quizResultHtml(result) {
  const passed = result.passed;
  const review = QUIZ.map((q, i) => {
    const d = result.details[i];
    const yours = d.answered ? q.options[d.selected] : "Not answered";
    const status = d.correct ? "Correct" : d.answered ? "Incorrect" : "Unanswered";
    return `<article class="review-item ${d.correct ? "" : "is-wrong"}">
      <div class="review-head">${icon(d.correct ? "check" : "x")} Question ${i + 1} · ${status}</div>
      <div class="review-q">${esc(q.question)}</div>
      <div class="review-answers">
        <div><b>Your answer</b><span class="${d.correct ? "ans-correct" : "ans-wrong"}">${esc(yours)}</span></div>
        ${d.correct ? "" : `<div><b>Correct answer</b><span class="ans-correct">${esc(q.options[q.correctIndex])}</span></div>`}
      </div>
      <div class="review-explain"><b>Why:</b> ${esc(q.explanation)}</div>
    </article>`;
  }).join("");

  return `<div class="card quiz-result ${passed ? "is-passed" : "is-failed"}">
      <div class="score-ring" style="--score:${result.percent}"><span>${result.percent}<small>%</small></span></div>
      <h2>${passed ? "You passed the final quiz" : "Not quite yet"}</h2>
      <p class="score-sub">${result.correctCount} of ${result.total} correct${result.unanswered ? ` · ${result.unanswered} unanswered` : ""} · pass mark ${PASS_PERCENT}%</p>
      <p class="score-msg">${esc(scoreMessage(result))}</p>
      <div class="result-actions">
        ${passed ? `<a class="btn btn-primary btn-lg" href="#/certificate">${icon("award")} Get your certificate</a>` : ""}
        <button type="button" class="btn ${passed ? "btn-secondary" : "btn-primary"} btn-lg" data-action="retry-quiz">${icon("refresh")} Retry quiz</button>
        ${passed ? "" : `<a class="btn btn-ghost btn-lg" href="#/">Review modules</a>`}
      </div>
    </div>
    <div class="quiz-review">
      <h3>${icon("search")} Answer review</h3>
      <div class="review-list">${review}</div>
    </div>`;
}

function quizHtml() {
  if (quizResult) return quizResultHtml(quizResult);
  if (state.quizSession) return quizQuestionHtml();
  return quizIntroHtml();
}

function paintQuiz() {
  const holder = document.getElementById("quiz-root");
  if (!holder) return;
  holder.innerHTML = quizHtml();
}

function todayISO() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

function formatDate(iso) {
  const [y, m, d] = String(iso || todayISO()).split("-").map(Number);
  const dt = new Date(y || 2026, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function startQuiz() {
  quizResult = null;
  state.quizSession = { index: 0, answers: QUIZ.map(() => null) };
  save();
  paintQuiz();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function finishQuiz() {
  const session = state.quizSession;
  if (!session) return;
  const result = gradeQuiz(QUIZ, session.answers);
  quizResult = result;
  state.quiz.attempts += 1;
  if (result.percent > state.quiz.bestPercent) state.quiz.bestPercent = result.percent;
  if (result.passed) {
    state.quiz.passed = true;
    if (!state.quiz.passedOn) state.quiz.passedOn = todayISO();
  }
  state.quizSession = null;
  save();
  if (result.passed) markComplete("quiz", `You passed with ${result.percent}% — certificate unlocked!`);
  paintQuiz();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function handleQuizClick(event) {
  const start = event.target.closest('[data-action="start-quiz"]');
  if (start) {
    startQuiz();
    return;
  }
  const option = event.target.closest("[data-option]");
  if (option && state.quizSession) {
    state.quizSession.answers[state.quizSession.index] = Number(option.dataset.option);
    save();
    paintQuiz();
    return;
  }
  const prev = event.target.closest('[data-action="prev-q"]');
  if (prev && state.quizSession && state.quizSession.index > 0) {
    state.quizSession.index -= 1;
    save();
    paintQuiz();
    return;
  }
  const next = event.target.closest('[data-action="next-q"]');
  if (next && state.quizSession) {
    const session = state.quizSession;
    if (session.answers[session.index] == null) return;
    if (session.index < QUIZ.length - 1) {
      session.index += 1;
      save();
      paintQuiz();
    } else {
      finishQuiz();
    }
    return;
  }
  if (event.target.closest('[data-action="retry-quiz"]')) startQuiz();
}

function renderQuizView() {
  document.title = `Final quiz · ${COURSE.name}`;
  highlightNav("quiz");
  app.innerHTML = `<div class="page"><div class="quiz-wrap" id="quiz-root"></div></div>`;
  const root = document.getElementById("quiz-root");
  if (root) root.addEventListener("click", handleQuizClick);
  paintQuiz();
}

/* -------------------------------------------------------------------------- */
/* Certificate                                                                */
/* -------------------------------------------------------------------------- */

function renderCertificateView() {
  document.title = `Certificate · ${COURSE.name}`;
  highlightNav("quiz");

  if (!state.quiz.passed) {
    app.innerHTML = `<div class="page">
      <a class="backlink" href="#/quiz">${icon("arrowLeft")} Final quiz</a>
      <div class="card cert-locked">
        <div class="lock-icon">${icon("lock")}</div>
        <div class="eyebrow">Certificate locked</div>
        <h2>Pass the final quiz to unlock your certificate</h2>
        <p>Score ${PASS_PERCENT}% or higher on the ${QUIZ.length}-question final quiz and your personalised certificate will appear here, ready to print or save as PDF.${state.quiz.attempts ? ` Your best score so far is <strong>${state.quiz.bestPercent}%</strong>.` : ""}</p>
        <a class="btn btn-primary btn-lg" href="#/quiz">${icon("award")} Go to the final quiz</a>
      </div>
    </div>`;
    return;
  }

  const score = state.quiz.bestPercent;
  const dateISO = state.quiz.passedOn || todayISO();
  const displayName = (state.name || "").trim() || "Your Name";

  app.innerHTML = `<div class="page">
    <a class="backlink no-print" href="#/quiz">${icon("arrowLeft")} Final quiz</a>
    <div class="cert-toolbar no-print">
      <div>
        <div class="eyebrow">Award</div>
        <h1 style="font-size:30px;margin:4px 0 2px">Certificate of completion</h1>
        <p class="muted" style="font-size:14px">Passed with ${score}%. Enter the name you want printed, then print or save as PDF.</p>
      </div>
      <div class="cert-controls">
        <label class="cert-name-field">Name on certificate
          <input id="cert-name" type="text" maxlength="48" value="${esc(state.name || "")}" placeholder="e.g. Ayesha Khan" autocomplete="name">
        </label>
        <button type="button" class="btn btn-primary" id="cert-apply">${icon("check")} Save name</button>
        <button type="button" class="btn btn-secondary" id="cert-print">${icon("print")} Print / Save as PDF</button>
      </div>
    </div>

    <article class="certificate" id="certificate">
      <div class="cert-frame">
        <div class="cert-org">${icon("shield")} CodeAlpha · Cyber Security Internship</div>
        <div class="cert-title">Certificate of Completion</div>
        <div class="cert-sub">This certifies that</div>
        <div class="cert-name" id="cert-display-name">${esc(displayName)}</div>
        <p class="cert-text">has successfully completed the <strong>Phishing Awareness Training</strong> module (Task 2) and passed the final assessment with a score of <strong>${score}%</strong>.</p>
        <div class="cert-meta">
          <div><span>Date</span><strong>${esc(formatDate(dateISO))}</strong></div>
          <div class="cert-seal" aria-hidden="true">${icon("shield")}</div>
          <div><span>Certificate ID</span><strong class="mono" id="cert-id">${esc(certificateId(displayName, score, dateISO))}</strong></div>
        </div>
        <div class="cert-foot">CodeAlpha Cyber Security Internship — M1 · ${esc(COURSE.name)} interactive training · v${esc(COURSE.version)}</div>
      </div>
    </article>
    <p class="cert-hint no-print">Tip: in the print dialog choose “Save as PDF” to keep a copy. Certificate IDs are for this training demo and are not a formal accreditation.</p>
  </div>`;

  const input = document.getElementById("cert-name");
  const nameDisplay = document.getElementById("cert-display-name");
  const idDisplay = document.getElementById("cert-id");
  const syncCert = () => {
    const raw = (input.value || "").slice(0, 48);
    state.name = raw;
    save();
    const shown = raw.trim() || "Your Name";
    nameDisplay.textContent = shown;
    idDisplay.textContent = certificateId(shown, score, dateISO);
  };
  input.addEventListener("input", syncCert);
  document.getElementById("cert-apply").addEventListener("click", () => {
    syncCert();
    showToast(state.name.trim() ? "Name updated on certificate" : "Showing placeholder name");
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      syncCert();
      showToast(state.name.trim() ? "Name updated on certificate" : "Showing placeholder name");
    }
  });
  document.getElementById("cert-print").addEventListener("click", () => window.print());
}

/* -------------------------------------------------------------------------- */
/* Module registry + router + boot                                            */
/* -------------------------------------------------------------------------- */

const MODULE_VIEWS = {
  1: { body: bodyPhishing101 },
  2: {
    body: bodySpotEmail,
    bind: () => {
      paintEmailSection();
    }
  },
  3: { body: bodyFakeWebsite, bind: bindUrlLab },
  4: { body: bodySocialEngineering, bind: bindSocialEngineering },
  5: { body: bodyRealCases },
  6: { body: bodyStaySafe, bind: bindStaySafe }
};

function parseRoute() {
  const raw = (location.hash || "").replace(/^#\/?/, "");
  const [section, param] = raw.split("/");
  if (!section) return { name: "home" };
  if (section === "module") return { name: "module", id: Number(param) };
  if (section === "quiz") return { name: "quiz" };
  if (section === "certificate") return { name: "certificate" };
  return { name: "notfound" };
}

function route() {
  const r = parseRoute();
  if (r.name !== "quiz") quizResult = null;

  if (r.name === "home") renderHome();
  else if (r.name === "module") renderModulePage(r.id);
  else if (r.name === "quiz") renderQuizView();
  else if (r.name === "certificate") renderCertificateView();
  else renderNotFound();

  updateChrome();
  window.scrollTo({ top: 0, behavior: "auto" });
}

function boot() {
  buildNav();
  updateChrome();
  window.addEventListener("hashchange", route);
  if (!location.hash) history.replaceState(null, "", "#/");
  route();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
