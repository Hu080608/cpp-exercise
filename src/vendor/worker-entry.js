// Web Worker 专用入口：把 CommonJS 的 JSCPP 单例对象显式挂到 Worker 全局。
// 不用 esbuild 的 globalName —— JSCPP 的浏览器入口也会写 window.JSCPP，两个同名全局会互相覆盖。
const JSCPP = require('JSCPP');
self.JSCPP = JSCPP;
