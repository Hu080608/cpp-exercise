import fs from 'node:fs';
import bank from './bank.mjs';

const errors = [];
const err = (m) => errors.push(m);
const seen = new Set();
const validTypes = new Set(['fill', 'single', 'multi', 'code']);
const norm = (s) => s.replace(/\r\n/g, '\n').trim().split('\n').map((l) => l.replace(/[ \t]+$/g, '')).join('\n');

for (const q of bank.questions) {
  if (seen.has(q.id)) err(`${q.id} 重复`); seen.add(q.id);
  if (!validTypes.has(q.type)) err(`${q.id} 未知题型 ${q.type}`);
  if (!q.stem || q.stem.length < 5) err(`${q.id} 缺少题干`);
  if (!q.explanation || q.explanation.length < 8) err(`${q.id} 缺少解析`);
  if (q.type === 'fill') {
    for (const a of [q.answer, ...(q.accept || [])]) if (typeof a !== 'string' || !a.trim()) err(`${q.id} 填空答案为空`);
  }
  if (q.type === 'single' || q.type === 'multi') {
    if (!Array.isArray(q.options) || q.options.length < 4) err(`${q.id} 选项不足 4 个`);
    if (new Set(q.options).size !== q.options.length) err(`${q.id} 选项重复`);
    if (!/^[A-D]+$/.test(q.answer || '')) err(`${q.id} 答案 ${q.answer} 非法`);
    for (const c of q.answer || '') if (c.charCodeAt(0) - 65 >= q.options.length) err(`${q.id} 答案超出选项`);
    if (q.type === 'single' && q.answer.length !== 1) err(`${q.id} 单选应只有 1 个答案`);
    if (q.type === 'multi' && q.answer.length < 2) err(`${q.id} 多选应至少 2 个答案`);
  }
  if (q.type === 'code') {
    if (!q.title || !q.input || !q.output || !q.starter || !q.reference) err(`${q.id} 代码题字段不全`);
    if (!Array.isArray(q.tests) || q.tests.length < 3) err(`${q.id} 代码题测试不足 3 组`);
    if (!Array.isArray(q.samples) || q.samples.length < 1) err(`${q.id} 没有样例`);
    if (!q.starter.includes('int main') || !q.reference.includes('int main')) err(`${q.id} 缺少 main`);
    const first = q.tests[0];
    if (first.input !== q.samples[0].input || norm(first.output) !== norm(q.samples[0].output)) err(`${q.id} 首个测试与样例不一致`);
    for (const [i, t] of q.tests.entries()) if (!t.input || t.output === undefined || t.output === '') err(`${q.id} 测试 ${i + 1} 为空`);
  }
}
for (const k of bank.knowledge) {
  const qs = bank.questions.filter((q) => q.kp === k.id);
  const need = k.level === 'core' ? 3 : 1;
  if (qs.length < need) err(`${k.id} ${k.title} 仅 ${qs.length} 题，${k.level === 'core' ? '重点至少 3 题' : '非重点至少 1 题'}`);
  if (new Set(qs.map((q) => q.type)).size < 1) err(`${k.id} 无题`);
}
for (const k of bank.knowledge) if (!bank.chapters.some((c) => c.id === k.chapter)) err(`${k.id} 章节非法`);

const byType = {};
for (const q of bank.questions) byType[q.type] = (byType[q.type] || 0) + 1;
const core = bank.knowledge.filter((k) => k.level === 'core');
if (errors.length) {
  console.error(`题库校验失败（${errors.length} 项）：`);
  for (const e of errors.slice(0, 40)) console.error('  ✗ ' + e);
  process.exit(1);
}
console.log(`✓ ${bank.knowledge.length} 个知识点（重点 ${core.length} / 基础 ${bank.knowledge.length - core.length}），${bank.questions.length} 道题`);
console.log('  题型：' + Object.entries(byType).map(([k, v]) => `${k} ${v}`).join(' / '));
console.log('  每个重点知识点题量：' + core.map((k) => `${k.id}:${bank.questions.filter((q) => q.kp === k.id).length}`).join(' '));
