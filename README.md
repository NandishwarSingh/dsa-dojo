# DSA Dojo

A stdin/stdout coding-practice platform for **C, C++ and Java**, built on
[hosanna-ui](https://github.com/NandishwarSingh/hosanna-ui). It expects a
built hosanna-ui checkout next to this one (`../hosanna-ui`).

```bash
pnpm install
pnpm dev          # judge on :8787, web on :5180
```

## How judging works

There is no parsing of your source code. Problems declare a plain-text stdin
format; your program reads it with `cin` / `scanf` / `Scanner` exactly as it
normally would, and prints to stdout. The judge feeds the process a string and
reads a string back. One judge, three languages, no per-language logic.

**Output matching:** the expected answer has N whitespace-separated tokens. The
judge takes the **first N tokens** of your stdout and compares them **exactly**
(case-sensitive). Anything printed after those N tokens is ignored.

- Trailing output is forgiven: `cout << "done"` after the answer still passes.
- A *leading* prompt is not: `cout << "Enter n: "` makes your first token
  `Enter`, and the test fails. The UI says so when it happens.

To change this, edit `compare()` in `server/judge.mjs`: it is four lines.

**Verdicts:** `AC` accepted · `WA` wrong answer · `TLE` over the time limit ·
`RE` non-zero exit or crash · `CE` compilation failed.

## Adding a problem

Drop a JSON file in `problems/`. No rebuild, no restart: the judge reads the
directory per request.

```jsonc
{
  "id": "my-problem",           // must match the filename
  "order": 15,                  // position in the list
  "title": "My Problem",
  "difficulty": "easy",         // easy | medium | hard
  "statement": "...",           // plain text, newlines preserved
  "inputFormat": "Line 1: n\nLine 2: the string s",
  "outputFormat": "Print YES or NO.",
  "timeLimitMs": 2000,
  "starter": { "cpp": "...", "c": "...", "java": "..." },
  "tests": [
    { "in": "5\nabcba\n", "out": "YES", "sample": true },  // shown in the UI
    { "in": "4\nabca\n",  "out": "NO" }                    // hidden until you submit
  ]
}
```

Tests without `"sample": true` are never sent to the browser before a
submission. Java starter code **must** declare `public class Main`.

`seed.mjs` generated the current 14 problems and holds the shared input-reading
boilerplate; the JSON files are the source of truth now. `.solutions.json` has a
reference C++ solution per problem: `node validate.mjs` runs them all and is
the fastest way to check a new problem's expected outputs are right.

## Security

**The judge compiles and runs submitted code directly on this machine, with no
sandbox, as your user.** That is fine for solo practice: you are running your
own code. Do not expose port 8787 to a network or deploy this as-is; anything
that can POST to `/api/judge` gets arbitrary code execution.

To harden it, swap `exec()` in `server/judge.mjs` for a container runner (a
self-hosted [Piston](https://github.com/engineer-man/piston) instance takes the
same request shape).

## Notes

- macOS scans a newly compiled binary the first time it runs (~0.5-1s), so the
  judge does a discarded warm-up run after compiling. Without it the first test
  case reports a false `TLE`.
- The web dev server is pinned to port **5180** to stay clear of other projects.

## License

GPL-3.0-or-later. See [LICENSE](./LICENSE).
