<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { DEMO_SCENARIOS, type DemoId, type DemoStep } from './demos'

const props = defineProps<{
  id: DemoId
}>()

const scenario = computed(() => DEMO_SCENARIOS[props.id])
const steps = computed(() => scenario.value?.steps ?? [])

const rootEl = ref<HTMLElement | null>(null)
const stageEl = ref<HTMLElement | null>(null)

const currentIndex = ref(0)
const isClicked = ref(false)
const isPressing = ref(false)
const isPausedByUser = ref(false)
const isInViewport = ref(false)
const prefersReducedMotion = ref(false)
const isHydrated = ref(false)

const cursorPos = ref({ x: 76, y: 42, visible: false })
const rippleKey = ref(0)
const progressPercent = ref(0)

let clickTimer: ReturnType<typeof setTimeout> | null = null
let pressTimer: ReturnType<typeof setTimeout> | null = null
let advanceTimer: ReturnType<typeof setTimeout> | null = null
let progressRaf: number | null = null
let stepStartTime = 0
let observer: IntersectionObserver | null = null
let mediaQuery: MediaQueryList | null = null
let resizeObserver: ResizeObserver | null = null

const currentStep = computed<DemoStep | undefined>(() => steps.value[currentIndex.value])
const totalSteps = computed(() => steps.value.length)
const isPlaying = computed(
  () => isHydrated.value && isInViewport.value && !isPausedByUser.value && !prefersReducedMotion.value
)

const statusLabel = computed(() => {
  if (prefersReducedMotion.value) return '静态步进'
  if (isPausedByUser.value) return '已暂停'
  if (!isInViewport.value && isHydrated.value) return '滚入播放'
  return '自动演示'
})

function clearTimers() {
  if (clickTimer) {
    clearTimeout(clickTimer)
    clickTimer = null
  }
  if (pressTimer) {
    clearTimeout(pressTimer)
    pressTimer = null
  }
  if (advanceTimer) {
    clearTimeout(advanceTimer)
    advanceTimer = null
  }
  if (progressRaf !== null && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(progressRaf)
    progressRaf = null
  }
}

function measureTarget() {
  const stage = stageEl.value
  const step = currentStep.value
  if (!stage || !step) return
  const target = stage.querySelector<HTMLElement>(`[data-demo-target="${step.targetId}"]`)
  if (!target) {
    cursorPos.value = { x: 72, y: 46, visible: !prefersReducedMotion.value }
    return
  }
  const stageRect = stage.getBoundingClientRect()
  const targetRect = target.getBoundingClientRect()
  if (!stageRect.width || !stageRect.height) return
  const cx = ((targetRect.left - stageRect.left + targetRect.width * 0.56) / stageRect.width) * 100
  const cy = ((targetRect.top - stageRect.top + targetRect.height * 0.58) / stageRect.height) * 100
  cursorPos.value = {
    x: Math.max(6, Math.min(94, cx)),
    y: Math.max(8, Math.min(92, cy)),
    visible: !prefersReducedMotion.value
  }
}

function startProgress(durationMs: number) {
  if (typeof requestAnimationFrame !== 'function') return
  stepStartTime = performance.now()
  const tick = (now: number) => {
    if (!isPlaying.value) return
    const elapsed = now - stepStartTime
    progressPercent.value = Math.min(100, (elapsed / durationMs) * 100)
    if (elapsed < durationMs) {
      progressRaf = requestAnimationFrame(tick)
    }
  }
  progressRaf = requestAnimationFrame(tick)
}

function runStepSequence(immediatePostState = false) {
  clearTimers()
  const step = currentStep.value
  if (!step) return

  nextTick(() => {
    measureTarget()
  })

  if (prefersReducedMotion.value || immediatePostState) {
    isClicked.value = true
    isPressing.value = false
    progressPercent.value = 100
    return
  }

  isClicked.value = false
  isPressing.value = false
  progressPercent.value = 0

  const duration = step.durationMs ?? 3800
  const clickDelay = 760

  if (isPlaying.value) {
    startProgress(duration)
  }

  clickTimer = setTimeout(() => {
    measureTarget()
    isPressing.value = true
    rippleKey.value += 1
    isClicked.value = true
    pressTimer = setTimeout(() => {
      isPressing.value = false
    }, 240)
  }, clickDelay)

  if (isPlaying.value) {
    advanceTimer = setTimeout(() => {
      if (!isPlaying.value) return
      currentIndex.value = (currentIndex.value + 1) % totalSteps.value
    }, duration)
  }
}

function selectStep(index: number) {
  if (index < 0 || index >= totalSteps.value) return
  if (currentIndex.value === index) {
    runStepSequence(prefersReducedMotion.value)
    return
  }
  currentIndex.value = index
}

function togglePlay() {
  if (prefersReducedMotion.value) {
    // Allow users who explicitly click play even under reduced motion to step forward
    currentIndex.value = (currentIndex.value + 1) % totalSteps.value
    runStepSequence(true)
    return
  }
  isPausedByUser.value = !isPausedByUser.value
  if (!isPausedByUser.value) {
    runStepSequence(false)
  } else {
    clearTimers()
    isClicked.value = true
  }
}

function replay() {
  isPausedByUser.value = false
  if (currentIndex.value === 0) {
    runStepSequence(prefersReducedMotion.value)
  } else {
    currentIndex.value = 0
  }
}

function stepBy(delta: number) {
  const next = (currentIndex.value + delta + totalSteps.value) % totalSteps.value
  selectStep(next)
}

function onReducedMotionChange(e: MediaQueryListEvent) {
  prefersReducedMotion.value = e.matches
  if (e.matches) {
    clearTimers()
    isClicked.value = true
    cursorPos.value.visible = false
  } else if (isInViewport.value && !isPausedByUser.value) {
    runStepSequence(false)
  }
}

watch(currentIndex, () => {
  if (!isHydrated.value) return
  runStepSequence(prefersReducedMotion.value || isPausedByUser.value)
})

watch(isPlaying, (playing) => {
  if (!isHydrated.value) return
  if (playing) {
    runStepSequence(false)
  } else {
    clearTimers()
    isClicked.value = true
  }
})

onMounted(() => {
  isHydrated.value = true
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    prefersReducedMotion.value = mediaQuery.matches
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', onReducedMotionChange)
    }
  }

  if (typeof IntersectionObserver !== 'undefined' && rootEl.value) {
    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        isInViewport.value = Boolean(entry?.isIntersecting)
      },
      { threshold: 0.2 }
    )
    observer.observe(rootEl.value)
  } else {
    isInViewport.value = true
  }

  if (typeof ResizeObserver !== 'undefined' && stageEl.value) {
    resizeObserver = new ResizeObserver(() => {
      measureTarget()
    })
    resizeObserver.observe(stageEl.value)
  }

  if (prefersReducedMotion.value) {
    isClicked.value = true
  } else {
    nextTick(() => measureTarget())
  }
})

onBeforeUnmount(() => {
  clearTimers()
  observer?.disconnect()
  resizeObserver?.disconnect()
  if (mediaQuery && typeof mediaQuery.removeEventListener === 'function') {
    mediaQuery.removeEventListener('change', onReducedMotionChange)
  }
})
</script>

<template>
  <section
    v-if="scenario && currentStep"
    ref="rootEl"
    class="osm-demo"
    :aria-label="scenario.title"
  >
    <header class="osm-demo-head">
      <div class="osm-demo-head-copy">
        <div class="osm-demo-kicker">
          <span class="osm-demo-badge">{{ scenario.badge }}</span>
          <span class="osm-demo-status" :class="{ active: isPlaying }">
            <i class="osm-demo-status-dot" aria-hidden="true" />{{ statusLabel }}
          </span>
        </div>
        <div class="osm-demo-title">{{ scenario.title }}</div>
      </div>
      <div class="osm-demo-actions">
        <button
          type="button"
          class="osm-demo-ctrl"
          :aria-label="prefersReducedMotion ? '下一步' : isPausedByUser ? '继续播放' : '暂停演示'"
          @click="togglePlay"
        >
          {{ prefersReducedMotion ? '下一步 →' : isPausedByUser ? '▶ 继续' : '❚❚ 暂停' }}
        </button>
        <button type="button" class="osm-demo-ctrl" aria-label="从头重播" @click="replay">
          ↺ 重播
        </button>
      </div>
    </header>

    <div class="osm-demo-window">
      <div class="osm-win-chrome">
        <div class="osm-win-dots" aria-hidden="true">
          <span /><span /><span />
        </div>
        <div class="osm-win-route">
          <strong class="osm-win-app">{{ scenario.windowTitle }}</strong>
          <span class="osm-win-sep">/</span>
          <span class="osm-win-path">{{ currentStep.route }}</span>
        </div>
        <div class="osm-win-step-tag">
          {{ currentIndex + 1 }} / {{ totalSteps }}
        </div>
      </div>

      <div class="osm-win-body">
        <aside class="osm-win-sidebar" aria-hidden="true">
          <div class="osm-win-brand">
            <span class="osm-win-logo">O</span>
            <span>OSM</span>
          </div>
          <ul>
            <li
              v-for="nav in scenario.navItems"
              :key="nav"
              :class="{ active: nav === currentStep.activeNav }"
            >
              <span class="osm-nav-dot" />
              <span>{{ nav }}</span>
            </li>
          </ul>
        </aside>

        <div ref="stageEl" class="osm-stage">
          <div class="osm-stage-inner" :key="`${scenario.id}-${currentIndex}`">
            <template v-for="(block, bIdx) in currentStep.blocks" :key="bIdx">
              <!-- Tabs -->
              <div v-if="block.type === 'tabs'" class="osm-block osm-tabs">
                <span
                  v-for="(tab, tIdx) in block.items"
                  :key="tIdx"
                  class="osm-tab"
                  :data-demo-target="tab.id"
                  :class="{
                    'is-active': isClicked && tab.activeAfter !== undefined ? tab.activeAfter : tab.active,
                    'is-target': tab.id && tab.id === currentStep.targetId
                  }"
                >
                  <span>{{ tab.label }}</span>
                  <em v-if="tab.badge" class="osm-mini-badge">{{ tab.badge }}</em>
                </span>
              </div>

              <!-- Toolbar -->
              <div v-else-if="block.type === 'toolbar'" class="osm-block osm-toolbar">
                <div class="osm-toolbar-copy">
                  <div class="osm-toolbar-title">{{ block.title }}</div>
                  <div v-if="block.subtitle" class="osm-toolbar-sub">{{ block.subtitle }}</div>
                </div>
                <div class="osm-toolbar-btns">
                  <span
                    v-for="(btn, btnIdx) in block.buttons"
                    :key="btnIdx"
                    class="osm-btn"
                    :data-demo-target="btn.id"
                    :class="[
                      `variant-${btn.variant || 'secondary'}`,
                      {
                        'is-target': btn.id && btn.id === currentStep.targetId,
                        'is-triggered': isClicked && btn.id === currentStep.targetId
                      }
                    ]"
                  >
                    {{ isClicked && btn.labelAfter ? btn.labelAfter : btn.label }}
                  </span>
                </div>
              </div>

              <!-- Cards -->
              <div
                v-else-if="block.type === 'cards'"
                class="osm-block osm-cards"
                :class="`cols-${block.columns || 3}`"
              >
                <div
                  v-for="(card, cIdx) in block.items"
                  :key="cIdx"
                  class="osm-card"
                  :data-demo-target="card.id"
                  :class="[
                    card.tone ? `tone-${card.tone}` : '',
                    {
                      'is-selected': isClicked && card.selectedAfter !== undefined ? card.selectedAfter : card.selected,
                      'is-target': card.id && card.id === currentStep.targetId
                    }
                  ]"
                >
                  <div class="osm-card-top">
                    <span class="osm-card-title">{{ card.title }}</span>
                    <span v-if="card.badge" class="osm-pill" :class="card.tone ? `tone-${card.tone}` : ''">
                      {{ card.badge }}
                    </span>
                  </div>
                  <p class="osm-card-desc">{{ card.desc }}</p>
                  <div v-if="card.meta" class="osm-card-meta">{{ card.meta }}</div>
                </div>
              </div>

              <!-- Fields -->
              <div v-else-if="block.type === 'fields'" class="osm-block osm-fields">
                <div
                  v-for="(field, fIdx) in block.items"
                  :key="fIdx"
                  class="osm-field-row"
                  :data-demo-target="field.id"
                  :class="{
                    'is-target': field.id && field.id === currentStep.targetId,
                    'is-changed': isClicked && field.valueAfter !== undefined
                  }"
                >
                  <div class="osm-field-label">
                    <strong>{{ field.label }}</strong>
                    <span v-if="field.hint">{{ field.hint }}</span>
                  </div>
                  <div class="osm-field-ctrl">
                    <span
                      v-if="field.control === 'switch'"
                      class="osm-switch"
                      :class="{ on: Boolean(isClicked && field.valueAfter !== undefined ? field.valueAfter : field.value) }"
                    >
                      <i class="osm-switch-knob" />
                    </span>
                    <span
                      v-else-if="field.control === 'select'"
                      class="osm-select"
                      :class="isClicked && field.tone ? `tone-${field.tone}` : ''"
                    >
                      <span>{{ isClicked && field.valueAfter !== undefined ? field.valueAfter : field.value }}</span>
                      <i aria-hidden="true">▾</i>
                    </span>
                    <span
                      v-else-if="field.control === 'input'"
                      class="osm-input"
                      :class="isClicked && field.tone ? `tone-${field.tone}` : ''"
                    >
                      <span>{{ isClicked && field.valueAfter !== undefined ? field.valueAfter : field.value }}</span>
                      <em v-if="isClicked && field.lockedAfter" class="osm-lock-tag">🔒 已锁定</em>
                    </span>
                    <span
                      v-else
                      class="osm-pill"
                      :class="field.tone ? `tone-${field.tone}` : ''"
                    >
                      {{ isClicked && field.valueAfter !== undefined ? field.valueAfter : field.value }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- List -->
              <div v-else-if="block.type === 'list'" class="osm-block osm-list">
                <div v-if="block.title" class="osm-list-title">{{ block.title }}</div>
                <div class="osm-list-items">
                  <div
                    v-for="(item, lIdx) in block.items"
                    :key="lIdx"
                    class="osm-list-row"
                    :data-demo-target="item.id"
                    :class="{
                      'is-target': item.id && item.id === currentStep.targetId,
                      'is-dim': isClicked && item.dimAfter,
                      'is-highlight': isClicked && item.highlightAfter
                    }"
                  >
                    <span v-if="item.draggable" class="osm-drag-handle" aria-hidden="true">⋮⋮</span>
                    <span v-if="item.rank" class="osm-rank" :class="item.rankTone ? `tone-${item.rankTone}` : ''">
                      {{ item.rank }}
                    </span>
                    <div class="osm-list-main">
                      <div class="osm-list-row-title">{{ item.title }}</div>
                      <div v-if="item.subtitle" class="osm-list-row-sub">{{ item.subtitle }}</div>
                      <div v-if="item.tags?.length" class="osm-tags">
                        <span v-for="tag in item.tags" :key="tag" class="osm-tag">{{ tag }}</span>
                      </div>
                    </div>
                    <span
                      v-if="item.status || item.statusAfter"
                      class="osm-pill osm-row-status"
                      :class="`tone-${(isClicked && item.statusToneAfter) || item.statusTone || 'default'}`"
                    >
                      {{ isClicked && item.statusAfter ? item.statusAfter : item.status }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Tester -->
              <div v-else-if="block.type === 'tester'" class="osm-block osm-tester">
                <div class="osm-tester-label">{{ block.inputLabel }}</div>
                <div class="osm-tester-bar">
                  <code class="osm-tester-input">{{ block.inputValue }}</code>
                  <span
                    class="osm-btn variant-primary"
                    :data-demo-target="block.buttonId"
                    :class="{
                      'is-target': block.buttonId && block.buttonId === currentStep.targetId,
                      'is-triggered': isClicked && block.buttonId === currentStep.targetId
                    }"
                  >
                    {{ isClicked && block.buttonLabelAfter ? block.buttonLabelAfter : block.buttonLabel }}
                  </span>
                </div>
                <div class="osm-tester-results">
                  <div
                    v-for="(res, rIdx) in block.results"
                    :key="rIdx"
                    class="osm-tester-card"
                    :class="[
                      `tone-${res.tone}`,
                      { 'is-visible': !res.showOnlyAfter || isClicked }
                    ]"
                  >
                    <div class="osm-tester-card-top">
                      <strong>{{ res.title }}</strong>
                      <span class="osm-pill" :class="`tone-${res.tone}`">{{ res.verdict }}</span>
                    </div>
                    <p>{{ res.detail }}</p>
                  </div>
                </div>
              </div>

              <!-- Tree -->
              <div v-else-if="block.type === 'tree'" class="osm-block osm-tree">
                <div class="osm-tree-root">📁 {{ block.root }}</div>
                <div class="osm-tree-nodes">
                  <div
                    v-for="(node, nIdx) in block.nodes"
                    :key="nIdx"
                    class="osm-tree-row"
                    :class="{ synced: isClicked ? node.syncedAfter : node.syncedBefore }"
                  >
                    <span class="osm-tree-branch" aria-hidden="true">├─</span>
                    <span class="osm-tree-path">{{ node.path }}</span>
                    <span class="osm-pill" :class="(isClicked ? node.syncedAfter : node.syncedBefore) ? 'tone-success' : 'tone-muted'">
                      {{ (isClicked ? node.syncedAfter : node.syncedBefore) ? '✓ 已补建对齐' : '待补建' }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Banner -->
              <div
                v-else-if="block.type === 'banner'"
                class="osm-block osm-banner"
                :class="[
                  `tone-${block.tone}`,
                  { 'is-hidden': block.showOnlyAfter && !isClicked }
                ]"
              >
                {{ isClicked && block.textAfter ? block.textAfter : block.text }}
              </div>
            </template>

            <!-- Floating Toast inside stage -->
            <div
              v-if="currentStep.toast"
              class="osm-stage-toast"
              :class="{ visible: isClicked }"
              role="status"
              aria-live="polite"
            >
              {{ currentStep.toast }}
            </div>
          </div>

          <!-- Simulated Cursor + Click Ripple -->
          <div
            v-if="cursorPos.visible"
            class="osm-cursor-layer"
            aria-hidden="true"
            :style="{
              left: `${cursorPos.x}%`,
              top: `${cursorPos.y}%`
            }"
          >
            <span
              v-if="isClicked"
              :key="rippleKey"
              class="osm-click-ripple"
            />
            <svg
              class="osm-pointer"
              :class="{ pressing: isPressing }"
              viewBox="0 0 24 24"
              width="22"
              height="22"
            >
              <path
                d="M5.5 3.2L19.2 12.1L12.7 13.7L9.5 19.6L5.5 3.2Z"
                fill="currentColor"
                stroke="var(--vp-c-bg)"
                stroke-width="1.6"
                stroke-linejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

      <!-- Progress Bar -->
      <div class="osm-progress-track" aria-hidden="true">
        <div
          class="osm-progress-fill"
          :style="{ width: `${isPlaying ? progressPercent : ((currentIndex + 1) / totalSteps) * 100}%` }"
        />
      </div>
    </div>

    <!-- Step Description + Pills -->
    <footer class="osm-demo-foot">
      <div class="osm-step-caption">
        <div class="osm-step-headline">
          <span class="osm-step-counter">步骤 {{ currentIndex + 1 }} / {{ totalSteps }}</span>
          <strong class="osm-step-name">{{ currentStep.title }}</strong>
        </div>
        <p class="osm-step-desc">{{ currentStep.caption }}</p>
      </div>

      <div class="osm-step-nav">
        <div class="osm-step-pills" role="tablist" aria-label="演示步骤切换">
          <button
            v-for="(step, idx) in steps"
            :key="step.shortLabel"
            type="button"
            role="tab"
            :aria-selected="idx === currentIndex"
            class="osm-step-pill"
            :class="{ active: idx === currentIndex, done: idx < currentIndex }"
            @click="selectStep(idx)"
          >
            <span class="osm-pill-num">{{ idx + 1 }}</span>
            <span>{{ step.shortLabel }}</span>
          </button>
        </div>
        <div class="osm-step-arrows">
          <button type="button" class="osm-arrow-btn" aria-label="上一步" @click="stepBy(-1)">‹</button>
          <button type="button" class="osm-arrow-btn" aria-label="下一步" @click="stepBy(1)">›</button>
        </div>
      </div>
    </footer>
  </section>
</template>

<style scoped>
.osm-demo {
  --osm-surface: var(--wiki-panel, var(--vp-c-bg-soft));
  --osm-surface-2: var(--vp-c-bg-alt);
  --osm-border: var(--wiki-border, var(--vp-c-divider));
  --osm-accent: var(--vp-c-brand-1);
  --osm-accent-soft: var(--vp-c-brand-soft);
  --osm-success: #18794e;
  --osm-success-bg: rgba(24, 121, 78, 0.1);
  --osm-success-border: rgba(24, 121, 78, 0.28);
  --osm-warn: #ad5700;
  --osm-warn-bg: rgba(173, 87, 0, 0.1);
  --osm-warn-border: rgba(173, 87, 0, 0.28);
  --osm-danger: #c62828;
  --osm-danger-bg: rgba(198, 40, 40, 0.1);
  --osm-danger-border: rgba(198, 40, 40, 0.28);

  margin: 22px 0 28px;
  border: 1px solid var(--osm-border);
  border-radius: 16px;
  background: var(--osm-surface);
  overflow: hidden;
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.06);
  color: var(--vp-c-text-1);
}

:global(.dark) .osm-demo {
  --osm-success: #6ee7b7;
  --osm-success-bg: rgba(52, 211, 153, 0.13);
  --osm-success-border: rgba(110, 231, 183, 0.3);
  --osm-warn: #fcd34d;
  --osm-warn-bg: rgba(251, 191, 36, 0.13);
  --osm-warn-border: rgba(252, 211, 77, 0.3);
  --osm-danger: #fca5a5;
  --osm-danger-bg: rgba(248, 113, 113, 0.14);
  --osm-danger-border: rgba(252, 165, 165, 0.3);
  box-shadow: 0 18px 46px rgba(0, 0, 0, 0.28);
}

.osm-demo-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--osm-border);
  background: linear-gradient(135deg, var(--osm-accent-soft), transparent 65%);
}

.osm-demo-head-copy {
  min-width: 0;
}

.osm-demo-kicker {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.osm-demo-badge {
  display: inline-flex;
  align-items: center;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  color: var(--osm-accent);
  background: var(--osm-accent-soft);
  border: 1px solid rgba(112, 113, 194, 0.28);
}

.osm-demo-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  color: var(--vp-c-text-2);
}

.osm-demo-status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--vp-c-text-3);
}

.osm-demo-status.active .osm-demo-status-dot {
  background: var(--osm-success);
  box-shadow: 0 0 0 3px var(--osm-success-bg);
}

.osm-demo-title {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--vp-c-text-1);
}

.osm-demo-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.osm-demo-ctrl {
  padding: 5px 11px;
  border-radius: 8px;
  border: 1px solid var(--osm-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 12px;
  font-weight: 500;
  line-height: 1.4;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, color 0.2s;
}

.osm-demo-ctrl:hover {
  border-color: var(--osm-accent);
  color: var(--osm-accent);
}

.osm-demo-window {
  background: var(--vp-c-bg);
}

.osm-win-chrome {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 14px;
  border-bottom: 1px solid var(--osm-border);
  background: var(--osm-surface-2);
  font-size: 12px;
}

.osm-win-dots {
  display: flex;
  gap: 5px;
  flex-shrink: 0;
}

.osm-win-dots span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--osm-border);
}

.osm-win-dots span:nth-child(1) { background: #ef6c6c; opacity: 0.72; }
.osm-win-dots span:nth-child(2) { background: #f2be5c; opacity: 0.72; }
.osm-win-dots span:nth-child(3) { background: #5cc485; opacity: 0.72; }

.osm-win-route {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  flex: 1;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.osm-win-app {
  font-weight: 600;
  color: var(--vp-c-text-1);
  flex-shrink: 0;
}

.osm-win-sep {
  color: var(--vp-c-text-3);
}

.osm-win-path {
  color: var(--vp-c-text-2);
  overflow: hidden;
  text-overflow: ellipsis;
}

.osm-win-step-tag {
  flex-shrink: 0;
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  color: var(--vp-c-text-2);
  padding: 1px 7px;
  border-radius: 6px;
  background: var(--vp-c-bg);
  border: 1px solid var(--osm-border);
}

.osm-win-body {
  display: grid;
  grid-template-columns: 128px minmax(0, 1fr);
  min-height: 286px;
}

.osm-win-sidebar {
  border-right: 1px solid var(--osm-border);
  background: var(--osm-surface-2);
  padding: 12px 10px;
}

.osm-win-brand {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.5px;
  color: var(--vp-c-text-1);
  padding: 2px 6px 10px;
  margin-bottom: 6px;
  border-bottom: 1px solid var(--osm-border);
}

.osm-win-logo {
  display: inline-grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 6px;
  background: var(--osm-accent);
  color: var(--vp-c-bg);
  font-size: 11px;
  font-weight: 800;
}

.osm-win-sidebar ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.osm-win-sidebar li {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 6px 8px;
  border-radius: 7px;
  font-size: 12px;
  color: var(--vp-c-text-2);
  margin: 0;
  transition: background 0.2s, color 0.2s;
}

.osm-win-sidebar li.active {
  background: var(--osm-accent-soft);
  color: var(--osm-accent);
  font-weight: 600;
}

.osm-nav-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.65;
  flex-shrink: 0;
}

.osm-stage {
  position: relative;
  padding: 16px 18px 44px;
  overflow: hidden;
  min-width: 0;
}

.osm-stage-inner {
  display: flex;
  flex-direction: column;
  gap: 11px;
  animation: osm-fade-in 0.28s ease;
}

@keyframes osm-fade-in {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

.osm-block {
  min-width: 0;
}

/* Highlight ring on target control */
.is-target {
  position: relative;
  box-shadow: 0 0 0 2px var(--osm-accent), 0 0 0 5px var(--osm-accent-soft) !important;
  border-color: var(--osm-accent) !important;
}

/* Tabs */
.osm-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--osm-border);
}

.osm-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 500;
  color: var(--vp-c-text-2);
  background: var(--osm-surface-2);
  border: 1px solid transparent;
  transition: all 0.25s ease;
}

.osm-tab.is-active {
  color: var(--osm-accent);
  background: var(--osm-accent-soft);
  border-color: rgba(112, 113, 194, 0.35);
  font-weight: 600;
}

.osm-mini-badge {
  font-style: normal;
  font-size: 10px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  border: 1px solid var(--osm-border);
}

/* Toolbar */
.osm-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--osm-border);
  background: var(--osm-surface);
}

.osm-toolbar-copy {
  min-width: 0;
}

.osm-toolbar-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  line-height: 1.35;
}

.osm-toolbar-sub {
  font-size: 11px;
  color: var(--vp-c-text-2);
  margin-top: 2px;
  line-height: 1.4;
}

.osm-toolbar-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  flex-shrink: 0;
}

.osm-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;
  border: 1px solid var(--osm-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  transition: all 0.25s ease;
}

.osm-btn.variant-primary {
  background: var(--osm-accent);
  border-color: var(--osm-accent);
  color: #ffffff;
}

:global(.dark) .osm-btn.variant-primary {
  color: #151728;
}

.osm-btn.variant-success {
  background: var(--osm-success-bg);
  border-color: var(--osm-success-border);
  color: var(--osm-success);
}

.osm-btn.variant-danger {
  background: var(--osm-danger-bg);
  border-color: var(--osm-danger-border);
  color: var(--osm-danger);
}

.osm-btn.is-triggered {
  transform: scale(0.98);
}

/* Cards */
.osm-cards {
  display: grid;
  gap: 9px;
}

.osm-cards.cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.osm-cards.cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }

.osm-card {
  padding: 10px 11px;
  border-radius: 10px;
  border: 1px solid var(--osm-border);
  background: var(--osm-surface);
  transition: all 0.25s ease;
}

.osm-card.is-selected {
  border-color: var(--osm-accent);
  background: linear-gradient(145deg, var(--osm-accent-soft), var(--osm-surface) 75%);
}

.osm-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-bottom: 5px;
}

.osm-card-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  line-height: 1.35;
}

.osm-card-desc {
  margin: 0 !important;
  font-size: 11px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

.osm-card-meta {
  margin-top: 6px;
  font-size: 10px;
  color: var(--vp-c-text-3);
}

/* Pills */
.osm-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 600;
  line-height: 1.35;
  white-space: nowrap;
  border: 1px solid var(--osm-border);
  background: var(--osm-surface-2);
  color: var(--vp-c-text-2);
  transition: all 0.25s ease;
}

.osm-pill.tone-accent {
  color: var(--osm-accent);
  background: var(--osm-accent-soft);
  border-color: rgba(112, 113, 194, 0.32);
}

.osm-pill.tone-success {
  color: var(--osm-success);
  background: var(--osm-success-bg);
  border-color: var(--osm-success-border);
}

.osm-pill.tone-warn {
  color: var(--osm-warn);
  background: var(--osm-warn-bg);
  border-color: var(--osm-warn-border);
}

.osm-pill.tone-danger {
  color: var(--osm-danger);
  background: var(--osm-danger-bg);
  border-color: var(--osm-danger-border);
}

/* Fields */
.osm-fields {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.osm-field-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 11px;
  border-radius: 9px;
  border: 1px solid var(--osm-border);
  background: var(--osm-surface);
  transition: all 0.25s ease;
}

.osm-field-row.is-changed {
  border-color: rgba(112, 113, 194, 0.45);
}

.osm-field-label {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.osm-field-label strong {
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  line-height: 1.35;
}

.osm-field-label span {
  font-size: 11px;
  color: var(--vp-c-text-2);
  line-height: 1.35;
}

.osm-field-ctrl {
  flex-shrink: 0;
}

.osm-switch {
  display: inline-flex;
  align-items: center;
  width: 34px;
  height: 19px;
  padding: 2px;
  border-radius: 999px;
  background: var(--osm-border);
  transition: background 0.25s ease;
}

.osm-switch.on {
  background: var(--osm-accent);
}

.osm-switch-knob {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: #ffffff;
  transition: transform 0.25s ease;
}

.osm-switch.on .osm-switch-knob {
  transform: translateX(15px);
}

.osm-select,
.osm-input {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 9px;
  border-radius: 7px;
  border: 1px solid var(--osm-border);
  background: var(--vp-c-bg);
  font-size: 12px;
  font-weight: 500;
  color: var(--vp-c-text-1);
  transition: all 0.25s ease;
}

.osm-select.tone-accent,
.osm-input.tone-accent {
  border-color: var(--osm-accent);
  background: var(--osm-accent-soft);
  color: var(--osm-accent);
  font-weight: 600;
}

.osm-select i {
  font-style: normal;
  font-size: 10px;
  opacity: 0.7;
}

.osm-lock-tag {
  font-style: normal;
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 999px;
  color: var(--osm-success);
  background: var(--osm-success-bg);
}

/* List */
.osm-list-title {
  font-size: 11px;
  font-weight: 600;
  color: var(--vp-c-text-2);
  margin-bottom: 6px;
}

.osm-list-items {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.osm-list-row {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 10px;
  border-radius: 9px;
  border: 1px solid var(--osm-border);
  background: var(--osm-surface);
  transition: all 0.28s ease;
}

.osm-list-row.is-dim {
  opacity: 0.56;
  border-style: dashed;
}

.osm-list-row.is-highlight {
  border-color: var(--osm-success-border);
  background: linear-gradient(135deg, var(--osm-success-bg), var(--osm-surface) 68%);
}

.osm-drag-handle {
  font-size: 12px;
  color: var(--vp-c-text-3);
  letter-spacing: -1px;
  flex-shrink: 0;
}

.osm-rank {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 7px;
  border-radius: 6px;
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 700;
  flex-shrink: 0;
  background: var(--osm-surface-2);
  color: var(--vp-c-text-2);
  border: 1px solid var(--osm-border);
}

.osm-rank.tone-accent { color: var(--osm-accent); background: var(--osm-accent-soft); border-color: rgba(112, 113, 194, 0.35); }
.osm-rank.tone-success { color: var(--osm-success); background: var(--osm-success-bg); border-color: var(--osm-success-border); }
.osm-rank.tone-warn { color: var(--osm-warn); background: var(--osm-warn-bg); border-color: var(--osm-warn-border); }
.osm-rank.tone-danger { color: var(--osm-danger); background: var(--osm-danger-bg); border-color: var(--osm-danger-border); }

.osm-list-main {
  min-width: 0;
  flex: 1;
}

.osm-list-row-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  line-height: 1.35;
}

.osm-list-row-sub {
  font-size: 11px;
  color: var(--vp-c-text-2);
  line-height: 1.4;
  margin-top: 2px;
}

.osm-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 5px;
}

.osm-tag {
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 5px;
  background: var(--vp-c-bg);
  border: 1px solid var(--osm-border);
  color: var(--vp-c-text-2);
}

.osm-row-status {
  flex-shrink: 0;
}

/* Tester */
.osm-tester-label {
  font-size: 11px;
  color: var(--vp-c-text-2);
  margin-bottom: 5px;
}

.osm-tester-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 9px;
}

.osm-tester-input {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid var(--osm-border);
  background: var(--osm-surface-2);
  color: var(--vp-c-text-1);
  font-size: 11px;
}

.osm-tester-results {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.osm-tester-card {
  padding: 8px 10px;
  border-radius: 9px;
  border: 1px solid var(--osm-border);
  background: var(--osm-surface);
  opacity: 0.28;
  transform: translateY(4px);
  transition: all 0.3s ease;
}

.osm-tester-card.is-visible {
  opacity: 1;
  transform: translateY(0);
}

.osm-tester-card.is-visible.tone-success {
  border-color: var(--osm-success-border);
  background: var(--osm-success-bg);
}

.osm-tester-card.is-visible.tone-danger {
  border-color: var(--osm-danger-border);
  background: var(--osm-danger-bg);
}

.osm-tester-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  margin-bottom: 3px;
}

.osm-tester-card p {
  margin: 0 !important;
  font-size: 11px;
  line-height: 1.45;
  color: var(--vp-c-text-2);
}

/* Tree */
.osm-tree {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--osm-border);
  background: var(--osm-surface);
}

.osm-tree-root {
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  margin-bottom: 6px;
}

.osm-tree-nodes {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.osm-tree-row {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  color: var(--vp-c-text-2);
  padding: 4px 6px;
  border-radius: 7px;
  transition: background 0.25s ease;
}

.osm-tree-row.synced {
  background: var(--osm-success-bg);
  color: var(--vp-c-text-1);
}

.osm-tree-branch {
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
}

.osm-tree-path {
  flex: 1;
  min-width: 0;
}

/* Banner */
.osm-banner {
  padding: 8px 11px;
  border-radius: 8px;
  font-size: 11px;
  line-height: 1.5;
  border: 1px solid var(--osm-border);
  background: var(--osm-surface-2);
  color: var(--vp-c-text-2);
  transition: all 0.25s ease;
}

.osm-banner.tone-accent {
  border-color: rgba(112, 113, 194, 0.3);
  background: var(--osm-accent-soft);
  color: var(--vp-c-text-1);
}

.osm-banner.tone-success {
  border-color: var(--osm-success-border);
  background: var(--osm-success-bg);
  color: var(--osm-success);
  font-weight: 500;
}

.osm-banner.tone-warn {
  border-color: var(--osm-warn-border);
  background: var(--osm-warn-bg);
  color: var(--osm-warn);
}

.osm-banner.is-hidden {
  opacity: 0;
}

/* Floating Toast */
.osm-stage-toast {
  position: absolute;
  left: 18px;
  right: 18px;
  bottom: 10px;
  padding: 6px 11px;
  border-radius: 8px;
  border: 1px solid var(--osm-success-border);
  background: var(--vp-c-bg);
  color: var(--osm-success);
  font-size: 11px;
  font-weight: 600;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.12);
  opacity: 0;
  transform: translateY(8px);
  pointer-events: none;
  transition: opacity 0.28s ease, transform 0.28s ease;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.osm-stage-toast.visible {
  opacity: 1;
  transform: translateY(0);
}

/* Simulated Cursor & Ripple */
.osm-cursor-layer {
  position: absolute;
  z-index: 5;
  pointer-events: none;
  transform: translate(-4px, -4px);
  transition: left 0.62s cubic-bezier(0.22, 1, 0.36, 1), top 0.62s cubic-bezier(0.22, 1, 0.36, 1);
}

.osm-pointer {
  display: block;
  color: var(--vp-c-text-1);
  filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.28));
  transition: transform 0.16s ease;
}

.osm-pointer.pressing {
  transform: scale(0.84) translate(1px, 2px);
}

.osm-click-ripple {
  position: absolute;
  left: 4px;
  top: 4px;
  width: 14px;
  height: 14px;
  margin-left: -7px;
  margin-top: -7px;
  border-radius: 50%;
  border: 2px solid var(--osm-accent);
  background: var(--osm-accent-soft);
  animation: osm-ripple 0.65s ease-out forwards;
}

@keyframes osm-ripple {
  0% { transform: scale(0.5); opacity: 0.95; }
  100% { transform: scale(3.1); opacity: 0; }
}

/* Progress Bar */
.osm-progress-track {
  height: 2px;
  background: var(--osm-border);
  overflow: hidden;
}

.osm-progress-fill {
  height: 100%;
  background: var(--osm-accent);
  transition: width 0.12s linear;
}

/* Footer */
.osm-demo-foot {
  padding: 13px 18px 15px;
  border-top: 1px solid var(--osm-border);
  background: var(--osm-surface);
}

.osm-step-headline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.osm-step-counter {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 700;
  color: var(--osm-accent);
  padding: 1px 7px;
  border-radius: 6px;
  background: var(--osm-accent-soft);
}

.osm-step-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.osm-step-desc {
  margin: 0 !important;
  font-size: 13px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.osm-step-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 12px;
}

.osm-step-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.osm-step-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--osm-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.osm-step-pill:hover {
  border-color: var(--osm-accent);
  color: var(--vp-c-text-1);
}

.osm-step-pill.active {
  border-color: var(--osm-accent);
  background: var(--osm-accent-soft);
  color: var(--osm-accent);
  font-weight: 600;
}

.osm-step-pill.done .osm-pill-num {
  background: var(--osm-success-bg);
  color: var(--osm-success);
}

.osm-pill-num {
  display: inline-grid;
  place-items: center;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  font-size: 10px;
  font-weight: 700;
  background: var(--osm-surface-2);
  color: var(--vp-c-text-2);
}

.osm-step-pill.active .osm-pill-num {
  background: var(--osm-accent);
  color: #ffffff;
}

:global(.dark) .osm-step-pill.active .osm-pill-num {
  color: #151728;
}

.osm-step-arrows {
  display: flex;
  gap: 5px;
  flex-shrink: 0;
}

.osm-arrow-btn {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: 1px solid var(--osm-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  display: inline-grid;
  place-items: center;
  transition: border-color 0.2s, color 0.2s;
}

.osm-arrow-btn:hover {
  border-color: var(--osm-accent);
  color: var(--osm-accent);
}

@media (max-width: 720px) {
  .osm-demo-head {
    flex-direction: column;
    align-items: flex-start;
    padding: 12px 14px;
  }

  .osm-win-body {
    grid-template-columns: 1fr;
    min-height: 250px;
  }

  .osm-win-sidebar {
    display: none;
  }

  .osm-stage {
    padding: 13px 13px 56px;
  }

  .osm-stage-toast {
    left: 13px;
    right: 13px;
    white-space: normal;
    line-height: 1.4;
  }

  .osm-cards.cols-3,
  .osm-cards.cols-2 {
    grid-template-columns: 1fr;
  }

  .osm-toolbar {
    flex-direction: column;
    align-items: flex-start;
  }

  .osm-field-row {
    flex-direction: column;
    align-items: flex-start;
  }

  .osm-list-row {
    flex-wrap: wrap;
  }

  .osm-tester-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .osm-step-nav {
    flex-direction: column;
    align-items: flex-start;
  }

  .osm-step-arrows {
    align-self: flex-end;
  }

  .osm-demo-foot {
    padding: 12px 14px 14px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .osm-stage-inner,
  .osm-cursor-layer,
  .osm-click-ripple,
  .osm-progress-fill,
  .osm-stage-toast {
    animation: none !important;
    transition: none !important;
  }
}
</style>
