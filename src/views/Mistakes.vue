<script setup>
import { store, resolveMistake, clearMistakes } from "../composables/useStore.js";
import { bySlug } from "../data/commands.js";

const articleSlug = (cmd) => {
  const slug = cmd.replace(/ /g, "-");
  return bySlug(slug) ? slug : null;
};
</script>

<template>
  <div class="notes-panel mistake-journal">
    <div class="notes-panel__bar">
      <p class="notes-panel__summary">測驗答錯的題目會自動收進來。重練答對後就會移除。</p>
      <div v-if="store.mistakes.length" class="journal-actions">
        <button type="button" class="note-row__quiet" @click="clearMistakes">清空錯題</button>
        <a class="btn" href="/practice?mode=mistakes">重練全部錯題 →</a>
      </div>
    </div>

    <ul v-if="store.mistakes.length" class="note-list">
      <li v-for="mistake in store.mistakes" :key="mistake.id" class="mistake-row">
        <div class="mistake-row__head">
          <span class="note-row__cmd">{{ mistake.cmd }}</span>
          <span class="note-row__tag">{{ mistake.mode === "choice" ? "選擇題" : "手寫題" }} · 答錯 {{ mistake.count }} 次</span>
        </div>
        <h3>{{ mistake.scenario }}</h3>
        <div class="answer-comparison">
          <div><span>你的答案</span><code>{{ mistake.given }}</code></div>
          <div><span>正確答案</span><code>{{ mistake.solution }}</code></div>
        </div>
        <details class="mistake-row__why">
          <summary>看說明</summary>
          <p>{{ mistake.explanation }}</p>
        </details>
        <div class="note-row__actions">
          <a class="btn" :href="`/practice?mode=mistakes&id=${encodeURIComponent(mistake.id)}`">重練這題 →</a>
          <a v-if="articleSlug(mistake.cmd)" class="note-row__link" :href="`/reference/${articleSlug(mistake.cmd)}`">讀手冊</a>
          <button type="button" class="note-row__quiet" @click="resolveMistake(mistake.id)">標記為已掌握</button>
        </div>
      </li>
    </ul>

    <section v-else class="library-empty">
      <h3>目前沒有錯題</h3>
      <p>做測驗時答錯的題目會自動保存在這裡，附上正解與中文說明。</p>
      <a class="btn" href="/practice">開始測驗 →</a>
    </section>
  </div>
</template>

<style scoped>
.notes-panel { min-width: 0; }
.notes-panel__bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; margin-bottom: 14px; }
.notes-panel__summary { margin: 0; font-family: var(--serif-tc); font-size: 14px; color: var(--ink-faint); }
.journal-actions { display: flex; align-items: center; gap: 18px; }
.note-list { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--ink); }
.mistake-row { padding: 18px 0; border-bottom: 1px solid var(--border); }
.mistake-row__head { display: flex; align-items: baseline; gap: 10px; }
.note-row__cmd { font-family: var(--mono); font-size: 15px; color: var(--primary); }
.note-row__tag { font-family: var(--serif-tc); font-size: 12px; color: var(--ink-faint); }
.mistake-row h3 { margin: 6px 0 12px; font-family: var(--serif-tc); font-size: 16px; font-weight: 700; line-height: 1.7; }
.answer-comparison { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; padding: 12px 0; border-top: 1px solid var(--border-soft); border-bottom: 1px solid var(--border-soft); }
.answer-comparison > div { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.answer-comparison span { font-family: var(--serif-tc); font-size: 12px; color: var(--ink-faint); }
.answer-comparison code { font-family: var(--mono); font-size: 14px; overflow-wrap: anywhere; }
.answer-comparison > div:first-child code { color: var(--danger); }
.answer-comparison > div:last-child code { color: var(--success); }
.mistake-row__why { margin-top: 10px; font-family: var(--serif-tc); font-size: 14px; }
.mistake-row__why summary { cursor: pointer; color: var(--ink-soft); }
.mistake-row__why p { margin: 8px 0 0; line-height: 1.9; color: var(--ink-soft); }
.note-row__actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 18px; margin-top: 14px; }
.note-row__link { font-family: var(--serif-tc); font-size: 14px; color: var(--primary); }
.note-row__quiet { padding: 0; border: 0; background: none; font-family: var(--serif-tc); font-size: 13px; color: var(--ink-faint); cursor: pointer; }
.note-row__quiet:hover { color: var(--danger); }
.library-empty { max-width: 46ch; padding: 28px 0; border-top: 1px solid var(--ink); }
.library-empty h3 { margin: 0 0 10px; font-family: var(--serif-tc); font-weight: 900; font-size: 20px; }
.library-empty > p { margin: 0 0 22px; font-family: var(--serif-tc); font-size: 15px; line-height: 1.9; color: var(--ink-soft); }
@media (max-width: 600px) {
  .answer-comparison { grid-template-columns: 1fr; gap: 10px; }
}
</style>
