<script setup>
const year = new Date().getFullYear();
// Same destinations and names as the top nav.
const sections = [
  { href: "/", label: "首頁" },
  { href: "/reference", label: "指令手冊" },
  { href: "/game", label: "闖關學習" },
  { href: "/practice", label: "測驗" },
  { href: "/notes", label: "筆記" },
];
</script>

<template>
  <footer class="footer">
    <div class="wrap footer__inner">
      <nav class="footer__nav" aria-label="頁尾導覽">
        <a v-for="section in sections" :key="section.href" :href="section.href">{{ section.label }}</a>
      </nav>
      <span class="footer__colophon">© {{ year }} Git Daily · Made by 7Lun</span>
    </div>
  </footer>
</template>

<style scoped>
/* One quiet row: page links on the left, credit on the right. */
.footer {
  margin-top: 32px;
  padding: 20px 0;
  border-top: 1px solid var(--border);
}
.footer__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 24px;
}
.footer__nav {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 22px;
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
.footer__colophon {
  margin-left: auto;
  font-size: 13px;
  color: var(--ink-faint);
}
@media (max-width: 600px) {
  .footer__inner { flex-direction: column; align-items: flex-start; }
  .footer__colophon { margin-left: 0; }
}
</style>
