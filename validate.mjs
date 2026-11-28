// Runs the reference C++ solution for every problem against its full test set.
// Use it after adding or editing a problem: `pnpm judge` in one shell, this in another.
import { readFile } from "node:fs/promises";

const sols = JSON.parse(await readFile(new URL("./.solutions.json", import.meta.url), "utf8"));
let bad = 0;
for (const [id, code] of Object.entries(sols)) {
  const r = await (await fetch("http://localhost:8787/api/judge", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ problemId: id, lang: "cpp", code }),
  })).json();
  const ok = r.verdict === "AC";
  if (!ok) bad++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${id.padEnd(20)} ${r.verdict} ${r.passed ?? 0}/${r.results?.length ?? 0}`);
  if (!ok) console.log("   ", JSON.stringify(r.message ?? r.results?.find((x) => x.verdict !== "AC")).slice(0, 300));
}
console.log(bad === 0 ? `\nALL ${Object.keys(sols).length} PROBLEMS VALIDATED` : `\n${bad} FAILED`);
process.exit(bad ? 1 : 0);
