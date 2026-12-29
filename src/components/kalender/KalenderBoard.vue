<template>
  <div class="kal-root" :class="[`is-${mode}`]">
    <!-- ==================== PRINT-ONLY 1-PAGE A4 LANDSCAPE MASTER SHEET ==================== -->
    <section class="kal-print-sheet" aria-hidden="true">
      <!-- Kop + Effective Days KPIs -->
      <header class="kp-head">
        <div class="kp-brand">
          <img :src="logoUrl" alt="TPQ Amanah" class="kp-logo" />
          <div>
            <p class="kp-org">TAMAN PENDIDIKAN AL-QUR'AN (TPQ) AMANAH SAWOTRATAP</p>
            <h1 class="kp-title">Kalender Pendidikan &amp; Agenda TPQ Amanah Tahun {{ activeYear }}</h1>
            <p class="kp-addr">
              Jl. Kertanegara No. 20, Sawotratap, Kec. Gedangan, Kab. Sidoarjo &middot; NSPQ 411235151939 &middot; 5 Hari Mengaji (Senin–Jumat)
            </p>
          </div>
        </div>

        <div class="kp-kpis">
          <div class="kp-kpi">
            <span>Smt 1 (Jan–Jun)</span>
            <strong>{{ printMatrix.heSemester1 }} hari</strong>
          </div>
          <div class="kp-kpi">
            <span>Smt 2 (Jul–Des)</span>
            <strong>{{ printMatrix.heSemester2 }} hari</strong>
          </div>
          <div class="kp-kpi is-total">
            <span>Hari Efektif {{ activeYear }}</span>
            <strong>{{ printMatrix.heTotal }} hari</strong>
          </div>
        </div>
      </header>

      <div class="kp-rule"></div>

      <!-- 12 Months × 31 Days Matrix -->
      <table class="kp-matrix">
        <thead>
          <tr>
            <th class="kp-col-month">Bulan</th>
            <th v-for="d in 31" :key="`th-${d}`" class="kp-col-day">{{ d }}</th>
            <th class="kp-col-he" title="Hari Efektif KBM">HE</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="m in printMatrix.months"
            :key="m.monthKey"
            :class="{ 'kp-smt-split': m.index === 6 }"
          >
            <th class="kp-month-cell">
              <span>{{ m.name }}</span>
              <span v-if="m.hasTentative" class="kp-tent-dot" title="Ada agenda tentatif">•</span>
            </th>
            <td
              v-for="c in m.cells"
              :key="`${m.monthKey}-${c.day}`"
              class="kp-cell"
              :class="`t-${c.tone}`"
            >
              <template v-if="c.valid">
                <span v-if="c.code" class="kp-code">{{ c.code }}</span>
                <span v-else-if="c.isEffective" class="kp-eff-dot">·</span>
              </template>
            </td>
            <td class="kp-he-cell">{{ m.effectiveDays }}</td>
          </tr>
        </tbody>
      </table>

      <!-- Bottom 3-Column Reference & Sign-Off Area -->
      <div class="kp-bottom">
        <!-- Col 1: Legend & Live Class Assignments -->
        <div class="kp-col kp-col-left">
          <div class="kp-box">
            <h2 class="kp-box-title">Keterangan Warna &amp; Kode</h2>
            <div class="kp-legend-grid">
              <span><i class="kp-sw t-effective">·</i> Hari KBM Efektif</span>
              <span><i class="kp-sw t-weekend"></i> Akhir Pekan</span>
              <span><i class="kp-sw t-rose">L</i> Libur Nasional / TPQ</span>
              <span><i class="kp-sw t-amber">U</i> Ujian / Munaqosyah</span>
              <span><i class="kp-sw t-teal">P</i> PHBI &amp; Keagamaan</span>
              <span><i class="kp-sw t-emerald">M</i> Masuk Aktif KBM</span>
              <span><i class="kp-sw t-indigo">R</i> Rapor &amp; Evaluasi</span>
              <span><i class="kp-sw t-sky">B</i> Pendaftaran (PSB)</span>
              <span v-if="mode === 'staff'"><i class="kp-sw t-slate">I</i> Internal Asatidz</span>
              <span><i class="kp-tent-dot-swatch">•</i> Ada agenda tentatif</span>
            </div>
            <p class="kp-note-flex">{{ legendText }}</p>
          </div>

          <div v-if="classAssignments.length" class="kp-box">
            <h2 class="kp-box-title">Pengampu Jilid &amp; Marhalah</h2>
            <div class="kp-guru-grid">
              <div v-for="cls in classAssignments" :key="`p-cls-${cls.classId}`" class="kp-guru-row">
                <strong>{{ cls.label }}</strong>
                <span>{{ cls.teachers.length ? cls.teachers.join(", ") : "Menyusul" }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Col 2: Concise Agenda TPQ + Libur Nasional/TPQ -->
        <div class="kp-col kp-col-mid">
          <div class="kp-box kp-box-fill">
            <h2 class="kp-box-title">Agenda TPQ Tahun {{ activeYear }}</h2>
            <ul v-if="printMatrix.tpqAgendas.length" class="kp-agenda-cols">
              <li v-for="ev in printMatrix.tpqAgendas.slice(0, 18)" :key="`p-ag-${ev.id}`">
                <strong class="kp-ag-when">{{ compactPrintWhen(ev) }}</strong>
                <span class="kp-ag-title">{{ ev.title }}</span>
                <em v-if="ev.status === 'tentative'" class="kp-ag-tag">(Tentatif)</em>
              </li>
            </ul>
            <p v-else class="kp-empty-line">Belum ada agenda TPQ terjadwal untuk tahun {{ activeYear }}.</p>

            <h2 class="kp-box-title kp-sub-mt">Hari Libur Nasional &amp; Libur TPQ</h2>
            <ul v-if="printMatrix.holidays.length" class="kp-holiday-cols">
              <li v-for="hl in printMatrix.holidays.slice(0, 24)" :key="`p-hl-${hl.id}`">
                <strong>{{ compactPrintWhen(hl) }}</strong> · {{ hl.title }}
              </li>
            </ul>
            <p v-else class="kp-empty-line">Tidak ada hari libur tercatat.</p>

            <template v-if="mode === 'wali' && printMatrix.attendanceNotes.length">
              <h2 class="kp-box-title kp-sub-mt">Catatan Izin / Sakit / Alfa Ananda</h2>
              <ul class="kp-holiday-cols">
                <li v-for="att in printMatrix.attendanceNotes.slice(0, 8)" :key="`p-att-${att.id}`">
                  <strong>{{ compactPrintWhen(att) }}</strong> · {{ att.title }}
                </li>
              </ul>
            </template>
          </div>
        </div>

        <!-- Col 3: Schedule + Kepala TPQ Sign-off -->
        <div class="kp-col kp-col-right">
          <div class="kp-box">
            <h2 class="kp-box-title">Jadwal Mengaji Rutin</h2>
            <ul class="kp-sched">
              <li><strong>Sesi Sore:</strong> 15:30–17:00 WIB</li>
              <li><strong>Sesi Malam:</strong> 18:00–19:30 WIB</li>
              <li><strong>Sen–Rab &amp; Jum:</strong> At-Tartil</li>
              <li><strong>Kamis Malam:</strong> Yasin &amp; Tahlil</li>
            </ul>
          </div>

          <div class="kp-sign-box">
            <p class="kp-sign-place">Sidoarjo, {{ printedAtLabel }}</p>
            <p class="kp-sign-role">Mengetahui, Kepala TPQ Amanah</p>
            <div class="kp-sign-area">
              <svg
                v-if="mode === 'staff' && kepalaInfo?.signature?.d"
                class="kp-sign-svg"
                :viewBox="`0 0 ${kepalaInfo.signature.w || 300} ${kepalaInfo.signature.h || 150}`"
                aria-label="Tanda tangan Kepala TPQ Amanah"
              >
                <path
                  :d="kepalaInfo.signature.d"
                  fill="none"
                  stroke="#0b2e21"
                  stroke-width="2.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </div>
            <p class="kp-sign-name">( {{ kepalaInfo?.name || "Ustadz Riski" }} )</p>
          </div>
        </div>
      </div>

      <footer class="kp-foot">
        <span>tpqamanahsawotratap.com/kalender</span>
        <span>Kalender Pendidikan &amp; Agenda TPQ Amanah Sawotratap Tahun {{ activeYear }}</span>
      </footer>
    </section>

    <!-- ==================== INTERACTIVE SCREEN UI ==================== -->
    <div class="kal-screen-ui no-print">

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

        <div class="kal-head-cta-row">
          <button
            v-if="mode === 'staff'"
            type="button"
            class="kal-btn kal-btn-primary kal-head-primary"
            @click="openCreateForm()"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>{{ isAdmin ? "Tambah Agenda" : "Usulkan Agenda" }}</span>
          </button>

          <button
            v-if="mode === 'staff'"
            type="button"
            class="kal-btn kal-btn-ghost kal-btn-icon-xs"
            title="Salin ringkasan agenda untuk grup WhatsApp"
            aria-label="Salin ringkasan info WhatsApp"
            @click="copyWaSummary"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            <span class="kal-hide-xs">Salin Info WA</span>
          </button>

          <button
            type="button"
            class="kal-btn kal-btn-ghost kal-btn-icon-xs"
            title="Cetak Kalender A4"
            aria-label="Cetak Kalender A4"
            @click="printCalendar"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            <span class="kal-hide-xs">Cetak A4</span>
          </button>
        </div>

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
      </div>
    </section>

    <!-- Pending Guru Proposals Alert (Staff Only — 1 tap opens Proposal Review Sheet immediately!) -->
    <button
      v-if="mode === 'staff' && !loading && pendingProposalsList.length > 0"
      type="button"
      class="kal-proposal-bar no-print"
      @click="openProposalSheet"
    >
      <span class="kal-proposal-bar-text">
        <span class="kal-proposal-dot" aria-hidden="true"></span>
        <span>
          <strong>{{ pendingProposalsList.length }} usulan guru</strong> menunggu penetapan admin
        </span>
      </span>
      <span class="kal-proposal-bar-cta">
        Lihat Usulan
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><polyline points="9 18 15 12 9 6" /></svg>
      </span>
    </button>

    <!-- Loading Skeleton -->
    <PageSkeleton v-if="loading" :stats="0" :rows="6" label="Memuat Kalender TPQ" />

    <!-- Error State -->
    <div v-else-if="loadError" class="kal-error-box no-print" role="alert">
      <p>{{ loadError }}</p>
      <button type="button" class="kal-btn kal-btn-primary" @click="fetchCalendar">Coba Lagi</button>
    </div>

    <template v-else>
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
              Semua ({{ semesterCounts.all }})
            </button>
            <button
              type="button"
              class="kal-seg-btn"
              :class="{ 'is-active': semester === '1' }"
              @click="semester = '1'"
            >
              Smt 1 <span class="kal-hide-xs">(Jan–Jun)</span> ({{ semesterCounts.smt1 }})
            </button>
            <button
              type="button"
              class="kal-seg-btn"
              :class="{ 'is-active': semester === '2' }"
              @click="semester = '2'"
            >
              Smt 2 <span class="kal-hide-xs">(Jul–Des)</span> ({{ semesterCounts.smt2 }})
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
            :title="CATEGORY_META[catKey].desc"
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

        <p v-if="category !== 'all' && CATEGORY_META[category]?.desc" class="kal-cat-hint">
          <strong>{{ CATEGORY_META[category].label }}:</strong> {{ CATEGORY_META[category].desc }}
        </p>

        <div v-if="hasActiveFilters" class="kal-active-filter-bar" role="status">
          <span>
            Filter aktif: <strong>{{ activeFilterSummary }}</strong> &middot; {{ filteredEvents.length }} agenda
          </span>
          <button type="button" class="kal-active-reset" @click="resetFilters">Reset</button>
        </div>
      </section>

      <!-- VIEW 1: Monthly Grid View (Hidden in Print; Print always prints structured List) -->
      <section v-if="viewMode === 'month'" class="kal-month-view no-print">
        <div class="kal-month-strip" role="tablist" aria-label="Pilih bulan">
          <button
            v-for="mIdx in visibleMonthIndices"
            :key="SHORT_MONTHS_ID[mIdx]"
            type="button"
            role="tab"
            :aria-selected="selectedMonthIdx === mIdx"
            class="kal-month-tab"
            :class="{ 'is-active': selectedMonthIdx === mIdx, 'has-events': monthHasEvent(mIdx) }"
            @click="selectedMonthIdx = mIdx"
          >
            <span>{{ SHORT_MONTHS_ID[mIdx] }}</span>
            <span v-if="monthHasEvent(mIdx)" class="kal-month-dot" aria-hidden="true"></span>
          </button>
        </div>

        <div class="kal-grid-card">
          <div class="kal-grid-header">
            <button type="button" class="kal-icon-btn" aria-label="Bulan sebelumnya" @click="stepMonth(-1)">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="15 18 9 12 15 6" /></svg>
            </button>
            <div class="kal-grid-title-wrap">
              <h2 class="kal-grid-title">{{ MONTH_NAMES_ID[selectedMonthIdx] }} {{ activeYear }}</h2>
              <button type="button" class="kal-today-btn" @click="jumpToToday">Hari Ini</button>
            </div>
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
                'is-today': !cell.empty && cell.dateStr === todayIso,
                'is-sunday': !cell.empty && cell.isSunday,
                'is-weekend': !cell.empty && cell.isWeekend,
                'is-holiday': !cell.empty && dayHasHoliday(cell.dateStr),
                'has-proposed': !cell.empty && mode === 'staff' && dayHasProposed(cell.dateStr),
                'is-selected': !cell.empty && selectedDateStr === cell.dateStr,
                'has-day-events': !cell.empty && eventsOnDate(filteredEvents, cell.dateStr).length > 0,
              }"
              :role="cell.empty ? undefined : 'button'"
              :tabindex="cell.empty ? undefined : 0"
              :aria-label="cell.empty ? undefined : `Tanggal ${cell.day} ${MONTH_NAMES_ID[selectedMonthIdx]} ${activeYear}`"
              @click="!cell.empty && selectDayCell(cell.dateStr)"
              @keydown.enter.prevent="!cell.empty && selectDayCell(cell.dateStr)"
              @keydown.space.prevent="!cell.empty && selectDayCell(cell.dateStr)"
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
                    :class="[`tone-${ev.categoryTone || 'emerald'}`, { 'is-proposed': ev.status === 'proposed' }]"
                    :title="ev.status === 'proposed' ? `Usulan (belum resmi): ${ev.title}` : ev.title"
                    @click.stop="openDetail(ev)"
                  >
                    <template v-if="ev.status === 'proposed'">Usulan · </template>{{ ev.title }}
                  </button>
                  <span
                    v-if="eventsOnDate(filteredEvents, cell.dateStr).length > 3"
                    class="kal-day-more"
                  >
                    +{{ eventsOnDate(filteredEvents, cell.dateStr).length - 3 }} lagi
                  </span>
                </div>

                <!-- Mobile: clean color-coded indicator dots (hollow ring for unconfirmed guru proposals) -->
                <div
                  v-if="eventsOnDate(filteredEvents, cell.dateStr).length"
                  class="kal-day-dots"
                  aria-hidden="true"
                >
                  <span
                    v-for="ev in eventsOnDate(filteredEvents, cell.dateStr).slice(0, 4)"
                    :key="`dot-${ev.id}`"
                    class="kal-day-dot"
                    :class="[`tone-${ev.categoryTone || 'emerald'}`, { 'is-proposed': ev.status === 'proposed' }]"
                  ></span>
                </div>
              </template>
            </div>
          </div>

          <!-- Compact Color-Dot Legend (explains dots & abbreviations at a glance) -->
          <div class="kal-dot-legend" aria-label="Keterangan warna titik kalender">
            <span v-for="catKey in visibleCategoryKeys" :key="`leg-${catKey}`" class="kal-dot-legend-item">
              <i class="kal-dot-swatch" :class="`tone-${CATEGORY_META[catKey].tone}`" aria-hidden="true"></i>
              <span>{{ CATEGORY_META[catKey].short }}</span>
            </span>
            <span v-if="mode === 'staff'" class="kal-dot-legend-item">
              <i class="kal-dot-swatch is-proposed" aria-hidden="true"></i>
              <span>Usulan (belum resmi)</span>
            </span>
          </div>

          <p class="kal-grid-tap-tip">
            <template v-if="mode === 'staff'">
              Ketuk tanggal mana saja untuk langsung melihat agenda/usulan guru atau menambahkan kegiatan tanpa perlu gulir.
            </template>
            <template v-else>
              Ketuk tanggal mana saja untuk langsung melihat detail agenda pada hari tersebut.
            </template>
          </p>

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
                @keydown.space.prevent="openDetail(ev)"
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

      <!-- Supporting Reference Blocks (placed BELOW main calendar so agenda is immediately visible above the fold on mobile) -->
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

      <!-- Official Legend Note -->
      <div class="kal-legend" role="note">
        <svg class="kal-legend-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="16" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
        <p>{{ legendText }}</p>
      </div>
    </template>

    </div>

    <!-- MODAL 0B: Instant Proposal Review Sheet (Opens directly when tapping "Lihat Usulan" — zero scroll!) -->
    <Teleport to="body">
      <div
        v-if="proposalSheetOpen"
        class="kal-overlay"
        @click.self="closeProposalSheet"
        @keydown.esc.stop="closeProposalSheet"
      >
        <section
          class="kal-modal kal-day-sheet"
          role="dialog"
          aria-modal="true"
          aria-labelledby="kal-prop-sheet-title"
        >
          <span class="kal-sheet-handle" aria-hidden="true"></span>
          <header class="kal-modal-head">
            <div>
              <h2 id="kal-prop-sheet-title" class="kal-modal-title">
                Usulan Agenda Guru ({{ pendingProposalsList.length }})
              </h2>
              <p class="kal-ds-sub">
                {{
                  isAdmin
                    ? "Tinjau dan tetapkan langsung usulan kegiatan dari asatidz."
                    : "Daftar usulan yang masih menunggu penetapan Admin TPQ."
                }}
              </p>
            </div>
            <button type="button" class="kal-close-btn" aria-label="Tutup" @click="closeProposalSheet">×</button>
          </header>

          <div class="kal-modal-body">
            <div v-if="pendingProposalsList.length" class="kal-ds-list">
              <article
                v-for="ev in pendingProposalsList"
                :key="`prop-${ev.id}`"
                class="kal-ds-card is-proposed"
              >
                <div class="kal-ds-badges">
                  <span class="kal-badge" :class="`tone-${ev.categoryTone || 'amber'}`">
                    {{ CATEGORY_META[ev.category]?.short || ev.categoryLabel }}
                  </span>
                  <span class="kal-badge tone-amber">Usulan · Belum Resmi</span>
                  <span class="kal-badge tone-slate">{{ ev.whenLabel }}</span>
                </div>

                <h3 class="kal-ds-card-title">{{ ev.title }}</h3>
                <p class="kal-ds-meta">
                  Diusulkan oleh <strong>{{ ev.createdByName || "Asatidz" }}</strong>
                  <template v-if="ev.notes?.length"> · {{ ev.notes.length }} catatan diskusi</template>
                </p>
                <p v-if="ev.description" class="kal-ds-desc">{{ ev.description }}</p>

                <div class="kal-ds-card-actions">
                  <template v-if="isAdmin">
                    <button
                      type="button"
                      class="kal-btn kal-btn-primary kal-btn-xs"
                      :disabled="busyAction"
                      @click="approveProposal(ev)"
                    >
                      ✓ Tetapkan Resmi
                    </button>
                    <button
                      type="button"
                      class="kal-btn kal-btn-danger-outline kal-btn-xs"
                      :disabled="busyAction"
                      @click="rejectProposal(ev)"
                    >
                      Tolak
                    </button>
                  </template>
                  <button
                    type="button"
                    class="kal-btn kal-btn-ghost kal-btn-xs"
                    @click="openDetailFromProposalSheet(ev)"
                  >
                    Lihat &amp; Diskusi
                  </button>
                  <button
                    v-if="canEditEvent(ev)"
                    type="button"
                    class="kal-btn kal-btn-ghost kal-btn-xs"
                    :disabled="busyAction"
                    @click="openEditFromProposalSheet(ev)"
                  >
                    Edit
                  </button>
                  <button
                    v-if="canDeleteEvent(ev)"
                    type="button"
                    class="kal-btn kal-btn-danger-outline kal-btn-xs"
                    :disabled="busyAction"
                    @click="confirmDeleteEvent(ev)"
                  >
                    Hapus
                  </button>
                </div>
              </article>
            </div>

            <p v-else class="kal-ds-empty">
              Semua usulan agenda guru sudah selesai diproses.
            </p>

            <div v-if="pendingProposalsList.length" class="kal-prop-sheet-foot">
              <button
                type="button"
                class="kal-btn kal-btn-ghost kal-btn-sm kal-prop-filter-btn"
                @click="filterCalendarToProposals"
              >
                Saring di Daftar Kalender
              </button>
            </div>
          </div>
        </section>
      </div>
    </Teleport>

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

            <!-- Quick Utility Actions (ICS Calendar Export & WA Copy for non-internal events) -->
            <div
              v-if="!selectedEvent.isAttendanceLayer && (selectedEvent.startDate || selectedEvent.visibility !== 'internal')"
              class="kal-detail-utils"
            >
              <button
                v-if="selectedEvent.startDate"
                type="button"
                class="kal-btn kal-btn-ghost kal-btn-sm"
                @click="downloadEventIcs(selectedEvent)"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                  <path d="M12 14v4" />
                  <path d="m10 16 2 2 2-2" />
                </svg>
                <span>Simpan ke Kalender HP (.ics)</span>
              </button>
              <button
                v-if="selectedEvent.visibility !== 'internal' && selectedEvent.category !== 'internal'"
                type="button"
                class="kal-btn kal-btn-ghost kal-btn-sm"
                @click="copySingleEventWa(selectedEvent)"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <span>Salin Info WA</span>
              </button>
            </div>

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

    <!-- MODAL 0: Instant Day Sheet when tapping any date in Monthly Grid (Zero-scroll UX) -->
    <Teleport to="body">
      <div
        v-if="daySheetOpen && selectedDateStr"
        class="kal-overlay"
        @click.self="closeDaySheet"
        @keydown.esc.stop="closeDaySheet"
      >
        <section
          class="kal-modal kal-day-sheet"
          role="dialog"
          aria-modal="true"
          aria-labelledby="kal-day-sheet-title"
        >
          <span class="kal-sheet-handle" aria-hidden="true"></span>
          <header class="kal-modal-head">
            <div>
              <h2 id="kal-day-sheet-title" class="kal-modal-title">{{ selectedDayLabel }}</h2>
              <p class="kal-ds-sub">{{ selectedDayKbmHint }}</p>
            </div>
            <button type="button" class="kal-close-btn" aria-label="Tutup" @click="closeDaySheet">×</button>
          </header>

          <div class="kal-modal-body">
            <!-- Notice if colleague(s) already submitted unconfirmed proposal(s) on this date -->
            <div v-if="mode === 'staff' && daySheetProposals.length" class="kal-ds-proposal-alert" role="status">
              <span class="kal-ds-alert-dot" aria-hidden="true"></span>
              <p>
                <strong>Ada {{ daySheetProposals.length }} usulan guru (belum resmi)</strong> pada tanggal ini.
                <template v-if="isAdmin">
                  Anda bisa langsung menetapkan atau meninjau di bawah.
                </template>
                <template v-else>
                  Cek isinya dulu agar tidak dobel usulan — ketuk untuk melihat detail atau ikut catatan diskusi.
                </template>
              </p>
            </div>

            <!-- Existing agendas & proposals on this date -->
            <div v-if="daySheetEvents.length" class="kal-ds-list">
              <article
                v-for="ev in daySheetEvents"
                :key="`ds-${ev.id}`"
                class="kal-ds-card"
                :class="{ 'is-proposed': ev.status === 'proposed', 'is-holiday-sys': ev.category === 'libur' }"
              >
                <div class="kal-ds-card-top">
                  <div class="kal-ds-badges">
                    <span class="kal-badge" :class="`tone-${ev.categoryTone || 'emerald'}`">
                      {{ CATEGORY_META[ev.category]?.short || ev.categoryLabel }}
                    </span>
                    <span v-if="ev.status === 'proposed'" class="kal-badge tone-amber">
                      Usulan · Belum Resmi
                    </span>
                    <span v-else-if="ev.status !== 'confirmed'" class="kal-badge tone-slate">
                      {{ ev.statusLabel }}
                    </span>
                    <span v-else-if="mode === 'staff' && !ev.isSystemLayer" class="kal-badge tone-emerald">
                      Resmi
                    </span>
                  </div>
                </div>

                <h3 class="kal-ds-card-title">{{ ev.title }}</h3>

                <p v-if="ev.status === 'proposed' && ev.createdByName" class="kal-ds-meta">
                  Diusulkan oleh <strong>{{ ev.createdByName }}</strong>
                  <template v-if="ev.notes?.length"> · {{ ev.notes.length }} catatan diskusi</template>
                </p>
                <p v-else-if="ev.notes?.length && mode === 'staff'" class="kal-ds-meta">
                  {{ ev.notes.length }} catatan persiapan asatidz
                </p>

                <p v-if="ev.description" class="kal-ds-desc">{{ ev.description }}</p>

                <div class="kal-ds-card-actions">
                  <template v-if="mode === 'staff' && isAdmin && ev.status === 'proposed'">
                    <button
                      type="button"
                      class="kal-btn kal-btn-primary kal-btn-xs"
                      :disabled="busyAction"
                      @click="approveProposal(ev)"
                    >
                      ✓ Tetapkan Resmi
                    </button>
                    <button
                      type="button"
                      class="kal-btn kal-btn-danger-outline kal-btn-xs"
                      :disabled="busyAction"
                      @click="rejectProposal(ev)"
                    >
                      Tolak
                    </button>
                  </template>
                  <button
                    type="button"
                    class="kal-btn kal-btn-ghost kal-btn-xs"
                    @click="openDetailFromDaySheet(ev)"
                  >
                    {{
                      mode === "staff"
                        ? ev.status === "proposed"
                          ? "Lihat & Diskusi"
                          : "Detail & Catatan"
                        : "Lihat Detail"
                    }}
                  </button>
                  <button
                    v-if="mode === 'staff' && canEditEvent(ev)"
                    type="button"
                    class="kal-btn kal-btn-ghost kal-btn-xs"
                    :disabled="busyAction"
                    @click="openEditFromDaySheet(ev)"
                  >
                    Edit
                  </button>
                  <button
                    v-if="mode === 'staff' && canDeleteEvent(ev)"
                    type="button"
                    class="kal-btn kal-btn-danger-outline kal-btn-xs"
                    :disabled="busyAction"
                    @click="confirmDeleteEvent(ev)"
                  >
                    Hapus
                  </button>
                </div>
              </article>
            </div>

            <p v-else-if="mode !== 'staff'" class="kal-ds-empty">
              Tidak ada agenda khusus pada tanggal ini.
            </p>

            <!-- Staff Quick Action / Inline Composer (Auto-open on empty date, 1-tap toggle on non-empty date) -->
            <template v-if="mode === 'staff'">
              <button
                v-if="daySheetEvents.length && !showQuickComposer"
                type="button"
                class="kal-btn kal-btn-primary kal-ds-add-btn"
                @click="openQuickComposer()"
              >
                + {{ isAdmin ? "Tambah Agenda Lain di Tanggal Ini" : "Usulkan Agenda Lain di Tanggal Ini" }}
              </button>

              <form
                v-if="showQuickComposer"
                class="kal-quick-form"
                @submit.prevent="submitQuickForm"
              >
                <div class="kal-quick-head">
                  <h3>
                    {{
                      isAdmin
                        ? daySheetEvents.length
                          ? "Tambah Agenda Baru di Tanggal Ini"
                          : "Langsung Tambah Agenda Resmi"
                        : daySheetEvents.length
                          ? "Usulkan Agenda Lain di Tanggal Ini"
                          : "Langsung Usulkan Agenda"
                    }}
                  </h3>
                  <button
                    v-if="daySheetEvents.length"
                    type="button"
                    class="kal-quick-cancel"
                    @click="showQuickComposer = false"
                  >
                    Tutup form
                  </button>
                </div>

                <p v-if="!isAdmin" class="kal-quick-note">
                  Usulan akan tampil bertanda <strong>belum resmi</strong> agar guru lain tahu, dan otomatis mengabari semua asatidz &amp; admin lewat WhatsApp.
                </p>

                <div class="kal-field">
                  <label for="kal-q-title">Judul Kegiatan / Agenda *</label>
                  <input
                    id="kal-q-title"
                    v-model="quickForm.title"
                    type="text"
                    maxlength="140"
                    required
                    class="kal-input"
                    placeholder="Contoh: Peringatan Isra' Mi'raj 1448 H"
                  />
                </div>

                <div class="kal-field">
                  <label>Kategori</label>
                  <div class="kal-quick-cats">
                    <button
                      v-for="catKey in visibleCategoryKeys"
                      :key="`qcat-${catKey}`"
                      type="button"
                      class="kal-pill-btn kal-quick-cat-btn"
                      :class="[`tone-${CATEGORY_META[catKey].tone}`, { 'is-active': quickForm.category === catKey }]"
                      @click="selectQuickCategory(catKey)"
                    >
                      {{ CATEGORY_META[catKey].short }}
                    </button>
                  </div>
                </div>

                <div class="kal-field">
                  <label for="kal-q-desc">Keterangan Singkat (opsional)</label>
                  <textarea
                    id="kal-q-desc"
                    v-model="quickForm.description"
                    rows="2"
                    maxlength="1000"
                    class="kal-input kal-textarea"
                    placeholder="Catatan singkat waktu, peserta, atau usulan teknis..."
                  ></textarea>
                </div>

                <div class="kal-checks kal-quick-checks">
                  <label v-if="isAdmin" class="kal-check-row">
                    <input v-model="quickForm.markAsHoliday" type="checkbox" />
                    <span>Sinkronkan sebagai <strong>Hari Libur TPQ</strong></span>
                  </label>
                  <label class="kal-check-row">
                    <input v-model="quickForm.remindH3" type="checkbox" />
                    <span>Pengingat WhatsApp otomatis <strong>H-3</strong></span>
                  </label>
                </div>

                <div class="kal-quick-foot">
                  <button
                    type="button"
                    class="kal-btn kal-btn-ghost kal-btn-sm"
                    @click="expandQuickToFullForm"
                  >
                    Opsi lengkap ↗
                  </button>
                  <button
                    type="submit"
                    class="kal-btn kal-btn-primary kal-btn-sm"
                    :disabled="savingForm || quickForm.title.trim().length < 2"
                  >
                    {{
                      savingForm
                        ? "Menyimpan..."
                        : isAdmin
                          ? "Simpan Agenda"
                          : "Kirim Usulan"
                    }}
                  </button>
                </div>
              </form>
            </template>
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
              Usulan Antum akan langsung mengirim kabar WhatsApp ke semua asatidz &amp; admin TPQ agar bisa ikut berdiskusi dan segera ditetapkan.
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
import { computed, onActivated, onMounted, reactive, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import api from "@/services/api";
import { useAuthStore } from "@/stores/auth";
import { useToast } from "@/composables/useToast";
import { useDialog } from "@/composables/useDialog";
import { useKalenderProposals } from "@/composables/useKalenderProposals";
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
  buildAnnualPrintMatrix,
  buildEventIcs,
  buildKalenderWaSummary,
  buildMonthGrid,
  buildSingleEventWaText,
  defaultKalenderYear,
  eventsOnDate,
  filterKalenderEvents,
  formatBadgeDate,
  groupEventsByMonth,
  toAttendanceCalendarEvent,
  wibTodayIso,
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
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const toast = useToast();
const { ask } = useDialog();
const { refresh: refreshGlobalProposals } = useKalenderProposals();

const isAdmin = computed(() => authStore.isAdmin);
// Login via username/password returns `user.id`, while Firebase auth returns `user.uid`.
const currentUserUid = computed(() => String(authStore.user?.uid || authStore.user?.id || ""));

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
const kepalaInfo = ref({ name: "Ustadz Riski", signature: null });
const summary = ref({});

const semester = ref("all");
const category = ref("all");
const statusFilter = ref("all");
const showNationalHolidays = ref(true);
const searchQuery = ref("");
const viewMode = ref("list");
const todayIso = wibTodayIso();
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
const daySheetOpen = ref(false);
const showQuickComposer = ref(false);
const proposalSheetOpen = ref(false);

const quickForm = reactive({
  title: "",
  category: "phbi",
  description: "",
  markAsHoliday: false,
  remindH3: false,
});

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

const visibleMonthIndices = computed(() => {
  if (semester.value === "1") return [0, 1, 2, 3, 4, 5];
  if (semester.value === "2") return [6, 7, 8, 9, 10, 11];
  return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
});

const semesterCounts = computed(() => {
  const base = filterKalenderEvents(combinedCalendarEvents.value, {
    semester: "all",
    category: category.value,
    statusFilter: statusFilter.value,
    showNationalHolidays: showNationalHolidays.value,
    query: searchQuery.value,
  });
  return {
    all: base.length,
    smt1: base.filter((e) => e.semester === 1).length,
    smt2: base.filter((e) => e.semester === 2).length,
  };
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

const daySheetEvents = computed(() => {
  if (!selectedDateStr.value) return [];
  // Always read all active events on the tapped date (ignoring temporary category filter pills)
  // so staff NEVER misses an existing agenda or another teacher's proposal on that date.
  return eventsOnDate(
    combinedCalendarEvents.value.filter((ev) => ev && ev.status !== "cancelled"),
    selectedDateStr.value,
  );
});

const daySheetProposals = computed(() =>
  daySheetEvents.value.filter((ev) => ev.status === "proposed"),
);

const selectedDayLabel = computed(() => {
  if (!selectedDateStr.value || !/^\d{4}-\d{2}-\d{2}$/.test(selectedDateStr.value)) return "";
  const [y, m, d] = selectedDateStr.value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dayNames = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  return `${dayNames[dt.getUTCDay()]}, ${d} ${MONTH_NAMES_ID[m - 1]} ${y}`;
});

const selectedDayKbmHint = computed(() => {
  if (!selectedDateStr.value || !/^\d{4}-\d{2}-\d{2}$/.test(selectedDateStr.value)) return "";
  if (daySheetEvents.value.some((ev) => ev.category === "libur" || ev.kbmImpact === "libur")) {
    return "Hari Libur TPQ · KBM diliburkan.";
  }
  const [y, m, d] = selectedDateStr.value.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  if (dow === 0 || dow === 6) return "Akhir pekan · Tidak ada KBM rutin.";
  if (dow === 4) return "KBM Sore (15:30–17:00) · Kamis Malam: Yasin & Tahlil (18:00–19:30 WIB).";
  return "KBM At-Tartil rutin · Sore 15:30–17:00 & Malam 18:00–19:30 WIB.";
});

function resetQuickForm() {
  quickForm.title = "";
  quickForm.category = "kbm";
  quickForm.description = "";
  quickForm.markAsHoliday = false;
  quickForm.remindH3 = false;
}

function selectQuickCategory(catKey) {
  quickForm.category = catKey;
  if (catKey === "libur" && isAdmin.value) {
    quickForm.markAsHoliday = true;
  } else if (catKey !== "libur") {
    quickForm.markAsHoliday = false;
  }
}

function openQuickComposer() {
  resetQuickForm();
  showQuickComposer.value = true;
}

function selectDayCell(dateStr) {
  selectedDateStr.value = dateStr;
  resetQuickForm();
  // On empty dates for staff, open the quick composer immediately (1 tap total!);
  // On dates that already have agendas/proposals, show those first so staff sees them before adding.
  const existing = eventsOnDate(
    combinedCalendarEvents.value.filter((ev) => ev && ev.status !== "cancelled"),
    dateStr,
  );
  showQuickComposer.value = props.mode === "staff" && existing.length === 0;
  daySheetOpen.value = true;
}

function closeDaySheet() {
  daySheetOpen.value = false;
  showQuickComposer.value = false;
}

function openDetailFromDaySheet(ev) {
  daySheetOpen.value = false;
  showQuickComposer.value = false;
  openDetail(ev);
}

function openEditFromDaySheet(ev) {
  daySheetOpen.value = false;
  showQuickComposer.value = false;
  openEditFromDetail(ev);
}

function expandQuickToFullForm() {
  const dateStr = selectedDateStr.value;
  const preset = {
    startDate: dateStr,
    title: quickForm.title,
    category: quickForm.category,
    description: quickForm.description,
    markAsHoliday: quickForm.markAsHoliday,
    remindH3: quickForm.remindH3,
  };
  daySheetOpen.value = false;
  showQuickComposer.value = false;
  openCreateForm(preset);
}

async function submitQuickForm() {
  if (savingForm.value || !selectedDateStr.value) return;
  const title = quickForm.title.trim();
  if (title.length < 2) return;
  savingForm.value = true;
  try {
    const payload = {
      title,
      category: quickForm.category,
      visibility: quickForm.category === "internal" ? "internal" : "public",
      startDate: selectedDateStr.value,
      endDate: null,
      targetMonth: selectedDateStr.value.slice(0, 7),
      kbmImpact: quickForm.category === "libur" ? "libur" : "normal",
      remindH3: quickForm.remindH3,
      description: quickForm.description.trim(),
    };
    if (isAdmin.value) {
      payload.status = "confirmed";
      payload.markAsHoliday = quickForm.markAsHoliday;
    }

    await api.post("/kalender/events", payload);
    toast.success(
      isAdmin.value
        ? "Agenda resmi berhasil ditambahkan ke Kalender TPQ"
        : "Usulan agenda terkirim! Semua asatidz & admin TPQ telah dikabari via WhatsApp.",
    );
    resetQuickForm();
    showQuickComposer.value = false;
    await fetchCalendar();
    refreshGlobalProposals({ force: true });
  } catch (err) {
    toast.error(err?.response?.data?.error || "Gagal menyimpan agenda");
  } finally {
    savingForm.value = false;
  }
}

function dayHasProposed(dateStr) {
  return eventsOnDate(filteredEvents.value, dateStr).some((ev) => ev.status === "proposed");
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

const printMatrix = computed(() =>
  buildAnnualPrintMatrix(activeYear.value, combinedCalendarEvents.value),
);

function compactPrintWhen(ev) {
  if (ev?.startDate && /^\d{4}-\d{2}-\d{2}$/.test(ev.startDate)) {
    const sd = Number(ev.startDate.slice(8, 10));
    const sm = SHORT_MONTHS_ID[Number(ev.startDate.slice(5, 7)) - 1] || "";
    if (ev.endDate && /^\d{4}-\d{2}-\d{2}$/.test(ev.endDate) && ev.endDate > ev.startDate) {
      const ed = Number(ev.endDate.slice(8, 10));
      const em = SHORT_MONTHS_ID[Number(ev.endDate.slice(5, 7)) - 1] || "";
      return sm === em ? `${sd}–${ed} ${sm}` : `${sd} ${sm}–${ed} ${em}`;
    }
    return `${sd} ${sm}`;
  }
  if (ev?.targetMonth && /^\d{4}-\d{2}$/.test(ev.targetMonth)) {
    return SHORT_MONTHS_ID[Number(ev.targetMonth.slice(5, 7)) - 1] || "Menyusul";
  }
  return "Menyusul";
}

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
  const list = visibleMonthIndices.value;
  const pos = list.indexOf(selectedMonthIdx.value);
  if (pos === -1) {
    selectedMonthIdx.value = list[0];
    return;
  }
  const nextPos = (pos + delta + list.length) % list.length;
  selectedMonthIdx.value = list[nextPos];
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
    kepalaInfo.value = data?.kepala || { name: "Ustadz Riski", signature: null };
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

const pendingProposalsList = computed(() =>
  events.value.filter((ev) => ev && ev.status === "proposed"),
);

const activeFilterSummary = computed(() => {
  const parts = [];
  if (statusFilter.value === "proposed") parts.push("Usulan Guru");
  if (semester.value === "1") parts.push("Smt 1");
  else if (semester.value === "2") parts.push("Smt 2");
  if (category.value !== "all") {
    parts.push(CATEGORY_META[category.value]?.short || category.value);
  }
  if (!showNationalHolidays.value) parts.push("Tanpa Libur Nasional");
  if (searchQuery.value.trim()) parts.push(`"${searchQuery.value.trim()}"`);
  return parts.join(" · ");
});

function openProposalSheet() {
  proposalSheetOpen.value = true;
}

function closeProposalSheet() {
  proposalSheetOpen.value = false;
}

function openDetailFromProposalSheet(ev) {
  proposalSheetOpen.value = false;
  openDetail(ev);
}

function openEditFromProposalSheet(ev) {
  proposalSheetOpen.value = false;
  openEditFromDetail(ev);
}

function filterCalendarToProposals() {
  statusFilter.value = "proposed";
  category.value = "all";
  semester.value = "all";
  viewMode.value = "list";
  proposalSheetOpen.value = false;
}

function resetFilters() {
  semester.value = "all";
  category.value = "all";
  statusFilter.value = "all";
  showNationalHolidays.value = true;
  searchQuery.value = "";
}

function printCalendar() {
  window.print();
}

function jumpToToday() {
  const todayYear = Number(todayIso.slice(0, 4)) || defaultKalenderYear();
  const todayMonthIdx = Math.max(0, Math.min(11, Number(todayIso.slice(5, 7)) - 1));
  if (KALENDER_YEARS.includes(todayYear) && activeYear.value !== todayYear) {
    activeYear.value = todayYear;
    emit("update:year", todayYear);
  }
  if (!visibleMonthIndices.value.includes(todayMonthIdx)) {
    semester.value = "all";
  }
  selectedMonthIdx.value = todayMonthIdx;
  selectedDateStr.value = todayIso;
}

async function copyTextToClipboard(text) {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const el = document.createElement("textarea");
  el.value = text;
  el.style.position = "fixed";
  el.style.opacity = "0";
  document.body.appendChild(el);
  el.select();
  document.execCommand("copy");
  document.body.removeChild(el);
}

async function copyWaSummary() {
  const monthKey = viewMode.value === "month" ? currentMonthKey.value : "";
  const text = buildKalenderWaSummary({
    year: activeYear.value,
    monthKey,
    events: filteredEvents.value,
  });
  try {
    await copyTextToClipboard(text);
    toast.success(
      monthKey
        ? `Ringkasan WA bulan ${MONTH_NAMES_ID[selectedMonthIdx.value]} ${activeYear.value} disalin!`
        : `Ringkasan WA Kalender TPQ ${activeYear.value} disalin, siap tempel ke grup!`,
    );
  } catch {
    toast.error("Gagal menyalin teks ke clipboard");
  }
}

async function copySingleEventWa(ev) {
  try {
    await copyTextToClipboard(buildSingleEventWaText(ev));
    toast.success("Info agenda disalin, siap ditempel ke WhatsApp!");
  } catch {
    toast.error("Gagal menyalin info agenda");
  }
}

function downloadEventIcs(ev) {
  const ics = buildEventIcs(ev);
  if (!ics) return;
  const slug = String(ev.title || "agenda-tpq")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `kalender-tpq-${slug || "agenda"}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast.success("File kalender (.ics) terunduh! Buka untuk menyimpan ke kalender HP.");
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
  return (
    ev.status === "proposed" &&
    Boolean(currentUserUid.value) &&
    String(ev.createdByUid || "") === currentUserUid.value
  );
}

function canDeleteEvent(ev) {
  if (!ev || ev.isSystemLayer) return false;
  if (isAdmin.value) return true;
  return (
    ev.status === "proposed" &&
    Boolean(currentUserUid.value) &&
    String(ev.createdByUid || "") === currentUserUid.value
  );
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
  form.title = preset.title || "";
  form.category = preset.category || "kbm";
  form.visibility = form.category === "internal" ? "internal" : "public";
  form.dateMode = preset.startDate ? "exact" : "exact";
  form.startDate = preset.startDate || "";
  form.endDate = "";
  form.targetMonth = preset.startDate
    ? preset.startDate.slice(0, 7)
    : `${activeYear.value}-${String(selectedMonthIdx.value + 1).padStart(2, "0")}`;
  form.kbmImpact = form.category === "libur" ? "libur" : "normal";
  form.status = isAdmin.value ? "confirmed" : "proposed";
  form.markAsHoliday = Boolean(preset.markAsHoliday);
  form.remindH3 = Boolean(preset.remindH3);
  form.description = preset.description || "";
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
          : "Usulan agenda terkirim! Semua asatidz & admin TPQ telah dikabari via WhatsApp.",
      );
    }

    closeFormModal();
    await fetchCalendar();
    refreshGlobalProposals({ force: true });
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
    refreshGlobalProposals({ force: true });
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
    refreshGlobalProposals({ force: true });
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
    toast.success(ev.status === "proposed" ? "Usulan agenda berhasil dihapus" : "Agenda berhasil dihapus");
    closeDetail();
    await fetchCalendar();
    if (proposalSheetOpen.value && pendingProposalsList.value.length === 0) {
      proposalSheetOpen.value = false;
    }
    refreshGlobalProposals({ force: true });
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

watch(semester, () => {
  const list = visibleMonthIndices.value;
  if (!list.includes(selectedMonthIdx.value)) {
    const firstWithEvent = list.find((idx) => monthHasEvent(idx));
    selectedMonthIdx.value = firstWithEvent !== undefined ? firstWithEvent : list[0];
  }
});

watch([activeYear, selectedMonthIdx, filteredEvents], () => {
  if (!selectedDateStr.value || !selectedDateStr.value.startsWith(currentMonthKey.value)) {
    autoPickDefaultDayInMonth();
  }
});

watch(activeYear, () => {
  fetchCalendar();
});

const pendingOpenProposalsFromQuery = ref(false);

function handleProposalQueryTrigger() {
  if (props.mode !== "staff") return;
  const qYear = Number(route.query?.year);
  if (qYear && KALENDER_YEARS.includes(qYear) && activeYear.value !== qYear) {
    activeYear.value = qYear;
    emit("update:year", qYear);
  }
  if (String(route.query?.usulan || "") === "1") {
    pendingOpenProposalsFromQuery.value = true;
    const nextQuery = { ...route.query };
    delete nextQuery.usulan;
    router.replace({ query: nextQuery }).catch(() => {});
    if (!loading.value) {
      pendingOpenProposalsFromQuery.value = false;
      proposalSheetOpen.value = true;
    }
  }
}

watch(
  () => [route.query?.usulan, route.query?.year],
  () => handleProposalQueryTrigger(),
);

watch(loading, (isLoading) => {
  if (!isLoading && pendingOpenProposalsFromQuery.value && props.mode === "staff") {
    pendingOpenProposalsFromQuery.value = false;
    proposalSheetOpen.value = true;
  }
});

onMounted(() => {
  if (typeof window !== "undefined" && window.innerWidth < 640) {
    showClassPanel.value = false;
  }
  handleProposalQueryTrigger();
  fetchCalendar();
});

onActivated(() => {
  handleProposalQueryTrigger();
  if (props.mode === "staff") {
    fetchCalendar();
  }
});
</script>

<style scoped>
.kal-root {
  max-width: 1120px;
  margin-inline: auto;
  color: #0b2e21;
}

.kal-screen-ui {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.kal-print-sheet {
  display: none;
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

/* Proposal Alert (1-tap full bar opens Proposal Review Sheet immediately) */
.kal-proposal-bar {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  padding: 0.68rem 0.9rem;
  border-radius: 0.85rem;
  background: #fffbeb;
  border: 1px solid #f5d08a;
  color: #78350f;
  font-size: 0.85rem;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.14s ease, border-color 0.14s ease;
}

.kal-proposal-bar:hover {
  background: #fef3c7;
  border-color: #d97706;
}

.kal-proposal-bar-text {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  line-height: 1.35;
}

.kal-proposal-dot {
  width: 9px;
  height: 9px;
  border-radius: 999px;
  background: #d97706;
  box-shadow: 0 0 0 3px rgba(217, 119, 6, 0.2);
  flex-shrink: 0;
}

.kal-proposal-bar-cta {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  flex-shrink: 0;
  border: 1px solid #d97706;
  background: #fff;
  color: #92400e;
  font-weight: 800;
  font-size: 0.76rem;
  padding: 0.3rem 0.65rem;
  border-radius: 999px;
  white-space: nowrap;
}

.kal-head-cta-row {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}

.kal-prop-sheet-foot {
  display: flex;
  padding-top: 0.4rem;
  border-top: 1px solid #e6f0ea;
}

.kal-prop-filter-btn {
  width: 100%;
  justify-content: center;
}

.kal-active-filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.42rem 0.7rem;
  border-radius: 0.65rem;
  background: #eff7f3;
  border: 1px solid #cde2d7;
  font-size: 0.76rem;
  color: #164433;
}

.kal-active-reset {
  border: 1px solid #9bc5b1;
  background: #fff;
  color: #064e3b;
  font-size: 0.73rem;
  font-weight: 800;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  cursor: pointer;
  flex-shrink: 0;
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
  color: #446357;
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
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}

.kal-filter-pills::-webkit-scrollbar {
  display: none;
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

.kal-cat-hint {
  margin: 0;
  padding: 0.45rem 0.7rem;
  border-radius: 0.65rem;
  background: #f5faf7;
  border: 1px solid #dcebe3;
  font-size: 0.78rem;
  color: #264c3d;
  line-height: 1.4;
}

.kal-dot-legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem 0.85rem;
  padding: 0.6rem 0.9rem;
  border-top: 1px solid #e6f0ea;
  background: #fbfdfb;
  font-size: 0.73rem;
  font-weight: 600;
  color: #3f5f52;
}

.kal-dot-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  white-space: nowrap;
}

.kal-dot-swatch {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #059669;
}

.kal-dot-swatch.tone-amber {
  background: #d97706;
}
.kal-dot-swatch.tone-rose {
  background: #e11d48;
}
.kal-dot-swatch.tone-teal {
  background: #0d9488;
}
.kal-dot-swatch.tone-indigo {
  background: #4f46e5;
}
.kal-dot-swatch.tone-sky {
  background: #0284c7;
}
.kal-dot-swatch.tone-slate {
  background: #64748b;
}
.kal-dot-swatch.is-proposed {
  background: #fffbeb;
  border: 1.5px solid #d97706;
  width: 8px;
  height: 8px;
  box-sizing: border-box;
}

.kal-grid-tap-tip {
  margin: 0;
  padding: 0.45rem 0.9rem 0.65rem;
  background: #fbfdfb;
  border-top: 1px dashed #e2ede6;
  font-size: 0.74rem;
  color: #547366;
  line-height: 1.4;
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

.kal-grid-title-wrap {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.kal-today-btn {
  border: 1px solid #a7f3d0;
  background: #ecfdf5;
  color: #065f46;
  font-size: 0.74rem;
  font-weight: 800;
  padding: 0.24rem 0.62rem;
  border-radius: 999px;
  cursor: pointer;
  transition: background 0.14s ease, border-color 0.14s ease;
}

.kal-today-btn:hover {
  background: #d1fae5;
  border-color: #34d399;
}

.kal-day-cell.is-today {
  background: #f0fdf7;
  box-shadow: inset 0 0 0 1.5px #d4a017;
}

.kal-day-cell.is-today .kal-day-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 22px;
  padding: 0 4px;
  border-radius: 999px;
  background: #064e3b;
  color: #ffffff;
}

.kal-detail-utils {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.kal-btn-sm {
  min-height: 34px;
  padding: 0.36rem 0.75rem;
  font-size: 0.8rem;
}

.kal-icon-btn {
  width: 40px;
  height: 40px;
  border-radius: 0.65rem;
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
  cursor: pointer;
  transition: background 0.14s ease, box-shadow 0.14s ease;
}

.kal-day-cell:not(.is-empty):hover {
  background: #f3faf6;
}

.kal-day-cell:nth-child(7n) {
  border-right: 0;
}

.kal-day-cell.is-empty {
  background: #fbfcfb;
  cursor: default;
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

.kal-day-cell.has-proposed {
  background: #fffdf4;
  box-shadow: inset 0 0 0 1px rgba(217, 119, 6, 0.34);
}

.kal-day-dots {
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

.kal-day-chip.is-proposed {
  background: #fffbeb;
  color: #92400e;
  border: 1px dashed #d97706;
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

/* Instant Tap-Date Day Sheet */
.kal-sheet-handle {
  display: block;
  width: 38px;
  height: 4px;
  border-radius: 999px;
  background: #cbd9d2;
  margin: 0.55rem auto 0;
  flex-shrink: 0;
}

@media (min-width: 640px) {
  .kal-sheet-handle {
    display: none;
  }
}

.kal-ds-sub {
  margin: 0.2rem 0 0;
  font-size: 0.77rem;
  color: #4f6f62;
  line-height: 1.35;
}

.kal-ds-proposal-alert {
  display: flex;
  align-items: flex-start;
  gap: 0.55rem;
  padding: 0.65rem 0.8rem;
  border-radius: 0.8rem;
  background: #fffbeb;
  border: 1px solid #f5d08a;
  color: #78350f;
  font-size: 0.8rem;
  line-height: 1.45;
}

.kal-ds-proposal-alert p {
  margin: 0;
}

.kal-ds-alert-dot {
  width: 9px;
  height: 9px;
  margin-top: 0.28rem;
  border-radius: 999px;
  background: #fffbeb;
  border: 2px solid #d97706;
  flex-shrink: 0;
}

.kal-ds-list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.kal-ds-card {
  padding: 0.8rem 0.9rem;
  border-radius: 0.85rem;
  border: 1px solid #dce8e1;
  background: #fbfdfb;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.kal-ds-card.is-proposed {
  background: #fffdf5;
  border: 1.5px dashed #eab308;
}

.kal-ds-card.is-holiday-sys {
  background: #fffafa;
  border-color: #fecdd3;
}

.kal-ds-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.kal-ds-card-title {
  margin: 0.1rem 0 0;
  font-size: 0.95rem;
  font-weight: 800;
  color: #053323;
  line-height: 1.3;
}

.kal-ds-meta {
  margin: 0;
  font-size: 0.76rem;
  color: #547266;
}

.kal-ds-desc {
  margin: 0;
  font-size: 0.82rem;
  line-height: 1.45;
  color: #365246;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.kal-ds-card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 0.3rem;
}

.kal-ds-empty {
  margin: 0;
  padding: 0.85rem;
  border-radius: 0.8rem;
  background: #f6faf8;
  border: 1px solid #e1ede6;
  font-size: 0.84rem;
  color: #4f6c60;
  text-align: center;
}

.kal-ds-add-btn {
  width: 100%;
  justify-content: center;
  min-height: 42px;
}

.kal-quick-form {
  display: flex;
  flex-direction: column;
  gap: 0.72rem;
  padding: 0.85rem 0.9rem;
  border-radius: 0.9rem;
  background: #f6faf8;
  border: 1px solid #d5e6dc;
}

.kal-quick-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.kal-quick-head h3 {
  margin: 0;
  font-size: 0.9rem;
  font-weight: 800;
  color: #053323;
}

.kal-quick-cancel {
  border: 0;
  background: transparent;
  color: #547266;
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
  padding: 0.2rem 0.35rem;
}

.kal-quick-note {
  margin: 0;
  font-size: 0.76rem;
  line-height: 1.4;
  color: #78350f;
  background: #fffbeb;
  border: 1px solid #fde68a;
  border-radius: 0.6rem;
  padding: 0.45rem 0.65rem;
}

.kal-quick-cats {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.kal-quick-cat-btn {
  font-size: 0.74rem;
  padding: 0.28rem 0.62rem;
}

.kal-quick-checks {
  gap: 0.45rem;
}

.kal-quick-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding-top: 0.2rem;
}

.kal-close-btn {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border-radius: 0.7rem;
  border: 1px solid #d5e4dc;
  background: #fff;
  color: #21493b;
  font-size: 1.3rem;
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

/* Accessible Focus Rings & Reduced Motion */
.kal-btn:focus-visible,
.kal-year-btn:focus-visible,
.kal-seg-btn:focus-visible,
.kal-pill-btn:focus-visible,
.kal-icon-btn:focus-visible,
.kal-close-btn:focus-visible,
.kal-today-btn:focus-visible,
.kal-proposal-bar:focus-visible,
.kal-classes-toggle:focus-visible,
.kal-active-reset:focus-visible,
.kal-day-cell:focus-visible,
.kal-agenda-item:focus-visible {
  outline: 2px solid #059669;
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .kal-btn,
  .kal-day-cell,
  .kal-agenda-item,
  .kal-chevron,
  .kal-proposal-bar {
    transition: none !important;
  }
}

@media (max-width: 639px) {
  .kal-hide-xs {
    display: none;
  }

  .kal-screen-ui {
    gap: 0.65rem;
  }

  .kal-head {
    flex-direction: column;
    align-items: stretch;
    gap: 0.55rem;
  }

  .kal-head-main {
    flex: 0 0 auto;
    width: 100%;
  }

  .kal-title {
    font-size: 1.18rem;
    line-height: 1.25;
  }

  .kal-subtitle {
    display: none;
  }

  .kal-head-actions {
    width: 100%;
    flex-direction: column;
    align-items: stretch;
    gap: 0.45rem;
  }

  .kal-head-cta-row {
    display: flex;
    width: 100%;
    gap: 0.4rem;
  }

  .kal-head-primary {
    flex: 1 1 auto;
    min-height: 40px;
    padding: 0.45rem 0.75rem;
    font-size: 0.84rem;
  }

  .kal-btn-icon-xs {
    flex: 0 0 40px;
    width: 40px;
    min-width: 40px;
    min-height: 40px;
    padding: 0;
    justify-content: center;
  }

  .kal-btn-icon-xs:only-child {
    flex: 1 1 auto;
    width: auto;
    padding: 0.45rem 0.85rem;
  }

  .kal-btn-icon-xs:only-child .kal-hide-xs {
    display: inline;
  }

  .kal-year-switch {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
  }

  .kal-year-btn {
    text-align: center;
    padding: 0.36rem 0.4rem;
  }

  .kal-proposal-bar {
    padding: 0.6rem 0.78rem;
    font-size: 0.8rem;
  }

  .kal-legend {
    padding: 0.68rem 0.8rem;
    font-size: 0.78rem;
  }

  .kal-classes-toggle {
    padding: 0.75rem 0.85rem;
  }

  .kal-classes-note {
    display: block;
    width: 100%;
    font-size: 0.73rem;
  }

  .kal-toolbar {
    padding: 0.75rem;
    gap: 0.6rem;
  }

  .kal-toolbar-top {
    flex-direction: column;
    align-items: stretch;
    gap: 0.55rem;
  }

  .kal-toolbar-top > .kal-seg {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    width: 100%;
  }

  .kal-toolbar-top > .kal-seg .kal-seg-btn {
    text-align: center;
    padding: 0.42rem 0.28rem;
    font-size: 0.76rem;
  }

  .kal-toolbar-right {
    flex: 0 0 auto;
    width: 100%;
    flex-wrap: nowrap;
    justify-content: space-between;
    gap: 0.45rem;
  }

  .kal-search-wrap {
    flex: 1 1 auto;
    min-width: 0;
    max-width: none;
    height: 38px;
  }

  .kal-view-seg {
    flex-shrink: 0;
  }

  .kal-view-seg .kal-seg-btn {
    padding: 0.4rem 0.62rem;
  }

  .kal-toggle-holiday {
    margin-left: 0;
    padding: 0.3rem 0.68rem;
    border-radius: 999px;
    border: 1px solid #d4e3db;
    background: #f8fbf9;
    font-size: 0.76rem;
  }

  .kal-month-strip {
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
  }

  .kal-month-strip::-webkit-scrollbar {
    display: none;
  }

  .kal-month-tab {
    flex: 0 0 50px;
    padding: 0.42rem 0.3rem;
  }

  .kal-grid-header {
    padding: 0.65rem 0.75rem;
  }

  .kal-grid-title {
    font-size: 0.92rem;
  }

  .kal-agenda-top {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.35rem;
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

  .kal-day-dot.is-proposed {
    width: 7px;
    height: 7px;
    background: #fffbeb;
    border: 1.5px solid #d97706;
    box-sizing: border-box;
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

/* ==================== 1-PAGE A4 LANDSCAPE PRINT STYLING ==================== */
@media print {
  @page {
    size: A4 landscape;
    margin: 7.5mm 8mm;
  }

  .no-print,
  .kal-screen-ui {
    display: none !important;
  }

  .kal-root {
    max-width: none !important;
    margin: 0 !important;
    color: #0b2e21;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .kal-print-sheet {
    display: flex !important;
    flex-direction: column;
    gap: 5.5px;
    width: 100%;
    font-family: "Google Sans", system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .kp-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .kp-brand {
    display: flex;
    align-items: center;
    gap: 9px;
  }

  .kp-logo {
    width: 38px;
    height: 38px;
    object-fit: contain;
    flex-shrink: 0;
  }

  .kp-org {
    margin: 0;
    font-size: 8.5px;
    font-weight: 800;
    letter-spacing: 0.07em;
    color: #065f46;
  }

  .kp-title {
    margin: 1px 0;
    font-family: "Amiri", Georgia, serif;
    font-size: 15.5px;
    font-weight: 700;
    color: #052e20;
    line-height: 1.12;
    letter-spacing: 0.01em;
  }

  .kp-addr {
    margin: 0;
    font-size: 8px;
    color: #475569;
  }

  .kp-kpis {
    display: flex;
    gap: 6px;
    flex-shrink: 0;
  }

  .kp-kpi {
    padding: 4px 8px;
    border-radius: 6px;
    border: 1px solid #cbd5e1;
    background: #f8fafc;
    text-align: center;
    min-width: 72px;
  }

  .kp-kpi.is-total {
    border-color: #065f46;
    background: #ecfdf5;
  }

  .kp-kpi span {
    display: block;
    font-size: 7px;
    font-weight: 700;
    color: #475569;
    text-transform: uppercase;
  }

  .kp-kpi strong {
    display: block;
    font-size: 11px;
    font-weight: 800;
    color: #053323;
    font-variant-numeric: tabular-nums;
  }

  .kp-rule {
    border-top: 2px solid #064e3b;
    border-bottom: 1px solid #d4a017;
    height: 2.5px;
  }

  /* 12 × 31 Matrix */
  .kp-matrix {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    font-variant-numeric: tabular-nums;
  }

  .kp-matrix th,
  .kp-matrix td {
    border: 0.6px solid #cbd5e1;
    text-align: center;
    padding: 0;
    height: 17.5px;
    line-height: 1;
  }

  .kp-matrix thead th {
    background: #064e3b;
    color: #ffffff;
    font-size: 7.5px;
    font-weight: 800;
    height: 18px;
    border-color: #064e3b;
  }

  .kp-col-month {
    width: 66px;
    text-align: left !important;
    padding-left: 6px !important;
  }

  .kp-col-he {
    width: 24px;
    background: #053323 !important;
  }

  .kp-month-cell {
    text-align: left !important;
    padding: 0 5px !important;
    font-size: 8px;
    font-weight: 800;
    color: #0b2e21;
    background: #f8fbf9;
    white-space: nowrap;
  }

  .kp-tent-dot {
    color: #d97706;
    margin-left: 2px;
    font-size: 10px;
    line-height: 0;
  }

  .kp-smt-split th,
  .kp-smt-split td {
    border-top: 1.5px solid #b47b16 !important;
  }

  .kp-cell {
    font-size: 7.5px;
    font-weight: 800;
  }

  .kp-code {
    display: inline-block;
    font-size: 7.5px;
    font-weight: 800;
  }

  .kp-eff-dot {
    color: #cbd5e1;
    font-size: 10px;
  }

  .kp-he-cell {
    font-size: 8px;
    font-weight: 800;
    color: #064e3b;
    background: #f0fdf4;
  }

  /* Pastel Cell Tones */
  .t-invalid {
    background: #e2e8f0;
  }
  .t-effective {
    background: #ffffff;
  }
  .t-weekend {
    background: #f1f5f9;
  }
  .t-sunday {
    background: #fef2f2;
  }
  .t-rose {
    background: #ffe4e6;
    color: #9f1239;
  }
  .t-amber {
    background: #fef3c7;
    color: #92400e;
  }
  .t-teal {
    background: #ccfbf1;
    color: #115e59;
  }
  .t-emerald {
    background: #d1fae5;
    color: #065f46;
  }
  .t-indigo {
    background: #e0e7ff;
    color: #3730a3;
  }
  .t-sky {
    background: #e0f2fe;
    color: #075985;
  }
  .t-slate {
    background: #e2e8f0;
    color: #334155;
  }

  /* Bottom 3-Column Area */
  .kp-bottom {
    display: grid;
    grid-template-columns: 27% 52% 21%;
    gap: 6px;
    align-items: stretch;
  }

  .kp-col {
    display: flex;
    flex-direction: column;
    gap: 5px;
    min-width: 0;
  }

  .kp-box {
    border: 0.7px solid #cbd5e1;
    border-radius: 6px;
    padding: 5.5px 7px;
    background: #ffffff;
  }

  .kp-box-fill {
    flex: 1;
  }

  .kp-box-title {
    margin: 0 0 4px;
    font-size: 8px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #064e3b;
    border-bottom: 0.6px solid #e2e8f0;
    padding-bottom: 2px;
  }

  .kp-sub-mt {
    margin-top: 5.5px;
  }

  .kp-legend-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2.5px 5px;
    font-size: 7.3px;
    color: #1e293b;
  }

  .kp-legend-grid span {
    display: flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
  }

  .kp-sw {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 13px;
    height: 11px;
    border-radius: 2.5px;
    border: 0.5px solid #94a3b8;
    font-style: normal;
    font-size: 6.8px;
    font-weight: 800;
    flex-shrink: 0;
  }

  .kp-tent-dot-swatch {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 13px;
    height: 11px;
    color: #d97706;
    font-style: normal;
    font-size: 13px;
    font-weight: 800;
    flex-shrink: 0;
  }

  .kp-note-flex {
    margin: 4.5px 0 0;
    padding-top: 3.5px;
    border-top: 0.6px dashed #cbd5e1;
    font-size: 7px;
    line-height: 1.3;
    color: #334155;
    font-style: italic;
  }

  .kp-guru-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2px 6px;
  }

  .kp-guru-row {
    font-size: 7.2px;
    line-height: 1.25;
    color: #1e293b;
  }

  .kp-guru-row strong {
    color: #064e3b;
    margin-right: 3px;
  }

  .kp-agenda-cols,
  .kp-holiday-cols {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2px 10px;
    font-size: 7.3px;
    line-height: 1.28;
    color: #1e293b;
  }

  .kp-ag-when {
    color: #064e3b;
    margin-right: 3px;
    white-space: nowrap;
  }

  .kp-ag-tag {
    color: #92400e;
    font-style: normal;
    font-size: 6.8px;
    margin-left: 2px;
  }

  .kp-empty-line {
    margin: 0;
    font-size: 7.2px;
    color: #64748b;
  }

  .kp-sched {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 2.5px;
    font-size: 7.4px;
    line-height: 1.3;
    color: #1e293b;
  }

  .kp-sched strong {
    color: #064e3b;
  }

  .kp-sign-box {
    flex: 1;
    border: 0.7px solid #cbd5e1;
    border-radius: 6px;
    padding: 6px 7px;
    text-align: center;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .kp-sign-place,
  .kp-sign-role {
    margin: 0;
    font-size: 7.4px;
    color: #334155;
  }

  .kp-sign-role {
    font-weight: 700;
    color: #0b2e21;
  }

  .kp-sign-area {
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .kp-sign-svg {
    height: 34px;
    width: auto;
    max-width: 110px;
  }

  .kp-sign-name {
    margin: 0;
    font-size: 8px;
    font-weight: 800;
    color: #053323;
  }

  .kp-foot {
    display: flex;
    justify-content: space-between;
    font-size: 7px;
    color: #64748b;
    padding-top: 2px;
  }
}
</style>
