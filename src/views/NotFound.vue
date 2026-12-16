<script setup>
import { RouterLink } from "vue-router";
</script>

<template>
  <div class="wrap library-page">
    <section class="library-empty">
      <h2>這一版找不到</h2>
      <p>你要找的頁面不存在，可能是網址打錯，或是這篇已經下架了。</p>
      <RouterLink class="btn" to="/">回到首頁 →</RouterLink>
    </section>
  </div>
</template>
