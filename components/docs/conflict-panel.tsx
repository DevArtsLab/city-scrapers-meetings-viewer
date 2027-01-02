import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";

interface Evidence {
  ref: string;
  page?: string;
  value: unknown;
  missing?: string[];
  extra?: string[];
}

interface Finding {
  id: string;
  claim: string;
  subject: string;
  confidence: "certain" | "likely" | "prompt";
  blocking: boolean;
  owner: string;
  action: string;
  fingerprint: string;
  master: { ref: string; value: unknown };
  evidence: Evidence[];
}

const CONFIDENCE_COLOR = {
  certain: "error",
  likely: "warning",
  prompt: "info",
} as const;

function formatValue(value: unknown): string {
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object" && value !== null) return JSON.stringify(value);
  return String(value);
}

/**
 * Standing view of the drift report - renders the same findings.json record
 * that PR comments and agents read, so all three surfaces never disagree.
 * Server component: reads the gitignored runtime record at build time. When
 * the file is absent (a checkout that has not run docs:drift, or a deploy)
 * the page shows the empty state rather than stale or fabricated data.
 */
function loadReport(): {
  generated_at: string | null;
  findings: (Finding & { muted?: boolean })[];
} {
  try {
    const p = resolve(process.cwd(), "docs-platform/drift/out/findings.json");
    if (!existsSync(p)) return { generated_at: null, findings: [] };
    const data = JSON.parse(readFileSync(p, "utf8"));
    if (!Array.isArray(data?.findings))
      return { generated_at: null, findings: [] };
    return {
      generated_at: data.generated_at ?? null,
      findings: data.findings,
    };
  } catch {
    return { generated_at: null, findings: [] };
  }
}

export function ConflictPanel() {
  const report = loadReport();
  // findings.json carries muted entries inside `findings` with `muted: true`
  // - the active list is what the report renders as open findings.
  const findings = report.findings.filter((f) => !f.muted);
  const muted = report.findings.filter((f) => f.muted);

  if (findings.length === 0 && muted.length === 0) {
    return (
      <Alert severity="success" sx={{ my: 2 }}>
        No drift findings on record. Run <code>pnpm run docs:drift</code> to
        generate docs-platform/drift/out/findings.json.
      </Alert>
    );
  }

  const byOwner = new Map<string, Finding[]>();
  for (const finding of findings) {
    const list = byOwner.get(finding.owner) ?? [];
    list.push(finding);
    byOwner.set(finding.owner, list);
  }

  return (
    <Box sx={{ my: 2 }}>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {findings.length} open finding(s)
        {muted.length > 0 ? `, ${muted.length} muted` : ""}
        {report.generated_at
          ? ` - generated ${new Date(report.generated_at).toLocaleDateString(
              "en-US",
              { year: "numeric", month: "short", day: "numeric" }
            )}`
          : ""}
        .
      </Typography>
      {[...byOwner.entries()].map(([owner, ownerFindings]) => (
        <Box key={owner} sx={{ mb: 4 }}>
          <Typography variant="h6" component="h3" sx={{ mb: 1 }}>
            {owner}
          </Typography>
          <TableContainer component={Paper} variant="outlined" tabIndex={0}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Finding</TableCell>
                  <TableCell>Confidence</TableCell>
                  <TableCell>Source</TableCell>
                  <TableCell>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {ownerFindings.map((finding) => (
                  <TableRow key={finding.fingerprint}>
                    <TableCell sx={{ minWidth: 220 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {finding.subject}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        component="div"
                        sx={{ fontFamily: "monospace" }}
                      >
                        {finding.fingerprint}
                        {finding.blocking ? " | blocking" : ""}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={finding.confidence}
                        color={CONFIDENCE_COLOR[finding.confidence]}
                        size="small"
                        variant="outlined"
                        sx={{
                          "& .MuiChip-label": { color: "text.primary" },
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ minWidth: 260 }}>
                      {finding.evidence.map((ev) => (
                        <Box key={ev.ref} sx={{ mb: 0.5 }}>
                          <Typography
                            variant="caption"
                            component="div"
                            sx={{ fontFamily: "monospace" }}
                          >
                            {ev.ref}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatValue(ev.value)}
                            {ev.missing?.length
                              ? ` (missing: ${ev.missing.join(", ")})`
                              : ""}
                            {ev.extra?.length
                              ? ` (extra: ${ev.extra.join(", ")})`
                              : ""}
                          </Typography>
                        </Box>
                      ))}
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        component="div"
                      >
                        master: {finding.master.ref}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ minWidth: 240 }}>
                      <Typography variant="caption">
                        {finding.action}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      ))}
      {muted.length > 0 && (
        <Alert severity="info" variant="outlined">
          {muted.length} finding(s) muted via{" "}
          <code>docs-platform/drift/mutes.json</code>:{" "}
          {muted.map((f) => `${f.subject} (${f.fingerprint})`).join("; ")}.
          Mutes expire automatically when the disagreeing values change.
        </Alert>
      )}
    </Box>
  );
}
