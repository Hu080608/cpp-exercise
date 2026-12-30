# 《程序设计》期末综合实践考核方案

**项目代号：MakerDesk／工坊值守**　　**考核方式：单人闭卷式项目开发 + 代码答辩**　　**建议投入：不超过 5 小时**

> **知识点口径。** 本方案以课程 `程序设计` 全部有效资料整理出的 **46 个知识点（7 章，29 个课程重点、17 个基础点）** 为清单，逐项沿用 [课程知识点清单](../cpp-exam-workbench/docs/knowledge.md) 的名称与边界。第七章只考资料实际讲授的继承声明、访问控制、构造析构顺序、向上转型与对象切片；不要求虚函数、多态、纯虚函数或虚继承，不把资料未展开的内容偷渡进考核。46 项之外的能力只作为可选加分，不替代任何一项。
>
> **“重要程度”在本方案中指项目中的使用角色，不等同于课程的“重点/基础”。** `核心必用`＝不做就无法形成主要业务或不能满足核心验收；`支撑性使用`＝支撑输入输出、格式、边界与证据链，必须有实际落点；`延伸挑战`＝难度较高，但**同样是必做项，不是选做**，教师须在 starter 中给接口或示例。全部 46 项均为必修覆盖，另设的加分项不计入 100%。

## 一、项目概述

### 1. 名称与真实场景

**MakerDesk：校园创客空间离线工具借还终端。** 某高校创客空间有示波器、万用表、热风枪等公用工具，目前靠纸本登记。值班学生需要在一台离线的 C++ 命令行终端上完成：查工具、核验借用资格、登记借出与归还、计算逾期滞纳金、纠正误操作，以及交班时核对当班变化。工具可以借给谁、能借多久、何时开始收费均由明确规则决定；纸本无法自动核验，也容易在误登记后对不上账。

学员扮演单人开发者，交付一个能真实处理命令流的 C++11 命令行程式。项目不是刷题集：所有语言点都服务于这条 “建档 → 目录 → 借还 → 回滚 → 交班” 的业务闭环，最后以同一套数据和命令流验收。

### 2. 要解决的问题

| 真实痛点 | 系统必须给出的可检验结果 |
| --- | --- |
| 值班人员不知道谁能借、还能借几件 | 从数据文件加载 `Member`/`StudentMember` 的权限位、年级、专业和额度；不合规请求返回稳定错误码，且不改变账目 |
| 工具种类和借期不同，逾期费容易算错 | 工具有类别、日滞纳金、可借天数、校准月数/重量；按 `到期日`、`s` 派生的宽限天数逐日累加，金额以整数分存储、保留两位小数 |
| 前后两步误操作造成账实不符 | 以单向链表记录借还流水；`undo` 精确恢复工具、会员、全局在借数和欠费，并保留质数小票序列不倒退 |
| 工具借出后目录变化，查错或用错旧地址 | 使用按 ID 有序的动态数组、递归二分查找；扩容后不保留指向旧数组元素的长期指针；历史结点存 ID，不存 `Tool*` |
| 交班时想确认当班改了哪些工具 | 开班时深拷贝 `Inventory` 作为基线，`reconcile` 比较基线与现值，只报告被改变或移出目录的工具 |
| 规则多、证据散，无法判断是否真正掌握 | 46 项知识逐条规定落点，公开命令契约、个人化 seed、可重复的验收脚本、代码答辩和现场更改 |

### 3. 核心交付物一览

1. `src/`、`include/` 下的多文件 C++11 源码和可复现的构建入口；
2. 可执行 `bin/makerdesk`（Windows 为 `bin/makerdesk.exe`），支持规定的全部命令；
3. 至少 10 组可重复测试和实际运行证据，含成功、业务拒绝、边界、内存/拷贝验证；
4. `docs/design.md`（含借还/撤销流程图、结构说明、46 项逐条证据锚点）与 `docs/defense.md`（独立完成说明、答辩题、现场更改记录）；
5. 个人 `seed.txt` 对应的运行输出、工时记录，以及一次 8–10 分钟代码答辩。

## 二、能力考察目标

最终不是问“记住没有”，而是看学员能否在陌生数据上把规则变成正确、可解释、可维护的程序。

| 能力簇 | 对应知识点（清单编号见 §三） | 到合格线时，学员应能…… |
| --- | --- | --- |
| A. 表示与交互 | 01–10 | 选对类型和进制表示；用位权限控制业务；用 C++ 流和格式控制读入命令、输出可解析的凭据；正确处理整数除法、自增、短路和左右值 |
| B. 控制与函数抽象 | 11–24 | 用分支、`switch`、循环、`break/continue` 精确实现规则顺序；把校验、计费、查找、排序、打印拆成函数；正确使用引用/指针出参、递归、`static`/`extern`、默认参数、重载、函数指针与 Lambda |
| C. 数据组织与内存 | 25–36 | 自己维护动态 `Tool` 数组的容量、有效长度与所有权；实现选择排序、冒泡排序、递归二分与线性查找；用单向链表追加、遍历、尾删；做深拷贝，管理 `new[]/delete[]`、`new/delete` 与字符串边界 |
| D. 对象建模与复用 | 37–46 | 用类封装不变量；正确写构造/析构、`this`、`const` 成员、静态成员与友元；实现 `StudentMember : public Member` 并按基类引用使用；说清构造顺序和按值切割的后果 |
| E. 工程与验证 | 全清单 | 用模块边界组织程序；让小数据集逐条可复算；用测试和 ASan/编译警告定位问题；把每个知识点定位到实际代码或证据 |
| F. 独立与迁移 | 全清单 | 不看讲义解释自己的状态转移；在教师改变 seed 或加入新工具后 5 分钟内重编译并得到正确新结果；不硬编码参考输出 |

**能力达标的外部表现：**8–10 分钟答辩中，能对任意 6 个随机抽取的检查点说明“哪一行、为什么这样写、改一个条件会破坏什么”；并在限定时间内完成至少两项现场改动（换 seed 后重算、加入一件新工具并走借还、或将一个拒绝码改为正确的先后顺序）。

## 三、知识点覆盖度矩阵

> 下表 46 行与知识清单逐一同名、同序。`M1`–`M5` 定义见 §四。所有“延伸挑战”均为必做；允许更多实现方式，但须同时满足 §六 中对应可检验标准。

| # | 知识点 | 使用环节 | 使用方式（具体落点／如何被用到） | 重要程度 |
| ---: | --- | --- | --- | --- |
| 01 | 计算机数制与数据表示 | M2/M3 | 权限按位存为无符号整数，`who` 同时输出十进制、8 位二进制与两位十六进制；金额用整数分而非浮点；报告解释负数补码/有符号边界，避免溢出 | 支撑性使用 |
| 02 | 程序设计范式与语言处理 | M1/M5 | 以编译型 C++11 实现；采用“数据类 + 过程式规则函数”的混合范式；设计说明比较编译/解释、面向过程/对象在本项目中的分工 | 支撑性使用 |
| 03 | 程序设计过程、流程图与结构化 | M1/M5 | 把借出、归还、撤销画成含输入/判断/处理/输出的流程图；代码以顺序、选择、循环三种结构实现；测试驱动修正 | 支撑性使用 |
| 04 | 词法基础：标识符、关键字与字面量 | M1/M3 | 合法 C++ 标识符与类型字面量命名；命令、错误码用字符串字面量；`'\n'`、`'\0'`、字符判断和 `0x`/二进制输出出现在解析与显示中 | 支撑性使用 |
| 05 | 基本数据类型与变量定义 | M1/M3 | `char[]` 存 ID/名称/备注，`unsigned` 存 flags，整数分存金额，`bool` 存可用性，`int` 存计数，`double` 存重量并显式转换；成员先定义后使用，`const` 限定只读 | 核心必用 |
| 06 | 流式输入输出与格式控制 | M1/M3/M5 | `cin` 读数据与命令、`getline` 读 `memo` 文本，`cout` 输出键值记录；`setw`/`fixed`/`setprecision(2)` 输出金额和对齐；`endl` /缓冲刷新保证记录完整 | 核心必用 |
| 07 | 算术、自增与类型转换 | M3 | `dueDay=currentDay+loanDays`；前后自增维护计数和收据；`s%2`、`s%3`；分→元除以 `100.0`、整数除法和浮点显示显式区分；处理负数宽限差不超过零 | 核心必用 |
| 08 | 关系、逻辑、短路与求值顺序 | M3 | 资格判断组合“状态可用、未欠费、未达额度、有权限”；先判断指针/索引有效再解引用；用 `?:` 选择提示、用逗号表达式维护多重循环下标；拒绝路径不依赖副作用顺序 | 核心必用 |
| 09 | 位运算及其优先级 | M2/M3 | 权限枚举用 `1u<<0…3`；`flags & PERM_BORROW`、按位或构造显示；`who` 用移位/掩码输出 8 位二进制；不得把位判断写成赋值或忽略优先级 | 核心必用 |
| 10 | 左值、右值与赋值表达式 | M2/M3 | `Inventory::append` 返回 `*this` 支持链式调用；`at()` 返回引用以修改状态；赋值表达式的结果继续参与逻辑；ELSE=IF 误写与非法左值在改错记录中说明 | 支撑性使用 |
| 11 | if / else 与悬空 else | M3/M5 | 借出/归还的嵌套拒绝规则用花括号显式作用域；测试“有权限但已欠费”“有权限但超额度”“工具不可借”分别命中正确错误码，证明 `else` 未错配 | 核心必用 |
| 12 | switch 与 case 穿透 | M1/M3/M4 | 将命令或排序键映射为枚举后用 `switch` 分派；`help` 与别名 `?`、`quit` 与别名 `exit` 共用相邻 `case` 分支（合法穿透），各逻辑分支尾部 `break`；`default` 处理非法枚举/未知命令 | 核心必用 |
| 13 | while、do-while 与 for 循环 | M1/M3/M5 | `while` 扫描成员/工具；`do…while` 或等价的输入循环直到 `quit/EOF`；`for` 遍历数组、逐日计费、逐位输出；循环变量和边界可逐轮手算 | 核心必用 |
| 14 | break、continue 与 goto | M3/M5 | 输入校验失败用 `continue` 跳过本条；查找命中及时 `break`；答辩说明 `goto` 不能绕过带初始化变量进入其作用域，以及本项目为何不用 `goto` 组织结构（禁止为凑点引入） | 支撑性使用 |
| 15 | 枚举、素数判定与迭代算法 | M3/M4 | 用枚举候选数 + 试除到平方根（只试 2 和奇数）实现 `nextReceiptPrime()`；每张借/还小票取下一个未用质数；逾期计费按天迭代累加；撤销逐笔逆推而不是重跑 | 核心必用 |
| 16 | 函数定义、声明与值传递 | M1/M5 | 头文件给原型、源文件定义，多文件可独立编译；小函数完成校验/计费/输出；值形参只读不改外部对象；按值传对象会切片或复制（区分两类效果） | 核心必用 |
| 17 | 引用参数、地址传递与返回引用 | M2/M3 | `findMember(..., int& outIndex)` 用引用回传位置；`grow(Tool**…, int& capacity…)` 与输出参数改调用方状态；`at()` 返回元素引用；排序 swap 同时用引用/指针版本；不返回局部变量引用 | 核心必用 |
| 18 | 递归、递归出口与调用开销 | M2/M3 | 递归二分查找工具 ID，空区间为出口并返回 `-1`；递归倒序打印最近 `k` 条流水，`k==0` 或空结点为出口；答辩估算两处递归深度/调用次数 | 核心必用 |
| 19 | 作用域、static 局部变量与 extern | M3/M4 | `nextReceiptPrime()` 内 `static` 候选值只初始化一次，跨调用保留且撤销不倒退；`extern int g_activeLoans` 定义于一个 `.cpp`、在流水模块声明使用，借还/撤销同步维护；说明块作用域变量遮蔽 | 核心必用 |
| 20 | 宏、inline 与默认参数 | M1/M4 | 函数式宏（如 `ARRAY_COUNT(a)` / `MAX(a,b)`）用于真正的数组或简单左值并加足括号；`inline` 小校验/取最大函数；`recent(int k=3)` 的默认参数；说明带副作用实参重复求值风险 | 支撑性使用 |
| 21 | 函数重载与实参匹配 | M4/M5 | `printRecord(const Tool&)` 与 `printRecord(const Member&)`（或等价的重载）按实参静态类型选择；一个重载用于目录/会员输出，另一个用于流水/排名输出；说明仅返回类型不同不能重载 | 支撑性使用 |
| 22 | 函数指针、回调与 Lambda | M2/M4 | 选择排序接收 `bool (*less)(const Tool&, const Tool&)`，传 `byName`/`byFine` 回调；`stats` 用带 `[currentDay]` 捕获的 Lambda 判定逾期并计数；可用无捕获 Lambda 转函数指针（加分：`mutable`） | 延伸挑战（必做） |
| 23 | 命名空间、auto、范围 for 与新式初始化 | M1/M5 | 用命名空间收纳格式化/策略工具或 `using std::cout`；`auto` 推导 Lambda/指针类型；范围 `for` 遍历静态命令表或排名数组；`int x{}`、聚合体花括号初始化，避免窄化 | 支撑性使用 |
| 24 | new / delete 与动态对象生命周期 | M1/M4/M5 | `Inventory` 缓冲区 `new[]` 申请、搬移、`delete[]` 释放；流水结点 `new Node`/`delete`；构造/拷贝/析构配对；ASan 下无泄漏、双重释放和悬空访问（加分：`new(nothrow)` 失败处理） | 核心必用 |
| 25 | 一维数组、遍历与插入删除 | M1/M2 | `Inventory` 以原始连续数组存 `Tool`；装载 append、`removeAt` 左移补位，遍历统计；容量与长度分离（`capacity≥size`），明确下标 `0..size-1` | 核心必用 |
| 26 | 冒泡排序与选择排序 | M2/M4 | 装载后选择排序按 ID 升序；`catalog name/fine` 对 `Tool*` 视图做带比较回调的选择排序；`stats` 对会员在借数用带 `swapped` 提前退出的冒泡排序，按在借数降序、ID 升序打破平局 | 核心必用 |
| 27 | 数组形参退化与二维数组传参 | M2/M4/M5 | 排序/查找自由函数形参写 `Tool arr[]` 或 `Tool* arr`，显式传长度；自检记录 `sizeof(arr)` 在调用方和函数内不同；统计矩阵以 `int (*counts)[3]` 传递并在说明中解释列数不可省 | 支撑性使用 |
| 28 | C 风格字符串 | M1/M3/M5 | `char id[8]/name[32]/note[128]`；`strcpy` 构造与赋值、`strcmp` 查询/排序、`strlen` 长度校验、`strcat` 拼显示标签；`getline` 读取带空格的 `memo` 并处理残留换行；所有字符串以 `\\0` 结束 | 核心必用 |
| 29 | 枚举、联合体与内存对齐 | M1/M4 | `enum ToolCategory { INSTRUMENT, HANDTOOL }` 与 `enum ToolState`；`struct ToolSpec` 含带标签 union：仪器读 `calibrationMonths`（int），工具读 `weightKg`（double）；`catalog`/说明按标签只访问活跃成员，设计文档报告真实编译器的 `sizeof` 与对齐观察 | 延伸挑战（必做） |
| 30 | 结构体与结构体数组 | M1/M4 | 定义 `Tool`、`StudentMember`、流水结点需要的快照、`RankRow` 等结构；用 `.` 和 `->` 访问；`Tool` 结构数组由 `Inventory` 持有并整体搬移；临时 `RankRow` 数组交给冒泡排序 | 核心必用 |
| 31 | 指针、指针算术与数组访问 | M2/M4 | 用 `p=a+i`、`*(p+j)`、`p[i]` 遍历动态数组；在递归二分中用 `left/right` 下标并说明 `mid=(left+right)/2`；指针相减用于容量边界自检；释放后不访问、解引用前判空 | 核心必用 |
| 32 | const 与指针：常量指针、指针常量 | M2/M4/M5 | 查询返回 `const Tool*`/`const Tool&`；修改路径用 `Tool*`；排序时以 `Tool* const base = data;` 固定基址（指针本身只读、元素可改）；答辩区分 `const int *p`、`int *const p`、`const int *const p` 及 const 引用 | 支撑性使用 |
| 33 | 动态数组、扩容与内存管理 | M1/M4 | `grow` 按不足则翻倍：`new Tool[newCap]`→逐个复制/搬移→`delete[] old`→写回新指针和容量；扩容后成员/工具通过 ID 重新查找，不保存旧数组指针；容量随外部工具数增长 | 核心必用 |
| 34 | 单链表与经典链表操作 | M3/M4 | `History` 用 `Node { Record rec; Node* next; }` 维护 `head/tail/count`；尾插登记流水、遍历正序 `log`、尾删配合 `undo` 释放结点、`memo` 改尾结点；递归倒序 `recent` 不修改链；析构遍历释放全部结点 | 核心必用 |
| 35 | 顺序查找与二分查找 | M2/M3 | 会员按 ID 顺序查找并用 `int&` 返回下标；工具按 ID 排序后用递归二分查找，定位借还/退役目标；借还入口与目录排序后不破坏有序性；不存在的 ID 返回明确错误 | 核心必用 |
| 36 | 二级指针、指针数组与数组指针 | M1/M4 | 扩容辅助函数用 `Tool**` 修改拥有者指针；`Tool* view[MAX]` 是指针数组，供目录按名/按费排序不改主数组；`int counts[2][3]` 的行地址存入 `int (*row)[3]` 传入报告函数，三者均须实际使用 | 延伸挑战（必做） |
| 37 | 面向对象、抽象封装与类的基本认识 | M1/M4 | `Inventory` 封装缓冲区不变量，`History` 封装链表，`Member/StudentMember` 封装人员数据；公开接口、隐藏数据和释放逻辑；说明组合（Inventory has-a Tool、History has-a Node）与内聚 | 核心必用 |
| 38 | 类的访问控制、对象与 this 指针 | M1/M3/M4 | `Inventory` 数据成员 `private`，修改只能经 `append/removeAt/at`；`append` 末尾 `return *this;` 支持链式装载；构造函数中用 `this` 区分成员与形参；`class` 默认私有与 `struct` 默认可访问性的区别纳入答辩 | 核心必用 |
| 39 | 构造函数、初始化列表与析构顺序 | M1/M4/M5 | `Inventory` 初始化列表设定指针/长度/容量并增加活对象计数；`StudentMember` 初始化列表先调用 `Member(...)`，再初始化 grade/major；答辩能写出基类→派生类、成员按声明顺序及反向析构顺序 | 核心必用 |
| 40 | 拷贝构造与深拷贝 | M4/M5 | `Inventory baseline=inventory;` 调用自定义拷贝构造，为新缓冲区 `new Tool[capacity]` 逐元素复制；随后改动 `inventory` 时 `baseline` 保持不变，使 `reconcile` 真能找差异；无二次释放，支持 `const` 只读基线 | 核心必用 |
| 41 | 常成员函数与常对象 | M2/M4/M5 | `size()/capacity()/at() const`、`const Tool& at(...) const` 与修改重载配套；`const Inventory& baseline` 只能调用 const 接口；const 对象不能调用修改函数；`const StudentMember&` 的只读查询 | 支撑性使用 |
| 42 | 静态数据成员与静态成员函数 | M4/M5 | `static int Inventory::liveCount` 在类外定义；构造 +1、拷贝构造 +1、析构 −1；`static int liveInventories()` 返回其值；`stats` 的正常时刻输出 `liveInventories=2`（基线与当前）；解释静态函数无 `this` | 支撑性使用 |
| 43 | 友元、类接口与软件复用 | M4 | `friend int compareInventories(const Inventory&, const Inventory&, char ids[][8]);` 读取两个 `Inventory` 的私有缓冲区，作为 `reconcile` 的比较核心；说明友元不是成员、具有单向性，为什么不把 `data` 公开 | 支撑性使用 |
| 44 | 继承、派生类定义与访问控制 | M1/M4/M5 | `class StudentMember : public Member`；基类把 ID/姓名/flags/在借数/欠费放 `protected`，派生类增加 grade/major 并经基类构造初始化；`hasPermission(const Member&, bit)`/打印只读基类部分时把派生对象绑定到 `Member&`；不用 virtual | 核心必用 |
| 45 | 派生类构造与析构的顺序 | M4/M5 | 每个 `StudentMember` 的创建自然执行 `Member` 再 `StudentMember`，销毁相反；用 `oo-trace` 自测/答辩卡记录真实调用顺序，并说明基类构造早于派生类构造体；不得靠声明顺序碰巧成立 | 核心必用 |
| 46 | 基类指针/引用、向上转型与对象切片 | M4/M5 | 正常接口按 `const Member&` 或 `Member*` 使用派生对象，不按值传基类对象；`oo-slice` 诊断以同一个 `StudentMember` 比较 `sizeof`、绑定基类引用与按值复制后的信息，说明值和 grade/major 被切掉；`reconcile` 的深拷贝与切片不同，说明两者差别 | 延伸挑战（必做） |

**覆盖结论：46／46 行，核心必用 28 项、支撑性使用 14 项、延伸挑战（必做）4 项。**其中第 45/46 项的运行时观测由 `tests/oo_probe` 或 `docs/defense.md` 中的可复现实验给出；第 28 项的 `getline` 只用于不按空白分词的 `memo` 文本，数字/ID 仍用 `>>`。

## 四、项目阶段与里程碑

总预算 **300 分钟**，计划工时 **280 分钟**，预留 20 分钟用于编译环境或一个未预料边界。下表是累计时间检查点；建议日历周期 7 天，可分 2–3 次完成，但累计实操不超过 5 小时。每个里程碑先交“可运行的小垂直切片”，再做下一层，不能最后一次性集成。建议以 Git 提交/标签 M1–M5 留存快照；不使用 Git 时存每阶段目录副本并记入 `worklog.md`。

| 里程碑（累计结束点） | 建议用时 | 任务与递进点 | 必须能展示的产出物（硬门槛） |
| --- | ---: | --- | --- |
| **M1 建档 · 50 min** | 50 | 读契约与 starter；建立 `models.h` 类型/enum/union；实现 `Inventory` 构造、append 链式调用、`grow`（二级指针）、`removeAt`、析构与活对象计数；从文件装工具/会员，处理 `quit`、`EOF`。此阶段只求数据进得来、内存释放对 | 源码可 `-std=c++11 -Wall -Wextra -pedantic` 编译；公开 fixture 输出 `READY tools=4 members=4 quota=2 grace=1`（seed=2026）；在只有 2 个工具时追加到 4 件会触发扩容；`who S001` 与 `catalog id` 可显示；提交 M1 快照 |
| **M2 目录与核验 · 95 min** | 45 | 实现成员线性查找、工具选择排序后递归二分；`catalog name/fine` 用函数指针回调的选择排序和 `Tool*` 视图；位掩码、格式化金额、flags 二进制/十六进制；给所有查询加错误码。先不涉及借还状态变化 | `catalog id/name/fine` 三序正确、平局按 ID；不存在 ID 的 `borrow` 查无此工具且不写入任何状态；`who S001/S003` 的 flagsBin、flagsHex、grade/major、quota 正确；M2 快照 |
| **M3 借还、计费与撤销 · 165 min** | 70 | 实现 `day`、`borrow`、`return`、质数小票、逐日计费与宽限、权限/欠费/额度/状态拒绝优先级；用 `History` 单向链表做尾插、`memo`、正序 `log`、递归倒序 `recent`；实现 `undo` 的两种逆操作、尾删释放、`undoFloor`；维护 `extern g_activeLoans`、`static` 局部质数游标 | 在 seed=2026 下完整跑通 §附录 B 的黄金路径：错权限不改变状态；S001 借 T1001/T2001 后触额度；day=10 归还 T1001 得 `chargeDays=2 fine=24.00`；欠费后借新工具被 `FINE_DUE` 拒绝；撤销两次恢复原状态；小票号 2,3,5,… 且撤销后不重号；M3 快照 |
| **M4 快照、报表与对象模型 · 235 min** | 70 | 实现 `retire` 与 `undoFloor`；拷贝构造深拷贝基线；友元 `reconcile`；`stats` 的 2×3 计数矩阵（`int (*)[3]`）、逾期捕获 Lambda、`RankRow` 冒泡排名；完成 `StudentMember : public Member`、构造/析构、`const` 成员、静态成员、重载、`inline`/宏/默认参数；写 `oo_probe` 或自检记录 | `reconcile` 在借出/退役后精确列出变化 ID，撤销回基线后 `changed=0`；`stats` 的矩阵、排名、总欠费、history、liveInventories=2 正确；`retire T2002` 后再 `undo` 得 `UNDO_BLOCKED`；ASan 下借还+扩容+深拷贝+销毁无错；M4 快照 |
| **M5 验收、文档与答辩 · 280 min** | 45 | 做自己的 10 组测试、补齐 46 项证据锚点；写设计/流程图、缺陷复盘；做一次限时改动演练（换 seed、加工具、改校验顺序）；录/演 8–10 分钟答辩，提交最终交付 | `tests/` 全部通过（同时过 ASan）；README build/run 命令复现；`design.md` 有 46 行定位锚点且抽样 6 处对得上源码；`defense.md` 的现场改动与教师口试通过；M5/final 提交 |

**里程碑判定规则：**前一格未达到“硬门槛”，不得用“后面一起补”跳过；若 60 分钟到时仍未达到 M1，改走 §九的扶助版，先让完整最小闭环跑起来。计划工时之和为 `50+45+70+70+45=280 min`，加 20 分钟机动，不超过 300 分钟。

## 五、详细任务书（可直接发给学员）

### MakerDesk 工坊值守终端 · 学员任务书

**背景。** 你是创客空间本学期唯一的工具终端开发者。值班同学要把两本纸质台账合成一个能自动核验和算账的命令行程序。发放给你的 `tools.txt`、`members.txt`、`seed.txt` 和 starter 是开工材料；最终必须在新的同格式数据上也能工作。

**硬约束。**

1. **范围与语言：**C++11，标准库仅限课程用到的 `iostream`、`iomanip`、`cstring`、`cmath`、`cstdlib`、`cstddef` 等；禁止 `std::vector/list/map/set`、智能指针、线程、网络、第三方库，禁止用 `<algorithm>` 的排序/查找替代本任务的数据结构与算法。持久字段用 `char[]`，不能用 `std::string` 绕过 C 风格字符串要求；不得使用课程未展开的虚函数/多态设计。不得抄袭、代做或让他人提交你的代码；是否允许使用生成式 AI 按任课教师课程规定执行，若允许须在 `docs/defense.md` 如实记录用途，且仍须通过代码答辩与现场改动。
2. **规模上限（防过度设计）：**≤40 件工具、≤16 名会员、≤200 条命令/流水。桌面终端一次处理一个命令流即可，无需 GUI、数据库、真正日期库或持久化写文件。
3. **规定的可执行文件：**`bin/makerdesk`（Windows `bin\makerdesk.exe`），命令行参数顺序为 `<tools文件> <members文件> <seed文件>`，从 `stdin` 逐条读命令，向 `stdout` 按 §附录 A 输出；诊断可写 `stderr`，不得混入正常 stdout。
4. **不可变规则：**所有业务规则、命令、错误码、个人 seed 派生见 §附录 A；不得为了凑输出而硬编码 fixture 的答案。教师会在验收时换 seed、加工具、改数据顺序/空白后重新运行。任何 `ERR` 都不得改变账面或消费质数号；`quit`/EOF 正常返回 0。
5. **实现约束：**必须真实使用 §三规定的结构：原始动态数组 + 自己实现扩容；单向链表流水；选择/冒泡排序；递归二分；深拷贝；`StudentMember : public Member`；友元、`static`、`extern`、`const` 成员等。不得用库容器包办。若 starter 已给函数签名，可内部重构但保留可观察契约。

**可提前发放的准备资源（教师准备，不计入学员 5 小时，不得内含业务答案）。**

- **接口 starter：**`include/models.h`（常量、枚举、`Tool`/`ToolSpec`/`Member`/`StudentMember`/`Record` 等公开数据布局与函数原型）、`include/inventory.h`、`include/history.h` 的声明和带 `TODO` 的 `.cpp` 空实现；一个已可编译的 `main.cpp`，只负责调用命令循环的骨架；`Makefile`/`build.ps1`。可提供输入解析和打印的少部分样板，但核心业务函数留空，避免代做。
- **公开数据：**§附录 B 的 4 工具/4 会员/seed=2026 fixture，另给 2 个同格式小数据用于换 seed 和空借还场景；可再给 2 个只检查输出行前缀的最小 smoke 用例。不要给完整参考解；至少 60% 的测试用例留待学员自己写。
- **文档模板：**空白流程图规范、`docs/design.md` 与 `docs/defense.md` 的标题骨架、`worklog.md` 表头。 
- **环境：**提供可用的 g++（支持 `-std=c++11`）和 ASan 的运行说明；教师提前用 starter 亲跑一遍 `g++ -std=c++11 -Wall -Wextra -pedantic -O2 -fsanitize=address,undefined`，估算并公布 starter 版本的实际编译时间。若平台没有 ASan，使用 `-D_GLIBCXX_DEBUG` 的可选替代或教师编译环境验证，不因工具缺失扣分。

**提交物与格式。** 统一放 `submissions/<学号>/`（学号只作目录名，不在代码中写个人隐私）。必须包含：`src/`、`include/`、构建脚本、`bin/` 可执行或教师可一条命令重建；`tests/`、`evidence/`（实际输出）、`docs/design.md`、`docs/defense.md`、`worklog.md`。所有路径写相对路径引用。 

**时间与截止。** 发放时 `T0=day 0`，建议 7 个日历日内提交；总实操 ≤300 分钟（目标 280 分钟）。里程碑按累计投入时点检查：M1 50 min、M2 95 min、M3 165 min、M4 235 min、最终 280 min；最迟在 T0+7 天 23:59 前交最终快照。每到一个里程碑保存一次本地快照并在 `worklog.md` 记下实际分钟数和未解决问题。需要延期只申请一次不超过 24 小时的延期，不增加工时预算。

**开始前先做（15 分钟内）：**跑 starter 的最小程序与公开 smoke；抄写 `quota=2+s%2`、`grace=s%3` 到工作单；手画“借出失败顺序图”和 `undo` 前后状态表；确认编译命令。然后立即做 M1。

**交付前自问。** 能否在全新 seed 和新增工具下成功？每个 ERR 后状态是否一分未动？所有 new 是否配对 delete/delete[]？撤销后 member/global/tool/history 四处是否一致？`reconcile` 真的依赖深拷贝吗？每个矩阵行是否有文件与行号？不确定的答辩点是否写了可复现实验？

## 六、交付物与验收标准清单

一条标准能通过“是/否”检查才算合格。`D7` 答辩是必达，不接受只交压缩包不答辩而计合格。

| 交付编号 | 交付物 | 可机械检查的验收标准 |
| --- | --- | --- |
| D1 | C++11 源码与构建 | 一条文档化命令可从干净目录生成 `bin/makerdesk(.exe)`；指定编译选项返回 0 且无错误；不依赖外网；源码清单中不使用禁用 STL 容器/算法/`std::string` 替代/虚函数；`Inventory` 用 `new[]` 拥有连续 `Tool` 数据、`History` 用 `Node*` 链表 |
| D2 | 可运行命令行程序 | 在公开 fixture、seed=2026 时输出规定 `READY` 与全部 14 个命令正常结果；退出码 0；在 seed=2025 时 `quota=3 grace=0`；新增一件工具后重新按 ID 排序、仍可借还；空输入/EOF 正常退出 |
| D3 | 命令与边界证据 | `evidence/` 至少 3 份实跑记录：①正常借还/逾期/fine；②权限、欠费、额度、错还工具、撤销空、退役后撤销的拒绝；③撤销+再操作+质数号不倒退。所有 `ERR` 前后 `stats`/`who` 一致；所有正常输出含稳定前缀和字段；无未处理崩溃 |
| D4 | 测试与内存验证 | `tests/` 至少 10 组不同场景（建议清单见 §附录 B），有输入、预期、实际与一条运行命令；至少含 1 组扩容至 ≥4 件、1 组基线与现值不同、1 组 ASan/UBSan 或教师指定替代检查；运行结果全部通过；源代码对每次 new/new[] 有对应释放，撤销/析构后无 UAF、二次释放 |
| D5 | 设计、覆盖证据与说明 | `docs/design.md`：一页内可读的借出/归还/撤销流程图；结构职责和所有权说明；46 行知识点→`文件:行号`→验收证据表（无空行），教师抽 6 行能对上源码；`docs/defense.md` 含独立完成声明、所用资源/工具、6 个指定答辩题的答案与现场改动记录；`worklog.md` 记录 5 个里程碑实际分钟，合计 ≤300 |
| D6 | 面向对象专项证据 | 有真正的 `StudentMember : public Member`（public 继承、基类初始化列表、基类引用/指针使用），不是只写一个空派生类；`oo_probe` 或同等的可复制实验显示构造/析构顺序与按值切片差异；`Inventory` 自定义拷贝构造拷贝的是独立缓冲区；静态活对象数可从 `stats` 读到 2；`reconcile` 的友元直接使用了类内私有数据 |
| D7 | 8–10 分钟代码答辩 + 现场迁移 | 教师从清单抽 6 个检查点，学员在 60–90 秒/题内指明位置并解释“为何”；现场完成换 seed 重跑、加入一件新工具走借还、改正一个预置错误检查顺序（三选二）；全程不查询外部答案。代码独立完成且能解释自己的取舍，有失败尝试与修复记录 |

**验收程序（教师 15–20 分钟）：**①看 `submissions/<学号>/` 是否齐全；②一条命令重建并跑学员测试；③跑教师保留的 3 条隐藏命令流（换 seed、扩容/退役、逾期+撤销）；④ASan 构建运行一组；⑤抽 6 个锚点＋现场两改；⑥按 §七量规打分，保留评分表和异常记录。

## 七、评分量规（Rubric）

总权重 **100 分**。各维度内只能取对应等级的分数区间（整数）；合计后 ≥90 为优秀，60–89 为合格，<60 为未达标。以下等级描述均是可直接对照的证据门槛。

| 维度（权重） | 优秀（高段，默认取区间上界） | 合格（中段） | 未达标（低段） |
| --- | --- | --- | --- |
| **R1 构建与命令契约（10）** | 9–10：干净编译零警告；14 个命令与启动/退出、公开和教师隐藏流均正确；错误码、字段格式稳定 | 6–8：能编译运行，多数命令正确，至多 2 个非核心边界/格式偏差 | 0–5：无法构建，或不能处理基本命令流/多个核心命令缺失 |
| **R2 数据结构与内存（20）** | 18–20：动态数组增长、选择/冒泡、递归二分、链表尾插/尾删/正反遍历、深拷贝全部正确；ASan 无报错；无泄漏、二次释放、悬空访问；无禁用容器 | 12–17：结构真实存在且主路径正确，有 1–2 个边界瑕疵（如扩容边界/空链/某排序平局）但无崩溃或严重所有权错误 | 0–11：用 STL 替代核心结构、浅拷贝/双重释放、核心结构缺失或内存检查失败 |
| **R3 借还、计费与状态机（20）** | 18–20：权限、欠费、额度、可用性检查顺序及全部拒绝路径正确；借期/宽限/逐日滞纳金精确；撤销恢复四处计数、欠费、到期日；退役屏障、质数号不重用、质数判定/二分边界均对；更换 seed、加工具仍对 | 12–17：主流程与费用正确，至多 2 个边界错误（例如宽限差一天、撤销忘恢复 dueDay、一份日志格式）；不硬编码 | 0–11：正常借还/费用/撤销有两个以上核心错误；错误请求仍改状态；硬编码输出 |
| **R4 对象模型与复用（15）** | 14–15：权限控制、构造初始化列表、深拷贝、const 成员、静态成员、友元均真实正确；`StudentMember` 公有继承并被基类引用使用；构造/析构顺序和切片实验可复现且解释正确 | 9–13：类封装可用、深拷贝基本正确，但 const/static/friend/继承/顺序/切片证据中有 1–2 项弱或缺失 | 0–8：无真实封装、无深拷贝、无继承或只摆空函数；三个以上对象知识证据缺失/错误 |
| **R5 语言要点与健壮性（10）** | 9–10：位运算、整数/浮点转换、短路、C 字符串/getline、宏/inline/默认参数、重载、函数指针/捕获 Lambda、namespace/auto/range-for/花括号至少各有一个有效、可定位、被调用的实例；无越界、无未初始化 | 6–8：大部分使用正确，至多 2 个非关键要点未体现或输出有小格式问题；无安全问题 | 0–5：3 个以上要点缺失，或字符串/数组越界、未初始化、误用逻辑造成不稳定 |
| **R6 交付、测试与证据（10）** | 9–10：全部交付物齐全；≥10 组可重复测试实跑通过；46 行锚点能逐项对上代码/实验；流程图和所有权说明清晰；工时≤300 | 6–8：大部分交付齐全，测试 6–9 组或锚点少量缺失但主证据可查；工时≤300 | 0–5：少于 6 组测试、无有效证据、锚点大量对不上或工时超 300 |
| **R7 独立完成与迁移（15）** | 14–15：6 题解释准确（≥5 题无提示）；两项现场改动均在 5 分钟内成功并解释原因；个人 seed/版本过程一致；能说明一个真实卡点和修复 | 9–13：大部分问题能解释（4 题以上），现场改动在提示下完成；过程证据基本一致 | 0–8：不能解释自己的代码、现场改动失败、无法说明结果来源，或存在抄袭/伪造证据 |

**分界与否决。**优秀：`总分≥90`，且 R2/R3/R4 均达“优秀”或合计失分≤1 个区间步长，无否决项。合格：`60≤总分≤89`，编译、基本运行、真实数据结构和独立答辩至少达到“合格”。未达标：`总分<60`，或触碰任一否决项：不能构建/运行；用库结构或硬编码冒充核心实现；明显非独立完成、伪造测试证据；不能解释自己提交的核心代码。未达标须补做后在教师安排的时间内重评（成绩按课程规定记载，不自动视为通过）。

**评分表填写示例格式：**`R1 9 + R2 19 + R3 19 + R4 14 + R5 8 + R6 9 + R7 14 = 92；优秀；抽检锚点 #07/#18/#22/#34/#40/#46 通过；现场改 seed 与加工具通过。`评分表与命令输出随试卷归档。

## 八、常见问题／易错点与应对建议

| 症状或误区 | 后果 | 应对建议 |
| --- | --- | --- |
| 先写 500 行 `main`，最后才编译/测内存 | 一个错误引发级联修改，5 小时耗尽 | 按 M1→M5 垂直切片，每个里程碑都编译+跑最小输入；先完成最小闭环再优化排版 |
| 历史结点存 `Tool*`，扩容后仍使用 | 旧数组已释放，出现悬空指针/UAF | 历史只存 `toolId`（和必要快照值）；操作时用二分按 ID 定位；扩容函数返回后丢弃旧 `Tool*` |
| `Inventory b = a;` 用默认拷贝，两个对象指向同一 `new[]` | 修改串账；析构二次释放 | 写深拷贝构造，给新缓冲 `new Tool[capacity]` 后复制；先测 `baseline` 不随现值变化再看 `reconcile`；析构只释放自己的指针 |
| 撤销一个 RETURN 后忘了恢复哪一方 | 工具/会员/全局在借数不一致，下一次借还错乱 | 在流水记录中保存会员、工具、dueDay、chargeDays、fine；画出撤销前/后各字段表；每次操作后断言 `g_activeLoans==Σ会员 active` |
| 校验顺序随意，或校验一半先改计数 | 同一请求返回不同错误码；失败后账面被污染 | 严格按附录 A：语法→会员→工具→权限→业务顺序；所有检查通过后才写入；失败路径用 `continue` 回到读命令；用失败前后 `stats/who` 对比 |
| 到期当天开始收费 / 宽限日算错 / 浮点算钱 | 差一天或 0.01 元误差；测试不过 | `dueDay=借用日+可借天数`；`chargeDays=max(0,currentDay-dueDay-grace)`；只对正的 chargeDays 逐日累加整数分；输出时才 `/100.0` 并 `fixed<<setprecision(2)` |
| 撤销后“下一张小票”回到旧值 | 不同交易共用同一凭据号，审计失败 | `nextReceiptPrime` 的 `static` 候选只前进；撤销删除链尾但不回滚候选；测试撤销后再借，看到下一质数而不是旧号 |
| 退役已被借工具/已退役工具；退役后仍可撤销到更早记录 | 账实不符或撤销找不到工具 | `retire` 仅对当前存在且 AVAILABLE 的工具成功；成功后设 `undoFloor=history.count`；`undo` 到达 floor 时返回 `UNDO_BLOCKED`，不要弹出更早记录 |
| `getline` 读到空行，或是用 `strcat` 溢出 | `memo` 丢文本/越界写内存 | 读 `cmd` 后对 `memo` 用 `getline` 吃掉该行剩余；定长数组长度校验，容量除 `\0`；不清空缓冲区就拼接；建议先做 128 字节内文本 |
| 选择排序平局不稳定、二分条件写错 | 结果受输入顺序影响；漏查最后一项 | 比较函数最后都以 `strcmp(a.id,b.id)<0` 打破平局；二分用 `left<=right`，更新 `mid±1`，每轮打印 `left/mid/right` 自测一例 |
| `int* p[3]` 与 `int (*p)[3]` 混淆；把数组形参当整个数组 | `sizeof` 错、行宽错位、编译告警 | 读法从变量名向内：`p` 先与谁结合；`Tool* view[N]` 用于排序指针；`int (*row)[3]` 才是一行指针；数组形参必须显式传 length，不在函数内对形参 `sizeof` |
| 逐个成员写值，误以为按初始化列表书写顺序；按值把派生对象传基类 | 成员依赖顺序错误；对象切片丢 grade/major | 成员按类内声明顺序初始化，基类总先于派生体；写构造函数时按依赖调整声明；公共接口用 `const Member&`，需要派生信息时用派生引用；把切片实验写进 `defense.md` |
| union 同时读两个成员，或把 `sizeof(Tool)` 当成跨平台常数 | 未定义/实现相关值，机器上结果不一致 | 用 category 标签决定读 `calibrationMonths` 还是 `weightKg`；只在各自平台用 `sizeof` 做记录，不比较不同 ABI 的绝对值；在说明中写出实测值及对齐原因 |
| 时间超支仍想追加功能 | 超过 5 小时，交付不全直接掉档 | 先交满足必须项的版本；加分项只放在 final 之后；若 M1 超时立即启用 §九 A 档支架。把实际耗时记入 `worklog`，超 300 分钟由教师按 R6 扣分或不算独立达标 |

## 九、难度调节选项（不破坏 46 项覆盖）

以下方案都保留全部 46 行的最低落点；**不可通过删知识点、删继承/深拷贝/链表/位运算或改成 STL 来降难度**。

| 档位 | 做法（均保持 100% 覆盖） | 工时/适用 |
| --- | --- | --- |
| **A. 扶助档（降到更稳）** | 教师 starter 多提供：已验证的输入切词/打印 helper、命令枚举映射、固定函数原型、`models.h` 完整结构体与 union、带注释的 `undoFloor` 状态表、公开 golden 输出。学员仍亲自实现：扩容与深拷贝、排序/查找/链表、借还/计费/撤销、继承类与证据。允许先做 30 分钟带答案的迷你实验再独立写（实验不计入 280 分钟则须在课外完成）。 | 目标仍 280–300 分钟；适合基础较弱或环境陌生者。仍要求单人答辩。 |
| **B. 标准档（本方案）** | 按 §四/§五，仅给接口和 fixture，学员完成全部业务；把可选加分视为不存在。 | 280 分钟目标、300 分钟上限；主要考核对象。 |
| **C. 强化档（在标准上加深）** | 1）不给解析/输出 helper，只给命令契约和空项目；2）随机 seed、随机命令流共 ≥100 条做压力测试，连续多轮借还/撤销/退役交错；3）要求 ASan+UBSan 全净、`-Wall -Wextra -Werror`；4）加考 `redo`（另一条链表栈）或 `reserve` 候补队列；5）把 `memo` 长文本安全截断与边界全部纳入隐藏测试。 | 额外约 2–3 小时，建议作为拔高/优秀加分依据（加分≤5，另表记录），不作为 5 小时必达线；若学员总投入已 ≤5 小时可在报告中标为自选加分。 |
| **D. 补强通道（课前，不计分）** | 对 C 字符串/指针不熟者，发放 40–60 分钟的诊断练习（含自动反馈）；讲解 `const int*`、`int* const`、二级指针；通过后再进入 A 档。 | 前置支持不占正式 5 小时；不得替学员写业务代码。 |

**难度调整的护栏：**无论选哪档，§三的 46 行都能在学员提交中定位到实际代码或可复现实验；`核心必用` 不得变成教师代写，`延伸挑战` 不得标成选做。若教师因时间缩短而删项，则本方案不再宣称 100% 覆盖，必须重新标注缺口，不能静默跳过。

## 附录 A　命令、数据与输出契约（教师与学员共用）

### A1. 数据文件与个人 seed

文件以空白分词，一行一实体，名称/专业字段内部不含空白。工具行：`id name category dailyFineCents loanDays specValue`。`INSTRUMENT` 的 `specValue` 是整数校准月数（存 `union` 活跃成员 `calibrationMonths`）；`HANDTOOL` 的 `specValue` 是正的千克数（存 `weightKg`）。会员行：`id name flags grade major`，`flags` 为 0–15（bit0 借用、bit1 归还、bit2 交班报告、bit3 管理预留）。`seed.txt` 只有一个非负整数 `s`。实现派生：`quota=2+s%2`，`graceDays=s%3`。金额单位全部为“分”的整数。启动时 `currentDay=0`、`g_activeLoans=0`、历史为空、`undoFloor=0`；工具按 ID 用 `strcmp` 升序（先选择排序）。初始 `Inventory` 容量≤2 以保证装载 4 件会真实增长。

公开 fixture（`tools.txt` / `members.txt` / `seed.txt`）：

```text
T1001 万用表 INSTRUMENT 1200 7 12
T1002 示波器 INSTRUMENT 2500 3 24
T2001 热风枪 HANDTOOL 800 5 1.6
T2002 电烙铁 HANDTOOL 500 4 0.35
S001 林晨 3 2 计算机
S002 周宁 1 1 自动化
S003 陈禾 15 3 电子
S004 沈安 0 1 数学
2026
```

### A2. 通用输出约定

- 启动先打印：`READY tools=<n> members=<n> quota=<q> grace=<g>`。之后每条输入命令产生一组稳定输出；stdout 不混入调试日志。金额用 `fixed<<setprecision(2)` 输出元；`fine` 均指元；`flagsBin` 固定 8 位，`flagsHex` 固定 `0x%02X`（如 flags=3 → `00000011`、`0x03`）。ID/类别/状态/错误码区分大小写。
- 行中字段顺序如下；字段名、前缀、大小写、空格分隔必须一致。`-` 表示空，不输出中文省略号。`ERR <CODE>` 可后接人类可读说明，但评分只依赖前缀；`ERR` 不得产生其他状态输出或消费质数。空白/缺参/非数字/多余参数统一 `ERR BAD_ARGS`（`memo` 文本可含空格）。
- 所有业务检查须“语法→会员存在→工具存在→权限→状态/额度/时间”。`catalog/recent` 等无权限码的查询按各自规则。错误码：`BAD_ARGS NO_MEMBER NO_TOOL NO_PERMISSION FINE_DUE LIMIT_REACHED NOT_AVAILABLE NOT_BORROWED NOT_BORROWER NOTHING_TO_UNDO UNDO_BLOCKED TOOL_IN_USE NO_HISTORY UNKNOWN_CMD BAD_DAY`。

### A3. 命令表

| 命令 | 成功输出与语义（逐行） | 业务规则与错误（除通用错误外） |
| --- | --- | --- |
| `catalog [id|name|fine]` | 首行 `CATALOG sort=<id|name|fine> count=<n>`；每工具 `TOOL id=… kind=<INSTRUMENT|HANDTOOL> name=… dailyFine=<元> term=<可借天> state=<AVAILABLE|ON_LOAN> spec=<calibrationMonths:整数|weightKg:两位小数>`；末行 `END CATALOG count=<n>`。`fine` 按 `dailyFineCents` 升序，平局按 ID；`name` 按 `strcmp(name)` 升序，平局按 ID；`id` 按当前有序库存 | 无参数默认 `id`；非法排序键 `BAD_ARGS`。按名/按费排序必须使用 `Tool*` 指针数组+函数指针回调的选择排序；主存数组保持 ID 有序 |
| `who <memberId>` | `MEMBER id=… name=… flags=<十进制> flagsBin=<8位> flagsHex=<0x两位> grade=<int> major=<str> active=<int> quota=<q> fine=<元>` | 无会员 `NO_MEMBER`。quota/grace 来自 seed；grade/major 是 `StudentMember` 字段 |
| `day <n>` | `OK DAY day=<n>`，把当前日设为 n，仅影响之后归还的计费/逾期统计 | `n<currentDay` → `BAD_DAY`；非整数 `BAD_ARGS`；不改任何账 |
| `borrow <memberId> <toolId>` | `OK BORROW receipt=<prime> member=<id> tool=<id> due=<currentDay+loanDays>`；工具变 ON_LOAN、记 borrowerId/dueDay，会员与全局在借 +1；追加 BORROW 流水 | 依次可能 `NO_MEMBER`→`NO_TOOL`→`NO_PERMISSION`→`FINE_DUE`(会员 fine>0)→`LIMIT_REACHED`(active≥quota)→`NOT_AVAILABLE`；必须全过才写入 |
| `return <memberId> <toolId>` | `OK RETURN receipt=<prime> member=<id> tool=<id> chargeDays=<n> fine=<元>`；`chargeDays=max(0,currentDay-dueDay-graceDays)`，按 chargeDays 逐日加上该工具 `dailyFineCents`；会员 active−1、fine 增加、工具回 AVAILABLE，追加 RETURN 流水（存原 dueDay/chargeDays/fine） | 查会员→查工具→权限：`NO_PERMISSION`；若工具 AVAILABLE 为 `NOT_BORROWED`；若 borrowerId 不符为 `NOT_BORROWER`；均不改状态 |
| `undo` | `OK UNDO action=<BORROW|RETURN> receipt=<prime> member=<id> tool=<id>`；逆操作最新流水后删除链尾并释放，历史数−1 | 空 → `NOTHING_TO_UNDO`。RETIRE 后设 `undoFloor=history.count`：当 count>0 且 count≤undoFloor → `UNDO_BLOCKED`。BORROW 撤销：工具回 AVAILABLE、due 清、两名计数−1；RETURN 撤销：工具回 ON_LOAN、borrower/dueDay 恢复、会员 active+1、fine 减去该笔 fine、全局+1。撤销不回退质数游标和 currentDay |
| `memo <text>` | `OK MEMO receipt=<最新流水号>`；把 text 写入最新流水结点的 `note`（允许空格，长度须<128 字节；超长 `BAD_ARGS`） | 空文本 `BAD_ARGS`；无流水 `NO_HISTORY`；只改最新流水的 note，不新增流水，不消费质数；不撤销 note |
| `log` | 从最旧到最新各一行：`RECORD receipt=<prime> action=<BORROW|RETURN> member=<id> tool=<id> day=<操作日> due=<dueDay> chargeDays=<n> fine=<元> note=<text|->`；末行 `END LOG count=<n>`。BORROW 行 chargeDays=0、fine=0.00 | 空时只输出 `END LOG count=0`；正序链表遍历；清空/撤销后只剩当前链内容（退役设置保存活） |
| `recent [k]` | 从最新到最旧输出至多 k 行同样的 `RECORD …`，再 `END RECENT shown=<m> total=<n>`；k 省略用默认参数 3 | k 必须正整数；非法 `BAD_ARGS`。必须递归倒序，不改链表 |
| `retire <toolId>` | `OK RETIRE tool=<id> remaining=<新工具数>`；仅可从主数组删除 AVAILABLE 工具并前移，设 `undoFloor=history.count`；不新增流水、不消费质数 | 不存在 `NO_TOOL`；ON_LOAN `TOOL_IN_USE`；失败不改状态 |
| `reconcile` | `RECONCILE changed=<n> ids=<按 ID 升序、逗号分隔；无则 none>`。比较开班深拷贝基线：现存工具 state 或 borrowerId/dueDay 不同，或基线中存在而现库存不存在，均算一个 changed；移除/新增类型计数不要求 | 必须由友元直接访问两个 Inventory 私有数组完成；无参数错误；不得改动二者 |
| `stats` | 输出 `STATS tools=<n> available=<n> onLoan=<n> active=<g_activeLoans> history=<count> totalFine=<元> liveInventories=<Inventory::liveCount>`；接着固定两行矩阵：`MATRIX row=INSTRUMENT available=<a> normal=<b> overdue=<c>` 与 `MATRIX row=HANDTOOL …`（`overdue`＝ON_LOAN 且 currentDay>dueDay；其余在借为 normal）；再按会员在借数降序、ID 升序输出全部 `RANK member=<id> active=<n>`；末行 `END STATS`。正常只有一个 `Inventory` 和一份基线，故 `liveInventories=2` | 计数矩阵须存于 `int counts[2][3]` 并通过行指针 `int (*)[3]` 传给输出函数；排序用带 `swapped` 提前退出的冒泡；逾期数量用捕获 `currentDay` 的 Lambda 判定；不修改库存/历史 |
| `help`（别名 `?`） | 逐行打印帮助（使用范围 `for` 遍历静态命令说明表即可），以 `END HELP` 结束；`?` 与 `help` 走同一个相邻 `case` 分支 | 文本不参与严格 golden，但 14 个主命令都必须出现在帮助内或命令表中；帮助的实现须真实使用 `case` 穿透 |
| `quit`（别名 `exit`） | 打印 `BYE`，返回 0；`exit` 与 `quit` 走同一个相邻 `case` 分支 | `stdin` EOF 也打印 `BYE` 并返回 0；后续行不处理 |

**流水与质数规则：**只有成功的 `borrow`/`return` 追加流水并调用 `nextReceiptPrime()`；第一次借出是 2，以后为 3,5,7,11,…。函数用 `static int candidate=1;` 从 2 起枚举，2 之后只试奇数，循环上界 `d*d<=candidate`（用 `d<=candidate/d` 更安全）。撤销删除链尾但不减小该静态值，空缺号不重用。`log/recent` 的 `day` 对 BORROW 是借用当天，对 RETURN 是归还当天；`due`、`chargeDays`、`fine` 保留业务结果。`memo` 改最新记录备注，`note` 初始 `-`。`History` 可用 `Record { receipt, action, memberId[8], toolId[8], day, dueDay, chargeDays, fineCents, note[128], next }`（或数据+结点分开），尾部删除要找前驱并 delete。撤销后 `g_activeLoans` 必须与所有会员 active 之和一致。

### A4. 必须由代码答辩验证的小实验（`tests/oo_probe` 或 `docs/defense.md` 记录）

1. 创建一条 `StudentMember`，用基类构造函数/友元/成员记录函数进入和退出的可读标签，写出构造顺序 `Member → StudentMember`、析构顺序 `StudentMember → Member`；在初始化列表故意把基类写后，验证实际顺序不因书写顺序改变。
2. 用同一对象 `StudentMember s(...)` 分别绑定 `Member& ref=s` 与按值 `Member sliced=s`：打印 `sizeof(Member)`、`sizeof(StudentMember)`，说明 `ref` 仍指向原对象（对其基类字段的修改反映到 s），`sliced` 只保留基类部分、grade/major 丢失。报告应注明本机编译器/ABI 的实测值，不跨平台比较绝对值。
3. 写 3 个声明并逐词解释：`const int *p`、`int *const p`、`const int *const p`；指出项目中 `const Tool*`/`const Inventory&`、`Tool* const base = data;` 分别对应哪种约束。 
4. `sizeof(a)` 在 `main` 中的整个数组 vs 在被调 `void f(Tool a[], int n)` 内的 `sizeof(a)`：打印二者并解释数组形参退化；同时用 `int grid[2][3]` 与 `int (*row)[3]` 验证行指针。

## 附录 B　公开黄金路径与最小测试矩阵

以下均使用公开 fixture、`seed=2026`（quota=2、grace=1）。这些既是可公开的验收样例，也是学员写 `tests/` 的起点；教师隐藏用例通过换 seed、改顺序、加工具、交错撤销扩展，不能只验证本附录。

**黄金路径 G1：借出、额度、逾期、欠费、退役与阻止撤销**

1. 启动 → `READY tools=4 members=4 quota=2 grace=1`；`who S001` 的 flagsBin=`00000011`、flagsHex=`0x03`、active0、quota2、fine0.00；T1001 日滞纳金 12.00 元、借期 7 天，T2001 8.00 元/5 天。
2. `borrow S001 T1001` → receipt=2，due=7；`borrow S001 T2001` → receipt=3，due=5。
3. `borrow S004 T1001` → `ERR NO_PERMISSION`（先权限，不因工具被借而先报不可用）；`borrow S001 T1002` → `ERR LIMIT_REACHED`；两者后 `who S001` 的 active 仍 2。
4. `day 10` → 当前日 10；`return S002 T2001` → `ERR NO_PERMISSION`；`return S001 T1001` → receipt=5，chargeDays=2（10−7−1），fine=24.00，S001 active=1、fine=24.00。
5. `borrow S001 T1002` → `ERR FINE_DUE`（虽额度已空出，欠费优先）；`retire T2001` → `ERR TOOL_IN_USE`；`retire T2002` → remaining=3，并设 undoFloor=3。
6. `undo` → `ERR UNDO_BLOCKED`（不能用退役后的撤销影响更早的小票/把已退役对象变回在借）；`log` 共 3 行，最后一条 receipt=5，正序；`memo 屏幕有划痕` → `OK MEMO receipt=5`，`recent`（默认 3）从 receipt5 到 2 倒序；`reconcile` → ids=`T2001,T2002`、changed=2。
7. `stats` → tools=3、available=2、onLoan=1、active=1、history=3、totalFine=24.00、liveInventories=2；矩阵：INSTRUMENT `available=2 normal=0 overdue=0`，HANDTOOL `available=0 normal=0 overdue=1`（T2001 due5<10）；排名 S001 的 active=1，其余为 0 按 ID。`quit` 输出 `BYE` 返回 0。

**黄金路径 G2：撤销、再归还、质数不重用**（新进程，同 fixture 与 seed）

`borrow S001 T1001`（receipt2,due7）→`day 10`→`return S001 T1001`（receipt3,chargeDays2,fine24.00）→`undo`（恢复 T1001 ON_LOAN、due7、active1、fine0）→`day 11`→`return S001 T1001`：chargeDays=11−7−1=3，fine=36.00，receipt=5（不是 3）；再 `undo` 再 `undo` 应回到未借状态、fine0、history空；第三次 `undo` → `ERR NOTHING_TO_UNDO`。这同时核对 `g_activeLoans` 在每次变化后等于会员 active 之和。

**黄金路径 G3：seed 改变行为**（换 `seed.txt` 为 2025，quota=3、grace=0）

`borrow S001 T1001`→`borrow S001 T2001`→`borrow S001 T1002` 应成功（第三件 allowed）；`day 10`→`return S001 T1001`：chargeDays=10−7−0=3，fine=36.00；`who S001` active=2、quota=3、fine=36.00。若加一件 `T3001 数字钳形表 INSTRUMENT 1000 6 8` 到工具文件，启动时须重新排序、按 ID 二分可借，扩容后旧视图不残留。

**建议的至少 10 组自测（可拆分组合，但覆盖下列断言）：**

| 测试组 | 必须断言 |
| --- | --- |
| T01 启动/退出 | READY 数值、空输入/EOF、quit 的 BYE、退出码 0、未知命令 `UNKNOWN_CMD` 后继续 |
| T02 目录/查找 | id/name/fine 三种顺序与平局；反序加载仍 ID 有序；不存在的 ID 触发正确 `NO_TOOL`；边界首尾/单个工具 |
| T03 权限/状态 | 无会员、无工具、无权限、工具已借、归还错人、归还没借、每个 ERR 后账面不变 |
| T04 额度/欠费 | active==quota 与 active<quota；先欠费后额度拒绝优先；return 算清 fine 后 borrow 被 `FINE_DUE` 拦；`who` 与统计一致 |
| T05 到期/宽限/计费 | 到期当天、宽限末日、宽限后第一天、多天；seed 改 grace/quota；金额两位小数无浮点漂移 |
| T06 流水/备注/递归 | log 正序 vs recent 倒序、k 默认 3/小于/大于历史数；memo 含空格且不加流水；无流水 memo 报错 |
| T07 撤销双分支 | 撤销 BORROW、撤销 RETURN、连续撤销到空、第三次 `NOTHING_TO_UNDO`、撤销后再借下一质数；dueDay/fine/active/global 全恢复 |
| T08 退役/屏障 | 借出中 retire 被拒；可借退役后 remaining；floor 后 `UNDO_BLOCKED`；退役后新借还仍可撤销至 floor；reconcile 包含移除 ID |
| T09 深拷贝/友元/统计 | baseline 不随 current 变化；reconcile changed/ids，撤销回基线后 changed=0/ids=none；矩阵、逾期 Lambda、排名平局、liveInventories=2 |
| T10 内存/扩容/专项 | 2→4→更多工具增长、成员/工具载荷不被截断、ASan/UBSan 下的完整 G1/G2；oo_probe 的 sizeof/顺序/切片记录与实际一致；`-Wall -Wextra` 通过 |

**命题自检／教师阅卷提示。**本方案的矩阵计数、阶段工时、rubric 权重、seed 派生公式、G1/G2 的 chargeDays/fine/receipt 与 `undoFloor` 均由独立校验脚本重新从本文抽取核对；如修改契约或题量，须同步更新证据表与 golden，不能只改一处。独立完成不是凭 AI 检测器判定，而是由可解释性、个性化 seed 的运行差异、版本轨迹、错误修复记录和现场小改动共同支持。
