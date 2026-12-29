import test from "node:test";
import assert from "node:assert/strict";

import {
  PASS_PERCENT,
  certificateId,
  gradeQuiz,
  isPassing,
  scoreMessage,
  splitUrl,
  validateQuizBank,
  validateUrlBank
} from "../js/quiz.js";
import { CASES, EMAIL_SAMPLES, MODULES, QUIZ, TACTICS, URL_CHALLENGE } from "../js/data.js";

test("quiz bank has 15 valid questions covering every module", () => {
  assert.equal(QUIZ.length, 15);
  assert.deepEqual(validateQuizBank(QUIZ), []);
  const modules = new Set(QUIZ.map((q) => q.module));
  for (const mod of MODULES) assert.ok(modules.has(mod.id), `module ${mod.id} has at least one question`);
});

test("validateQuizBank reports broken questions", () => {
  const broken = [
    { id: "a", module: 1, question: "short", options: ["x"], correctIndex: 3, explanation: "" },
    { id: "a", module: 0, question: "A duplicate id question here", options: ["a", "a"], correctIndex: 0, explanation: "ok explanation text" }
  ];
  const problems = validateQuizBank(broken);
  assert.ok(problems.length >= 4);
  assert.ok(problems.some((p) => p.includes("duplicate id")));
  assert.ok(problems.some((p) => p.includes("correctIndex")));
  assert.ok(problems.some((p) => p.includes("module")));
});

test("URL challenge bank is valid and well balanced", () => {
  assert.deepEqual(validateUrlBank(URL_CHALLENGE), []);
  assert.ok(URL_CHALLENGE.length >= 8);
  const verdicts = URL_CHALLENGE.map((u) => u.verdict);
  for (const v of ["legit", "suspicious", "phishing"]) {
    assert.ok(verdicts.includes(v), `has a ${v} example`);
  }
});

test("splitUrl finds the registered domain behind subdomain tricks", () => {
  assert.deepEqual(
    splitUrl("https://www.paypal.com.account-update.xyz/login").domain,
    "account-update.xyz"
  );
  assert.equal(splitUrl("https://www.paypal.com/signin").domain, "paypal.com");
  assert.equal(splitUrl("https://accounts.google.com/signin/v2").domain, "google.com");
  assert.equal(splitUrl("https://rnicrosoft-login.com/").domain, "rnicrosoft-login.com");
  assert.equal(splitUrl("https://bit.ly/3xYzAbC").isShortener, true);
  assert.equal(splitUrl("https://www.paypal.com/signin").isShortener, false);

  const ip = splitUrl("http://192.168.1.10:8080/login");
  assert.equal(ip.domain, "192.168.1.10");
  assert.equal(ip.isIp, true);
  assert.equal(ip.isHttps, false);
  assert.equal(ip.port, "8080");
  assert.equal(ip.path, "/login");
});

test("splitUrl keeps paths and queries after the domain", () => {
  const parts = splitUrl("https://example.com:8443/a/b?x=1#top");
  assert.equal(parts.scheme, "https");
  assert.equal(parts.host, "example.com");
  assert.equal(parts.port, "8443");
  assert.equal(parts.path, "/a/b?x=1#top");
  assert.equal(parts.isHttps, true);
});

test("gradeQuiz scores correct, incorrect and unanswered answers", () => {
  const answers = QUIZ.map((q) => q.correctIndex);
  const perfect = gradeQuiz(QUIZ, answers);
  assert.equal(perfect.total, 15);
  assert.equal(perfect.correctCount, 15);
  assert.equal(perfect.percent, 100);
  assert.equal(perfect.passed, true);
  assert.equal(perfect.unanswered, 0);

  const partialAnswers = [...answers];
  partialAnswers[0] = (QUIZ[0].correctIndex + 1) % 4; // wrong
  partialAnswers[1] = null; // unanswered
  const partial = gradeQuiz(QUIZ, partialAnswers);
  assert.equal(partial.correctCount, 13);
  assert.equal(partial.incorrectCount, 2);
  assert.equal(partial.unanswered, 1);
  assert.equal(partial.percent, 87);
  assert.equal(partial.passed, true);
  assert.equal(partial.details[0].correct, false);
  assert.equal(partial.details[1].answered, false);
  assert.equal(partial.details[1].correct, false);
});

test("passing threshold is 80% (12 of 15)", () => {
  assert.equal(PASS_PERCENT, 80);
  assert.equal(isPassing(80), true);
  assert.equal(isPassing(79), false);
  assert.equal(isPassing(0), false);
  const eleven = [...QUIZ.map((q) => q.correctIndex)];
  eleven[0] = (QUIZ[0].correctIndex + 1) % 4;
  eleven[1] = (QUIZ[1].correctIndex + 1) % 4;
  eleven[2] = (QUIZ[2].correctIndex + 1) % 4;
  eleven[3] = (QUIZ[3].correctIndex + 1) % 4;
  const result = gradeQuiz(QUIZ, eleven);
  assert.equal(result.correctCount, 11);
  assert.equal(result.percent, 73);
  assert.equal(result.passed, false);
  assert.match(scoreMessage(result), /need 1 more correct answer/);
  assert.match(scoreMessage(perfectScore()), /Perfect score/);
});

function perfectScore() {
  return gradeQuiz(QUIZ, QUIZ.map((q) => q.correctIndex));
}

test("gradeQuiz handles an empty or missing answer array safely", () => {
  const empty = gradeQuiz([], []);
  assert.equal(empty.total, 0);
  assert.equal(empty.percent, 0);
  assert.equal(empty.passed, false);

  const unanswered = gradeQuiz(QUIZ, []);
  assert.equal(unanswered.unanswered, 15);
  assert.equal(unanswered.correctCount, 0);
  assert.equal(unanswered.passed, false);
});

test("certificateId is deterministic, normalised and formatted", () => {
  const a = certificateId("Ayesha Khan", 93, "2026-12-29");
  const b = certificateId("  ayesha khan ", 93, "2026-12-29");
  const c = certificateId("Ayesha Khan", 80, "2026-12-29");
  assert.match(a, /^CA-PAT-[0-9A-F]{8}$/);
  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.equal(certificateId("", 0, ""), certificateId("Learner", 0, ""));
});

test("content banks are populated (modules, email samples, tactics, cases)", () => {
  assert.equal(MODULES.length, 6);
  assert.deepEqual(MODULES.map((m) => m.id), [1, 2, 3, 4, 5, 6]);
  assert.equal(EMAIL_SAMPLES.length, 3);
  for (const email of EMAIL_SAMPLES) {
    assert.ok(email.flags.length >= 5, `${email.id} has red flags`);
    const ids = new Set(email.flags.map((f) => f.id));
    assert.ok(ids.has("sender"));
    assert.ok(ids.has("subject"));
    if (email.ctaUrl) assert.ok(ids.has("cta"));
    if (email.attachment) assert.ok(ids.has("attachment"));
    assert.ok(email.fromAddr.includes("@"));
  }
  assert.ok(TACTICS.length >= 8);
  assert.ok(CASES.length >= 6);
  for (const c of CASES) {
    assert.ok(c.prevention.length >= 2, `${c.org} has prevention tips`);
  }
});
