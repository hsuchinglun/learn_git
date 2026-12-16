<script setup>
import { computed, onMounted, ref } from "vue";
import { store } from "../composables/useStore.js";
import Favorites from "./Favorites.vue";
import Mistakes from "./Mistakes.vue";

// Two tabs, one list at a time. ?tab=mistakes opens the second one.
const tab = ref("favorites");
onMounted(() => {
  if (new URLSearchParams(window.location.search).get("tab") === "mistakes") tab.value = "mistakes";
});
const tabs = computed(() => [
  { id: "favorites", label: "收藏", count: store.favorites.length },
  { id: "mistakes", label: "錯題", count: store.mistakes.length },
]);
function select(id) {
  tab.value = id;
  const url = new URL(window.location.href);
  if (id === "mistakes") url.searchParams.set("tab", "mistakes");
  else url.searchParams.delete("tab");
  history.replaceState(null, "", url);
}
// Arrow keys move between tabs, as screen-reader users expect.
function onKey(event) {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  select(tab.value === "favorites" ? "mistakes" : "favorites");
  document.getElementById(`notes-tab-${tab.value}`)?.focus();
}
</script>

<template>
  <div class="wrap notes">
    <h1 class="notes__title">筆記</h1>
    <div class="notes__tabs" role="tablist" aria-label="筆記" @keydown="onKey">
      <button
        v-for="item in tabs"
        :id="`notes-tab-${item.id}`"
        :key="item.id"
        type="button"
        role="tab"
        class="notes__tab"
        :class="{ 'is-on': tab === item.id }"
        :aria-selected="tab === item.id"
        :aria-controls="`notes-panel-${item.id}`"
        :tabindex="tab === item.id ? 0 : -1"
        @click="select(item.id)"
      >
        {{ item.label }} <span>{{ item.count }}</span>
      </button>
    </div>
    <div
      :id="`notes-panel-${tab}`"
      class="notes__panel"
      role="tabpanel"
      :aria-labelledby="`notes-tab-${tab}`"
    >
      <Favorites v-if="tab === 'favorites'" />
      <Mistakes v-else />
    </div>
  </div>
</template>

<style scoped>
.notes { display: flex; flex-direction: column; padding-top: 34px; padding-bottom: 32px; min-height: 70vh; }
.notes__title { margin: 0 0 20px; font-family: var(--serif-tc); font-weight: 900; font-size: clamp(24px, 3vw, 34px); line-height: 1.1; }
.notes__tabs { display: flex; gap: 28px; margin-bottom: 18px; border-bottom: 1px solid var(--border); }
.notes__tab { position: relative; padding: 0 0 12px; border: 0; background: none; font-family: var(--serif-tc); font-size: 17px; font-weight: 700; color: var(--ink-faint); cursor: pointer; }
.notes__tab span { margin-left: 4px; font-family: var(--mono); font-size: 13px; font-weight: 400; }
.notes__tab.is-on { color: var(--ink); }
.notes__tab.is-on::after { content: ""; position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; background: var(--primary); }
.notes__panel { max-width: 860px; }
/* Desktop: one screen (see Base.astro, body.is-app); the list scrolls inside. */
@media (min-width: 1081px) and (min-height: 620px) {
  .notes { height: 100%; min-height: 0; }
  .notes__panel { flex: 1 1 auto; min-height: 0; overflow-y: auto; }
}
</style>
