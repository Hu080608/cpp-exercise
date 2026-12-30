// MakerDesk 工坊值守 · 在线综合考核题库（源数据，构建后写入 docs/data/exam.js）
// 分值合计 100：A 20 + B 18 + C 20 + D 17 + E 25。

export const examPaper = {
  version: "1.0.0",
  title: "MakerDesk 工坊值守 · 在线综合考核",
  kicker: "MAKERDESK / FINAL ASSESSMENT",
  durationMinutes: 90,
  totalPoints: 100,
  passScore: 60,
  excellenceScore: 90,
  rules: [
    "闭卷独立完成。全程在本页作答，不要切换到其他资料；计时从点击「开始考核」起算，共 90 分钟。",
    "全卷 25 题、100 分：填空题 8 题共 28 分、单选题 9 题共 27 分、多选题 5 题共 20 分、代码题 3 题共 25 分。",
    "单选题与多选题均不倒扣；多选题须选全且不误选才得满分，少选、错选均为 0 分。",
    "填空题按空给分；大小写、标点与空格按题目要求匹配。代码题按通过用例比例给分，总分为各部分之和。",
    "答题过程自动保存在本机浏览器；刷新可续答，剩余时间以服务端无关的本机截止时刻为准。交卷后不可修改本次答案，但可查看完整解析并再考一次。",
    "在线判题使用浏览器内 JSCPP（C++ 子集解释器），不是真正的 C++11 编译器；本卷是复习模拟，成绩不等同教师最终评定。"
  ],
  capabilityNote: "代码题实际执行你提交的 C++ 子集程序，逐组比对标准输出并报告 AC / WA / TLE / RE / CE。JSCPP 以 JavaScript 解释执行，仅支持课程常用单文件子集与 iostream；不运行 shell、不联网，也不支持多文件工程、完整 C++11/STL、ASan 或真实编译期诊断。运行时限为每组 1200 ms。Worker 一般不暴露堆内存读数，结果页会如实显示「N/A」。",
  sections: [
    {
      id: "A",
      code: "M1",
      title: "工坊开门 · 建档与语言底座",
      short: "M1 建档",
      points: 20,
      description: "把 7 天项目压进模拟卷的第一站：先算清 fixture、认清类型与位运算，再读懂 C 风格字符串和金额表示。",
      questions: [
        {
          id: "a01",
          type: "fill",
          points: 2,
          title: "2026 年的门店开关",
          topic: "整数取模与种子参数",
          kps: ["ch1-repr", "ch2-ops"],
          stem: "MakerDesk 以公开种子 s = 2026 启动，契约规定 quota = 2 + s % 2，grace = s % 3。请填写本次启动时 READY 输出中的 quota 与 grace。",
          blanks: [
            { label: "quota（最多同时在借数）", answers: ["2"], placeholder: "整数" },
            { label: "grace（宽限天数）", answers: ["1"], placeholder: "整数" }
          ],
          answerText: "quota = 2，grace = 1",
          explanation: "2026 是偶数，2026 % 2 = 0，所以 quota = 2 + 0 = 2；2026 除以 3 余 1（3 × 675 = 2025），所以 grace = 1。先算取模，再代入契约公式。"
        },
        {
          id: "a02",
          type: "single",
          points: 3,
          title: "给工坊的字段选对类型",
          topic: "金额、位标志与持久化 ID",
          kps: ["ch2-types", "ch2-bit", "ch5-cstring", "ch5-enum-union"],
          stem: "以下哪一组字段定义最符合本项目契约，能避免用浮点数直接累加金额，并让权限标志适合按位检查？",
          options: [
            "double fine; int flags; std::string id;",
            "enum ToolKind { INSTRUMENT, HANDTOOL }; int fineCents; unsigned flags; char id[16];",
            "float fine; bool flags; char* id;",
            "int fineYuan; char flags[4]; std::vector<int> id;"
          ],
          answer: [1],
          answerText: "B",
          explanation: "契约把金额存为整数「分」，用 int fineCents 表示；flags 用无符号整数承载位掩码；持久化 ID 用定长 char[]；有限的工具类别用枚举 ToolKind 命名，比魔数更清晰。浮点累加可能产生 0.1 + 0.2 的表示误差，单个 bool 或 char[] 也不适合承载多个权限位。"
        },
        {
          id: "a03",
          type: "fill",
          points: 4,
          title: "把权限展开给值班表",
          topic: "按位与与位移",
          kps: ["ch2-bit"],
          stem: "flags 的低 4 位从低到高依次表示：借用、归还、交班报告、管理预留。成员 S003 的 flags = 15（十进制）。请填写它的 8 位二进制串与带 0x 前缀的大写两位十六进制串。",
          blanks: [
            { label: "flagsBin（恰好 8 位）", answers: ["00001111"], placeholder: "如 00000001" },
            { label: "flagsHex（0x 开头，大写）", answers: ["0x0F"], placeholder: "如 0x01" }
          ],
          answerText: "flagsBin = 00001111，flagsHex = 0x0F",
          explanation: "15 = 8 + 4 + 2 + 1 = 2^3 + 2^2 + 2^1 + 2^0，所以低 4 位全为 1，高位补 0 得 00001111；每 4 位一组是 1111，即十六进制 F，补齐两位为 0x0F。"
        },
        {
          id: "a04",
          type: "single",
          points: 3,
          title: "短路之前，别急着加一",
          topic: "后置自增、逻辑与短路求值",
          kps: ["ch2-ops", "ch2-logic", "ch2-lvalue"],
          stem: "执行下列语句后，a、b、c 的值依次是什么？\n\nint a = 2, b = 0;\nbool c = (a++ > 2) && (++b > 0);",
          options: ["3，1，true", "3，0，false", "2，0，false", "3，1，false"],
          answer: [1],
          answerText: "B",
          explanation: "a++ 先取旧值 2 参与比较，2 > 2 为 false，随后 a 自增为 3。&& 左操作数为 false 时短路，右侧 ++b 不会执行，因此 b 仍为 0、c 为 false。若写成前置 ++a 或改用 ||，结论就会不同。"
        },
        {
          id: "a05",
          type: "multi",
          points: 4,
          title: "C 风格字符串与数组参数",
          topic: "字符数组、strcmp 与形参退化",
          kps: ["ch5-array", "ch5-cstring", "ch5-arrayparams", "ch4-modern"],
          stem: "关于 C 风格字符串和数组形参，下列哪些说法正确？（多选）",
          options: [
            "char id[8] 最多保存 7 个有效字符，还要为结尾的 '\\0' 留一个位置。",
            "函数形参 void f(char name[]) 中的 name 实际按指针传入，函数内 sizeof(name) 不等于实参数组长度。",
            "strcmp(s1, s2) == 0 表示两个 C 字符串内容相同。",
            "char name[32] = \"MakerDesk\"; 会把字面量复制到数组并自动补上 '\\0'。",
            "只要源字符串可读，就可以对 char id[8] 无条件调用 strcpy(id, src)，不会越界。",
            "对已初始化的 char name[32]，写 for (char ch : name) 会只遍历 MakerDesk 这 9 个字符，遇到第一个 '\\0' 就自动停下。"
          ],
          answer: [0, 1, 2, 3],
          answerText: "A、B、C、D",
          explanation: "A、D 是字符数组的终止符规则；B 是数组形参退化为指针；C 中 strcmp 返回 0 表示逐字符内容相同。E 错在 strcpy 不检查目标容量：源串长度达到 8 或更多时就会写出界，应使用带边界的复制或先检查长度。F 也错：范围 for 对数组会遍历全部 32 个元素，不会在第一个 '\\0' 停下；若只想遍历有效字符，需要先求长度或用下标/指针设置终止条件。"
        },
        {
          id: "a06",
          type: "fill",
          points: 4,
          title: "金额绝不做浮点的赌注",
          topic: "整数分与格式化输出",
          kps: ["ch2-types", "ch2-io"],
          stem: "某工具每日滞纳金为 12.00 元，系统以整数分存为 1200；本次 chargeDays = 2。请填写本次的 fineCents，以及按两位小数输出到 fine= 后面的文本（不带 fine=）。",
          blanks: [
            { label: "fineCents（整数）", answers: ["2400"], placeholder: "分" },
            { label: "两位小数输出", answers: ["24.00"], placeholder: "如 0.00" }
          ],
          answerText: "fineCents = 2400，输出 24.00",
          explanation: "1200 分 × 2 = 2400 分。2400 分等于 24.00 元：整数部分为 2400 / 100 = 24，小数部分是 2400 % 100 = 0，补足两位即 .00。显示成两位小数是格式化，不是把计算改成浮点。"
        }
      ]
    },
    {
      id: "B",
      code: "M2",
      title: "目录上桌 · 指针、字符串与查找",
      short: "M2 目录",
      points: 18,
      description: "在读、写指针之前先认清谁不能改：常量指针、数组指针、指针数组；再把有序目录变成可预期的查找路径。",
      questions: [
        {
          id: "b01",
          type: "single",
          points: 3,
          title: "承诺不改指向，但允许改工具",
          topic: "const 与指针的三种组合",
          kps: ["ch5-constptr"],
          stem: "若要声明「p 本身是常量，不能改指向；但可通过 p 修改它所指的 Tool 对象」，应选择哪一声明？",
          options: ["const Tool* p;", "Tool const* p;", "Tool* const p;", "const Tool* const p;"],
          answer: [2],
          answerText: "C",
          explanation: "从右向左读：Tool* const p 表示 p 是常量指针，*p 仍可修改；const Tool* p 与 Tool const* p 表示指向常量的指针，不能通过 p 改对象；第四种两者都不能改。指针自身的 const 写在 * 的右边。"
        },
        {
          id: "b02",
          type: "fill",
          points: 3,
          title: "递归二分走了哪几步",
          topic: "二分查找的下标追踪",
          kps: ["ch5-search", "ch4-recursion"],
          stem: "有序目录按 ID 升序为 [T1001, T1002, T2001, T2002]，下标从 0 到 3。用递归二分查找 T2002，mid = (left + right) / 2 向下取整。请依次填写被比较的第 1、第 2、第 3 个 ID。",
          blanks: [
            { label: "第 1 次比较", answers: ["T1002"], placeholder: "ID" },
            { label: "第 2 次比较", answers: ["T2001"], placeholder: "ID" },
            { label: "第 3 次比较", answers: ["T2002"], placeholder: "ID" }
          ],
          answerText: "T1002 → T2001 → T2002",
          explanation: "初始 left=0、right=3，mid=1，比较 T1002 < T2002，故 left=2。新区间 [2,3] 的 mid=(2+3)/2=2，比较 T2001 < T2002，故 left=3。此时 mid=3，比较 T2002 命中。每次排序后的有序性是二分前提。"
        },
        {
          id: "b03",
          type: "multi",
          points: 4,
          title: "指针数组还是数组指针",
          topic: "复杂声明、指针数组与数组形参",
          kps: ["ch5-pointer2", "ch5-arrayparams", "ch5-pointer"],
          stem: "关于指针数组与数组指针，下列哪些说法正确？（多选）",
          options: [
            "Tool* view[MAX] 是元素类型为 Tool* 的数组，可只对指针排序而不移动主数组中的 Tool 元素。",
            "int (*row)[3] 是数组指针，可以指向 int[3]，例如 counts[2][3] 的一行。",
            "int* p[3] 中的 p 是一个指向 3 个 int 的指针。",
            "int (*p)[3] 与 int* p[3] 类型等价，只是写法不同。",
            "void sort(Tool arr[], int n) 中的 arr 作为形参时实际按指针传递，函数内不能靠 sizeof(arr) 求元素个数。"
          ],
          answer: [0, 1, 4],
          answerText: "A、B、E",
          explanation: "[] 的优先级高于 *：int* p[3] 先是含 3 个指针的数组（C 错）；加括号后 int (*p)[3] 才是指向含 3 个 int 的数组的指针（B 对、D 错）。view 作为指针数组，排序的是指针副本所指的顺序，不必搬动原对象（A 对）。一维数组形参退化为指针，故 sizeof 只得到指针大小（E 对）。"
        },
        {
          id: "b04",
          type: "fill",
          points: 4,
          title: "给逾期工具排个优先队",
          topic: "选择排序与比较回调",
          kps: ["ch5-sort", "ch4-funcptr", "ch5-struct"],
          stem: "四个工具的日费（分）依次为：T2002→500、T1002→1200、T1001→1200、T2001→800。调用 compareTools 按日费升序做选择排序；日费相同按 ID 的 strcmp 升序。请按排序后的先后顺序填写 ID，以英文逗号分隔。",
          blanks: [
            { label: "排序后的 ID 顺序", answers: ["T2002,T2001,T1001,T1002"], placeholder: "如 T1001,T1002,T2001,T2002" }
          ],
          answerText: "T2002,T2001,T1001,T1002",
          explanation: "日费升序为 500、800、1200、1200，对应 T2002、T2001，以及两个 1200。并列时比较 ID：strcmp(\"T1001\", \"T1002\") < 0，所以 T1001 在 T1002 前。最终顺序 T2002、T2001、T1001、T1002。比较器让排序算法不必知道业务字段的具体含义。"
        },
        {
          id: "b05",
          type: "multi",
          points: 4,
          title: "只读查询也要守住 const",
          topic: "常量成员函数与只读接口",
          kps: ["ch6-constmember", "ch5-constptr", "ch4-refs", "ch4-overload"],
          stem: "关于 const 接口与只读查询路径，下列哪些说法正确？（多选）",
          options: [
            "只读查询可以返回 const Tool*，调用方不能通过这个指针修改原对象。",
            "若把 Inventory 对象声明为 const Inventory& baseline，通过 baseline 只能调用 const 成员函数。",
            "size() const 与 at(int i) const 这样的 const 重载，可被 const 对象或 const 引用调用。",
            "若需要允许修改，应另外提供返回 Tool& 的非 const at 重载，而不是用 const_cast 擅自改掉只读性。",
            "只要把 Tool 的数据成员都改成 public，所有 const 问题都会消失，而且不会破坏封装。"
          ],
          answer: [0, 1, 2, 3],
          answerText: "A、B、C、D",
          explanation: "const 对象只能调用 const 成员函数；返回 const Tool* 或 const Tool& 是把只读承诺传给调用方。需要可写版本时，应提供 const 与非 const 的重载。把字段暴露为 public 虽然能绕过某些访问限制，却破坏封装并削弱对不变量的保护，因此 E 错。"
        }
      ]
    },
    {
      id: "C",
      code: "M3",
      title: "借还之间 · 权限、计费与撤销",
      short: "M3 借还计费",
      points: 20,
      description: "一条命令要按固定顺序过五道门；一次撤销要连账面一起还原。把边界日、禁止撤销与质数小票算准。",
      questions: [
        {
          id: "c01",
          type: "fill",
          points: 4,
          title: "逾期两天，究竟收多少",
          topic: "宽限期与整数分计费",
          kps: ["ch2-ops", "ch3-branch", "ch2-io"],
          stem: "seed = 2026 时 grace = 1、T1001 的 dailyFineCents = 1200。S001 在第 0 天借出 T1001，dueDay = 7，于 currentDay = 10 归还。按 chargeDays = max(0, currentDay − dueDay − grace) 计算。请填写 chargeDays 与按两位小数显示的 fine（例：24.00，带 fine= 前缀不算）。",
          blanks: [
            { label: "chargeDays", answers: ["2"], placeholder: "整数" },
            { label: "fine（元，两位小数）", answers: ["24.00"], placeholder: "如 0.00" }
          ],
          answerText: "chargeDays = 2，fine = 24.00",
          explanation: "chargeDays = max(0, 10 − 7 − 1) = 2。1200 分/天 × 2 天 = 2400 分 = 24.00 元。逾期的第一天是 dueDay + grace 之后的一天；宽限期内归还时 chargeDays 会被截为 0。"
        },
        {
          id: "c02",
          type: "single",
          points: 3,
          title: "哪条错误先冒出来",
          topic: "借出命令的校验优先级",
          kps: ["ch3-branch", "ch7-inherit", "ch2-bit"],
          stem: "种子 2026 下，S004 是存在会员但 flags = 0（无任何权限），T1001 此时已被他人借出。执行 borrow S004 T1001 时，按契约应返回哪个错误？",
          options: ["NO_MEMBER", "NO_TOOL", "NO_PERMISSION", "NOT_AVAILABLE"],
          answer: [2],
          answerText: "C",
          explanation: "借出检查顺序是：会员存在 → 工具存在 → 权限位 → 欠费 → 限额 → 可借状态。S004 存在且 T1001 存在，但 flags 没有 borrow 位（bit 0），所以先返回 NO_PERMISSION，尽管工具也已借出。若权限通过才会继续检查其他条件。"
        },
        {
          id: "c03",
          type: "multi",
          points: 4,
          title: "撤销要还原，但单号不回头",
          topic: "操作栈、回滚与不可回退游标",
          kps: ["ch5-dynamic", "ch4-scope", "ch3-loops"],
          stem: "关于成功操作的 undo、撤销后的账面恢复以及质数小票，下列哪些说法正确？（多选）",
          options: [
            "撤销一笔成功的 RETURN 后，工具恢复为 ON_LOAN，原 borrowerId 与 dueDay 恢复，该会员 active 加 1、欠费减去这笔 fine、全局在借数加 1。",
            "撤销一笔成功的 BORROW 后，工具恢复为 AVAILABLE，原会员与全局在借数各减 1（该流水必须处于可撤销的历史中）。",
            "undo 删除最新流水后，应把 nextReceiptPrime() 的 static 游标回退到上一个质数，让同一单号可以再次使用。",
            "retire 成功会设置 undoFloor = 当前历史条数；此后若 0 < count ≤ undoFloor，undo 应返回 UNDO_BLOCKED。",
            "执行 undo 得到 ERR UNDO_BLOCKED 时，不应删除最新流水，也不应改动任何账面状态。"
          ],
          answer: [0, 1, 3, 4],
          answerText: "A、B、D、E",
          explanation: "撤销的最小单位是最近一条成功 BORROW 或 RETURN：它必须把该操作改动的库存、会员累计、欠费、全局计数以及工具状态一起恢复（A、B 对）。质数小票游标是只增的不可回退状态，撤销只弹历史栈而不退游标（C 错）。退役屏障把旧历史冻结：count 不超过 floor 时 undo 被拒绝且无副作用（D、E 对）。"
        },
        {
          id: "c04",
          type: "fill",
          points: 3,
          title: "一条不能复用的流水号",
          topic: "质数游标、撤销与再次借还",
          kps: ["ch3-algo", "ch4-scope", "ch5-list"],
          stem: "启动 G2：S001 借 T1001（receipt 2）→ day 10 归还（receipt 3）→ undo 这次归还 → day 11 再次归还。随后每个成功操作继续取下一个质数作为 receipt。请依次填写三次成功操作（第一次借出、第一次归还、再次归还）得到的 receipt。",
          blanks: [
            { label: "第一次借出的 receipt", answers: ["2"], placeholder: "质数" },
            { label: "第一次归还的 receipt", answers: ["3"], placeholder: "质数" },
            { label: "再次归还的 receipt", answers: ["5"], placeholder: "质数" }
          ],
          answerText: "2、3、5",
          explanation: "质数游标从 2 开始：第一次成功借出拿到 2，归还拿到 3。undo 只弹出归还流水并回滚账面，不回收已发出的单号；下一次成功归还从游标继续，取下一个质数 5，而不是重新拿 3。"
        },
        {
          id: "c05",
          type: "single",
          points: 3,
          title: "退役之后，旧账翻不得",
          topic: "undoFloor 退役屏障",
          kps: ["ch3-branch", "ch5-dynamic"],
          stem: "在 G1 中退役 T2002 成功后，历史条数为 3，undoFloor 被设为 3。关于之后的 undo 行为，哪项描述符合契约？",
          options: [
            "立即 undo 会返回 ERR UNDO_BLOCKED；若之后新增一条成功操作产生第 4 条历史，undo 只能撤销这条新的第 4 条，不能越过 floor 去改旧账。",
            "退役会清空全部历史记录，之后 undo 返回 ERR NOTHING_TO_UNDO。",
            "退役本身会新增一条 RETIRE 历史，所以下一次 undo 会把 T2002 恢复为在库。",
            "退役会把 undoFloor 清零，之后任何一次 undo 都可以一直回滚到启动。"
          ],
          answer: [0],
          answerText: "A",
          explanation: "退役不是可撤销的普通流水，它冻结已有历史：undoFloor 记录了受保护的旧记录条数。当前 count = 3 且 0 < count ≤ 3，所以 undo 返回 ERR UNDO_BLOCKED。新操作让 count 变成 4 后，只允许撤回 floor 以上的部分，回到 3 就不能再退。这样可保证退役后的基线不被改账。"
        },
        {
          id: "c06",
          type: "single",
          points: 3,
          title: "最近记录，默认看几条",
          topic: "默认参数与倒序输出",
          kps: ["ch4-macro", "ch5-list"],
          stem: "当前历史链表共有 3 条记录。执行不带参数的 recent 命令（函数签名为 void recent(int k = 3)），下列哪一行最符合契约的输出格式与计数？",
          options: [
            "END RECENT shown=3 total=3",
            "END RECENT shown=0 total=3",
            "END RECENT shown=2 total=3",
            "END RECENT count=3 length=3"
          ],
          answer: [0],
          answerText: "A",
          explanation: "default argument k = 3，且显示数量为 min(k, total) = min(3, 3) = 3；按契约统计行是 END RECENT shown=<显示条数> total=<总条数>。若显式传入 k 大于总数也只显示已有记录；不带参数不应变成 0 条。"
        }
      ]
    },
    {
      id: "D",
      code: "M4",
      title: "把对象管好 · 构造、深拷贝与继承",
      short: "M4 对象模型",
      points: 17,
      description: "对象不是一团随意的字段：构造有次序，拷贝有深浅，继承要处理切片，静态成员则属于类而不是某一个对象。",
      questions: [
        {
          id: "d01",
          type: "single",
          points: 3,
          title: "构造的接力顺序",
          topic: "基类与成员初始化顺序",
          kps: ["ch7-order", "ch6-ctor", "ch7-inherit"],
          stem: "StudentMember 公有继承 Member，并拥有按声明顺序排列的 grade、major 等成员。创建一个 StudentMember 对象时，下列哪项是正确的构造顺序？",
          options: [
            "先执行 StudentMember 构造函数体，再构造 Member 基类，最后构造成员。",
            "先构造 Member 基类，再按声明顺序构造成员，最后执行 StudentMember 构造函数体。",
            "完全按初始化列表书写的先后顺序构造，与成员声明顺序无关。",
            "先构造成员，再构造基类；析构也保持同样的先后顺序。"
          ],
          answer: [1],
          answerText: "B",
          explanation: "派生类对象要先有基类子对象，再有自己按声明顺序初始化好的成员，最后才进入派生类构造函数体。初始化列表的书写顺序并不能覆盖成员声明顺序。析构顺序与构造相反：先执行派生类析构体、再析构成员、最后基类。"
        },
        {
          id: "d02",
          type: "single",
          points: 3,
          title: "一次看起来很省事的拷贝",
          topic: "默认拷贝构造的浅拷贝陷阱",
          kps: ["ch6-copy", "ch4-memory", "ch5-dynamic", "ch6-class", "ch1-paradigm"],
          stem: "Inventory 内部用指针 data 管理一块 new[] 动态数组。若没有自定义拷贝构造函数，执行 Inventory baseline = inventory; 最可能发生什么？",
          options: [
            "编译器生成的默认拷贝构造只复制指针值；两个对象指向同一块缓冲区，改一个会影响另一个，析构时还会重复 delete[]。",
            "编译器会自动识别 new[] 并完成逐元素的深拷贝，因此一定安全。",
            "程序直接无法通过编译，因为含指针的类不能拷贝。",
            "只复制 capacity 这个整数，data 自动置空，所以两个对象互不影响。"
          ],
          answer: [0],
          answerText: "A",
          explanation: "默认拷贝构造执行逐成员的拷贝赋值：整数和容量被复制，但裸指针只复制地址，不会复制它指向的动态数组。于是两个对象共享所有权：一个对象修改数据会影响另一个（别名），销毁时同一地址被 delete[] 两次，属于未定义行为。正确做法是自定义拷贝构造，重新分配并按原长度复制每个元素；用构造/析构封装资源、维护类的不变量，也正是面向对象封装与面向过程裸数组管理的差别。"
        },
        {
          id: "d03",
          type: "multi",
          points: 4,
          title: "整个类的共同账本",
          topic: "静态成员、友元与对象计数",
          kps: ["ch6-static", "ch6-friend", "ch5-constptr", "ch6-class", "ch6-oop"],
          stem: "关于 Inventory 的静态计数与友元比较，下列哪些说法正确？（多选）",
          options: [
            "static int liveCount; 是类内声明，需要在类外定义一次；所有 Inventory 对象共享这一份计数。",
            "static int liveInventories() 没有 this 指针，不能直接访问某个对象的非静态成员。",
            "友元函数不是类的成员函数；它可以访问该类的私有成员，但友元关系不自动传递给其他类。",
            "按契约，自定义拷贝构造每产生一个 Inventory 副本也应把 liveCount 加 1，析构时减 1；static 成员函数读取的是共享后的计数。",
            "把比较函数声明为 friend 就能替代深拷贝，让两个 Inventory 安全地共享同一块 new[] 数组。"
          ],
          answer: [0, 1, 2, 3],
          answerText: "A、B、C、D",
          explanation: "静态数据成员属于类，类内只是声明，必须有且仅有一次类外定义；静态成员函数没有隐含 this，因此只能直接访问静态成员。友元是受控的访问授权，不是成员、也不继承或传递。拷贝构造创建了新对象，所以按契约也要维护 liveCount。友元只能改变访问权限，不能解决析构时双重释放的语义问题，E 错。"
        },
        {
          id: "d04",
          type: "fill",
          points: 4,
          title: "数一数还活着几个对象",
          topic: "构造、拷贝构造与析构计数",
          kps: ["ch6-static", "ch6-copy", "ch6-ctor"],
          stem: "在一个没有其他 Inventory 对象的新作用域中：先定义 Inventory a;，再执行 Inventory b = a; 与 Inventory c = a;。按契约每次构造和拷贝构造都让 liveCount 加 1，每次析构减 1。请填写三条语句都执行后、以及随后销毁 b 后的 liveInventories() 返回值。",
          blanks: [
            { label: "构造与两次拷贝后", answers: ["3"], placeholder: "整数" },
            { label: "销毁 b 后", answers: ["2"], placeholder: "整数" }
          ],
          answerText: "3、2",
          explanation: "默认构造 a 得到 1 个活对象，两次拷贝构造分别得到 b、c，因此 liveCount = 3。销毁 b 时其析构函数把计数减 1，但 a、c 仍在作用域内，所以剩余 2。这正是静态计数可观察到的类级别不变量；不要把拷贝 b = a 当成别名而少算一个对象。"
        },
        {
          id: "d05",
          type: "single",
          points: 3,
          title: "引用不切片，按值会切片",
          topic: "基类引用与对象切片",
          kps: ["ch7-slice", "ch7-inherit", "ch6-copy", "ch6-oop"],
          stem: "已有 StudentMember s，它公有继承 Member。现执行 const Member& ref = s; Member sliced = s;。下列哪项正确？",
          options: [
            "ref 与 s 的基类子对象关联，并没有创建新对象；sliced 是按值产生的副本，只保留 Member 那部分，grade、major 等派生类部分被切掉。",
            "ref 与 sliced 都可以借助基类接口访问 grade、major。",
            "sliced 与 s 共享全部字段，包括派生类新增的成员。",
            "把派生类对象绑定到基类引用一定会编译失败，因为类型不同。"
          ],
          answer: [0],
          answerText: "A",
          explanation: "派生类对象可以绑定到基类引用/指针，ref 指向的仍是 s 的基类子对象，不复制对象；但通过 Member 接口只能使用基类成员。用 Member 按值初始化 sliced 时调用基类拷贝构造，新对象类型就是 Member，派生类新增部分不会被复制，叫对象切片。若在基类中需要保留多态行为，通常要配合虚函数/虚析构，但这超出本次单文件考核的考点。"
        }
      ]
    },
    {
      id: "E",
      code: "M5",
      title: "交付验收 · 在三道编程题里真正运行",
      short: "M5 在线编码",
      points: 25,
      description: "不是补全一句话，而是写出能读输入、做判断、给出正确输出的完整程序。先在草稿上自测样例，再交卷运行隐藏用例；三题合计 25 分。",
      questions: [
        {
          id: "e01",
          type: "code",
          points: 8,
          title: "权限小票：让每一位都开口",
          topic: "位运算、字符表与格式化输出",
          kps: ["ch2-bit", "ch3-loops", "ch2-io", "ch5-array"],
          answerText: "参考解答见题末解析区；核心是逐位检查与查表格式化",
          stem: "读入 n（1 ≤ n ≤ 20），接着读入 n 个 0～15 的整数 flags。每位权限占 flags 的一个二进制位：bit 0 = borrow，bit 1 = return，bit 2 = report，bit 3 = admin（也是借用、归还、交班报告、管理预留四类权限）。对每个 flags，输出一行八项：\nflags=<十进制> bin=<恰好8位二进制> hex=<0x 加两位大写十六进制> borrow=<YES/NO> return=<YES/NO> report=<YES/NO> admin=<YES/NO>\n\n示例：flags=3 时 bin=00000011、hex=0x03，borrow=YES、return=YES、report=NO、admin=NO。注意字段之间有且只有一个空格，行末不要多余空格；YES 表示该权限位为 1。",
          inputFormat: "第一行整数 n；第二行 n 个用空白分隔的整数 flags。",
          outputFormat: "n 行，每行按题目给定字段顺序输出；十六进制字母大写并补齐两位。",
          samples: [
            {
              input: "2\n3 15\n",
              expected: "flags=3 bin=00000011 hex=0x03 borrow=YES return=YES report=NO admin=NO\nflags=15 bin=00001111 hex=0x0F borrow=YES return=YES report=YES admin=YES\n"
            }
          ],
          starter: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    for (int i = 0; i < n; i++) {\n        int flags;\n        cin >> flags;\n        // TODO: 输出八项；先想清楚每一位如何检查\n\n    }\n    return 0;\n}\n",
          reference: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    const char hexDigits[] = \"0123456789ABCDEF\";\n    for (int i = 0; i < n; i++) {\n        int flags;\n        cin >> flags;\n        int v = flags & 15;\n        cout << \"flags=\" << v << \" bin=\";\n        for (int bit = 7; bit >= 0; bit--) cout << ((v >> bit) & 1);\n        cout << \" hex=0x\" << hexDigits[(v >> 4) & 15] << hexDigits[v & 15];\n        cout << \" borrow=\" << ((v & 1) ? \"YES\" : \"NO\");\n        cout << \" return=\" << ((v & 2) ? \"YES\" : \"NO\");\n        cout << \" report=\" << ((v & 4) ? \"YES\" : \"NO\");\n        cout << \" admin=\" << ((v & 8) ? \"YES\" : \"NO\") << \"\\n\";\n    }\n    return 0;\n}\n",
          tests: [
            {
              input: "2\n3 15\n",
              expected: "flags=3 bin=00000011 hex=0x03 borrow=YES return=YES report=NO admin=NO\nflags=15 bin=00001111 hex=0x0F borrow=YES return=YES report=YES admin=YES\n"
            },
            {
              input: "1\n0\n",
              expected: "flags=0 bin=00000000 hex=0x00 borrow=NO return=NO report=NO admin=NO\n"
            },
            {
              input: "5\n1 2 4 8 15\n",
              expected: "flags=1 bin=00000001 hex=0x01 borrow=YES return=NO report=NO admin=NO\nflags=2 bin=00000010 hex=0x02 borrow=NO return=YES report=NO admin=NO\nflags=4 bin=00000100 hex=0x04 borrow=NO return=NO report=YES admin=NO\nflags=8 bin=00001000 hex=0x08 borrow=NO return=NO report=NO admin=YES\nflags=15 bin=00001111 hex=0x0F borrow=YES return=YES report=YES admin=YES\n"
            },
            {
              input: "2\n5 10\n",
              expected: "flags=5 bin=00000101 hex=0x05 borrow=YES return=NO report=YES admin=NO\nflags=10 bin=00001010 hex=0x0A borrow=NO return=YES report=NO admin=YES\n"
            }
          ],
          scoring: "4 组用例等权，每组 2 分；全部通过得 8 分。",
          explanation: "先想清权限检查：第 k 位是否为 1 可写 (v & (1 << k)) != 0 或 ((v >> k) & 1) == 1，在位运算结果上直接做条件判断。八位二进制可从最高位到最低位逐位输出；(v >> bit) & 1 会得到 0 或 1。十六进制每 4 位对应一个字符，0～15 查表可得 0～F；用大写字符表并固定输出两位，才能满足 0x0F 而不是 0xF。不要用 std::bitset 之类可能未被 JSCPP 完整支持的库；用循环和位运算最稳。"
        },
        {
          id: "e02",
          type: "code",
          points: 8,
          title: "逾期计费器：把宽限日算对",
          topic: "整数取模、条件表达式与循环",
          kps: ["ch2-ops", "ch2-types", "ch3-branch", "ch3-loops", "ch2-io"],
          answerText: "参考解答见题末解析区；grace = seed % 3，差值小于 0 时归零",
          stem: "读入启动种子 seed（0 ≤ seed ≤ 10^9）与正整数 q（1 ≤ q ≤ 100）。契约规定 grace = seed % 3。接下来 q 行，每行是 dueDay、currentDay、dailyFineCents 三个整数。对每次查询计算：\nchargeDays = max(0, currentDay − dueDay − grace)\nfineCents = chargeDays × dailyFineCents\n每行输出 chargeDays=<chargeDays> fineCents=<fineCents>。\n\n注意：即使 currentDay 在宽限期内，也要输出 chargeDays=0 与 fineCents=0；金额始终用整数分计算。保证结果在 64 位整数范围内。",
          inputFormat: "第一行 seed；第二行 q；随后 q 行，每行三个整数 dueDay、currentDay、dailyFineCents（以单个空格分隔）。",
          outputFormat: "q 行，每行依次输出 chargeDays=<整数> 与 fineCents=<整数>，中间一个空格。",
          samples: [
            {
              input: "2026\n4\n7 8 1200\n7 10 1200\n5 9 800\n7 11 500\n",
              expected: "chargeDays=0 fineCents=0\nchargeDays=2 fineCents=2400\nchargeDays=3 fineCents=2400\nchargeDays=3 fineCents=1500\n"
            },
            {
              input: "2025\n3\n7 10 1200\n7 7 800\n3 10 400\n",
              expected: "chargeDays=3 fineCents=3600\nchargeDays=0 fineCents=0\nchargeDays=7 fineCents=2800\n"
            }
          ],
          starter: "#include <iostream>\nusing namespace std;\n\nint main() {\n    long long seed;\n    cin >> seed;\n    long long grace = seed % 3;  // 2026 % 3 == 1\n    int q;\n    cin >> q;\n    for (int i = 0; i < q; i++) {\n        long long dueDay, currentDay, dailyFineCents;\n        cin >> dueDay >> currentDay >> dailyFineCents;\n        // TODO: 算 chargeDays 与 fineCents 并输出\n\n    }\n    return 0;\n}\n",
          reference: "#include <iostream>\nusing namespace std;\n\nint main() {\n    long long seed;\n    cin >> seed;\n    long long grace = seed % 3;\n    int q;\n    cin >> q;\n    for (int i = 0; i < q; i++) {\n        long long dueDay, currentDay, dailyFineCents;\n        cin >> dueDay >> currentDay >> dailyFineCents;\n        long long chargeDays = currentDay - dueDay - grace;\n        if (chargeDays < 0) chargeDays = 0;\n        long long fineCents = chargeDays * dailyFineCents;\n        cout << \"chargeDays=\" << chargeDays << \" fineCents=\" << fineCents << \"\\n\";\n    }\n    return 0;\n}\n",
          tests: [
            {
              input: "2026\n4\n7 8 1200\n7 10 1200\n5 9 800\n7 11 500\n",
              expected: "chargeDays=0 fineCents=0\nchargeDays=2 fineCents=2400\nchargeDays=3 fineCents=2400\nchargeDays=3 fineCents=1500\n"
            },
            {
              input: "2025\n3\n7 10 1200\n7 7 800\n3 10 400\n",
              expected: "chargeDays=3 fineCents=3600\nchargeDays=0 fineCents=0\nchargeDays=7 fineCents=2800\n"
            },
            {
              input: "2024\n3\n7 9 500\n7 10 1200\n3 14 70\n",
              expected: "chargeDays=0 fineCents=0\nchargeDays=1 fineCents=1200\nchargeDays=9 fineCents=630\n"
            },
            {
              input: "0\n3\n1 1 1\n1 2 1\n100 99 9999\n",
              expected: "chargeDays=0 fineCents=0\nchargeDays=1 fineCents=1\nchargeDays=0 fineCents=0\n"
            }
          ],
          scoring: "4 组用例等权，每组 2 分；全部通过得 8 分。",
          explanation: "grace 在循环外根据 seed 算一次。对每条查询先算差值，再用 if 把负数归零：max(0, d) 就是 d < 0 ? 0 : d。随后用 chargeDays × dailyFineCents 得到 fineCents。常见错误有：忘记宽限期、只在 chargeDays 为负时置 0 而漏掉「只 overdue 一天」的边界、把 cents 再除以 100 输出、或使用会被截断的窄整数。输入规模不大，但用 long long 更稳妥。"
        },
        {
          id: "e03",
          type: "code",
          points: 9,
          title: "质数小票与不会回头的游标",
          topic: "函数、静态局部变量、栈与质数判定",
          kps: ["ch4-functions", "ch4-scope", "ch3-algo", "ch3-loops", "ch3-switch", "ch3-jumps", "ch5-array", "ch5-list", "ch1-process", "ch1-lex"],
          answerText: "参考解答见题末解析区；用 static 游标配合质数判定、栈与 switch 分发",
          stem: "小票编号按质数从 2 开始依次发放。请实现 nextReceiptPrime()，每次调用返回下一个尚未发出的质数；再处理 m 条操作（1 ≤ m ≤ 200）：\n• N：领取下一张质数小票，把它压入当前小票栈，输出 OK <p>。\n• U：撤销最新小票；若栈非空，弹出并输出 UNDO <p>；若栈空，输出 ERR NOTHING_TO_UNDO。\n无论 U 弹出多少张小票，nextReceiptPrime() 的游标都不能回退，也不能重复发行之前已经发出过的质数。初始栈为空。",
          inputFormat: "第一行 m；接下来 m 行，每行一个大写字符 N 或 U。",
          outputFormat: "每条操作输出一行：OK <p>、UNDO <p> 或 ERR NOTHING_TO_UNDO。",
          samples: [
            {
              input: "5\nN\nN\nU\nN\nN\n",
              expected: "OK 2\nOK 3\nUNDO 3\nOK 5\nOK 7\n"
            }
          ],
          starter: "#include <iostream>\nusing namespace std;\n\n// 用 static 保存游标：每次调用返回下一个尚未发出的质数，游标不能回退。\nstatic int candidate = 2;\nint nextReceiptPrime() {\n    // TODO: 完成质数判定，返回质数后让 candidate 前进到下一个待试整数\n\n    return 2;\n}\n\nint main() {\n    int m;\n    cin >> m;\n    int stack[256];\n    int top = 0;\n    for (int i = 0; i < m; i++) {\n        char op;\n        cin >> op;\n        // TODO: 处理 N 与 U\n\n    }\n    return 0;\n}\n",
          reference: "#include <iostream>\nusing namespace std;\n\nstatic int candidate = 2;\nint nextReceiptPrime() {\n    while (true) {\n        bool isPrime = true;\n        for (int d = 2; d * d <= candidate; d++) {\n            if (candidate % d == 0) {\n                isPrime = false;\n                break;\n            }\n        }\n        if (isPrime) {\n            int result = candidate;\n            candidate++;\n            return result;\n        }\n        candidate++;\n    }\n}\n\nint main() {\n    int m;\n    cin >> m;\n    int stack[256];\n    int top = 0;\n    for (int i = 0; i < m; i++) {\n        char op;\n        cin >> op;\n        switch (op) {\n            case 'N': {\n                int p = nextReceiptPrime();\n                stack[top++] = p;\n                cout << \"OK \" << p << \"\\n\";\n                break;\n            }\n            case 'U': {\n                if (top == 0) {\n                    cout << \"ERR NOTHING_TO_UNDO\\n\";\n                } else {\n                    int p = stack[--top];\n                    cout << \"UNDO \" << p << \"\\n\";\n                }\n                break;\n            }\n        }\n    }\n    return 0;\n}\n",
          tests: [
            {
              input: "5\nN\nN\nU\nN\nN\n",
              expected: "OK 2\nOK 3\nUNDO 3\nOK 5\nOK 7\n"
            },
            {
              input: "3\nU\nN\nU\n",
              expected: "ERR NOTHING_TO_UNDO\nOK 2\nUNDO 2\n"
            },
            {
              input: "8\nN\nN\nN\nN\nN\nN\nN\nN\n",
              expected: "OK 2\nOK 3\nOK 5\nOK 7\nOK 11\nOK 13\nOK 17\nOK 19\n"
            },
            {
              input: "6\nN\nN\nU\nU\nN\nN\n",
              expected: "OK 2\nOK 3\nUNDO 3\nUNDO 2\nOK 5\nOK 7\n"
            }
          ],
          scoring: "4 组用例等权，按通过比例计 9 分；全部通过得 9 分。",
          explanation: "文件作用域的 static int candidate 初始化一次，生命周期贯穿整个程序；它在多次 nextReceiptPrime 调用之间保留上次留下的值。每轮用 d 从 2 试到 d*d ≤ candidate；发现因子立即标记非质数并 break。命中质数时先记下结果，再把 candidate 改成下一个待试整数并返回；这样下次调用不会重复返回旧质数。主程序中 top 指向栈顶的下一个空位：压栈 stack[top++] = p；弹栈用 --top 后再取元素。参考解用 switch 识别字符命令并在每个 case 末尾 break；若漏写 break 会穿透到下一个分支。U 且 top==0 时只报错，不改动任何状态。若游标每轮都被重置为 2，就会永远只发 2；若在 U 时改游标，再次 N 会重复发出旧质数。本题参考解采用文件作用域 static 变量，以兼容浏览器内 JSCPP 对静态局部变量的实现限制。"
        }
      ]
    }
  ]
};
