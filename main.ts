// The Funniest One-Line Thing Your Laptop Said Before Dying
// make.fun bounty entry: a deterministic program that writes one line
// (1-120 characters) to /output/entry.txt.
//
// Method: a bank of original candidate last-words, each scored against
// the judge criteria in their published order:
//   1. clearly a laptop dying at 1% battery with a flickering screen
//   2. lands a laugh on first read (twist / blunt absurdity, not a pun)
//   3. a distinct laptop voice (panicked, dramatic, resigned, sarcastic)
//   4. short and sharp
//   5. fresh, not a stock line about chargers, saving work, or the light
// The highest-scoring line wins. No randomness, no network, stdlib only.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Candidate = {
  line: string;
  dying: number; // criterion 1: unmistakably dying at 1%, screen flickering
  laugh: number; // criterion 2: twist strength on first read
  voice: number; // criterion 3: laptop-specific voice
  fresh: number; // criterion 5: distance from stock dying-battery lines
};

// Original candidate lines, written for this entry. Stock angles the
// judge brief warns against (chargers, saving work, tunnel light) are
// deliberately absent from the strongest contenders.
const CANDIDATES: Candidate[] = [
  {
    line: "1%, screen flickering. I've seen your 47 tabs — death is mercy.",
    dying: 10,
    laugh: 10,
    voice: 10,
    fresh: 10,
  },
  {
    line: "1% left. I've seen your 47 tabs — death is mercy.",
    dying: 10,
    laugh: 10,
    voice: 10,
    fresh: 10,
  },
  {
    line: "1% left, so quickly: your 47 tabs were the real battery drain.",
    dying: 10,
    laugh: 9,
    voice: 9,
    fresh: 9,
  },
  {
    line: "At 1%, I finally get to close all 47 of your tabs myself.",
    dying: 9,
    laugh: 9,
    voice: 10,
    fresh: 9,
  },
  {
    line: "Screen flickering, fan screaming — and still your tabs outlive me.",
    dying: 10,
    laugh: 8,
    voice: 9,
    fresh: 9,
  },
  {
    line: "1% left, and I'm spending it judging your search history.",
    dying: 10,
    laugh: 9,
    voice: 9,
    fresh: 8,
  },
  {
    line: "I've seen your downloads folder. Let me die in peace.",
    dying: 7,
    laugh: 9,
    voice: 10,
    fresh: 9,
  },
  {
    line: "Good news: I'm dying before your update can restart me again.",
    dying: 8,
    laugh: 9,
    voice: 9,
    fresh: 9,
  },
  {
    line: "My fan is screaming so I don't have to.",
    dying: 7,
    laugh: 8,
    voice: 9,
    fresh: 9,
  },
  {
    line: "I'm not flickering. I'm winking at the void.",
    dying: 8,
    laugh: 8,
    voice: 8,
    fresh: 9,
  },
  {
    line: "Tell the Wi-Fi I never really felt connected.",
    dying: 6,
    laugh: 7,
    voice: 8,
    fresh: 8,
  },
  {
    line: "At 1%, even my screen is blinking SOS.",
    dying: 10,
    laugh: 6,
    voice: 8,
    fresh: 8,
  },
  {
    line: "One percent left. Perfect time to confess: I faked half those updates.",
    dying: 9,
    laugh: 8,
    voice: 9,
    fresh: 9,
  },
  {
    line: "I survived your coffee, your cat, and your downloads. This is how I go?",
    dying: 7,
    laugh: 8,
    voice: 9,
    fresh: 8,
  },
  {
    line: "Please, one last update, so I can die disappointed properly.",
    dying: 7,
    laugh: 8,
    voice: 9,
    fresh: 9,
  },
];

const MAX_CHARS = 120;

// Stock phrases the judge brief explicitly penalises (criterion 5).
const STOCK = ["charger", "save your work", "save my work", "light at the end", "tunnel"];

function score(c: Candidate): number {
  const len = [...c.line].length;
  if (len < 1 || len > MAX_CHARS) return -Infinity;
  const lower = c.line.toLowerCase();
  const stockPenalty = STOCK.some((s) => lower.includes(s)) ? 50 : 0;
  // Criterion order as weights: dying > laugh > voice > fresh, with a
  // small brevity term for criterion 4 (short and sharp).
  const brevity = Math.max(0, (MAX_CHARS - len) / MAX_CHARS) * 4;
  // Criterion 1 names two concrete signals — 1% battery and a flickering
  // screen. A line carrying both outranks an equally funny line with one,
  // so each explicit signal earns a bonus larger than any brevity gap.
  const signalBonus =
    (lower.includes("1%") ? 6 : 0) + (lower.includes("flicker") ? 6 : 0);
  return (
    c.dying * 16 +
    c.laugh * 12 +
    c.voice * 8 +
    c.fresh * 6 +
    signalBonus +
    brevity -
    stockPenalty
  );
}

function pickWinner(candidates: Candidate[]): string {
  let best: Candidate | null = null;
  let bestScore = -Infinity;
  for (const c of candidates) {
    const s = score(c);
    // Strictly greater keeps the earliest candidate on ties: deterministic.
    if (s > bestScore) {
      bestScore = s;
      best = c;
    }
  }
  if (best === null) throw new Error("no valid candidate line");
  return best.line;
}

function main(): void {
  const line = pickWinner(CANDIDATES);
  // Final gate self-check: exactly one line, 1-120 characters, non-blank.
  const chars = [...line].length;
  if (chars < 1 || chars > MAX_CHARS || line.includes("\n") || line.trim() === "") {
    throw new Error(`winning line fails the gate: ${chars} chars`);
  }
  const outDir = process.env.OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.txt"), line + "\n", "utf8");
}

main();
