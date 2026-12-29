/*
 * Pure logic for the Phishing Awareness Training app.
 *
 * Kept free of DOM/browser APIs so it can be unit-tested with Node's built-in
 * test runner (`npm test` / `node --test`).
 */

export const PASS_PERCENT = 80;

export const SHORTENER_DOMAINS = [
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "is.gd",
  "ow.ly",
  "cutt.ly"
];

/** Return a list of human-readable problems with a quiz bank (empty = valid). */
export function validateQuizBank(questions) {
  const problems = [];
  if (!Array.isArray(questions) || questions.length === 0) {
    return ["Quiz bank must be a non-empty array"];
  }
  const seen = new Set();
  questions.forEach((q, index) => {
    const where = `question ${index + 1}`;
    if (!q || typeof q !== "object") {
      problems.push(`${where}: not an object`);
      return;
    }
    if (!q.id || seen.has(q.id)) problems.push(`${where}: missing or duplicate id`);
    seen.add(q.id);
    if (typeof q.question !== "string" || q.question.trim().length < 8) {
      problems.push(`${where}: question text is missing`);
    }
    if (!Array.isArray(q.options) || q.options.length < 2) {
      problems.push(`${where}: needs at least two options`);
    } else {
      q.options.forEach((opt, oi) => {
        if (typeof opt !== "string" || !opt.trim()) {
          problems.push(`${where}: option ${oi + 1} is empty`);
        }
      });
      if (new Set(q.options).size !== q.options.length) {
        problems.push(`${where}: duplicate options`);
      }
    }
    if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex >= (q.options?.length || 0)) {
      problems.push(`${where}: correctIndex out of range`);
    }
    if (typeof q.explanation !== "string" || q.explanation.trim().length < 10) {
      problems.push(`${where}: explanation is missing`);
    }
    if (!Number.isInteger(q.module) || q.module < 1) {
      problems.push(`${where}: module must be a positive integer`);
    }
  });
  return problems;
}

/** Return a list of problems with the URL challenge bank (empty = valid). */
export function validateUrlBank(items) {
  const problems = [];
  const verdicts = new Set(["legit", "suspicious", "phishing"]);
  if (!Array.isArray(items) || items.length === 0) return ["URL bank must be a non-empty array"];
  items.forEach((item, index) => {
    const where = `url ${index + 1}`;
    if (!item || typeof item.url !== "string") {
      problems.push(`${where}: missing url`);
      return;
    }
    let parsed;
    try {
      parsed = splitUrl(item.url);
    } catch {
      problems.push(`${where}: invalid URL ${item.url}`);
      return;
    }
    if (!verdicts.has(item.verdict)) problems.push(`${where}: invalid verdict "${item.verdict}"`);
    if (item.domain !== parsed.domain) {
      problems.push(`${where}: domain should be "${parsed.domain}" but is "${item.domain}"`);
    }
    if (typeof item.explanation !== "string" || item.explanation.length < 10) {
      problems.push(`${where}: explanation is missing`);
    }
    if (!Array.isArray(item.clues) || item.clues.length === 0) {
      problems.push(`${where}: clues are missing`);
    }
  });
  return problems;
}

/** Split a URL into the parts trainees need to read (no external libraries). */
export function splitUrl(raw) {
  const u = new URL(raw);
  const host = u.hostname.toLowerCase();
  const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
  const labels = host.split(".");
  let domain = host;
  if (!isIp && labels.length >= 2) {
    domain = labels.slice(-2).join(".");
  }
  return {
    scheme: u.protocol.replace(":", ""),
    host,
    port: u.port || "",
    path: (u.pathname || "/") + (u.search || "") + (u.hash || ""),
    domain,
    isHttps: u.protocol === "https:",
    isIp,
    isShortener: SHORTENER_DOMAINS.includes(domain)
  };
}

export function isPassing(percent) {
  return Number(percent) >= PASS_PERCENT;
}

/**
 * Grade a completed quiz.
 *
 * @param {Array} questions the QUIZ bank
 * @param {Array<number|null>} answers selected option index per question
 */
export function gradeQuiz(questions, answers) {
  const list = Array.isArray(questions) ? questions : [];
  const total = list.length;
  const details = list.map((q, index) => {
    const selectedRaw = Array.isArray(answers) ? answers[index] : null;
    const answered =
      Number.isInteger(selectedRaw) && selectedRaw >= 0 && selectedRaw < (q.options?.length || 0);
    const selected = answered ? selectedRaw : null;
    const correct = answered && selected === q.correctIndex;
    return {
      id: q.id,
      index,
      selected,
      correctIndex: q.correctIndex,
      correct,
      answered
    };
  });
  const correctCount = details.filter((d) => d.correct).length;
  const percent = total ? Math.round((correctCount / total) * 100) : 0;
  return {
    total,
    correctCount,
    incorrectCount: total - correctCount,
    unanswered: details.filter((d) => !d.answered).length,
    percent,
    passed: isPassing(percent),
    details
  };
}

/**
 * Deterministic, non-cryptographic certificate ID (for a demo certificate).
 * Same name + score + date → same ID.
 */
export function certificateId(name, score, date) {
  const input = `${String(name || "Learner").trim().toLowerCase()}|${Number(score) || 0}|${String(date || "")}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return `CA-PAT-${hash.toString(16).toUpperCase().padStart(8, "0")}`;
}

export function scoreMessage(result) {
  if (!result) return "";
  if (result.passed) {
    return result.percent >= 100
      ? "Perfect score — you are phishing-aware!"
      : "Great work — you passed the final quiz.";
  }
  const needed = Math.max(0, Math.ceil((PASS_PERCENT / 100) * result.total) - result.correctCount);
  return `You need ${needed} more correct answer${needed === 1 ? "" : "s"} to reach ${PASS_PERCENT}%. Review the feedback and try again.`;
}
