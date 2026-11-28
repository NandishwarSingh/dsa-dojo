// One-shot generator for problems/*.json. The JSON files are the source of truth
// once written; this script exists so starter code can be authored as template
// literals instead of hand-escaped JSON.
import { writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const OUT = join(dirname(fileURLToPath(import.meta.url)), "problems");

// --- input-reading boilerplate, shared across problems ----------------------
const READ = {
  oneInt: {
    cpp: `    int n;\n    cin >> n;`,
    c: `    int n;\n    scanf("%d", &n);`,
    java: `        int n = sc.nextInt();`,
  },
  twoInts: {
    cpp: `    int a, b;\n    cin >> a >> b;`,
    c: `    int a, b;\n    scanf("%d %d", &a, &b);`,
    java: `        int a = sc.nextInt(), b = sc.nextInt();`,
  },
  nString: {
    cpp: `    int n;\n    string s;\n    cin >> n >> s;`,
    c: `    int n;\n    char s[100005];\n    scanf("%d %s", &n, s);`,
    java: `        int n = sc.nextInt();\n        String s = sc.next();`,
  },
  nArray: {
    cpp: `    int n;\n    cin >> n;\n    vector<int> a(n);\n    for (int i = 0; i < n; i++) cin >> a[i];`,
    c: `    int n;\n    scanf("%d", &n);\n    int a[100005];\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]);`,
    java: `        int n = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();`,
  },
  nArrayTarget: {
    cpp: `    int n;\n    cin >> n;\n    vector<int> a(n);\n    for (int i = 0; i < n; i++) cin >> a[i];\n    int target;\n    cin >> target;`,
    c: `    int n;\n    scanf("%d", &n);\n    int a[100005];\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    int target;\n    scanf("%d", &target);`,
    java: `        int n = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        int target = sc.nextInt();`,
  },
  matrix: {
    cpp: `    int r, c;\n    cin >> r >> c;\n    vector<vector<int>> m(r, vector<int>(c));\n    for (int i = 0; i < r; i++)\n        for (int j = 0; j < c; j++) cin >> m[i][j];`,
    c: `    int r, c;\n    scanf("%d %d", &r, &c);\n    int m[105][105];\n    for (int i = 0; i < r; i++)\n        for (int j = 0; j < c; j++) scanf("%d", &m[i][j]);`,
    java: `        int r = sc.nextInt(), c = sc.nextInt();\n        int[][] m = new int[r][c];\n        for (int i = 0; i < r; i++)\n            for (int j = 0; j < c; j++) m[i][j] = sc.nextInt();`,
  },
};

const wrap = {
  cpp: (r) => `#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n${r.cpp}\n\n    // your code here\n\n    return 0;\n}\n`,
  c: (r) => `#include <stdio.h>\n#include <string.h>\n\nint main() {\n${r.c}\n\n    /* your code here */\n\n    return 0;\n}\n`,
  java: (r) => `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n${r.java}\n\n        // your code here\n\n    }\n}\n`,
};

const t = (i, o, sample = false) => ({ in: i, out: o, ...(sample ? { sample: true } : {}) });

const P = [
  {
    id: "palindrome-check", title: "Palindrome Check", difficulty: "easy", read: "nString",
    statement: "A string is a palindrome if it reads the same forwards and backwards.\n\nGiven a string, decide whether it is a palindrome.",
    inputFormat: "Line 1: n — the length of the string.\nLine 2: the string s (lowercase letters).",
    outputFormat: "Print YES if s is a palindrome, otherwise NO.",
    tests: [t("5\nabcba\n", "YES", 1), t("4\nabca\n", "NO", 1), t("1\nz\n", "YES"), t("6\naabbaa\n", "YES"), t("2\nab\n", "NO"), t("7\nracecar\n", "YES")],
    sol: `int main(){int n;string s;cin>>n>>s;string r(s.rbegin(),s.rend());cout<<(r==s?"YES":"NO")<<endl;}`,
  },
  {
    id: "array-sum", title: "Sum of an Array", difficulty: "easy", read: "nArray",
    statement: "Read n integers and print their sum.",
    inputFormat: "Line 1: n — how many integers follow.\nLine 2: n integers separated by spaces.",
    outputFormat: "Print a single integer — the sum.",
    tests: [t("5\n1 2 3 4 5\n", "15", 1), t("1\n-7\n", "-7", 1), t("3\n1000000 1000000 1000000\n", "3000000"), t("4\n0 0 0 0\n", "0"), t("6\n-1 -2 -3 4 5 6\n", "9")],
    sol: `int main(){int n;cin>>n;long long s=0,x;for(int i=0;i<n;i++){cin>>x;s+=x;}cout<<s<<endl;}`,
  },
  {
    id: "max-element", title: "Largest Element", difficulty: "easy", read: "nArray",
    statement: "Find the largest value in an array of integers.",
    inputFormat: "Line 1: n.\nLine 2: n integers.",
    outputFormat: "Print the largest integer.",
    tests: [t("5\n3 9 2 7 1\n", "9", 1), t("1\n-5\n", "-5", 1), t("4\n-3 -1 -7 -2\n", "-1"), t("3\n5 5 5\n", "5"), t("6\n1 2 3 100 4 5\n", "100")],
    sol: `int main(){int n;cin>>n;int b=-2147483647,x;for(int i=0;i<n;i++){cin>>x;b=max(b,x);}cout<<b<<endl;}`,
  },
  {
    id: "reverse-array", title: "Reverse an Array", difficulty: "easy", read: "nArray",
    statement: "Print the elements of an array in reverse order.",
    inputFormat: "Line 1: n.\nLine 2: n integers.",
    outputFormat: "Print the n integers in reverse order, separated by single spaces.",
    tests: [t("5\n1 2 3 4 5\n", "5 4 3 2 1", 1), t("1\n42\n", "42", 1), t("4\n7 7 8 9\n", "9 8 7 7"), t("3\n-1 0 1\n", "1 0 -1")],
    sol: `int main(){int n;cin>>n;vector<int>a(n);for(auto&x:a)cin>>x;reverse(a.begin(),a.end());for(int i=0;i<n;i++)cout<<a[i]<<(i+1<n?' ':'\\n');}`,
  },
  {
    id: "count-vowels", title: "Count the Vowels", difficulty: "easy", read: "nString",
    statement: "Count how many characters of a string are vowels (a, e, i, o, u).",
    inputFormat: "Line 1: n — the length of the string.\nLine 2: the string s (lowercase letters).",
    outputFormat: "Print a single integer — the number of vowels.",
    tests: [t("5\nhello\n", "2", 1), t("11\nprogramming\n", "3", 1), t("3\nxyz\n", "0"), t("5\naeiou\n", "5"), t("6\naaaaaa\n", "6")],
    sol: `int main(){int n;string s;cin>>n>>s;int c=0;for(char ch:s)if(string("aeiou").find(ch)!=string::npos)c++;cout<<c<<endl;}`,
  },
  {
    id: "gcd-two", title: "Greatest Common Divisor", difficulty: "easy", read: "twoInts",
    statement: "Compute the greatest common divisor of two positive integers.\n\nThe Euclidean algorithm is the classic approach: gcd(a, b) = gcd(b, a mod b), until b becomes 0.",
    inputFormat: "A single line with two integers a and b.",
    outputFormat: "Print a single integer — gcd(a, b).",
    tests: [t("12 18\n", "6", 1), t("17 5\n", "1", 1), t("100 100\n", "100"), t("1 1\n", "1"), t("270 192\n", "6"), t("1000000 500000\n", "500000")],
    sol: `int main(){long long a,b;cin>>a>>b;while(b){long long t=a%b;a=b;b=t;}cout<<a<<endl;}`,
  },
  {
    id: "fizzbuzz", title: "FizzBuzz", difficulty: "easy", read: "oneInt",
    statement: "For every number from 1 to n, print:\n\n- Fizz if it is divisible by 3\n- Buzz if it is divisible by 5\n- FizzBuzz if it is divisible by both\n- the number itself otherwise",
    inputFormat: "A single integer n.",
    outputFormat: "n lines, one result per number from 1 to n.",
    tests: [t("15\n", "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz", 1), t("5\n", "1\n2\nFizz\n4\nBuzz", 1), t("3\n", "1\n2\nFizz"), t("1\n", "1")],
    sol: `int main(){int n;cin>>n;for(int i=1;i<=n;i++){if(i%15==0)cout<<"FizzBuzz";else if(i%3==0)cout<<"Fizz";else if(i%5==0)cout<<"Buzz";else cout<<i;cout<<"\\n";}}`,
  },
  {
    id: "nth-fibonacci", title: "Nth Fibonacci Number", difficulty: "easy", read: "oneInt",
    statement: "The Fibonacci sequence starts F(0) = 0, F(1) = 1, and every later term is the sum of the two before it.\n\nGiven n, print F(n). Use a loop — recursion without memoisation will be far too slow for large n.",
    inputFormat: "A single integer n (0 ≤ n ≤ 45).",
    outputFormat: "Print F(n).",
    tests: [t("10\n", "55", 1), t("0\n", "0", 1), t("1\n", "1"), t("2\n", "1"), t("20\n", "6765"), t("45\n", "1134903170")],
    sol: `int main(){int n;cin>>n;long long a=0,b=1;for(int i=0;i<n;i++){long long c=a+b;a=b;b=c;}cout<<a<<endl;}`,
  },
  {
    id: "second-largest", title: "Second Largest Element", difficulty: "medium", read: "nArray",
    statement: "Find the second largest DISTINCT value in an array.\n\nFor example in [3, 9, 2, 9, 7] the largest distinct value is 9 and the second largest is 7.\n\nThe array is guaranteed to contain at least two distinct values.",
    inputFormat: "Line 1: n.\nLine 2: n integers.",
    outputFormat: "Print the second largest distinct integer.",
    tests: [t("5\n3 9 2 9 7\n", "7", 1), t("4\n1 2 3 4\n", "3", 1), t("2\n5 1\n", "1"), t("6\n10 10 10 10 9 8\n", "9"), t("5\n-1 -2 -3 -4 -5\n", "-2")],
    sol: `int main(){int n;cin>>n;vector<int>a(n);for(auto&x:a)cin>>x;sort(a.begin(),a.end());a.erase(unique(a.begin(),a.end()),a.end());cout<<a[a.size()-2]<<endl;}`,
  },
  {
    id: "sort-array", title: "Sort an Array", difficulty: "medium", read: "nArray",
    statement: "Sort an array of integers into ascending order.\n\nWrite the sort yourself (bubble, insertion, merge — your choice) or use the library sort; both are accepted.",
    inputFormat: "Line 1: n.\nLine 2: n integers.",
    outputFormat: "Print the n integers in ascending order, separated by single spaces.",
    tests: [t("5\n5 3 1 4 2\n", "1 2 3 4 5", 1), t("3\n-1 -5 2\n", "-5 -1 2", 1), t("1\n7\n", "7"), t("6\n9 9 1 1 5 5\n", "1 1 5 5 9 9"), t("4\n100 -100 0 50\n", "-100 0 50 100")],
    sol: `int main(){int n;cin>>n;vector<int>a(n);for(auto&x:a)cin>>x;sort(a.begin(),a.end());for(int i=0;i<n;i++)cout<<a[i]<<(i+1<n?' ':'\\n');}`,
  },
  {
    id: "binary-search", title: "Binary Search", difficulty: "medium", read: "nArrayTarget",
    statement: "Given a sorted array and a target value, find the index of the target using binary search.\n\nRepeatedly halve the search range: compare the target to the middle element and discard the half it cannot be in.",
    inputFormat: "Line 1: n.\nLine 2: n integers in ascending order.\nLine 3: the target value.",
    outputFormat: "Print the 0-based index of the target, or -1 if it is not present.",
    tests: [t("5\n1 3 5 7 9\n7\n", "3", 1), t("5\n1 3 5 7 9\n4\n", "-1", 1), t("1\n42\n42\n", "0"), t("6\n2 4 6 8 10 12\n2\n", "0"), t("6\n2 4 6 8 10 12\n12\n", "5"), t("3\n1 2 3\n100\n", "-1")],
    sol: `int main(){int n;cin>>n;vector<int>a(n);for(auto&x:a)cin>>x;int t;cin>>t;int lo=0,hi=n-1,r=-1;while(lo<=hi){int m=(lo+hi)/2;if(a[m]==t){r=m;break;}else if(a[m]<t)lo=m+1;else hi=m-1;}cout<<r<<endl;}`,
  },
  {
    id: "count-primes", title: "Count Primes", difficulty: "medium", read: "oneInt", timeLimitMs: 3000,
    statement: "Count how many prime numbers are less than or equal to n.\n\nChecking each number one at a time is too slow for large n — use the Sieve of Eratosthenes.",
    inputFormat: "A single integer n (1 ≤ n ≤ 1000000).",
    outputFormat: "Print how many primes are ≤ n.",
    tests: [t("10\n", "4", 1), t("2\n", "1", 1), t("1\n", "0"), t("100\n", "25"), t("1000\n", "168"), t("1000000\n", "78498")],
    sol: `int main(){int n;cin>>n;if(n<2){cout<<0<<endl;return 0;}vector<char>c(n+1,1);c[0]=c[1]=0;for(long long i=2;i*i<=n;i++)if(c[i])for(long long j=i*i;j<=n;j+=i)c[j]=0;cout<<count(c.begin(),c.end(),1)<<endl;}`,
  },
  {
    id: "balanced-brackets", title: "Balanced Brackets", difficulty: "medium", read: "nString",
    statement: "A bracket string is balanced when every opening bracket is closed by the matching kind, in the right order.\n\n( ) [ ] { } is balanced. ( [ ) ] is not.\n\nA stack is the natural tool here.",
    inputFormat: "Line 1: n — the length of the string.\nLine 2: the string s, made only of the characters ()[]{}",
    outputFormat: "Print YES if the string is balanced, otherwise NO.",
    tests: [t("6\n()[]{}\n", "YES", 1), t("4\n([)]\n", "NO", 1), t("2\n((\n", "NO"), t("6\n{[()]}\n", "YES"), t("2\n)(\n", "NO"), t("8\n{{[[(())]]}}\n".replace("8", "12"), "YES")],
    sol: `int main(){int n;string s;cin>>n>>s;vector<char>st;bool ok=true;for(char ch:s){if(ch=='('||ch=='['||ch=='{')st.push_back(ch);else{char w=ch==')'?'(':ch==']'?'[':'{';if(st.empty()||st.back()!=w){ok=false;break;}st.pop_back();}}cout<<((ok&&st.empty())?"YES":"NO")<<endl;}`,
  },
  {
    id: "matrix-transpose", title: "Transpose a Matrix", difficulty: "medium", read: "matrix",
    statement: "The transpose of a matrix swaps its rows and columns: the value at row i, column j moves to row j, column i.\n\nGiven an r × c matrix, print its c × r transpose.",
    inputFormat: "Line 1: r and c.\nNext r lines: c integers each.",
    outputFormat: "Print c lines of r integers each — the transposed matrix. Separate values on a line with single spaces.",
    tests: [t("2 3\n1 2 3\n4 5 6\n", "1 4\n2 5\n3 6", 1), t("1 1\n7\n", "7", 1), t("3 2\n1 2\n3 4\n5 6\n", "1 3 5\n2 4 6"), t("2 2\n1 2\n3 4\n", "1 3\n2 4")],
    sol: `int main(){int r,c;cin>>r>>c;vector<vector<int>>m(r,vector<int>(c));for(auto&row:m)for(auto&x:row)cin>>x;for(int j=0;j<c;j++)for(int i=0;i<r;i++)cout<<m[i][j]<<(i+1<r?' ':'\\n');}`,
  },
];

const sols = {};
await Promise.all(P.map(async (p, i) => {
  const r = READ[p.read];
  const { read, sol, ...rest } = p;
  sols[p.id] = `#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\n${sol}\n`;
  const json = {
    ...rest,
    order: i + 1,
    timeLimitMs: p.timeLimitMs ?? 2000,
    starter: { cpp: wrap.cpp(r), c: wrap.c(r), java: wrap.java(r) },
    tests: p.tests,
  };
  await writeFile(join(OUT, `${p.id}.json`), JSON.stringify(json, null, 2) + "\n");
}));
await writeFile(join(OUT, "..", ".solutions.json"), JSON.stringify(sols, null, 2));
console.log(`wrote ${P.length} problems`);
