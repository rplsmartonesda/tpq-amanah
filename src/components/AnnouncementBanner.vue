<template>
  <!-- Not teleported: stays in DashboardLayout's stacking context, above the navigation bars and below page sheets.
       Always renders ONE compact slim bar (carousel when >1) so multiple unread notices never cover the screen. -->
  <div class="banners-wrapper">
    <Transition name="banner-slide">
      <div
        v-if="current"
        ref="barEl"
        class="announcement-banner"
        :class="[`banner-${current.type || 'info'}`]"
        role="region"
        aria-label="Pengumuman aktif"
      >
        <div class="banner-inner">
          <button
            type="button"
            class="banner-main"
            :aria-label="`Baca pengumuman: ${current.title}`"
            @click="openDetail"
          >
            <span class="banner-icon" aria-hidden="true">
              <svg v-if="current.type === 'success'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              <svg v-else-if="current.type === 'warning'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
            </span>

            <span class="banner-copy">
              <strong class="banner-title">{{ cleanTitle(current.title) }}</strong>
              <span v-if="previewText" class="banner-preview">{{ previewText }}</span>
            </span>
          </button>

          <div class="banner-actions">
            <div v-if="total > 1" class="banner-pager" aria-label="Navigasi pengumuman">
              <button type="button" class="banner-nav-btn" aria-label="Pengumuman sebelumnya" @click="prev">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6" /></svg>
              </button>
              <span class="banner-count">{{ safeIndex + 1 }}/{{ total }}</span>
              <button type="button" class="banner-nav-btn" aria-label="Pengumuman berikutnya" @click="next">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6" /></svg>
              </button>
            </div>

            <button type="button" class="banner-cta" @click="openDetail">
              <span>Baca</span>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6" /></svg>
            </button>

            <button
              type="button"
              class="banner-close"
              aria-label="Tutup pengumuman"
              title="Tutup pengumuman"
              @click="dismiss(current.id)"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Scrollable Detail Sheet (keeps full long announcements clean & readable on both phone & desktop) -->
    <Transition name="sheet-fade">
      <div
        v-if="detailOpen && current"
        class="ann-sheet-backdrop"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="`ann-title-${current.id}`"
        @click.self="closeDetail"
      >
        <section class="ann-sheet" :class="[`is-${current.type || 'info'}`]">
          <span class="ann-grab" aria-hidden="true"></span>
          <header class="ann-sheet-head">
            <div class="ann-sheet-meta">
              <span class="ann-badge">{{ typeLabel(current.type) }}</span>
              <span v-if="total > 1" class="ann-step">Pengumuman {{ safeIndex + 1 }} dari {{ total }}</span>
            </div>
            <button type="button" class="ann-sheet-x" aria-label="Tutup jendela" @click="closeDetail">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
            </button>
          </header>

          <h2 :id="`ann-title-${current.id}`" class="ann-sheet-title">{{ cleanTitle(current.title) }}</h2>

          <div class="ann-sheet-body">
            <p v-for="(line, li) in formattedLines" :key="li" class="ann-para">
              <template v-for="(seg, si) in line" :key="si">
                <strong v-if="seg.bold">{{ seg.text }}</strong>
                <template v-else>{{ seg.text }}</template>
              </template>
            </p>
          </div>

          <footer class="ann-sheet-foot">
            <div v-if="total > 1" class="ann-sheet-pager">
              <button type="button" class="ann-btn is-ghost" @click="prev">← Sebelumnya</button>
              <button type="button" class="ann-btn is-ghost" @click="next">Berikutnya →</button>
            </div>
            <div class="ann-sheet-cta-row">
              <button
                v-if="current.linkUrl"
                type="button"
                class="ann-btn is-primary"
                @click="goLink(current)"
              >
                {{ current.linkLabel || 'Buka Halaman Terkait' }} →
              </button>
              <button
                type="button"
                class="ann-btn is-outline"
                @click="dismissFromDetail(current.id)"
              >
                Sudah Dibaca
              </button>
            </div>
          </footer>
        </section>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useAnnouncementStore } from '@/stores/announcements'
import { useRouter } from 'vue-router'

const store = useAnnouncementStore()
const router = useRouter()

const activeIndex = ref(0)
const detailOpen = ref(false)
const barEl = ref(null)
let observer = null

const total = computed(() => store.activeAnnouncements.length)
const safeIndex = computed(() => {
  if (!total.value) return 0
  return Math.min(Math.max(activeIndex.value, 0), total.value - 1)
})
const current = computed(() => store.activeAnnouncements[safeIndex.value] || null)

const cleanTitle = (s) => String(s || '').replace(/\s+/g, ' ').trim()

// Strip WhatsApp-style *bold* asterisks for crisp single-line preview
const stripWaMarkdown = (s) =>
  String(s || '')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()

const previewText = computed(() => stripWaMarkdown(current.value?.message || ''))

// Safely tokenize WhatsApp-style *bold* & split numbered items into readable paragraphs (zero v-html)
function parseSegments(line) {
  const out = []
  const re = /\*([^*\n]+)\*/g
  let last = 0
  let m
  while ((m = re.exec(line)) !== null) {
    if (m.index > last) out.push({ text: line.slice(last, m.index), bold: false })
    out.push({ text: m[1], bold: true })
    last = re.lastIndex
  }
  if (last < line.length) out.push({ text: line.slice(last), bold: false })
  return out.length ? out : [{ text: line, bold: false }]
}

const formattedLines = computed(() => {
  const raw = String(current.value?.message || '').trim()
  if (!raw) return []
  // Insert natural breaks before inline numbered steps like " 1. ", " 2. " or "• " when written in one block
  const normalized = raw
    .replace(/\r\n/g, '\n')
    .replace(/\s+(\*Langkahnya:\*|\*Penting:\*)/g, '\n$1')
    .replace(/\s+(\d+\.\s)/g, '\n$1')
    .replace(/\s+(•\s)/g, '\n$1')
  return normalized
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map(parseSegments)
})

const typeLabel = (t) =>
  ({
    warning: 'Pengumuman Penting',
    success: 'Informasi',
    info: 'Pengumuman TPQ',
  })[t] || 'Pengumuman TPQ'

const publish = (h) => document.documentElement.style.setProperty('--banner-h', `${Math.round(h)}px`)

function bindObserver() {
  observer?.disconnect()
  observer = null
  const el = barEl.value
  if (!el) {
    publish(0)
    return
  }
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(() => publish(el.getBoundingClientRect().height))
    observer.observe(el)
  }
  publish(el.getBoundingClientRect().height)
}

watch(
  () => current.value?.id || '',
  async () => {
    if (!current.value) detailOpen.value = false
    await nextTick()
    bindObserver()
  },
)

const onKeyDown = (e) => {
  if (e.key === 'Escape' && detailOpen.value) closeDetail()
}

onMounted(() => {
  bindObserver()
  document.addEventListener('keydown', onKeyDown)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  document.removeEventListener('keydown', onKeyDown)
  document.documentElement.style.removeProperty('--banner-h')
})

function prev() {
  if (total.value < 2) return
  activeIndex.value = (safeIndex.value - 1 + total.value) % total.value
}

function next() {
  if (total.value < 2) return
  activeIndex.value = (safeIndex.value + 1) % total.value
}

function openDetail() {
  if (!current.value) return
  detailOpen.value = true
}

function closeDetail() {
  detailOpen.value = false
}

function dismiss(id) {
  store.dismiss(id)
  if (activeIndex.value >= Math.max(0, total.value - 1)) {
    activeIndex.value = 0
  }
}

function dismissFromDetail(id) {
  const remaining = total.value - 1
  store.dismiss(id)
  if (remaining <= 0) {
    detailOpen.value = false
  } else if (activeIndex.value >= remaining) {
    activeIndex.value = 0
  }
}

function goLink(ann) {
  if (!ann?.linkUrl) return
  detailOpen.value = false
  router.push(ann.linkUrl)
}
</script>

<style scoped>
/* ── Wrapper: ONE slim bar at top (desktop) or directly under MobileChrome bar (phone/tablet) ── */
.banners-wrapper {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  /* above the header and menus (300), below every sheet/popup (8999+) so an open sheet is never covered */
  z-index: 8000;
  pointer-events: none;
}

@media (max-width: 1023px) {
  .banners-wrapper {
    top: calc(56px + env(safe-area-inset-top, 0px));
  }
}

.announcement-banner {
  pointer-events: all;
  width: 100%;
  border-bottom: 1px solid rgba(180, 83, 9, 0.22);
  box-shadow: 0 4px 14px -10px rgba(3, 41, 29, 0.25);
}

/* Harmonized TPQ Amanah palette (calm, high contrast, zero neon glare) */
.banner-warning {
  background: #fffbeb;
  color: #78350f;
  border-bottom-color: rgba(217, 119, 6, 0.3);
}

.banner-info {
  background: #eff6ff;
  color: #1e3a8a;
  border-bottom-color: rgba(37, 99, 235, 0.22);
}

.banner-success {
  background: #ecfdf5;
  color: #064e3b;
  border-bottom-color: rgba(5, 150, 105, 0.24);
}

.banner-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-height: 46px;
  padding: 7px 16px;
  max-width: 1480px;
  margin: 0 auto;
}

.banner-main {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  border: 0;
  padding: 0;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
  font: inherit;
}

.banner-icon {
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: 9px;
  display: grid;
  place-items: center;
}

.banner-warning .banner-icon {
  background: #fef3c7;
  color: #b45309;
}

.banner-info .banner-icon {
  background: #dbeafe;
  color: #1d4ed8;
}

.banner-success .banner-icon {
  background: #d1fae5;
  color: #047857;
}

.banner-copy {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: baseline;
  gap: 8px;
  overflow: hidden;
}

.banner-title {
  font-size: 0.84rem;
  font-weight: 800;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex-shrink: 1;
  max-width: 340px;
}

.banner-preview {
  font-size: 0.8rem;
  opacity: 0.82;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
  min-width: 0;
}

.banner-actions {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.banner-pager {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px 4px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.06);
}

.banner-nav-btn {
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  display: grid;
  place-items: center;
  cursor: pointer;
}

.banner-nav-btn:hover {
  background: rgba(15, 23, 42, 0.08);
}

.banner-count {
  font-size: 0.72rem;
  font-weight: 800;
  padding: 0 3px;
  font-variant-numeric: tabular-nums;
}

.banner-cta {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 30px;
  padding: 0 11px;
  border: 0;
  border-radius: 999px;
  font: inherit;
  font-size: 0.76rem;
  font-weight: 800;
  cursor: pointer;
  white-space: nowrap;
}

.banner-warning .banner-cta {
  background: #b45309;
  color: #ffffff;
}

.banner-info .banner-cta {
  background: #1d4ed8;
  color: #ffffff;
}

.banner-success .banner-cta {
  background: #065f46;
  color: #ffffff;
}

.banner-close {
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.06);
  color: inherit;
  display: grid;
  place-items: center;
  cursor: pointer;
}

.banner-close:hover {
  background: rgba(15, 23, 42, 0.13);
}

@media (max-width: 768px) {
  .banner-inner {
    padding: 7px 10px;
    gap: 6px;
  }

  .banner-copy {
    flex-direction: column;
    gap: 1px;
  }

  .banner-title {
    font-size: 0.8rem;
    max-width: 100%;
    width: 100%;
  }

  .banner-preview {
    font-size: 0.73rem;
    width: 100%;
  }

  .banner-pager .banner-nav-btn {
    display: none;
  }

  .banner-pager {
    padding: 2px 7px;
  }

  .banner-cta {
    height: 28px;
    padding: 0 9px;
    font-size: 0.73rem;
  }

  .banner-close {
    width: 28px;
    height: 28px;
  }
}

/* ── Detail Sheet (readable full announcement inside the same stacking context) ── */
.ann-sheet-backdrop {
  pointer-events: all;
  position: fixed;
  inset: 0;
  background: rgba(3, 24, 17, 0.56);
  backdrop-filter: blur(2px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.ann-sheet {
  width: min(560px, 100%);
  max-height: min(82dvh, 660px);
  background: #ffffff;
  color: #163026;
  border-radius: 22px;
  box-shadow: 0 24px 60px -18px rgba(3, 24, 17, 0.45);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-top: 4px solid #b45309;
}

.ann-sheet.is-info {
  border-top-color: #1d4ed8;
}

.ann-sheet.is-success {
  border-top-color: #059669;
}

.ann-grab {
  display: none;
}

.ann-sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 16px 18px 8px;
}

.ann-sheet-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.ann-badge {
  font-size: 0.72rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 3px 10px;
  border-radius: 999px;
  background: #fef3c7;
  color: #92400e;
}

.ann-sheet.is-info .ann-badge {
  background: #dbeafe;
  color: #1e40af;
}

.ann-sheet.is-success .ann-badge {
  background: #d1fae5;
  color: #065f46;
}

.ann-step {
  font-size: 0.76rem;
  font-weight: 700;
  color: #5b7267;
}

.ann-sheet-x {
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 10px;
  background: #f1f5f9;
  color: #334155;
  display: grid;
  place-items: center;
  cursor: pointer;
}

.ann-sheet-title {
  margin: 0;
  padding: 0 18px 12px;
  font-size: 1.08rem;
  font-weight: 800;
  line-height: 1.35;
  color: #053827;
}

.ann-sheet-body {
  flex: 1;
  overflow-y: auto;
  padding: 0 18px 16px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.ann-para {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.58;
  color: #294236;
}

.ann-para strong {
  color: #053827;
  font-weight: 800;
}

.ann-sheet-foot {
  padding: 12px 18px calc(14px + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid #eef2ef;
  background: #fafaf7;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ann-sheet-pager {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}

.ann-sheet-cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
}

.ann-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 40px;
  padding: 0 16px;
  border-radius: 12px;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  border: 1px solid transparent;
}

.ann-btn.is-primary {
  background: #064e3b;
  color: #ffffff;
}

.ann-btn.is-outline {
  background: #ffffff;
  color: #064e3b;
  border-color: rgba(6, 78, 59, 0.25);
}

.ann-btn.is-ghost {
  background: transparent;
  color: #3d5548;
  min-height: 34px;
  padding: 0 10px;
  font-size: 0.8rem;
}

@media (max-width: 640px) {
  .ann-sheet-backdrop {
    align-items: flex-end;
    padding: 0;
  }

  .ann-sheet {
    width: 100%;
    max-height: 86dvh;
    border-radius: 22px 22px 0 0;
  }

  .ann-grab {
    display: block;
    width: 40px;
    height: 4px;
    border-radius: 999px;
    background: #cbd5e1;
    margin: 10px auto 0;
  }

  .ann-sheet-cta-row {
    flex-direction: column;
  }

  .ann-sheet-cta-row .ann-btn {
    width: 100%;
  }
}

/* ── Transitions ── */
.banner-slide-enter-active,
.banner-slide-leave-active {
  transition: transform 0.25s ease, opacity 0.2s ease;
}

.banner-slide-enter-from,
.banner-slide-leave-to {
  transform: translateY(-100%);
  opacity: 0;
}

.sheet-fade-enter-active,
.sheet-fade-leave-active {
  transition: opacity 0.2s ease;
}

.sheet-fade-enter-from,
.sheet-fade-leave-to {
  opacity: 0;
}
</style>
