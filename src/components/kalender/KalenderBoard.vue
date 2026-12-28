<template>
  <div class="kal-root" :class="[`is-${mode}`]">
    <!-- Print-only official TPQ Amanah Kop Surat (A4 Portrait) -->
    <header class="kal-print-kop" aria-hidden="true">
      <div class="kal-print-kop-row">
        <img :src="logoUrl" alt="TPQ Amanah" class="kal-print-logo" />
        <div class="kal-print-kop-text">
          <p class="kal-print-org">TAMAN PENDIDIKAN AL-QUR'AN (TPQ) AMANAH</p>
          <h1 class="kal-print-title">Kalender Pendidikan &amp; Agenda TPQ Amanah Tahun {{ activeYear }}</h1>
          <p class="kal-print-addr">
            Jl. Kertanegara No. 20, Sawotratap, Kec. Gedangan, Kab. Sidoarjo &middot; NSPQ 411235151939
          </p>
        </div>
      </div>
      <div class="kal-print-rule"></div>
    </header>

    <!-- Page Header (optional when parent page renders its own hero, e.g. /kalender) -->
    <section v-if="!hidePageHeader" class="kal-head no-print">
      <div class="kal-head-main">
        <component :is="mode === 'public' ? 'h2' : 'h1'" class="kal-title">
          {{ mode === "staff" ? `Kalender Pendidikan & Agenda TPQ ${activeYear}` : `Kalender TPQ ${activeYear}` }}
        </component>
        <p class="kal-subtitle">
          <template v-if="mode === 'staff'">
            Susun jadwal tahunan bersama asatidz, kelola usulan agenda guru, dan sinkronkan libur serta pengingat H-3.
          </template>
          <template v-else-if="mode === 'wali'">
            Acuan jadwal masuk aktif, pekan ujian kenaikan jilid, rapor, PHBI, dan hari libur TPQ Amanah.
          </template>
          <template v-else>
            Acuan agenda KBM, pekan ujian kenaikan jilid, kegiatan PHBI, dan hari libur resmi TPQ Amanah Sawotratap.
          </template>
        </p>
      </div>

      <div class="kal-head-actions">
        <div class="kal-year-switch" role="group" aria-label="Pilih tahun kalender">
          <button
            v-for="y in KALENDER_YEARS"
            :key="y"
            type="button"
            class="kal-year-btn"
            :class="{ 'is-active': activeYear === y }"
            @click="selectYear(y)"
          >
            {{ y }}
          </button>
        </div>

        <button type="button" class="kal-btn kal-btn-ghost" @click="printCalendar" title="Cetak Kalender A4">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="6 9 6 2 18 2 18 9" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect x="6" y="14" width="12" height="8" />
          </svg>
          <span>Cetak A4</span>
        </button>

        <button
          v-if="mode === 'staff' && isAdmin && activeYear === 2027 && !loading && !summary.has2027Seed"
          type="button"
          class="kal-btn kal-btn-gold"
          :disabled="seeding"
          @click="handleSeed2027"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 3v12" />
            <path d="m7 10 5 5 5-5" />
            <path d="M5 21h14" />
          </svg>
          <span>{{ seeding ? "Memuat..." : "Muat Draf 2027" }}</span>
        </button>

        <button
          v-if="mode === 'staff'"
          type="button"
          class="kal-btn kal-btn-primary"
          @click="openCreateForm()"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>{{ isAdmin ? "Tambah Agenda" : "Usulkan Agenda" }}</span>
        </button>
      </div>
    </section>

    <!-- Pending Guru Proposals Alert (Staff Only) -->
    <div
      v-if="mode === 'staff' && !loading && summary.pendingProposalsCount > 0"
      class="kal-proposal-bar no-print"
      role="status"
    >
      <div class="kal-proposal-bar-text">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <span>
          <strong>{{ summary.pendingProposalsCount }} usulan agenda guru</strong> menunggu penetapan admin.
        </span>
      </div>
      <button
        type="button"
        class="kal-proposal-bar-btn"
        @click="toggleProposalFilter"
      >
        {{ statusFilter === "proposed" ? "Tampilkan Semua" : "Lihat Usulan" }}
      </button>
    </div>

    <!-- Official Legend Callout -->
    <div class="kal-legend" role="note">
      <svg class="kal-legend-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
      <p>{{ legendText }}</p>
    </div>

    <!-- Loading Skeleton -->
    <PageSkeleton v-if="loading" :stats="0" :rows="6" label="Memuat Kalender TPQ" />

    <!-- Error State -->
    <div v-else-if="loadError" class="kal-error-box no-print" role="alert">
      <p>{{ loadError }}</p>
      <button type="button" class="kal-btn kal-btn-primary" @click="fetchCalendar">Coba Lagi</button>
    </div>

    <template v-else>
      <!-- Live Rolling Class Assignments Strip -->
      <section v-if="classAssignments.length" class="kal-classes-panel" aria-labelledby="kal-classes-heading">
        <button
          type="button"
          class="kal-classes-toggle no-print"
          :aria-expanded="showClassPanel"
          @click="showClassPanel = !showClassPanel"
        >
          <span class="kal-classes-toggle-left">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <strong id="kal-classes-heading">Pembagian Kelas &amp; Pengampu Jilid</strong>
            <span class="kal-classes-note">Sinkron otomatis dari data pengajar</span>
          </span>
          <svg
            class="kal-chevron"
            :class="{ 'is-open': showClassPanel }"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        <h2 class="kal-print-subhead">Pembagian Kelas &amp; Pengampu Jilid</h2>

        <div v-show="showClassPanel" class="kal-classes-grid">
          <div v-for="cls in classAssignments" :key="cls.classId" class="kal-class-item">
            <span class="kal-class-label">{{ cls.label }}</span>
            <span class="kal-class-teachers">
              {{ cls.teachers.length ? cls.teachers.join(" & ") : "Menyusul" }}
            </span>
          </div>
        </div>
      </section>

      <!-- Wali Personal Attendance & Izin Integration Bar -->
      <section
        v-if="mode === 'wali' && waliChildren.length"
        class="kal-wali-bar no-print"
        aria-label="Kehadiran dan izin ananda"
      >
        <div class="kal-wali-bar-top">
          <div class="kal-wali-bar-title">
            <strong>Kehadiran &amp; Izin Ananda ({{ activeYear }})</strong>
            <span class="kal-wali-counts">
              <span class="kal-wcount tone-sky">Izin/Sakit: {{ waliFilteredStats.izinSakit }}</span>
              <span class="kal-wcount tone-rose">Alfa: {{ waliFilteredStats.alfa }}</span>
              <span class="kal-wcount tone-emerald">Hadir: {{ waliFilteredStats.hadir }}</span>
            </span>
          </div>
          <router-link to="/wali/izin" class="kal-wali-izin-link">Ajukan Izin ›</router-link>
        </div>

        <div class="kal-wali-controls">
          <div v-if="waliChildren.length > 1" class="kal-wali-kids" role="group" aria-label="Pilih ananda">
            <button
              type="button"
              class="kal-pill-btn"
              :class="{ 'is-active': selectedChildId === 'all' }"
              @click="selectedChildId = 'all'"
            >
              Semua Ananda
            </button>
            <button
              v-for="child in waliChildren"
              :key="child.santriId"
              type="button"
              class="kal-pill-btn"
              :class="{ 'is-active': selectedChildId === child.santriId }"
              @click="selectedChildId = child.santriId"
            >
              {{ child.name.split(" ")[0] }}
            </button>
          </div>

          <div class="kal-wali-toggles">
            <label class="kal-toggle-inline">
              <input v-model="showIzinSakitAlfa" type="checkbox" />
              <span>Tampilkan Izin / Sakit / Alfa</span>
            </label>
            <label class="kal-toggle-inline">
              <input v-model="showHadir" type="checkbox" />
              <span>Tampilkan Hadir</span>
            </label>
          </div>
        </div>
      </section>

      <!-- Filter & View Toolbar -->
      <section class="kal-toolbar no-print" aria-label="Filter Kalender TPQ">
        <div class="kal-toolbar-top">
          <div class="kal-seg" role="group" aria-label="Filter semester">
            <button
              type="button"
              class="kal-seg-btn"
              :class="{ 'is-active': semester === 'all' }"
              @click="semester = 'all'"
            >
              Semua ({{ combinedCalendarEvents.length }})
            </button>
            <button
              type="button"
              class="kal-seg-btn"
              :class="{ 'is-active': semester === '1' }"
              @click="semester = '1'"
            >
              Smt 1 <span class="kal-hide-xs">(Jan–Jun)</span>
            </button>
            <button
              type="button"
              class="kal-seg-btn"
              :class="{ 'is-active': semester === '2' }"
              @click="semester = '2'"
            >
              Smt 2 <span class="kal-hide-xs">(Jul–Des)</span>
            </button>
          </div>

          <div class="kal-toolbar-right">
            <div class="kal-search-wrap">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                v-model="searchQuery"
                type="search"
                class="kal-search-input"
                placeholder="Cari agenda..."
                aria-label="Cari agenda"
              />
            </div>

            <div class="kal-seg kal-view-seg" role="group" aria-label="Tampilan kalender">
              <button
                type="button"
                class="kal-seg-btn"
                :class="{ 'is-active': viewMode === 'list' }"
                @click="viewMode = 'list'"
              >
                Daftar
              </button>
              <button
                type="button"
                class="kal-seg-btn"
                :class="{ 'is-active': viewMode === 'month' }"
                @click="viewMode = 'month'"
              >
                Bulanan
              </button>
            </div>
          </div>
        </div>

        <div class="kal-filter-pills">
          <button
            type="button"
            class="kal-pill-btn"
            :class="{ 'is-active': category === 'all' && statusFilter === 'all' }"
            @click="category = 'all'; statusFilter = 'all'"
          >
            Semua Kategori
          </button>
          <button
            v-for="catKey in visibleCategoryKeys"
            :key="catKey"
            type="button"
            class="kal-pill-btn"
            :class="[`tone-${CATEGORY_META[catKey].tone}`, { 'is-active': category === catKey }]"
            @click="category = category === catKey ? 'all' : catKey; statusFilter = 'all'"
          >
            {{ CATEGORY_META[catKey].short }}
          </button>

          <button
            v-if="mode === 'wali' && waliChildren.length"
            type="button"
            class="kal-pill-btn tone-sky"
            :class="{ 'is-active': category === 'kehadiran' }"
            @click="category = category === 'kehadiran' ? 'all' : 'kehadiran'; statusFilter = 'all'"
          >
            Kehadiran Ananda
          </button>

          <button
            v-if="mode === 'staff'"
            type="button"
            class="kal-pill-btn tone-amber"
            :class="{ 'is-active': statusFilter === 'proposed' }"
            @click="toggleProposalFilter"
          >
            Usulan Guru ({{ summary.pendingProposalsCount || 0 }})
          </button>

          <label class="kal-toggle-holiday">
            <input v-model="showNationalHolidays" type="checkbox" />
            <span>Libur Nasional</span>
          </label>
        </div>
      </section>

      <!-- VIEW 1: Monthly Grid View (Hidden in Print; Print always prints structured List) -->
      <section v-if="viewMode === 'month'" class="kal-month-view no-print">
        <div class="kal-month-strip" role="tablist" aria-label="Pilih bulan">
          <button
            v-for="(mName, idx) in SHORT_MONTHS_ID"
            :key="mName"
            type="button"
            role="tab"
            :aria-selected="selectedMonthIdx === idx"
            class="kal-month-tab"
            :class="{ 'is-active': selectedMonthIdx === idx, 'has-events': monthHasEvent(idx) }"
            @click="selectedMonthIdx = idx"
          >
            <span>{{ mName }}</span>
            <span v-if="monthHasEvent(idx)" class="kal-month-dot" aria-hidden="true"></span>
          </button>
        </div>

        <div class="kal-grid-card">
          <div class="kal-grid-header">
            <button type="button" class="kal-icon-btn" aria-label="Bulan sebelumnya" @click="stepMonth(-1)">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="15 18 9 12 15 6" /></svg>
            </button>
            <h2 class="kal-grid-title">{{ MONTH_NAMES_ID[selectedMonthIdx] }} {{ activeYear }}</h2>
            <button type="button" class="kal-icon-btn" aria-label="Bulan berikutnya" @click="stepMonth(1)">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="9 18 15 12 9 6" /></svg>
            </button>
          </div>

          <div class="kal-weekdays">
            <div
              v-for="(w, wIdx) in WEEKDAY_LABELS_ID"
              :key="w"
              class="kal-weekday"
              :class="{ 'is-sunday': wIdx === 0 }"
            >
              {{ w }}
            </div>
          </div>

          <div class="kal-days-grid">
            <div
              v-for="cell in currentMonthCells"
              :key="cell.key"
              class="kal-day-cell"
              :class="{
                'is-empty': cell.empty,
                'is-sunday': !cell.empty && cell.isSunday,
                'is-weekend': !cell.empty && cell.isWeekend,
                'is-holiday': !cell.empty && dayHasHoliday(cell.dateStr),
                'is-selected': !cell.empty && selectedDateStr === cell.dateStr,
                'has-day-events': !cell.empty && eventsOnDate(filteredEvents, cell.dateStr).length > 0,
              }"
              @click="!cell.empty && selectDayCell(cell.dateStr)"
            >
              <template v-if="!cell.empty">
                <div class="kal-day-top">
                  <span class="kal-day-num">{{ cell.day }}</span>
                  <button
                    v-if="mode === 'staff'"
                    type="button"
                    class="kal-day-add"
                    :title="`Tambah agenda pada ${cell.dateStr}`"
                    :aria-label="`Tambah agenda pada ${cell.dateStr}`"
                    @click.stop="openCreateForm({ startDate: cell.dateStr })"
                  >
                    +
                  </button>
                </div>

                <!-- Desktop: readable inline chips -->
                <div class="kal-day-chips">
                  <button
                    v-for="ev in eventsOnDate(filteredEvents, cell.dateStr).slice(0, 3)"
                    :key="ev.id"
                    type="button"
                    class="kal-day-chip"
                    :class="`tone-${ev.categoryTone || 'emerald'}`"
                    :title="ev.title"
                    @click.stop="openDetail(ev)"
                  >
                    {{ ev.title }}
                  </button>
                  <span
                    v-if="eventsOnDate(filteredEvents, cell.dateStr).length > 3"
                    class="kal-day-more"
                  >
                    +{{ eventsOnDate(filteredEvents, cell.dateStr).length - 3 }} lagi
                  </span>
                </div>

                <!-- Mobile: clean color-coded indicator dots (tapping date shows full list below) -->
                <div
                  v-if="eventsOnDate(filteredEvents, cell.dateStr).length"
                  class="kal-day-dots"
                  aria-hidden="true"
                >
                  <span
                    v-for="ev in eventsOnDate(filteredEvents, cell.dateStr).slice(0, 4)"
                    :key="`dot-${ev.id}`"
                    class="kal-day-dot"
                    :class="`tone-${ev.categoryTone || 'emerald'}`"
                  ></span>
                </div>
              </template>
            </div>
          </div>

          <!-- Mobile Selected-Day Agenda Drawer (tappable full titles & actions) -->
          <div v-if="selectedDateStr" class="kal-mobile-day-panel">
            <div class="kal-mobile-day-head">
              <h3>{{ selectedDayLabel }}</h3>
              <button
                v-if="mode === 'staff'"
                type="button"
                class="kal-btn kal-btn-ghost kal-btn-xs"
                @click="openCreateForm({ startDate: selectedDateStr })"
              >
                + Tambah
              </button>
            </div>
            <div v-if="selectedDayEvents.length" class="kal-tentative-list">
              <button
                v-for="ev in selectedDayEvents"
                :key="`mob-${ev.id}`"
                type="button"
                class="kal-tentative-row"
                @click="openDetail(ev)"
              >
                <span class="kal-badge" :class="`tone-${ev.categoryTone}`">
                  {{ CATEGORY_META[ev.category]?.short || ev.categoryLabel }}
                </span>
                <span class="kal-tentative-title">{{ ev.title }}</span>
                <span v-if="ev.status !== 'confirmed'" class="kal-badge tone-slate">{{ ev.statusLabel }}</span>
              </button>
            </div>
            <p v-else class="kal-mobile-day-empty">
              Tidak ada agenda khusus pada tanggal ini.
            </p>
          </div>

          <!-- Tentative / undated items for this month -->
          <div v-if="currentMonthTentative.length" class="kal-month-tentative">
            <h3>Agenda Tentatif (Tanggal Menyusul) — {{ MONTH_NAMES_ID[selectedMonthIdx] }} {{ activeYear }}</h3>
            <div class="kal-tentative-list">
              <button
                v-for="ev in currentMonthTentative"
                :key="ev.id"
                type="button"
                class="kal-tentative-row"
                @click="openDetail(ev)"
              >
                <span class="kal-badge" :class="`tone-${ev.categoryTone}`">{{ ev.categoryLabel }}</span>
                <strong>{{ ev.title }}</strong>
                <span class="kal-badge tone-slate">{{ ev.statusLabel }}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- VIEW 2: Structured Agenda List (Always used for Print A4 too) -->
      <section class="kal-list-view" :class="{ 'print-only-list': viewMode === 'month' }">
        <div v-if="!groupedMonths.length" class="kal-empty">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <p class="kal-empty-title">Belum ada agenda yang cocok dengan filter ini.</p>
          <p class="kal-empty-sub">
            <template v-if="mode === 'staff' && isAdmin && activeYear === 2027 && !summary.has2027Seed">
              Anda dapat memuat draf agenda awal TPQ Amanah 2027 atau menambahkan agenda baru.
            </template>
            <template v-else>
              Coba ubah filter semester, kategori, atau kata kunci pencarian.
            </template>
          </p>
          <div class="kal-empty-actions no-print">
            <button
              v-if="hasActiveFilters"
              type="button"
              class="kal-btn kal-btn-ghost"
              @click="resetFilters"
            >
              Reset Filter
            </button>
            <button
              v-if="mode === 'staff' && isAdmin && activeYear === 2027 && !summary.has2027Seed"
              type="button"
              class="kal-btn kal-btn-gold"
              :disabled="seeding"
              @click="handleSeed2027"
            >
              Muat Draf 2027
            </button>
          </div>
        </div>

        <div v-else class="kal-months-stack">
          <article v-for="group in groupedMonths" :key="group.monthKey" class="kal-month-block">
            <header class="kal-month-block-head">
              <h2>{{ group.label }}</h2>
              <span class="kal-month-count">{{ group.items.length }} agenda</span>
            </header>

            <ul class="kal-agenda-list">
              <li
                v-for="ev in group.items"
                :key="ev.id"
                class="kal-agenda-item"
                :class="{
                  'is-proposed': ev.status === 'proposed',
                  'is-cancelled': ev.status === 'cancelled',
                  'is-holiday-sys': ev.isSystemLayer && ev.category === 'libur',
                }"
                role="button"
                tabindex="0"
                @click="openDetail(ev)"
                @keydown.enter.prevent="openDetail(ev)"
              >
                <div class="kal-date-box" :class="`tone-${ev.categoryTone || 'emerald'}`">
                  <span class="kal-date-main">{{ formatBadgeDate(ev).main }}</span>
                  <span class="kal-date-sub">{{ formatBadgeDate(ev).sub }}</span>
                </div>

                <div class="kal-agenda-body">
                  <div class="kal-agenda-top">
                    <h3 class="kal-agenda-title">{{ ev.title }}</h3>
                    <div class="kal-agenda-badges">
                      <span class="kal-badge" :class="`tone-${ev.categoryTone || 'emerald'}`">
                        {{ CATEGORY_META[ev.category]?.short || ev.categoryLabel }}
                      </span>
                      <span
                        v-if="ev.status !== 'confirmed'"
                        class="kal-badge"
                        :class="`tone-${STATUS_META[ev.status]?.tone || 'slate'}`"
                      >
                        {{ STATUS_META[ev.status]?.label || ev.statusLabel }}
                      </span>
                      <span
                        v-if="ev.kbmImpact === 'libur' && ev.category !== 'libur'"
                        class="kal-badge tone-rose"
                      >
                        KBM Libur
                      </span>
                      <span
                        v-else-if="ev.kbmImpact === 'pengganti'"
                        class="kal-badge tone-amber"
                      >
                        Penyesuaian KBM
                      </span>
                      <span
                        v-if="mode === 'staff' && ev.visibility !== 'public'"
                        class="kal-badge tone-slate"
                      >
                        {{ VISIBILITY_META[ev.visibility]?.label || ev.visibility }}
                      </span>
                    </div>
                  </div>

                  <p v-if="ev.description" class="kal-agenda-desc">{{ ev.description }}</p>

                  <div class="kal-agenda-meta">
                    <span>{{ ev.whenLabel }}</span>
                    <span v-if="ev.source === 'holiday_national'">&middot; Libur Nasional</span>
                    <span v-else-if="ev.source === 'holiday_custom'">&middot; Libur Khusus TPQ</span>
                    <span v-else-if="ev.source === 'activity'">&middot; Terintegrasi Menu Kegiatan</span>
                    <span v-if="mode === 'staff' && !ev.isSystemLayer && ev.createdByName">
                      &middot; oleh {{ ev.createdByName }}
                    </span>
                    <span v-if="mode === 'staff' && ev.remindH3" class="kal-meta-h3">
                      &middot; Pengingat H-3 {{ ev.h3RemindedAt ? "(Terkirim)" : "(Aktif)" }}
                    </span>
                    <span v-if="mode === 'staff' && ev.notes?.length" class="kal-meta-notes">
                      &middot; {{ ev.notes.length }} catatan
                    </span>
                  </div>
                </div>
              </li>
            </ul>
          </article>
        </div>
      </section>
    </template>

    <!-- Print Footer -->
    <footer class="kal-print-foot" aria-hidden="true">
      <p>Dicetak dari Sistem Informasi TPQ Amanah Sawotratap &middot; {{ printedAtLabel }}</p>
      <p>Sesi Sore: 15:30–17:00 WIB &middot; Sesi Malam: 18:00–19:30 WIB (Kamis Malam: Yasin &amp; Tahlil)</p>
    </footer>

    <!-- MODAL 1: Detail & Diskusi / Catatan Persiapan -->
    <Teleport to="body">
      <div
        v-if="selectedEvent"
        class="kal-overlay"
        @click.self="closeDetail"
        @keydown.esc.stop="closeDetail"
      >
        <section
          class="kal-modal"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="'kal-detail-title'"
        >
          <header class="kal-modal-head">
            <div class="kal-modal-head-info">
              <div class="kal-modal-badges">
                <span class="kal-badge" :class="`tone-${selectedEvent.categoryTone || 'emerald'}`">
                  {{ selectedEvent.categoryLabel }}
                </span>
                <span class="kal-badge" :class="`tone-${STATUS_META[selectedEvent.status]?.tone || 'emerald'}`">
                  {{ selectedEvent.statusLabel }}
                </span>
                <span v-if="mode === 'staff'" class="kal-badge tone-slate">
                  {{ VISIBILITY_META[selectedEvent.visibility]?.label || selectedEvent.visibility }}
                </span>
              </div>
              <h2 id="kal-detail-title" class="kal-modal-title">{{ selectedEvent.title }}</h2>
            </div>
            <button type="button" class="kal-close-btn" aria-label="Tutup" @click="closeDetail">×</button>
          </header>

          <div class="kal-modal-body">
            <dl class="kal-detail-grid">
              <div>
                <dt>Waktu</dt>
                <dd>{{ selectedEvent.whenLabel }}</dd>
              </div>
              <div v-if="selectedEvent.isAttendanceLayer && selectedEvent.attendanceMeta">
                <dt>Ananda</dt>
                <dd>
                  {{ selectedEvent.attendanceMeta.santriName }}
                  <template v-if="selectedEvent.attendanceMeta.classLabel">
                    ({{ selectedEvent.attendanceMeta.classLabel }})
                  </template>
                </dd>
              </div>
              <div v-if="selectedEvent.isAttendanceLayer && selectedEvent.attendanceMeta">
                <dt>Sumber Catatan</dt>
                <dd>{{ selectedEvent.attendanceMeta.sourceLabel }}</dd>
              </div>
              <div v-if="!selectedEvent.isAttendanceLayer">
                <dt>Dampak KBM</dt>
                <dd>{{ KBM_IMPACT_META[selectedEvent.kbmImpact]?.label || "KBM Normal" }}</dd>
              </div>
              <div v-if="mode === 'staff' && !selectedEvent.isSystemLayer">
                <dt>Pengingat H-3</dt>
                <dd>
                  {{
                    selectedEvent.remindH3
                      ? selectedEvent.h3RemindedAt
                        ? "Aktif (Sudah dikirim)"
                        : "Aktif (Otomatis H-3)"
                      : "Tidak aktif"
                  }}
                </dd>
              </div>
              <div v-if="mode === 'staff' && !selectedEvent.isSystemLayer">
                <dt>Diinput Oleh</dt>
                <dd>{{ selectedEvent.createdByName || "Pengurus TPQ" }}</dd>
              </div>
            </dl>

            <p v-if="selectedEvent.description" class="kal-detail-desc">
              {{ selectedEvent.description }}
            </p>

            <!-- Wali quick shortcuts when viewing a child's attendance/izin record -->
            <div
              v-if="mode === 'wali' && selectedEvent.isAttendanceLayer && selectedEvent.attendanceMeta?.santriId"
              class="kal-detail-actions"
            >
              <router-link
                :to="`/wali/santri/${selectedEvent.attendanceMeta.santriId}/progres`"
                class="kal-btn kal-btn-primary"
                @click="closeDetail"
              >
                Lihat Riwayat &amp; Materi
              </router-link>
              <router-link
                :to="`/wali/santri/${selectedEvent.attendanceMeta.santriId}/izin`"
                class="kal-btn kal-btn-ghost"
                @click="closeDetail"
              >
                Kelola Izin
              </router-link>
            </div>

            <p v-else-if="selectedEvent.isSystemLayer" class="kal-sys-hint">
              Agenda ini tampil otomatis dari
              <strong>
                {{
                  selectedEvent.source === "activity"
                    ? "menu Kegiatan / Munaqosyah"
                    : "pengaturan Hari Libur sistem"
                }}
              </strong>
              agar tidak perlu input dua kali.
            </p>

            <!-- Admin / Guru Action Strip -->
            <div v-if="mode === 'staff' && !selectedEvent.isSystemLayer" class="kal-detail-actions">
              <template v-if="isAdmin && selectedEvent.status === 'proposed'">
                <button
                  type="button"
                  class="kal-btn kal-btn-primary"
                  :disabled="busyAction"
                  @click="approveProposal(selectedEvent)"
                >
                  {{ selectedEvent.startDate ? "Tetapkan Resmi" : "Terima (Tentatif)" }}
                </button>
                <button
                  type="button"
                  class="kal-btn kal-btn-danger-outline"
                  :disabled="busyAction"
                  @click="rejectProposal(selectedEvent)"
                >
                  Tolak Usulan
                </button>
              </template>

              <button
                v-if="canEditEvent(selectedEvent)"
                type="button"
                class="kal-btn kal-btn-ghost"
                :disabled="busyAction"
                @click="openEditFromDetail(selectedEvent)"
              >
                Edit
              </button>

              <button
                v-if="canDeleteEvent(selectedEvent)"
                type="button"
                class="kal-btn kal-btn-danger-outline"
                :disabled="busyAction"
                @click="confirmDeleteEvent(selectedEvent)"
              >
                Hapus
              </button>
            </div>

            <!-- Internal Preparation Notes / Discussion (Staff Only) -->
            <section v-if="mode === 'staff' && !selectedEvent.isSystemLayer" class="kal-notes-section">
              <h3 class="kal-notes-title">
                Catatan Persiapan &amp; Diskusi Asatidz ({{ (selectedEvent.notes || []).length }})
              </h3>
              <p class="kal-notes-sub">Hanya terlihat oleh Admin &amp; Guru (tidak tampil untuk publik/wali).</p>

              <ul v-if="(selectedEvent.notes || []).length" class="kal-notes-list">
                <li v-for="n in selectedEvent.notes" :key="n.id" class="kal-note-item">
                  <div class="kal-note-head">
                    <strong>{{ n.byName }}</strong>
                    <span class="kal-note-time">{{ formatNoteTime(n.createdAt) }}</span>
                    <button
                      v-if="isAdmin || n.byUid === currentUserUid"
                      type="button"
                      class="kal-note-del"
                      aria-label="Hapus catatan"
                      @click="handleDeleteNote(selectedEvent.id, n.id)"
                    >
                      Hapus
                    </button>
                  </div>
                  <p class="kal-note-text">{{ n.text }}</p>
                </li>
              </ul>
              <p v-else class="kal-notes-empty">Belum ada catatan persiapan untuk agenda ini.</p>

              <form class="kal-note-form" @submit.prevent="handleAddNote">
                <textarea
                  v-model="newNoteText"
                  rows="2"
                  maxlength="600"
                  class="kal-input kal-textarea"
                  placeholder="Tulis catatan persiapan panitia, pembagian tugas, atau masukan tanggal..."
                ></textarea>
                <div class="kal-note-form-foot">
                  <button
                    type="submit"
                    class="kal-btn kal-btn-primary"
                    :disabled="submittingNote || newNoteText.trim().length < 2"
                  >
                    {{ submittingNote ? "Menyimpan..." : "Kirim Catatan" }}
                  </button>
                </div>
              </form>
            </section>
          </div>
        </section>
      </div>
    </Teleport>

    <!-- MODAL 2: Form Tambah / Usulkan / Edit Agenda (Staff Only) -->
    <Teleport to="body">
      <div
        v-if="showFormModal"
        class="kal-overlay"
        @click.self="closeFormModal"
        @keydown.esc.stop="closeFormModal"
      >
        <section
          class="kal-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="kal-form-title"
        >
          <header class="kal-modal-head">
            <h2 id="kal-form-title" class="kal-modal-title">
              {{
                editingId
                  ? "Edit Agenda Kalender"
                  : isAdmin
                    ? "Tambah Agenda Kalender TPQ"
                    : "Usulkan Agenda Kalender TPQ"
              }}
            </h2>
            <button type="button" class="kal-close-btn" aria-label="Tutup" @click="closeFormModal">×</button>
          </header>

          <form class="kal-modal-body kal-form" @submit.prevent="submitForm">
            <p v-if="!isAdmin" class="kal-guru-hint">
              Usulan Antum akan langsung mengirim kabar WhatsApp ke Admin/Koordinator TPQ untuk ditinjau dan ditetapkan.
            </p>

            <div class="kal-field">
              <label for="kal-f-title">Judul Agenda *</label>
              <input
                id="kal-f-title"
                v-model="form.title"
                type="text"
                maxlength="140"
                required
                class="kal-input"
                placeholder="Contoh: Peringatan Isra' Mi'raj 1448 H"
              />
            </div>

            <div class="kal-form-row">
              <div class="kal-field">
                <label for="kal-f-cat">Kategori *</label>
                <select id="kal-f-cat" v-model="form.category" class="kal-input" @change="onCategoryChange">
                  <option v-for="(meta, key) in CATEGORY_META" :key="key" :value="key">
                    {{ meta.label }}
                  </option>
                </select>
              </div>

              <div class="kal-field">
                <label for="kal-f-vis">Visibilitas</label>
                <select
                  id="kal-f-vis"
                  v-model="form.visibility"
                  class="kal-input"
                  :disabled="form.category === 'internal'"
                >
                  <option value="public">Publik (Web + Wali + Staff)</option>
                  <option value="wali">Khusus Wali Santri &amp; Staff</option>
                  <option value="internal">Internal Asatidz Saja</option>
                </select>
              </div>
            </div>

            <div class="kal-field">
              <label>Ketepatan Tanggal</label>
              <div class="kal-seg">
                <button
                  type="button"
                  class="kal-seg-btn"
                  :class="{ 'is-active': form.dateMode === 'exact' }"
                  @click="form.dateMode = 'exact'"
                >
                  Tanggal Pasti
                </button>
                <button
                  type="button"
                  class="kal-seg-btn"
                  :class="{ 'is-active': form.dateMode === 'tentative' }"
                  @click="form.dateMode = 'tentative'"
                >
                  Tanggal Menyusul (Per Bulan)
                </button>
              </div>
            </div>

            <div v-if="form.dateMode === 'exact'" class="kal-form-row">
              <div class="kal-field">
                <label for="kal-f-start">Tanggal Mulai *</label>
                <input id="kal-f-start" v-model="form.startDate" type="date" required class="kal-input" />
              </div>
              <div class="kal-field">
                <label for="kal-f-end">Tanggal Selesai (opsional)</label>
                <input id="kal-f-end" v-model="form.endDate" type="date" :min="form.startDate || undefined" class="kal-input" />
              </div>
            </div>

            <div v-else class="kal-field">
              <label for="kal-f-month">Perkiraan Bulan *</label>
              <input id="kal-f-month" v-model="form.targetMonth" type="month" required class="kal-input" />
            </div>

            <div class="kal-form-row">
              <div class="kal-field">
                <label for="kal-f-impact">Dampak ke KBM</label>
                <select id="kal-f-impact" v-model="form.kbmImpact" class="kal-input">
                  <option value="normal">Berjalan Normal</option>
                  <option value="libur">Libur Mengaji</option>
                  <option value="pengganti">Penyesuaian Jadwal</option>
                </select>
              </div>

              <div v-if="isAdmin" class="kal-field">
                <label for="kal-f-status">Status Penetapan</label>
                <select id="kal-f-status" v-model="form.status" class="kal-input">
                  <option value="confirmed" :disabled="form.dateMode !== 'exact'">Resmi / Ditetapkan</option>
                  <option value="tentative">Tentatif (Menyusul)</option>
                  <option value="postponed">Ditunda</option>
                  <option value="cancelled">Dibatalkan</option>
                  <option value="proposed">Usulan Guru</option>
                </select>
              </div>
            </div>

            <div class="kal-checks">
              <label v-if="isAdmin && form.dateMode === 'exact'" class="kal-check-row">
                <input v-model="form.markAsHoliday" type="checkbox" />
                <span>Sinkronkan tanggal ini ke <strong>Hari Libur TPQ</strong> (otomatis di Absensi, KBM, &amp; LPJ)</span>
              </label>

              <label class="kal-check-row">
                <input v-model="form.remindH3" type="checkbox" />
                <span>Kirim <strong>pengingat WhatsApp otomatis H-3</strong> ke asatidz saat agenda sudah resmi</span>
              </label>
            </div>

            <div class="kal-field">
              <label for="kal-f-desc">Keterangan / Detail Agenda</label>
              <textarea
                id="kal-f-desc"
                v-model="form.description"
                rows="3"
                maxlength="1000"
                class="kal-input kal-textarea"
                placeholder="Catatan singkat agenda untuk wali santri atau pengurus..."
              ></textarea>
            </div>

            <footer class="kal-form-foot">
              <button type="button" class="kal-btn kal-btn-ghost" @click="closeFormModal">Batal</button>
              <button type="submit" class="kal-btn kal-btn-primary" :disabled="savingForm">
                {{
                  savingForm
                    ? "Menyimpan..."
                    : editingId
                      ? "Simpan Perubahan"
                      : isAdmin
                        ? "Simpan Agenda"
                        : "Kirim Usulan"
                }}
              </button>
            </footer>
          </form>
        </section>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import api from "@/services/api";
import { useAuthStore } from "@/stores/auth";
import { useToast } from "@/composables/useToast";
import { useDialog } from "@/composables/useDialog";
import PageSkeleton from "@/components/PageSkeleton.vue";
import {
  CATEGORY_META,
  KALENDER_LEGEND,
  KALENDER_YEARS,
  KBM_IMPACT_META,
  MONTH_NAMES_ID,
  SHORT_MONTHS_ID,
  STATUS_META,
  VISIBILITY_META,
  WEEKDAY_LABELS_ID,
  buildMonthGrid,
  defaultKalenderYear,
  eventsOnDate,
  filterKalenderEvents,
  formatBadgeDate,
  groupEventsByMonth,
  toAttendanceCalendarEvent,
} from "@/utils/kalenderHelpers";

const props = defineProps({
  mode: {
    type: String,
    default: "public",
    validator: (v) => ["public", "wali", "staff"].includes(v),
  },
  initialYear: {
    type: Number,
    default: () => defaultKalenderYear(),
  },
  year: {
    type: Number,
    default: null,
  },
  hidePageHeader: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["update:year"]);

const logoUrl = new URL("@/assets/logo-sm.png", import.meta.url).href;
const authStore = useAuthStore();
const toast = useToast();
const { ask } = useDialog();

const isAdmin = computed(() => authStore.isAdmin);
const currentUserUid = computed(() => authStore.user?.uid || "");

const activeYear = ref(props.year ?? props.initialYear);
const loading = ref(true);
const loadError = ref("");
const legendText = ref(KALENDER_LEGEND);
const events = ref([]);
const waliChildren = ref([]);
const waliAttendance = ref([]);
const selectedChildId = ref("all");
const showIzinSakitAlfa = ref(true);
const showHadir = ref(false);
const classAssignments = ref([]);
const summary = ref({});

const semester = ref("all");
const category = ref("all");
const statusFilter = ref("all");
const showNationalHolidays = ref(true);
const searchQuery = ref("");
const viewMode = ref("list");
const selectedMonthIdx = ref(0);
const selectedDateStr = ref("");
const showClassPanel = ref(true);

const seeding = ref(false);
const busyAction = ref(false);
const selectedEvent = ref(null);
const newNoteText = ref("");
const submittingNote = ref(false);

const showFormModal = ref(false);
const editingId = ref(null);
const savingForm = ref(false);

const form = reactive({
  title: "",
  category: "kbm",
  visibility: "public",
  dateMode: "exact",
  startDate: "",
  endDate: "",
  targetMonth: `${defaultKalenderYear()}-01`,
  kbmImpact: "normal",
  status: "confirmed",
  markAsHoliday: false,
  remindH3: false,
  description: "",
});

const visibleCategoryKeys = computed(() => {
  const keys = Object.keys(CATEGORY_META);
  return props.mode === "staff" ? keys : keys.filter((k) => k !== "internal");
});

const waliScopedAttendance = computed(() => {
  if (props.mode !== "wali") return [];
  return waliAttendance.value.filter(
    (a) => selectedChildId.value === "all" || a.santriId === selectedChildId.value,
  );
});

const waliFilteredStats = computed(() => {
  const rows = waliScopedAttendance.value;
  return {
    izinSakit: rows.filter((a) => a.status === "izin" || a.status === "sakit").length,
    alfa: rows.filter((a) => a.status === "alfa").length,
    hadir: rows.filter((a) => a.status === "hadir").length,
  };
});

const combinedCalendarEvents = computed(() => {
  if (props.mode !== "wali" || !waliScopedAttendance.value.length) {
    return events.value;
  }
  const attEvents = waliScopedAttendance.value
    .filter((a) => {
      if (a.status === "hadir") return showHadir.value || category.value === "kehadiran";
      return showIzinSakitAlfa.value || category.value === "kehadiran";
    })
    .map(toAttendanceCalendarEvent);

  return [...events.value, ...attEvents].sort((a, b) => {
    const ka = a.startDate ? `${a.startDate}__${a.isAttendanceLayer ? "1" : "0"}` : `${a.targetMonth || "9999-99"}-99__2`;
    const kb = b.startDate ? `${b.startDate}__${b.isAttendanceLayer ? "1" : "0"}` : `${b.targetMonth || "9999-99"}-99__2`;
    return ka.localeCompare(kb);
  });
});

const filteredEvents = computed(() =>
  filterKalenderEvents(combinedCalendarEvents.value, {
    semester: semester.value,
    category: category.value,
    statusFilter: statusFilter.value,
    showNationalHolidays: showNationalHolidays.value,
    query: searchQuery.value,
  }),
);

const groupedMonths = computed(() => groupEventsByMonth(filteredEvents.value));

const hasActiveFilters = computed(
  () =>
    semester.value !== "all" ||
    category.value !== "all" ||
    statusFilter.value !== "all" ||
    !showNationalHolidays.value ||
    searchQuery.value.trim().length > 0,
);

const currentMonthCells = computed(() => buildMonthGrid(activeYear.value, selectedMonthIdx.value));

const currentMonthKey = computed(
  () => `${activeYear.value}-${String(selectedMonthIdx.value + 1).padStart(2, "0")}`,
);

const currentMonthTentative = computed(() =>
  filteredEvents.value.filter(
    (ev) => !ev.startDate && ev.targetMonth === currentMonthKey.value,
  ),
);

const selectedDayEvents = computed(() =>
  selectedDateStr.value ? eventsOnDate(filteredEvents.value, selectedDateStr.value) : [],
);

const selectedDayLabel = computed(() => {
  if (!selectedDateStr.value || !/^\d{4}-\d{2}-\d{2}$/.test(selectedDateStr.value)) return "";
  const [y, m, d] = selectedDateStr.value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dayNames = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  return `${dayNames[dt.getUTCDay()]}, ${d} ${MONTH_NAMES_ID[m - 1]} ${y}`;
});

function selectDayCell(dateStr) {
  selectedDateStr.value = dateStr;
}

function autoPickDefaultDayInMonth() {
  const mk = currentMonthKey.value;
  const firstDated = filteredEvents.value.find((ev) => ev.startDate && ev.startDate.startsWith(mk));
  selectedDateStr.value = firstDated ? firstDated.startDate : `${mk}-01`;
}

const printedAtLabel = computed(() =>
  new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }),
);

function monthHasEvent(monthIdx) {
  const mk = `${activeYear.value}-${String(monthIdx + 1).padStart(2, "0")}`;
  return filteredEvents.value.some((ev) => ev.targetMonth === mk);
}

function dayHasHoliday(dateStr) {
  return eventsOnDate(filteredEvents.value, dateStr).some(
    (ev) => ev.category === "libur" || ev.kbmImpact === "libur",
  );
}

function stepMonth(delta) {
  let next = selectedMonthIdx.value + delta;
  if (next < 0) next = 11;
  if (next > 11) next = 0;
  selectedMonthIdx.value = next;
}

function endpointForMode() {
  if (props.mode === "staff") return "/kalender/staff";
  if (props.mode === "wali") return "/kalender/wali";
  return "/kalender/public";
}

async function fetchCalendar() {
  loading.value = true;
  loadError.value = "";
  try {
    const { data } = await api.get(endpointForMode(), {
      params: { year: activeYear.value },
    });
    legendText.value = data?.legend || KALENDER_LEGEND;
    events.value = Array.isArray(data?.events) ? data.events : [];
    waliChildren.value = Array.isArray(data?.children) ? data.children : [];
    waliAttendance.value = Array.isArray(data?.attendance) ? data.attendance : [];
    classAssignments.value = Array.isArray(data?.classAssignments)
      ? data.classAssignments
      : [];
    summary.value = data?.summary || {};
    if (selectedEvent.value) {
      const fresh = events.value.find((e) => e.id === selectedEvent.value.id);
      selectedEvent.value = fresh || null;
    }
  } catch (err) {
    loadError.value =
      err?.response?.data?.error || "Gagal memuat Kalender TPQ. Silakan coba lagi.";
  } finally {
    loading.value = false;
  }
}

function selectYear(year) {
  if (activeYear.value === year) return;
  activeYear.value = year;
  selectedMonthIdx.value = 0;
  emit("update:year", year);
}

function resetFilters() {
  semester.value = "all";
  category.value = "all";
  statusFilter.value = "all";
  showNationalHolidays.value = true;
  searchQuery.value = "";
}

function toggleProposalFilter() {
  statusFilter.value = statusFilter.value === "proposed" ? "all" : "proposed";
  if (statusFilter.value === "proposed") {
    category.value = "all";
    semester.value = "all";
  }
}

function printCalendar() {
  window.print();
}

function openDetail(ev) {
  selectedEvent.value = ev;
  newNoteText.value = "";
}

function closeDetail() {
  selectedEvent.value = null;
  newNoteText.value = "";
}

function canEditEvent(ev) {
  if (!ev || ev.isSystemLayer) return false;
  if (isAdmin.value) return true;
  return ev.status === "proposed" && ev.createdByUid === currentUserUid.value;
}

function canDeleteEvent(ev) {
  if (!ev || ev.isSystemLayer) return false;
  if (isAdmin.value) return true;
  return ev.status === "proposed" && ev.createdByUid === currentUserUid.value;
}

function onCategoryChange() {
  if (form.category === "internal") {
    form.visibility = "internal";
  }
  if (form.category === "libur") {
    form.kbmImpact = "libur";
  }
}

function openCreateForm(preset = {}) {
  editingId.value = null;
  form.title = "";
  form.category = "kbm";
  form.visibility = "public";
  form.dateMode = preset.startDate ? "exact" : "exact";
  form.startDate = preset.startDate || "";
  form.endDate = "";
  form.targetMonth = `${activeYear.value}-${String(selectedMonthIdx.value + 1).padStart(2, "0")}`;
  form.kbmImpact = "normal";
  form.status = isAdmin.value ? "confirmed" : "proposed";
  form.markAsHoliday = false;
  form.remindH3 = false;
  form.description = "";
  showFormModal.value = true;
}

function openEditFromDetail(ev) {
  editingId.value = ev.id;
  form.title = ev.title || "";
  form.category = ev.category || "kbm";
  form.visibility = ev.visibility || "public";
  form.dateMode = ev.startDate ? "exact" : "tentative";
  form.startDate = ev.startDate || "";
  form.endDate = ev.endDate || "";
  form.targetMonth = ev.targetMonth || `${activeYear.value}-01`;
  form.kbmImpact = ev.kbmImpact || "normal";
  form.status = ev.status || "confirmed";
  form.markAsHoliday = Boolean(ev.markAsHoliday);
  form.remindH3 = Boolean(ev.remindH3);
  form.description = ev.description || "";
  selectedEvent.value = null;
  showFormModal.value = true;
}

function closeFormModal() {
  showFormModal.value = false;
  editingId.value = null;
}

async function submitForm() {
  if (savingForm.value) return;
  savingForm.value = true;
  try {
    const payload = {
      title: form.title.trim(),
      category: form.category,
      visibility: form.category === "internal" ? "internal" : form.visibility,
      startDate: form.dateMode === "exact" ? form.startDate || null : null,
      endDate: form.dateMode === "exact" ? form.endDate || null : null,
      targetMonth:
        form.dateMode === "exact" && form.startDate
          ? form.startDate.slice(0, 7)
          : form.targetMonth,
      kbmImpact: form.kbmImpact,
      remindH3: form.remindH3,
      description: form.description.trim(),
    };

    if (isAdmin.value) {
      payload.status =
        form.dateMode !== "exact" && form.status === "confirmed"
          ? "tentative"
          : form.status;
      payload.markAsHoliday = form.dateMode === "exact" ? form.markAsHoliday : false;
    }

    if (editingId.value) {
      await api.patch(`/kalender/events/${editingId.value}`, payload);
      toast.success("Agenda berhasil diperbarui");
    } else {
      await api.post("/kalender/events", payload);
      toast.success(
        isAdmin.value
          ? "Agenda berhasil ditambahkan ke Kalender TPQ"
          : "Usulan agenda terkirim! Admin TPQ telah dikabari via WhatsApp.",
      );
    }

    closeFormModal();
    await fetchCalendar();
  } catch (err) {
    toast.error(err?.response?.data?.error || "Gagal menyimpan agenda");
  } finally {
    savingForm.value = false;
  }
}

async function approveProposal(ev) {
  const nextStatus = ev.startDate ? "confirmed" : "tentative";
  const ok = await ask({
    title: nextStatus === "confirmed" ? "Tetapkan agenda resmi?" : "Terima sebagai tentatif?",
    message: `Agenda "${ev.title}" akan ${
      nextStatus === "confirmed" ? "ditetapkan resmi" : "diterima dengan status tentatif"
    } dan guru pengusul dikabari lewat WhatsApp.`,
    confirmText: nextStatus === "confirmed" ? "Tetapkan Resmi" : "Terima Tentatif",
  });
  if (!ok) return;

  busyAction.value = true;
  try {
    await api.patch(`/kalender/events/${ev.id}`, { status: nextStatus });
    toast.success("Usulan agenda telah diproses & guru pengusul dikabari");
    await fetchCalendar();
  } catch (err) {
    toast.error(err?.response?.data?.error || "Gagal menetapkan agenda");
  } finally {
    busyAction.value = false;
  }
}

async function rejectProposal(ev) {
  const reason = await ask({
    title: "Tolak / batalkan usulan?",
    message: `Usulan "${ev.title}" akan ditandai dibatalkan dan guru pengusul diberi kabar.`,
    tone: "danger",
    confirmText: "Batalkan Usulan",
    input: {
      label: "Catatan untuk guru (opsional)",
      placeholder: "Contoh: Jadwal bentrok dengan kegiatan yayasan",
      maxlength: 160,
    },
  });
  if (reason === null) return;

  busyAction.value = true;
  try {
    await api.patch(`/kalender/events/${ev.id}`, {
      status: "cancelled",
      statusNote: reason,
    });
    toast.info("Usulan agenda dibatalkan & guru pengusul dikabari");
    await fetchCalendar();
  } catch (err) {
    toast.error(err?.response?.data?.error || "Gagal membatalkan usulan");
  } finally {
    busyAction.value = false;
  }
}

async function confirmDeleteEvent(ev) {
  const ok = await ask({
    title: "Hapus agenda ini?",
    message: `Agenda "${ev.title}" akan dihapus permanen dari Kalender TPQ.`,
    tone: "danger",
    confirmText: "Hapus Agenda",
  });
  if (!ok) return;

  busyAction.value = true;
  try {
    await api.delete(`/kalender/events/${ev.id}`);
    toast.success("Agenda berhasil dihapus");
    closeDetail();
    await fetchCalendar();
  } catch (err) {
    toast.error(err?.response?.data?.error || "Gagal menghapus agenda");
  } finally {
    busyAction.value = false;
  }
}

async function handleAddNote() {
  if (!selectedEvent.value || submittingNote.value) return;
  const text = newNoteText.value.trim();
  if (text.length < 2) return;
  submittingNote.value = true;
  try {
    await api.post(`/kalender/events/${selectedEvent.value.id}/notes`, { text });
    newNoteText.value = "";
    await fetchCalendar();
  } catch (err) {
    toast.error(err?.response?.data?.error || "Gagal mengirim catatan");
  } finally {
    submittingNote.value = false;
  }
}

async function handleDeleteNote(eventId, noteId) {
  const ok = await ask({
    title: "Hapus catatan ini?",
    message: "Catatan persiapan akan dihapus dari agenda.",
    tone: "danger",
    confirmText: "Hapus",
  });
  if (!ok) return;
  try {
    await api.delete(`/kalender/events/${eventId}/notes/${noteId}`);
    await fetchCalendar();
  } catch (err) {
    toast.error(err?.response?.data?.error || "Gagal menghapus catatan");
  }
}

async function handleSeed2027() {
  const ok = await ask({
    title: "Muat draf Kalender TPQ 2027?",
    message:
      "Sistem akan menambahkan 13 draf agenda awal tahun 2027 (Masuk Aktif 6 Jan, Pekan Ujian 11–15 Jan, Rapor, PHBI, Munaqosyah, hingga Rakor Proker 2028) secara aman tanpa duplikasi.",
    confirmText: "Muat Draf 2027",
  });
  if (!ok) return;

  seeding.value = true;
  try {
    const { data } = await api.post("/kalender/seed-2027");
    toast.success(`Berhasil memuat ${data.created} agenda draf 2027`);
    await fetchCalendar();
  } catch (err) {
    toast.error(err?.response?.data?.error || "Gagal memuat draf 2027");
  } finally {
    seeding.value = false;
  }
}

function formatNoteTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

watch(
  () => props.year,
  (nextYear) => {
    if (nextYear && nextYear !== activeYear.value) {
      activeYear.value = nextYear;
      selectedMonthIdx.value = 0;
    }
  },
);

watch([activeYear, selectedMonthIdx, filteredEvents], () => {
  if (!selectedDateStr.value || !selectedDateStr.value.startsWith(currentMonthKey.value)) {
    autoPickDefaultDayInMonth();
  }
});

watch(activeYear, () => {
  fetchCalendar();
});

onMounted(() => {
  if (typeof window !== "undefined" && window.innerWidth < 640) {
    showClassPanel.value = false;
  }
  fetchCalendar();
});
</script>

<style scoped>
.kal-root {
  max-width: 1120px;
  margin-inline: auto;
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
  color: #0b2e21;
}

/* Header */
.kal-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
}

.kal-head-main {
  min-width: 0;
  flex: 1 1 320px;
}

.kal-title {
  margin: 0;
  font-size: clamp(1.45rem, 2.5vw, 1.9rem);
  font-weight: 800;
  letter-spacing: -0.025em;
  color: #053323;
  line-height: 1.2;
}

.kal-subtitle {
  margin: 0.35rem 0 0;
  font-size: 0.92rem;
  line-height: 1.5;
  color: #3f5c50;
  max-width: 64ch;
}

.kal-head-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem;
}

.kal-year-switch {
  display: inline-flex;
  padding: 3px;
  background: #edf3ef;
  border: 1px solid #d4e2da;
  border-radius: 0.75rem;
  font-variant-numeric: tabular-nums;
}

.kal-year-btn {
  border: 0;
  background: transparent;
  color: #2f5143;
  font-weight: 700;
  font-size: 0.85rem;
  padding: 0.42rem 0.78rem;
  border-radius: 0.55rem;
  cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease;
}

.kal-year-btn.is-active {
  background: #064e3b;
  color: #fff;
  box-shadow: 0 2px 6px rgba(6, 78, 59, 0.22);
}

/* Buttons */
.kal-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.42rem;
  min-height: 38px;
  padding: 0.48rem 0.92rem;
  border-radius: 0.72rem;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  border: 1px solid transparent;
  transition: background 0.16s ease, border-color 0.16s ease, transform 0.12s ease;
  white-space: nowrap;
}

.kal-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.kal-btn-primary {
  background: #064e3b;
  color: #fff;
}

.kal-btn-primary:hover:not(:disabled) {
  background: #053d2e;
}

.kal-btn-gold {
  background: #fef3c7;
  color: #78350f;
  border-color: #f59e0b;
}

.kal-btn-gold:hover:not(:disabled) {
  background: #fde68a;
}

.kal-btn-ghost {
  background: #fff;
  color: #164433;
  border-color: #cde0d6;
}

.kal-btn-ghost:hover:not(:disabled) {
  background: #f3f8f5;
}

.kal-btn-danger-outline {
  background: #fff;
  color: #9f1239;
  border-color: #fecdd3;
}

.kal-btn-danger-outline:hover:not(:disabled) {
  background: #fff1f2;
}

/* Proposal Alert */
.kal-proposal-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.8rem 1rem;
  border-radius: 0.9rem;
  background: #fffbeb;
  border: 1px solid #f5d08a;
  color: #78350f;
  font-size: 0.88rem;
}

.kal-proposal-bar-text {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.kal-proposal-bar-btn {
  border: 1px solid #d97706;
  background: #fff;
  color: #92400e;
  font-weight: 700;
  font-size: 0.8rem;
  padding: 0.36rem 0.78rem;
  border-radius: 0.6rem;
  cursor: pointer;
}

/* Legend */
.kal-legend {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  padding: 0.8rem 1rem;
  border-radius: 0.9rem;
  background: #f5faf7;
  border: 1px solid #d2e6dc;
  color: #194d3a;
  font-size: 0.86rem;
  line-height: 1.48;
}

.kal-legend p {
  margin: 0;
}

.kal-legend-icon {
  flex-shrink: 0;
  margin-top: 2px;
  color: #0f766e;
}

/* Class Assignments Strip */
.kal-classes-panel {
  background: #fff;
  border: 1px solid #dce8e1;
  border-radius: 1rem;
  overflow: hidden;
}

.kal-classes-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.85rem 1rem;
  border: 0;
  background: #fbfdfb;
  color: #0b3928;
  cursor: pointer;
  text-align: left;
}

.kal-classes-toggle-left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
}

.kal-classes-note {
  font-size: 0.76rem;
  color: #527366;
  font-weight: 500;
}

.kal-chevron {
  flex-shrink: 0;
  transition: transform 0.2s ease;
}

.kal-chevron.is-open {
  transform: rotate(180deg);
}

.kal-classes-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.55rem;
  padding: 0.85rem 1rem 1rem;
  border-top: 1px solid #e7f0eb;
}

@media (min-width: 640px) {
  .kal-classes-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (min-width: 1024px) {
  .kal-classes-grid {
    grid-template-columns: repeat(7, minmax(0, 1fr));
  }
}

.kal-class-item {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0.55rem 0.7rem;
  border-radius: 0.65rem;
  background: #f7faf8;
  border: 1px solid #e3eee8;
}

.kal-class-label {
  font-size: 0.73rem;
  font-weight: 800;
  color: #065f46;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.kal-class-teachers {
  font-size: 0.8rem;
  font-weight: 600;
  color: #1e3d31;
  line-height: 1.3;
}

/* Wali Personal Attendance Bar */
.kal-wali-bar {
  background: #ffffff;
  border: 1px solid #cce3d8;
  border-radius: 1rem;
  padding: 0.85rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.kal-wali-bar-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.kal-wali-bar-title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem;
  font-size: 0.88rem;
  color: #053323;
}

.kal-wali-counts {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.kal-wcount {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.16rem 0.52rem;
  border-radius: 999px;
  font-variant-numeric: tabular-nums;
}

.kal-wcount.tone-sky {
  background: #e0f2fe;
  color: #075985;
}
.kal-wcount.tone-rose {
  background: #ffe4e6;
  color: #9f1239;
}
.kal-wcount.tone-emerald {
  background: #dcfce7;
  color: #166534;
}

.kal-wali-izin-link {
  font-size: 0.82rem;
  font-weight: 800;
  color: #065f46;
  text-decoration: none;
}

.kal-wali-izin-link:hover {
  text-decoration: underline;
}

.kal-wali-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
}

.kal-wali-kids {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.kal-wali-toggles {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.85rem;
}

.kal-toggle-inline {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.8rem;
  font-weight: 600;
  color: #24483a;
  cursor: pointer;
}

/* Toolbar */
.kal-toolbar {
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  padding: 0.9rem 1rem;
  background: #fff;
  border: 1px solid #dce8e1;
  border-radius: 1rem;
}

.kal-toolbar-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
}

.kal-toolbar-right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem;
  flex: 1 1 260px;
  justify-content: flex-end;
}

.kal-seg {
  display: inline-flex;
  padding: 3px;
  background: #eef4f0;
  border-radius: 0.7rem;
  border: 1px solid #d7e5dd;
}

.kal-seg-btn {
  border: 0;
  background: transparent;
  color: #35584a;
  font-size: 0.8rem;
  font-weight: 700;
  padding: 0.38rem 0.72rem;
  border-radius: 0.52rem;
  cursor: pointer;
  white-space: nowrap;
}

.kal-seg-btn.is-active {
  background: #fff;
  color: #053323;
  box-shadow: 0 1px 4px rgba(5, 51, 35, 0.12);
}

.kal-search-wrap {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0 0.7rem;
  height: 36px;
  border-radius: 0.7rem;
  border: 1px solid #cde0d6;
  background: #fbfdfb;
  color: #537366;
  flex: 1 1 180px;
  max-width: 260px;
}

.kal-search-input {
  width: 100%;
  border: 0;
  background: transparent;
  font-size: 0.85rem;
  color: #0b2e21;
  outline: none;
}

.kal-filter-pills {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  overflow-x: auto;
  padding-bottom: 2px;
  scrollbar-width: thin;
}

.kal-pill-btn {
  flex-shrink: 0;
  border: 1px solid #d4e3db;
  background: #f8fbf9;
  color: #2c4e41;
  font-size: 0.78rem;
  font-weight: 700;
  padding: 0.34rem 0.72rem;
  border-radius: 999px;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.kal-pill-btn.is-active {
  background: #064e3b;
  border-color: #064e3b;
  color: #fff;
}

.kal-toggle-holiday {
  flex-shrink: 0;
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.8rem;
  font-weight: 600;
  color: #36574a;
  cursor: pointer;
  padding-left: 0.4rem;
}

/* List View */
.kal-months-stack {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.kal-month-block {
  background: #fff;
  border: 1px solid #dce8e1;
  border-radius: 1rem;
  overflow: hidden;
}

.kal-month-block-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.8rem 1.05rem;
  background: #f5faf7;
  border-bottom: 1px solid #e0ece5;
}

.kal-month-block-head h2 {
  margin: 0;
  font-size: 1rem;
  font-weight: 800;
  color: #053323;
}

.kal-month-count {
  font-size: 0.76rem;
  font-weight: 700;
  color: #3c6555;
  background: #e5f1eb;
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  font-variant-numeric: tabular-nums;
}

.kal-agenda-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.kal-agenda-item {
  display: flex;
  align-items: flex-start;
  gap: 0.85rem;
  padding: 0.9rem 1.05rem;
  border-bottom: 1px solid #edf3ef;
  cursor: pointer;
  transition: background 0.14s ease;
}

.kal-agenda-item:last-child {
  border-bottom: 0;
}

.kal-agenda-item:hover {
  background: #f9fcfa;
}

.kal-agenda-item.is-proposed {
  background: #fffdf5;
}

.kal-agenda-item.is-cancelled {
  opacity: 0.65;
}

.kal-agenda-item.is-holiday-sys {
  background: #fffafa;
}

.kal-date-box {
  flex-shrink: 0;
  width: 62px;
  padding: 0.45rem 0.3rem;
  border-radius: 0.75rem;
  text-align: center;
  border: 1px solid #d5e6dc;
  background: #f3f9f6;
  font-variant-numeric: tabular-nums;
}

.kal-date-main {
  display: block;
  font-size: 0.92rem;
  font-weight: 800;
  line-height: 1.15;
  color: #064e3b;
}

.kal-date-sub {
  display: block;
  margin-top: 2px;
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #46685b;
}

.kal-date-box.tone-amber {
  background: #fffbeb;
  border-color: #fde68a;
}
.kal-date-box.tone-amber .kal-date-main {
  color: #92400e;
}

.kal-date-box.tone-rose {
  background: #fff1f2;
  border-color: #fecdd3;
}
.kal-date-box.tone-rose .kal-date-main {
  color: #9f1239;
}

.kal-date-box.tone-indigo {
  background: #eef2ff;
  border-color: #c7d2fe;
}
.kal-date-box.tone-indigo .kal-date-main {
  color: #3730a3;
}

.kal-date-box.tone-teal {
  background: #f0fdfa;
  border-color: #99f6e4;
}
.kal-date-box.tone-teal .kal-date-main {
  color: #115e59;
}

.kal-date-box.tone-sky {
  background: #f0f9ff;
  border-color: #bae6fd;
}
.kal-date-box.tone-sky .kal-date-main {
  color: #075985;
}

.kal-date-box.tone-slate {
  background: #f8fafc;
  border-color: #cbd5e1;
}
.kal-date-box.tone-slate .kal-date-main {
  color: #334155;
}

.kal-agenda-body {
  min-width: 0;
  flex: 1;
}

.kal-agenda-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem 0.7rem;
}

.kal-agenda-title {
  margin: 0;
  font-size: 0.96rem;
  font-weight: 800;
  color: #092c1f;
  line-height: 1.3;
}

.kal-agenda-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.kal-badge {
  display: inline-flex;
  align-items: center;
  font-size: 0.71rem;
  font-weight: 700;
  padding: 0.16rem 0.52rem;
  border-radius: 999px;
  border: 1px solid transparent;
  white-space: nowrap;
}

.kal-badge.tone-emerald {
  background: #ecfdf5;
  color: #065f46;
  border-color: #a7f3d0;
}
.kal-badge.tone-amber {
  background: #fffbeb;
  color: #92400e;
  border-color: #fde68a;
}
.kal-badge.tone-indigo {
  background: #eef2ff;
  color: #3730a3;
  border-color: #c7d2fe;
}
.kal-badge.tone-teal {
  background: #f0fdfa;
  color: #115e59;
  border-color: #99f6e4;
}
.kal-badge.tone-rose {
  background: #fff1f2;
  color: #9f1239;
  border-color: #fecdd3;
}
.kal-badge.tone-sky {
  background: #f0f9ff;
  color: #075985;
  border-color: #bae6fd;
}
.kal-badge.tone-orange {
  background: #fff7ed;
  color: #9a3412;
  border-color: #fed7aa;
}
.kal-badge.tone-slate {
  background: #f1f5f9;
  color: #334155;
  border-color: #cbd5e1;
}

.kal-agenda-desc {
  margin: 0.32rem 0 0;
  font-size: 0.85rem;
  line-height: 1.48;
  color: #3c584c;
}

.kal-agenda-meta {
  margin-top: 0.38rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  font-size: 0.76rem;
  color: #597669;
  font-weight: 600;
}

.kal-meta-h3 {
  color: #0f766e;
}

.kal-meta-notes {
  color: #92400e;
}

/* Monthly Grid View */
.kal-month-view {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.kal-month-strip {
  display: flex;
  gap: 0.35rem;
  overflow-x: auto;
  padding-bottom: 4px;
}

.kal-month-tab {
  position: relative;
  flex: 1 0 58px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 0.5rem 0.4rem;
  border-radius: 0.7rem;
  border: 1px solid #d6e4dc;
  background: #fff;
  color: #2f5143;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
}

.kal-month-tab.is-active {
  background: #064e3b;
  border-color: #064e3b;
  color: #fff;
}

.kal-month-dot {
  width: 5px;
  height: 5px;
  border-radius: 999px;
  background: #d97706;
}

.kal-month-tab.is-active .kal-month-dot {
  background: #fcd34d;
}

.kal-grid-card {
  background: #fff;
  border: 1px solid #dce8e1;
  border-radius: 1rem;
  overflow: hidden;
}

.kal-grid-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.8rem 1rem;
  background: #f5faf7;
  border-bottom: 1px solid #e0ece5;
}

.kal-grid-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 800;
  color: #053323;
}

.kal-icon-btn {
  width: 34px;
  height: 34px;
  border-radius: 0.6rem;
  border: 1px solid #cde0d6;
  background: #fff;
  color: #0b3928;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.kal-weekdays {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  background: #fafdfb;
  border-bottom: 1px solid #e6f0ea;
}

.kal-weekday {
  text-align: center;
  padding: 0.45rem 0.25rem;
  font-size: 0.74rem;
  font-weight: 800;
  color: #46685b;
}

.kal-weekday.is-sunday {
  color: #be123c;
}

.kal-days-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
}

.kal-day-cell {
  min-height: 86px;
  padding: 0.35rem;
  border-right: 1px solid #edf3ef;
  border-bottom: 1px solid #edf3ef;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  transition: background 0.14s ease, box-shadow 0.14s ease;
}

.kal-day-cell:nth-child(7n) {
  border-right: 0;
}

.kal-day-cell.is-empty {
  background: #fbfcfb;
}

.kal-day-cell.is-weekend {
  background: #f8faf9;
}

.kal-day-cell.is-sunday .kal-day-num {
  color: #be123c;
}

.kal-day-cell.is-holiday {
  background: #fff5f5;
}

.kal-day-dots {
  display: none;
}

.kal-mobile-day-panel {
  display: none;
}

.kal-btn-xs {
  min-height: 30px;
  padding: 0.25rem 0.65rem;
  font-size: 0.76rem;
}

.kal-tentative-title {
  font-weight: 700;
  flex: 1 1 160px;
}

.kal-day-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.kal-day-num {
  font-size: 0.78rem;
  font-weight: 700;
  color: #1c3f32;
  font-variant-numeric: tabular-nums;
}

.kal-day-cell.is-holiday .kal-day-num {
  color: #be123c;
}

.kal-day-add {
  width: 20px;
  height: 20px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: #547568;
  font-weight: 700;
  cursor: pointer;
  opacity: 0.55;
}

.kal-day-cell:hover .kal-day-add {
  opacity: 1;
  background: #e5f1eb;
  color: #064e3b;
}

.kal-day-chips {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.kal-day-chip {
  width: 100%;
  border: 0;
  text-align: left;
  font-size: 0.69rem;
  font-weight: 700;
  padding: 2px 5px;
  border-radius: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
  background: #e6f6ef;
  color: #065f46;
}

.kal-day-chip.tone-amber {
  background: #fef3c7;
  color: #92400e;
}
.kal-day-chip.tone-rose {
  background: #ffe4e6;
  color: #9f1239;
}
.kal-day-chip.tone-teal {
  background: #ccfbf1;
  color: #115e59;
}
.kal-day-chip.tone-indigo {
  background: #e0e7ff;
  color: #3730a3;
}
.kal-day-chip.tone-sky {
  background: #e0f2fe;
  color: #075985;
}
.kal-day-chip.tone-slate {
  background: #e2e8f0;
  color: #334155;
}

.kal-day-more {
  font-size: 0.67rem;
  color: #557266;
  font-weight: 700;
  padding-left: 3px;
}

.kal-month-tentative {
  padding: 0.9rem 1rem;
  border-top: 1px solid #e0ece5;
  background: #fafdfb;
}

.kal-month-tentative h3 {
  margin: 0 0 0.55rem;
  font-size: 0.84rem;
  font-weight: 800;
  color: #21493b;
}

.kal-tentative-list {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.kal-tentative-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0.55rem 0.75rem;
  border-radius: 0.65rem;
  border: 1px solid #dce8e1;
  background: #fff;
  color: #0b2e21;
  font-size: 0.84rem;
  cursor: pointer;
  text-align: left;
}

/* Empty & Error */
.kal-empty,
.kal-error-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.55rem;
  padding: 2.5rem 1.25rem;
  background: #fff;
  border: 1px solid #dce8e1;
  border-radius: 1rem;
  color: #46675b;
}

.kal-empty-title {
  margin: 0;
  font-weight: 800;
  color: #0b3928;
}

.kal-empty-sub {
  margin: 0;
  font-size: 0.86rem;
  max-width: 46ch;
}

.kal-empty-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.45rem;
}

/* Modals (strictly below DialogHost z-index 1000005) */
.kal-overlay {
  position: fixed;
  inset: 0;
  z-index: 9992;
  background: rgba(3, 29, 20, 0.58);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 0;
}

@media (min-width: 640px) {
  .kal-overlay {
    align-items: center;
    padding: 1rem;
  }
}

.kal-modal {
  width: 100%;
  max-width: 580px;
  max-height: 92dvh;
  background: #fff;
  border-radius: 1.15rem 1.15rem 0 0;
  box-shadow: 0 22px 50px rgba(3, 29, 20, 0.28);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

@media (min-width: 640px) {
  .kal-modal {
    border-radius: 1.15rem;
  }
}

.kal-modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 1rem 1.15rem;
  border-bottom: 1px solid #e5efe9;
  background: #fafdfb;
}

.kal-modal-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  margin-bottom: 0.35rem;
}

.kal-modal-title {
  margin: 0;
  font-size: 1.08rem;
  font-weight: 800;
  color: #053323;
  line-height: 1.3;
}

.kal-close-btn {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: 0.65rem;
  border: 1px solid #d5e4dc;
  background: #fff;
  color: #21493b;
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;
}

.kal-modal-body {
  padding: 1rem 1.15rem calc(1.2rem + env(safe-area-inset-bottom));
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}

.kal-detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.65rem;
  margin: 0;
  padding: 0.75rem;
  border-radius: 0.8rem;
  background: #f6faf8;
  border: 1px solid #e1ede6;
}

.kal-detail-grid dt {
  font-size: 0.72rem;
  font-weight: 700;
  color: #547568;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.kal-detail-grid dd {
  margin: 0.15rem 0 0;
  font-size: 0.86rem;
  font-weight: 700;
  color: #0b2e21;
}

.kal-detail-desc {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.55;
  color: #28473b;
  white-space: pre-line;
}

.kal-sys-hint {
  margin: 0;
  padding: 0.7rem 0.85rem;
  border-radius: 0.75rem;
  background: #f1f5f9;
  color: #334155;
  font-size: 0.82rem;
}

.kal-detail-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding-top: 0.25rem;
}

/* Internal Notes */
.kal-notes-section {
  border-top: 1px solid #e6f0ea;
  padding-top: 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.kal-notes-title {
  margin: 0;
  font-size: 0.9rem;
  font-weight: 800;
  color: #053323;
}

.kal-notes-sub {
  margin: 0;
  font-size: 0.76rem;
  color: #58786b;
}

.kal-notes-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.kal-note-item {
  padding: 0.65rem 0.8rem;
  border-radius: 0.75rem;
  background: #f8fbf9;
  border: 1px solid #e1ede6;
}

.kal-note-head {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.78rem;
  color: #164433;
}

.kal-note-time {
  color: #648276;
  font-size: 0.73rem;
}

.kal-note-del {
  margin-left: auto;
  border: 0;
  background: transparent;
  color: #be123c;
  font-size: 0.74rem;
  font-weight: 700;
  cursor: pointer;
}

.kal-note-text {
  margin: 0.3rem 0 0;
  font-size: 0.85rem;
  line-height: 1.45;
  color: #1f3d32;
  white-space: pre-line;
}

.kal-notes-empty {
  margin: 0;
  font-size: 0.82rem;
  color: #648276;
}

.kal-note-form {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: 0.25rem;
}

.kal-note-form-foot {
  display: flex;
  justify-content: flex-end;
}

/* Form */
.kal-guru-hint {
  margin: 0;
  padding: 0.7rem 0.85rem;
  border-radius: 0.75rem;
  background: #fffbeb;
  border: 1px solid #fde68a;
  color: #78350f;
  font-size: 0.82rem;
}

.kal-form-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.75rem;
}

@media (min-width: 520px) {
  .kal-form-row {
    grid-template-columns: 1fr 1fr;
  }
}

.kal-field {
  display: flex;
  flex-direction: column;
  gap: 0.32rem;
}

.kal-field label {
  font-size: 0.8rem;
  font-weight: 700;
  color: #1d4637;
}

.kal-input {
  width: 100%;
  padding: 0.55rem 0.75rem;
  border-radius: 0.7rem;
  border: 1px solid #c6dcd1;
  background: #fff;
  color: #0b2e21;
  font-size: 0.88rem;
  font-family: inherit;
}

.kal-input:focus {
  outline: 2px solid #10b981;
  outline-offset: 1px;
  border-color: #059669;
}

.kal-textarea {
  resize: vertical;
  min-height: 68px;
}

.kal-checks {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  padding: 0.75rem;
  border-radius: 0.75rem;
  background: #f6faf8;
  border: 1px solid #e1ede6;
}

.kal-check-row {
  display: flex;
  align-items: flex-start;
  gap: 0.55rem;
  font-size: 0.83rem;
  line-height: 1.4;
  color: #1c4435;
  cursor: pointer;
}

.kal-check-row input {
  margin-top: 3px;
}

.kal-form-foot {
  display: flex;
  justify-content: flex-end;
  gap: 0.55rem;
  padding-top: 0.4rem;
  border-top: 1px solid #e6f0ea;
}

/* Print-only elements hidden on screen */
.kal-print-kop,
.kal-print-subhead,
.kal-print-foot {
  display: none;
}

.print-only-list {
  display: none;
}

@media (max-width: 639px) {
  .kal-hide-xs {
    display: none;
  }

  .kal-toolbar {
    padding: 0.75rem;
  }

  .kal-toolbar-top {
    flex-direction: column;
    align-items: stretch;
  }

  .kal-toolbar-right {
    justify-content: space-between;
  }

  .kal-search-wrap {
    max-width: none;
  }

  .kal-day-cell {
    min-height: 52px;
    padding: 0.32rem 0.2rem;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
  }

  .kal-day-cell.is-empty {
    cursor: default;
  }

  .kal-day-cell.is-selected {
    box-shadow: inset 0 0 0 2px #065f46;
    background: #eef8f3;
  }

  .kal-day-top {
    justify-content: center;
    width: 100%;
  }

  .kal-day-add,
  .kal-day-chips {
    display: none;
  }

  .kal-day-dots {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    flex-wrap: wrap;
    min-height: 8px;
  }

  .kal-day-dot {
    width: 6px;
    height: 6px;
    border-radius: 999px;
    background: #059669;
  }

  .kal-day-dot.tone-amber {
    background: #d97706;
  }
  .kal-day-dot.tone-rose {
    background: #e11d48;
  }
  .kal-day-dot.tone-teal {
    background: #0d9488;
  }
  .kal-day-dot.tone-indigo {
    background: #4f46e5;
  }
  .kal-day-dot.tone-sky {
    background: #0284c7;
  }
  .kal-day-dot.tone-slate {
    background: #64748b;
  }

  .kal-mobile-day-panel {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    padding: 0.85rem 0.9rem;
    border-top: 1px solid #e0ece5;
    background: #f9fcfa;
  }

  .kal-mobile-day-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .kal-mobile-day-head h3 {
    margin: 0;
    font-size: 0.86rem;
    font-weight: 800;
    color: #053323;
  }

  .kal-mobile-day-empty {
    margin: 0;
    font-size: 0.8rem;
    color: #5b786c;
  }

  .kal-agenda-item {
    padding: 0.78rem 0.85rem;
    gap: 0.7rem;
  }

  .kal-date-box {
    width: 54px;
    padding: 0.38rem 0.2rem;
  }
}

/* A4 Portrait Print Styling */
@media print {
  @page {
    size: A4 portrait;
    margin: 12mm;
  }

  .no-print {
    display: none !important;
  }

  .print-only-list {
    display: block !important;
  }

  .kal-root {
    max-width: none;
    gap: 0.75rem;
    color: #000;
  }

  .kal-print-kop {
    display: block;
  }

  .kal-print-kop-row {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .kal-print-logo {
    width: 50px;
    height: 50px;
    object-fit: contain;
  }

  .kal-print-org {
    margin: 0;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: #064e3b;
  }

  .kal-print-title {
    margin: 2px 0;
    font-size: 16px;
    font-weight: 800;
    color: #000;
  }

  .kal-print-addr {
    margin: 0;
    font-size: 10px;
    color: #374151;
  }

  .kal-print-rule {
    margin-top: 8px;
    border-top: 2px solid #064e3b;
    border-bottom: 1px solid #b47b16;
    height: 3px;
  }

  .kal-print-subhead {
    display: block;
    margin: 0;
    padding: 6px 10px;
    font-size: 11px;
    font-weight: 800;
    background: #f3f7f5;
    border-bottom: 1px solid #cbd5e1;
  }

  .kal-classes-grid {
    display: grid !important;
    grid-template-columns: repeat(7, 1fr) !important;
    padding: 6px 8px;
    gap: 4px;
  }

  .kal-class-item {
    padding: 4px;
    border: 1px solid #cbd5e1;
  }

  .kal-legend {
    padding: 6px 10px;
    font-size: 10.5px;
    border: 1px solid #94a3b8;
    background: #f8fafc;
  }

  .kal-month-block {
    break-inside: avoid;
    border: 1px solid #94a3b8;
    border-radius: 6px;
  }

  .kal-month-block-head {
    padding: 5px 10px;
    background: #f1f5f9;
  }

  .kal-agenda-item {
    padding: 6px 10px;
    break-inside: avoid;
  }

  .kal-print-foot {
    display: flex;
    justify-content: space-between;
    margin-top: 8px;
    padding-top: 6px;
    border-top: 1px solid #cbd5e1;
    font-size: 9.5px;
    color: #475569;
  }

  .kal-print-foot p {
    margin: 0;
  }
}
</style>
