/*
 * End-to-end interaction test + screenshot capture for PhishGuard.
 * Drives an installed Chrome/Edge (headless) over the DevTools Protocol using
 * Node's built-in WebSocket — no npm dependencies required.
 *
 * Usage:
 *   1. Start the static server in the project root:
 *        python -m http.server 4173 --bind 127.0.0.1
 *   2. In another terminal:
 *        npm run e2e
 *      (optionally set CHROME_PATH to your Chrome/Edge executable)
 *
 * The script walks the whole course like a learner (emails, URL lab, scenario,
 * checklist, a failing quiz attempt, a passing attempt and the certificate),
 * checks 70+ assertions, fails on any console/runtime error and writes the
 * screenshots in ../screenshots.
 */

import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CHROME =
  process.env.CHROME_PATH ||
  (process.platform === "win32"
    ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
    : process.platform === "darwin"
      ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
      : "google-chrome");
const BASE = process.env.APP_URL || "http://127.0.0.1:4173/";
const OUT = path.resolve(HERE, "..", "screenshots");
const PORT = 9400 + Math.floor(Math.random() * 500);
const userDir = path.join(os.tmpdir(), "phish-cdp-" + Date.now());

fs.mkdirSync(OUT, { recursive: true });

const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${userDir}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-gpu",
    "--hide-scrollbars",
    "--window-size=1440,1000",
    "about:blank"
  ],
  { stdio: "ignore" }
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getTarget() {
  for (let i = 0; i < 80; i += 1) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find((t) => t.type === "page");
      if (page) return page;
    } catch {
      /* not up yet */
    }
    await sleep(200);
  }
  throw new Error("Chrome DevTools endpoint did not come up");
}

const target = await getTarget();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.addEventListener("open", resolve);
  ws.addEventListener("error", reject);
});

let nextId = 0;
const pending = new Map();
const problems = [];

ws.addEventListener("message", (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id) {
    const handler = pending.get(msg.id);
    if (handler) {
      pending.delete(msg.id);
      handler(msg);
    }
    return;
  }
  if (msg.method === "Runtime.exceptionThrown") {
    const d = msg.params.exceptionDetails;
    problems.push(`exception: ${d.exception?.description || d.text}`);
  }
  if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
    problems.push(`console.error: ${msg.params.args.map((a) => a.value ?? a.description).join(" ")}`);
  }
  if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error") {
    problems.push(`log: ${msg.params.entry.text} ${msg.params.entry.url || ""}`);
  }
});

function send(method, params = {}, timeoutMs = 20000) {
  return new Promise((resolve, reject) => {
    const id = ++nextId;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`timed out after ${timeoutMs}ms waiting for ${method}`));
    }, timeoutMs);
    pending.set(id, (msg) => {
      clearTimeout(timer);
      if (msg.error) reject(new Error(`${method}: ${msg.error.message}`));
      else resolve(msg.result);
    });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function ev(expression) {
  const res = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (res.exceptionDetails) {
    throw new Error(`evaluate failed: ${res.exceptionDetails.exception?.description || res.exceptionDetails.text}\n${expression.slice(0, 300)}`);
  }
  return res.result.value;
}

async function goto(hash) {
  await ev(`location.hash = ${JSON.stringify(hash)}`);
  await sleep(260);
}

async function shot(name, { full = true } = {}) {
  let params = { format: "png" };
  if (full) {
    const metrics = await send("Page.getLayoutMetrics");
    const size = metrics.cssContentSize;
    params = {
      format: "png",
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: Math.ceil(size.width), height: Math.ceil(size.height), scale: 1 }
    };
  }
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const res = await send("Page.captureScreenshot", params, 15000);
      fs.writeFileSync(path.join(OUT, name), Buffer.from(res.data, "base64"));
      console.log(`  [shot] ${name}`);
      return;
    } catch (error) {
      lastError = error;
      console.log(`  [shot] retry ${attempt} for ${name}: ${error.message}`);
      await sleep(600);
    }
  }
  throw lastError;
}

let passed = 0;
function assert(condition, message) {
  if (!condition) throw new Error(`ASSERTION FAILED: ${message}`);
  passed += 1;
  console.log(`  ok - ${message}`);
}

async function readStore() {
  return ev(`JSON.parse(localStorage.getItem("phishguard.v1") || "{}")`);
}

try {
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Log.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: BASE });
  await sleep(1000);

  /* ---------------------------------------------------------------- home -- */
  console.log("Home");
  assert((await ev(`document.querySelectorAll(".module-card").length`)) === 6, "home lists 6 module cards");
  assert((await ev(`document.querySelectorAll("#topnav a").length`)) === 8, "top nav has 8 links");
  assert((await ev(`document.getElementById("progress-label").textContent`)) === "0 / 7 done", "progress starts at 0 / 7");
  assert((await ev(`document.title`)).includes("PhishGuard"), "title set");
  await shot("01-home.png");

  /* ------------------------------------------------------------ module 1 -- */
  console.log("Module 1 — Phishing 101");
  await goto("#/module/1");
  assert((await ev(`document.querySelector("h1").textContent`)) === "Phishing 101", "module 1 heading");
  assert((await ev(`document.querySelectorAll(".type-card").length`)) === 10, "10 phishing types listed");
  assert((await ev(`document.querySelectorAll(".chain-step").length`)) === 4, "4 attack-chain steps");
  assert((await ev(`document.querySelectorAll(".myth-card").length`)) === 3, "3 myth cards");
  await shot("02-module1-phishing-101.png");
  await ev(`document.getElementById("complete-btn").click()`);
  assert((await ev(`document.getElementById("progress-label").textContent`)) === "1 / 7 done", "manual completion updates progress");
  assert((await readStore()).completed.m1 === true, "m1 stored as completed");
  await sleep(2600); // let the toast fade before the next screenshots

  /* ------------------------------------------------------------ module 2 -- */
  console.log("Module 2 — Spot the phishing email");
  await goto("#/module/2");
  assert((await ev(`document.querySelectorAll(".tab").length`)) === 3, "three email samples");
  assert((await ev(`document.querySelectorAll(".email-window .hotspot").length`)) >= 7, "email hotspots rendered");
  await shot("03-module2-email-inspector.png");

  await ev(`(() => { for (const f of ["sender", "subject", "cta"]) document.querySelector('.hotspot[data-flag="' + f + '"]').click(); })()`);
  assert((await ev(`document.querySelectorAll(".finding").length`)) === 3, "three findings shown after three clicks");
  assert((await ev(`document.querySelectorAll(".flag-badge").length`)) >= 3, "found flags get numbered badges");
  await shot("04-module2-email-found.png");

  await ev(`(() => {
    const flags = [...new Set([...document.querySelectorAll('#email-section .hotspot')].map((b) => b.dataset.flag))];
    for (const f of flags) document.querySelector('#email-section .hotspot[data-flag="' + f + '"]').click();
  })()`);
  assert(await ev(`Boolean(document.querySelector(".all-found"))`), "sample 1 shows all-flags-found state");
  assert((await ev(`document.querySelector(".findings h3").textContent`)) === "6 of 6 red flags found", "sample 1 counter 6/6");

  await ev(`document.querySelector('.tab[data-tab="bank"]').click()`);
  await ev(`(() => { for (const f of ["sender", "cta"]) document.querySelector('.hotspot[data-flag="' + f + '"]').click(); })()`);
  assert((await ev(`document.querySelector(".findings h3").textContent`)) === "2 of 6 red flags found", "bank sample partial progress 2/6");
  await shot("05-module2-bank-sample.png");
  await ev(`document.querySelector('[data-action="reveal-all"]').click()`);
  assert((await ev(`document.querySelector(".findings h3").textContent`)) === "6 of 6 red flags found", "reveal-all completes bank sample");

  await ev(`document.querySelector('.tab[data-tab="ceo"]').click()`);
  assert((await ev(`document.querySelectorAll(".email-window .hotspot").length`)) === 6, "CEO sample renders 6 hotspots (no CTA/attachment)");
  await ev(`document.querySelector('[data-action="reveal-all"]').click()`);
  assert((await ev(`document.querySelector(".findings h3").textContent`)) === "5 of 5 red flags found", "CEO sample 5/5 flags");
  assert((await readStore()).completed.m2 === true, "module 2 auto-completed after all samples");
  assert((await ev(`document.getElementById("progress-label").textContent`)) === "2 / 7 done", "progress 2 / 7");

  /* ------------------------------------------------------------ module 3 -- */
  console.log("Module 3 — Fake websites & URL lab");
  await goto("#/module/3");
  await sleep(2600); // let the previous module toast fade before screenshots
  assert((await ev(`document.querySelectorAll(".url-part").length`)) === 5, "URL anatomy shows 5 parts");
  const verdicts = ["legit", "phishing", "phishing", "legit", "phishing", "phishing", "legit", "suspicious", "suspicious"];
  for (let i = 0; i < verdicts.length; i += 1) {
    const pick = i === 1 ? "legit" : verdicts[i]; // one deliberate wrong answer
    await ev(`document.querySelector('[data-verdict="${pick}"]').click()`);
    if (i === 1) {
      assert(await ev(`Boolean(document.querySelector(".result-banner.wrong"))`), "wrong verdict shows incorrect banner");
      assert(await ev(`Boolean(document.querySelector('.verdict-phishing.is-correct'))`), "correct verdict is highlighted after wrong pick");
      await shot("06-module3-url-lab.png");
    }
    if (i < verdicts.length - 1) {
      await ev(`document.querySelector('[data-action="next-url"]').click()`);
    } else {
      await ev(`document.querySelector('[data-action="finish-urls"]').click()`);
    }
  }
  assert((await ev(`document.querySelector(".url-summary .big").textContent`)) === "8 / 9", "URL lab score 8 / 9");
  assert((await readStore()).completed.m3 === true, "module 3 auto-completed");
  await shot("07-module3-url-summary.png");
  await ev(`document.querySelector('[data-action="review-urls"]').click()`);
  assert(await ev(`Boolean(document.querySelector(".result-banner.correct"))`), "review mode shows recorded result");
  await ev(`document.querySelector('[data-action="finish-urls"]').click()`);
  assert(await ev(`Boolean(document.querySelector(".url-summary"))`), "can return to summary");

  /* ------------------------------------------------------------ module 4 -- */
  console.log("Module 4 — Social engineering");
  await goto("#/module/4");
  assert((await ev(`document.querySelectorAll(".tactic-card").length`)) === 8, "8 tactics listed");
  await shot("08-module4-social-engineering.png");
  await ev(`document.querySelector('[data-scenario="0"]').click()`);
  assert(await ev(`Boolean(document.querySelector(".scenario-feedback.no"))`), "wrong scenario option gives feedback");
  assert(await ev(`document.querySelector('[data-scenario="0"]').disabled`), "wrong option is disabled after picking");
  await ev(`document.querySelector('[data-scenario="1"]').click()`);
  assert(await ev(`Boolean(document.querySelector(".scenario-feedback.ok"))`), "correct scenario option gives positive feedback");
  assert((await readStore()).completed.m4 === true, "module 4 auto-completed after scenario");
  await shot("09-module4-scenario-solved.png");

  /* ------------------------------------------------------------ module 5 -- */
  console.log("Module 5 — Real-world cases");
  await goto("#/module/5");
  assert((await ev(`document.querySelectorAll(".case-card").length`)) === 6, "6 real-world cases");
  assert((await ev(`document.querySelectorAll(".case-prevention li").length`)) >= 12, "prevention tips rendered");
  await shot("10-module5-real-cases.png");
  await ev(`document.getElementById("complete-btn").click()`);
  assert((await readStore()).completed.m5 === true, "module 5 completed");

  /* ------------------------------------------------------------ module 6 -- */
  console.log("Module 6 — Stay safe");
  await goto("#/module/6");
  await ev(`(() => { for (const i of [0, 1, 2]) document.querySelector('[data-check="' + i + '"]').click(); })()`);
  assert((await ev(`document.getElementById("check-count").textContent`)) === "3 of 10 habits checked", "checklist counter updates");
  assert((await readStore()).checklist.length === 3, "checklist persisted");
  await ev(`document.getElementById("complete-btn").click()`);
  assert((await readStore()).completed.m6 === true, "module 6 completed");
  assert((await ev(`document.getElementById("progress-label").textContent`)) === "6 / 7 done", "progress 6 / 7 before quiz");
  await shot("11-module6-stay-safe.png");

  /* -------------------------------------------------------------- quiz ---- */
  const answers = [2, 1, 2, 0, 1, 2, 2, 1, 2, 1, 1, 1, 2, 1, 2];
  async function playQuiz(correctCount, { snapQuestion = false } = {}) {
    await ev(`document.querySelector('[data-action="start-quiz"]').click()`);
    for (let i = 0; i < answers.length; i += 1) {
      const pick = i < correctCount ? answers[i] : (answers[i] + 1) % 4;
      await ev(`document.querySelector('[data-option="${pick}"]').click()`);
      if (snapQuestion && i === 2) {
        assert((await ev(`document.querySelector(".quiz-topbar .pill").textContent`)) === "Question 3 of 15", "quiz shows question 3 of 15");
        assert(await ev(`document.querySelector('[data-action="next-q"]').disabled === false`), "Next enabled after selecting an option");
        await shot("12-quiz-question.png", { full: false });
      }
      await ev(`document.querySelector('[data-action="next-q"]').click()`);
    }
  }

  console.log("Final quiz — failing attempt");
  await goto("#/quiz");
  assert(await ev(`Boolean(document.querySelector(".quiz-intro"))`), "quiz intro shown");
  await playQuiz(3);
  assert(await ev(`Boolean(document.querySelector(".quiz-result.is-failed"))`), "failing attempt shows failed result");
  assert((await ev(`document.querySelector(".score-ring span").textContent`)) === "20%", "failing score is 20%");
  assert((await ev(`document.querySelectorAll(".review-item.is-wrong").length`)) === 12, "12 wrong answers in review");
  assert((await ev(`document.querySelectorAll(".review-item").length`)) === 15, "15 review items");
  let store = await readStore();
  assert(store.quiz.passed === false && store.quiz.bestPercent === 20 && store.quiz.attempts === 1, "failed attempt stored");
  assert(store.completed.quiz !== true, "quiz not marked complete on failure");
  await ev(`window.scrollTo(0, 0)`);
  await shot("13-quiz-result-failed.png", { full: false });

  console.log("Certificate locked");
  await goto("#/certificate");
  assert(await ev(`Boolean(document.querySelector(".cert-locked"))`), "certificate locked before passing");
  assert((await ev(`document.querySelector(".cert-locked p").textContent`)).includes("20%"), "locked certificate shows best score");
  await shot("14-certificate-locked.png", { full: false });

  console.log("Final quiz — passing attempt");
  await goto("#/quiz");
  assert(await ev(`Boolean(document.querySelector(".quiz-intro"))`), "quiz intro shown again");
  assert((await ev(`document.querySelector(".best-score").textContent`)).includes("20%"), "intro shows previous best score");
  await playQuiz(12, { snapQuestion: true });
  assert(await ev(`Boolean(document.querySelector(".quiz-result.is-passed"))`), "passing attempt shows passed result");
  assert((await ev(`document.querySelector(".score-ring span").textContent`)) === "80%", "passing score is 80%");
  assert((await ev(`document.querySelectorAll(".review-item.is-wrong").length`)) === 3, "3 wrong answers in review");
  assert((await ev(`document.querySelector(".review-explain").textContent`)).length > 30, "review includes explanations");
  store = await readStore();
  assert(store.quiz.passed === true && store.quiz.bestPercent === 80 && store.quiz.attempts === 2, "pass stored (best 80%)");
  assert(store.completed.quiz === true && store.quizSession === null, "quiz session cleared and marked complete");
  assert((await ev(`document.getElementById("progress-label").textContent`)) === "7 / 7 done", "progress 7 / 7 after passing");
  await ev(`window.scrollTo(0, 0)`);
  await shot("15-quiz-result-passed.png", { full: false });

  console.log("Certificate");
  await goto("#/certificate");
  assert(await ev(`Boolean(document.querySelector(".certificate"))`), "certificate rendered after passing");
  await ev(`(() => { const el = document.getElementById("cert-name"); el.value = "Ayesha Khan"; el.dispatchEvent(new Event("input", { bubbles: true })); })()`);
  assert((await ev(`document.getElementById("cert-display-name").textContent`)) === "Ayesha Khan", "name updates on certificate");
  const certId = await ev(`document.getElementById("cert-id").textContent`);
  assert(/^CA-PAT-[0-9A-F]{8}$/.test(certId), `certificate ID formatted (${certId})`);
  assert((await readStore()).name === "Ayesha Khan", "name persisted");
  await shot("16-certificate.png");

  await send("Emulation.setEmulatedMedia", { media: "print" });
  assert((await ev(`getComputedStyle(document.querySelector(".topbar")).display`)) === "none", "print mode hides the top bar");
  assert((await ev(`getComputedStyle(document.querySelector(".footer")).display`)) === "none", "print mode hides the footer");
  assert((await ev(`getComputedStyle(document.querySelector(".cert-toolbar")).display`)) === "none", "print mode hides the certificate toolbar");
  await shot("17-certificate-print.png", { full: false });
  await send("Emulation.setEmulatedMedia", { media: "screen" });

  /* --------------------------------------------------------- reload state - */
  console.log("Persistence + mobile");
  await goto("#/");
  await ev(`location.reload()`);
  await sleep(900);
  assert((await ev(`document.getElementById("progress-label").textContent`)) === "7 / 7 done", "progress persists after reload");
  assert((await ev(`document.querySelectorAll(".module-card.is-done").length`)) === 6, "all module cards marked done after reload");
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await sleep(300);
  assert(await ev(`document.documentElement.scrollWidth <= window.innerWidth + 1`), "no horizontal overflow on mobile home");
  await shot("18-mobile-home.png");
  await ev(`location.hash = "#/module/2"`);
  await sleep(350);
  assert(await ev(`document.documentElement.scrollWidth <= window.innerWidth + 1`), "no horizontal overflow on mobile module 2");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });

  assert(problems.length === 0, `no console/runtime/network errors (${problems.length})`);
  console.log(`\nALL ${passed} ASSERTIONS PASSED`);
  console.log("Screenshots in:", OUT);
  console.log("Files:", fs.readdirSync(OUT).filter((f) => f.endsWith(".png")).sort().join(", "));
} catch (error) {
  console.error("\nE2E FAILED:", error.message);
  if (problems.length) console.error("Browser problems:", problems);
  process.exitCode = 1;
} finally {
  try {
    ws.close();
  } catch {}
  if (process.platform === "win32") {
    spawn("taskkill", ["/PID", String(chrome.pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    chrome.kill("SIGKILL");
  }
  await sleep(900);
  try {
    fs.rmSync(userDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 });
  } catch {}
  process.exit(process.exitCode || 0);
}
