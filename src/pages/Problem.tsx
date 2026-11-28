import { useRef, useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import {
  Button, Select, SelectItem, Stack, Text, Heading, Badge, Card, CardBody,
  Tabs, TabList, Tab, TabPanel, Alert, Separator, Textarea, useToast,
} from "hosanna-ui";
import {
  judge, runOnce, LANG_LABEL, VERDICT_LABEL, VERDICT_TONE,
  type Lang, type Problem, type JudgeResult, type RunResult, type TestResult,
} from "../lib/api";

const EXT = { cpp: [cpp()], c: [cpp()], java: [java()] };
const DIFF = { easy: "success", medium: "warning", hard: "danger" } as const;

export default function ProblemPage({
  problem, onBack,
}: { problem: Problem; onBack: () => void }) {
  const [lang, setLang] = useState<Lang>("cpp");
  const [code, setCode] = useState(problem.starter.cpp);
  const [stdin, setStdin] = useState(problem.tests[0]?.in ?? "");
  const [tab, setTab] = useState("tests");
  const [busy, setBusy] = useState<null | "run" | "submit">(null);
  const [result, setResult] = useState<JudgeResult | null>(null);
  const [output, setOutput] = useState<RunResult | null>(null);
  const drafts = useRef<Record<Lang, string>>({ ...problem.starter });
  const toast = useToast();

  // Keep an unsaved draft per language so switching does not throw work away.
  const switchLang = (l: Lang) => {
    drafts.current[lang] = code;
    setLang(l);
    setCode(drafts.current[l]);
  };

  const submit = async () => {
    setBusy("submit");
    setTab("tests");
    try {
      const r = await judge({ problemId: problem.id, lang, code });
      setResult(r);
      toast.toast({
        tone: r.verdict === "AC" ? "success" : "danger",
        title: VERDICT_LABEL[r.verdict],
        description:
          r.verdict === "AC"
            ? `All ${r.results?.length} tests passed.`
            : `${r.passed ?? 0} of ${r.results?.length ?? 0} tests passed.`,
      });
    } finally {
      setBusy(null);
    }
  };

  const run = async () => {
    setBusy("run");
    setTab("custom");
    try {
      setOutput(await runOnce({ lang, code, stdin }));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="split">
      <aside className="pane statement">
        <Stack gap={4} align="start">
          <Button variant="ghost" size="sm" onClick={onBack}>← All problems</Button>
          <Stack direction="row" gap={3} align="center" wrap>
            <Heading size="xl">{problem.title}</Heading>
            <Badge tone={DIFF[problem.difficulty]} variant="subtle" dot>{problem.difficulty}</Badge>
            <Badge tone="neutral" variant="outline">{problem.timeLimitMs} ms</Badge>
          </Stack>
        </Stack>

        <Text className="prose">{problem.statement}</Text>

        <Section title="Input">{problem.inputFormat}</Section>
        <Section title="Output">{problem.outputFormat}</Section>

        <Heading size="sm" level={3}>Examples</Heading>
        {problem.tests.map((t, i) => (
          <Card key={i} variant="outlined">
            <CardBody>
              <Stack gap={2}>
                <Text size="xs" tone="subtle" weight="semibold">INPUT</Text>
                <pre className="io">{t.in.trimEnd()}</pre>
                <Text size="xs" tone="subtle" weight="semibold">OUTPUT</Text>
                <pre className="io">{t.out}</pre>
              </Stack>
            </CardBody>
          </Card>
        ))}
      </aside>

      <main className="pane editor-pane">
        <Stack direction="row" gap={3} align="center" justify="between" className="bar">
          <Select value={lang} onValueChange={(v) => switchLang(v as Lang)} size="sm">
            {(Object.keys(LANG_LABEL) as Lang[]).map((l) => (
              <SelectItem key={l} value={l}>{LANG_LABEL[l]}</SelectItem>
            ))}
          </Select>
          <Stack direction="row" gap={2}>
            <Button variant="secondary" size="sm" onClick={run}
              loading={busy === "run"} disabled={busy !== null}>Run</Button>
            <Button variant="primary" size="sm" onClick={submit}
              loading={busy === "submit"} disabled={busy !== null}>Submit</Button>
          </Stack>
        </Stack>

        <div className="editor">
          <CodeMirror value={code} height="100%" theme="dark"
            extensions={EXT[lang]} onChange={setCode} />
        </div>

        <Tabs value={tab} onValueChange={setTab} className="results">
          <TabList>
            <Tab value="tests">Test results</Tab>
            <Tab value="custom">Custom input</Tab>
          </TabList>

          <TabPanel value="tests">
            {!result ? (
              <Text tone="muted" size="sm">Submit to run your code against every test case.</Text>
            ) : result.verdict === "CE" ? (
              <Alert tone="danger" title="Compilation error">
                <pre className="io">{result.message}</pre>
              </Alert>
            ) : (
              <Stack gap={3}>
                <Stack direction="row" gap={3} align="center">
                  <Badge tone={VERDICT_TONE[result.verdict]} variant="solid">
                    {VERDICT_LABEL[result.verdict]}
                  </Badge>
                  <Text tone="muted" size="sm">
                    {result.passed} / {result.results?.length} passed
                  </Text>
                </Stack>
                {result.results?.map((r, i) => <TestCard key={i} n={i + 1} r={r} />)}
              </Stack>
            )}
          </TabPanel>

          <TabPanel value="custom">
            <Stack gap={3}>
              <Text size="xs" tone="subtle" weight="semibold">STDIN</Text>
              <Textarea value={stdin} onChange={(e) => setStdin(e.target.value)}
                rows={4} spellCheck={false} style={{ fontFamily: "var(--mono)" }} />
              {output && (
                <>
                  <Separator />
                  <Stack direction="row" gap={3} align="center">
                    <Badge tone={VERDICT_TONE[output.verdict]} variant="subtle">
                      {VERDICT_LABEL[output.verdict]}
                    </Badge>
                    {output.ms !== undefined && <Text tone="muted" size="sm">{output.ms} ms</Text>}
                  </Stack>
                  <pre className="io">{output.message ?? output.stdout ?? ""}</pre>
                  {output.stderr && <pre className="io err">{output.stderr}</pre>}
                </>
              )}
            </Stack>
          </TabPanel>
        </Tabs>
      </main>
    </div>
  );
}

const Section = ({ title, children }: { title: string; children: string }) => (
  <Stack gap={2}>
    <Heading size="sm" level={3}>{title}</Heading>
    <Text className="prose" tone="muted">{children}</Text>
  </Stack>
);

function TestCard({ n, r }: { n: number; r: TestResult }) {
  const pass = r.verdict === "AC";
  return (
    <Card variant="outlined">
      <CardBody>
        <Stack gap={2}>
          <Stack direction="row" gap={3} align="center">
            <Badge tone={VERDICT_TONE[r.verdict]} variant="subtle" dot>{r.verdict}</Badge>
            <Text weight="medium" size="sm">Test {n}</Text>
            {r.sample && <Badge tone="neutral" size="sm" variant="outline">sample</Badge>}
            <Text tone="subtle" size="xs" numeric>{r.ms} ms</Text>
          </Stack>
          {!pass && (
            <>
              <Text size="xs" tone="subtle" weight="semibold">INPUT</Text>
              <pre className="io">{r.in.trimEnd()}</pre>
              <Text size="xs" tone="subtle" weight="semibold">EXPECTED</Text>
              <pre className="io">{r.expected}</pre>
              <Text size="xs" tone="subtle" weight="semibold">YOUR OUTPUT</Text>
              <pre className="io err">{r.stdout.trim() || "(nothing)"}</pre>
              {r.message && <pre className="io err">{r.message}</pre>}
              {r.verdict === "WA" && r.stdout.trim() && (
                <Text size="xs" tone="warning">
                  Only the first {r.expected.trim().split(/\s+/).length} value(s) you print are
                  compared. Remove any prompt text such as "Enter n:" — it is counted as output.
                </Text>
              )}
            </>
          )}
        </Stack>
      </CardBody>
    </Card>
  );
}
