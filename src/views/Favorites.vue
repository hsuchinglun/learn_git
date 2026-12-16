<script setup>
import { computed } from "vue";
import { store, toggleFavorite } from "../composables/useStore.js";
import { commands, categories } from "../data/commands.js";

// Saved commands, in the reference's chapter order.
const saved = computed(() =>
  categories.flatMap((category) =>
    commands
      .filter((command) => command.category === category.id && store.favorites.includes(command.slug))
      .map((command) => ({ ...command, group: category.zh })),
  ),
);
</script>

<template>
  <div class="notes-panel saved-clippings">
    <p class="notes-panel__summary">把想再讀一次的 Git 指令留在這裡，整理成自己的複習清單。</p>

    <ul v-if="saved.length" class="note-list">
      <li v-for="command in saved" :key="command.slug" class="note-row">
        <div class="note-row__main">
          <span class="note-row__cmd">{{ command.name }}</span>
          <span class="note-row__tag">{{ command.group }}</span>
          <h3>{{ command.tagline.zh }}</h3>
        </div>
        <div class="note-row__actions">
          <a class="btn" :href="`/reference/${command.slug}`">讀手冊 →</a>
          <button type="button" class="note-row__quiet" @click="toggleFavorite(command.slug)">移除收藏</button>
        </div>
      </li>
    </ul>

    <section v-else class="library-empty">
      <h3>尚未收藏任何指令</h3>
      <p>閱讀手冊時按下星號「加入收藏」，就能把重要指令收進這裡。</p>
      <a class="btn" href="/reference">前往指令手冊 →</a>
    </section>
  </div>
</template>

<style scoped>
.notes-panel { min-width: 0; }
.notes-panel__summary { margin: 0 0 14px; font-family: var(--serif-tc); font-size: 14px; color: var(--ink-faint); }
.note-list { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--ink); }
.note-row { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 16px 0; border-bottom: 1px solid var(--border); }
.note-row__main { min-width: 0; }
.note-row__cmd { font-family: var(--mono); font-size: 15px; color: var(--primary); }
.note-row__tag { margin-left: 10px; font-family: var(--serif-tc); font-size: 12px; color: var(--ink-faint); }
.note-row h3 { margin: 4px 0 0; font-family: var(--serif-tc); font-size: 16px; font-weight: 700; }
.note-row__actions { display: flex; align-items: center; gap: 16px; flex: none; }
.note-row__quiet { padding: 0; border: 0; background: none; font-family: var(--serif-tc); font-size: 13px; color: var(--ink-faint); cursor: pointer; }
.note-row__quiet:hover { color: var(--danger); }
.library-empty { max-width: 46ch; padding: 28px 0; border-top: 1px solid var(--ink); }
.library-empty h3 { margin: 0 0 10px; font-family: var(--serif-tc); font-weight: 900; font-size: 20px; }
.library-empty > p { margin: 0 0 22px; font-family: var(--serif-tc); font-size: 15px; line-height: 1.9; color: var(--ink-soft); }
@media (max-width: 600px) {
  .note-row { flex-direction: column; align-items: flex-start; gap: 12px; }
}
</style>
