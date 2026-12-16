<script setup>
import { computed, ref } from "vue";
import { store, toggleTheme } from "../composables/useStore.js";
import GitDailyLogo from "./GitDailyLogo.vue";
import { useHydrated } from "../composables/useHydrated.js";

// Which section is current — passed in by the Astro page.
const props = defineProps({ current: { type: String, default: "" } });
const route = { name: props.current };
const hydrated = useHydrated();
const isDark = computed(() => hydrated.value && store.theme === "dark");
const menuOpen = ref(false);
const closeMenu = () => {
  menuOpen.value = false;
};

</script>

<template>
  <nav class="subnav" aria-label="Primary">
    <div class="wrap subnav__inner">
      <a href="/" class="subnav__brand" @click="closeMenu">
        <GitDailyLogo />
      </a>

      <div
        id="primary-menu"
        class="subnav__links"
        :class="{ 'is-open': menuOpen }"
      >
        <a
          href="/"
          :class="{ active: route.name === 'home' }"
          @click="closeMenu"
          >首頁</a
        >
        <a
          href="/reference"
          :class="{
            active: route.name === 'reference' || route.name === 'command',
          }"
          @click="closeMenu"
          >指令手冊</a
        >
        <a
          href="/game"
          :class="{ active: route.name === 'game' }"
          @click="closeMenu"
          >闖關學習</a
        >
        <a
          href="/practice"
          :class="{ active: route.name === 'practice' }"
          @click="closeMenu"
          >測驗</a
        >
        <a
          href="/notes"
          :class="{ active: route.name === 'notes' }"
          @click="closeMenu"
          >筆記</a
        >
      </div>

      <div class="subnav__tools">
        <button
          class="icon-btn"
          :aria-label="isDark ? 'Switch to light mode 切換淺色' : 'Switch to dark mode 切換深色'"
          @click="toggleTheme"
        >
          <span aria-hidden="true">{{ isDark ? "☀" : "☾" }}</span>
        </button>
        <button
          class="icon-btn subnav__menu-toggle"
          type="button"
          aria-controls="primary-menu"
          :aria-expanded="menuOpen"
          :aria-label="menuOpen ? '關閉選單' : '開啟選單'"
          @click="menuOpen = !menuOpen"
        >
          <span aria-hidden="true">{{ menuOpen ? "×" : "☰" }}</span>
        </button>
      </div>
    </div>
  </nav>
</template>
