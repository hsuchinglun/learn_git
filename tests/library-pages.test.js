import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const [favorites, mistakes, router, nav, footer, styles] = await Promise.all([
  read("../src/views/Favorites.vue"),
  read("../src/views/Mistakes.vue"),
  read("../src/pages/notes.astro"),
  read("../src/components/SiteNav.vue"),
  read("../src/components/SiteFooter.vue"),
  read("../src/style.css"),
]);

test("favorites tab lists saved commands with one main action each", () => {
  for (const text of ["store.favorites", "toggleFavorite", "尚未收藏任何指令", "讀手冊 →", "移除收藏"])
    assert.ok(favorites.includes(text), text);
});

test("mistakes tab offers retrying one mistake or all of them", () => {
  for (const text of ["store.mistakes", "你的答案", "正確答案", "看說明", "重練全部錯題", "重練這題", "resolveMistake", "clearMistakes"])
    assert.ok(mistakes.includes(text), text);
  assert.ok(mistakes.includes("/practice?mode=mistakes"));
  assert.ok(mistakes.includes("&id="));
});

test("notes page shows favorites and mistakes as two accessible tabs", async () => {
  const notes = await read("../src/views/Notes.vue");
  for (const text of ['role="tablist"', 'role="tab"', 'role="tabpanel"', ":aria-selected", "收藏", "錯題"])
    assert.ok(notes.includes(text), text);
});

test("both library pages exist and the primary navigation links them", () => {
  // Favorites and mistakes share one 筆記 page.
  assert.ok(router.includes('page="notes"'));
  assert.ok(nav.includes('href="/notes"'));
  assert.equal(nav.includes('href="/favorites"'), false);
});

test("footer has page links on the left and the credit on the right", () => {
  assert.ok(footer.includes("© {{ year }} Git Daily · Made by 7Lun"));
  for (const path of ["/", "/reference", "/game", "/practice", "/notes"])
    assert.ok(footer.includes('href: "' + path + '"'), path);
});

test("mobile navigation exposes and closes an accessible menu", () => {
  assert.ok(nav.includes('id="primary-menu"'));
  assert.ok(nav.includes(':aria-expanded="menuOpen"'));
  assert.ok(nav.includes('aria-controls="primary-menu"'));
  assert.ok(nav.includes('class="icon-btn subnav__menu-toggle"'));
  // Each link is a full page load, which closes the menu by itself.
  assert.ok(nav.includes('@click="closeMenu"'));
});

test("mobile navigation defines a compact responsive menu", () => {
  assert.match(
    styles,
    /@media \(max-width:\s*720px\)[\s\S]*?\.subnav__menu-toggle\s*\{[^}]*display:\s*grid/,
  );
  assert.match(
    styles,
    /@media \(max-width:\s*720px\)[\s\S]*?\.subnav__links\s*\{[^}]*display:\s*none/,
  );
  assert.match(
    styles,
    /@media \(max-width:\s*720px\)[\s\S]*?\.subnav__links\.is-open\s*\{[^}]*display:\s*flex/,
  );
});

test("nav names each destination", () => {
  for (const label of ["首頁", "指令手冊", "闖關學習", "測驗", "筆記"]) {
    assert.ok(nav.includes(label), "nav: " + label);
  }
});
