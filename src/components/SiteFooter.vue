<script setup>
import { RouterLink } from "vue-router";

const year = new Date().getFullYear();

const sections = [
  { to: "/", label: "首頁" },
  { to: "/reference", label: "指令手冊" },
  { to: "/game", label: "闖關學習" },
  { to: "/practice", label: "測驗" },
  { to: "/favorites", label: "收藏剪報" },
  { to: "/mistakes", label: "錯題簿" },
];
</script>

<template>
  <footer class="footer">
    <div class="wrap footer__inner">
      <span class="footer__colophon">© {{ year }} Git Daily · Built with Vue &amp; Vite</span>

      <nav class="footer__nav" aria-label="頁面">
        <RouterLink v-for="section in sections" :key="section.to" :to="section.to">
          {{ section.label }}
        </RouterLink>
      </nav>
    </div>
  </footer>
</template>

<style scoped>
/* One quiet row, like 7Lun Wiki: colophon left, links right. */
.footer {
  margin-top: 32px;
  padding: 22px 0;
  border-top: 1px solid var(--border);
}
.footer__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 24px;
}
.footer__colophon {
  font-size: 13px;
  color: var(--ink-faint);
}
.footer__nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 22px;
}
.footer__nav a {
  font-family: var(--serif-tc);
  font-size: 13px;
  color: var(--ink-soft);
  transition: color 0.18s;
}
.footer__nav a:hover {
  color: var(--primary);
}
</style>
