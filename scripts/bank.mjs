import { chapters, knowledge, scopeNote } from '../data/knowledge.js';
import a from '../data/questions-a.js';
import b from '../data/questions-b.js';
import c from '../data/questions-c.js';
import d from '../data/questions-d.js';
import e from '../data/questions-e.js';
import code from '../data/code.js';

const kpMap = new Map(knowledge.map((k) => [k.id, k]));
const raw = [...a, ...b, ...c, ...d, ...e, ...code];
if (kpMap.size !== knowledge.length) throw new Error('知识点 id 重复');
const questions = raw.map((q, i) => {
  const k = kpMap.get(q.kp);
  if (!k) throw new Error(`题目引用了不存在的知识点：${q.kp}`);
  return { ...q, id: `q${String(i + 1).padStart(3, '0')}`, chapter: k.chapter };
});
export const bank = { chapters, knowledge, questions, scopeNote };
export default bank;
