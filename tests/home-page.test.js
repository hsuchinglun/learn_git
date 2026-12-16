import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const home = await readFile(
  new URL("../src/views/Home.vue", import.meta.url),
  "utf8",
);

test("home keeps a lean hero and terminal demo without a duplicate masthead", () => {
  for (const name of [
    'class="hero"',
    "hero__next",
    "demo__terminal",
  ]) {
    assert.ok(home.includes(name), name);
  }
  assert.ok(!home.includes('class="masthead"'));
  assert.ok(!home.includes("log__list"));
});

test("tablet layout stacks the hero without horizontal overflow", () => {
  assert.match(
    home,
    /@media \(max-width:\s*900px\)[\s\S]*?\.hero\s*\{[^}]*grid-template-columns:\s*1fr/,
  );
  assert.match(
    home,
    /@media \(max-width:\s*900px\)[\s\S]*?\.hero__next\s*\{[^}]*border-top:\s*1px solid var\(--border\)/,
  );
});

test("mobile layout wraps headline and terminal output", () => {
  assert.match(
    home,
    /@media \(max-width:\s*600px\)[\s\S]*?\.hero__story h1\s*\{[^}]*white-space:\s*normal/,
  );
  assert.match(
    home,
    /@media \(max-width:\s*600px\)[\s\S]*?\.demo__terminal pre\s*\{[^}]*overflow-wrap:\s*anywhere/,
  );
});

test("small phones use full-width actions and compact spacing", () => {
  assert.match(
    home,
    /@media \(max-width:\s*420px\)[\s\S]*?\.hero__actions\s*\{[^}]*grid-template-columns:\s*1fr/,
  );
  assert.match(
    home,
    /@media \(max-width:\s*420px\)[\s\S]*?\.hero__actions \.btn\s*\{[^}]*width:\s*100%/,
  );
});

test("terminal animation respects reduced motion", () => {
  assert.ok(home.includes('matchMedia("(prefers-reduced-motion: reduce)")'));
  assert.match(
    home,
    /@media \(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.demo__caret\s*\{[^}]*animation:\s*none/,
  );
});
