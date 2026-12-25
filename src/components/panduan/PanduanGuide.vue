<template>
  <!-- Panduan: one role's guide as a help centre (content/panduan.js). Mobile first. One view at a time:
       (none) the groups and the search | ?topik=<id> one topic | ?topik=baru what is new | ?topik=menu every menu -->
  <div class="pg" :class="`is-${tone}`">
    <!-- ------------------------------------------------ one topic -->
    <article v-if="topic" class="pg-view">
      <router-link :to="viewTo('')" class="pg-back"><LineIcon name="chevron-left" :size="18" :stroke="2.4" /> Panduan</router-link>
      <h1>{{ topic.title }}</h1>
      <p class="pg-lead">{{ topic.summary }}</p>
      <router-link v-if="openTo" :to="openTo" class="pg-cta">Buka fitur ini <LineIcon name="arrow-right" :size="18" :stroke="2.4" /></router-link>

      <section v-if="topic.flow?.length" class="pg-block">
        <h2>Alurnya</h2>
        <ol class="pg-flow">
          <li v-for="(f, i) in topic.flow" :key="i" :class="`is-${f.who.toLowerCase()}`">
            <span class="pg-flow-no" aria-hidden="true">{{ i + 1 }}</span>
            <span class="pg-flow-body"><strong v-if="flowShared">{{ f.who }}</strong>{{ f.text }}</span>
          </li>
        </ol>
      </section>

      <section v-if="topic.steps?.length" class="pg-block">
        <h2>Langkah-langkah</h2>
        <ol class="pg-steps">
          <li v-for="(s, i) in topic.steps" :key="i">{{ s }}</li>
        </ol>
      </section>

      <section v-if="topic.shots?.length" class="pg-block">
        <h2>Contoh layar</h2>
        <p class="pg-hint">{{ topic.shots.length > 1 ? 'Geser untuk melihat, ketuk untuk memperbesar.' : 'Ketuk untuk memperbesar.' }}</p>
        <div class="pg-shots">
          <figure v-for="sh in topic.shots" :key="sh.src" class="pg-shot" :class="{ 'is-wide': sh.wide }">
            <button type="button" class="pg-shot-btn" :aria-label="`Perbesar: ${sh.caption}`" @click="big = sh">
              <img :src="sh.src" :alt="sh.caption" loading="lazy" decoding="async" :width="sh.wide ? 1280 : 390" :height="sh.wide ? 800 : 780" />
            </button>
            <figcaption>{{ sh.caption }}</figcaption>
          </figure>
        </div>
      </section>

      <details v-if="topic.tips?.length" :key="topic.id" class="pg-tips">
        <summary>Tips <small>{{ topic.tips.length }}</small></summary>
        <ul>
          <li v-for="(s, i) in topic.tips" :key="i">{{ s }}</li>
        </ul>
      </details>

      <section v-if="related.length" class="pg-block">
        <h2>Topik lain di {{ topicGroup.title }}</h2>
        <ul class="pg-rows">
          <li v-for="t in related" :key="t.id">
            <router-link :to="viewTo(t.id)" class="pg-row"><span class="pg-row-text">{{ t.title }}</span><LineIcon name="chevron-right" :size="17" /></router-link>
          </li>
        </ul>
      </section>
    </article>

    <!-- ------------------------------------------------ what is new -->
    <section v-else-if="view === 'baru'" class="pg-view" aria-labelledby="pg-new">
      <router-link :to="viewTo('')" class="pg-back"><LineIcon name="chevron-left" :size="18" :stroke="2.4" /> Panduan</router-link>
      <h1 id="pg-new">Yang baru</h1>
      <p v-if="!releases.length" class="pg-lead">Belum ada pembaruan.</p>
      <div v-for="day in releaseDays" :key="day.date" class="pg-day">
        <h2>{{ longDate(day.date) }}</h2>
        <article v-for="rel in day.items" :key="rel.id" class="pg-release">
          <h3>{{ releaseTitle(rel, role) }} <span v-if="freshIds.has(rel.id)" class="pg-new">Baru</span></h3>
          <ul>
            <li v-for="(p, i) in rel.points[role] || []" :key="i">{{ p }}</li>
          </ul>
          <router-link :to="viewTo(rel.topics[role])" class="pg-link">Lihat caranya <LineIcon name="chevron-right" :size="16" :stroke="2.4" /></router-link>
        </article>
      </div>
    </section>

    <!-- ------------------------------------------------ every menu of this role -->
    <section v-else-if="view === 'menu'" class="pg-view" aria-labelledby="pg-menu">
      <router-link :to="viewTo('')" class="pg-back"><LineIcon name="chevron-left" :size="18" :stroke="2.4" /> Panduan</router-link>
      <h1 id="pg-menu">Daftar menu</h1>
      <div v-for="g in guide.menus" :key="g.title" class="pg-menu">
        <h2>{{ g.title }}</h2>
        <ul>
          <li v-for="m in g.items" :key="m.label">
            <div>
              <strong>{{ m.label }}</strong>
              <span>{{ m.desc }}</span>
            </div>
            <router-link v-if="m.to && isOwn && m.to !== route.path" :to="m.to" class="pg-open" :aria-label="`Buka ${m.label}`">Buka</router-link>
          </li>
        </ul>
      </div>
    </section>

    <!-- ------------------------------------------------ the front page -->
    <div v-else class="pg-view">
      <header class="pg-head">
        <h1>Panduan</h1>
        <p class="pg-lead">{{ guide.intro }}</p>
      </header>

      <div v-if="roles.length > 1" class="pg-roles" role="group" aria-label="Panduan untuk">
        <button v-for="r in roles" :key="r" type="button" :aria-pressed="r === role" @click="setRole(r)">{{ ROLE_LABEL[r] }}</button>
      </div>

      <label class="pg-search">
        <LineIcon name="search" :size="19" />
        <input v-model.trim="query" type="search" :placeholder="role === 'wali' ? 'Cari: paraf, rapor, izin' : role === 'operator_ypay' ? 'Cari: binaan, WA, SPP, pengajuan' : 'Cari: PJ, drill, rapor'" aria-label="Cari di panduan" enterkeyhint="search" data-draft="off" />
      </label>

      <template v-if="query">
        <p class="pg-hint" role="status">{{ found.length ? `${found.length} topik ditemukan` : 'Tidak ada yang cocok. Coba kata lain.' }}</p>
        <ul v-if="found.length" class="pg-rows">
          <li v-for="t in found" :key="t.id">
            <router-link :to="viewTo(t.id)" class="pg-row">
              <span class="pg-row-text"><strong>{{ t.title }}</strong><small>{{ t.summary }}</small></span>
              <LineIcon name="chevron-right" :size="17" />
            </router-link>
          </li>
        </ul>
      </template>

      <template v-else>
        <router-link v-if="releases.length" :to="viewTo('baru')" class="pg-newrow">
          <span class="pg-newrow-icon" aria-hidden="true"><LineIcon name="sparkle" :size="18" /></span>
          <span class="pg-row-text">
            <strong>Yang baru</strong>
            <small>{{ releaseTitle((fresh[0] || releases[0]), role) }}</small>
          </span>
          <span v-if="fresh.length" class="pg-new">{{ fresh.length }} baru</span>
          <LineIcon name="chevron-right" :size="17" />
        </router-link>

        <section class="pg-block" aria-labelledby="pg-pop">
          <h2 id="pg-pop">Sering dicari</h2>
          <div class="pg-pop">
            <router-link v-for="p in guide.popular" :key="p.topic" :to="viewTo(p.topic)" class="pg-pop-tile">
              <span class="pg-ico" aria-hidden="true"><LineIcon :name="p.icon" :size="19" /></span>{{ p.label }}
            </router-link>
          </div>
        </section>

        <section class="pg-block" aria-labelledby="pg-all">
          <h2 id="pg-all">Semua panduan</h2>
          <div class="pg-groups">
            <div v-for="g in groups" :key="g.title" class="pg-group">
              <button type="button" class="pg-group-head" :aria-expanded="isOpen(g)" @click="toggle(g)">
                <span class="pg-ico" aria-hidden="true"><LineIcon :name="g.icon" :size="18" /></span>
                <span class="pg-group-title">{{ g.title }}</span>
                <small>{{ g.topics.length }}</small>
                <LineIcon name="chevron-down" :size="17" class="pg-group-chev" />
              </button>
              <ul v-if="isOpen(g)" class="pg-rows is-inset">
                <li v-for="t in g.topics" :key="t.id">
                  <router-link :to="viewTo(t.id)" class="pg-row"><span class="pg-row-text">{{ t.title }}</span><LineIcon name="chevron-right" :size="17" /></router-link>
                </li>
              </ul>
            </div>
            <div class="pg-group">
              <router-link :to="viewTo('menu')" class="pg-group-head">
                <span class="pg-ico" aria-hidden="true"><LineIcon name="table" :size="18" /></span>
                <span class="pg-group-title">Arti setiap menu</span>
                <small>{{ menuCount }}</small>
                <LineIcon name="chevron-right" :size="17" />
              </router-link>
            </div>
          </div>
        </section>
      </template>
    </div>

    <p class="pg-foot">Ada yang belum jelas? {{ role === 'wali' ? 'Tanyakan ke ustadz/ustadzah ananda atau kirim lewat Saran & Kritik.' : 'Tanyakan ke admin TPQ.' }}</p>

    <Teleport to="body">
      <div v-if="big" class="pg-overlay" role="dialog" aria-modal="true" :aria-label="big.caption" data-draft="off" @click.self="big = null">
        <figure class="pg-big" :class="{ 'is-wide': big.wide }">
          <img :src="big.src" :alt="big.caption" />
          <figcaption>{{ big.caption }}</figcaption>
        </figure>
        <button ref="closeBtn" type="button" class="pg-close" aria-label="Tutup" @click="big = null"><LineIcon name="x" :size="22" /></button>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import LineIcon from '@/components/LineIcon.vue'
import { GUIDES, ROLE_LABEL, releasesFor, releaseTitle, newsFor, groupsFor, topicLink, readSeen, markReleasesSeen } from '@/content/panduan'

const props = defineProps({
  roles: { type: Array, default: () => ['wali'] },
  ownRole: { type: String, default: '' }, // the viewer's role: only their own guide has "Buka fitur ini" and "Baru"
  tone: { type: String, default: 'dashboard' }, // dashboard | wali | public
  // a parent: what concerns their children (null = everything), their children's ids, what their account has seen
  tags: { type: Array, default: null },
  children: { type: Array, default: () => [] },
  seen: { type: Array, default: () => [] },
})
const emit = defineEmits(['seen']) // ids of the releases shown as new
const route = useRoute()
const router = useRouter()
const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const longDate = (iso) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`

/* ---- which guide, which view (both in the address: Back works, a link opens the topic itself) */
const defaultRole = props.roles.includes(props.ownRole) ? props.ownRole : props.roles[0]
const role = computed(() => {
  const wanted = String(route.query.peran || '')
  return props.roles.includes(wanted) ? wanted : defaultRole
})
const isOwn = computed(() => role.value === props.ownRole)
const guide = computed(() => GUIDES[role.value])
// only the parent's own guide is narrowed to what concerns them
const tagsNow = computed(() => (role.value === 'wali' ? props.tags : null))
const view = computed(() => String(route.query.topik || ''))
const topic = computed(() => guide.value.topics.find((t) => t.id === view.value) || null)
const viewTo = (topik) => ({
  path: route.path,
  query: { ...(role.value !== defaultRole ? { peran: role.value } : {}), ...(topik ? { topik } : {}) },
})
function setRole(r) {
  query.value = ''
  router.replace({ path: route.path, query: r !== defaultRole ? { peran: r } : {} })
}
// the links of before: /panduan#wali-kps-wali
function fromHash() {
  const m = /^#?(admin|guru|wali)-(.+)$/.exec(decodeURIComponent(route.hash || ''))
  if (!m || !props.roles.includes(m[1]) || !GUIDES[m[1]].topics.some((t) => t.id === m[2])) return
  router.replace({ path: route.path, query: { ...(m[1] !== defaultRole ? { peran: m[1] } : {}), topik: m[2] }, hash: '' })
}

/* ---- groups and search */
const groups = computed(() => groupsFor(role.value, { tags: tagsNow.value }))
const menuCount = computed(() => guide.value.menus.reduce((n, g) => n + g.items.length, 0))
// a laptop shows every group open; a phone opens them one by one
const wide = typeof window !== 'undefined' && !!window.matchMedia?.('(min-width: 900px)').matches
const flipped = ref(new Set())
const keyOf = (g) => `${role.value}|${g.title}`
const isOpen = (g) => wide !== flipped.value.has(keyOf(g))
function toggle(g) {
  const next = new Set(flipped.value)
  if (!next.delete(keyOf(g))) next.add(keyOf(g))
  flipped.value = next
}
const query = ref('')
const norm = (s) => String(s || '').toLowerCase()
// titles first; the search also finds what is left out of the groups
const found = computed(() => {
  const q = norm(query.value)
  if (!q) return []
  const inTitle = (t) => norm(t.title).includes(q)
  const inText = (t) => norm([t.summary, ...(t.flow || []).map((f) => f.text), ...(t.steps || []), ...(t.tips || [])].join(' ')).includes(q)
  const list = guide.value.topics
  return [...list.filter(inTitle), ...list.filter((t) => !inTitle(t) && inText(t))]
})

/* ---- a topic */
const openTo = computed(() => (isOwn.value && topic.value ? topicLink(role.value, topic.value.id, props.children) : ''))
const topicGroup = computed(() => GUIDES[role.value].groups.find((g) => g.topics.includes(topic.value?.id)) || { title: '', topics: [] })
// who does it is said only when it is not all the same person
const flowShared = computed(() => new Set((topic.value?.flow || []).map((f) => f.who)).size > 1)
const related = computed(() => (groups.value.find((g) => g.title === topicGroup.value.title)?.topics || []).filter((t) => t.id !== topic.value?.id))

/* ---- what is new: the badge stays for this visit, though it is marked seen right away */
const releases = computed(() => releasesFor(role.value, { tags: tagsNow.value }))
const releaseDays = computed(() => {
  const days = []
  for (const r of releases.value) {
    if (days.at(-1)?.date !== r.date) days.push({ date: r.date, items: [] })
    days.at(-1).items.push(r)
  }
  return days
})
const seenAtOpen = new Set([...(props.ownRole ? readSeen(props.ownRole) : []), ...props.seen])
const fresh = computed(() => (isOwn.value ? newsFor(role.value, { tags: tagsNow.value, seen: [...seenAtOpen] }) : []))
const freshIds = computed(() => new Set(fresh.value.map((r) => r.id)))
watch(
  () => fresh.value.map((r) => r.id).join(','),
  (ids) => {
    if (!ids) return
    const list = ids.split(',')
    emit('seen', list)
    markReleasesSeen(role.value, list)
  },
  { immediate: true },
)

/* ---- the enlarged screenshot */
const big = ref(null)
const closeBtn = ref(null)
const onKey = (e) => e.key === 'Escape' && (big.value = null)
watch(big, async (v) => {
  await nextTick()
  if (v) closeBtn.value?.focus({ preventScroll: true })
})
watch(view, () => (big.value = null))
watch(() => route.hash, fromHash)
onMounted(() => {
  fromHash()
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<style scoped>
.pg {
  --ink: #0b3b2a;
  --body: #3d5146;
  --muted: #55625b;
  --line: rgba(11, 59, 42, 0.12);
  --emerald: #0a5c40;
  --gold: #b45309;
  max-width: 900px;
  margin-inline: auto;
  color: var(--ink);
}
.pg-view { display: grid; gap: 20px; align-content: start; }
.pg-view > * { min-width: 0; margin: 0; }
.pg h1 { margin: 0; font-size: 1.6rem; font-weight: 800; line-height: 1.25; text-wrap: balance; }
.pg h2 { margin: 0 0 10px; font-size: 1.02rem; font-weight: 800; }
.pg-lead { margin: 0; max-width: 62ch; color: var(--body); line-height: 1.55; }
.pg-head { display: grid; gap: 6px; }
h1 + .pg-lead { margin-top: -12px; }
.pg-head h1 + .pg-lead { margin-top: 0; }
.pg-hint { margin: 0 0 10px; font-size: 0.86rem; color: var(--muted); }

.pg-back { justify-self: start; display: inline-flex; align-items: center; gap: 4px; min-height: 44px; margin: -8px 0 -14px -4px; padding-right: 10px; font-weight: 700; color: var(--emerald); text-decoration: none; }

.pg-roles { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 4px; padding: 4px; border-radius: 14px; background: #efe9dc; }
.pg-roles button { min-height: 44px; border: 0; border-radius: 11px; background: transparent; font: inherit; font-size: 0.9rem; font-weight: 600; color: var(--muted); cursor: pointer; }
.pg-roles button[aria-pressed='true'] { background: #fff; color: var(--emerald); font-weight: 800; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08); }

.pg-search { display: flex; align-items: center; gap: 10px; min-height: 52px; padding: 0 14px; border-radius: 14px; border: 1.5px solid #ddd6c7; background: #fff; color: var(--muted); }
.pg-search svg { flex: none; }
.pg-search input { flex: 1; min-width: 0; min-height: 48px; padding: 0; border: 0; background: transparent; font: inherit; font-size: 1rem; color: var(--ink); }
.pg-search input::placeholder { color: #66756c; opacity: 1; }
.pg-search input:focus { outline: none; }
.pg-search:focus-within { border-color: var(--emerald); box-shadow: 0 0 0 3px rgba(10, 92, 64, 0.15); }

.pg-ico { flex: none; display: grid; place-items: center; width: 36px; height: 36px; border-radius: 11px; background: #e6f3ec; color: var(--emerald); }
.pg-newrow { display: flex; align-items: center; gap: 12px; min-height: 64px; padding: 10px 14px; border-radius: 14px; border: 1px solid #efd9a6; background: #fffaf0; color: var(--ink); text-decoration: none; }
.pg-newrow-icon { flex: none; display: grid; place-items: center; width: 36px; height: 36px; border-radius: 11px; background: #fdebc2; color: #9a4708; }
.pg-newrow .pg-row-text small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pg-new { flex: none; padding: 3px 9px; border-radius: 999px; background: #fcd34d; color: #3a2405; font-size: 0.74rem; font-weight: 800; white-space: nowrap; }

.pg-pop { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 1fr; gap: 10px; }
.pg-pop-tile { display: grid; align-content: start; gap: 10px; min-height: 92px; padding: 14px; border-radius: 14px; border: 1px solid var(--line); background: #fff; font-size: 0.92rem; font-weight: 700; line-height: 1.3; color: var(--ink); text-decoration: none; }

.pg-groups { display: grid; gap: 10px; }
.pg-group { overflow: hidden; border-radius: 14px; border: 1px solid var(--line); background: #fff; }
.pg-group-head { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 60px; padding: 10px 14px; border: 0; background: transparent; font: inherit; text-align: left; color: var(--ink); text-decoration: none; cursor: pointer; }
.pg-group-head > svg { flex: none; color: var(--muted); }
.pg-group-title { flex: 1; min-width: 0; font-weight: 700; }
.pg-group-head small { color: var(--muted); font-size: 0.86rem; font-variant-numeric: tabular-nums; }
.pg-group-chev { transition: transform 180ms ease-out; }
.pg-group-head[aria-expanded='true'] .pg-group-chev { transform: rotate(180deg); }

.pg-rows { margin: 0; padding: 0; list-style: none; overflow: hidden; border-radius: 14px; border: 1px solid var(--line); background: #fff; }
.pg-rows li + li { border-top: 1px solid #f0ebdf; }
.pg-rows.is-inset { border: 0; border-top: 1px solid #f0ebdf; border-radius: 0; }
.pg-row { display: flex; align-items: center; gap: 12px; min-height: 52px; padding: 10px 14px; color: var(--ink); text-decoration: none; }
.pg-rows.is-inset .pg-row { padding-left: 62px; }
.pg-row > svg { flex: none; color: #7b8a81; }
.pg-row-text { flex: 1; min-width: 0; display: grid; gap: 2px; line-height: 1.4; }
.pg-row-text strong { font-weight: 700; }
.pg-row-text small { font-size: 0.86rem; color: var(--muted); }

.pg-cta { justify-self: start; display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 50px; padding: 0 20px; border-radius: 14px; background: var(--emerald); color: #fff; font-weight: 700; text-decoration: none; }

.pg-flow { position: relative; display: grid; margin: 0; padding: 0; list-style: none; }
.pg-flow li { --tone: var(--emerald); position: relative; display: flex; gap: 12px; padding-bottom: 14px; }
.pg-flow li:last-child { padding-bottom: 0; }
.pg-flow li.is-wali { --tone: var(--gold); }
.pg-flow li.is-admin { --tone: #1e4f8a; }
.pg-flow li.is-operator { --tone: var(--emerald); }
.pg-flow li.is-sistem { --tone: #6d28d9; }
.pg-flow li:not(:last-child)::before { content: ''; position: absolute; left: 13px; top: 28px; bottom: 0; width: 2px; background: #dcd5c5; }
.pg-flow-no { flex: none; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: var(--tone); color: #fff; font-size: 0.82rem; font-weight: 800; }
.pg-flow-body { min-width: 0; display: grid; align-content: center; min-height: 28px; line-height: 1.45; color: var(--body); }
.pg-flow-body strong { font-size: 0.86rem; font-weight: 800; color: var(--tone); }

.pg-steps { display: grid; gap: 14px; margin: 0; padding: 16px; list-style: none; counter-reset: step; border-radius: 14px; border: 1px solid var(--line); background: #fff; }
.pg-steps li { position: relative; padding-left: 40px; line-height: 1.55; counter-increment: step; }
.pg-steps li::before { content: counter(step); position: absolute; left: 0; top: -1px; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: #e6f3ec; color: var(--emerald); font-size: 0.86rem; font-weight: 800; }

.pg-shots { display: flex; align-items: flex-start; gap: 14px; margin-inline: -16px; padding: 2px 16px 8px; overflow-x: auto; scroll-snap-type: x proximity; scroll-padding-inline: 16px; }
.pg-shot { flex: none; width: min(62vw, 230px); margin: 0; scroll-snap-align: start; }
.pg-shot-btn { display: block; width: 100%; padding: 0; border: 0; border-radius: 22px; background: #111; overflow: hidden; cursor: zoom-in; outline-offset: 3px; }
.pg-shot-btn img { display: block; width: 100%; height: auto; aspect-ratio: 1 / 2; object-fit: cover; object-position: top; border: 5px solid #111; border-radius: 22px; box-sizing: border-box; }
.pg-shot figcaption { margin-top: 8px; font-size: 0.86rem; color: var(--body); line-height: 1.4; }
.pg-shot.is-wide { width: min(82vw, 560px); }
.pg-shot.is-wide .pg-shot-btn, .pg-shot.is-wide img { border-radius: 12px; }
.pg-shot.is-wide img { aspect-ratio: 16 / 10; }

.pg-tips { border-radius: 14px; border: 1px solid #efd9a6; background: #fffaf0; color: #5c3b0b; }
.pg-tips summary { display: flex; align-items: center; gap: 8px; min-height: 52px; padding: 0 16px; font-weight: 800; list-style: none; cursor: pointer; }
.pg-tips summary::-webkit-details-marker { display: none; }
.pg-tips summary::after { content: ''; width: 8px; height: 8px; margin-left: auto; border: solid currentColor; border-width: 0 2px 2px 0; transform: translateY(-2px) rotate(45deg); }
.pg-tips[open] summary::after { transform: translateY(2px) rotate(-135deg); }
.pg-tips summary small { font-size: 0.82rem; font-weight: 600; }
.pg-tips ul { display: grid; gap: 8px; margin: 0; padding: 0 16px 16px 34px; list-style: disc; line-height: 1.5; }

.pg-day { display: grid; gap: 10px; }
.pg-day h2 { margin: 0; font-size: 0.92rem; color: var(--muted); }
.pg-release { display: grid; gap: 8px; padding: 16px; border-radius: 14px; border: 1px solid var(--line); background: #fff; }
.pg-release h3 { margin: 0; font-size: 1.02rem; font-weight: 800; line-height: 1.35; }
.pg-release h3 .pg-new { margin-left: 4px; vertical-align: 2px; }
.pg-release ul { display: grid; gap: 4px; margin: 0; padding-left: 18px; list-style: disc; line-height: 1.5; color: var(--body); }
.pg-link { justify-self: start; display: inline-flex; align-items: center; gap: 4px; min-height: 44px; font-weight: 700; color: var(--emerald); text-decoration: none; }

.pg-menu ul { margin: 0; padding: 0 14px; list-style: none; border-radius: 14px; border: 1px solid var(--line); background: #fff; }
.pg-menu li { display: flex; align-items: center; gap: 12px; padding: 12px 0; }
.pg-menu li + li { border-top: 1px solid #f0ebdf; }
.pg-menu li div { flex: 1; min-width: 0; display: grid; gap: 2px; }
.pg-menu li span { font-size: 0.88rem; color: var(--body); line-height: 1.45; }
.pg-open { flex: none; display: inline-flex; align-items: center; min-height: 44px; padding: 0 14px; border-radius: 12px; border: 1px solid var(--line); font-size: 0.88rem; font-weight: 700; color: var(--emerald); text-decoration: none; }

.pg-foot { margin: 28px 0 0; text-align: center; font-size: 0.88rem; line-height: 1.5; color: var(--muted); }

.pg-overlay { position: fixed; inset: 0; z-index: 9990; display: grid; place-items: center; padding: 16px; background: rgba(3, 18, 12, 0.88); }
.pg-big { margin: 0; display: grid; gap: 8px; justify-items: center; max-height: 100%; }
.pg-big img { max-width: min(92vw, 420px); max-height: 82vh; border-radius: 18px; border: 5px solid #111; background: #111; }
.pg-big figcaption { color: #e8efe9; font-size: 0.9rem; text-align: center; }
.pg-big.is-wide { max-width: 100%; overflow: auto; justify-items: start; }
.pg-big.is-wide img { max-width: min(96vw, 1180px); border-radius: 12px; }
.pg-close { position: fixed; top: calc(12px + env(safe-area-inset-top)); right: 12px; display: grid; place-items: center; width: 48px; height: 48px; border: 0; border-radius: 14px; background: rgba(255, 255, 255, 0.16); color: #fff; cursor: pointer; }
.pg button:focus-visible, .pg a:focus-visible, .pg summary:focus-visible, .pg-close:focus-visible { outline: 3px solid var(--gold); outline-offset: 2px; }
.pg-group-head:focus-visible, .pg-row:focus-visible { outline-offset: -3px !important; border-radius: 14px; }
@media (hover: hover) {
  .pg-row:hover, .pg-group-head:hover { background: #f6f9f7; }
  .pg-pop-tile:hover { border-color: var(--emerald); }
}
@media (max-width: 719px) {
  /* a laptop screen on a phone: enlarged, it is read by sliding sideways */
  .pg-big.is-wide img { max-width: none; width: 820px; max-height: none; }
}
@media (min-width: 720px) {
  .pg-pop { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .pg-shots { margin-inline: 0; padding-inline: 2px; }
}
@media (min-width: 900px) {
  .pg-groups { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; }
}
@media (prefers-reduced-motion: reduce) {
  .pg-group-chev { transition: none; }
}
</style>
