import { commands, bySlug } from "./data/commands.js";
import { challenges } from "./data/challenges.js";

// Production origin, for canonical URLs and the sitemap. Override at build time
// with SITE_URL=https://your-domain npm run build.
export const SITE_URL = "https://git-daily.example.com";

export const SITE_NAME = "Git Daily";
export const HOME_TITLE = "Git Daily · 互動式 Git 教學";
export const DEFAULT_DESCRIPTION =
  "Git Daily 是一本可以互動的 Git 教科書。29 篇指令手冊、38 關情境闖關與隨機測驗，讓你看著檔案移動、版本誕生、分支交會，真正理解 Git 而不是死背語法。";

// One description per route. Search results show ~155 characters, so these are
// written to say something useful inside that budget rather than repeat the title.
const DESCRIPTIONS = {
  home: DEFAULT_DESCRIPTION,
  reference:
    "Git 指令手冊：29 篇中文文章，從 git init 到 git revert，每篇說明它做什麼、什麼時候用、Git 內部發生了什麼，並附上語法、實際輸出與常見錯誤。",
  game: `闖關學習：${challenges.length} 個情境關卡，在瀏覽器內建的 Git 模擬終端機輸入指令，即時看見工作目錄、暫存區與分支圖的變化。`,
  practice:
    "Git 測驗：選擇題與手寫題兩種模式，隨機抽題檢驗你對指令的掌握。答錯自動收進筆記，並附上正解與中文說明。",
  notes:
    "筆記：收藏想再讀一次的 Git 指令，並查看測驗答錯的題目，附上你的答案、正確答案與中文解釋，可以直接重練。",
};

function describe(route) {
  if (route.name === "command") {
    const command = bySlug(route.params.cmd);
    if (command) {
      const risk = command.danger ? `這是破壞性指令：${command.risk.zh}` : "";
      return `${command.name} — ${command.tagline.zh}。${command.what.zh}${risk}`;
    }
  }
  return DESCRIPTIONS[route.name] || DEFAULT_DESCRIPTION;
}

// Section names, shown in the tab title as "<section> · Git Daily".
const SECTIONS = {
  reference: "指令手冊",
  command: "指令手冊",
  game: "闖關學習",
  practice: "測驗",
  notes: "筆記",
  "not-found": "找不到頁面",
};

function titleFor(route) {
  if (route.name === "command") {
    const command = bySlug(route.params.cmd);
    if (command) return `${command.name} · ${command.tagline.zh}`;
  }
  return SECTIONS[route.name] || "";
}

/** Title and description for one page, rendered into its <head> at build time. */
export function seoFor(name, slug) {
  const route = { name, params: { cmd: slug } };
  const section = titleFor(route);
  // The home page leads with the brand and says what the site is.
  const title =
    name === "home"
      ? HOME_TITLE
      : section
        ? `${section} · ${SITE_NAME}`
        : SITE_NAME;
  return { title, description: describe(route).slice(0, 200) };
}
