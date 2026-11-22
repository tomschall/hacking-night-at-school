#!/usr/bin/env node
/**
 * Design-token guard
 *  1. Resolves the semantic colour tokens from src/styles/tokens.css and
 *     verifies WCAG 2.2 contrast for every pairing the UI actually uses.
 *  2. Fails if a raw hex colour appears anywhere in src/ outside tokens.css.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const tokensPath = join(root, "src/styles/tokens.css");
const css = readFileSync(tokensPath, "utf8");

// ---------------------------------------------------------------- parsing
const primitives = Object.fromEntries(
  [...css.matchAll(/(--hn-[\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]),
);

function block(selectorRegex) {
  const start = css.search(selectorRegex);
  if (start < 0) throw new Error(`Block ${selectorRegex} not found`);
  let depth = 0;
  for (let i = css.indexOf("{", start); i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) return css.slice(start, i);
  }
  throw new Error("Unbalanced braces");
}

function semanticMap(source) {
  return Object.fromEntries(
    [...source.matchAll(/(--color-[\w-]+):\s*var\((--hn-[\w-]+)\)/g)].map((m) => [
      m[1].replace("--color-", ""),
      primitives[m[2]],
    ]),
  );
}

const light = semanticMap(block(/@theme\s*\{/));
const dark = { ...light, ...semanticMap(block(/@utility surface-inverse\s*\{/)) };
const blue = { ...light, ...semanticMap(block(/@utility surface-primary\s*\{/)) };
const themeName = (t) => (t === dark ? "night" : t === blue ? "blue " : "light");

// ---------------------------------------------------------------- WCAG math
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

// [foreground, background, minimum, theme, note]
const TEXT = 4.5;
const UI = 3; // WCAG 1.4.11 non-text contrast
const pairs = [
  ["fg", "bg", TEXT, light, "Fliesstext"],
  ["fg", "surface", TEXT, light],
  ["fg-muted", "bg", TEXT, light, "Sekundärtext"],
  ["fg-muted", "surface", TEXT, light],
  ["fg-muted", "surface-muted", TEXT, light],
  ["link", "bg", TEXT, light, "Links"],
  ["link", "surface", TEXT, light],
  ["fg-on-primary", "primary", TEXT, light, "Primär-Button"],
  ["fg-on-primary", "primary-hover", TEXT, light],
  ["fg-on-primary", "primary-active", TEXT, light],
  ["primary-ink", "primary-soft", TEXT, light, "Chip IET"],
  ["fg-on-accent", "accent", TEXT, light, "Akzent-Button / Banner"],
  ["accent-ink", "bg", TEXT, light],
  ["accent-ink", "accent-soft", TEXT, light, "Chip Eigene Idee"],
  ["secondary-ink", "secondary-soft", TEXT, light],
  ["fg-on-accent", "secondary", TEXT, light],
  ["success-ink", "success-soft", TEXT, light, "Erfolgsmeldung"],
  ["danger-ink", "bg", TEXT, light, "Fehlermeldung"],
  ["danger-ink", "danger-soft", TEXT, light],
  ["border-input", "bg", UI, light, "Input-Rahmen"],
  ["focus", "bg", UI, light, "Fokusring"],
  ["fg", "bg", TEXT, dark, "Night: Text"],
  ["fg-muted", "bg", TEXT, dark],
  ["fg-muted", "surface", TEXT, dark],
  ["link", "bg", TEXT, dark, "Night: Links"],
  ["accent", "bg", TEXT, dark, "Night: Gold-Text"],
  ["accent", "surface", TEXT, dark],
  ["focus", "bg", UI, dark, "Night: Fokusring"],
  ["border-input", "bg", UI, dark],
  ["fg", "bg", TEXT, blue, "CTA-Band: Text"],
  ["fg-muted", "bg", TEXT, blue],
  ["fg-on-accent", "accent", TEXT, blue, "CTA-Band: Gold-Button"],
  ["focus", "bg", UI, blue, "CTA-Band: Fokusring"],
];

let failed = 0;
console.log("\nWCAG 2.2 contrast\n");
for (const [fg, bg, min, theme, note = ""] of pairs) {
  const a = theme[fg];
  const b = theme[bg];
  if (!a || !b) {
    console.log(`  ✗ unresolved token: ${fg} / ${bg}`);
    failed++;
    continue;
  }
  const r = ratio(a, b);
  const ok = r >= min;
  if (!ok) failed++;
  const level = r >= 7 ? "AAA" : r >= 4.5 ? "AA " : r >= 3 ? "UI " : "---";
  const label = `${themeName(theme)}  ${fg} on ${bg}`;
  console.log(
    `  ${ok ? "✓" : "✗"} ${label.padEnd(42)} ${r.toFixed(2).padStart(5)}:1  ${level}  ${note}`,
  );
}

// ---------------------------------------------------------------- hex scan
// colour-like hex literal (3, 6 or 8 digits) not part of a longer word
const HEX = /(?<![\w&])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})(?![\w-])/gi;
const offenders = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|css|mjs)$/.test(name) && p !== tokensPath) {
      readFileSync(p, "utf8")
        .split("\n")
        .forEach((line, i) => {
          if (HEX.test(line)) offenders.push(`${relative(root, p)}:${i + 1}  ${line.trim()}`);
          HEX.lastIndex = 0;
        });
    }
  }
};
walk(join(root, "src"));

console.log("\nHardcoded colours outside tokens.css\n");
if (offenders.length) {
  offenders.forEach((o) => console.log(`  ✗ ${o}`));
  failed += offenders.length;
} else console.log("  ✓ none");

console.log(failed ? `\n${failed} problem(s) found.\n` : "\nAll token checks passed.\n");
process.exit(failed ? 1 : 0);
