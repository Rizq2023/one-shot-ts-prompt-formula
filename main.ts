// One-Shot TypeScript Prompt Formula — make.fun entry (Node 22).
//
// The program prints one reusable prompt formula: the text a developer
// pastes into an AI coding agent so it ships a clean, zero-bug TypeScript
// app in a single pass. The formula is the entry; this file only carries
// it, checks it against the gate, and writes it out.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// The formula: a role, a one-pass rule, four hard engineering rules,
// a verification loop with proof, and a short variant for tiny apps.
// Words in [BRACKETS] are placeholders the team fills in per project;
// the [TEST RUNNER] default is Vitest, swappable for Jest or any runner.
const FORMULA =
  "ROLE: You are a staff TypeScript engineer. Build [APP]: [WHAT IT DOES] for [USER] in TypeScript 5, strict: true, + [STACK]. " +
  "ONE PASS: fill every [BRACKET] with your best judgement, list each assumption, never stop to ask. " +
  "HARD RULES: 1) Types: type every function, param, prop and return; never any, as, @ts-ignore, @ts-expect-error or ! — unknown shape? Define it first. " +
  "2) Errors: wrap each async call and I/O in try/catch or a Result; never swallow an error — one plain message to the user, the rest in the log. " +
  "3) Tests: three tests per public function in [TEST RUNNER: Vitest] — happy path, edge case, failure — all must pass. " +
  "4) Gates: npm run build, lint and test each exit 0; lint 0 errors, 0 warnings; no console.log, TODO or dead code. " +
  "VERIFY: build → lint → test → open every screen and click everything; fix, rerun the chain until green. " +
  "SHIP only with proof: build, lint 0/0, tests n/n, screens checked. " +
  "TINY APP (1 screen, no network)? Keep rules 1, 2, 4; tests optional.";

// The gate from RULES.txt: /output/entry.txt must be UTF-8 text of
// 1 to 1000 characters, not only white space. We check characters and
// bytes, since a byte count above 1000 would fail a byte-based gate.
const GATE = { minChars: 1, maxChars: 1000, maxBytes: 1000 };

function checkGate(formula: string): void {
  const chars = [...formula].length;
  const bytes = Buffer.byteLength(formula, "utf8");
  if (chars < GATE.minChars || chars > GATE.maxChars) {
    throw new Error(`formula is ${chars} chars; gate allows ${GATE.minChars}-${GATE.maxChars}`);
  }
  if (bytes > GATE.maxBytes) {
    throw new Error(`formula is ${bytes} bytes; gate allows at most ${GATE.maxBytes}`);
  }
  if (formula.trim().length === 0) {
    throw new Error("formula must not be blank");
  }
  // Leading or trailing whitespace would be pasted into the agent's
  // prompt as an empty first or last line, so the formula must be
  // exactly trimmed: what is validated is what gets written.
  if (formula !== formula.trim()) {
    throw new Error("formula must not start or end with whitespace");
  }
  // The formula is one block of text; a stray newline inside a
  // concatenated segment would split it into two prompts. The
  // segments above are joined with single spaces only, so any
  // double space here means a segment boundary was mistyped.
  if (formula.includes("  ")) {
    throw new Error("formula must not contain double spaces");
  }
}

function main(): void {
  checkGate(FORMULA);
  const outDir = process.env.OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const target = `${outDir}/entry.txt`;
  writeFileSync(target, FORMULA, "utf8");
  // Read the file back: the gate reads this file, not the constant,
  // so prove the bytes on disk hold exactly the validated formula.
  // A mismatch here means the write was partial or the disk changed
  // it, and shipping that file would fail the gate silently.
  const written = readFileSync(target, "utf8");
  if (written !== FORMULA) {
    throw new Error("entry.txt does not match the validated formula");
  }
  const writtenChars = [...written].length;
  const writtenBytes = Buffer.byteLength(written, "utf8");
  if (writtenChars !== [...FORMULA].length || writtenBytes !== Buffer.byteLength(FORMULA, "utf8")) {
    throw new Error("entry.txt size changed between validation and write");
  }
  console.log(`formula written: ${[...FORMULA].length} characters, ${Buffer.byteLength(FORMULA, "utf8")} bytes`);
}

main();
