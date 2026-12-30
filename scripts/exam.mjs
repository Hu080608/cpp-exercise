import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { examPaper } from "../data/exam.js";
import { knowledge as knowledgeItems } from "../data/knowledge.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const OUT_DATA = path.join(ROOT, "docs", "data", "exam.js");

export function flattenQuestions(paper = examPaper) {
  return paper.sections.flatMap((section) => section.questions.map((question) => ({ ...question, section: section.id })));
}

export function examStats(paper = examPaper) {
  const questions = flattenQuestions(paper);
  const byType = {};
  for (const question of questions) byType[question.type] = (byType[question.type] || 0) + 1;
  return {
    sections: paper.sections.length,
    questions: questions.length,
    points: questions.reduce((sum, question) => sum + question.points, 0),
    byType,
    codePoints: questions.filter((question) => question.type === "code").reduce((sum, question) => sum + question.points, 0),
    coveredKnowledge: new Set(questions.flatMap((question) => question.kps || [])).size
  };
}

export function buildExam() {
  fs.mkdirSync(path.dirname(OUT_DATA), { recursive: true });
  const knowledge = Object.fromEntries(knowledgeItems.map((item) => [item.id, item.title]));
  const json = JSON.stringify({ ...examPaper, knowledge })
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
  fs.writeFileSync(
    OUT_DATA,
    "/* 自动生成：npm run build:exam。请修改 data/exam.js 后重新构建。 */\nwindow.EXAM_DATA = " + json + ";\n",
    "utf8"
  );
  return examStats();
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const stats = buildExam();
  console.log(`在线考核已编译：${stats.questions} 题 / ${stats.points} 分 / ${stats.sections} 节 / 覆盖 ${stats.coveredKnowledge} 个知识点`);
  console.log(`  题型：${JSON.stringify(stats.byType)}；输出：${path.relative(ROOT, OUT_DATA)}`);
}
