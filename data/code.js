import { code } from './helpers.js';

export default [
  code('ch3-loops', '各位数字之和',
    '读入一个非负整数 n，输出它的十进制各位数字之和。要求用循环逐位取出数字。例如 12345 的各位和为 1+2+3+4+5=15。',
    '一行，一个非负整数 n（0 ≤ n ≤ 10^9）。',
    '一行，一个整数，表示各位数字之和。',
    [{ input: '12345\n', output: '15\n' }, { input: '1000\n', output: '1\n' }],
    `#include <iostream>
using namespace std;
int main() {
    long long n;
    cin >> n;
    // TODO: 循环取 n % 10 并累加，再令 n /= 10
    return 0;
}`,
    `#include <iostream>
using namespace std;
int main() {
    long long n, sum = 0;
    cin >> n;
    while (n > 0) {
        sum += n % 10;
        n /= 10;
    }
    cout << sum << endl;
    return 0;
}`,
    [{ input: '12345\n', output: '15\n' }, { input: '9\n', output: '9\n' }, { input: '1000\n', output: '1\n' }, { input: '999999999\n', output: '81\n' }, { input: '0\n', output: '0\n' }],
    '循环不变式：sum 保存已取出的低位数字之和。n%10 得到当前个位，n/=10 丢弃它；n=0 时退出，也自然处理了输入 0。时间复杂度 O(位数)，额外空间 O(1)。'),

  code('ch3-algo', '区间素数计数',
    '读入两个正整数 L、R，统计闭区间 [L, R] 内素数的个数。请把素性判断写成函数，并利用“若存在大于 1 的真因子，则至少有一个不超过平方根”的性质优化试除。',
    '一行两个整数 L、R（1 ≤ L ≤ R ≤ 2000）。',
    '输出区间内素数的个数。',
    [{ input: '2 10\n', output: '4\n' }, { input: '14 16\n', output: '0\n' }],
    `#include <iostream>
using namespace std;
bool isPrime(int x) {
    // TODO: 处理小于 2 的数，并试除到平方根
    return false;
}
int main() {
    int L, R, count = 0;
    cin >> L >> R;
    for (int x = L; x <= R; ++x)
        if (isPrime(x)) ++count;
    cout << count << endl;
    return 0;
}`,
    `#include <iostream>
using namespace std;
bool isPrime(int x) {
    if (x < 2) return false;
    for (int d = 2; d * d <= x; ++d)
        if (x % d == 0) return false;
    return true;
}
int main() {
    int L, R, count = 0;
    cin >> L >> R;
    for (int x = L; x <= R; ++x)
        if (isPrime(x)) ++count;
    cout << count << endl;
    return 0;
}`,
    [{ input: '2 10\n', output: '4\n' }, { input: '1 1\n', output: '0\n' }, { input: '14 16\n', output: '0\n' }, { input: '100 200\n', output: '21\n' }, { input: '997 997\n', output: '1\n' }],
    '1 不是素数，2 是素数。对 x≥2，从 d=2 试到 d*d≤x；一旦整除立即返回 false。枚举区间并累计。最坏 O((R-L+1)√R)，空间 O(1)。'),

  code('ch4-functions', '用函数计算组合数',
    '读入 n 和 k（0 ≤ k ≤ n ≤ 10），利用公式 C(n,k) = n! / (k!(n-k)!) 输出组合数。请至少编写一个求阶乘的函数并在 main 中调用。',
    '一行两个整数 n、k。',
    '输出一个整数 C(n,k)。',
    [{ input: '5 2\n', output: '10\n' }, { input: '6 3\n', output: '20\n' }],
    `#include <iostream>
using namespace std;
int fact(int x) {
    // TODO: 用循环计算并返回 x!
    return 0;
}
int main() {
    int n, k;
    cin >> n >> k;
    // TODO: 输出 n! / (k! * (n-k)!)
    return 0;
}`,
    `#include <iostream>
using namespace std;
int fact(int x) {
    int r = 1;
    for (int i = 2; i <= x; ++i) r *= i;
    return r;
}
int main() {
    int n, k;
    cin >> n >> k;
    cout << fact(n) / (fact(k) * fact(n - k)) << endl;
    return 0;
}`,
    [{ input: '5 2\n', output: '10\n' }, { input: '6 3\n', output: '20\n' }, { input: '10 5\n', output: '252\n' }, { input: '10 0\n', output: '1\n' }, { input: '7 7\n', output: '1\n' }],
    'n≤10，10! 在 int 范围内。fact 用循环从 2 乘到 x，0! 和 1! 都自然得到 1；三个阶乘分别求值后按公式作整数除法。主问题被分解为独立可复用的函数。'),

  code('ch4-recursion', '递归求最大公约数',
    '读入两个正整数 a、b，使用递归的辗转相除法求它们的最大公约数：gcd(a,b) = b（当 b=0），否则 gcd(a,b) = gcd(b, a % b)。',
    '一行两个正整数 a、b（1 ≤ a,b ≤ 10^9）。',
    '输出 a 与 b 的最大公约数。',
    [{ input: '12 18\n', output: '6\n' }, { input: '17 5\n', output: '1\n' }],
    `#include <iostream>
using namespace std;
int gcd(int a, int b) {
    // TODO: 递归出口是 b == 0
    return 0;
}
int main() {
    int a, b;
    cin >> a >> b;
    cout << gcd(a, b) << endl;
    return 0;
}`,
    `#include <iostream>
using namespace std;
int gcd(int a, int b) {
    if (b == 0) return a;
    return gcd(b, a % b);
}
int main() {
    int a, b;
    cin >> a >> b;
    cout << gcd(a, b) << endl;
    return 0;
}`,
    [{ input: '12 18\n', output: '6\n' }, { input: '17 5\n', output: '1\n' }, { input: '100 75\n', output: '25\n' }, { input: '48 18\n', output: '6\n' }, { input: '1000000000 600000000\n', output: '200000000\n' }],
    '终止条件 b==0 时 a 就是最大公约数；否则余数一定严格小于 b，问题规模下降并最终到达出口。递归深度为 O(log min(a,b))。'),

  code('ch4-refs', '用指针交换并排序两个数',
    '读入两个整数 a、b，编写并使用 `void swap(int *x, int *y)`，交换两个实参的值，然后输出较小的数在前、较大的数在后。必须让交换真正修改 main 中的变量。',
    '一行两个整数 a、b（-10^6 ≤ a,b ≤ 10^6）。',
    '一行两个整数，以空格分隔，先小后大。',
    [{ input: '5 2\n', output: '2 5\n' }, { input: '-3 7\n', output: '-3 7\n' }],
    `#include <iostream>
using namespace std;
void swap(int *x, int *y) {
    // TODO: 通过解引用交换 *x 与 *y
}
int main() {
    int a, b;
    cin >> a >> b;
    if (a > b) swap(&a, &b);
    cout << a << " " << b << endl;
    return 0;
}`,
    `#include <iostream>
using namespace std;
void swap(int *x, int *y) {
    int t = *x;
    *x = *y;
    *y = t;
}
int main() {
    int a, b;
    cin >> a >> b;
    if (a > b) swap(&a, &b);
    cout << a << " " << b << endl;
    return 0;
}`,
    [{ input: '5 2\n', output: '2 5\n' }, { input: '-3 7\n', output: '-3 7\n' }, { input: '4 4\n', output: '4 4\n' }, { input: '100 -1\n', output: '-1 100\n' }],
    'x、y 保存 main 中 a、b 的地址。交换 *x、*y 就是在修改实参本身；若不用指针或引用，形参只是副本，交换不会反映到 main。'),

  code('ch4-scope', '同名变量的作用域遮蔽',
    '读入整数 n。在外层先定义 `int x = n` 并输出；进入第一层代码块，定义同名变量 `int x = n + 1`，输出它；再进入第二层代码块，定义同名变量 `int x = n + 2`，输出它。随后退出内层，再输出一次第一层的 x；退出外层，最后再输出一次最外层的 x。全部输出在同一行，以空格分隔。',
    '一行一个整数 n（-100 ≤ n ≤ 100）。',
    '一行五个整数：依次为退出各层后当时可见的 x。',
    [{ input: '1\n', output: '1 2 3 2 1\n' }, { input: '0\n', output: '0 1 2 1 0\n' }],
    `#include <iostream>
using namespace std;
int main() {
    int n;
    cin >> n;
    int x = n;
    cout << x;
    // TODO: 在第一层代码块中定义 int x = n + 1 并输出；
    //       在第二层代码块中定义 int x = n + 2 并输出；
    //       离开内层和外层时，各输出一次当时可见的 x（含前导空格）。
    cout << endl;
    return 0;
}`,
    `#include <iostream>
using namespace std;
int main() {
    int n;
    cin >> n;
    int x = n;
    cout << x;
    {
        int x = n + 1;
        cout << " " << x;
        {
            int x = n + 2;
            cout << " " << x;
        }
        cout << " " << x;
    }
    cout << " " << x << endl;
    return 0;
}`,
    [{ input: '1\n', output: '1 2 3 2 1\n' }, { input: '0\n', output: '0 1 2 1 0\n' }, { input: '10\n', output: '10 11 12 11 10\n' }, { input: '-3\n', output: '-3 -2 -1 -2 -3\n' }],
    '块作用域从变量声明处开始，到所在花括号结束。内层声明的 x 会遮蔽外层同名变量，离开代码块后外层 x 重新可见。因此依次输出 1 2 3 2 1（以 n=1 为例）。注意：若在声明语句的初始化式中写 `int x = x + 1`，右侧的 x 正是尚未初始化的新变量，不能用来读取外层变量。'),

  code('ch5-array', '原地删除指定元素',
    '读入 n 个整数和一个待删除的整数 x。用数组保存这些数，将所有等于 x 的元素删除，其余元素保持原来的相对顺序。先输出剩余元素个数，再输出剩余元素（空格分隔）。',
    '第一行两个整数 n、x（1 ≤ n ≤ 100）；第二行 n 个整数（-1000～1000）。',
    '第一行一个整数，表示剩余个数 m；第二行依次输出剩余元素，相邻以空格分隔。',
    [{ input: '6 2\n1 2 3 2 4 2\n', output: '3\n1 3 4\n' }, { input: '3 9\n1 2 3\n', output: '3\n1 2 3\n' }],
    `#include <iostream>
using namespace std;
int main() {
    int a[105], n, x;
    cin >> n >> x;
    for (int i = 0; i < n; ++i) cin >> a[i];
    // TODO: 用读、写两个下标完成原地筛选，然后输出
    return 0;
}`,
    `#include <iostream>
using namespace std;
int main() {
    int a[105], n, x, m = 0;
    cin >> n >> x;
    for (int i = 0; i < n; ++i) cin >> a[i];
    for (int i = 0; i < n; ++i)
        if (a[i] != x) a[m++] = a[i];
    cout << m << endl;
    for (int i = 0; i < m; ++i) {
        if (i) cout << " ";
        cout << a[i];
    }
    cout << endl;
    return 0;
}`,
    [{ input: '6 2\n1 2 3 2 4 2\n', output: '3\n1 3 4\n' }, { input: '3 9\n1 2 3\n', output: '3\n1 2 3\n' }, { input: '4 5\n5 5 5 5\n', output: '0\n\n' }, { input: '5 -1\n-1 0 -1 8 -1\n', output: '2\n0 8\n' }],
    '不必每删一个就整体前移。用 m 指向下一个保留元素应写入的位置，i 从左向右扫描：a[i] 不等于 x 就写到 a[m++]；最后前 m 个就是结果。每个元素只扫描一次，O(n) 时间、O(1) 额外空间。'),

  code('ch5-sort', '冒泡排序从小到大',
    '读入 n 个整数，使用冒泡排序将它们按非递减顺序排列并输出。可以加入“本趟没有发生交换就提前结束”的优化。',
    '第一行一个整数 n（1 ≤ n ≤ 100）；第二行 n 个整数（-1000～1000）。',
    '一行，从小到大输出 n 个整数，相邻以空格分隔。',
    [{ input: '5\n5 2 9 1 3\n', output: '1 2 3 5 9\n' }, { input: '6\n3 3 2 2 1 1\n', output: '1 1 2 2 3 3\n' }],
    `#include <iostream>
using namespace std;
int main() {
    int a[105], n;
    cin >> n;
    for (int i = 0; i < n; ++i) cin >> a[i];
    // TODO: 冒泡排序：相邻逆序则交换，每趟把当前最大值放到末尾
    for (int i = 0; i < n; ++i) {
        if (i) cout << " ";
        cout << a[i];
    }
    cout << endl;
    return 0;
}`,
    `#include <iostream>
using namespace std;
int main() {
    int a[105], n;
    cin >> n;
    for (int i = 0; i < n; ++i) cin >> a[i];
    for (int i = 0; i < n - 1; ++i) {
        bool swapped = false;
        for (int j = 0; j < n - 1 - i; ++j)
            if (a[j] > a[j + 1]) {
                int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
                swapped = true;
            }
        if (!swapped) break;
    }
    for (int i = 0; i < n; ++i) {
        if (i) cout << " ";
        cout << a[i];
    }
    cout << endl;
    return 0;
}`,
    [{ input: '5\n5 2 9 1 3\n', output: '1 2 3 5 9\n' }, { input: '1\n7\n', output: '7\n' }, { input: '6\n3 3 2 2 1 1\n', output: '1 1 2 2 3 3\n' }, { input: '8\n10 -1 0 10 -5 3 3 8\n', output: '-5 -1 0 3 3 8 10 10\n' }],
    '外层控制趟数，内层 j 从 0 到 n-2-i 比较相邻元素，逆序就交换。每趟把未排序区最大值送到末尾；没有交换说明已经有序。比较次数最坏 O(n²)，相等元素不交换，因此稳定。'),

  code('ch5-cstring', '字符数组统计元音',
    '读入一个不含空格的英文单词（只含大小写字母），用字符数组保存，统计其中小写元音字母 a、e、i、o、u 的个数。大写元音不计数。',
    '一行，一个只含英文字母的非空字符串（长度 ≤ 100）。',
    '输出一个小写元音个数。',
    [{ input: 'programming\n', output: '3\n' }, { input: 'Education\n', output: '4\n' }],
    `#include <iostream>
using namespace std;
int main() {
    char s[105];
    cin >> s;
    int count = 0;
    // TODO: 遍历到字符串结尾 '\\0'，判断小写元音
    cout << count << endl;
    return 0;
}`,
    `#include <iostream>
using namespace std;
int main() {
    char s[105];
    cin >> s;
    int count = 0;
    for (int i = 0; s[i] != '\\0'; ++i) {
        char c = s[i];
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u')
            ++count;
    }
    cout << count << endl;
    return 0;
}`,
    [{ input: 'programming\n', output: '3\n' }, { input: 'AEIOU\n', output: '0\n' }, { input: 'education\n', output: '5\n' }, { input: 'rhythm\n', output: '0\n' }, { input: 'a\n', output: '1\n' }],
    '字符数组用 cin>> 读入时会在末尾自动补 \\0，可作为循环终止标志；数组容量 105 也足够容纳长度 100 的串和结尾空字符。逐一检查五个小写元音并累加，O(长度) 时间。'),

  code('ch5-arrayparams', '二维字符数组：最高分学生',
    '读入 n 名学生的姓名和成绩，用二维字符数组 `char name[105][25]` 保存姓名，用一维整型数组保存成绩。输出成绩最高的学生姓名与成绩；若最高分并列，输出最先出现的那一位。',
    '第一行一个整数 n（1 ≤ n ≤ 100）；接下来 n 行，每行一个不含空格的姓名（长度 ≤ 20）和一个整数成绩（0～100）。',
    '一行，最高分学生的姓名和成绩，用空格分隔。',
    [{ input: '3\nalice 85\nbob 92\ncarol 78\n', output: 'bob 92\n' }, { input: '2\namy 90\nben 90\n', output: 'amy 90\n' }],
    `#include <iostream>
using namespace std;
int main() {
    char name[105][25];
    int score[105], n;
    cin >> n;
    for (int i = 0; i < n; ++i) cin >> name[i] >> score[i];
    // TODO: 找最高分下标；并列时保留最先出现者
    return 0;
}`,
    `#include <iostream>
using namespace std;
int main() {
    char name[105][25];
    int score[105], n, best = 0;
    cin >> n;
    for (int i = 0; i < n; ++i) cin >> name[i] >> score[i];
    for (int i = 1; i < n; ++i)
        if (score[i] > score[best]) best = i;
    cout << name[best] << " " << score[best] << endl;
    return 0;
}`,
    [{ input: '3\nalice 85\nbob 92\ncarol 78\n', output: 'bob 92\n' }, { input: '2\namy 90\nben 90\n', output: 'amy 90\n' }, { input: '1\nzoe 0\n', output: 'zoe 0\n' }, { input: '4\nlin 59\nchen 100\nwu 88\nzhao 100\n', output: 'chen 100\n' }],
    'name[i] 是一行字符数组，cin >> name[i] 会从第 i 行的首地址写入字符串并补结尾空字符；各行的长度上限相同，所以可用二维字符数组保存。best 记录当前最高分下标；只有 score[i] > score[best] 才更新，因此相等时不替换，满足并列取最先出现者。O(n) 时间。'),

  code('ch5-pointer', '用指针找最大值与下标',
    '读入 n 个整数存入数组 a。用指向首元素的指针 p 和指针算术遍历 a，找出最大元素及其下标（下标从 0 开始）；若最大值出现多次，输出第一次出现的下标。',
    '第一行一个整数 n（1 ≤ n ≤ 100）；第二行 n 个整数（-10^5～10^5）。',
    '一行两个整数：最大值和它第一次出现的下标，空格分隔。',
    [{ input: '5\n3 8 1 8 2\n', output: '8 1\n' }, { input: '1\n-7\n', output: '-7 0\n' }],
    `#include <iostream>
using namespace std;
int main() {
    int a[105], n;
    cin >> n;
    for (int i = 0; i < n; ++i) cin >> a[i];
    int *p = a;
    // TODO: 用 *(p+i) 遍历，记录最大值与其首次下标
    return 0;
}`,
    `#include <iostream>
using namespace std;
int main() {
    int a[105], n;
    cin >> n;
    for (int i = 0; i < n; ++i) cin >> a[i];
    int *p = a;
    int best = 0;
    for (int i = 1; i < n; ++i)
        if (*(p + i) > *(p + best)) best = i;
    cout << *(p + best) << " " << best << endl;
    return 0;
}`,
    [{ input: '5\n3 8 1 8 2\n', output: '8 1\n' }, { input: '1\n-7\n', output: '-7 0\n' }, { input: '4\n-5 -2 -9 -2\n', output: '-2 1\n' }, { input: '3\n5 5 5\n', output: '5 0\n' }],
    'p 指向 a[0]，*(p+i) 等价于 a[i]。初值不能用 0，因为元素可能为负，所以令第 0 个元素为当前最大值。只在严格大于时更新，因此并列保留首次下标。O(n) 时间、O(1) 额外空间。'),

  code('ch5-pointer2', '用指针运算原地反转数组',
    '读入 n 个整数存入数组 a，令指针 `int *p = a`。只通过指针 p 和指针算术（如 `*(p + i)`）访问数组元素，将整个数组原地反转后输出。不要额外申请一个等大的数组。',
    '第一行一个整数 n（1 ≤ n ≤ 100）；第二行 n 个整数（-1000～1000）。',
    '一行 n 个整数，为反转后的数组，相邻元素以空格分隔。',
    [{ input: '5\n1 2 3 4 5\n', output: '5 4 3 2 1\n' }, { input: '4\n2 2 1 3\n', output: '3 1 2 2\n' }],
    `#include <iostream>
using namespace std;
int main() {
    int a[105], n;
    cin >> n;
    for (int i = 0; i < n; ++i) cin >> a[i];
    int *p = a;
    // TODO: 只通过指针 p 与指针算术，交换对称位置的元素
    return 0;
}`,
    `#include <iostream>
using namespace std;
int main() {
    int a[105], n;
    cin >> n;
    for (int i = 0; i < n; ++i) cin >> a[i];
    int *p = a;
    for (int i = 0; i < n / 2; ++i) {
        int t = *(p + i);
        *(p + i) = *(p + n - 1 - i);
        *(p + n - 1 - i) = t;
    }
    for (int i = 0; i < n; ++i) {
        if (i) cout << " ";
        cout << *(p + i);
    }
    cout << endl;
    return 0;
}`,
    [{ input: '5\n1 2 3 4 5\n', output: '5 4 3 2 1\n' }, { input: '4\n2 2 1 3\n', output: '3 1 2 2\n' }, { input: '1\n7\n', output: '7\n' }, { input: '6\n-1 0 5 -2 8 4\n', output: '4 8 -2 5 0 -1\n' }],
    'p 保存 a[0] 的地址，p + i 指向下标为 i 的元素，解引用 *(p + i) 就是 a[i]。只需枚举 i = 0 … n/2 - 1，把 *(p + i) 与 *(p + n - 1 - i) 交换即可；中间元素不用动。时间 O(n)，只用一个临时变量，额外空间 O(1)。'),

  code('ch5-array', '矩阵转置',
    '读入一个 n 行 m 列的整数矩阵 a，利用二维数组把它转置为 m 行 n 列的矩阵 b，并输出 b。转置后 b[i][j] = a[j][i]。',
    '第一行两个整数 n、m（1 ≤ n, m ≤ 10）；接下来 n 行，每行 m 个整数（-100～100）。',
    '输出 m 行，每行 n 个整数，同一行相邻数字用一个空格分隔。',
    [{ input: '2 3\n1 2 3\n4 5 6\n', output: '1 4\n2 5\n3 6\n' }, { input: '2 2\n1 2\n3 4\n', output: '1 3\n2 4\n' }],
    `#include <iostream>
using namespace std;
int main() {
    int a[10][10], b[10][10], n, m;
    cin >> n >> m;
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < m; ++j) cin >> a[i][j];
    // TODO: 把 a 转置存入 b（b 有 m 行 n 列），再按行输出 b
    return 0;
}`,
    `#include <iostream>
using namespace std;
int main() {
    int a[10][10], b[10][10], n, m;
    cin >> n >> m;
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < m; ++j) cin >> a[i][j];
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < m; ++j) b[j][i] = a[i][j];
    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            if (j) cout << " ";
            cout << b[i][j];
        }
        cout << endl;
    }
    return 0;
}`,
    [{ input: '2 3\n1 2 3\n4 5 6\n', output: '1 4\n2 5\n3 6\n' }, { input: '2 2\n1 2\n3 4\n', output: '1 3\n2 4\n' }, { input: '1 4\n7 -1 0 8\n', output: '7\n-1\n0\n8\n' }, { input: '4 1\n5\n6\n7\n8\n', output: '5 6 7 8\n' }],
    '原矩阵 a 有 n 行 m 列，转置矩阵 b 有 m 行 n 列。对每个合法下标 (i, j)，令 b[j][i] = a[i][j]，即交换元素的行标和列标。输入按 a 的 n×m 遍历，输出按 b 的 m×n 遍历，注意循环边界不能写反。时间与辅助空间均为 O(nm)。'),
];
