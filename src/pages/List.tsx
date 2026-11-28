import {
  PageHeader, Table, TableHead, TableBody, TableRow, TableCell,
  TableHeaderCell, Badge, Text,
} from "hosanna-ui";
import type { Problem } from "../lib/api";

const TONE = { easy: "success", medium: "warning", hard: "danger" } as const;

export default function List({
  problems, onOpen,
}: { problems: Problem[]; onOpen: (id: string) => void }) {
  return (
    <div className="page">
      <PageHeader
        title="DSA Dojo"
        description="Read from stdin, write to stdout. C, C++ and Java."
        meta={<Badge tone="accent">{problems.length} problems</Badge>}
      />
      <Table aria-label="Problems" wrapperClassName="list-table">
        <TableHead>
          <TableRow>
            <TableHeaderCell style={{ width: "3rem" }}>#</TableHeaderCell>
            <TableHeaderCell>Problem</TableHeaderCell>
            <TableHeaderCell style={{ width: "8rem" }}>Difficulty</TableHeaderCell>
            <TableHeaderCell style={{ width: "6rem" }} align="end">Tests</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {problems.map((p) => (
            <TableRow key={p.id} interactive onClick={() => onOpen(p.id)} style={{ cursor: "pointer" }}>
              <TableCell><Text tone="subtle" numeric>{p.order}</Text></TableCell>
              <TableCell><Text weight="medium">{p.title}</Text></TableCell>
              <TableCell><Badge tone={TONE[p.difficulty]} variant="subtle" dot>{p.difficulty}</Badge></TableCell>
              <TableCell align="end"><Text tone="muted" numeric>{p.totalTests} tests</Text></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
