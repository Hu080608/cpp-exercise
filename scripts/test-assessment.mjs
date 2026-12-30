import assert from 'node:assert/strict';
import fs from 'node:fs';
import { compileAssessment, renderInline, splitRow } from './assessment.mjs';
import bank from './bank.mjs';

const data = compileAssessment();
const s = data.stats;

// Source coverage: all 46 knowledge points are present, in the same order, with the four roles intact.
assert.equal(s.sections, 11);
assert.equal(s.knowledge, 46);
assert.deepEqual(s.roles, { core: 28, support: 14, challenge: 4 });
assert.deepEqual(data.matrix.map((row) => row.kpId), bank.knowledge.map((k) => k.id));
assert.deepEqual(data.matrix.map((row) => row.title), bank.knowledge.map((k) => k.title));
assert.equal(new Set(data.matrix.map((row) => row.kpId)).size, 46);
assert.ok(data.matrix.every((row) => row.usage && row.stage && row.roleLabel));

// Project plan extraction.
assert.equal(s.milestones, 5);
assert.deepEqual(data.milestones.map((m) => m.label), ['M1', 'M2', 'M3', 'M4', 'M5']);
assert.deepEqual(data.milestones.map((m) => m.duration), [50, 45, 70, 70, 45]);
assert.deepEqual(data.milestones.map((m) => m.cumulative), [50, 95, 165, 235, 280]);
assert.equal(s.plannedMinutes, 280);
assert.deepEqual(data.deliverables.map((d) => d.id), ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7']);
assert.ok(data.deliverables.every((d) => d.title && d.criterion));
assert.equal(s.rubricDimensions, 7);
assert.equal(s.rubricWeight, 100);
assert.deepEqual(data.rubric.map((r) => r.id), ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7']);
assert.deepEqual(data.rubric.map((r) => r.weight), [10, 20, 20, 15, 10, 10, 15]);
assert.equal(data.rubric.reduce((sum, r) => sum + r.weight, 0), 100);
for (const row of data.rubric) {
  assert.deepEqual(row.levels.map((l) => l.defaultScore), [row.weight, row.levels[1].max, row.levels[2].max]);
  assert.deepEqual(row.levels.map((l) => l.label), ['优秀', '合格', '未达标']);
  for (const level of row.levels) {
    assert.ok(level.min <= level.max && level.max <= row.weight);
    assert.ok(level.text.length > 8);
  }
  assert.equal(row.levels[0].min, row.levels[1].max + 1);
  assert.equal(row.levels[1].min, row.levels[2].max + 1);
  assert.equal(row.levels[2].min, 0);
}
assert.equal(s.commands, 14);
assert.equal(data.commands.length, 14);
assert.ok(data.commands.some((c) => c.signature === 'catalog [id|name|fine]'));
assert.equal(s.tests, 10);
assert.deepEqual(data.tests.map((t) => t.id), ['T01', 'T02', 'T03', 'T04', 'T05', 'T06', 'T07', 'T08', 'T09', 'T10']);
assert.ok(data.tests.every((t) => t.title && t.assertion));

// Markdown conversion.
assert.equal(renderInline('**粗体** 和 `代码`'), '<strong>粗体</strong> 和 <code>代码</code>');
assert.equal(renderInline('`<b>`'), '<code>&lt;b&gt;</code>');
assert.equal(renderInline('[知识点](../cpp-exam-workbench/docs/knowledge.md)'), '<a href="#knowledge">知识点</a>');
assert.deepEqual(splitRow('| `catalog [id|name|fine]` | 成功 | 规则 |'), ['`catalog [id|name|fine]`', '成功', '规则']);
assert.deepEqual(splitRow('| `x` | `y` |'), ['`x`', '`y`']);
const html = data.sections.map((sec) => sec.html).join('\n');
const withoutCode = html.replace(/<pre[\s\S]*?<\/pre>/g, '').replace(/<code>[\s\S]*?<\/code>/g, '');
assert.ok(!withoutCode.includes('**'), '正文残留未转换的加粗标记');
assert.ok(!withoutCode.includes(']('), '正文残留未转换的 Markdown 链接');
assert.ok(!data.preambleHtml.includes('../cpp-exam-workbench/'), '站内资源不应保留旧相对路径');
assert.ok(data.preambleHtml.includes('href="#knowledge"'));
assert.ok(data.sections.find((x) => x.id === 'contract').html.includes('md-code'));
assert.ok(data.sections.find((x) => x.id === 'goals').html.includes('<table>'));
assert.ok(data.commands.every((c) => c.signature && !c.signature.includes('`')));
assert.ok(data.matrix.every((m) => !m.usage.startsWith('|')));

// Ensure the checked-in build products match the source if they exist.
for (const file of ['docs/data/assessment.js', 'docs/assets/assessment-plan.md']) {
  assert.ok(fs.existsSync(new URL('../' + file, import.meta.url)), `缺少构建产物：${file}`);
}
const builtDoc = fs.readFileSync(new URL('../docs/assets/assessment-plan.md', import.meta.url), 'utf8');
assert.ok(builtDoc.includes('](../knowledge.md)'));
assert.ok(!builtDoc.includes('../cpp-exam-workbench/'));
const builtData = fs.readFileSync(new URL('../docs/data/assessment.js', import.meta.url), 'utf8');
assert.ok(builtData.includes('window.ASSESSMENT_DATA = '));
assert.ok(!builtData.includes('</script>'));

console.log(`✓ 综合考核：${s.sections} 章 / 46 个落点（${s.roles.core} 核心、${s.roles.support} 支撑、${s.roles.challenge} 挑战）`);
console.log(`  ${s.milestones} 个里程碑（${s.plannedMinutes} 分钟）、${s.deliverables} 项交付、${s.rubricDimensions} 维 ${s.rubricWeight} 分量规、${s.commands} 个命令、${s.tests} 组自测`);
console.log('  Markdown 转换、结构提取、链接改写与构建产物一致性通过');
