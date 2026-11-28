// DSA Dojo judge — compiles and runs submissions against a problem's tests.
// Zero dependencies. Shells out to the local g++ / gcc / javac toolchain.
import http from "node:http";
import { spawn } from "node:child_process";
import { mkdtemp, writeFile, rm, readdir, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const PROBLEMS_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "problems");
const PORT = 8787;
const MAX_OUTPUT = 256 * 1024;
const COMPILE_TIMEOUT = 20_000;
const WARMUP_TIMEOUT = 3_000;

const LANGS = {
  cpp: {
    file: "main.cpp",
    compile: (d) => ["g++", ["-O2", "-std=c++17", "-o", join(d, "prog"), join(d, "main.cpp")]],
    run: (d) => [join(d, "prog"), []],
  },
  c: {
    file: "main.c",
    compile: (d) => ["gcc", ["-O2", "-std=c11", "-o", join(d, "prog"), join(d, "main.c"), "-lm"]],
    run: (d) => [join(d, "prog"), []],
  },
  java: {
    file: "Main.java",
    compile: (d) => ["javac", ["-d", d, join(d, "Main.java")]],
    run: (d) => ["java", ["-XX:+UseSerialGC", "-Xss64m", "-cp", d, "Main"]],
  },
};

/** Spawn a process, feed it stdin, capture output, hard-kill past `timeout`. */
const exec = (cmd, args, { input = "", timeout = 5000 } = {}) =>
  new Promise((resolve) => {
    let out = "", err = "", killed = false, done = false;
    const child = spawn(cmd, args);
    const timer = setTimeout(() => { killed = true; child.kill("SIGKILL"); }, timeout);
    const started = Date.now();
    const finish = (code) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve({ code, out, err, killed, ms: Date.now() - started });
    };
    child.stdout.on("data", (d) => { if (out.length < MAX_OUTPUT) out += d; });
    child.stderr.on("data", (d) => { if (err.length < MAX_OUTPUT) err += d; });
    child.stdin.on("error", () => {});           // program exited before reading stdin
    child.on("error", (e) => { err += String(e); finish(-1); });
    child.on("close", (code) => finish(code));
    child.stdin.end(input);
  });

const tokens = (s) => s.trim().split(/\s+/).filter(Boolean);

/**
 * Compare the FIRST N tokens of stdout against the expected answer, exactly.
 * N = number of tokens in the expected output. Anything printed after is ignored.
 */
function compare(expected, stdout) {
  const exp = tokens(expected);
  const all = tokens(stdout);
  const got = all.slice(0, exp.length);
  const ok = got.length === exp.length && got.every((t, i) => t === exp[i]);
  return { ok, exp, got, extra: all.length > exp.length };
}

/**
 * Run the freshly-built binary once and throw the result away.
 *
 * macOS scans a newly written unsigned executable the first time it runs, which
 * costs 0.5-1s while every later run costs ~2ms. Without this, the first test
 * case of a submission can exceed the time limit and report a spurious TLE.
 */
const warmup = (cmd, args) => exec(cmd, args, { input: "", timeout: WARMUP_TIMEOUT });

/** Compile once in a temp dir, then run every test through the binary. */
async function judge({ lang, code, tests, timeLimitMs = 2000 }) {
  const L = LANGS[lang];
  if (!L) return { verdict: "CE", message: `unsupported language: ${lang}` };

  const dir = await mkdtemp(join(tmpdir(), "dojo-"));
  try {
    await writeFile(join(dir, L.file), code);
    const [cc, cargs] = L.compile(dir);
    const c = await exec(cc, cargs, { timeout: COMPILE_TIMEOUT });
    if (c.code !== 0) {
      return { verdict: "CE", message: (c.err || c.out || "compilation failed").trim() };
    }

    const [rc, rargs] = L.run(dir);
    await warmup(rc, rargs);
    const results = [];
    for (const t of tests) {
      const r = await exec(rc, rargs, { input: t.in, timeout: timeLimitMs });
      const base = { in: t.in, expected: t.out, stdout: r.out, ms: r.ms, sample: !!t.sample };
      if (r.killed) results.push({ ...base, verdict: "TLE" });
      else if (r.code !== 0) results.push({ ...base, verdict: "RE", message: r.err.trim().slice(0, 2000) });
      else {
        const { ok, got, extra } = compare(t.out, r.out);
        results.push({ ...base, verdict: ok ? "AC" : "WA", got: got.join(" "), extra });
      }
    }
    const failed = results.find((r) => r.verdict !== "AC");
    return { verdict: failed ? failed.verdict : "AC", results, passed: results.filter(r => r.verdict === "AC").length };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

/** Compile and run once against arbitrary stdin — the "Run" tab. */
async function runOnce({ lang, code, stdin = "", timeLimitMs = 5000 }) {
  const L = LANGS[lang];
  if (!L) return { verdict: "CE", message: `unsupported language: ${lang}` };
  const dir = await mkdtemp(join(tmpdir(), "dojo-"));
  try {
    await writeFile(join(dir, L.file), code);
    const [cc, cargs] = L.compile(dir);
    const c = await exec(cc, cargs, { timeout: COMPILE_TIMEOUT });
    if (c.code !== 0) return { verdict: "CE", message: (c.err || c.out).trim() };
    const [rc, rargs] = L.run(dir);
    await warmup(rc, rargs);
    const r = await exec(rc, rargs, { input: stdin, timeout: timeLimitMs });
    return {
      verdict: r.killed ? "TLE" : r.code !== 0 ? "RE" : "OK",
      stdout: r.out, stderr: r.err.trim().slice(0, 2000), ms: r.ms,
    };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const loadProblems = async () => {
  const files = (await readdir(PROBLEMS_DIR)).filter((f) => f.endsWith(".json"));
  const all = await Promise.all(files.map(async (f) => JSON.parse(await readFile(join(PROBLEMS_DIR, f), "utf8"))));
  return all.sort((a, b) => a.order - b.order);
};

const body = (req) => new Promise((res, rej) => {
  let s = ""; req.on("data", (d) => (s += d)); req.on("end", () => { try { res(JSON.parse(s || "{}")); } catch (e) { rej(e); } });
});
const send = (res, code, data) =>
  res.writeHead(code, { "Content-Type": "application/json" }).end(JSON.stringify(data));

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://x");
    if (req.method === "GET" && url.pathname === "/api/problems") {
      const list = await loadProblems();
      // Strip hidden tests and solutions — the browser only ever sees samples.
      return send(res, 200, list.map(({ tests, ...p }) => ({ ...p, totalTests: tests.length, tests: tests.filter((t) => t.sample) })));
    }
    if (req.method === "POST" && url.pathname === "/api/run") {
      return send(res, 200, await runOnce(await body(req)));
    }
    if (req.method === "POST" && url.pathname === "/api/judge") {
      const { problemId, lang, code } = await body(req);
      const p = (await loadProblems()).find((x) => x.id === problemId);
      if (!p) return send(res, 404, { verdict: "CE", message: "problem not found" });
      return send(res, 200, await judge({ lang, code, tests: p.tests, timeLimitMs: p.timeLimitMs ?? 2000 }));
    }
    send(res, 404, { error: "not found" });
  } catch (e) {
    send(res, 500, { verdict: "CE", message: String(e) });
  }
}).listen(PORT, () => console.log(`judge listening on http://localhost:${PORT}`));
