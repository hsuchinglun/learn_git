<script setup>
import { ref, computed, nextTick, onMounted } from "vue";
import { drills, poolFor, checkInput, drillById } from "../data/drills.js";
import { bySlug } from "../data/commands.js";
import { store, addXp, toast, recordMistake, resolveMistake } from "../composables/useStore.js";


// A review row links to the reference only when that command has an article.
const articleSlug = (cmd) => {
  const slug = cmd.replace(/ /g, "-");
  return bySlug(slug) ? slug : null;
};

// Questions per round — the reader picks one before starting.
const SIZES = [5, 10, 20];
const sessionSize = ref(10);

const phase = ref("select"); // select | quiz | result
const game = ref(null); // 'choice' | 'input'
const session = ref([]);
const index = ref(0);
const score = ref(0);
const results = ref([]); // { q, correct, given }

const answered = ref(false);
const wasCorrect = ref(false);
const chosen = ref(null);
const inputVal = ref("");
const inputEl = ref(null);
const nextBtn = ref(null);
const showHint = ref(false);
const showSyntaxHint = ref(false);

const current = computed(() => session.value[index.value]);
const currentMode = computed(() => current.value?._mode || game.value);
const progress = computed(() => Math.round(((index.value + (answered.value ? 1 : 0)) / session.value.length) * 100));
const isLast = computed(() => index.value === session.value.length - 1);

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function start(which) {
  game.value = which;
  const pool = poolFor(which);
  const picked = shuffle(pool).slice(0, Math.min(sessionSize.value, pool.length));
  session.value = picked.map((q) => ({
    ...q,
    _mode: which,
    _options: which === "choice" ? shuffle([q.solution, ...q.distractors]) : null,
  }));
  index.value = 0;
  score.value = 0;
  results.value = [];
  resetQuestion();
  phase.value = "quiz";
}

// With an id (from 筆記 → 重練這題) only that one mistake is retried.
function startMistakes(onlyId = null) {
  const source = onlyId ? store.mistakes.filter((mistake) => mistake.id === onlyId) : store.mistakes;
  const retryQuestions = source.map((mistake) => {
    const drill = drillById(mistake.drillId);
    if (!drill) return null;
    return {
      ...drill,
      _mode: mistake.mode,
      _mistakeId: mistake.id,
      _options: mistake.mode === "choice" ? shuffle([drill.solution, ...drill.distractors]) : null,
    };
  }).filter(Boolean);
  if (!retryQuestions.length) {
    toast("還沒有錯題", "先完成一般練習，答錯的題目會自動收進筆記。", "warn");
    return;
  }
  game.value = "mistakes";
  session.value = shuffle(retryQuestions);
  index.value = 0;
  score.value = 0;
  results.value = [];
  resetQuestion();
  phase.value = "quiz";
}

function resetQuestion() {
  answered.value = false;
  wasCorrect.value = false;
  chosen.value = null;
  inputVal.value = "";
  showHint.value = false;
  showSyntaxHint.value = false;
  if (currentMode.value === "input") nextTick(() => inputEl.value?.focus());
}

function answerChoice(opt) {
  if (answered.value) return;
  chosen.value = opt;
  wasCorrect.value = opt === current.value.solution;
  finishQuestion(opt);
}

function submitInput() {
  if (answered.value) {
    next();
    return;
  }
  if (!inputVal.value.trim()) return;
  wasCorrect.value = checkInput(inputVal.value, current.value.accept);
  finishQuestion(inputVal.value.trim());
}

function finishQuestion(given) {
  answered.value = true;
  // Enter moves on from the dialog, just as it submitted the answer.
  nextTick(() => nextBtn.value?.focus());
  if (wasCorrect.value) {
    score.value++;
    if (game.value === "mistakes") resolveMistake(current.value._mistakeId);
  } else {
    recordMistake({
      id: current.value._mistakeId || `${currentMode.value}:${current.value.id}`,
      drillId: current.value.id,
      mode: currentMode.value,
      cmd: current.value.cmd,
      scenario: current.value.scenario.zh,
      given,
      solution: current.value.solution,
      explanation: current.value.note.zh,
      answeredAt: new Date().toISOString(),
    });
  }
  results.value.push({ q: current.value, correct: wasCorrect.value, given });
}

function next() {
  if (isLast.value) {
    const xp = score.value * 12;
    addXp(xp);
    toast("一回合結束", `${score.value}/${session.value.length} 正確 · +${xp} XP`, score.value >= 6 ? "success" : "warn");
    phase.value = "result";
  } else {
    index.value++;
    resetQuestion();
  }
}

function backToSelect() {
  phase.value = "select";
  game.value = null;
}

function restartRound() {
  if (game.value === "mistakes") startMistakes();
  else start(game.value);
}

onMounted(() => {
  const params = new URLSearchParams(window.location.search);
  if (params.get("mode") === "mistakes") startMistakes(params.get("id"));
});

const wrongOnes = computed(() => results.value.filter((r) => !r.correct));
const grade = computed(() => {
  const pct = score.value / session.value.length;
  if (pct === 1) return { zh: "全對，太強了" };
  if (pct >= 0.7) return { zh: "讀得很扎實" };
  if (pct >= 0.4) return { zh: "漸入佳境" };
  return { zh: "再多讀幾遍" };
});

const choiceCount = poolFor("choice").length;
const inputCount = poolFor("input").length;
</script>

<template>
  <div class="wrap practice practice-edition">
    <!-- ===================== SELECT ===================== -->
    <template v-if="phase === 'select'">
      <header class="pr-head reveal">
        <h1 class="pr-title">測驗</h1>
        <p class="u-serif pr-sub">選一種方式開始，答題後立即看正解與說明。</p>
      </header>

      <div class="pr-settings" role="radiogroup" aria-label="每回合題數">
        <span class="pr-settings__label">每回合</span>
        <button
          v-for="size in SIZES"
          :key="size"
          type="button"
          role="radio"
          class="pr-settings__option"
          :class="{ 'is-on': sessionSize === size }"
          :aria-checked="sessionSize === size"
          @click="sessionSize = size"
        >
          {{ size }} 題
        </button>
      </div>

      <div class="practice-modes">
        <button class="practice-mode reveal" @click="start('choice')">
          <h2>選擇題</h2>
          <p class="game-card__desc">讀情境，從四個指令中挑對的。最適合剛入門、建立語感。</p>
          <div class="game-card__meta">
            <span>入門</span><b>{{ choiceCount }} 題</b>
          </div>
          <span class="game-card__cta">開始測驗 <b>→</b></span>
        </button>

        <button class="practice-mode reveal" @click="start('input')">
          <h2>手寫題</h2>
          <p class="game-card__desc">自己把完整指令打出來。空格、連字號、參數位置都要對——最像真的在敲終端機。</p>
          <div class="mode-terminal"><span>$</span><code>git ______</code></div>
          <div class="game-card__meta">
            <span>進階</span><b>{{ inputCount }} 題</b>
          </div>
          <span class="game-card__cta">開始測驗 <b>→</b></span>
        </button>
      </div>

      <p class="pr-tip u-serif">
        <span class="u-mono">小提醒 ·</span> Git 指令中的空格、連字號與參數位置都很重要。不確定狀態時，先 <code>git status</code>。
      </p>
    </template>

    <!-- ===================== QUIZ ===================== -->
    <template v-else-if="phase === 'quiz'">
      <div class="quiz quiz-edition">
        <!-- progress bar -->
        <div class="quiz-top">
          <button class="quiz-quit u-mono" @click="backToSelect">← 離開</button>
          <span class="u-mono quiz-count">
            {{ game === "mistakes" ? "錯題重練" : currentMode === "choice" ? "選擇題" : "手寫題" }} · 第 {{ index + 1 }} / {{ session.length }} 題
          </span>
          <span class="u-mono quiz-score">答對 {{ score }}</span>
        </div>
        <div class="progress" style="margin-bottom: 40px"><div class="progress__bar" :style="{ width: progress + '%' }"></div></div>

        <article class="quiz-card quiz-sheet" :key="current.id">
          <div class="flex gap3 items-center" style="margin-bottom: 20px">
            <span class="badge badge--solid">{{ current.cmd === "concept" ? "概念" : current.cmd }}</span>
            <span class="badge" :class="{ 'badge--warn': current.difficulty === 2, 'badge--danger': current.difficulty === 3 }">
              <span class="dot"></span>{{ ["", "L1", "L2", "L3"][current.difficulty] }}
            </span>
          </div>

          <h2 class="quiz-scenario">{{ current.scenario.zh }}</h2>

          <div class="quiz-hint">
            <button
              class="btn btn--ghost quiz-hint__toggle"
              :aria-expanded="showHint"
              @click="showHint = !showHint"
            >
              {{ showHint ? "收起提示" : "提示" }}
            </button>
            <Transition name="fade">
              <div v-if="showHint" class="u-serif quiz-hint__text">
                <span class="u-mono">提示 ·</span> {{ current.hint.zh }}
                <button v-if="!showSyntaxHint" type="button" class="quiz-hint__more" @click="showSyntaxHint = true">顯示語法 →</button>
                <code v-else class="quiz-hint__syntax">{{ current.solution }}</code>
              </div>
            </Transition>
          </div>

          <!-- CHOICE -->
          <div v-if="currentMode === 'choice'" class="choice" style="margin-top: 28px">
            <button
              v-for="(opt, i) in current._options"
              :key="i"
              :class="{
                correct: answered && opt === current.solution,
                wrong: answered && chosen === opt && opt !== current.solution,
              }"
              :disabled="answered"
              @click="answerChoice(opt)"
            >
              <span class="key">{{ String.fromCharCode(65 + i) }}</span>
              <span>{{ opt }}</span>
            </button>
          </div>

          <!-- INPUT -->
          <div v-else class="quiz-terminal" style="margin-top: 28px">
            <div class="terminal">
              <div class="terminal__bar">
                <span class="d r"></span><span class="d y"></span><span class="d g"></span>
                <span class="title">輸入指令</span>
              </div>
              <div class="terminal__input" style="border-top: none">
                <span class="p">$</span>
                <input
                  ref="inputEl"
                  v-model="inputVal"
                  type="text"
                  spellcheck="false"
                  autocomplete="off"
                  autocapitalize="off"
                  :disabled="answered"
                  aria-label="Type the git command"
                  @keydown.enter="submitInput"
                />
              </div>
            </div>
            <button v-if="!answered" class="btn u-mt5" :disabled="!inputVal.trim()" @click="submitInput">
              送出
            </button>
          </div>

        </article>
          <!-- FEEDBACK: a dialog over the question, so the page never moves. -->
        <Teleport to="body">
          <div v-if="answered" class="answer-modal" @keydown.esc="next">
          <div class="feedback editor-feedback answer-modal__card" :class="wasCorrect ? 'feedback--ok' : 'feedback--no'" role="dialog" aria-modal="true" aria-label="答題結果">
            <div class="feedback__head">
              <span class="feedback__badge">{{ wasCorrect ? "✓" : "✕" }}</span>
              <div>
                <b>{{ wasCorrect ? "答對了" : "再看一次" }}</b>
                <small v-if="wasCorrect" class="u-serif">做得很好。</small>
                <small v-else class="u-serif">別擔心，看正解就記住了。</small>
              </div>
            </div>
            <div v-if="!wasCorrect" class="feedback__answer feedback__answer--given">
              <span class="u-mono feedback__label">你的答案</span>
              <code>{{ currentMode === "choice" ? chosen : inputVal }}</code>
            </div>
            <div class="feedback__answer">
              <span class="u-mono feedback__label">正確答案</span>
              <code>{{ current.solution }}</code>
            </div>
            <div class="feedback__note">
              <span class="u-mono feedback__label">{{ wasCorrect ? "補充說明" : "為什麼答錯" }}</span>
              <p>{{ current.note.zh }}</p>
            </div>
            <button ref="nextBtn" class="btn" @click="next">
              {{ isLast ? "看成績" : "下一題" }} <span aria-hidden="true">→</span>
            </button>
          </div>
          </div>
        </Teleport>
      </div>
    </template>

    <!-- ===================== RESULT ===================== -->
    <template v-else>
      <div class="result reveal in">
        <p class="result-kicker">本回合成績</p>
        <div class="result-score">
          <span class="result-num">{{ score }}</span>
          <span class="result-den">/ {{ session.length }}</span>
        </div>
        <h2 class="result-grade">{{ grade.zh }}</h2>

        <div class="result-actions">
          <button class="btn btn--lg" @click="restartRound">{{ game === "mistakes" ? "再練剩餘錯題" : "再玩一次" }}</button>
          <button class="btn btn--ghost btn--lg" @click="backToSelect">換一種</button>
        </div>

        <div v-if="wrongOnes.length" class="review">
          <div class="flex between items-center" style="margin-bottom: 20px">
            <h2 class="review-title">錯題複習</h2>
            <span class="u-mono" style="color: var(--ink-faint); font-size: 12px">{{ wrongOnes.length }} 題待重看</span>
          </div>
          <div v-for="(r, i) in wrongOnes" :key="i" class="review-row">
            <div>
              <p class="review-q u-serif">{{ r.q.scenario.zh }}</p>
              <div class="review-answers">
                <span class="review-given">你的答案：<code>{{ r.given }}</code></span>
                <span class="review-correct">正解：<code>{{ r.q.solution }}</code></span>
              </div>
            </div>
            <a v-if="articleSlug(r.q.cmd)" :href="`/reference/${articleSlug(r.q.cmd)}`" class="review-link">
              讀手冊 →
            </a>
          </div>
        </div>
        <p v-else class="u-serif result-perfect">滿分——連錯題複習都省了。要不要挑戰另一種遊戲？</p>
      </div>
    </template>
  </div>
</template>

<style scoped>
.practice { padding-top: 56px; min-height: 70vh; }

/* Select */
.pr-head { text-align: center; margin-bottom: 56px; }
.pr-title { font-family: var(--serif-tc); font-weight: 900; font-size: clamp(26px, 3vw, 34px); margin: 0 0 8px; letter-spacing: -.01em; }
.pr-sub { color: var(--ink-soft); max-width: 48ch; margin: 0 auto; font-size: 16px; }

.game-card__desc { color: var(--ink-soft); font-size: 14px; line-height: 1.7; margin: 18px 0 24px; flex: 1; }
.game-card__meta { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.game-card__meta .u-mono { font-size: 12px; color: var(--ink-faint); }
.game-card__cta { font-family: var(--mono); font-size: 13px; letter-spacing: .05em; color: var(--primary); }

.pr-tip { text-align: center; margin-top: 48px; color: var(--ink-soft); font-size: 14px; }
.pr-tip code { font-family: var(--mono); color: var(--primary); background: var(--secondary-2); padding: 2px 7px; border-radius: 4px; }

/* Quiz */
.quiz { max-width: 760px; margin: 0 auto; }
.quiz-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; font-size: 12px; }
.quiz-quit { background: none; border: none; color: var(--ink-faint); cursor: pointer; letter-spacing: .05em; }
.quiz-quit:hover { color: var(--primary); }
.quiz-count { color: var(--ink-soft); letter-spacing: .08em; }
.quiz-score { color: var(--warning); letter-spacing: .1em; }
.quiz-card { background: var(--paper-2); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 40px; }
.quiz-hint { margin-top: 22px; }
.quiz-hint__toggle { padding: 8px 14px; font-size: 12px; }
.quiz-hint__text { margin: 12px 0 0; padding: 14px 16px; border-left: 3px solid var(--warning); background: color-mix(in srgb, var(--warning) 7%, transparent); color: var(--ink-soft); font-size: 14px; line-height: 1.7; }
.quiz-hint__text .u-mono { color: var(--warning); font-size: 11px; letter-spacing: .12em; }

/* Feedback */
.feedback { margin-top: 28px; padding: 24px; border-radius: var(--radius); border: 1px solid var(--border); }
.feedback--ok { border-color: color-mix(in srgb, var(--success) 45%, transparent); background: color-mix(in srgb, var(--success) 6%, transparent); }
.feedback--no { border-color: color-mix(in srgb, var(--danger) 45%, transparent); background: color-mix(in srgb, var(--danger) 5%, transparent); }
.feedback__head { display: flex; gap: 14px; align-items: center; margin-bottom: 20px; }
.feedback__badge { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; font-size: 15px; flex-shrink: 0; color: var(--paper-2); }
.feedback--ok .feedback__badge { background: var(--success); }
.feedback--no .feedback__badge { background: var(--danger); }
.feedback__head b { font-family: var(--serif-tc); font-weight: 700; font-size: 18px; }
.feedback__head small { display: block; color: var(--ink-soft); font-size: 13px; }
.feedback__label { font-size: 10px; letter-spacing: .15em; color: var(--ink-faint); display: block; margin-bottom: 6px; }
.feedback__answer { margin-bottom: 18px; }
.feedback__answer code { font-family: var(--mono); font-size: 15px; color: var(--primary); background: var(--paper); border: 1px solid var(--border); padding: 8px 14px; border-radius: 6px; display: inline-block; }
.feedback__answer--given code { color: var(--danger); }
.feedback__note p { margin: 0 0 4px; color: var(--ink-soft); font-size: 14px; line-height: 1.7; }
.feedback .btn { margin-top: 20px; }

/* Result */
.result { max-width: 640px; }
.result-score { display: flex; align-items: baseline; gap: 10px; margin: 22px 0 6px; }
.result-num { font-family: var(--display); font-weight: 900; font-size: 96px; line-height: 1; color: var(--primary); }
.result-den { font-family: var(--display); font-size: 32px; color: var(--ink-faint); }
.result-grade { font-family: var(--serif-tc); font-weight: 900; font-size: 28px; margin: 8px 0 2px; }
.review-title { margin: 0; font-family: var(--serif-tc); font-size: 20px; font-weight: 900; }
.result-actions { display: flex; gap: 14px; margin: 36px 0 56px; flex-wrap: wrap; }
.result-perfect { color: var(--ink-soft); }

.review { text-align: left; border-top: 3px double var(--ink); padding-top: 32px; }
.review-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; padding: 18px 0; border-bottom: 1px solid var(--border); }
.review-q { font-size: 15px; margin: 0 0 10px; color: var(--ink); }
.review-answers { display: flex; flex-direction: column; gap: 4px; font-size: 13px; }
.review-given code { color: var(--danger); font-family: var(--mono); }
.review-correct code { color: var(--success); font-family: var(--mono); }
.review-link { font-family: var(--mono); font-size: 12px; color: var(--primary); white-space: nowrap; }
.review-link:hover { text-decoration: underline; }

/* Git Daily weekend practice edition */
.practice { --practice-body: 16px; padding-top: 30px; padding-bottom: 72px; }
/* Desktop: one screen (see Base.astro, body.is-app); long result lists scroll inside. */
@media (min-width: 1081px) and (min-height: 620px) {
  .practice { height: 100%; overflow-y: auto; padding-bottom: 24px; }
}
.pr-settings { display: flex; align-items: center; gap: 8px; margin: 0 0 20px; font-family: var(--serif-tc); font-size: 14px; }
.pr-settings__label { margin-right: 6px; color: var(--ink-faint); }
.pr-settings__option { padding: 6px 14px; border: 1px solid var(--border); background: transparent; font-family: var(--mono); font-size: 13px; color: var(--ink-soft); cursor: pointer; }
.pr-settings__option.is-on { border-color: var(--primary); background: var(--primary); color: var(--paper); }
.answer-modal { position: fixed; inset: 0; z-index: 50; display: grid; place-items: center; padding: 24px; background: color-mix(in srgb, var(--ink) 38%, transparent); animation: modal-fade .18s ease; }
.answer-modal__card { width: min(560px, 100%); max-height: calc(100dvh - 48px); overflow-y: auto; margin: 0; background: var(--paper); box-shadow: 0 24px 60px rgba(0,0,0,.25); animation: modal-pop .22s cubic-bezier(.22,.61,.36,1); }
/* The card sits over the page, so it needs a solid sheet and its own padding. */
.answer-modal .answer-modal__card { padding: 26px 28px 24px; border: 2px solid var(--border); border-radius: 0; background: var(--paper); }
.answer-modal .answer-modal__card.feedback--ok { border-color: var(--success); }
.answer-modal .answer-modal__card.feedback--no { border-color: var(--danger); }
@keyframes modal-fade { from { opacity: 0; } }
@keyframes modal-pop { from { opacity: 0; transform: translateY(8px) scale(.98); } }
.pr-head { text-align: left; margin-bottom: 32px; padding-bottom: 24px; border-bottom: 3px double var(--ink); }
.pr-title { margin: 0; font-family: var(--serif-tc); font-size: clamp(26px,3vw,34px); font-weight: 900; line-height: 1.1; }
.pr-sub { max-width: 64ch; margin: 18px 0 0; font-size: var(--practice-body); line-height: 1.8; }
.practice-modes { display: grid; grid-template-columns: 1fr 1fr; border-top: 1px solid var(--ink); border-bottom: 1px solid var(--ink); }
.practice-mode { min-width: 0; padding: 30px 34px 26px; border: 0; border-right: 1px solid var(--border); background: transparent; color: var(--ink); text-align: left; cursor: pointer; transition: background .18s; }
.practice-mode:last-child { border-right: 0; }
.practice-mode:hover { background: var(--secondary-2); }
.practice-mode:focus-visible { outline-offset: -4px; }
.practice-mode h2 { margin: 0; font-family: var(--serif-tc); font-weight: 900; font-size: 30px; }
.practice-mode .game-card__desc { max-width: 45ch; margin: 22px 0; font-family: var(--serif-tc); font-size: var(--practice-body); line-height: 1.75; color: var(--ink-soft); }
.mode-terminal { display: flex; gap: 12px; margin: 2px 0 20px; padding: 13px 16px; background: var(--terminal-bg); color: var(--success); font-family: var(--mono); font-size: var(--practice-body); }
.mode-terminal code { color: var(--code-fg); }
.practice-mode .game-card__meta { margin: 0; padding: 14px 0; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); font-family: var(--serif-tc); font-size: var(--practice-body); }
.practice-mode .game-card__meta b { font-family: var(--mono); color: var(--primary); }
.practice-mode .game-card__cta { display: inline-flex; gap: 12px; align-items: center; margin-top: 22px; font-family: var(--serif-tc); font-size: 18px; color: var(--primary); }
.practice-mode .game-card__cta b { font-family: var(--mono); }
.pr-tip { margin-top: 28px; padding: 16px 0; border-bottom: 3px double var(--ink); font-size: var(--practice-body); text-align: left; }
.pr-tip code { border-radius: 0; }

.quiz { max-width: 900px; }
.quiz-top { margin-bottom: 14px; padding-bottom: 12px; border-bottom: 1px solid var(--ink); font-size: 14px; }
.quiz-quit,.quiz-count,.quiz-score { font-size: 14px; }
.quiz-sheet { padding: 32px 38px 36px; border: 1px solid var(--border); border-top: 4px double var(--ink); border-radius: 0; background: var(--paper-2); }
.quiz-scenario { max-width: 34ch; margin: 0; font-family: var(--serif-tc); font-weight: 900; font-size: clamp(24px,2.8vw,34px); line-height: 1.55; }
.quiz-hint__toggle { padding: 10px 16px; border-radius: 0; font-size: 14px; }
.quiz-hint__text { padding: 14px 18px; background: transparent; font-size: var(--practice-body); }
.quiz-hint__text .u-mono { font-size: 14px; }
.quiz-hint__more { display: block; margin-top: 12px; padding: 7px 0; border: 0; border-bottom: 1px solid var(--primary); background: transparent; font-family: var(--serif-tc); font-size: 14px; color: var(--primary); cursor: pointer; }
.quiz-hint__syntax { display: block; width: fit-content; margin-top: 12px; padding: 9px 13px; border: 1px solid var(--border); background: var(--paper); font-family: var(--mono); font-size: var(--practice-body); color: var(--primary); }
.quiz-sheet .choice { border-top: 1px solid var(--border); }
.quiz-sheet .choice button { border: 0; border-bottom: 1px solid var(--border); border-radius: 0; background: transparent; font-size: var(--practice-body); }
.quiz-sheet .choice button:hover:not(:disabled) { background: var(--secondary-2); }
.quiz-sheet .choice .key { border-radius: 0; }
.quiz-terminal .terminal { border-radius: 0; }

.editor-feedback { padding: 22px 0 0; border: 0; border-top: 3px double var(--ink); border-radius: 0; background: transparent; }
.feedback__head b { font-family: var(--serif-tc); font-weight: 900; font-size: 20px; }
.feedback__head small,.feedback__label,.feedback__note p { font-size: 14px; }
.feedback__answer code { border-radius: 0; font-size: var(--practice-body); }
.feedback__note p { font-size: var(--practice-body); }

.result { max-width: 760px; }
.result-kicker { margin: 0 0 4px; padding-bottom: 14px; border-bottom: 3px double var(--ink); font-family: var(--serif-tc); font-size: 14px; color: var(--ink-faint); }
.result-perfect,.review-q { font-size: var(--practice-body); }
.review { padding-top: 24px; }
.review-answers,.review-link { font-size: 14px; }

@media (max-width: 720px) {
  .game-cards,.practice-modes { grid-template-columns: 1fr; }
  .practice-mode { border-right: 0; border-bottom: 1px solid var(--border); }
  .practice-mode:last-child { border-bottom: 0; }
  .quiz-card { padding: 28px 22px; }
  .review-row { flex-direction: column; gap: 10px; }
}
</style>
