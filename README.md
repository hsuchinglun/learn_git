# Git Daily — 互動式 Git 中文教學

一行指令，看懂 Git。邊打指令邊看工作目錄、暫存區與分支圖即時變化的中文 Git 教學網站。

Built with **Astro** + **Vue 3** islands. Every page is pre-rendered to static HTML;
the game, quiz and notes run in the browser and keep progress in `localStorage`.

## Run it

```bash
npm install
npm run dev      # → http://localhost:5173
npm test         # unit tests (node --test)
npm run build    # static site in /dist
npm run preview  # preview the production build
```

Set `SITE_URL` when building for production so canonical URLs, `robots.txt`
and the sitemap point at the real domain:

```bash
SITE_URL=https://your-domain npm run build
```

## Pages

| Route              | Page      | What it is |
|--------------------|-----------|------------|
| `/`                | 首頁      | One-screen intro and the next challenge. |
| `/reference/<cmd>` | 指令手冊  | 29 static articles, one per command: story, concepts, syntax, output, pitfalls. |
| `/game`            | 闖關學習  | 38 challenges against an in-browser Git simulator, fitted to one screen on desktop. |
| `/practice`        | 測驗      | Multiple-choice and typed questions; wrong answers go to 筆記. |
| `/notes`           | 筆記      | Saved commands and past mistakes. |

## Project structure

```
src/
├── layouts/Base.astro    # <head> SEO, nav, footer, theme + scroll-reveal scripts
├── pages/                # one Astro file per route (+ 404, robots.txt)
├── views/                # page-level Vue components (islands)
├── components/           # SiteNav, SiteFooter, Terminal, challenge/*
├── composables/          # store (localStorage), Git engine, helpers
├── data/                 # commands, challenges, drills, stories
├── seo.js                # titles and descriptions per page
└── style.css             # design tokens, shared components, dark mode
```
