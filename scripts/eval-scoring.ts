/**
 * Measures the scorer against a labelled set of (expected, heard) pairs.
 *
 *   node scripts/eval-scoring.ts tests/fixtures/scoring-dev.json          summary only
 *   node scripts/eval-scoring.ts tests/fixtures/scoring-dev.json --show   also list every miss
 *
 * The held-back set is only ever run without --show, so its cases are never read while tuning.
 */
import { readFileSync } from "node:fs";
import { scoreSpeech } from "../src/lib/scoring.ts";

type Case = {
  language: string;
  expected: string;
  roman: string;
  heard: string;
  label: "correct" | "wrong" | "partial" | "silence";
  why: string;
};

/** The stars a teacher would accept for each label. */
const ACCEPTABLE: Record<Case["label"], number[]> = {
  correct: [3],
  wrong: [0, 1],
  partial: [1, 2],
  silence: [0],
};

/** The mistakes that matter most: a correct child sent away, or a wrong word rewarded. */
function isSevere(label: Case["label"], stars: number): boolean {
  return (label === "correct" && stars <= 1) || (label === "wrong" && stars >= 2);
}

const [file, flag] = process.argv.slice(2);
const cases: Case[] = JSON.parse(readFileSync(file, "utf8"));
const percent = (count: number, total: number) => `${((count / total) * 100).toFixed(1)}%`;

let disagree = 0;
let severe = 0;
const byLanguage = new Map<string, { total: number; disagree: number }>();
const byLabel = new Map<string, { total: number; disagree: number }>();

for (const item of cases) {
  const { stars } = scoreSpeech(
    { expected: item.expected, roman: item.roman, language: item.language },
    item.heard,
  );
  const wrong = !ACCEPTABLE[item.label].includes(stars);
  for (const [map, key] of [[byLanguage, item.language], [byLabel, item.label]] as const) {
    const row = map.get(key) ?? { total: 0, disagree: 0 };
    row.total++;
    if (wrong) row.disagree++;
    map.set(key, row);
  }
  if (!wrong) continue;
  disagree++;
  if (isSevere(item.label, stars)) severe++;
  if (flag === "--show") {
    const mark = isSevere(item.label, stars) ? "SEVERE" : "mild  ";
    console.log(`${mark} ${item.language} ${item.label}→${stars}★  "${item.expected}" / "${item.heard}"  (${item.why})`);
  }
}

console.log(`\n${file}: ${cases.length} cases`);
console.log(`disagreement ${percent(disagree, cases.length)}   severe ${percent(severe, cases.length)}`);
for (const [name, map] of [["label", byLabel], ["language", byLanguage]] as const) {
  const rows = [...map].map(([key, row]) => `${key} ${row.disagree}/${row.total}`);
  console.log(`by ${name}: ${rows.join("  ")}`);
}
