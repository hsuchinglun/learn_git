import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [logo, nav, home, html, favicon] = await Promise.all([
  readFile(new URL("../src/components/GitDailyLogo.vue", import.meta.url), "utf8"),
  readFile(new URL("../src/components/SiteNav.vue", import.meta.url), "utf8"),
  readFile(new URL("../src/views/Home.vue", import.meta.url), "utf8"),
  readFile(new URL("../src/layouts/Base.astro", import.meta.url), "utf8"),
  readFile(new URL("../public/favicon.svg", import.meta.url), "utf8"),
]);

test("logo is the vector Git Daily wordmark with a green branch node", () => {
  assert.ok(logo.includes("<svg"));
  assert.ok(logo.includes("logo__node"));
  assert.ok(logo.includes('aria-label="Git Daily"'));
  assert.ok(logo.includes('fill="currentColor"'), "letters follow the theme colour");
});

test("logo stays in navigation and the homepage has no masthead", () => {
  assert.ok(nav.includes("GitDailyLogo"));
  assert.equal(home.includes("GitDailyLogo"), false);
  assert.ok(home.includes("<h1>一行指令，看懂 Git。</h1>"));
});

test("document links to a matching SVG favicon", () => {
  assert.ok(html.includes('rel="icon"'));
  assert.ok(html.includes('/favicon.svg'));
  assert.ok(favicon.includes("<svg"));
  assert.ok(favicon.includes("<circle"), "the G branches into commit nodes");
});
