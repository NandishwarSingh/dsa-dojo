import { useEffect, useState } from "react";
import { Spinner, ErrorState, Stack } from "hosanna-ui";
import { getProblems, type Problem } from "./lib/api";
import List from "./pages/List";
import ProblemPage from "./pages/Problem";

export default function App() {
  const [problems, setProblems] = useState<Problem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    getProblems().then(setProblems).catch(() =>
      setError("Could not reach the judge server. Is it running on port 8787?")
    );
  }, []);

  if (error)
    return (
      <Stack justify="center" align="center" style={{ minHeight: "100vh" }}>
        <ErrorState title="Judge offline" description={error} />
      </Stack>
    );
  if (!problems)
    return (
      <Stack justify="center" align="center" style={{ minHeight: "100vh" }}>
        <Spinner size="lg" />
      </Stack>
    );

  const open = problems.find((p) => p.id === openId);
  return open ? (
    <ProblemPage key={open.id} problem={open} onBack={() => setOpenId(null)} />
  ) : (
    <List problems={problems} onOpen={setOpenId} />
  );
}
