<script setup>
import { useHydrated } from "../composables/useHydrated.js";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { store } from "../composables/useStore.js";
import { challenges } from "../data/challenges.js";

const hydrated = useHydrated();
// Saved progress only after mount — see useHydrated.
const done = computed(() => (hydrated.value ? store.completedMissions : []));
const completed = computed(() => done.value.length);
const progress = computed(() =>
  Math.round((completed.value / challenges.length) * 100),
);
const nextChallenge = computed(
  () =>
    challenges.find((item) => !done.value.includes(item.id)) ||
    challenges[0],
);

/* The one animated moment on the page: the demo types itself, answers, holds,
   then starts over. It only runs while actually on screen, and not at all when
   the reader has asked for reduced motion. */
const COMMAND = "git init";
const TYPE_DELAY = 90;
const ANSWER_PAUSE = 450;
const HOLD = 3200;

const typed = ref("");
const answered = ref(false);
const demoEl = ref(null);
let timers = [];
let observer = null;
let running = false;

function clearTimers() {
  timers.forEach(clearTimeout);
  timers = [];
}

function cycle() {
  clearTimers();
  typed.value = "";
  answered.value = false;
  const typedAt = 300 + COMMAND.length * TYPE_DELAY;
  COMMAND.split("").forEach((char, i) => {
    timers.push(setTimeout(() => (typed.value += char), 300 + i * TYPE_DELAY));
  });
  timers.push(setTimeout(() => (answered.value = true), typedAt + ANSWER_PAUSE));
  timers.push(setTimeout(cycle, typedAt + ANSWER_PAUSE + HOLD));
}

function start() {
  if (running) return;
  running = true;
  cycle();
}

function stop() {
  running = false;
  clearTimers();
}

onMounted(() => {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !("IntersectionObserver" in window)) {
    typed.value = COMMAND;
    answered.value = true;
    return;
  }
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? start() : stop()));
    },
    { threshold: 0.55 },
  );
  if (demoEl.value) observer.observe(demoEl.value);
});

onBeforeUnmount(() => {
  clearTimers();
  observer?.disconnect();
});
</script>

<template>
  <div class="home">
    <div class="wrap front">
      <section class="hero">
        <div class="hero__story">
          <p class="hero__kicker">互動式 Git 中文教學</p>
          <h1>一行指令，看懂 Git。</h1>
          <p class="hero__en">Type a command. Watch Git answer.</p>
          <p class="hero__deck">
            每輸入一個指令，工作流程、提交歷史與分支圖都會立刻回應。你是從變化裡看懂
            Git，而不是背下語法。
          </p>
          <div class="hero__actions">
            <a href="/reference" class="btn btn--ghost btn--lg"
              >翻開手冊</a
            >
            <a href="/game" class="btn btn--lg">{{
              completed ? "繼續闖關" : "開始第一關"
            }}</a>
          </div>
        </div>

        <a
          class="hero__next"
          :href="`/game?c=${nextChallenge.id}`"
        >
          <p class="hero__next-label">下一關</p>
          <p class="hero__next-no">{{ nextChallenge.code }}</p>
          <h2>{{ nextChallenge.title.zh }}</h2>
          <p class="hero__next-en">{{ nextChallenge.title.en }}</p>
          <div class="hero__meter">
            <div :style="{ width: progress + '%' }"></div>
          </div>
          <p class="hero__next-stat">
            已完成 {{ completed }} / {{ challenges.length }} 關
          </p>
        </a>
      </section>

      <section class="demo reveal">
        <div ref="demoEl" class="demo__terminal">
          <pre><code><b>$</b> <span>{{ typed.slice(0, 3) }}</span>{{ typed.slice(3)
            }}<i v-if="!answered" class="demo__caret"></i><template v-if="answered">
<em>Initialized empty Git repository in /project/.git/</em>
<b>$</b> <i class="demo__caret"></i></template></code></pre>
        </div>
        <p class="demo__caption">一行指令，一個資料夾就此擁有記憶。</p>
      </section>

    </div>
  </div>
</template>

<style scoped>
.front {
  padding-top: 18px;
  padding-bottom: 32px;
}

/* ---------- Hero: one dominant statement, asymmetric split ---------- */
.hero {
  display: grid;
  grid-template-columns: minmax(0, 8fr) minmax(196px, 2.2fr);
  gap: 80px;
  align-items: end;
  padding-bottom: 40px;
}
.hero__kicker {
  margin: 0 0 8px;
  font-family: var(--serif-tc);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.18em;
  color: var(--primary);
}
.hero__story h1 {
  margin: 0;
  font-family: var(--serif-tc);
  /* Sized so all nine characters stay on a single line at every width. */
  font-size: clamp(24px, 4.4vw, 62px);
  font-weight: 900;
  line-height: 1.15;
  letter-spacing: -0.02em;
  white-space: nowrap;
}
.hero__en {
  margin: 16px 0 0;
  font-family: var(--display);
  font-size: 17px;
  font-style: italic;
  color: var(--ink-faint);
}
.hero__deck {
  max-width: 38ch;
  margin: 20px 0 0;
  font-family: var(--serif-tc);
  font-size: 15px;
  line-height: 2;
  color: var(--ink-soft);
}
.hero__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  margin-top: 24px;
}

/* Borderless — held together by alignment and one hairline, not a card. */
.hero__next {
  display: block;
  padding-bottom: 6px;
}
.hero__next:hover h3 {
  color: var(--primary);
}
.hero__next h2 {
  transition: color 0.2s;
}
.hero__next-label {
  margin: 0;
  font-family: var(--serif-tc);
  font-size: 13px;
  color: var(--ink-faint);
}
.hero__next-no {
  margin: 2px 0 0;
  font-family: var(--display);
  /* Heavy — a large figure at 400 reads thin and loses its presence. */
  font-weight: 800;
  font-size: 68px;
  line-height: 0.9;
  letter-spacing: -0.03em;
  color: var(--primary);
}
.hero__next h2 {
  margin: 16px 0 1px;
  font-family: var(--serif-tc);
  font-size: 22px;
  font-weight: 700;
}
.hero__next-en {
  margin: 0;
  font-family: var(--display);
  font-size: 14px;
  color: var(--ink-faint);
}
.hero__meter {
  height: 2px;
  margin: 22px 0 8px;
  background: var(--border);
}
.hero__meter div {
  height: 100%;
  background: var(--primary);
  transition: width 0.6s var(--ease);
}
.hero__next-stat {
  margin: 0;
  font-family: var(--mono);
  font-size: 12px;
  color: var(--ink-faint);
}

/* ---------- Demo: the terminal breaks the text column ---------- */
.demo {
  margin: 0 calc(var(--gutter) * -1);
}
.demo__terminal {
  background: var(--terminal-bg);
  padding: 24px clamp(24px, 5vw, 76px);
}
.demo__terminal pre {
  /* Three lines are reserved up front so the answer cannot shift the page. */
  min-height: calc(3 * 2.1em);
  margin: 0;
  font-family: var(--mono);
  font-size: clamp(15px, 1.7vw, 22px);
  line-height: 2.1;
  color: var(--code-fg);
}
.demo__caret {
  display: inline-block;
  width: 0.5em;
  height: 1em;
  margin-left: 3px;
  background: var(--success);
  vertical-align: -0.14em;
  animation: demo-blink 1.05s step-end infinite;
}
@keyframes demo-blink {
  50% {
    opacity: 0;
  }
}
.demo__terminal em {
  display: inline-block;
  animation: demo-rise 0.4s var(--ease) both;
}
@keyframes demo-rise {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .demo__caret {
    animation: none;
  }
  .demo__terminal em {
    animation: none;
  }
}
.demo__terminal b {
  color: var(--success);
  font-weight: 400;
}
.demo__terminal span {
  color: var(--warning);
}
.demo__terminal em {
  color: var(--ink-faint);
  font-style: normal;
}
.demo__caption {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 18px;
  margin: 16px 0 0;
  padding: 0 var(--gutter);
  font-family: var(--serif-tc);
  font-size: 15px;
  color: var(--ink-soft);
}

/* Each chapter is a commit node on the branch line. */

@media (max-width: 900px) {
  .front {
    padding-top: 48px;
    padding-bottom: 72px;
  }
  .hero {
    grid-template-columns: 1fr;
    gap: 48px;
    padding-bottom: 60px;
  }
  .hero__next {
    padding-top: 28px;
    border-top: 1px solid var(--border);
  }
  .hero__next-no {
    font-size: 58px;
  }
}
@media (max-width: 600px) {
  .front {
    padding-top: 34px;
    padding-bottom: 56px;
  }
  .hero {
    gap: 36px;
    padding-bottom: 48px;
  }
  .hero__kicker {
  margin: 0 0 12px;
  font-family: var(--serif-tc);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.18em;
  color: var(--primary);
}
.hero__story h1 {
    font-size: clamp(32px, 10.5vw, 46px);
    line-height: 1.2;
    white-space: normal;
  }
  .hero__en {
    margin-top: 16px;
    font-size: 15px;
    line-height: 1.5;
  }
  .hero__deck {
    max-width: none;
    margin-top: 16px;
    font-size: 15px;
    line-height: 1.8;
  }
  .hero__actions {
    margin-top: 26px;
  }
  .hero__next {
    padding-top: 24px;
  }
  .hero__next-no {
    font-size: 50px;
  }
  .demo {
    margin-bottom: 60px;
  }
  .demo__terminal pre {
    font-size: 14px;
    line-height: 1.8;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .demo__caption {
    margin-top: 12px;
    font-size: 14px;
  }
  .demo__terminal {
    padding: 30px 22px;
  }
}
@media (max-width: 420px) {
  .hero__actions {
    display: grid;
    grid-template-columns: 1fr;
  }
  .hero__actions .btn {
    width: 100%;
  }
  .demo__terminal {
    padding: 26px 18px;
  }
}

/* Desktop: one fixed screen, like the game page (see Base.astro, body.is-app).
   The hero keeps its size; the terminal demo takes whatever height is left. */
@media (min-width: 1081px) and (min-height: 620px) {
  .home { height: 100%; }
  .front { display: flex; flex-direction: column; height: 100%; padding-bottom: 20px; overflow-y: auto; }
  .hero { flex: none; }
  .demo { flex: 1 1 auto; min-height: 150px; display: flex; flex-direction: column; }
  .demo__terminal { flex: 1 1 auto; display: flex; align-items: center; }
  .demo__terminal pre { flex: 1; }
  .demo__caption { flex: none; }
}
@media (min-width: 1081px) and (min-height: 620px) and (max-height: 820px) {
  .hero { padding-bottom: 24px; }
  .hero__actions { margin-top: 18px; }
  .hero__deck { margin-top: 10px; }
  .front { padding-top: 12px; padding-bottom: 12px; }
  .demo { min-height: 96px; }
  .demo__terminal { padding-top: 12px; padding-bottom: 12px; }
  .demo__terminal pre { font-size: 15px; line-height: 1.6; min-height: calc(3 * 1.6em); }
  .demo__caption { margin-top: 10px; }
}
</style>
