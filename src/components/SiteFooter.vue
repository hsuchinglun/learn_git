<script setup>
const year = new Date().getFullYear();
</script>

<template>
  <footer class="footer">
    <div class="wrap footer__colophon">© {{ year }} Git Daily · Built with Vue &amp; Vite</div>
  </footer>
</template>

<style scoped>
/* One quiet line, like 7Lun Wiki. The top nav already lists every page. */
.footer {
  margin-top: 32px;
  padding: 20px 0;
  border-top: 1px solid var(--border);
}
.footer__colophon {
  font-size: 13px;
  color: var(--ink-faint);
}
</style>
