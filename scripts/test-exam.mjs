import { createRequire } from "node:module";
import { examPaper } from "../data/exam.js";
import { knowledge } from "../data/knowledge.js";
import { flattenQuestions, buildExam, examStats } from "./exam.mjs";

const require = createRequire(import.meta.url);
const JSCPP = require("JSCPP");
const normalize = (value) => String(value ?? "").replace(/\r\n/g, "\n").split("\n").map((line) => line.replace(/[ \t]+$/g, "")).join("\n").trim().replace(/\n{3,}/g, "\n\n");
const questions = flattenQuestions(examPaper);
let failed = 0;
const check = (condition, message) => {
  if (!condition) {
    console.error("FAIL " + message);
    failed++;
  }
};

check(examPaper.totalPoints === 100, "paper totalPoints should be 100");
check(questions.length === 25, "paper should contain 25 questions");
check(new Set(questions.map((question) => question.id)).size === questions.length, "question ids must be unique");
const computedPoints = questions.reduce((sum, question) => sum + question.points, 0);
check(computedPoints === 100, `question points sum to ${computedPoints}, expected 100`);
check(examPaper.sections.reduce((sum, section) => sum + section.points, 0) === 100, "section points should sum to 100");
for (const section of examPaper.sections) {
  check(section.questions.reduce((sum, question) => sum + question.points, 0) === section.points, `section ${section.id} point mismatch`);
}

const typeCounts = {};
for (const question of questions) {
  typeCounts[question.type] = (typeCounts[question.type] || 0) + 1;
  check(typeof question.title === "string" && question.title.length > 2, `${question.id}: title missing`);
  check(typeof question.explanation === "string" && question.explanation.length > 20, `${question.id}: explanation missing`);
  check(typeof question.answerText === "string" && question.answerText.length > 0, `${question.id}: answerText missing`);
  check(Array.isArray(question.kps) && question.kps.length > 0, `${question.id}: kps missing`);
  if (question.type === "fill") {
    check(Array.isArray(question.blanks) && question.blanks.length > 0, `${question.id}: fill blanks missing`);
    for (const blank of question.blanks || []) {
      check(Array.isArray(blank.answers) && blank.answers.length > 0, `${question.id}: blank ${blank.label} lacks answers`);
    }
  } else if (question.type === "single") {
    check(question.options.length >= 3 && question.answer.length === 1, `${question.id}: bad single answer`);
    check(question.answer[0] >= 0 && question.answer[0] < question.options.length, `${question.id}: single answer out of range`);
  } else if (question.type === "multi") {
    check(question.options.length >= 4 && question.answer.length >= 2, `${question.id}: bad multi answer`);
    check(question.answer.every((index) => index >= 0 && index < question.options.length), `${question.id}: multi answer out of range`);
  } else if (question.type === "code") {
    check(question.reference && question.starter, `${question.id}: code missing starter/reference`);
    check(Array.isArray(question.tests) && question.tests.length >= 2, `${question.id}: too few tests`);
    for (const sample of question.samples || []) {
      check(question.tests.some((test) => normalize(test.input) === normalize(sample.input) && normalize(test.expected) === normalize(sample.expected)), `${question.id}: sample is not among graded tests`);
    }
  } else {
    check(false, `${question.id}: unknown type ${question.type}`);
  }
}

console.log("题型统计：" + JSON.stringify(typeCounts));
console.log("分值统计：" + JSON.stringify(examStats()));

const allKps = new Set(knowledge.map((item) => item.id));
const covered = new Set(questions.flatMap((question) => question.kps || []));
const unknown = [...covered].filter((id) => !allKps.has(id));
const missing = [...allKps].filter((id) => !covered.has(id));
check(unknown.length === 0, "unknown knowledge ids: " + unknown.join(", "));
check(missing.length === 0, "knowledge points missing from exam: " + missing.join(", "));
console.log(`知识点覆盖：${allKps.size - missing.length}/${allKps.size}` + (missing.length ? "；遗漏 " + missing.join(", ") : ""));

if (!failed) buildExam();

for (const question of questions.filter((item) => item.type === "code")) {
  let passed = 0;
  for (const [index, test] of question.tests.entries()) {
    let output = "";
    try {
      JSCPP.run(question.reference, test.input, { stdio: { write: (chunk) => { output += chunk; } }, maxTimeout: 4000 });
      if (normalize(output) === normalize(test.expected)) passed++;
      else console.error(`  WA ${question.id} test ${index + 1}: expected=${JSON.stringify(test.expected)} got=${JSON.stringify(output)}`);
    } catch (error) {
      console.error(`  ERR ${question.id} test ${index + 1}: ${error.message}`);
    }
  }
  check(passed === question.tests.length, `${question.id}: reference passed ${passed}/${question.tests.length}`);
  console.log(`${passed === question.tests.length ? "PASS" : "FAIL"} ${question.id} ${question.title} — 参考解 ${passed}/${question.tests.length}`);
}

if (failed) {
  console.error(`\n在线考核自检失败：${failed} 项`);
  process.exit(1);
}
console.log("\n在线考核题库自检全部通过。");
