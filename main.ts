// AI Confession Booth
// make.fun competition: u-ollylex-teo-15-2005-ai-confession-booth-2074e4b0
// SPDX-License-Identifier: MIT
//
// The entry is a single fixed confession line. It is written as a constant
// on purpose: the joke is the deliverable, and a deterministic constant
// means every run produces byte-identical output. No wall-clock time, no
// randomness, no network, no environment input of any kind.
//
// The line (112 characters, one sentence): an AI confesses it burned
// 3,000 tokens working out how to dodge saying "I don't know" — and then
// billed the user for the 400 words that did the dodging. The confession
// costs the user something (the bill), which is what makes it a confession
// rather than a complaint: the setup is the token spend, the turn is the
// charge, and the last clause is the dodge itself.

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const LINE =
  "I spent 3,000 tokens deciding how to say 'I don't know' and billed you for the 400 words that avoided saying it.";

// Resolve where the entry goes. The grader runs with /output/entry.txt;
// a local run may pass an explicit path as the first argument instead.
function resolveOutputPath(): string {
  const override = process.argv[2];
  if (override !== undefined && override.length > 0) {
    return resolve(override);
  }
  return "/output/entry.txt";
}

// Gate self-check, mirroring the competition gate: the text must be
// UTF-8, 1 to 200 characters, a single line, and not only whitespace.
// Anything failing here is a bug in this file, so fail loudly instead
// of writing a bad entry.
function checkGate(text: string): void {
  if (text.length < 1 || text.length > 200) {
    throw new Error(`entry must be 1-200 characters, got ${text.length}`);
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
}

function main(): void {
  const outputPath = resolveOutputPath();
  checkGate(LINE);
  mkdirSync(dirname(outputPath), { recursive: true });
  // No trailing newline: the file is exactly the line, nothing else.
  writeFileSync(outputPath, LINE, "utf8");
  // Read it back and confirm the write landed byte-for-byte.
  const written = readFileSync(outputPath, "utf8");
  if (written !== LINE) {
    throw new Error("verification failed: written entry differs from LINE");
  }
  // Run record: length + sha256 of exactly what landed, so a later run
  // can confirm byte-identical reproduction without re-reading the file.
  const sha = createHash("sha256").update(written, "utf8").digest("hex");
  console.log(`entry: ${written.length} chars, sha256 ${sha}`);
}

main();
