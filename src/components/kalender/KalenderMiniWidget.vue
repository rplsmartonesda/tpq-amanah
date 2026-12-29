<template>
  <section class="km-card" aria-labelledby="km-heading">
    <div class="km-head">
      <h2 id="km-heading" class="km-title">Kalender berjalan</h2>
      <router-link to="/dashboard/kalender" class="km-link">Kalender TPQ ›</router-link>
    </div>

    <!-- Pending guru proposals badge (visible to BOTH Admin & Guru — 1 tap opens Usulan sheet) -->
    <router-link
      v-if="pendingProposals > 0"
      to="/dashboard/kalender?usulan=1"
      class="km-proposal-pill"
    >
      <span class="km-proposal-count">{{ pendingProposals }}</span>
      <span>
        {{
          isAdmin
            ? "usulan agenda guru menunggu penetapan"
            : "usulan agenda guru — lihat & ikut diskusi"
        }}
      </span>
      <span class="km-go" aria-hidden="true">›</span>
    </router-link>

    <!-- Skeleton while loading -->
    <div v-if="loading" class="km-skel" aria-busy="true">
      <div class="km-skel-week">
        <span v-for="i in 7" :key="i" class="km-bone km-bone-day"></span>
      </div>
      <span class="km-bone km-bone-line"></span>
      <span class="km-bone km-bone-line km-bone-short"></span>
    </div>

    <template v-else>
      <!-- 7-Day Rolling Week Strip (Sunday -> Saturday) -->
      <div class="km-week" role="group" aria-label="Minggu ini">
        <button
          v-for="day in weekDays"
          :key="day.dateStr"
          type="button"
          class="km-day"
          :class="{
            'is-today': day.isToday,
            'is-sunday': day.isSunday,
            'is-selected': selectedDate === day.dateStr,
            'is-holiday': dayHasHoliday(day.dateStr),
          }"
          @click="selectedDate = day.dateStr"
        >
          <span class="km-day-name">{{ day.dayShort }}</span>
          <span class="km-day-num">{{ day.dayNum }}</span>
          <span class="km-day-dots" aria-hidden="true">
            <span
              v-for="(tone, idx) in dayDotTones(day.dateStr)"
              :key="`${day.dateStr}-${idx}`"
              class="km-dot"
              :class="`tone-${tone}`"
            ></span>
          </span>
        </button>
      </div>

      <!-- Selected Day Quick Summary -->
      <div class="km-day-preview">
        <p class="km-day-preview-label">{{ selectedDateLabel }}</p>
        <ul v-if="selectedDayEntries.length" class="km-day-entries">
          <li v-for="entry in selectedDayEntries" :key="entry.key" class="km-day-entry">
            <span class="km-entry-dot" :class="`tone-${entry.tone}`" aria-hidden="true"></span>
            <span class="km-entry-text">{{ entry.text }}</span>
          </li>
        </ul>
        <p v-else class="km-day-empty">{{ selectedDayDefaultNote }}</p>
      </div>

      <!-- Upcoming Agendas (3-4 nearest items, seamless Dec -> Jan rollover) -->
      <div class="km-upcoming">
        <p class="km-subhead">Agenda terdekat</p>
        <p v-if="!upcomingItems.length" class="km-muted">
          Belum ada agenda terjadwal dalam waktu dekat.
        </p>
        <ul v-else class="km-list">
          <li v-for="ev in upcomingItems" :key="ev.id">
            <router-link to="/dashboard/kalender" class="km-row">
              <span class="km-cd" :class="`tone-${ev.categoryTone || 'emerald'}`">
                {{ countdownLabel(ev, todayIso) }}
              </span>
              <span class="km-row-main">
                <strong>{{ ev.title }}</strong>
                <small>
                  <template v-if="formatCompactDateRange(ev)">{{ formatCompactDateRange(ev) }} · </template>
                  {{ CATEGORY_META[ev.category]?.short || ev.categoryLabel }}
                  <template v-if="ev.status === 'proposed'"> · Usulan guru</template>
                  <template v-else-if="ev.status === 'tentative'"> · Tentatif</template>
                </small>
              </span>
            </router-link>
          </li>
        </ul>
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import api from "@/services/api";
import {
  CATEGORY_META,
  MONTH_NAMES_ID,
  buildCurrentWeekDays,
  countdownLabel,
  eventsOnDate,
  formatCompactDateRange,
  mergeContiguousEvents,
  pickRollingAgendaItems,
  wibTodayIso,
} from "@/utils/kalenderHelpers";

const props = defineProps({
  isAdmin: { type: Boolean, default: false },
  today: { type: String, default: "" },
  izinItems: { type: Array, default: () => [] },
});

const loading = ref(true);
const allEvents = ref([]);
const pendingProposals = ref(0);

const todayIso = computed(() =>
  /^\d{4}-\d{2}-\d{2}$/.test(String(props.today || "")) ? props.today : wibTodayIso(),
);
const weekDays = computed(() => buildCurrentWeekDays(todayIso.value));
const selectedDate = ref(todayIso.value);

const DAY_NAMES = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

const selectedDateLabel = computed(() => {
  const iso = selectedDate.value || todayIso.value;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const [y, m, d] = iso.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const suffix = iso === todayIso.value ? " (Hari ini)" : "";
  return `${DAY_NAMES[dow]}, ${d} ${MONTH_NAMES_ID[m - 1]} ${y}${suffix}`;
});

function dayHasHoliday(dateStr) {
  return eventsOnDate(allEvents.value, dateStr).some(
    (ev) => ev.category === "libur" || ev.kbmImpact === "libur",
  );
}

function izinOnDate(dateStr) {
  return (props.izinItems || []).filter((x) => x?.date === dateStr);
}

function dayDotTones(dateStr) {
  const tones = [];
  for (const ev of eventsOnDate(allEvents.value, dateStr)) {
    const t = ev.categoryTone || "emerald";
    if (!tones.includes(t)) tones.push(t);
    if (tones.length >= 3) break;
  }
  if (izinOnDate(dateStr).length && !tones.includes("sky") && tones.length < 3) {
    tones.push("sky");
  }
  return tones;
}

const selectedDayEntries = computed(() => {
  const iso = selectedDate.value || todayIso.value;
  const rows = [];
  for (const ev of eventsOnDate(allEvents.value, iso)) {
    rows.push({
      key: `ev-${ev.id}`,
      tone: ev.categoryTone || "emerald",
      text: ev.title,
    });
  }
  const izins = izinOnDate(iso);
  if (izins.length) {
    const names = izins.slice(0, 2).map((x) => x.name).join(", ");
    const more = izins.length > 2 ? ` +${izins.length - 2} lainnya` : "";
    rows.push({
      key: `izin-${iso}`,
      tone: "sky",
      text: `Izin/sakit santri: ${names}${more}`,
    });
  }
  return rows;
});

const selectedDayDefaultNote = computed(() => {
  const iso = selectedDate.value || todayIso.value;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "Tidak ada agenda khusus.";
  const [y, m, d] = iso.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  if (dow === 0 || dow === 6) return "Akhir pekan · Tidak ada KBM rutin.";
  if (dow === 4) return "KBM Sore (At-Tartil) · Kamis Malam: Yasin & Tahlil (18:00–19:30 WIB).";
  return "KBM At-Tartil rutin (Sore 15:30–17:00 · Malam 18:00–19:30 WIB).";
});

const upcomingItems = computed(() =>
  pickRollingAgendaItems(allEvents.value, todayIso.value, { limit: 4, includeNational: true }),
);

async function loadCalendarWidget() {
  loading.value = true;
  try {
    const curYear = Number(todayIso.value.slice(0, 4)) || 2026;
    const curMonth = Number(todayIso.value.slice(5, 7)) || 1;
    // In November/December, also fetch next year so upcoming January agendas roll smoothly into view
    const yearsToFetch = curMonth >= 11 ? [curYear, curYear + 1] : [curYear];

    const responses = await Promise.all(
      yearsToFetch.map((y) =>
        api.get("/kalender/staff", { params: { year: y } }).catch(() => ({ data: null })),
      ),
    );

    const combined = [];
    let proposals = 0;
    for (const res of responses) {
      if (Array.isArray(res?.data?.events)) {
        combined.push(...res.data.events);
      }
      proposals += Number(res?.data?.summary?.pendingProposalsCount || 0);
    }
    allEvents.value = mergeContiguousEvents(combined);
    pendingProposals.value = proposals;
  } catch {
    allEvents.value = [];
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  selectedDate.value = todayIso.value;
  loadCalendarWidget();
});
</script>

<style scoped>
.km-card {
  background: #ffffff;
  border: 1px solid rgba(11, 59, 42, 0.1);
  border-radius: 18px;
  padding: 18px;
  box-shadow: 0 4px 16px rgba(11, 59, 42, 0.04);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.km-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.km-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 800;
  color: #0b3b2a;
}

.km-link {
  font-size: 0.82rem;
  font-weight: 700;
  color: #0a5c40;
  text-decoration: none;
}

.km-link:hover {
  text-decoration: underline;
}

.km-proposal-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 11px;
  border: 1px solid #f5d08a;
  background: #fffbeb;
  color: #78350f;
  font-size: 0.8rem;
  font-weight: 700;
  text-decoration: none;
}

.km-proposal-count {
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  border-radius: 999px;
  background: #d97706;
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.74rem;
  font-variant-numeric: tabular-nums;
}

.km-go {
  margin-left: auto;
  font-size: 1rem;
}

/* 7-day rolling strip */
.km-week {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 4px;
}

.km-day {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 6px 2px 5px;
  border-radius: 10px;
  border: 1px solid rgba(11, 59, 42, 0.08);
  background: #f8fbf9;
  color: #163d2e;
  cursor: pointer;
  font-family: inherit;
  transition: background 0.14s ease, border-color 0.14s ease;
}

.km-day:hover {
  background: #edf7f2;
}

.km-day.is-sunday .km-day-name,
.km-day.is-sunday .km-day-num {
  color: #be123c;
}

.km-day.is-holiday {
  background: #fff5f5;
  border-color: #fecdd3;
}

.km-day.is-today {
  background: #064e3b;
  border-color: #064e3b;
  color: #fff;
}

.km-day.is-today .km-day-name,
.km-day.is-today .km-day-num {
  color: #fff;
}

.km-day.is-selected:not(.is-today) {
  border-color: #0a5c40;
  box-shadow: inset 0 0 0 1px #0a5c40;
  background: #eef8f3;
}

.km-day-name {
  font-size: 0.66rem;
  font-weight: 700;
  color: #547266;
}

.km-day-num {
  font-size: 0.84rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.km-day-dots {
  display: flex;
  gap: 2px;
  min-height: 5px;
  align-items: center;
}

.km-dot {
  width: 5px;
  height: 5px;
  border-radius: 999px;
  background: #10b981;
}
.km-dot.tone-amber {
  background: #d97706;
}
.km-dot.tone-rose {
  background: #e11d48;
}
.km-dot.tone-sky {
  background: #0284c7;
}
.km-dot.tone-teal {
  background: #0d9488;
}
.km-dot.tone-indigo {
  background: #4f46e5;
}
.km-dot.tone-slate {
  background: #64748b;
}

.km-day.is-today .km-dot {
  background: #fcd34d;
}

/* Selected Day Summary */
.km-day-preview {
  padding: 9px 11px;
  border-radius: 12px;
  background: #f5faf7;
  border: 1px solid #deebe4;
}

.km-day-preview-label {
  margin: 0 0 4px;
  font-size: 0.74rem;
  font-weight: 800;
  color: #0b3b2a;
}

.km-day-entries {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.km-day-entry {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #1f4436;
}

.km-entry-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  flex-shrink: 0;
  background: #059669;
}
.km-entry-dot.tone-rose {
  background: #e11d48;
}
.km-entry-dot.tone-amber {
  background: #d97706;
}
.km-entry-dot.tone-sky {
  background: #0284c7;
}
.km-entry-dot.tone-teal {
  background: #0d9488;
}

.km-day-empty {
  margin: 0;
  font-size: 0.78rem;
  color: #4f6c60;
  line-height: 1.4;
}

/* Upcoming list */
.km-subhead {
  margin: 0 0 6px;
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #547266;
}

.km-muted {
  margin: 0;
  font-size: 0.82rem;
  color: #6b7a72;
}

.km-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.km-row {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 7px 8px;
  border-radius: 10px;
  border: 1px solid rgba(11, 59, 42, 0.08);
  background: #fbfdfb;
  text-decoration: none;
  color: #0b3b2a;
  transition: background 0.14s ease, border-color 0.14s ease;
}

.km-row:hover {
  background: #f1f8f4;
  border-color: rgba(10, 92, 64, 0.25);
}

.km-cd {
  flex-shrink: 0;
  min-width: 68px;
  text-align: center;
  padding: 3px 7px;
  border-radius: 7px;
  font-size: 0.69rem;
  font-weight: 800;
  white-space: nowrap;
  background: #ecfdf5;
  color: #065f46;
  font-variant-numeric: tabular-nums;
}

.km-cd.tone-rose {
  background: #fff1f2;
  color: #9f1239;
}
.km-cd.tone-amber {
  background: #fffbeb;
  color: #92400e;
}
.km-cd.tone-teal {
  background: #f0fdfa;
  color: #115e59;
}
.km-cd.tone-indigo {
  background: #eef2ff;
  color: #3730a3;
}
.km-cd.tone-sky {
  background: #f0f9ff;
  color: #075985;
}
.km-cd.tone-slate {
  background: #f1f5f9;
  color: #334155;
}

.km-row-main {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.km-row-main strong {
  font-size: 0.82rem;
  font-weight: 700;
  line-height: 1.3;
  color: #0b3b2a;
}

.km-row-main small {
  font-size: 0.72rem;
  color: #5c766b;
}

/* Skeleton */
.km-skel {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.km-skel-week {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}

.km-bone {
  display: block;
  border-radius: 8px;
  background: linear-gradient(90deg, #edf3ef 25%, #f6faf8 50%, #edf3ef 75%);
  background-size: 200% 100%;
  animation: km-pulse 1.3s ease-in-out infinite;
}

.km-bone-day {
  height: 48px;
}

.km-bone-line {
  height: 14px;
  width: 100%;
}

.km-bone-short {
  width: 65%;
}

@keyframes km-pulse {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
</style>
