#!/usr/bin/env node
/**
 * Design-token guard
 *  1. Resolves the semantic colour tokens of every theme (light, night and
 *     brand context) and verifies WCAG 2.2 contrast for every pairing the
 *     UI actually uses.
 *  2. Fails if a raw hex colour appears anywhere in src/ outside the token
 *     files.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const TOKEN_FILES = ["src/styles/tokens.css", "src/styles/theme-bern.css"].map((f) =>
  join(root, f),
);
const [baseCss, bernCss] = TOKEN_FILES.map((f) => readFileSync(f, "utf8"));

// ---------------------------------------------------------------- parsing
/** Text of the first `{ … }` block whose selector matches. */
function block(css, selectorRegex) {
  const start = css.search(selectorRegex);
  if (start < 0) throw new Error(`Block ${selectorRegex} not found`);
  let depth = 0;
  for (let i = css.indexOf("{", start); i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) return css.slice(css.indexOf("{", start) + 1, i);
  }
  throw new Error("Unbalanced braces");
}

/** Custom property declarations of a block: { "--name": "value" } */
const decls = (text) =>
  Object.fromEntries(
    [...text.matchAll(/(--[\w-]+):\s*([^;{}]+);/g)].map((m) => [m[1], m[2].trim()]),
  );

/** Follows var() chains until a hex value (or something non-resolvable). */
function resolve(vars, name, seen = new Set()) {
  const value = vars[name];
  if (!value || seen.has(name)) return null;
  seen.add(name);
  const ref = value.match(/^var\((--[\w-]+)\)$/);
  if (ref) return resolve(vars, ref[1], seen);
  return /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : null;
}

const surfaceInverse = decls(block(baseCss, /@utility surface-inverse\s*\{/));
const surfacePrimary = decls(block(baseCss, /@utility surface-primary\s*\{/));

const campus = {
  ...decls(block(baseCss, /^:root\s*\{/m)),
  ...decls(block(baseCss, /@theme\s*\{/)),
};
const bern = {
  ...campus,
  ...decls(block(bernCss, /^:root\s*\{/m)),
  ...decls(block(bernCss, /^:root\[data-theme="bern"\]\s*\{/m)),
};

/** The three colour contexts of a theme, as { token: hex } maps. */
function contexts(vars) {
  const ctx = (overrides) => {
    const merged = { ...vars, ...overrides };
    return new Proxy({}, { get: (_, token) => resolve(merged, `--color-${String(token)}`) });
  };
  return { light: ctx({}), night: ctx(surfaceInverse), brand: ctx(surfacePrimary) };
}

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

// [context, foreground, background, minimum, note]
const TEXT = 4.5;
const UI = 3; // WCAG 1.4.11 non-text contrast
const pairs = [
  ["light", "fg", "bg", TEXT, "Fliesstext"],
  ["light", "fg", "surface", TEXT],
  ["light", "fg", "surface-raised", TEXT],
  ["light", "fg-muted", "bg", TEXT, "Sekundärtext"],
  ["light", "fg-muted", "surface", TEXT],
  ["light", "fg-muted", "surface-muted", TEXT],
  ["light", "link", "bg", TEXT, "Links"],
  ["light", "link", "surface", TEXT],
  ["light", "fg-on-primary", "primary", TEXT, "Primär-Button"],
  ["light", "fg-on-primary", "primary-hover", TEXT],
  ["light", "fg-on-primary", "primary-active", TEXT],
  ["light", "primary-ink", "primary-soft", TEXT, "Chip IET"],
  ["light", "primary-ink", "primary-soft-hover", TEXT],
  ["light", "fg-on-accent", "accent", TEXT, "Akzent-Button / Banner"],
  ["light", "accent-ink", "bg", TEXT],
  ["light", "accent-ink", "accent-soft", TEXT, "Chip Eigene Idee"],
  ["light", "secondary-ink", "bg", TEXT, "«Team gesucht»"],
  ["light", "secondary-ink", "secondary-soft", TEXT],
  ["light", "fg-on-accent", "secondary", TEXT],
  ["light", "success-ink", "success-soft", TEXT, "Erfolgsmeldung"],
  ["light", "fg", "success", TEXT, "Erfolgs-Icon"],
  ["light", "danger-ink", "bg", TEXT, "Fehlermeldung"],
  ["light", "danger-ink", "danger-soft", TEXT],
  ["light", "border-input", "bg", UI, "Input-Rahmen"],
  ["light", "focus", "bg", UI, "Fokusring"],
  ["light", "focus", "surface", UI],
  ["night", "fg", "bg", TEXT, "Text"],
  ["night", "fg-muted", "bg", TEXT],
  ["night", "fg-muted", "surface", TEXT],
  ["night", "link", "bg", TEXT, "Links"],
  ["night", "accent", "bg", TEXT, "Akzent-Text"],
  ["night", "accent", "surface", TEXT],
  ["night", "fg-on-accent", "accent", TEXT, "Akzent-Button"],
  ["night", "focus", "bg", UI, "Fokusring"],
  ["night", "border-input", "bg", UI],
  ["brand", "fg", "bg", TEXT, "CTA-Band: Text"],
  ["brand", "fg-muted", "bg", TEXT],
  ["brand", "fg-on-accent", "accent", TEXT, "CTA-Band: Akzent-Button"],
  ["brand", "focus", "bg", UI, "CTA-Band: Fokusring"],
];

let failed = 0;
for (const [themeName, vars] of [
  ["campus", campus],
  ["bern", bern],
]) {
  const ctx = contexts(vars);
  console.log(`\nWCAG 2.2 contrast – theme "${themeName}"\n`);
  for (const [context, fg, bg, min, note = ""] of pairs) {
    const a = ctx[context][fg];
    const b = ctx[context][bg];
    if (!a || !b) {
      console.log(`  ✗ unresolved token: ${context} ${fg} / ${bg}`);
      failed++;
      continue;
    }
    const r = ratio(a, b);
    const ok = r >= min;
    if (!ok) failed++;
    const level = r >= 7 ? "AAA" : r >= 4.5 ? "AA " : r >= 3 ? "UI " : "---";
    const label = `${context.padEnd(5)}  ${fg} on ${bg}`;
    console.log(
      `  ${ok ? "✓" : "✗"} ${label.padEnd(44)} ${r.toFixed(2).padStart(5)}:1  ${level}  ${note}`,
    );
  }
}

// ---------------------------------------------------------------- hex scan
// colour-like hex literal (3, 6 or 8 digits) not part of a longer word
const HEX = /(?<![\w&])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})(?![\w-])/gi;
const offenders = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|css|mjs)$/.test(name) && !TOKEN_FILES.includes(p)) {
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

console.log("\nHardcoded colours outside the token files\n");
if (offenders.length) {
  offenders.forEach((o) => console.log(`  ✗ ${o}`));
  failed += offenders.length;
} else console.log("  ✓ none");

console.log(failed ? `\n${failed} problem(s) found.\n` : "\nAll token checks passed.\n");
process.exit(failed ? 1 : 0);
