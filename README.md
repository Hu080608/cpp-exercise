# 码上过 · 程序设计期末复习与综合考核

> 把「我看懂了」变成「我做对了」，再把「我做对了」变成「我交得出」。从课程资料出发的静态复习站：**46 个知识点、132 道题、浏览器内可运行的 C++ 判题沙箱**，把知识带进真实交付的 **MakerDesk 工坊值守 · 综合考核**，以及现在可以直接在网页里 **作答 → 自测 → 交卷 → 评判 → 看逐题解析** 的 **90 分钟在线模拟考核**。

**线上访问：<https://hu080608.github.io/cpp-exercise/>**（GitHub Pages，`main` 分支 `/docs` 目录）

**综合考核直达：<https://hu080608.github.io/cpp-exercise/#assessment>**

**在线考核直达：<https://hu080608.github.io/cpp-exercise/#assessment?tab=exam>**（25 题 / 100 分 / 90 分钟）

> 线上地址由 GitHub Pages 从 `main` 分支的 `/docs` 目录发布；部署与排障方法见下文「部署」。

![MakerDesk 综合考核总览](docs/assets/assessment-overview.png)

![在线模拟考核首屏](docs/assets/exam-landing.png)

## 这是什么

- **有出处的题库**：先通读并抽取课程资料，再建立 46 个知识点的清单（重点 29 / 基础 17），所有题目都标注所考知识点、来源依据、答案与解析。
- **三类必答题型 + 多选**：填空（即时判分）、单选、多选、代码题（在线运行判题）；所有代码题提供参考解答。
- **真的能运行 C++**：浏览器 Worker 里解释执行 C++，不是用正则或关键词假装判题。运行样例 → 提交全部测试点 → AC / WA / TLE / RE / CE，并给出逐点耗时、错误提示及浏览器支持时的内存观测值。
- **复习工作台**：知识点地图、按题型/章节/知识点/作答状态筛选、题干与解析搜索、答题进度与正确率、错题本、一键重做、浅色/深色主题、移动端侧栏抽屉。
- **综合考核工作台**：在同一个页面里读完整任务书，查看 46 个知识点的考核落点，按七日路线推进项目，勾选交付物与自测组，用七维评分量规自评，并随时查阅完整原文与命令契约。
- **在线模拟考核（网页内全流程）**：从综合考核进入后，完成一套 90 分钟、25 题、100 分的闭卷模拟卷——填空 8 题、单选 9 题、多选 5 题、C++ 代码 3 题。支持倒计时、答题卡跳题、标记待查、自动保存与刷新续答；代码题可先跑公开样例；交卷后自动评判客观题、在浏览器 Worker 中运行 3 道代码题的全部 12 组测试、按通过比例计分，并生成总分、分模块得分、历史成绩与 25 题逐题解析。
- **纯静态可托管**：无后端、无前端框架运行时、无外部 CDN 依赖、无追踪。全部资源引用为相对路径，适合 GitHub Pages 的 `/cpp-exercise/` 子路径。
- **本地持久化**：答题记录、错题、草稿保存在当前浏览器的 `localStorage`（键 `cpp-exam-progress-v1`）；综合考核的勾选与自评使用独立键 `cpp-exam-assessment-v1`；在线考核的答案、剩余时间与成绩历史使用独立键 `cpp-exam-capstone-attempt-v1`；无需登录，也不会上传。

## 题库统计

> 以下数字由 `npm run build` 从题库源数据自动计算；可用 `npm run check` 复核。

| 题型 | 题量 | 作答方式 |
| --- | ---: | --- |
| 填空 | 51 | 关键字、表达式、运行结果；支持等价写法，提交即判分并展开解析 |
| 单选 | 63 | 四选一；点击选项即判分并收起为解析卡 |
| 多选 | 5 | 五个选项中至少两个正确；少选、多选、错选均不得分 |
| 代码 | 13 | 题干 + I/O + 公开样例 + 编辑器 + 在线判题 + 参考解答 |
| **合计** | **132** | 29 个重点 × ≥3 题，17 个基础 × ≥1 题；57 组参考解测试点 |

### 按章节

| 章节 | 主要内容 | 知识点 | 其中重点 | 填空 | 单选 | 多选 | 代码 | 合计 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 第 1 章 | 程序设计与 C++ 入门 | 4 | 2 | 4 | 4 | 0 | 0 | **8** |
| 第 2 章 | 数据类型、表达式与输入输出 | 6 | 4 | 9 | 6 | 1 | 0 | **16** |
| 第 3 章 | 流程控制与循环算法 | 5 | 3 | 6 | 6 | 0 | 2 | **14** |
| 第 4 章 | 函数、作用域与内存 | 9 | 6 | 11 | 13 | 1 | 4 | **29** |
| 第 5 章 | 数组、结构、指针与链表 | 12 | 7 | 13 | 18 | 1 | 7 | **39** |
| 第 6 章 | 类与对象 | 7 | 4 | 4 | 11 | 1 | 0 | **16** |
| 第 7 章 | 类的复用：继承 | 3 | 3 | 4 | 5 | 1 | 0 | **10** |
| **合计** | 7 章 | **46** | **29** | **51** | **63** | **5** | **13** | **132** |

- 覆盖率：**46 / 46（100%）**；重点知识点均 ≥ 3 题，基础知识点均 ≥ 1 题。
- 重要程度判断依据：课件中的学习目标/重点、复习课与指南的强调程度、例题与练习的重复度（见 `research/outline.txt` 与 `research/emphasis.py`）。
- 题量最少的知识点：1 题；重点知识点最少 3 题。
- 代码题参考解：**57 组测试点全部通过**，其中包含每组题的公开样例与隐藏测试点；`npm run test:bank` 可用 JSCPP 重新验证。

## 知识点覆盖对照表

> 重要程度：**重点** = 必考/高频，每点至少 3 题；基础 = 需掌握，每点至少 1 题。点题号可打开线上题库并自动筛选到该题（部署后生效）。完整内容摘要与考查依据见 [知识点清单](docs/knowledge.md)，或网页「知识点清单」。

| # | 知识点 | 重要程度 | 来源文件 | 覆盖题量 | 覆盖题号 |
| ---: | --- | --- | --- | ---: | --- |
| 01 | ch1-repr · 计算机数制与数据表示 | **重点** | `第01章.pptx`<br>`复习一.pptx` | 3 | [q001](https://hu080608.github.io/cpp-exercise/#bank?s=q001) [q002](https://hu080608.github.io/cpp-exercise/#bank?s=q002) [q003](https://hu080608.github.io/cpp-exercise/#bank?s=q003) |
| 02 | ch1-paradigm · 程序设计范式与语言处理 | 基础 | `第01章.pptx`<br>`Guide.pdf` | 1 | [q004](https://hu080608.github.io/cpp-exercise/#bank?s=q004) |
| 03 | ch1-process · 程序设计过程、流程图与结构化 | 基础 | `第01章.pptx`<br>`第03章.pptx`<br>`程序设计期中复习.pptx` | 1 | [q005](https://hu080608.github.io/cpp-exercise/#bank?s=q005) |
| 04 | ch1-lex · 词法基础：标识符、关键字与字面量 | **重点** | `第01章.pptx`<br>`第02章.pptx`<br>`程序设计期中复习.pptx` | 3 | [q006](https://hu080608.github.io/cpp-exercise/#bank?s=q006) [q007](https://hu080608.github.io/cpp-exercise/#bank?s=q007) [q008](https://hu080608.github.io/cpp-exercise/#bank?s=q008) |
| 05 | ch2-types · 基本数据类型与变量定义 | **重点** | `第02章.pptx`<br>`第04章-3.pptx` | 4 | [q009](https://hu080608.github.io/cpp-exercise/#bank?s=q009) [q010](https://hu080608.github.io/cpp-exercise/#bank?s=q010) [q011](https://hu080608.github.io/cpp-exercise/#bank?s=q011) [q115](https://hu080608.github.io/cpp-exercise/#bank?s=q115) |
| 06 | ch2-io · 流式输入输出与格式控制 | **重点** | `第02章.pptx`<br>`程序设计期中复习.pptx` | 3 | [q012](https://hu080608.github.io/cpp-exercise/#bank?s=q012) [q013](https://hu080608.github.io/cpp-exercise/#bank?s=q013) [q014](https://hu080608.github.io/cpp-exercise/#bank?s=q014) |
| 07 | ch2-ops · 算术、自增与类型转换 | **重点** | `第02章.pptx`<br>`第03章.pptx` | 3 | [q015](https://hu080608.github.io/cpp-exercise/#bank?s=q015) [q016](https://hu080608.github.io/cpp-exercise/#bank?s=q016) [q017](https://hu080608.github.io/cpp-exercise/#bank?s=q017) |
| 08 | ch2-logic · 关系、逻辑、短路与求值顺序 | **重点** | `第02章.pptx`<br>`第03章.pptx` | 3 | [q018](https://hu080608.github.io/cpp-exercise/#bank?s=q018) [q019](https://hu080608.github.io/cpp-exercise/#bank?s=q019) [q020](https://hu080608.github.io/cpp-exercise/#bank?s=q020) |
| 09 | ch2-bit · 位运算及其优先级 | 基础 | `第02章.pptx`<br>`第03章.pptx` | 2 | [q021](https://hu080608.github.io/cpp-exercise/#bank?s=q021) [q022](https://hu080608.github.io/cpp-exercise/#bank?s=q022) |
| 10 | ch2-lvalue · 左值、右值与赋值表达式 | 基础 | `第02章.pptx`<br>`第03章.pptx` | 1 | [q023](https://hu080608.github.io/cpp-exercise/#bank?s=q023) |
| 11 | ch3-branch · if / else 与悬空 else | **重点** | `第03章.pptx`<br>`程序设计期中复习.pptx` | 3 | [q024](https://hu080608.github.io/cpp-exercise/#bank?s=q024) [q025](https://hu080608.github.io/cpp-exercise/#bank?s=q025) [q026](https://hu080608.github.io/cpp-exercise/#bank?s=q026) |
| 12 | ch3-switch · switch 与 case 穿透 | 基础 | `第03章.pptx` | 2 | [q027](https://hu080608.github.io/cpp-exercise/#bank?s=q027) [q028](https://hu080608.github.io/cpp-exercise/#bank?s=q028) |
| 13 | ch3-loops · while、do-while 与 for 循环 | **重点** | `第03章.pptx`<br>`程序设计期中复习.pptx` | 4 | [q029](https://hu080608.github.io/cpp-exercise/#bank?s=q029) [q030](https://hu080608.github.io/cpp-exercise/#bank?s=q030) [q031](https://hu080608.github.io/cpp-exercise/#bank?s=q031) [q120](https://hu080608.github.io/cpp-exercise/#bank?s=q120) |
| 14 | ch3-jumps · break、continue 与 goto | 基础 | `第03章.pptx` | 1 | [q035](https://hu080608.github.io/cpp-exercise/#bank?s=q035) |
| 15 | ch3-algo · 枚举、素数判定与迭代算法 | **重点** | `第03章.pptx`<br>`复习一.pptx`<br>`Guide.pdf`<br>`NeonCourse/review.cpp`<br>`NeonCourse/lesson.cpp` | 4 | [q032](https://hu080608.github.io/cpp-exercise/#bank?s=q032) [q033](https://hu080608.github.io/cpp-exercise/#bank?s=q033) [q034](https://hu080608.github.io/cpp-exercise/#bank?s=q034) [q121](https://hu080608.github.io/cpp-exercise/#bank?s=q121) |
| 16 | ch4-functions · 函数定义、声明与值传递 | **重点** | `第04章-01.pptx`<br>`第04章-02.pptx` | 4 | [q036](https://hu080608.github.io/cpp-exercise/#bank?s=q036) [q037](https://hu080608.github.io/cpp-exercise/#bank?s=q037) [q038](https://hu080608.github.io/cpp-exercise/#bank?s=q038) [q122](https://hu080608.github.io/cpp-exercise/#bank?s=q122) |
| 17 | ch4-refs · 引用参数、地址传递与返回引用 | **重点** | `第04章-3.pptx`<br>`第05章 - 2.pptx` | 5 | [q039](https://hu080608.github.io/cpp-exercise/#bank?s=q039) [q040](https://hu080608.github.io/cpp-exercise/#bank?s=q040) [q041](https://hu080608.github.io/cpp-exercise/#bank?s=q041) [q042](https://hu080608.github.io/cpp-exercise/#bank?s=q042) [q124](https://hu080608.github.io/cpp-exercise/#bank?s=q124) |
| 18 | ch4-recursion · 递归、递归出口与调用开销 | **重点** | `第04章-02.pptx`<br>`第04章-01.pptx` | 4 | [q043](https://hu080608.github.io/cpp-exercise/#bank?s=q043) [q044](https://hu080608.github.io/cpp-exercise/#bank?s=q044) [q045](https://hu080608.github.io/cpp-exercise/#bank?s=q045) [q123](https://hu080608.github.io/cpp-exercise/#bank?s=q123) |
| 19 | ch4-scope · 作用域、static 局部变量与 extern | **重点** | `第04章-01.pptx`<br>`第04章-3.pptx` | 4 | [q046](https://hu080608.github.io/cpp-exercise/#bank?s=q046) [q047](https://hu080608.github.io/cpp-exercise/#bank?s=q047) [q048](https://hu080608.github.io/cpp-exercise/#bank?s=q048) [q125](https://hu080608.github.io/cpp-exercise/#bank?s=q125) |
| 20 | ch4-macro · 宏、inline 与默认参数 | 基础 | `第04章-3.pptx`<br>`第04章-3-2.pptx` | 2 | [q049](https://hu080608.github.io/cpp-exercise/#bank?s=q049) [q050](https://hu080608.github.io/cpp-exercise/#bank?s=q050) |
| 21 | ch4-overload · 函数重载与实参匹配 | **重点** | `第04章-3-2.pptx` | 4 | [q051](https://hu080608.github.io/cpp-exercise/#bank?s=q051) [q052](https://hu080608.github.io/cpp-exercise/#bank?s=q052) [q053](https://hu080608.github.io/cpp-exercise/#bank?s=q053) [q116](https://hu080608.github.io/cpp-exercise/#bank?s=q116) |
| 22 | ch4-funcptr · 函数指针、回调与 Lambda | 基础 | `第04章-3-2.pptx` | 2 | [q054](https://hu080608.github.io/cpp-exercise/#bank?s=q054) [q055](https://hu080608.github.io/cpp-exercise/#bank?s=q055) |
| 23 | ch4-modern · 命名空间、auto、范围 for 与新式初始化 | 基础 | `第04章-3.pptx`<br>`第04章-3-2.pptx` | 1 | [q056](https://hu080608.github.io/cpp-exercise/#bank?s=q056) |
| 24 | ch4-memory · new / delete 与动态对象生命周期 | **重点** | `第04章-3.pptx`<br>`第05章 - 2.pptx` | 3 | [q057](https://hu080608.github.io/cpp-exercise/#bank?s=q057) [q058](https://hu080608.github.io/cpp-exercise/#bank?s=q058) [q059](https://hu080608.github.io/cpp-exercise/#bank?s=q059) |
| 25 | ch5-array · 一维数组、遍历与插入删除 | **重点** | `第05章 - 1.pptx` | 5 | [q060](https://hu080608.github.io/cpp-exercise/#bank?s=q060) [q061](https://hu080608.github.io/cpp-exercise/#bank?s=q061) [q062](https://hu080608.github.io/cpp-exercise/#bank?s=q062) [q126](https://hu080608.github.io/cpp-exercise/#bank?s=q126) [q132](https://hu080608.github.io/cpp-exercise/#bank?s=q132) |
| 26 | ch5-sort · 冒泡排序与选择排序 | **重点** | `第05章 - 1.pptx`<br>`第05章 - 2.pptx` | 4 | [q063](https://hu080608.github.io/cpp-exercise/#bank?s=q063) [q064](https://hu080608.github.io/cpp-exercise/#bank?s=q064) [q065](https://hu080608.github.io/cpp-exercise/#bank?s=q065) [q127](https://hu080608.github.io/cpp-exercise/#bank?s=q127) |
| 27 | ch5-arrayparams · 数组形参退化与二维数组传参 | 基础 | `第05章 - 1.pptx` | 3 | [q066](https://hu080608.github.io/cpp-exercise/#bank?s=q066) [q067](https://hu080608.github.io/cpp-exercise/#bank?s=q067) [q129](https://hu080608.github.io/cpp-exercise/#bank?s=q129) |
| 28 | ch5-cstring · C 风格字符串 | **重点** | `第05章 - 1.pptx`<br>`复习一.pptx` | 4 | [q068](https://hu080608.github.io/cpp-exercise/#bank?s=q068) [q069](https://hu080608.github.io/cpp-exercise/#bank?s=q069) [q070](https://hu080608.github.io/cpp-exercise/#bank?s=q070) [q128](https://hu080608.github.io/cpp-exercise/#bank?s=q128) |
| 29 | ch5-enum-union · 枚举、联合体与内存对齐 | 基础 | `第05章 - 1.pptx` | 2 | [q071](https://hu080608.github.io/cpp-exercise/#bank?s=q071) [q072](https://hu080608.github.io/cpp-exercise/#bank?s=q072) |
| 30 | ch5-struct · 结构体与结构体数组 | **重点** | `第05章 - 1.pptx` | 3 | [q073](https://hu080608.github.io/cpp-exercise/#bank?s=q073) [q074](https://hu080608.github.io/cpp-exercise/#bank?s=q074) [q075](https://hu080608.github.io/cpp-exercise/#bank?s=q075) |
| 31 | ch5-pointer · 指针、指针算术与数组访问 | **重点** | `第05章 - 2.pptx` | 4 | [q076](https://hu080608.github.io/cpp-exercise/#bank?s=q076) [q077](https://hu080608.github.io/cpp-exercise/#bank?s=q077) [q078](https://hu080608.github.io/cpp-exercise/#bank?s=q078) [q130](https://hu080608.github.io/cpp-exercise/#bank?s=q130) |
| 32 | ch5-constptr · const 与指针：常量指针、指针常量 | 基础 | `第05章 - 2.pptx` | 2 | [q079](https://hu080608.github.io/cpp-exercise/#bank?s=q079) [q080](https://hu080608.github.io/cpp-exercise/#bank?s=q080) |
| 33 | ch5-dynamic · 动态数组、扩容与内存管理 | **重点** | `第05章 - 2.pptx` | 4 | [q081](https://hu080608.github.io/cpp-exercise/#bank?s=q081) [q082](https://hu080608.github.io/cpp-exercise/#bank?s=q082) [q083](https://hu080608.github.io/cpp-exercise/#bank?s=q083) [q117](https://hu080608.github.io/cpp-exercise/#bank?s=q117) |
| 34 | ch5-list · 单链表与经典链表操作 | **重点** | `第05章 - 2.pptx`<br>`程序设计期中复习.pptx`<br>`NeonCourse/review.cpp`<br>`NeonCourse/README.md` | 3 | [q084](https://hu080608.github.io/cpp-exercise/#bank?s=q084) [q085](https://hu080608.github.io/cpp-exercise/#bank?s=q085) [q086](https://hu080608.github.io/cpp-exercise/#bank?s=q086) |
| 35 | ch5-search · 顺序查找与二分查找 | 基础 | `第05章 - 1.pptx` | 2 | [q087](https://hu080608.github.io/cpp-exercise/#bank?s=q087) [q088](https://hu080608.github.io/cpp-exercise/#bank?s=q088) |
| 36 | ch5-pointer2 · 二级指针、指针数组与数组指针 | 基础 | `第05章 - 2.pptx` | 3 | [q089](https://hu080608.github.io/cpp-exercise/#bank?s=q089) [q090](https://hu080608.github.io/cpp-exercise/#bank?s=q090) [q131](https://hu080608.github.io/cpp-exercise/#bank?s=q131) |
| 37 | ch6-oop · 面向对象、抽象封装与类的基本认识 | 基础 | `第六章-1.pptx`<br>`第六章-2.1.pptx` | 2 | [q091](https://hu080608.github.io/cpp-exercise/#bank?s=q091) [q118](https://hu080608.github.io/cpp-exercise/#bank?s=q118) |
| 38 | ch6-class · 类的访问控制、对象与 this 指针 | **重点** | `第六章-2.1.pptx`<br>`第六章-2.2.pptx` | 3 | [q092](https://hu080608.github.io/cpp-exercise/#bank?s=q092) [q093](https://hu080608.github.io/cpp-exercise/#bank?s=q093) [q094](https://hu080608.github.io/cpp-exercise/#bank?s=q094) |
| 39 | ch6-ctor · 构造函数、初始化列表与析构顺序 | **重点** | `第六章-2.1.pptx`<br>`第六章-2.2.pptx` | 3 | [q095](https://hu080608.github.io/cpp-exercise/#bank?s=q095) [q096](https://hu080608.github.io/cpp-exercise/#bank?s=q096) [q097](https://hu080608.github.io/cpp-exercise/#bank?s=q097) |
| 40 | ch6-copy · 拷贝构造与深拷贝 | **重点** | `第六章-2.2.pptx` | 3 | [q098](https://hu080608.github.io/cpp-exercise/#bank?s=q098) [q099](https://hu080608.github.io/cpp-exercise/#bank?s=q099) [q100](https://hu080608.github.io/cpp-exercise/#bank?s=q100) |
| 41 | ch6-constmember · 常成员函数与常对象 | 基础 | `第六章-3.pptx` | 1 | [q101](https://hu080608.github.io/cpp-exercise/#bank?s=q101) |
| 42 | ch6-static · 静态数据成员与静态成员函数 | **重点** | `第六章-3.pptx` | 3 | [q102](https://hu080608.github.io/cpp-exercise/#bank?s=q102) [q103](https://hu080608.github.io/cpp-exercise/#bank?s=q103) [q104](https://hu080608.github.io/cpp-exercise/#bank?s=q104) |
| 43 | ch6-friend · 友元、类接口与软件复用 | 基础 | `第六章-3.pptx`<br>`第六章-1.pptx` | 1 | [q105](https://hu080608.github.io/cpp-exercise/#bank?s=q105) |
| 44 | ch7-inherit · 继承、派生类定义与访问控制 | **重点** | `第七章-类的复用-继承 (1).pptx` | 4 | [q106](https://hu080608.github.io/cpp-exercise/#bank?s=q106) [q107](https://hu080608.github.io/cpp-exercise/#bank?s=q107) [q108](https://hu080608.github.io/cpp-exercise/#bank?s=q108) [q119](https://hu080608.github.io/cpp-exercise/#bank?s=q119) |
| 45 | ch7-order · 派生类构造与析构的顺序 | **重点** | `第七章-类的复用-继承 (1).pptx` | 3 | [q109](https://hu080608.github.io/cpp-exercise/#bank?s=q109) [q110](https://hu080608.github.io/cpp-exercise/#bank?s=q110) [q111](https://hu080608.github.io/cpp-exercise/#bank?s=q111) |
| 46 | ch7-slice · 基类指针/引用、向上转型与对象切片 | **重点** | `第七章-类的复用-继承 (1).pptx` | 3 | [q112](https://hu080608.github.io/cpp-exercise/#bank?s=q112) [q113](https://hu080608.github.io/cpp-exercise/#bank?s=q113) [q114](https://hu080608.github.io/cpp-exercise/#bank?s=q114) |

## 功能清单

| 模块 | 已实现 |
| --- | --- |
| 复习总览 | 答题卡圆形进度、已答对/正确率/待订正指标、七章答题进度、题型入口、三轮复习方法 |
| 题库演练 | 题型 tab、章节 pill、章节/知识点/状态下拉、实时搜索、筛选清除、每页 6 题分页、空状态 |
| 填空 | 提交后即时判分；答案规范化（首尾空白、全角空格、连续空格）；参考答案 + 解析；错误后收进错题本 |
| 单选 / 多选 | 单选点击即判；多选至少选一项后提交，按字母集合判分；正确、错误选项高亮与答案解析 |
| 代码题 | 题干、输入输出格式、公开样例、参考代码与解析折叠区、行号编辑器、Tab 缩进、Ctrl+Enter 运行、还原初始模板 |
| 判题 | 本地 Worker、每点 1200 ms 限时、64 KB 输出上限、AC/WA/TLE/RE/CE、逐点状态/耗时、浏览器支持时的内存观测值、样例输入输出比对、错误原文 |
| 错题本 | 自动收录最近一次答错的题，倒序排列，支持重做；答对自动移出；空状态 |
| 进度 | 已作答/答对/正确率/错题数实时统计，章节与知识点维度进度，顶部与侧栏同步 |
| 知识点清单 | 46 个知识点按章展示来源、依据、摘要、重要程度、覆盖题量、我的答对进度与直达题号 |
| 综合考核 | 侧栏与首页直达入口；11 个分区标签页；七日路线、交付物与自测清单勾选；七维评分量规自评；原文阅读 |
| 在线模拟考核 | 90 分钟倒计时与到点自动交卷；25 题答题卡（已答/未答/标记）；填空、单选、多选作答；C++ 编辑器与公开样例自测；整卷提交、代码判题、按空/按组计分；成绩报告、历史成绩与逐题解析 |
| 体验 | 浅色/深色主题（首屏不闪烁）、响应式布局、移动端抽屉、键盘焦点样式、跳转链接、`prefers-reduced-motion`、打印样式 |
| 数据 | 版本化 `localStorage`，异常数据自净；重置学习记录前有二次确认弹窗；搜索词/筛选写入 URL hash，可分享可返回 |
| 无障碍 | 语义按钮、表单 label、`aria-current`/`aria-pressed`/`aria-live`、跳过导航链接、可见焦点、颜色不作为唯一信息载体 |

## 在线模拟考核 · 在网页里完成题目、答题与评判

入口：综合考核页顶部「试 在线考核」，或直接访问 <https://hu080608.github.io/cpp-exercise/#assessment?tab=exam>。它复用原有侧栏、主题和移动端外壳，不是另一个站点；点击「开始考核」后，从读题、作答、代码自测到交卷与看解析，全程不需要离开本页。

### 试卷结构（25 题 / 100 分 / 90 分钟）

| 模块 | 考核内容 | 填空 | 单选 | 多选 | 代码 | 题量 | 分值 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| M1 建档 | 工坊开门：种子、字段类型、位运算与语言底座 | 3 | 2 | 1 | 0 | 6 | 20 |
| M2 目录 | 写指针、指针数组、C 风格字符串与查找 | 2 | 1 | 2 | 0 | 5 | 18 |
| M3 借还计费 | 借还规则、权限、计费、撤销与状态机 | 2 | 3 | 1 | 0 | 6 | 20 |
| M4 对象模型 | 构造与析构、深拷贝、继承与对象切片 | 1 | 3 | 1 | 0 | 5 | 17 |
| M5 在线编码 | 三道可在浏览器里真实运行判题的 C++ 编程题 | 0 | 0 | 0 | 3 | 3 | 25 |
| **合计** | 5 个模块 | **8** | **9** | **5** | **3** | **25** | **100** |

- 按题型分值：填空 8 题 28 分、单选 9 题 27 分、多选 5 题 20 分、代码 3 题 25 分；60 分合格，90 分优秀。题目只考综合考核知识矩阵中列出的课程知识点，不超出课程范围。
- 代码题每题 4 组测试、三题共 12 组；公开样例自测和交卷后的完整评判都调用同一套 Worker + JSCPP 沙箱，详细能力边界见下文「浏览器内 C++ 沙箱」。

### 一次完整流程

1. **开考**：在首页查看试卷结构、规则与能力说明后点击「开始考核」。第一次开始才启动 90 分钟倒计时；之后刷新、切到其他标签再回来，剩余时间不会被重置。
2. **作答**：左侧是当前题（填空输入框、单选/多选选项或带行号的 C++ 编辑器），右侧是 25 题答题卡，可按模块跳题、查看已答/未答/当前题、把拿不准的题目标记为待查。上一题/下一题、键盘 `Ctrl+Enter` 运行样例、编辑器 `Tab` 缩进都可用。
3. **自动保存与续答**：每次输入或选择都会写入 `cpp-exam-capstone-attempt-v1`；刷新后仍在原来的倒计时与作答进度上继续，不丢答案。到点未交卷会自动交卷。
4. **公开样例自测（代码题）**：点击「运行公开样例」，沙箱会真实执行你写的 C++ 子集程序，显示 AC / WA / TLE / RE / CE、逐组耗时、内存读数（浏览器不提供时为 N/A）与错误提示。自测只运行公开样例，不泄露隐藏测试点，也不提前计入成绩。
5. **交卷**：点击「交卷并查看成绩」并确认。交卷后客观题即时判分；3 道代码题在浏览器里依次跑完全部 4 组测试，再结算整卷。评判期间会显示逐题进度；全部结束后锁定本次答案。
6. **成绩与解析**：成绩单显示总分、合格/优秀档位、用时、完全答对题数、分模块得分、历史成绩（最多保留 8 次）以及按未全对题目汇总的薄弱知识点。下方 25 道题逐题回顾：填空题给出你的空与参考答案，选择题标出你的选择与正确选项，代码题给出你的代码、逐组判题结果与参考解答；每题都有解题解析。错题默认展开，正确题可自行展开；可点击知识点回到综合考核矩阵查用途。
7. **再考一次**：保留历史成绩，但清空本轮答案、代码与结果，重新开始一轮 90 分钟倒计时。综合考核的勾选自评、原 132 题刷题记录与在线考核记录互不覆盖。

### 判分规则

| 题型 | 判分规则 |
| --- | --- |
| 填空 | 按空给分：先做 NFKC 规范化（全角/半角、首尾空白、连续空格和逗号周围空格），再与可接受答案匹配；全对才标为「完全答对」，答对部分空可得部分分 |
| 单选 | 选出唯一正确选项得满分；未选或选错 0 分，不倒扣 |
| 多选 | 选项集合与正确集合完全相同才得分；少选、多选、错选均为 0 分，不倒扣 |
| 代码 | 对 4 组测试真实运行，按 AC 组数占比计分（例如 2/4 组通过得该题一半分）；全 AC 才标为完全答对，部分通过会在复查中逐组列出并通过/失败详情 |
| 整卷 | 总分 = 各题得分之和（保留按空/按组产生的小数分），满分 100；60 分及以上合格，90 分及以上优秀 |

### 沙箱与数据边界

- 在线考核同样只用本地 JSCPP 2.0.9 + Web Worker，无服务器判题、无跨域脚本、无外部 CDN。3 道编程题支持课程内的数组、循环、函数、简单类与基础 `iostream` 写法，不覆盖完整 `std::` 限定、STL、多文件工程、真实 g++ 诊断或 ASan。
- 每题每组 1200 ms 解释器时限，主线程另有看门狗；CE 表示解析/语法错误，RE 表示运行期异常，TLE 表示超过时限。内存若 Worker 不暴露 `performance.memory`，如实显示 N/A；没有硬性内存上限，也不伪造成绩。
- 这是复习模拟器：所有题面、答案和解析在交卷前都可通过浏览器开发者工具读取，不能防作弊；正式考核以教师要求为准。成绩历史、答题与计时只保存在本机当前浏览器，换设备或清除站点数据后不会同步。

## 综合考核 · MakerDesk 工坊值守

入口：侧栏「综合考核」、首页 Hero 的「综合考核」按钮，或直接访问 <https://hu080608.github.io/cpp-exercise/#assessment>。它不是一个独立页面，而是复用「码上过」的侧栏、顶栏、主题、响应式外壳和本机存储的第五个视图。

考核让学生写一台可运行的 **C++11 命令行工坊值守终端**：按 `READY` / `OK` / `ERR` / `BYE` 等稳定输出契约，完成工具目录、会员卡、工具借还、计费、快照恢复与报表等功能，并提交实现、测试、设计文档和 8–10 分钟代码答辩。建议 **280 分钟 / 7 天路线 / 100 分**；它是课程知识点的综合运用，不替代前面的填空、选择与在线判题。

| 分区 | 内容 | 交互 |
| --- | --- | --- |
| 01 总览 | 任务背景、建议投入、四种进度（交付物 / 里程碑 / 自测组 / 量规）、考核口径与三步建议起手式 | 四项进度条、任务书与路线入口、执行提示与原文折叠参考 |
| 02 考察目标 | 能力目标、评分导向与完成定义 | 原文阅读 |
| 03 知识矩阵 | 把现有 46 个知识点逐个映射到项目中的具体用途与里程碑 | 按「核心必用 28 / 支撑性使用 14 / 延伸挑战 4」筛选；按 ID、名称、用途或关卡搜索；从知识点回到题库练习 |
| 04 七日路线 | M1 建档（50′）→ M2 目录与核验（45′）→ M3 借还、计费与撤销（70′）→ M4 快照、报表与对象模型（70′）→ M5 验收、文档与答辩（45′） | 五个里程碑节点、累计工时、过关门槛；逐项勾选并同步总览 |
| 05 任务书 | 给学员的完整任务书：背景、命令语义、数据、必须实现项、硬约束与提交要求 | 排版为可读的标题、列表、表格与代码块 |
| 06 交付物 | D1–D7：源码与构建、可运行程序、命令与边界证据、测试与内存验证、设计与覆盖证据、面向对象专项证据、代码答辩与现场迁移 | 七项可勾选，显示已完成项数 |
| 07 评分量规 | R1–R7 七维 100 分：构建与命令契约 10、数据结构与内存 20、借还/计费/状态机 20、对象模型与复用 15、语言要点与健壮性 10、交付/测试/证据 10、独立完成与迁移 15 | 每维在「优秀 / 合格 / 未达标」中选一个当前档位，按所选档位上界估算总分；一维只能选一个 |
| 08 易错点 | 语义、边界、混合计费、对象生命周期与答辩中的高频错误及应对 | 原文阅读 |
| 09 难度调节 | 基础、标准、挑战三种强度与不可删减的 46 项覆盖 | 原文对照 |
| A 命令契约 | `READY` / `OK` / `ERR` / `BYE` 输出约定、数据文件、14 个命令的输入与错误码、对象专项小实验 | 契约表格；横向可滚动的代码块（移动端不撑破版面） |
| B 自测清单 | T01–T10 十组最小测试矩阵：启动/退出、目录/查找、权限/状态、额度/欠费、到期/宽限/计费、流水/备注/递归、撤销双分支、退役/屏障、深拷贝/友元/统计、内存/扩容/专项 | 十组可勾选，显示已自测组数 |

- **两种「重点」不要混用**：上文题库的「重点 29 / 基础 17」是期末理论复习的重要程度；综合考核里的「核心必用 28 / 支撑性使用 14 / 延伸挑战 4」是 46 个知识点在该项目中的使用角色，两套口径都保留原意，不互相覆盖。
- **独立进度**：综合考核状态单独存入 `cpp-exam-assessment-v1`。已完成计数 = 已勾选交付物 7 + 已勾选里程碑 5 + 已自测组 10 + 已评量规维度 7，共 29 项，侧栏徽标显示完成百分比；「重置刷题记录」只清题库作答、错题与代码草稿，不影响综合考核的勾选与自评。
- **原文可查**：`data/assessment.md` 是方案源文件；构建时由 `scripts/assessment.mjs` 校验并编译为结构化数据 `docs/data/assessment.js`（`window.ASSESSMENT_DATA`），同时生成可在 GitHub 直接阅读的 [考核方案全文](docs/assets/assessment-plan.md)（正文里指向课程知识清单的链接改写到站内「知识点清单」）。
- **路由**：`#assessment` 默认总览；可深链到具体分区，例如 `#assessment?tab=matrix`、`#assessment?tab=milestones`、`#assessment?tab=rubric`。所有资源均为相对路径，无新后端或外部依赖。
- **图片**：总览、知识矩阵、七日路线、量规、深色主题和 390×844 移动端实机截图放在 `docs/assets/assessment-*.png`，均由真实 Chromium 渲染后截取。

## 浏览器内 C++ 沙箱：能力与限制

**选型**：静态站点没有后端判题机。本项目选择 **JSCPP 2.0.9**（JavaScript 实现的 C++ 解释器），通过 esbuild 打成单个本地浏览器包，在 Web Worker 中运行。相比「把 C++ 编译成 WebAssembly」，它体积与构建复杂度更小，且真正执行语句；代价是语言子集有限、速度慢于原生编译。页面内每道代码题下方也明确说明了边界。

| 项目 | 说明 |
| --- | --- |
| 运行方式 | JSCPP 2.0.9 在独立的 Web Worker 中解释执行（`docs/vendor/jscpp.bundle.js`，本地相对路径加载） |
| 判题形态 | 运行样例（只跑公开样例）/ 提交判题（运行全部测试点），状态码包含 AC、WA、TLE、RE、CE |
| 时限 | 原题库每点 `maxTimeout = 1200 ms`，主线程约 2900 ms 看门狗；在线考核每组同样 1200 ms，整题另设 4200 ms 看门狗。Worker 无响应时终止并回报 TLE |
| 输出上限 | 每个测试点 64 KB；超过上限继续计数、停止缓存，并按 WA 提示 |
| 内存显示 | 若当前浏览器的 Worker 暴露 `performance.memory`，显示每个测试点的 JS 堆增量；不提供的浏览器（本次实测的 Chromium Worker 即如此）诚实显示「—（此浏览器未提供）」。它是可选观测值，不是硬性内存限制 |
| 错误信息 | 超时、解析失败（统一显示为 CE）与运行期错误（RE）都会保留原始报错的关键信息；样例失败可展开输入、期望输出、实际输出 |
| 比较规则 | 忽略每一行的行末空格/制表符、末尾空行以及多余空行（连续空行折叠）；区分大小写，其余内容逐字符比较 |
| 隐私 | 无后端与外部运行时请求，代码只在本地浏览器执行；答题进度、错题与代码草稿保存在 `localStorage` |
| 不保证的语法 | JSCPP 不是完整 g++：结构体、`new/delete`、STL 容器、模板、异常等支持不完整；原题库 13 道与在线考核 3 道代码题均已按可执行子集编写并实测 |
| 课程范围外 | 大型工程、多文件编译、链接、头文件与预处理器、虚函数/多态等未纳入可判题代码题；以本地 `g++ -std=c++17 -O2` 为最终标准 |

### 判题流程

1. 点击「运行样例」：只运行题目的公开样例（与正式测试点一一对应），用于快速查错。
2. 点击「提交判题」：顺序运行全部测试点（含隐藏测试点），碰到错误也会继续跑完以给出逐点详情。
3. Worker 对每个测试点捕获标准输出、耗时、可选的 JS 堆观测值与错误；主线程将输出按行尾空白不敏感的方式与期望输出比较。
4. 提交得到 AC 才会将题目标为「已答对」；其他状态记为「待订正」并进入错题本。样例运行不改变学习记录。
5. 主线程为每个测试点设置看门狗：如果解释器陷入无法被 `maxTimeout` 中断的情况，主线程会终止 Worker 并把该点记为 TLE。

### 为什么不用真正的 g++ 编译到 WebAssembly

完整 C++ 工具链的 wasm 包体通常较大，需要额外的 sysroot、crt 与虚拟文件系统，对 GitHub Pages 托管与移动端加载都不友好；而且并非所有 glibc/线程特性都能在无后端环境直接运行。JSCPP 足以解释本项目课程范围内的数组、循环、函数、类与简单继承，并能在每个测试点真实执行、计时、收集输出。若用于真实 OJ，应改用后端隔离的编译运行沙箱；本项目不声称 JSCPP 等价于 g++。

### 已知限制与设计取舍

- **解释器语义差异**：JSCPP 对结构体、`new/delete`、STL、模板、异常、部分指针自减/复杂特性支持不完整。出题时刻意选用其可执行的子集，并用参考解实测（详见 `research/jscpp-smoke.cjs` 与 `scripts/test-bank.mjs`）。
- **超时是软实时**：`maxTimeout` 依赖解释器在语句间检查时间，极端死循环由主线程看门狗兜底；慢设备上同一份正确代码可能比快设备更接近 1200 ms。课程题目的参考解在开发机上远低于时限。
- **内存是可选观测值，不是限制**：JSCPP 不追踪 C++ 变量级内存；页面只在运行 Worker 暴露 `performance.memory` 时显示 JS 堆增量，可能因 GC、浏览器实现而不准。实测的 Chromium 1248 Worker 不提供该 API，因此逐点界面显示 `—（此浏览器未提供）`，主线程的 `performance.memory` 也不会拿来冒充 Worker 内存。没有强制的内存上限。
- **CE 是解析失败**：解释器没有链接阶段；语法/解析错误统一显示为「编译错误 CE」，保留原始报错信息；运行期异常显示为 RE。
- **仅比对输出**：判题不检查算法、复杂度或是否使用禁用写法；隐藏测试点只在「提交判题」时运行，界面不公开其输入与期望输出。
- **输出上限**：超过 64 KB 时停止缓存输出并显示提示，按 WA 处理，避免恶意/死循环输出拖垮页面。
- **无后端**：不能阻止用户读取本地题库文件；这是复习工具，不是防作弊竞赛平台。

## 项目结构

所有源码、题库数据、构建脚本、文档、研究/过程文件都集中在 `cpp-exam-workbench/` 一个文件夹内；`.gitignore` 排除依赖目录、npm 缓存和日志。`docs/` 是 GitHub Pages 的发布根目录。

```text
cpp-exam-workbench/
├── data/
│   ├── assessment.md
│   ├── code.js
│   ├── exam.js
│   ├── helpers.js
│   ├── knowledge.js
│   ├── questions-a.js
│   ├── questions-b.js
│   ├── questions-c.js
│   ├── questions-d.js
│   └── questions-e.js
├── docs/
│   ├── assets/
│   │   ├── assessment-dark.png
│   │   ├── assessment-exam-entry.png
│   │   ├── assessment-matrix.png
│   │   ├── assessment-milestones.png
│   │   ├── assessment-mobile-brief.png
│   │   ├── assessment-mobile-contract.png
│   │   ├── assessment-mobile-matrix.png
│   │   ├── assessment-mobile-rubric.png
│   │   ├── assessment-mobile.png
│   │   ├── assessment-overview.png
│   │   ├── assessment-plan.md
│   │   ├── assessment-rubric.png
│   │   ├── code-bank.png
│   │   ├── exam-code-selftest.png
│   │   ├── exam-landing-dark.png
│   │   ├── exam-landing.png
│   │   ├── exam-mobile-code.png
│   │   ├── exam-mobile-fill.png
│   │   ├── exam-mobile-landing.png
│   │   ├── exam-result-dark.png
│   │   ├── exam-result.png
│   │   ├── exam-review-correct.png
│   │   ├── exam-review-wrong.png
│   │   ├── exam-running-code.png
│   │   ├── exam-running-fill.png
│   │   ├── favicon.svg
│   │   ├── knowledge.png
│   │   ├── mobile-code.png
│   │   ├── mobile-menu.png
│   │   ├── mobile.png
│   │   ├── preview-dark.png
│   │   ├── preview-full.png
│   │   └── preview.png
│   ├── data/
│   │   ├── assessment.js
│   │   ├── bank.js
│   │   └── exam.js
│   ├── vendor/
│   │   └── jscpp.bundle.js
│   ├── app.js
│   ├── assessment-exam.css
│   ├── assessment-exam.js
│   ├── assessment-ui.js
│   ├── assessment.css
│   ├── index.html
│   ├── knowledge.md
│   ├── sandbox-worker.js
│   └── styles.css
├── research/
│   ├── text/
│   │   ├── Guide.txt
│   │   ├── 复习一.txt
│   │   ├── 程序设计期中复习.txt
│   │   ├── 第01章.txt
│   │   ├── 第02章.txt
│   │   ├── 第03章.txt
│   │   ├── 第04章 - 3-2.txt
│   │   ├── 第04章-01.txt
│   │   ├── 第04章-02.txt
│   │   ├── 第04章-3.txt
│   │   ├── 第05章 - 1.txt
│   │   ├── 第05章 - 2.txt
│   │   ├── 第七章-类的复用-继承 (1).txt
│   │   ├── 第六章-1.txt
│   │   ├── 第六章-2.1.txt
│   │   ├── 第六章-2.2.txt
│   │   └── 第六章-3.txt
│   ├── emphasis.py
│   ├── extract_archive.py
│   ├── extract_text.py
│   ├── jscpp-smoke.cjs
│   ├── outline.py
│   ├── outline.txt
│   └── showdeck.py
├── scripts/
│   ├── assessment.mjs
│   ├── bank.mjs
│   ├── build.mjs
│   ├── exam.mjs
│   ├── serve.mjs
│   ├── smoke_browser.py
│   ├── smoke_code.py
│   ├── test-assessment-browser.mjs
│   ├── test-assessment.mjs
│   ├── test-bank.mjs
│   ├── test-exam-browser.mjs
│   ├── test-exam.mjs
│   └── validate.mjs
├── src/
│   └── vendor/
│       ├── build.mjs
│       ├── empty-shim.cjs
│       ├── stream-shim.cjs
│       ├── util-shim.cjs
│       └── worker-entry.js
├── .gitignore
├── package-lock.json
├── package.json
└── README.md
```

### 目录职责

| 路径 | 作用 |
| --- | --- |
| `data/knowledge.js` | 7 章信息、46 个知识点（名称、重要程度、来源文件、依据、摘要）与收录边界 |
| `data/questions-a.js` … `questions-e.js` | 填空、单选、多选源题（含答案、可接受写法、解析）；五个分片合计 119 道 |
| `data/code.js` | 13 道代码题的题面、I/O、样例、隐藏测试点、初始模板、参考解答、解析 |
| `data/helpers.js` | 出题辅助校验（统一数据结构） |
| `data/assessment.md` | 《程序设计》期末综合实践考核方案原文（MakerDesk 工坊值守）：11 个分区、46 项知识落点、七日路线、任务书与量规 |
| `data/exam.js` | 在线模拟考核源题（25 题 / 100 分）：5 个模块、填空/单选/多选、3 道 C++ 代码题、4 组测试、参考答案与解析 |
| `scripts/bank.mjs` | 合并题意并分配稳定题号 `q001`…；是构建、校验与测试的唯一入口 |
| `scripts/build.mjs` | 生成 `docs/data/bank.js`、`docs/knowledge.md` 与本 README 的覆盖表、统计、发布树；保留已填写的验收记录 |
| `scripts/assessment.mjs` | 编译综合考核原文：抽取 11 节、知识矩阵、里程碑、交付物、量规、14 条命令与 10 组自测，生成站内数据与原文 Markdown 副本 |
| `scripts/validate.mjs` | 结构校验：题型字段、选项、答案、参考解、测试组、覆盖下限 |
| `scripts/test-bank.mjs` | 用 JSCPP 逐题运行全部参考解与测试点（含隐藏测试点），验证题库自身可解 |
| `scripts/test-assessment.mjs` | 综合考核数据单测：分区、46 项矩阵、角色计数、时间线、量规权重与档次、命令/自测、Markdown 转换及构建产物一致性 |
| `scripts/test-assessment-browser.mjs` | 可选真实浏览器验收：综合考核 11 分区交互、勾选持久化、量规自评、深浅主题和 390×844 移动端；保存实机截图 |
| `scripts/exam.mjs` | 校验并编译在线考核题源，生成 `docs/data/exam.js` |
| `scripts/test-exam.mjs` | 在线考核数据与规则单测：25 题结构、分模块/分题型分值、答案、参考解答、解析与存储键 |
| `scripts/test-exam-browser.mjs` | 可选真实浏览器全流程验收：开始、倒计时、续答、填空/单选/多选、样例自测、AC/WA/CE/TLE/RE、交卷、部分分、自动交卷、成绩解析、再考、移动端与网络/控制台检查 |
| `scripts/serve.mjs` | 零依赖本地静态服务器（正确的 MIME 与端口参数），用于本地预览 |
| `scripts/smoke_browser.py` | 可选真实浏览器冒烟（Python + Playwright + Chromium）：填空、单选、多选、错题本、搜索、知识点、主题与网络/控制台检查；`visual` 模式重拍桌面预览图，`mobile` 模式检查 390×844 抽屉与横向溢出 |
| `scripts/smoke_code.py` | 可选真实浏览器判题验收：逐题提交 13 道参考解并断言 57 个测试点 AC；`outcomes` 模式验证 WA/CE/RE/TLE 与错误提示 |
| `docs/index.html` | 静态入口：侧栏、顶栏、主区、模态框、toast；主题首屏脚本；相对路径加载题库、综合考核数据与两套界面脚本 |
| `docs/styles.css` | 基础设计变量、布局、刷题组件与主题样式；无 Tailwind/字体 CDN |
| `docs/app.js` | 视图路由、渲染、判分、错题本、知识点清单、localStorage、Worker 通信与看门狗；挂载综合考核入口并同步侧栏进度 |
| `docs/assessment.css` | 综合考核专用工作台样式：总览主视觉、粘性分区导航、卡片/路线/量规网格、暗色与移动端适配 |
| `docs/assessment-ui.js` | 综合考核交互：11 分区切换、矩阵筛选搜索、里程碑/交付物/自测勾选、量规自评、独立本机持久化 |
| `docs/assessment-exam.css` | 在线考核桌面/移动/深色样式：开考首屏、答题卡、编辑器、判题进度与成绩报告、逐题回顾 |
| `docs/assessment-exam.js` | 在线考核交互与状态机：90 分钟计时、自动保存/续答、作答、公开样例自测、Worker 判题、按空/按组计分、成绩与逐题解析 |
| `docs/data/exam.js` | 构建生成的在线考核运行数据：`window.EXAM_DATA`（与 `data/exam.js` 同源） |
| `docs/data/assessment.js` | 构建生成的综合考核运行数据：`window.ASSESSMENT_DATA`（与原文同源） |
| `docs/assets/assessment-plan.md` | 可在 GitHub 直接阅读的考核方案全文（站内链接已改写） |
| `docs/sandbox-worker.js` | 浏览器内判题 Worker（JSCPP 调用、输出比对、时限、错误分类、可选内存采样） |
| `docs/vendor/jscpp.bundle.js` | 本地打包的 JSCPP 运行时（MIT），不依赖外网 |
| `docs/data/bank.js` | 构建生成的运行题库：`window.COURSE_DATA` |
| `docs/knowledge.md` | 给阅读/打印的全量知识点清单（构建生成） |
| `docs/assets/` | 站点 favicon、题库/综合考核/在线考核的实机截图（`assessment-*.png`、`exam-*.png`）与原文 Markdown 副本 |
| `src/vendor/` | 用 esbuild 重新打包 JSCPP 的 Worker 入口、三个 CommonJS 依赖 shim 与构建脚本 |
| `research/` | 课程资料抽取文本、逐章提纲、原始材料说明、重点依据脚本、JSCPP 特性验证脚本等过程产物（见下）；本地缓存和解压副本不提交 |

### 题库数据结构速览

```js
// 填空题
{ type: 'fill', kp: 'ch3-pointers', stem: '…', answer: '12', accept: ['…'], explanation: '…' }
// 单选题
{ type: 'single', kp: 'ch5-dynamic', stem: '…', options: ['…', '…', '…', '…'], answer: 'B', explanation: '…' }
// 多选题
{ type: 'multi', kp: 'ch6-oop', stem: '…', options: ['…', '…', '…', '…', '…'], answer: 'ACD', explanation: '…' }
// 代码题
{ type: 'code', kp: 'ch4-recursion', title: '…', stem: '…', input: '…', output: '…',
  samples: [{ input: '…', output: '…' }], tests: [{ input: '…', output: '…' }],
  starter: '#include …', reference: '#include …', explanation: '…' }
```

`chapters` 与 `knowledge` 决定章节/知识点；`scripts/bank.mjs` 合并题目后按顺序分配 `id`（`q001`…`q132`），并根据知识点自动填入 `chapter`。修改题库后运行 `npm run build` 会同步发布数据、覆盖对照表和统计，避免文档与实现数字漂移。

## 本地运行与复现

环境：Node.js 20+（开发环境 Node 24）、npm；运行站点不需要 Python、后端或网络服务（首次 `npm ci` 需下载 npm 依赖）。

```bash
cd cpp-exam-workbench
npm ci                 # 安装 JSCPP / esbuild 等构建依赖
npm run build          # 生成考核数据、题库、知识点清单与 README 统计
npm run check          # 题库结构与覆盖校验
npm run test:bank      # 用 JSCPP 跑 13 道代码题参考解的全部测试点
npm run test:assessment # 综合考核数据结构、量规与原文转换测试
npm run test:exam       # 在线考核 25 题结构、分值、答案与参考解测试
npm run serve          # http://localhost:8080/ ，零依赖本地静态服务
```

- 本地预览请用 `npm run serve` 或任意静态服务器，不要直接双击 `docs/index.html`（`file://` 下 Web Worker 与部分浏览器安全策略会阻止判题）。
- 修改端口：`npm run serve -- --port 8090`。
- 重新打包 JSCPP（通常不需要，已提交 `docs/vendor/jscpp.bundle.js`）：先 `npm ci`，再运行 `npm run build:vendor`，输出直接写入 `docs/vendor/`；入口与原因见 `src/vendor/worker-entry.js` 和 `src/vendor/build.mjs`。
- `npm run test:bank` 验证的是 **参考解答** 而非选手界面；界面的判题由 `docs/sandbox-worker.js` 完成，两者共用同一份测试数据。
- 综合考核的源文件在 `data/assessment.md`；只改原文后运行 `npm run build`（其中包含 `npm run build:assessment`），会同步生成 `docs/data/assessment.js`、`docs/assets/assessment-plan.md`；随后用 `npm run test:assessment` 复核结构与构建产物。页面入口为 <http://localhost:8080/#assessment>。
- `npm run test:assessment` 无需浏览器；若要复核综合考核的真实界面，先让 `npm run serve` 在 8080 运行，再另开终端执行 `npm run test:assessment:ui`。该脚本需要可选依赖 Playwright（本仓库不把它写入运行依赖），可用 `PLAYWRIGHT_CORE` 指定已有模块路径；默认自动寻找 Playwright 缓存的 Chromium，也可用 `PLAYWRIGHT_CHROMIUM_EXECUTABLE` 指定可执行文件；用 `SITE_BASE` 可改为线上地址验收。
- 在线考核题源在 `data/exam.js`，改后运行 `npm run build` 会重新生成 `docs/data/exam.js`；随后运行 `npm run test:exam`。真实浏览器全流程验收先让 `npm run serve` 在 8080 运行，再另开终端运行 `npm run test:exam:ui`（入口为 <http://localhost:8080/#assessment?tab=exam>）；它同样支持 `PLAYWRIGHT_CORE`、`PLAYWRIGHT_CHROMIUM_EXECUTABLE` 与 `SITE_BASE`，并会把桌面/移动/深浅主题截图写到 `docs/assets/exam-*.png`。
- 可选的真实浏览器验收需要 Python 3.10+、`pip install playwright` 与 Chromium。另开终端运行 `npm run serve`，再运行 `npm run test:smoke`；`npm run test:code` 会自行启动临时静态服务，运行 13 题全部 AC，`python scripts/smoke_code.py outcomes` 验证 WA/CE/RE/TLE。脚本优先读取 `PLAYWRIGHT_CHROMIUM_EXECUTABLE`，否则在 Playwright 缓存中寻找已安装的 Chromium。

## 从课程资料到题库：过程与收录边界

1. `research/extract_text.py` 抽取 `D:\\ds_workplace\\程序设计` 中 PPTX、DOCX、PDF 的正文与讲稿（原目录只读，不改动）；`research/extract_archive.py` 解压并检查示例源码 `NeonCourse.zip`。
2. `research/outline.py` 按章输出 `research/outline.txt`（每章页码/幻灯片序与标题）；随后逐章通读并整理为 `data/knowledge.js` 的 46 个知识点；`research/emphasis.py` 统计复习课、指南与课件中的强调信号，作为重要程度依据。
3. 题库按知识点覆盖矩阵出题：先保证重点 ≥3、基础 ≥1，再增加代码题与多选；`scripts/validate.mjs` 是硬门禁。
4. 对每道代码题，先确认 JSCPP 能执行（`research/jscpp-smoke.cjs` 做特性验证），再编写参考解并把全部测试点跑通。与解释器不兼容的题目设计已改写：不考结构体成员、动态数组/链表、STL 或引用传参；排序改用并列数组/二维数组，交换与反转使用函数返回值/指针解引用，删除使用覆盖移动而不是 vector::erase，最大公约数使用迭代循环。

**收录边界（原文摘自站点「覆盖口径」）**：通读范围：程序设计/ 下全部有效课件（含两次复习课件与教师 Guide）、NeonCourse.zip 解压后的全部文本与源码，以及文件元数据。第七章只覆盖资料实际讲到的继承定义、访问控制、构造析构顺序和向上转型；复习课目标页列出但正文未展开的虚函数、多态、纯虚函数与虚继承不列入可考查清单。两个 165 字节的 ~$ 文件是 Office 锁文件，无实际课程内容。

- 这里的「基础」是本复习站给出的相对重要程度（课程资料覆盖但课件/复习课强调较少），**不是指考试不考**；同样要求至少 1 题并给出依据。
- 原始资料中部分演示性、扩展性内容（如虚函数、多态、虚继承、模板、异常、STL 使用）并没有形成课程明确要求，或仅作为名称出现，无法可靠命题；它们被明确列为边界，而不是悄悄省略。若你能提供这部分的老师讲义或明确考试范围，可把它们加入 `data/knowledge.js` 后重新出题并构建。
- 题目均为基于课程概念的原创/改写复习题，不是历年真题原文；题型与难度参考 7 套章节练习、复习课和 Guide。资料目录、抽取文本与提纲保留在 `research/`，每道题的 `kp` 可追溯到知识点来源。

## 部署

站点是纯静态页面：GitHub Pages 可直接从仓库的 `main` 分支 `/docs` 目录发布，不需要 Actions，也不需要后端。

### 一次性设置（网页）

1. 打开 <https://github.com/Hu080608/cpp-exercise> → **Settings** → **Pages**。
2. **Build and deployment** → **Source** 选 **Deploy from a branch**。
3. **Branch** 选 **main**，文件夹选 **/docs**，点 **Save**。
4. 等 1–3 分钟，访问 <https://hu080608.github.io/cpp-exercise/>；首次部署后可在 Actions 页查看 `pages build and deployment` 运行结果。

### 本地首次推送命令（如果仓库尚未初始化/尚无 remote）

```bash
cd cpp-exam-workbench
git init -b main
git add .
git commit -m "feat: add programming final exam review workbench"
git remote add origin https://github.com/Hu080608/cpp-exercise.git
git push -u origin main
```

如果远程已有提交，用 `git pull --rebase origin main` 对齐后再推送，不要强推覆盖他人内容。若本机没有 GitHub 凭据，先 `gh auth login`，或使用带 `repo` 权限的 Personal Access Token 通过 HTTPS 登录；不要将 token 写进仓库。

### 缓存与排障

- 所有运行时请求都是相对路径（`styles.css`、`assessment.css`、`assessment-exam.css`、`data/bank.js`、`data/assessment.js`、`data/exam.js`、`assessment-ui.js`、`assessment-exam.js`、`sandbox-worker.js`、`vendor/jscpp.bundle.js`），因此仓库子路径 `/cpp-exercise/` 下正常；本地根路径 `/` 也正常。
- 页面使用 hash 路由（`#dashboard`、`#bank?...`、`#mistakes`、`#knowledge`、`#assessment`、`#assessment?tab=matrix`、`#assessment?tab=exam`），不依赖服务器重写规则，刷新任意视图都不会 404；在线考核的续答由独立的本机存储键恢复。
- 更新题库后重新运行 `npm run build`，提交 `docs/` 与 README。若浏览器仍加载旧版，请强制刷新或检查 Pages 最近部署是否完成（Pages 对静态资源有缓存）。
- 若样式加载但无题目：检查 `docs/data/bank.js` 是否存在并由 `index.html` 在 `app.js` 之前加载；若代码题无法判题：查看 Network 中 `sandbox-worker.js` 与 `vendor/jscpp.bundle.js` 是否 200（相对路径错误会 404）；先确认通过 HTTP 而不是 `file://` 访问。

## 验收对照

| 要求 | 实现与验证 |
| --- | --- |
| 线上可访问、无 404/致命控制台错误 | GitHub Pages 线上地址由真实浏览器在仓库子路径验收；结果与资源清单见下方「验收记录」 |
| 每个知识点至少 1 题 | 覆盖表 46 行全部有题号；`npm run check` 断言重点 ≥3、基础 ≥1 |
| 重点至少 3 题 | 校验通过；重点共 29 个 |
| 填空/选择/代码可作答判分并显示解析；代码真实判题 | 真实浏览器冒烟覆盖填空正确/错误、单选、多选、错题本；13 道代码参考解在浏览器 Worker 中逐题提交全部 AC；见下方记录 |
| 代码沙箱：编辑、运行/提交、样例、AC/WA/TLE/RE/CE、耗时、错误 | JSCPP + Worker 独立判题；AC 逐点时间、输出比对、错误原文、重试、内存限制说明与实测边界见下方记录；内存为浏览器可选观测值 |
| 综合考核集成进既有复习网页 | 新增独立视图 `#assessment`，保留原四视图；11 分区原文、46 项知识覆盖、路线/交付/自测可勾选、七维量规可自评、状态持久化并以独立 local storage 键隔离；桌面、移动与深浅主题真实浏览器验收见下 |
| 在线考核：同一个网页内完成题目 + 答题 + 评判全流程 | `#assessment?tab=exam`：25 题 / 100 分 / 90 分钟；客观题与三道 C++ 代码题作答、代码公开样例自测、整卷提交、Worker 判题、AC/WA/TLE/RE/CE、分数与每题解析；续答、部分分、自动交卷、历史成绩、再考与移动端真实浏览器验收见下 |
| 全部文件在同一文件夹且结构清晰 | 本 README「项目结构」；`git ls-files` 可复核 |
| README 含结构、覆盖表、统计、运行与线上链接 | 本文件由 `scripts/build.mjs` 生成 |

### 验收记录

**在线模拟考核上线验收：2026-12-30 17:27（UTC+8）· 已通过**

- **本次发布**：`a407c871371ee9a0c84427beeacc862a5848148b` 已推送 `origin/main`；GitHub Pages 对该提交的构建状态为 `built`（UTC 09:26:02）。原复习页与综合考核保持可用；在线考核直达 <https://hu080608.github.io/cpp-exercise/#assessment?tab=exam>，也可从 <https://hu080608.github.io/cpp-exercise/#assessment> 的「进入在线考核」进入。
- **全流程已可交付**：考核入口、90 分钟倒计时、25 题答题卡与标记待查、填空题 / 单选 / 多选作答、自动保存与刷新续答、3 道 C++ 编辑器、公开样例自测、整卷提交、Worker 判题、总分 / 分模块得分 / 历史成绩、逐题作答对照与解析、错题自动展开、再考一次，全部在网页内完成。`#assessment?tab=exam` 是「码上过」原有单页应用的一部分，不跳转第三方 OJ，不需要后端或登录。
- **本地最终回归**：最终构建后 `npm.cmd run build`、`npm.cmd run check`、`npm.cmd run test:exam`、`npm.cmd run test:assessment`、`npm.cmd run test:bank` 全部通过。原 46 个知识点（重点 29 / 基础 17）、132 题（填空 51 / 单选 63 / 多选 5 / 代码 13）与 13 道代码参考解 57/57 测试点无回退；在线卷为 25 题 / 100 分 / 5 个必修模块 / 90 分钟（填空 8、单选 9、多选 5、代码 3），46/46 知识点全覆盖，3 道编程题参考解各 4/4 测试点通过。
- **线上真实浏览器验收**：对实际 GitHub Pages 地址设置 `SITE_BASE=https://hu080608.github.io/cpp-exercise/`，用无头 Chromium 1440×1000 与 390×844 走完全部 18 项断言并通过。全对答卷客观题全对、3 道 C++ 共 12/12 隐藏测试点 AC、总分 100（优秀）；混合答卷得 10 分（客观题按空给分、代码按测试组给分，未答 / 错答 / 代码 WA / TLE 结算正确）；倒计时归零自动交卷；刷新后答案、当前题、标记与剩余时间保留；再考后清空本轮作答并重新开始计时；错题默认展开，参考答案与解析可查。
- **判题结果与限制**：线上真实自测出现 AC、WA、CE、TLE、RE 并显示解释器错误或差异提示；TLE 由 Worker 与看门狗终止，不冻结页面。实际耗时以毫秒显示；内存栏由浏览器可选的 `performance.memory` 提供，本次无头 Chromium Worker 未暴露该 API，故页面如实显示「N/A / 未暴露」，不伪造读数，并在线考核规则中说明 JSCPP 是 C++ 解释器、非完整 g++、无硬性内存上限，建议使用题面描述的语法子集。参考解已避开 `std::` 限定，使用 `using namespace std;`。
- **线上资源与控制台**：页面及全部相对路径资源通过 `https://hu080608.github.io/cpp-exercise/` 子路径返回 HTTP 200（`index.html` 1,734 B、`assessment-exam.js` 58,856 B、`assessment-exam.css` 56,052 B、`data/exam.js` 39,690 B、`assessment-exam-entry.png` 223,345 B）。桌面、移动端、浅色、深色及自动交卷路径均无 HTTP 4xx/5xx、失败请求、控制台错误或页面异常；390×844 下首页 / 填空题 / 编程题无页面级横向溢出，答题卡 25 题完整，编辑器在自身区域滚动。
- **界面快照**：`docs/assets/exam-landing.png`、`exam-landing-dark.png`、`exam-running-fill.png`、`exam-running-code.png`、`exam-code-selftest.png`、`exam-result.png`、`exam-result-dark.png`、`exam-review-correct.png`、`exam-review-wrong.png`、`exam-mobile-landing.png`、`exam-mobile-fill.png`、`exam-mobile-code.png` 及 `assessment-exam-entry.png` 均为真实浏览器截图；在线验收后保存的截图与本地最终版一致。
- **重复验收**：服务端与数据检查运行 `npm.cmd run build && npm.cmd run check && npm.cmd run test:exam && npm.cmd run test:assessment && npm.cmd run test:bank`；浏览器验收先启动 `npm.cmd run serve`，另开终端安装可选 Playwright 后运行 `npm.cmd run test:exam:ui`（或直接将 `SITE_BASE` 指向线上地址）。设置 `PLAYWRIGHT_CORE` 与 `PLAYWRIGHT_CHROMIUM_EXECUTABLE` 可复用本机已有 Playwright 和 Chromium。

**综合考核集成上线验收：2026-12-30 16:33（UTC+8）· 已通过**

- **本次发布**：在原有「码上过」上新增综合考核视图，提交 `3bdb7ca7af6f22eb2fe24abd87e9da2ab61cf34a` 已推送 `origin/main`；GitHub Pages 对该提交的构建状态为 `built`（UTC 08:32:43）。原复习题库入口 <https://hu080608.github.io/cpp-exercise/> 保持可用，综合考核直达 <https://hu080608.github.io/cpp-exercise/#assessment>。
- **集成范围**：侧栏和首页 Hero 增加综合考核入口，原总览 / 题库 / 错题本 / 知识清单四视图保留。考核视图含 11 个原文分区、46 个知识落点（核心必用 28 / 支撑性使用 14 / 延伸挑战 4）、5 个里程碑（建议 280 分钟）、D1–D7 交付物、T01–T10 自测矩阵、R1–R7 共 21 档的量规自评。原文逐章切换；矩阵支持关键词、角色筛选并回链题库；路线 / 交付 / 自测可逐项勾选，量规可逐维选择；状态以独立的 `cpp-exam-assessment-v1` 保存在本机。
- **本地回归（最终构建后）**：`npm run build`、`npm run check`、`npm run test:assessment`、`npm run test:bank` 均通过；原 46 个知识点（重点 29 / 基础 17）、132 题（填空 51 / 单选 63 / 多选 5 / 代码 13）和 13 道代码参考解 57 个测试点无回退。浏览器脚本完成 13 组断言：入口、总览、11 章原文、旧路由、矩阵筛选与空态、里程碑、交付物、自测清单、量规改分、刷新持久化、深浅主题、重置隔离、390×844 移动布局。
- **线上实机验收**：设置 `SITE_BASE=https://hu080608.github.io/cpp-exercise/` 后，用无头 Chromium 对 GitHub Pages 实际地址重跑全部 13 组 UI 断言并通过；考核入口出现在侧栏与首页 Hero，11 个分区切换正常，无 HTTP 4xx/5xx、失败请求、控制台错误或页面异常。移动端 11 个分区均无页面级横向溢出，侧栏抽屉可打开 / Esc 收起，宽表格与代码块在自身容器内滚动。
- **线上资源**：`index.html`、`assessment.css`（53,530 字符）、`assessment-ui.js`（34,034 字符）、`data/assessment.js`（85,354 字符）、`assets/assessment-plan.md` 与考核截图均从仓库子路径返回 `HTTP 200`；入口带考核标识，关键样式 / 交互 / 数据包含预期内容。新资源全部以相对路径加载，不依赖服务器 rewrite。
- **交互与保存实测**：角色筛选计数为 28 / 14 / 4 / 46，「继承」检索命中 1 项；勾选 M1、D1、T01 后进度实时变化；R1 从「优秀」改为「合格」时自评从 10 分改为 8 分。刷新后勾选、档位、总览进度条及侧栏完成率（4/29 ≈ 14%）保留；重置刷题记录后，考核勾选与自评完整保留。
- **界面快照**：`docs/assets/assessment-overview.png`、`assessment-matrix.png`、`assessment-milestones.png`、`assessment-rubric.png`、`assessment-dark.png` 及 `assessment-mobile*.png` 为真实浏览器截图（1440×1000 与 390×844）；深浅主题共用现有设计变量，粘性标签导航在长页面中保持可用。
- **重复验收**：`npm run build && npm run check && npm run test:bank && npm run test:assessment`；另开终端 `npm run serve` 后在 http://127.0.0.1:8080/ 执行 `npm run test:assessment:ui`。该 UI 脚本是可选开发验收，需 Playwright 与 Chromium（不在运行依赖内）；线上复核时设置 `SITE_BASE` 即可。

**线上部署与最终验收：2026-12-30 15:28（UTC+8）· 已通过**

- **发布**：仓库 <https://github.com/Hu080608/cpp-exercise> 的 `main` 分支 `/docs` 目录（Deploy from a branch），GitHub Pages API 状态 `built`；已发布提交 `6befcd011f85f5767f99868a5c288db4be08ce60`。线上入口为 <https://hu080608.github.io/cpp-exercise/>，主文档 `HTTP 200`，标题「码上过 · 程序设计期末复习工作台」。
- **内容覆盖**：`npm run check` 通过——7 章、46 个知识点（重点 29 / 基础 17），132 题（填空 51 / 单选 63 / 多选 5 / 代码 13）；29 个重点逐点 ≥3 题，17 个基础逐点 ≥1 题，46/46 有题号映射。详见上方覆盖表。
- **参考解**：`npm run test:bank` 在 Node + JSCPP 中运行 13 道代码题的参考解答，57/57 个测试点通过；每题均有题面、I/O 说明、样例、参考答案、解析和隐藏测试点。
- **线上三类题互动**：对 GitHub Pages 子路径运行真实 Chromium（Playwright 缓存的 Chromium 1248，1440×1000）——填空 `q001` 错答→错题记录/解析→重做正确（含空白规范化）；单选 `q002` 点击判分与解析；多选 `q115` 少选判错，补齐后判对；搜索「指针」返回 28 道题，题型/章节/状态筛选、URL 状态、错题本、知识点清单 46 卡/7 章/132 题号、浅色→深色主题均通过。仪表板显示 `2 / 67% / 1`（已答/正确率/待订正），刷新后 `localStorage` 数据仍在。
- **线上真实判题**：同一线上地址逐题填入参考解，通过页面「提交判题」在浏览器 Worker 中执行，`q120`–`q132` 共 13 题、57 个测试点全部 AC；页面逐点显示耗时，单题总耗时约 18–30 ms，刷新后仪表板「代码题答对」为 13。不是预先放好的结果，测试实际加载了线上 `sandbox-worker.js` 与 `jscpp.bundle.js`。
- **线上判题边界**：对 `q120` 分别提交错解、语法错误、`return 1` 抛出运行错误和 `while (true) {}` 死循环，页面分别真实返回 **WA**（通过 1/5 点、样例差异与正确输出 15 对照）、**CE**（编译错误）、**RE**（运行错误）和 **TLE**（约 6013 ms；5 个测试点的总预算 6 s，单点约 1.2 s 后终止），且都有错误提示或判题摘要。Worker 可被终止并重建，之后继续判题。
- **沙箱能力边界**：JSCPP 是 JavaScript 中的 C++ 解释器，支持本课程范围内的基本 C++ 语法/标准库；不覆盖完整 GCC 扩展、链接、复杂模板/STL 等，不能编译为原生机器码，也不应提交恶意或超大规模代码。运行时限由 Worker 终止机制保障；**内存**仅在 Worker 暴露 `performance.memory` 时显示 JS 堆增量，本次实测 Chromium Worker 不提供该 API，因此界面在内存栏诚实显示「—（此浏览器未提供）」并在沙箱说明中注明，不伪造数值，也没有硬性内存上限。详见上文「判题与安全」。
- **线上网络与控制台**：在仓库子路径首页及全套交互中，真实浏览器未出现 HTTP 4xx/5xx、失败请求、页面 JS 异常或 `console.error`。主文档与关键静态资源均为 `HTTP 200`：`index.html` 1370 B、`styles.css` 55,575 B、`app.js` 70,413 B、`data/bank.js` 99,610 B、`vendor/jscpp.bundle.js` 401,637 B、`sandbox-worker.js` 4,165 B、`assets/favicon.svg` 354 B（GitHub Pages 返回的压缩传输前大小）。
- **手机端（本地同构建）**：`python scripts/smoke_browser.py mobile` 通过 390×844 实机视口：首页无横向溢出（页面 `scrollWidth` 溢出 0 px），菜单按钮打开侧边抽屉、点击导航后抽屉关闭，题库和代码题正常渲染，代码编辑区在自身容器内横向滚动；预览见 `docs/assets/mobile.png`、`mobile-menu.png`、`mobile-code.png`。
- **可重复验收**：`npm run build && npm run check && npm run test:bank`，然后 `npm run serve`，另开终端 `python scripts/smoke_browser.py && python scripts/smoke_code.py && python scripts/smoke_code.py outcomes`（本地）；设置 `SITE_BASE=https://hu080608.github.io/cpp-exercise/` 后可对线上重复前两条浏览器验收脚本。

## 许可与致谢

- 题库与站点代码：为本项目原创整理，供课程复习使用。
- [JSCPP](https://github.com/frank-weigel/JSCPP)（MIT License）：C++ 解释器运行时，本地打包，未修改其语义。
- 课程资料版权归原授课教师/课程团队所有；本项目只引用少量必要事实与概念用于学习，不转载整份课件。

---

*Generated by `scripts/build.mjs` · 码上过 / FINAL REVIEW LAB · 无后端 · 本地优先*
