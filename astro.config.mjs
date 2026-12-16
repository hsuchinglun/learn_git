import { defineConfig } from "astro/config";
import vue from "@astrojs/vue";
import sitemap from "@astrojs/sitemap";
import { SITE_URL } from "./src/seo.js";

export default defineConfig({
  // Canonical URLs and the sitemap use this. Set SITE_URL when deploying.
  site: process.env.SITE_URL || SITE_URL,
  integrations: [vue(), sitemap({ filter: (page) => !page.includes("/404") })],
  redirects: {
    "/reference": "/reference/git-init",
    // Favorites and mistakes now share the 筆記 page.
    "/favorites": "/notes",
    "/mistakes": "/notes",
  },
  // Pages build as /reference/git-commit.html and are served without a
  // trailing slash, matching every internal link.
  build: { format: "file" },
  server: { port: 5173 },
});
