export type Lang = "cpp" | "c" | "java";
export type Verdict = "AC" | "WA" | "TLE" | "RE" | "CE" | "OK";

export interface Test { in: string; out: string; sample?: boolean }
export interface Problem {
  id: string; title: string; difficulty: "easy" | "medium" | "hard"; order: number;
  statement: string; inputFormat: string; outputFormat: string; timeLimitMs: number;
  starter: Record<Lang, string>; tests: Test[]; totalTests: number;
}
export interface TestResult {
  verdict: Verdict; in: string; expected: string; stdout: string;
  got?: string; ms: number; sample: boolean; extra?: boolean; message?: string;
}
export interface JudgeResult { verdict: Verdict; results?: TestResult[]; passed?: number; message?: string }
export interface RunResult { verdict: Verdict; stdout?: string; stderr?: string; ms?: number; message?: string }

const post = <T,>(url: string, body: unknown): Promise<T> =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    .then((r) => r.json());

export const getProblems = (): Promise<Problem[]> => fetch("/api/problems").then((r) => r.json());
export const judge = (b: { problemId: string; lang: Lang; code: string }) => post<JudgeResult>("/api/judge", b);
export const runOnce = (b: { lang: Lang; code: string; stdin: string }) => post<RunResult>("/api/run", b);

export const LANG_LABEL: Record<Lang, string> = { cpp: "C++", c: "C", java: "Java" };
export const VERDICT_LABEL: Record<Verdict, string> = {
  AC: "Accepted", WA: "Wrong Answer", TLE: "Time Limit Exceeded",
  RE: "Runtime Error", CE: "Compilation Error", OK: "Ran",
};
export const VERDICT_TONE = {
  AC: "success", OK: "info", WA: "danger", RE: "danger", CE: "danger", TLE: "warning",
} as const;
