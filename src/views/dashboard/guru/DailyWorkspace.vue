<template>
  <div :data-unsaved="kps.pendingCount.value ? '1' : null" class="daily-workspace-view">
    <!-- Top Header -->
    <header class="workspace-header glass-card">
      <div class="header-left">
        <div class="header-title-row">
          <h1>DAILY WORKSPACE</h1>
          <span v-if="dailyContext?.teacherAttendance?.status === 'hadir'" class="badge badge-present">
            ✓ Guru Hadir
          </span>
          <span v-else-if="dailyContext?.teacherAttendance?.exists && dailyContext?.teacherAttendance?.status !== 'hadir'" class="badge" :class="['izin', 'sakit'].includes(dailyContext.teacherAttendance.status) ? 'badge-excused' : 'badge-absent'">
            Presensi: {{ statusDisplayLabel(dailyContext.teacherAttendance.status) }}
          </span>
          <span v-else-if="(dailyContext?.isBackfill || isBackfill) && dailyContext?.lpj?.eligible" class="badge badge-present">
            ✓ Hadir (Otomatis LPJ)
          </span>
          <span v-else class="badge badge-absent">
            Belum Absen
          </span>
        </div>
        <p class="header-subtitle">
          {{ formattedHeaderDate }} • {{ dailyContext?.lpj?.eligible ? `LPJ ${formattedPeriodName}` : `Periode ${formattedPeriodName}` }}
        </p>
      </div>

      <div class="header-right">
        <button v-if="isBackfill" type="button" class="btn btn-secondary btn-sm" @click="handleReturnToLpj">
          {{ dailyContext?.lpj?.eligible ? (formattedPeriodName ? `← Kembali ke LPJ ${formattedPeriodName}` : '← Kembali ke LPJ') : '← Kembali ke KBM' }}
        </button>
        <button v-else type="button" class="btn btn-secondary btn-sm" @click="handleReturnDaily">
          {{ returnDailyLabel }}
        </button>
      </div>
    </header>

    <!-- History Backfill Banner -->
    <div v-if="isBackfill" class="history-banner glass-card" :class="{ 'history-banner-done': isAllBackfillFilled }">
      <div class="history-banner-main">
        <div class="history-icon">{{ isAllBackfillFilled ? '🎉' : '📜' }}</div>
        <div class="history-content">
          <div class="history-badge-row">
            <span class="history-badge" :class="{ 'history-badge-done': isAllBackfillFilled }">
              {{ isAllBackfillFilled ? 'LPJ SELESAI' : 'MODE LPJ RIWAYAT' }}
            </span>
            <span v-if="backfillNav?.currentIndex" class="history-progress-badge">
              Hari ke-{{ backfillNav.currentIndex }} dari {{ backfillNav.totalDays }}
            </span>
            <span v-if="backfillNav && backfillNav.unfilledCount > 0" class="history-unfilled-badge">
              {{ backfillNav.unfilledCount }} hari belum terisi
            </span>
            <span v-else-if="isAllBackfillFilled" class="history-completed-badge">
              ✓ Semua Hari Terisi
            </span>
          </div>
          <p v-if="isAllBackfillFilled" class="text-completed-info">
            Alhamdulillah! Seluruh hari KBM untuk <strong>LPJ {{ formattedPeriodName }}</strong> sudah lengkap terisi. Silakan kembali ke LPJ untuk memeriksa dan mengajukan laporan Anda.
          </p>
          <p v-else>
            Anda sedang melengkapi data KBM untuk <strong>{{ formattedHeaderDate }}</strong> ({{ dailyContext?.lpj?.eligible ? `LPJ ${formattedPeriodName}` : `Periode ${formattedPeriodName}` }}).
          </p>
          <div v-if="isAllBackfillFilled" class="mt-2">
            <button type="button" class="btn btn-primary btn-sm btn-finish-banner" @click="handleReturnToLpj">
              Lihat & Ajukan LPJ {{ formattedPeriodName }} →
            </button>
          </div>
        </div>
      </div>

      <!-- Quick Stepper Navigation for Backfill Days -->
      <div v-if="backfillNav" class="history-banner-stepper">
        <button
          type="button"
          class="btn-step-day"
          :disabled="!backfillNav.hasPrevDay"
          title="Ke Hari KBM Sebelumnya"
          @click="handleNavigateDate(backfillNav.prevDate)"
        >
          ← Hari Sebelumnya
        </button>
        <button
          type="button"
          class="btn-step-day"
          :disabled="!backfillNav.hasNextDay"
          title="Ke Hari KBM Berikutnya"
          @click="handleNavigateDate(backfillNav.nextDate)"
        >
          Hari Berikutnya →
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <PageSkeleton v-if="loadingContext" variant="form" :rows="4" label="Memuat konteks KBM harian" />

    <!-- Error / Blocking State -->
    <div v-else-if="blockingError" class="state-card glass-card text-center py-10">
      <div class="state-icon">{{ blockingError.icon || '⚠️' }}</div>
      <h2 class="state-title">{{ blockingError.title }}</h2>
      <p class="state-desc">{{ blockingError.message }}</p>
      <div class="state-actions mt-6">
        <router-link v-if="blockingError.actionLink" :to="blockingError.actionLink" class="btn btn-primary">
          {{ blockingError.actionLabel }}
        </router-link>
        <button v-if="isBackfill && (dailyContext?.lpj?.eligible || reportId)" type="button" class="btn btn-secondary" @click="handleReturnToLpj">
          {{ formattedPeriodName ? `← Kembali ke LPJ ${formattedPeriodName}` : '← Kembali ke LPJ' }}
        </button>
        <button v-else-if="!blockingError.actionLink" type="button" class="btn btn-secondary" @click="handleReturnDaily">
          {{ returnDailyLabel }}
        </button>
      </div>
    </div>

    <!-- Main Workspace Content -->
    <div v-else class="workspace-grid">
      <!-- Left Column: Session Slot & Level Selector -->
      <div class="workspace-main">
        <!-- Today's Saved Sessions Summary Card -->
        <div v-if="dailyContext?.existingSessions?.length > 0" class="today-sessions-card glass-card">
          <div class="today-sessions-header">
            <div class="today-sessions-title">
              <span class="sessions-indicator-icon">📋</span>
              <div>
                <h3>{{ isTodayTarget ? 'KBM Hari Ini' : `KBM ${formatShortDate(targetDate)}` }} ({{ dailyContext.existingSessions.length }} Tersimpan)</h3>
                <span class="today-sessions-hint">Guru dapat mengajar lebih dari 1 jilid/kelas. Anda dapat mengisi jilid berikutnya di bawah.</span>
              </div>
            </div>
          </div>
          <div class="today-sessions-grid">
            <div
              v-for="sess in dailyContext.existingSessions"
              :key="sess.id"
              class="today-session-chip"
            >
              <span class="slot-pill" :class="normalizeSlotId(sess.sessionSlotId) === 'wave_2' ? 'slot-pill-malam' : 'slot-pill-sore'">
                {{ normalizeSlotId(sess.sessionSlotId) === 'wave_2' ? 'MALAM' : 'SORE' }}
              </span>
              <div class="session-chip-content">
                <span class="session-chip-class">
                  {{ sess.className || ('Jilid ' + (sess.classId || sess.levelId)) }}
                </span>
                <span class="session-chip-meta">
                  {{ sess.studentAttendances?.length || sess.attendance?.length || 0 }} Santri
                  <template v-if="sess.journal?.material">• {{ sess.journal.material }}</template>
                </span>
              </div>
              <span class="session-chip-status">✓ Tersimpan</span>
            </div>
          </div>
        </div>

        <!-- Section 1: Session Slot (the teacher's own sesi, set for them; "Ganti" only for badal / extra classes) -->
        <section class="workspace-section glass-card">
          <div class="section-header">
            <span class="step-num">1</span>
            <div>
              <h2>Sesi Pembelajaran</h2>
              <p>{{ slotPickerOpen ? 'Pilih sesi yang dijalankan (mis. saat badal atau ada kelas tambahan)' : slotSourceText }}</p>
            </div>
          </div>

          <div v-if="!slotPickerOpen" class="slot-summary">
            <div class="slot-summary-main" :class="selectedSlotId === 'wave_2' ? 'is-malam' : 'is-sore'">
              <span class="slot-name">{{ selectedSlotId === 'wave_2' ? 'MALAM' : 'SORE' }}</span>
              <span class="slot-time">{{ selectedSlotId === 'wave_2' ? '18.00 – 19.30' : '15.30 – 17.00' }}</span>
              <span v-if="getSavedSessionsForSlot(selectedSlotId).length > 0" class="slot-status-saved">
                ✓ {{ getSavedSessionsForSlot(selectedSlotId).length }} Sesi ({{ getSavedSessionsNamesForSlot(selectedSlotId) }})
              </span>
            </div>
            <button type="button" class="btn-change-slot" @click="slotPickerOpen = true">Ganti</button>
          </div>
          <div v-else class="slots-grid">
            <button
              type="button"
              class="slot-btn"
              :class="{
                active: selectedSlotId === 'wave_1',
                'has-sessions': getSavedSessionsForSlot('wave_1').length > 0
              }"
              @click="chooseSlot('wave_1')"
            >
              <div class="slot-header">
                <span class="slot-name">SORE</span>
                <span class="slot-time">15.30 – 17.00</span>
              </div>
              <span v-if="slotNotOpen('wave_1')" class="slot-wave slot-closed">Dibuka pukul {{ SLOT_START['wave_1'].replace(':', '.') }}</span>
              <span v-else class="slot-wave">Gelombang 1</span>
              <div v-if="getSavedSessionsForSlot('wave_1').length > 0" class="slot-status-saved">
                ✓ {{ getSavedSessionsForSlot('wave_1').length }} Sesi ({{ getSavedSessionsNamesForSlot('wave_1') }})
              </div>
            </button>

            <button
              type="button"
              class="slot-btn"
              :class="{
                active: selectedSlotId === 'wave_2',
                'has-sessions': getSavedSessionsForSlot('wave_2').length > 0
              }"
              @click="chooseSlot('wave_2')"
            >
              <div class="slot-header">
                <span class="slot-name">MALAM</span>
                <span class="slot-time">18.00 – 19.30</span>
              </div>
              <span v-if="slotNotOpen('wave_2')" class="slot-wave slot-closed">Dibuka pukul {{ SLOT_START['wave_2'].replace(':', '.') }}</span>
              <span v-else class="slot-wave">Gelombang 2</span>
              <div v-if="getSavedSessionsForSlot('wave_2').length > 0" class="slot-status-saved">
                ✓ {{ getSavedSessionsForSlot('wave_2').length }} Sesi ({{ getSavedSessionsNamesForSlot('wave_2') }})
              </div>
            </button>
          </div>
          <p v-if="slotNotOpen(selectedSlotId)" class="slot-closed-note" role="status">
            KBM sesi {{ selectedSlotId === 'wave_2' ? 'Malam' : 'Sore' }} dibuka pukul {{ SLOT_START[selectedSlotId].replace(':', '.') }}, saat ngaji
            dimulai. Absen santri belum bisa dicatat sebelum sesinya berlangsung.
          </p>
        </section>

        <!-- Badal: replacing another teacher (their attendance must not be "hadir"; the server checks it) -->
        <section class="workspace-section glass-card badal-section">
          <label class="badal-toggle">
            <input v-model="isBadal" type="checkbox" />
            <span>Menggantikan guru lain (badal)</span>
          </label>
          <div v-if="isBadal" class="badal-pick">
            <label for="badal-teacher" class="sr-only">Guru yang digantikan</label>
            <select id="badal-teacher" v-model="substituteFor" class="badal-select">
              <option value="" disabled>{{ teachersLoading ? 'Memuat daftar guru…' : 'Pilih guru yang digantikan' }}</option>
              <option v-for="t in otherTeachers" :key="t.id" :value="t.id">{{ t.displayName || t.name }}</option>
            </select>
            <p v-if="!substituteFor" class="badal-hint">Pilih dulu guru yang digantikan sebelum menyimpan.</p>
          </div>
        </section>

        <!-- Section 2: Jilid / Marhalah Selector -->
        <section class="workspace-section glass-card">
          <div class="section-header">
            <span class="step-num">2</span>
            <div>
              <h2>Pilih Jilid / Marhalah</h2>
              <p>Pilih tingkat materi yang diajarkan</p>
            </div>
          </div>

          <div v-if="slotDoneToday && !selectedLevelId" class="slot-done-note" role="status">
            ✓ KBM {{ selectedSlotId === 'wave_2' ? 'Malam' : 'Sore' }} Anda {{ dayWord }} sudah tersimpan
            ({{ getSavedSessionsNamesForSlot(selectedSlotId) }}). Mengajar jilid lain juga? Pilih di bawah.
          </div>

          <!-- Jilid List -->
          <div class="level-group-title">Jilid</div>
          <div class="levels-grid">
            <button
              v-for="item in jilidLevels"
              :key="item.levelId"
              type="button"
              class="level-card"
              :class="{
                active: selectedLevelId === item.levelId,
                recommended: suggestedLevelForSlot === item.levelId && !isLevelSavedInSelectedSlot(item.levelId),
                'level-saved': isLevelSavedInSelectedSlot(item.levelId)
              }"
              @click="selectLevel(item.levelId)"
            >
              <span class="level-name">{{ item.levelName }}</span>
              <span v-if="isLevelSavedInSelectedSlot(item.levelId)" class="badge-saved">
                ✓ Tersimpan ({{ selectedSlotId === 'wave_2' ? 'Malam' : 'Sore' }})
              </span>
              <span v-else-if="suggestedLevelForSlot === item.levelId" class="badge-rec">
                Rekomendasi
              </span>
            </button>
          </div>

          <!-- Marhalah List -->
          <div class="level-group-title mt-4">Marhalah</div>
          <div class="levels-grid">
            <button
              v-for="item in marhalahLevels"
              :key="item.levelId"
              type="button"
              class="level-card"
              :class="{
                active: selectedLevelId === item.levelId,
                recommended: suggestedLevelForSlot === item.levelId && !isLevelSavedInSelectedSlot(item.levelId),
                'level-saved': isLevelSavedInSelectedSlot(item.levelId)
              }"
              @click="selectLevel(item.levelId)"
            >
              <span class="level-name">{{ item.levelName }}</span>
              <span v-if="isLevelSavedInSelectedSlot(item.levelId)" class="badge-saved">
                ✓ Tersimpan ({{ selectedSlotId === 'wave_2' ? 'Malam' : 'Sore' }})
              </span>
              <span v-else-if="suggestedLevelForSlot === item.levelId" class="badge-rec">
                Rekomendasi
              </span>
            </button>
          </div>
        </section>

        <!-- PJ Absen (backend absen_pj_service.js askInfo): nobody opened today's sesi yet. Asked before the children are
             recorded (a test here records "hadir" at the tap); never a reason to refuse the KBM itself. -->
        <div v-if="pjAsk" class="kbm-pj-ask">
          <PjOpenCard
            :key="`${targetDate}|${selectedSlotId}`"
            kbm
            :date="targetDate"
            :slot="selectedSlotId"
            :slot-label="slotLabelNow"
            :level-name="currentLevelName"
            @opened="onPjOpened"
            @skip="onlyMyJilid"
          />
        </div>
        <p v-else-if="pjLine" class="kbm-pj-line" role="status">
          <span class="kbm-pj-ico" aria-hidden="true">PJ</span>
          <span>{{ pjLine }}</span>
          <button v-if="pjSkipped" type="button" class="kbm-pj-link" @click="pjReopen">Jadi PJ</button>
        </p>

        <!-- Section 3: Roster & Student Attendance -->
        <section v-if="selectedLevelId && !pjAsk" class="workspace-section glass-card">
          <!-- Notification if this level already saved in selected slot -->
          <div v-if="isAlreadySavedForCurrentSlot" class="already-saved-alert">
            <span class="alert-icon">⚠️</span>
            <div>
              <strong>Sesi Sudah Tersimpan</strong>
              <p>Sesi untuk <strong>{{ currentLevelName }} ({{ selectedSlotId === 'wave_2' ? 'Malam' : 'Sore' }})</strong> sudah tercatat {{ dayWord }}. Silakan pilih Jilid / Marhalah lain di atas untuk mengisi kelas Anda berikutnya.</p>
            </div>
          </div>

          <div class="section-header">
            <span class="step-num">3</span>
            <div class="flex-1">
              <div class="flex-between">
                <h2>Absensi Santri — {{ currentLevelName }}</h2>
                <span class="roster-count-badge">{{ roster.length }} Santri</span>
              </div>
              <p v-if="presenceNote">
                Status awal diambil dari <router-link to="/dashboard/absen-santri" class="presence-link">Absen Santri</router-link>
                ({{ presenceNote.count }} dari {{ presenceNote.of }} santri<template v-if="presenceNote.by.length">, dicatat {{ presenceNote.by.join(', ') }}</template>).
                Periksa lagi, ubah bila ada yang datang terlambat.
              </p>
              <p v-else>
                Default seluruh santri hadir. Ubah hanya bila ada santri yang berhalangan.
                Absen semua jilid sekaligus (misalnya saat doa pembukaan) bisa lewat
                <router-link to="/dashboard/absen-santri" class="presence-link">Absen Santri</router-link>.
              </p>
              <!-- titip santri: children of this jilid who go to another sesi / teacher that day are not on this form -->
              <p v-if="titipAway.length" class="titip-away-note">
                Tidak ada di daftar ini karena dititipkan:
                {{ titipAway.map((t) => `${t.name} (sesi ${t.slot === 'wave_2' ? 'Malam' : 'Sore'}, ${t.hostGuruName})`).join(', ') }}.
              </p>
            </div>
          </div>

          <!-- Quick Actions & Stats -->
          <div class="roster-toolbar">
            <div class="roster-actions">
              <button type="button" class="btn btn-outline-success btn-sm" @click="markAllPresent">
                ✓ Semua Hadir
              </button>
              <button
                type="button"
                class="btn btn-rain btn-sm"
                :class="{ active: rainMode }"
                @click="toggleRainMode"
                title="Toleransi cuaca / hujan: kosongkan santri yang tidak datang agar tidak dicatat alfa"
              >
                🌧️ {{ rainMode ? 'Mode Hujan Aktif' : 'Mode Hujan' }}
              </button>
            </div>

            <div class="roster-stats-chips" :class="{ 'has-kosong': stats.kosong > 0 }">
              <span class="chip chip-hadir">{{ stats.hadir }} Hadir</span>
              <span class="chip chip-sakit">{{ stats.sakit }} Sakit</span>
              <span class="chip chip-izin">{{ stats.izin }} Izin</span>
              <span class="chip chip-alpa">{{ stats.alfa }} Alfa</span>
              <span v-if="stats.kosong > 0" class="chip chip-kosong">{{ stats.kosong }} Kosong</span>
            </div>
          </div>

          <div v-if="rainMode || stats.kosong > 0" class="rain-mode-banner" role="status">
            <div class="rain-banner-text">
              <strong>Mode Hujan / Toleransi Cuaca</strong>
              <p>
                Santri yang <strong>dikosongkan</strong> tidak dicatat Alfa dan tidak memicu pesan WA ke wali.
                Ketuk status santri yang hadir saja (atau ketuk ulang tombol status aktif untuk mengosongkan).
              </p>
            </div>
            <button
              v-if="stats.alfa > 0"
              type="button"
              class="btn-rain-clear-alfa"
              @click="clearAlfaToEmpty"
            >
              Kosongkan {{ stats.alfa }} Alfa
            </button>
          </div>

          <!-- Fokus KBM Hari Ini (memudahkan hari non-jilid: Tadarrus, Hafalan/Praktek, atau Cukup Jurnal) -->
          <div v-if="kpsCan" class="kbm-focus-wrap">
            <span class="kbm-focus-label">Fokus kegiatan KBM hari ini</span>
            <div class="kbm-focus-grid" role="group" aria-label="Fokus kegiatan KBM hari ini">
              <button
                v-if="String(selectedLevelId) !== '7'"
                type="button"
                class="kbm-focus-btn"
                :aria-pressed="kbmFocus === 'jilid'"
                @click="setKbmFocus('jilid')"
              >
                <strong>Mengaji Jilid</strong>
                <small>Tes hal. / drill</small>
              </button>
              <button
                type="button"
                class="kbm-focus-btn"
                :aria-pressed="kbmFocus === 'quran'"
                @click="setKbmFocus('quran')"
              >
                <strong>Tadarrus / Al-Qur'an</strong>
                <small>Surat atau bersama</small>
              </button>
              <button
                type="button"
                class="kbm-focus-btn"
                :aria-pressed="kbmFocus === 'materi'"
                @click="setKbmFocus('materi')"
              >
                <strong>Hafalan &amp; Materi</strong>
                <small>Doa, wudhu, praktek</small>
              </button>
              <button
                type="button"
                class="kbm-focus-btn"
                :aria-pressed="kbmFocus === 'jurnal'"
                @click="setKbmFocus('jurnal')"
              >
                <strong>Tanpa Tes</strong>
                <small>Cukup absen &amp; jurnal</small>
              </button>
            </div>
          </div>

          <!-- Sub-mode for Mengaji Jilid -->
          <div v-if="kpsCan && kbmFocus === 'jilid'" class="kbm-tes-mode" role="group" aria-label="Cara tes jilid">
            <button type="button" :aria-pressed="tesMode === 'satu'" @click="tesMode = 'satu'">Tes satu-satu</button>
            <button type="button" :aria-pressed="tesMode === 'drill'" @click="tesMode = 'drill'">Drill bersama</button>
          </div>

          <!-- Sub-mode for Tadarrus / Al-Qur'an -->
          <div v-if="kpsCan && kbmFocus === 'quran'" class="kbm-tes-mode" :class="{ 'is-three': String(selectedLevelId) === '7' }" role="group" aria-label="Cara tadarrus Al-Qur'an">
            <button type="button" :aria-pressed="tesMode === 'satu'" @click="tesMode = 'satu'">Tes satu-satu</button>
            <button type="button" :aria-pressed="tesMode === 'materi'" @click="tesMode = 'materi'">Tadarrus bersama</button>
            <button v-if="String(selectedLevelId) === '7'" type="button" :aria-pressed="tesMode === 'drill'" @click="tesMode = 'drill'">Drill ayat</button>
          </div>

          <!-- Notice when Tanpa Tes / Cukup Jurnal -->
          <div v-if="kpsCan && kbmFocus === 'jurnal'" class="kbm-jurnal-only" role="status">
            <p>
              <strong>Mode Tanpa Tes:</strong> Cukup lengkapi Absen Santri dan isi <em>Jurnal Pembelajaran</em> di bawah.
              Tombol tes Jilid disembunyikan agar pengisian lebih ringkas.
            </p>
            <label class="kbm-jurnal-sync">
              <input v-model="recordJournalToKps" type="checkbox" />
              <span>Catat materi jurnal ke <strong>Kartu Prestasi</strong> santri hadir agar tetap tampil &amp; bisa diparaf wali</span>
            </label>
          </div>

          <p v-if="kpsNote && kbmFocus !== 'jurnal' && kbmFocus !== 'materi' && !(kpsCan && (tesMode === 'drill' || tesMode === 'materi'))" class="kbm-tes-note" :class="{ 'is-warn': !kpsCan }" role="status">
            {{ kpsNote }}
            <strong v-if="kpsCan">{{ testedCount }} dari {{ hadirRoster.length }} dicatat.</strong>
          </p>

          <KpsDrill
            v-if="kpsCan && (kbmFocus === 'jilid' || (kbmFocus === 'quran' && String(selectedLevelId) === '7'))"
            v-show="tesMode === 'drill'"
            :key="`${targetDate}|${selectedSlotId}|${selectedLevelId}|${kbmFocus}`"
            class="kbm-drill"
            :students="hadirRoster.map(kpsSantri)"
            :kps="kps"
            :level="String(selectedLevelId)"
            :force-base="kbmFocus === 'quran' ? 'quran' : 'jilid'"
            @saved="(ids) => ids.forEach(markTested)"
          />

          <KpsMateri
            v-if="kpsCan && (kbmFocus === 'materi' || (kbmFocus === 'quran' && tesMode === 'materi'))"
            :key="`materi|${targetDate}|${selectedSlotId}|${selectedLevelId}|${kbmFocus}`"
            class="kbm-drill"
            :students="hadirRoster.map(kpsSantri)"
            :kps="kps"
            :default-topic="kbmFocus === 'quran' ? `Tadarrus Al-Qur'an` : (journalForm.material || '')"
            :default-category="kbmFocus === 'quran' ? 'tadarrus' : ''"
            @saved="onMateriSaved"
          />

          <!-- Santri Search -->
          <div v-if="roster.length > 6" class="roster-search-box">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Cari nama atau panggilan..."
              class="form-input search-input"
            />
          </div>

          <!-- Roster List -->
          <PageSkeleton v-if="loadingLevelContext" variant="inline" :rows="6" class="py-4" label="Memuat roster santri" />

          <div v-else-if="filteredRoster.length === 0" class="py-6 text-center text-gray-500">
            <p v-if="searchQuery">Tidak ada santri dengan nama "{{ searchQuery }}"</p>
            <p v-else>Roster santri belum tersedia untuk Jilid ini. Hubungi Admin.</p>
          </div>

          <div v-else class="roster-list">
            <div
              v-for="santri in filteredRoster"
              :key="santri.santriId"
              class="santri-item"
              :class="santri.status ? `status-${santri.status}` : 'status-kosong'"
            >
              <div class="santri-name-col">
                <span class="santri-avatar" :class="{ 'is-kosong': !santri.status }">{{ santri.name.charAt(0).toUpperCase() }}</span>
                <div class="santri-name-stack">
                  <div class="santri-name-line">
                    <span class="santri-name">{{ santri.name }}</span>
                    <button
                      v-if="!santri.titip"
                      type="button"
                      class="btn-rename-santri"
                      @click.stop="openRenameModal(santri)"
                      title="Ubah Nama Santri"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>
                  </div>
                  <span v-if="santri.nickname" class="kbm-nickname">Panggilan: <em>{{ santri.nickname }}</em></span>
                  <!-- the labels get their own line, so they never squeeze the name on a phone -->
                  <div v-if="!santri.status || santri.pjCheck || santri.titip" class="santri-flags">
                    <span v-if="!santri.status" class="kosong-badge">Dikosongkan</span>
                    <span v-if="santri.pjCheck === 'alfa'" class="pj-check-badge">Dialfa {{ santri.presenceByName || 'PJ' }} saat absen awal, pastikan</span>
                    <span v-else-if="santri.pjCheck === 'unseen'" class="pj-check-badge is-unseen">Belum tercatat saat absen awal, pastikan</span>
                    <span v-if="santri.titip" class="titip-badge">Titipan · {{ santri.titip.classId === '7' ? 'Marhalah' : `Jilid ${santri.titip.classId}` }}</span>
                  </div>
                </div>
              </div>

              <div class="status-pills">
                <button
                  type="button"
                  class="pill-btn pill-hadir"
                  :class="{ active: santri.status === 'hadir' }"
                  @click="setSantriStatus(santri.santriId, 'hadir')"
                >
                  Hadir
                </button>
                <button
                  type="button"
                  class="pill-btn pill-sakit"
                  :class="{ active: santri.status === 'sakit' }"
                  @click="setSantriStatus(santri.santriId, 'sakit')"
                >
                  Sakit
                </button>
                <button
                  type="button"
                  class="pill-btn pill-izin"
                  :class="{ active: santri.status === 'izin' }"
                  @click="setSantriStatus(santri.santriId, 'izin')"
                >
                  Izin
                </button>
                <button
                  type="button"
                  class="pill-btn pill-alpa"
                  :class="{ active: santri.status === 'alfa' }"
                  @click="setSantriStatus(santri.santriId, 'alfa')"
                >
                  Alfa
                </button>
              </div>

              <KpsRow
                v-if="kpsCan && (kbmFocus === 'jilid' || kbmFocus === 'quran') && tesMode === 'satu' && santri.status === 'hadir'"
                :santri="kpsSantri(santri)"
                :kps="kps"
                :active-kind="kbmFocus === 'quran' ? 'quran' : 'jilid'"
                @open="openKps"
                @tested="markTested"
              />
            </div>
          </div>

          <!-- Inactive / Graduated Santri Info List -->
          <div v-if="inactiveSantri.length > 0" class="inactive-santri-section">
            <div class="inactive-header">
              <div class="inactive-icon-wrap">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
              </div>
              <div>
                <h3 class="inactive-title">Santri Nonaktif / Lulus ({{ inactiveSantri.length }})</h3>
                <p class="inactive-desc">
                  Santri dengan status Lulus atau Nonaktif otomatis dikecualikan dari absensi harian
                </p>
              </div>
            </div>

            <div class="inactive-list">
              <div
                v-for="st in inactiveSantri"
                :key="st.id || st.santriId"
                class="inactive-item"
              >
                <div class="inactive-item-main">
                  <span class="inactive-avatar">{{ (st.name || '?').charAt(0).toUpperCase() }}</span>
                  <span class="inactive-name">{{ st.name }}</span>
                </div>
                <span
                  class="badge-status-santri"
                  :class="'badge-santri-' + (st.status || 'nonaktif').toLowerCase()"
                >
                  {{ (st.status || '').toLowerCase() === 'lulus' ? 'Lulus' : 'Nonaktif' }}
                </span>
              </div>
            </div>
          </div>
        </section>

        <!-- Section 4: Journal & Curriculum -->
        <section v-if="selectedLevelId && !pjAsk" class="workspace-section glass-card">
          <div class="section-header">
            <span class="step-num">4</span>
            <div class="flex-1">
              <div class="flex-between">
                <h2>Jurnal Pembelajaran</h2>
                <span v-if="curriculum?.advancesRpp" class="badge badge-rpp">
                  Melanjutkan RPP • Pertemuan ke-{{ curriculum.meetingNumber }}
                </span>
                <span v-else class="badge badge-special">
                  {{ curriculum?.isThursdaySpecial ? 'Agenda Khusus Kamis Malam • RPP Tetap' : 'Kegiatan Khusus' }}
                </span>
              </div>
              <p v-if="curriculum?.material">Materi kurikulum tersedia untuk pertemuan ini. Anda dapat menggunakannya atau menulis materi sendiri.</p>
              <p v-else>Tuliskan materi KBM {{ dayWord }}, atau klik pilihan cepat di bawah.</p>
            </div>
          </div>

          <!-- RPP Suggestion Box (If available from curriculum) -->
          <div v-if="curriculum?.material" class="rpp-suggestion-box">
            <div class="rpp-suggestion-info">
              <span class="rpp-sparkle">✨</span>
              <div>
                <span class="rpp-sug-title">{{ curriculum?.advancesRpp ? `Saran RPP Pertemuan ke-${curriculum.meetingNumber}:` : 'Agenda Khusus (Tidak Menggeser RPP):' }}</span>
                <strong class="rpp-sug-text">"{{ curriculum.material }}"</strong>
              </div>
            </div>
            <button 
              type="button" 
              class="btn btn-outline-success btn-sm btn-use-rpp" 
              @click="applyRppCurriculum"
            >
              Gunakan Saran Ini
            </button>
          </div>

          <!-- Quick Template Chips for Teaching Topics -->
          <div class="quick-materials-wrap">
            <span class="quick-materials-label">💡 Pilihan Cepat (Klik untuk Mengisi):</span>
            <div class="quick-materials-chips">
              <button
                v-for="chip in quickMaterialOptions"
                :key="chip"
                type="button"
                class="quick-mat-chip"
                :class="{ active: isChipActive(chip) }"
                @click="applyQuickMaterial(chip)"
              >
                {{ chip }}
              </button>
            </div>
          </div>

          <div v-if="testLine" class="journal-from-test">
            <span>Dari tes mengaji: <strong>{{ testLine }}</strong></span>
            <button type="button" class="btn btn-outline-success btn-sm" :disabled="journalForm.material.includes(testLine)" @click="fillFromTests">
              {{ journalForm.material.includes(testLine) ? 'Sudah di jurnal ✓' : 'Isi dari tes' }}
            </button>
          </div>

          <div class="journal-fields">
            <div class="form-group">
              <label class="form-label">
                Materi Inti / Pokok <span class="required">*</span>
              </label>
              <input
                v-model="journalForm.material"
                type="text"
                class="form-input"
                placeholder="Contoh: Baca Tartil hal. 14, Hafalan Surat An-Nas..."
                required
              />
            </div>

            <div class="form-group">
              <label class="form-label">
                Materi Penunjang / Deskripsi
              </label>
              <textarea
                v-model="journalForm.supportingMaterial"
                rows="2"
                class="form-textarea"
                placeholder="Penjelasan ringkas materi pendukung atau evaluasi santri..."
              ></textarea>
              <p class="form-hint-wali">Bila diisi, tampil di portal wali santri.</p>
            </div>

            <div class="form-group">
              <label class="form-label">
                Catatan Pembelajaran (Opsional)
              </label>
              <textarea
                v-model="journalForm.notes"
                rows="2"
                class="form-textarea"
                placeholder="Contoh: Alhamdulillah santri lancar; mohon dimurajaah di rumah..."
              ></textarea>
              <p class="form-hint-wali">Bila diisi, tampil di portal wali santri jilid ini. Hal internal jangan ditulis di sini.</p>
            </div>
          </div>
        </section>
      </div>

      <!-- Right Column: Verification & Submit Panel -->
      <aside class="workspace-sidebar">
        <div class="summary-panel glass-card">
          <h3>Ringkasan KBM</h3>
          <p class="summary-subtitle">Periksa sebelum menyimpan</p>

          <ul class="summary-checklist">
            <li class="check-item" :class="{ ok: isTeacherPresentForWorkspace }">
              <span class="check-icon">{{ isTeacherPresentForWorkspace ? '✓' : '✗' }}</span>
              <span>Guru Hadir ({{ teacherPresenceLabel }})</span>
            </li>
            <li class="check-item" :class="{ ok: selectedSlotId }">
              <span class="check-icon">{{ selectedSlotId ? '✓' : '○' }}</span>
              <span>Sesi: {{ selectedSlotId === 'wave_2' ? 'Malam' : 'Sore' }}</span>
            </li>
            <li class="check-item" :class="{ ok: selectedLevelId }">
              <span class="check-icon">{{ selectedLevelId ? '✓' : '○' }}</span>
              <span>Jilid: {{ currentLevelName || 'Belum Dipilih' }}</span>
            </li>
            <li class="check-item" :class="{ ok: recordedCount > 0 }">
              <span class="check-icon">{{ recordedCount > 0 ? '✓' : '○' }}</span>
              <span>
                Santri: {{ stats.hadir }} Hadir<template v-if="stats.kosong > 0"> · {{ stats.kosong }} Kosong</template> (Total {{ roster.length }})
              </span>
            </li>
            <li class="check-item" :class="{ ok: !!journalForm.material.trim() }">
              <span class="check-icon">{{ journalForm.material.trim() ? '✓' : '○' }}</span>
              <span>Jurnal: {{ journalForm.material.trim() ? 'Siap' : 'Belum Lengkap' }}</span>
            </li>
          </ul>

          <div class="submit-action-box">
            <button
              type="button"
              class="btn btn-primary btn-lg w-full btn-save-kbm"
              :disabled="!canSubmit || submitting"
              @click="submitKbm"
            >
              <span v-if="submitting">Menyimpan KBM...</span>
              <span v-else-if="isAlreadySavedForCurrentSlot">SESI INI SUDAH TERSIMPAN</span>
              <span v-else>SIMPAN KBM</span>
            </button>
            <p v-if="isAlreadySavedForCurrentSlot" class="text-center text-xs text-amber-600 font-semibold mt-2">
              Pilih Jilid / Marhalah lain di atas untuk mengisi kelas berikutnya.
            </p>
            <p v-else-if="!canSubmit && selectedLevelId" class="text-center text-xs text-gray-500 mt-2">
              {{ pjAsk ? 'Pilih dulu: menjadi PJ Absen, atau hanya isi jilid Antum.' : recordedCount === 0 ? 'Pilih status minimal 1 santri untuk menyimpan.' : 'Lengkapi materi jurnal untuk menyimpan.' }}
            </p>
          </div>
        </div>
      </aside>
    </div>

    <!-- Success Modal (under <body>: above the phone bars like the other pop-ups) -->
    <Teleport to="body">
      <div v-if="showSuccessModal" class="modal-backdrop">
        <div class="modal-card glass-card text-center">
          <div class="success-icon-wrap">✓</div>
          <h2>KBM Berhasil Disimpan!</h2>
          <p class="modal-desc">
            Sesi mengajar <strong>{{ currentLevelName }} ({{ selectedSlotId === 'wave_2' ? 'Malam' : 'Sore' }})</strong> telah tercatat beserta absensi santri dan jurnal.
          </p>
  
          <div class="modal-summary-box">
            <div>✓ Sesi Mengajar Tersimpan</div>
            <div>✓ Absensi {{ recordedCount }} Santri<template v-if="stats.kosong > 0"> ({{ stats.kosong }} dikosongkan)</template></div>
            <div>✓ Jurnal Pembelajaran Terarsip</div>
          </div>
  
          <div class="modal-actions">
            <!-- Backfill All Complete State (Celebrate & Primary Action to LPJ) -->
            <div v-if="isAllBackfillFilled" class="backfill-completed-hero">
              <div class="completed-hero-badge">🎉 LPJ Siap Diajukan!</div>
              <p class="completed-hero-text">
                Alhamdulillah! Seluruh hari KBM bulan <strong>{{ formattedPeriodName }}</strong> sudah lengkap terisi.
              </p>
              <button 
                type="button" 
                class="btn btn-primary btn-finish-lpj w-full"
                @click="handleReturnToLpj"
              >
                Lihat & Ajukan LPJ {{ formattedPeriodName }} →
              </button>
            </div>

            <!-- Backfill Next Day Option (Primary when in backfill mode and has next day to fill) -->
            <button 
              v-else-if="isBackfill && nextDateToFill" 
              type="button" 
              class="btn btn-primary btn-next-day w-full"
              @click="handleContinueNextDay"
            >
              <div class="btn-next-day-content">
                <span class="btn-next-day-title">➡️ Lanjut ke Hari Berikutnya</span>
                <span class="btn-next-day-subtitle">
                  {{ formatShortDate(nextDateToFill) }}
                  <template v-if="backfillNav?.unfilledCount !== undefined">
                    • Sisa {{ Math.max(0, backfillNav.unfilledCount) }} hari lagi
                  </template>
                </span>
              </div>
            </button>

            <!-- Multi-Session: Add another session for another Jilid on this date -->
            <button 
              type="button" 
              class="btn w-full"
              :class="isAllBackfillFilled ? 'btn-outline-secondary mt-2' : ((isBackfill && nextDateToFill) ? 'btn-secondary mt-2' : 'btn-primary')"
              @click="handleAddNewSession"
            >
              + Isi Jilid / Sesi Lain di Tanggal Ini
            </button>

            <!-- Return to LPJ / Attendance -->
            <button 
              v-if="!isAllBackfillFilled"
              type="button" 
              class="btn btn-outline-secondary w-full mt-2" 
              @click="isBackfill ? handleReturnToLpj() : handleReturnDaily()"
            >
              {{ isBackfill ? (dailyContext?.lpj?.eligible ? (formattedPeriodName ? `← Kembali ke LPJ ${formattedPeriodName}` : '← Kembali ke LPJ') : '← Kembali ke KBM') : (returnsToKbm ? '← Selesai & Kembali ke KBM' : '← Selesai & Kembali ke Absensi') }}
            </button>
          </div>
        </div>
      </div>

    </Teleport>

    <!-- Modal Ubah Nama Santri (Teleport to body for viewport centering) -->
    <Teleport to="body">
      <div v-if="renamingSantri" class="modal-overlay" @click.self="closeRenameModal">
        <div class="modal glass-card rename-modal-card">
          <div class="rename-modal-header">
            <div class="rename-header-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </div>
            <div>
              <h3 class="modal-title">Ubah Nama Santri</h3>
              <p class="modal-subtitle">{{ currentLevelName }}</p>
            </div>
          </div>

          <form @submit.prevent="submitRename" class="rename-modal-body">
            <div class="form-group mb-4">
              <label class="form-label font-semibold">Nama Lengkap Santri:</label>
              <input
                ref="renameInputRef"
                v-model="renameFormName"
                type="text"
                class="form-input rename-input"
                placeholder="Contoh: Muhammad Rizky Pratama"
                required
                :disabled="renamingLoading"
              />
              <small class="help-text">
                Ubah nama panggilan menjadi nama lengkap santri untuk keperluan administrasi dan laporan.
              </small>
            </div>

            <div v-if="renameError" class="alert alert-error mb-3">
              {{ renameError }}
            </div>

            <div class="modal-action-buttons">
              <button
                type="button"
                class="btn btn-secondary"
                :disabled="renamingLoading"
                @click="closeRenameModal"
              >
                Batal
              </button>
              <button
                type="submit"
                class="btn btn-primary"
                :disabled="renamingLoading || !renameFormName.trim()"
              >
                {{ renamingLoading ? "Menyimpan..." : "Simpan Nama" }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <KpsTestSheet :open="kpsSheet.open" :santri="kpsSheet.santri" :start-kind="kpsSheet.kind" :hadir="true" :kps="kps" :my-name="authStore.user?.displayName || ''" @close="kpsSheet.open = false" @saved="({ santriId }) => markTested(santriId)" />
    <PjHoldFx />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { useRoute, useRouter, onBeforeRouteLeave } from 'vue-router';
import api from '@/services/api';
import PageSkeleton from '@/components/PageSkeleton.vue';
import { useToast } from '@/composables/useToast';
import { useDialog } from '@/composables/useDialog';
import { useAuthStore } from '@/stores/auth';
import { normalizeSlotId } from '@/utils/sessionSlot';
import { normalizeStudentStatus } from '@/utils/journalState';
import { normalizeLevel } from '@/utils/kbmCalendar';
import KpsRow from '@/components/kps/KpsRow.vue';
import KpsTestSheet from '@/components/kps/KpsTestSheet.vue';
import KpsDrill from '@/components/kps/KpsDrill.vue';
import KpsMateri from '@/components/kps/KpsMateri.vue';
import PjOpenCard from '@/components/absen/PjOpenCard.vue';
import PjHoldFx from '@/components/absen/PjHoldFx.vue';
import { useKpsDay } from '@/composables/useKpsDay';
import { journalFromTests, applyJournalLine } from '@/utils/kpsJournal';
import { placeText } from '@/utils/kps';

const route = useRoute();
const authStore = useAuthStore();
const router = useRouter();
const { success, error: showError, warning } = useToast();

function getTodayWibString() {
  const d = new Date();
  const utcMs = d.getTime() + (d.getTimezoneOffset() * 60000);
  const wibDate = new Date(utcMs + (7 * 60 * 60000));
  return `${wibDate.getFullYear()}-${String(wibDate.getMonth() + 1).padStart(2, '0')}-${String(wibDate.getDate()).padStart(2, '0')}`;
}

// Query Parameters (reactive to URL query changes)
const targetDate = computed(() => (typeof route.query.date === 'string' ? route.query.date : getTodayWibString()));
const isBackfill = computed(() => route.query.isBackfill === 'true' && targetDate.value < getTodayWibString());
const reportId = computed(() => (typeof route.query.reportId === 'string' ? route.query.reportId : null));
const effectiveReportId = computed(() => reportId.value || dailyContext.value?.lpj?.reportId || null);

// Came from the KBM calendar (or fills an earlier day): back to that calendar on this day, else to the attendance page.
// The workspace may show an earlier day: never call it "hari ini" then.
const isTodayTarget = computed(() => targetDate.value === getTodayWibString());
const dayWord = computed(() => (isTodayTarget.value ? 'hari ini' : 'di tanggal ini'));
const returnsToKbm = computed(() => route.query.from === 'kbm' || targetDate.value < getTodayWibString());
const kbmDayLink = computed(() => `/dashboard/kbm?date=${targetDate.value}`);
const returnDailyLabel = computed(() => (returnsToKbm.value ? '← Kembali ke KBM' : '← Kembali ke Absensi'));
function handleReturnDaily() {
  router.push(returnsToKbm.value ? kbmDayLink.value : '/dashboard/attendance');
}

// State
const loadingContext = ref(true);
const loadingLevelContext = ref(false);
const submitting = ref(false);
const showSuccessModal = ref(false);

const dailyContext = ref(null);
const blockingError = ref(null);

const selectedSlotId = ref('wave_1');
// A sesi of today opens at its start (the server refuses earlier: utils/session_window.js)
const SLOT_START = { wave_1: '15:30', wave_2: '18:00' };
const clockTick = ref(Date.now());
let clockTimer = null;
const wibClockNow = () => new Date(clockTick.value + 7 * 3600 * 1000).toISOString().slice(11, 16);
const slotNotOpen = (slot) => targetDate.value === getTodayWibString() && wibClockNow() < (SLOT_START[slot] || '15:30');
const selectedLevelId = ref('');
// The sesi is set for the teacher (admin schedule -> latest KBM -> time of day); the picker opens only on "Ganti".
const slotPickerOpen = ref(false);
const roster = ref([]);
const rainMode = ref(false);
const inactiveSantri = ref([]);
const presenceNote = ref(null);
const titipAway = ref([]); // children of this jilid dititipkan elsewhere that day (not on this form)
const curriculum = ref(null);
const searchQuery = ref('');

const journalForm = ref({
  material: '',
  supportingMaterial: '',
  notes: ''
});

// Quick Material Options & Handlers
const quickMaterialOptions = [
  "📖 Baca Tartil",
  "📖 Baca Iqro'",
  "📖 Tadarrus Al-Qur'an",
  "🧠 Hafalan Surat Pendek",
  "🤲 Doa Harian & Hadits",
  "🕌 Fasholatan & Wudhu",
  "✍️ Tajwid Aplikatif",
  "📝 Murojaah & Evaluasi"
];

function isChipActive(chipText) {
  const cleanText = chipText.replace(/^[^\w\s\u0600-\u06FF']+\s*/, '');
  return journalForm.value.material === cleanText || journalForm.value.material.startsWith(cleanText);
}

function applyQuickMaterial(chipText) {
  const cleanText = chipText.replace(/^[^\w\s\u0600-\u06FF']+\s*/, '');
  // Replace input content directly (toggle off if clicked again)
  if (journalForm.value.material === cleanText) {
    journalForm.value.material = '';
  } else {
    journalForm.value.material = cleanText;
  }
}

function applyRppCurriculum() {
  if (curriculum.value?.material) {
    journalForm.value.material = curriculum.value.material;
    if (curriculum.value.supportingMaterial) {
      journalForm.value.supportingMaterial = curriculum.value.supportingMaterial;
    }
    success('Materi kurikulum RPP berhasil diterapkan.');
  }
}

// Rename Santri State & Handlers
const renamingSantri = ref(null);
const renameFormName = ref('');
const renamingLoading = ref(false);
const renameError = ref('');
const renameInputRef = ref(null);

function openRenameModal(santri) {
  renamingSantri.value = santri;
  renameFormName.value = santri.name;
  renameError.value = '';
  setTimeout(() => {
    renameInputRef.value?.focus();
    renameInputRef.value?.select();
  }, 100);
}

function closeRenameModal(force = false) {
  if (renamingLoading.value && !force) return;
  renamingSantri.value = null;
  renameFormName.value = '';
  renameError.value = '';
}

async function submitRename() {
  if (!renamingSantri.value || !renameFormName.value.trim() || renamingLoading.value) return;
  const santriId = renamingSantri.value.santriId || renamingSantri.value.id;
  const newName = renameFormName.value.trim();

  renamingLoading.value = true;
  renameError.value = '';
  try {
    const res = await api.patch(`/santri/${santriId}/name`, {
      name: newName
    });
    const updatedName = res.data?.name || res.data?.santri?.name || newName;
    if (renamingSantri.value) {
      renamingSantri.value.name = updatedName;
    }
    // Update in roster if exists
    if (roster.value && Array.isArray(roster.value)) {
      const found = roster.value.find((r) => (r.santriId || r.id) === santriId);
      if (found) found.name = updatedName;
    }
    success(`✅ Nama santri berhasil diubah menjadi "${updatedName}"!`);
    renamingLoading.value = false;
    closeRenameModal(true);
  } catch (err) {
    renameError.value = err.response?.data?.error || 'Gagal mengubah nama santri.';
  } finally {
    renamingLoading.value = false;
  }
}


// Formatted Strings
const formattedHeaderDate = computed(() => {
  if (!targetDate.value) return '';
  const [y, m, d] = targetDate.value.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
});

const formattedPeriodName = computed(() => {
  if (!dailyContext.value?.period) return '';
  const [y, m] = dailyContext.value.period.split('-').map(Number);
  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  return `${monthNames[m - 1]} ${y}`;
});

// Backfill Navigation
const backfillNav = computed(() => dailyContext.value?.backfillNavigation || null);

const isAllBackfillFilled = computed(() => {
  if (!isBackfill.value || !backfillNav.value) return false;
  return backfillNav.value.isAllFilled === true || backfillNav.value.unfilledCount === 0;
});

const nextDateToFill = computed(() => {
  if (!backfillNav.value || isAllBackfillFilled.value) return null;
  return backfillNav.value.nextUnfilledDate || null;
});

function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  });
}

function handleNavigateDate(targetDateStr) {
  if (!targetDateStr) return;
  showSuccessModal.value = false;
  const currentReportId = effectiveReportId.value;
  router.push({
    query: {
      ...route.query,
      date: targetDateStr,
      ...(currentReportId ? { reportId: currentReportId } : {})
    }
  });
}

function handleContinueNextDay() {
  if (nextDateToFill.value) {
    handleNavigateDate(nextDateToFill.value);
  }
}

watch(() => route.query.date, async (newDate, oldDate) => {
  if (newDate && newDate !== oldDate) {
    selectedLevelId.value = '';
    roster.value = [];
    titipAway.value = [];
    inactiveSantri.value = [];
    curriculum.value = null;
    journalForm.value = {
      material: '',
      supportingMaterial: '',
      notes: ''
    };
    showSuccessModal.value = false;
    await loadDailyContext();
  }
});

// Level Catalog Filter
const jilidLevels = computed(() => {
  const list = dailyContext.value?.availableLevelContexts || [];
  return list.filter(item => {
    const num = Number(item.levelId);
    return num >= 1 && num <= 6;
  });
});

const marhalahLevels = computed(() => {
  const list = dailyContext.value?.availableLevelContexts || [];
  return list.filter(item => {
    const num = Number(item.levelId);
    return num >= 7 && num <= 9;
  });
});

const currentLevelName = computed(() => {
  const all = dailyContext.value?.availableLevelContexts || [];
  const found = all.find(c => String(c.levelId) === String(selectedLevelId.value));
  return found?.levelName || '';
});

// Filtered Roster by Search (matches full name or verified nickname)
const filteredRoster = computed(() => {
  if (!searchQuery.value.trim()) return roster.value;
  const q = searchQuery.value.toLowerCase();
  return roster.value.filter(
    s => (s.name || '').toLowerCase().includes(q) || (s.nickname || '').toLowerCase().includes(q)
  );
});

// Roster Attendance Counts
const stats = computed(() => {
  const count = { hadir: 0, sakit: 0, izin: 0, alfa: 0, kosong: 0 };
  for (const s of roster.value) {
    const status = normalizeStudentStatus(s.status);
    if (status && count[status] !== undefined) {
      count[status]++;
    } else {
      count.kosong++;
    }
  }
  return count;
});

const recordedCount = computed(() => stats.value.hadir + stats.value.sakit + stats.value.izin + stats.value.alfa);

// Check if a level is already saved for the selected slot
function isLevelSavedInSelectedSlot(levelId) {
  const sessions = dailyContext.value?.existingSessions || [];
  return sessions.some(s => 
    normalizeSlotId(s.sessionSlotId) === selectedSlotId.value &&
    normalizeLevel(s.levelId || s.classId) === normalizeLevel(levelId)
  );
}

const isAlreadySavedForCurrentSlot = computed(() => {
  if (!selectedLevelId.value) return false;
  return isLevelSavedInSelectedSlot(selectedLevelId.value);
});

function statusDisplayLabel(status) {
  if (!status) return '-';
  const s = String(status).toLowerCase();
  if (s === 'hadir') return 'Hadir';
  if (s === 'izin') return 'Izin';
  if (s === 'sakit') return 'Sakit';
  if (s === 'alpa' || s === 'alfa') return 'Alfa';
  if (s === 'tidak_hadir') return 'Tidak Hadir';
  return String(status);
}

const isTeacherPresentForWorkspace = computed(() => {
  const isLpjBackfill = (dailyContext.value?.isBackfill || isBackfill.value) && dailyContext.value?.lpj?.eligible;
  if (isLpjBackfill) {
    return !dailyContext.value?.teacherAttendance?.exists || dailyContext.value?.teacherAttendance?.status === 'hadir';
  }
  return dailyContext.value?.teacherAttendance?.status === 'hadir';
});

const teacherPresenceLabel = computed(() => {
  if (dailyContext.value?.teacherAttendance?.status === 'hadir') {
    return 'Hadir';
  }
  if (dailyContext.value?.teacherAttendance?.exists) {
    return statusDisplayLabel(dailyContext.value.teacherAttendance.status);
  }
  if ((dailyContext.value?.isBackfill || isBackfill.value) && dailyContext.value?.lpj?.eligible) {
    return 'Otomatis untuk LPJ';
  }
  return 'Belum Absen';
});

// Submission Validation
// Badal
const isBadal = ref(false);
const substituteFor = ref('');
const teachers = ref([]);
const teachersLoading = ref(false);
const otherTeachers = computed(() => teachers.value.filter((t) => t.id !== authStore.user?.id));
watch(isBadal, async (on) => {
  if (!on) {
    substituteFor.value = '';
    return;
  }
  if (teachers.value.length || teachersLoading.value) return;
  teachersLoading.value = true;
  try {
    const { data } = await api.get('/users/teachers/public');
    teachers.value = Array.isArray(data) ? data : [];
  } catch {
    showError('Gagal memuat daftar guru.');
  } finally {
    teachersLoading.value = false;
  }
});

const canSubmit = computed(() => {
  return (
    isTeacherPresentForWorkspace.value &&
    !pjAsk.value &&
    (!isBadal.value || !!substituteFor.value) &&
    !isAlreadySavedForCurrentSlot.value &&
    !!selectedSlotId.value &&
    !!selectedLevelId.value &&
    recordedCount.value > 0 &&
    !!journalForm.value.material.trim()
  );
});

/* ---------------------------------------------------------------- PJ Absen of the sesi this KBM belongs to */
// { pj, ask, role } from level-context; "Hanya isi jilid" is kept for this teacher, day and sesi (a second jilid of the
// same sesi is not asked again)
const absenPj = ref(null);
const pjSkipped = ref(false);
const slotLabelNow = computed(() => (selectedSlotId.value === 'wave_2' ? 'Malam' : 'Sore'));
const pjSkipKey = () => `tpq.pjSkip.${authStore.user?.id || ''}.${targetDate.value}.${selectedSlotId.value}`;
function setAbsenPj(info) {
  absenPj.value = info || null;
  try {
    pjSkipped.value = !!info?.ask && sessionStorage.getItem(pjSkipKey()) === '1';
  } catch {
    pjSkipped.value = false;
  }
}
const pjAsk = computed(() => !!selectedLevelId.value && !!absenPj.value?.ask && !pjSkipped.value && !isAlreadySavedForCurrentSlot.value);
const pjLine = computed(() => {
  if (!selectedLevelId.value || !absenPj.value) return '';
  const pj = absenPj.value.pj;
  if (pj) return `PJ Absen ${slotLabelNow.value}: ${pj.guruName}${pj.guruId === authStore.user?.id ? ' (Antum)' : ''}`;
  return pjSkipped.value ? `Sesi ${slotLabelNow.value} belum punya PJ Absen. Antum mengisi ${currentLevelName.value} saja.` : '';
});
function onlyMyJilid() {
  pjSkipped.value = true;
  try {
    sessionStorage.setItem(pjSkipKey(), '1');
  } catch {
    /* private mode: asked again next time */
  }
  remindPjCheck();
}
function pjReopen() {
  pjSkipped.value = false;
  try {
    sessionStorage.removeItem(pjSkipKey());
  } catch {
    /* private mode */
  }
}
// opened: as PJ, or as helper when another teacher was just ahead; null: the server does not let this one open it
function onPjOpened(data) {
  if (!data) return onlyMyJilid();
  pjSkipped.value = false;
  absenPj.value = { pj: data.pj, role: data.role, ask: false };
  remindPjCheck();
}

// Slot helpers
function getSavedSessionsForSlot(slotId) {
  const sessions = dailyContext.value?.existingSessions || [];
  return sessions.filter(s => normalizeSlotId(s.sessionSlotId) === slotId);
}

function getSavedSessionsNamesForSlot(slotId) {
  const list = getSavedSessionsForSlot(slotId);
  // 7 (old 8 / 9) is the Marhalah class, never "Jilid 7"
  return list.map(s => s.className || (['7', '8', '9'].includes(String(s.classId || s.levelId)) ? 'Marhalah' : `Jilid ${s.classId || s.levelId}`)).join(', ');
}

// The jilid this teacher usually teaches in the selected sesi and has not saved today (from the server).
const suggestedLevelForSlot = computed(() => {
  const bySlot = dailyContext.value?.suggestedLevelsBySlot;
  if (bySlot && Object.prototype.hasOwnProperty.call(bySlot, selectedSlotId.value)) return bySlot[selectedSlotId.value] || null;
  return dailyContext.value?.suggestedLevelId || null; // older server
});

// The selected sesi already has KBM today and nothing usual is left to fill.
const slotDoneToday = computed(() => getSavedSessionsForSlot(selectedSlotId.value).length > 0 && !suggestedLevelForSlot.value);

const slotSourceText = computed(() => {
  const source = dailyContext.value?.defaultSlot?.source;
  if (source === 'jadwal') return 'Sesuai jadwal Anda dari admin';
  if (source === 'riwayat') return 'Sesuai KBM terakhir Anda';
  if (source === 'jam') return 'Menyesuaikan jam sekarang';
  return 'Sesi yang dijalankan';
});

function clearLevelSelection() {
  selectedLevelId.value = '';
  roster.value = [];
  rainMode.value = false;
  titipAway.value = [];
  inactiveSantri.value = [];
  curriculum.value = null;
  journalForm.value.material = '';
  journalForm.value.supportingMaterial = '';
}

// Start from the teacher's usual jilid in the selected sesi, unless it is already saved today.
function preselectLevelForSlot() {
  const level = suggestedLevelForSlot.value;
  if (level && !isLevelSavedInSelectedSlot(level)) selectLevel(level);
}

// Select Slot
function selectSlot(slotId) {
  selectedSlotId.value = slotId;
}

// "Ganti" -> a sesi picked by hand: keep a chosen jilid unless it is already saved in that sesi.
function chooseSlot(slotId) {
  const changed = slotId !== selectedSlotId.value;
  selectSlot(slotId);
  slotPickerOpen.value = false;
  if (!changed) return;
  if (selectedLevelId.value && isLevelSavedInSelectedSlot(selectedLevelId.value)) clearLevelSelection();
  if (!selectedLevelId.value) preselectLevelForSlot();
  // the roster starts from Absen Santri of the sesi: reload it for the new sesi
  else loadLevelContext(selectedLevelId.value);
}

// Select Level
async function selectLevel(levelId) {
  selectedLevelId.value = String(levelId);
  await loadLevelContext(levelId);
}

// Set all santri to present
function markAllPresent() {
  rainMode.value = false;
  for (const s of roster.value) {
    s.status = 'hadir';
  }
}

// Mode Hujan / Toleransi Cuaca: leave absent students empty so they are not marked alfa or messaged via WA
function toggleRainMode() {
  if (!rainMode.value) {
    rainMode.value = true;
    const hasPrefilled = roster.value.some((s) => s.fromPresence);
    const hasAlfa = roster.value.some((s) => normalizeStudentStatus(s.status) === 'alfa');
    for (const s of roster.value) {
      const st = normalizeStudentStatus(s.status);
      if (hasPrefilled) {
        if (!s.fromPresence || st === 'alfa') s.status = '';
      } else if (hasAlfa) {
        if (st === 'alfa') s.status = '';
      } else {
        s.status = '';
      }
    }
  } else {
    rainMode.value = false;
    for (const s of roster.value) {
      if (!normalizeStudentStatus(s.status)) s.status = 'hadir';
    }
  }
}

function clearAlfaToEmpty() {
  rainMode.value = true;
  for (const s of roster.value) {
    if (normalizeStudentStatus(s.status) === 'alfa') s.status = '';
  }
}

// Set individual santri status (tap active pill again to leave empty / dikosongkan). A child with a test today is
// present by definition: changing that asks first and takes the test back.
async function setSantriStatus(santriId, status) {
  const santri = roster.value.find(s => s.santriId === santriId);
  if (!santri) return;
  const next = santri.status === status ? '' : status;
  const tests = testsOf(santriId);
  if (next !== 'hadir' && tests.length) {
    const sure = await ask({
      title: `Hapus tes ${santri.name}?`,
      message: `Ananda sudah dites hari ini (${tests.map((t) => placeText(t.kind, t)).join(', ')}). Bila tidak hadir, tesnya dihapus.`,
      confirmText: 'Hapus tes & ubah',
      cancelText: 'Tetap hadir',
      tone: 'danger',
    });
    if (!sure) return;
    try {
      for (const t of tests) await kps.removeDetail({ date: targetDate.value, slot: selectedSlotId.value, santriId, kind: t.kind });
    } catch (err) {
      showError(err.response?.data?.error || 'Tes belum terhapus. Coba lagi.');
      return;
    }
  }
  santri.status = santri.status === status ? '' : status;
}

/* ---------------------------------------------------------------- tes mengaji in the KBM (composables/useKpsDay.js) */
const kps = useKpsDay({ onRefused: (msg) => showError(msg), extra: { markHadir: true } });
const kpsSheet = ref({ open: false, santri: null, kind: '' });
const kbmFocus = ref('jilid'); // 'jilid' | 'quran' | 'materi' | 'jurnal'
const tesMode = ref('satu'); // 'satu' per child, 'drill' together, 'materi' tadarrus bersama
const recordJournalToKps = ref(true);

function setKbmFocus(next) {
  kbmFocus.value = next;
  if (next === 'jilid') tesMode.value = 'satu';
  else if (next === 'quran') tesMode.value = String(selectedLevelId.value) === '7' ? 'satu' : 'materi';
  else if (next === 'materi') tesMode.value = 'materi';
}

watch(selectedLevelId, (lvl) => {
  if (!lvl) return;
  const isMarhalah = normalizeLevel(lvl) === '7';
  kbmFocus.value = isMarhalah ? 'quran' : 'jilid';
  tesMode.value = 'satu';
});

function onMateriSaved({ ids = [], topic = '' } = {}) {
  ids.forEach(markTested);
  if (topic && !journalForm.value.material.trim()) {
    journalForm.value.material = topic;
  }
}
const kpsSantri = (s) => ({ id: s.santriId, name: s.name, classId: String(s.titip?.classId || selectedLevelId.value) });
const kpsReady = computed(() => !!kps.day.value && kps.day.value.date === targetDate.value && kps.day.value.slot === selectedSlotId.value);
const kpsCan = computed(() => !!selectedLevelId.value && kpsReady.value && !!kps.day.value.canEdit);
const hadirRoster = computed(() => roster.value.filter((s) => s.status === 'hadir'));
const testsOf = (santriId) => (kpsReady.value ? Object.values(kps.day.value.tests[santriId] || {}) : []);
const testedCount = computed(() => hadirRoster.value.filter((s) => testsOf(s.santriId).length).length);
const kpsNote = computed(() => {
  if (!selectedLevelId.value || !roster.value.length || !kpsReady.value) return '';
  if (!kps.day.value.canEdit) return `Tes mengaji belum bisa diisi. ${kps.day.value.reason || ''}`;
  return 'Santri yang Hadir bisa langsung dites; tersimpan saat diketuk, tidak menunggu Simpan KBM.';
});
watch([roster, targetDate, selectedSlotId], () => {
  if (selectedLevelId.value && roster.value.length) {
    kps.load({ date: targetDate.value, slot: selectedSlotId.value, ids: roster.value.map((s) => s.santriId) });
  }
});
const openKps = (santri, kind = '') => (kpsSheet.value = { open: true, santri, kind: kind || '' });
// the child now has a record in Absen Santri: clearing them later must clear it too
function markTested(santriId) {
  const s = roster.value.find((x) => x.santriId === santriId);
  if (s) s.fromPresence = true;
}
// "Isi dari tes": added to the journal, never over what the teacher typed
const testLine = computed(() => journalFromTests(roster.value.flatMap((s) => testsOf(s.santriId))));
let lastTestLine = '';
function fillFromTests() {
  journalForm.value.material = applyJournalLine(journalForm.value.material, lastTestLine, testLine.value);
  lastTestLine = testLine.value;
}
onBeforeRouteLeave(async () => {
  await kps.flush();
  return true; // a tap still unsent is asked about by the draft guard (data-unsaved)
});
onBeforeUnmount(() => kps.stop());

// Load Daily Context
async function loadDailyContext(isAddingNewSession = false) {
  loadingContext.value = true;
  blockingError.value = null;

  try {
    const { data } = await api.get('/teaching_sessions/daily-context', {
      params: { date: targetDate.value },
      cache: false,
    });
    dailyContext.value = data;

    // Check blocking conditions
    // 1. If teacher attendance explicitly exists and is not 'hadir' (e.g. izin, sakit, alpa)
    if (data.teacherAttendance?.exists && data.teacherAttendance?.status !== 'hadir') {
      const statusName = statusDisplayLabel(data.teacherAttendance.status);
      const nextTargetDate = data.backfillNavigation?.nextUnfilledDate || data.backfillNavigation?.nextDate;
      blockingError.value = {
        icon: 'ℹ️',
        title: `Status Kehadiran: ${statusName}`,
        message: `Pada tanggal ini status kehadiran Anda tercatat sebagai "${statusName}". Anda tidak perlu mengisi data KBM pada tanggal ini.`,
        actionLink: nextTargetDate
          ? `/dashboard/kbm/daily-workspace?date=${nextTargetDate}&isBackfill=true${effectiveReportId.value ? `&reportId=${effectiveReportId.value}` : ''}`
          : null,
        actionLabel: nextTargetDate ? 'Lompat ke Hari Hadir Berikutnya →' : null
      };
      return;
    }

    if (data.holiday?.isWeekend && !data.teacherAttendance?.exists) {
      blockingError.value = {
        icon: '☀️',
        title: isTodayTarget.value ? 'Hari Ini Akhir Pekan' : 'Tanggal Akhir Pekan',
        message: 'KBM hanya untuk hari aktif Senin sampai Jumat. Silakan kembali ke kalender KBM untuk memilih hari aktif lainnya.',
        actionLink: kbmDayLink.value,
        actionLabel: 'Buka Kalender KBM'
      };
      return;
    }

    if (data.holiday?.isHoliday) {
      blockingError.value = {
        icon: '🎉',
        title: 'Hari Libur',
        message: `${isTodayTarget.value ? 'Hari ini' : 'Tanggal ini'} libur: ${data.holiday.name}. Tidak ada KBM yang perlu diisi.`
      };
      return;
    }

    const isLpjBackfill = (data.isBackfill || isBackfill.value) && data.lpj?.eligible;
    if (!isLpjBackfill && (!data.teacherAttendance?.exists || data.teacherAttendance?.status !== 'hadir')) {
      blockingError.value = {
        icon: '⚠️',
        title: 'Absensi Guru Belum Hadir',
        message: 'Absensi guru untuk tanggal ini belum tercatat sebagai hadir. Silakan lakukan absensi terlebih dahulu.',
        actionLink: '/dashboard/attendance',
        actionLabel: 'Isi Absensi Guru'
      };
      return;
    }

    if (data.lpj?.locked) {
      blockingError.value = {
        icon: '🔒',
        title: 'LPJ Terkunci',
        message: 'LPJ bulan ini sudah dikunci Admin. KBM tidak dapat diubah atau ditambahkan.'
      };
      return;
    }

    // Older servers (no canFill) only allowed an earlier day to LPJ teachers.
    if (data.canFill === false || (data.canFill === undefined && data.isBackfill && !data.lpj?.eligible)) {
      blockingError.value = {
        icon: 'ℹ️',
        title: 'Bulan Ini Sudah Ditutup',
        message: 'Tanggal ini sudah di luar periode aktif, jadi KBM-nya tidak bisa diisi lagi. KBM yang sudah ada tetap bisa dilihat di kalender KBM.',
        actionLink: kbmDayLink.value,
        actionLabel: 'Buka Kalender KBM'
      };
      return;
    }

    // The teacher's own sesi on first load; when adding another class the sesi stays where it was.
    if (!isAddingNewSession && data.defaultSlot?.slotId) {
      selectSlot(data.defaultSlot.slotId);
    }
    // Then their usual jilid in that sesi that is not saved yet (a second jilid of the same sesi after a save).
    if (!selectedLevelId.value) preselectLevelForSlot();
  } catch (err) {
    console.error('Failed to load daily context:', err);
    // 403: the server refuses this date on purpose (month closed / LPJ locked) - say so, not "error"
    blockingError.value = err.response?.status === 403
      ? {
          icon: '🔒',
          title: 'Tanggal Ini Tidak Bisa Diisi',
          message: err.response?.data?.error || 'KBM pada tanggal ini tidak dapat diisi lagi.',
          actionLink: kbmDayLink.value,
          actionLabel: 'Buka Kalender KBM'
        }
      : {
          icon: '❌',
          title: 'Gagal Memuat Konteks KBM',
          message: err.response?.data?.error || 'Terjadi kesalahan sistem saat memuat data.'
        };
  } finally {
    loadingContext.value = false;
  }
}

// Load Level Context (Roster & RPP)
async function loadLevelContext(levelId) {
  loadingLevelContext.value = true;
  absenPj.value = null;
  try {
    const { data } = await api.get('/teaching_sessions/level-context', {
      params: { date: targetDate.value, levelId, slotId: selectedSlotId.value },
      cache: false,
    });

    roster.value = (data.roster || []).map(s => ({
      santriId: s.santriId,
      name: s.name,
      nickname: s.nickname || '',
      status: data.existingSession ? (normalizeStudentStatus(s.status) || '') : (normalizeStudentStatus(s.status) || 'hadir'),
      fromPresence: !!s.fromPresence,
      presenceByName: s.presenceByName || '',
      // PJ Absen: what this teacher should check again (an alfa someone else wrote at the opening du'a, or a child the
      // roll call did not record and this form put on hadir)
      pjCheck: data.existingSession
        ? null
        : s.fromPresence && normalizeStudentStatus(s.status) === 'alfa' && s.presenceSource === 'absen' && s.presenceById && s.presenceById !== authStore.user?.id
          ? 'alfa'
          : data.presenceNote && !s.fromPresence && !s.titip
            ? 'unseen'
            : null,
      ...(s.titip ? { titip: s.titip } : {})
    }));
    setAbsenPj(data.existingSession ? { ...data.absenPj, ask: false } : data.absenPj);
    if (!pjAsk.value) remindPjCheck();
    rainMode.value = roster.value.some(s => !s.status);
    titipAway.value = data.titipAway || [];

    inactiveSantri.value = data.inactiveSantri || [];
    presenceNote.value = data.presenceNote || null;

    curriculum.value = data.curriculum || null;

    if (data.curriculum) {
      journalForm.value.material = data.curriculum.material || '';
      journalForm.value.supportingMaterial = data.curriculum.supportingMaterial || '';
    } else {
      journalForm.value.material = '';
      journalForm.value.supportingMaterial = '';
    }
  } catch (err) {
    console.error('Failed to load level context:', err);
    showError(err.response?.data?.error || 'Gagal memuat roster santri');
  } finally {
    loadingLevelContext.value = false;
  }
}

// PJ Absen: once per form, say which children the roll call at the opening du'a marked alfa (someone else) or did not
// record: this teacher answers for them now, and a kabar alfa names this teacher.
function remindPjCheck() {
  const alfa = roster.value.filter((s) => s.pjCheck === 'alfa');
  const unseen = roster.value.filter((s) => s.pjCheck === 'unseen');
  if (!alfa.length && !unseen.length) return;
  const names = (list) => list.map((s) => s.name);
  const groups = [];
  if (alfa.length) groups.push({ label: 'Dialfa saat absen awal', items: names(alfa), tone: 'danger' });
  if (unseen.length) groups.push({ label: 'Belum tercatat (di form ini ditandai Hadir)', items: names(unseen) });
  ask({
    title: `Pastikan ${alfa.length + unseen.length} santri dari absen awal`,
    message: 'Cek apakah sudah datang, lalu ubah statusnya di daftar bila perlu.',
    groups,
    note: 'Santri yang tetap alfa dikabarkan ke wali dengan nama dan nomor Antum sebagai pengajarnya.',
    confirmText: 'Saya cek sekarang',
    cancelText: 'Tutup',
  });
}

// A guru's KBM of yesterday saved before 12:00: its statuses may replace what Absen Santri recorded, after a
// confirmation (the coordinators are told). Otherwise a KBM filled in later only fills the children with no record.
const { ask } = useDialog();
function lateWindowOpen() {
  const wibNow = new Date(Date.now() + 7 * 3600 * 1000);
  const yesterday = new Date(wibNow.getTime() - 86400000).toISOString().slice(0, 10);
  return targetDate.value === yesterday && wibNow.toISOString().slice(11, 16) < '12:00';
}
async function lateChoice() {
  const u = authStore.user || {};
  if (u.role === 'admin' || (u.permissions?.features || []).includes('absen-santri-backdate') || !lateWindowOpen()) return { ok: true, confirmLate: false };
  const replace = await ask({
    title: 'Ganti absen santri kemarin?',
    message: 'Absen santri dari KBM ini bisa mengganti yang sudah tercatat kemarin (sampai pukul 12.00 hari ini). Setiap perubahan dikabarkan ke guru koordinator. Pilih "Hanya yang kosong" bila absen kemarin sudah benar.',
    confirmText: 'Ya, ganti',
    cancelText: 'Hanya yang kosong',
  });
  return { ok: true, confirmLate: replace === true };
}

// Submit KBM Sesi
async function submitKbm() {
  if (!canSubmit.value) {
    warning('Pastikan sesi, level, absensi santri, dan jurnal telah terisi.');
    return;
  }
  const late = await lateChoice();

  submitting.value = true;
  try {
    const recordedAttendances = roster.value
      .filter(s => !!normalizeStudentStatus(s.status))
      .map(s => ({
        santriId: s.santriId,
        name: s.name,
        status: normalizeStudentStatus(s.status)
      }));
    const clearedSantriIds = roster.value
      .filter(s => s.fromPresence && !normalizeStudentStatus(s.status))
      .map(s => s.santriId);

    const payload = {
      ...(late.confirmLate ? { confirmLate: true } : {}),
      date: targetDate.value,
      type: 'teaching',
      classId: selectedLevelId.value,
      levelId: selectedLevelId.value,
      sessionSlotId: selectedSlotId.value,
      substituteFor: isBadal.value ? substituteFor.value : null,
      journal: {
        material: journalForm.value.material.trim(),
        supportingMaterial: journalForm.value.supportingMaterial.trim(),
        notes: journalForm.value.notes.trim()
      },
      studentAttendances: recordedAttendances,
      ...(clearedSantriIds.length ? { clearedSantriIds } : {}),
      ...(kbmFocus.value === 'jurnal' && recordJournalToKps.value ? { recordJournalToKps: true } : {}),
    };

    await api.post('/teaching_sessions', payload);
    success('KBM berhasil disimpan.');

    // Silently refresh daily-context so existingSessions and backfillNavigation update immediately
    try {
      const { data } = await api.get('/teaching_sessions/daily-context', {
        params: { date: targetDate.value },
        cache: false,
      });
      dailyContext.value = data;
    } catch (silentErr) {
      console.warn('Failed to silently refresh daily-context after save:', silentErr);
    }

    showSuccessModal.value = true;
  } catch (err) {
    console.error('Failed to submit KBM:', err);
    const msg = err.response?.data?.error;
    if (msg?.includes('already exists') || msg?.includes('duplikat')) {
      showError('KBM untuk sesi dan Jilid ini sudah tersimpan.');
    } else {
      showError(msg || 'Gagal menyimpan KBM');
    }
  } finally {
    submitting.value = false;
  }
}

// Multi-session: Add another session for another Jilid or slot
async function handleAddNewSession() {
  showSuccessModal.value = false;
  isBadal.value = false;
  clearLevelSelection();
  journalForm.value.notes = '';
  await loadDailyContext(true);
}

// Return to LPJ
function handleReturnToLpj() {
  showSuccessModal.value = false;
  if (!dailyContext.value?.lpj?.eligible) {
    router.push(kbmDayLink.value);
    return;
  }
  const targetId = effectiveReportId.value;
  if (targetId) {
    router.push(`/dashboard/lpj/${targetId}`);
  } else {
    router.push('/dashboard/lpj');
  }
}

onBeforeUnmount(() => clearInterval(clockTimer));

onMounted(async () => {
  clockTimer = setInterval(() => { clockTick.value = Date.now(); }, 30000);
  await loadDailyContext();
});
</script>

<style scoped>
.kbm-pj-ask :deep(.po) {
  margin: 0 0 4px;
}
.kbm-pj-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin: 8px 0 12px;
  padding: 10px 14px;
  border: 1px solid rgba(10, 92, 64, 0.2);
  border-radius: 14px;
  background: #f3faf6;
  font-size: 0.88rem;
  font-weight: 600;
  line-height: 1.45;
  color: #0b3b2a;
}
.kbm-pj-line > span:nth-child(2) {
  flex: 1;
  min-width: 180px;
}
.kbm-pj-ico {
  flex: none;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: #0a5c40;
  color: #fcd34d;
  font-size: 0.78rem;
  font-weight: 800;
}
.kbm-pj-link {
  min-height: 44px;
  padding: 0 14px;
  border: 1.5px solid rgba(10, 92, 64, 0.28);
  border-radius: 12px;
  background: #fff;
  font: inherit;
  font-weight: 700;
  color: #0a5c40;
  cursor: pointer;
}
.presence-link {
  color: #0a5c40;
  font-weight: 700;
  text-decoration: underline;
}

.daily-workspace-view {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  box-sizing: border-box;
}

/* Header */
.workspace-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-radius: var(--radius-lg, 16px);
  margin-bottom: 1.5rem;
  box-sizing: border-box;
}

@media (max-width: 640px) {
  .workspace-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.85rem;
    padding: 1.15rem 1rem;
    margin-bottom: 1rem;
  }
}

.header-title-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.header-title-row h1 {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--primary-dark, #1b4332);
  margin: 0;
  letter-spacing: -0.02em;
}

@media (max-width: 640px) {
  .header-title-row h1 {
    font-size: 1.25rem;
  }
}

.header-subtitle {
  color: var(--gray-600, #4b5563);
  font-size: 0.95rem;
  margin: 0.25rem 0 0 0;
}

@media (max-width: 640px) {
  .header-subtitle {
    font-size: 0.85rem;
  }
}

/* Badges */
.badge {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.8rem;
  font-weight: 700;
}

.badge-present {
  background: #d1fae5;
  color: #065f46;
}

.badge-absent {
  background: #fee2e2;
  color: #991b1b;
}

.badge-excused {
  background: #fef3c7;
  color: #92400e;
}

.badge-rec {
  background: #dbeafe;
  color: #1e40af;
  font-size: 0.7rem;
  padding: 0.15rem 0.5rem;
  border-radius: 9999px;
  font-weight: 600;
}

.badge-rpp {
  background: #e0e7ff;
  color: #3730a3;
  font-size: 0.8rem;
  font-weight: 600;
}

.badge-special {
  background: #fef3c7;
  color: #92400e;
  font-size: 0.8rem;
  font-weight: 600;
}

/* History Banner */
.history-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
  border: 1.5px solid #fde68a;
  padding: 1rem 1.25rem;
  border-radius: 14px;
  margin-bottom: 1.5rem;
  box-sizing: border-box;
  box-shadow: 0 2px 8px rgba(245, 158, 11, 0.08);
}

.history-banner-main {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
  min-width: 280px;
}

.history-badge-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 0.25rem;
}

.history-progress-badge {
  background: #dbeafe;
  color: #1e40af;
  padding: 0.15rem 0.55rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 700;
  border: 1px solid #bfdbfe;
}

.history-unfilled-badge {
  background: #fee2e2;
  color: #991b1b;
  padding: 0.15rem 0.55rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 700;
  border: 1px solid #fecaca;
}

.history-completed-badge {
  background: #d1fae5;
  color: #065f46;
  padding: 0.15rem 0.55rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 700;
  border: 1px solid #a7f3d0;
}

.history-banner-stepper {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

@media (max-width: 640px) {
  .history-banner {
    flex-direction: column;
    align-items: stretch;
    gap: 0.85rem;
    padding: 0.85rem 1rem;
    margin-bottom: 1rem;
  }

  .history-banner-stepper {
    width: 100%;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
  }
}

.btn-step-day {
  background: white;
  border: 1.5px solid #d97706;
  color: #b45309;
  font-size: 0.8rem;
  font-weight: 700;
  padding: 0.45rem 0.85rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
  text-align: center;
}

.btn-step-day:hover:not(:disabled) {
  background: #f59e0b;
  color: white;
  transform: translateY(-1px);
  box-shadow: 0 2px 6px rgba(217, 119, 6, 0.25);
}

.btn-step-day:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  border-color: #d1d5db;
  color: #9ca3af;
  background: #f3f4f6;
}

.history-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.history-badge {
  background: #f59e0b;
  color: white;
  padding: 0.15rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 800;
  margin-right: 0.5rem;
}

.history-banner-done {
  background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%) !important;
  border-color: #a7f3d0 !important;
  box-shadow: 0 4px 14px rgba(16, 185, 129, 0.12) !important;
}

.history-badge-done {
  background: #059669 !important;
  color: white !important;
}

.text-completed-info {
  margin: 0;
  font-size: 0.95rem;
  color: #065f46 !important;
  line-height: 1.5;
}

.btn-finish-banner {
  background: #059669;
  color: white;
  border: none;
  font-weight: 700;
  padding: 0.45rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 6px rgba(5, 150, 105, 0.25);
}

.btn-finish-banner:hover {
  background: #047857;
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(5, 150, 105, 0.35);
}

.history-content p {
  margin: 0;
  font-size: 0.95rem;
  color: #78350f;
}

@media (max-width: 640px) {
  .history-content p {
    font-size: 0.85rem;
  }
}

/* Workspace Grid */
/* minmax(0, ...): a column may never grow wider than the screen because of one wide child (narrow phones, large
   text). Its children shrink and wrap instead. */
.workspace-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
}

.workspace-grid > *,
.workspace-main {
  min-width: 0;
}

@media (min-width: 1024px) {
  .workspace-grid {
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  }
}

.workspace-section {
  padding: 1.5rem;
  border-radius: 16px;
  margin-bottom: 1.5rem;
  box-sizing: border-box;
}

@media (max-width: 640px) {
  .workspace-section {
    padding: 1.15rem 1rem;
    border-radius: 14px;
    margin-bottom: 1rem;
  }
}

.section-header {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1.25rem;
}

@media (max-width: 640px) {
  .section-header {
    gap: 0.75rem;
    margin-bottom: 1rem;
  }
}

.step-num {
  background: var(--primary, #2d6a4f);
  color: white;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.85rem;
  flex-shrink: 0;
}

@media (max-width: 640px) {
  .step-num {
    width: 24px;
    height: 24px;
    font-size: 0.8rem;
  }
}

.section-header h2 {
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--gray-800, #1f2937);
  margin: 0;
}

@media (max-width: 640px) {
  .section-header h2 {
    font-size: 1.05rem;
  }
}

.section-header p {
  font-size: 0.85rem;
  color: var(--gray-500, #6b7280);
  margin: 0.2rem 0 0 0;
}

@media (max-width: 640px) {
  .section-header p {
    font-size: 0.8rem;
  }
}

/* Today Saved Sessions Card */
.today-sessions-card {
  padding: 1.25rem 1.5rem;
  border-radius: 16px;
  margin-bottom: 1.5rem;
  background: linear-gradient(135deg, rgba(240, 253, 244, 0.9) 0%, rgba(255, 255, 255, 0.98) 100%);
  border: 1.5px solid #86efac;
  box-shadow: 0 4px 15px rgba(22, 101, 52, 0.06);
  box-sizing: border-box;
}

@media (max-width: 640px) {
  .today-sessions-card {
    padding: 1rem;
    margin-bottom: 1rem;
  }
}

.today-sessions-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.85rem;
  padding-bottom: 0.65rem;
  border-bottom: 1px solid #dcfce7;
}

.today-sessions-title {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.sessions-indicator-icon {
  font-size: 1.35rem;
  flex-shrink: 0;
}

.today-sessions-title h3 {
  font-size: 1.05rem;
  font-weight: 800;
  color: #14532d;
  margin: 0;
}

@media (max-width: 640px) {
  .today-sessions-title h3 {
    font-size: 0.95rem;
  }
}

.today-sessions-hint {
  font-size: 0.78rem;
  color: #166534;
  font-weight: 500;
  display: block;
  margin-top: 0.15rem;
}

.today-sessions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(260px, 100%), 1fr));
  gap: 0.75rem;
}

@media (max-width: 640px) {
  .today-sessions-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.5rem;
  }
}

.today-session-chip {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: white;
  padding: 0.65rem 0.85rem;
  border-radius: 10px;
  border: 1px solid #bbf7d0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  box-sizing: border-box;
}

.slot-pill {
  font-size: 0.72rem;
  font-weight: 800;
  padding: 0.2rem 0.5rem;
  border-radius: 6px;
  text-transform: uppercase;
  flex-shrink: 0;
}

.slot-pill-sore {
  background: #fef3c7;
  color: #92400e;
}

.slot-pill-malam {
  background: #ede9fe;
  color: #5b21b6;
}

.session-chip-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.session-chip-class {
  font-size: 0.9rem;
  font-weight: 700;
  color: #1f2937;
}

.session-chip-meta {
  font-size: 0.78rem;
  color: #6b7280;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.session-chip-status {
  font-size: 0.75rem;
  font-weight: 700;
  color: #059669;
  background: #ecfdf5;
  padding: 0.15rem 0.5rem;
  border-radius: 9999px;
  flex-shrink: 0;
}

/* Slots Grid */
.slot-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 14px;
  border: 1.5px solid var(--primary);
  background: rgba(46, 125, 50, 0.06);
}

.slot-summary-main {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 10px;
  min-width: 0;
}

.slot-summary-main .slot-name {
  font-weight: 800;
  color: var(--primary-dark);
}

.slot-summary-main .slot-time {
  color: var(--gray-600);
  font-size: 0.9rem;
}

.slot-summary-main .slot-status-saved {
  flex-basis: 100%;
  font-size: 0.82rem;
  color: #0f6b4a;
  font-weight: 600;
}

.btn-change-slot {
  flex: none;
  min-height: 44px;
  padding: 8px 16px;
  border-radius: 10px;
  border: 1px solid var(--gray-300);
  background: #fff;
  color: var(--primary-dark);
  font-weight: 600;
  cursor: pointer;
}

.btn-change-slot:hover {
  border-color: var(--primary);
}

.btn-change-slot:focus-visible {
  outline: 3px solid var(--primary-300, #81c784);
  outline-offset: 2px;
}

.slot-done-note {
  margin-bottom: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #e8f5e9;
  color: #0a5c40;
  font-size: 0.88rem;
  font-weight: 600;
}

.slots-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

@media (max-width: 640px) {
  .slots-grid {
    gap: 0.65rem;
  }
}

@media (max-width: 360px) {
  .slots-grid {
    grid-template-columns: 1fr;
  }
}

.slot-btn {
  background: white;
  border: 2px solid var(--gray-200, #e5e7eb);
  border-radius: 12px;
  padding: 1rem;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s ease;
  box-sizing: border-box;
}

@media (max-width: 640px) {
  .slot-btn {
    padding: 0.85rem 0.75rem;
    border-radius: 10px;
  }
}

.slot-btn:hover {
  border-color: var(--primary, #2d6a4f);
  transform: translateY(-2px);
}

.slot-btn.active {
  border-color: var(--primary, #2d6a4f);
  background: #f0fdf4;
  box-shadow: 0 4px 12px rgba(45, 106, 79, 0.15);
}

.slot-btn.has-sessions {
  border-color: #a7f3d0;
  background: #fbfdfc;
}

.slot-header {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.15rem;
}

@media (min-width: 640px) {
  .slot-header {
    flex-direction: row;
    justify-content: space-between;
    align-items: baseline;
  }
}

.slot-name {
  font-weight: 800;
  font-size: 1.1rem;
  color: var(--gray-800, #1f2937);
  line-height: 1.2;
}

@media (max-width: 640px) {
  .slot-name {
    font-size: 1rem;
  }
}

.slot-time {
  font-size: 0.85rem;
  color: var(--gray-500, #6b7280);
}

@media (max-width: 640px) {
  .slot-time {
    font-size: 0.78rem;
    white-space: nowrap;
  }
}

.titip-badge {
  flex: none;
  padding: 2px 8px;
  border-radius: 999px;
  background: #fff3d6;
  color: #7a4b06;
  font-size: 0.72rem;
  font-weight: 800;
  white-space: nowrap;
}

.titip-away-note {
  margin-top: 6px;
  color: #6b4a12;
}

.slot-wave.slot-closed {
  color: #8a5a0b;
  font-weight: 700;
}

.slot-closed-note {
  margin: 12px 0 0;
  padding: 10px 12px;
  border-radius: 12px;
  background: #fffbeb;
  border: 1px solid #f3d58b;
  color: #5b3a06;
  font-size: 0.9rem;
  line-height: 1.5;
}

.slot-wave {
  display: block;
  font-size: 0.8rem;
  color: var(--primary, #2d6a4f);
  margin-top: 0.25rem;
  font-weight: 600;
}

@media (max-width: 640px) {
  .slot-wave {
    font-size: 0.75rem;
    margin-top: 0.15rem;
  }
}

.slot-status-saved {
  margin-top: 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
  color: #059669;
  background: #ecfdf5;
  padding: 0.2rem 0.5rem;
  border-radius: 6px;
  display: inline-block;
  line-height: 1.3;
}

/* Levels Grid */
.level-group-title {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--gray-500, #6b7280);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 0.5rem;
}

.levels-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.55rem;
}

@media (min-width: 640px) {
  .levels-grid {
    grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
    gap: 0.75rem;
  }
}

@media (max-width: 360px) {
  .levels-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.level-card {
  background: white;
  border: 1.5px solid var(--gray-200, #e5e7eb);
  border-radius: 10px;
  padding: 0.85rem 0.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 0;
  box-sizing: border-box;
  width: 100%;
}

@media (max-width: 640px) {
  .level-card {
    padding: 0.75rem 0.25rem;
  }
}

.level-card:hover {
  border-color: var(--primary, #2d6a4f);
  transform: translateY(-2px);
}

.level-card.active {
  border-color: var(--primary, #2d6a4f);
  background: #f0fdf4;
  box-shadow: 0 4px 10px rgba(45, 106, 79, 0.15);
}

.level-card.level-saved {
  border-color: #86efac;
  background: #f0fdf4;
}

.level-name {
  font-weight: 700;
  font-size: 0.95rem;
  color: var(--gray-800, #1f2937);
  text-align: center;
}

@media (max-width: 640px) {
  .level-name {
    font-size: 0.82rem;
    word-break: break-word;
    overflow-wrap: break-word;
    line-height: 1.2;
  }

  .badge-rec, .badge-saved {
    font-size: 0.65rem;
    padding: 0.1rem 0.35rem;
  }
}

.badge-saved {
  background: #d1fae5;
  color: #065f46;
  font-size: 0.65rem;
  padding: 0.12rem 0.4rem;
  border-radius: 9999px;
  font-weight: 700;
  border: 1px solid #a7f3d0;
  margin-top: 0.15rem;
  text-align: center;
}

/* Already Saved Alert in Section 3 */
.already-saved-alert {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  background: #fffbeb;
  border: 1px solid #fde68a;
  padding: 0.85rem 1rem;
  border-radius: 12px;
  color: #92400e;
  font-size: 0.88rem;
  margin-bottom: 1.25rem;
}

.already-saved-alert .alert-icon {
  font-size: 1.25rem;
  flex-shrink: 0;
  margin-top: 1px;
}

.already-saved-alert strong {
  display: block;
  margin-bottom: 0.15rem;
  color: #78350f;
}

.already-saved-alert p {
  margin: 0;
  line-height: 1.4;
}

/* Roster */
.flex-between {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

@media (max-width: 640px) {
  .flex-between {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.45rem;
  }

  .flex-between > * {
    max-width: 100%;
  }
}

.roster-count-badge {
  background: var(--gray-100, #f3f4f6);
  color: var(--gray-700, #374151);
  padding: 0.2rem 0.6rem;
  border-radius: 9999px;
  font-size: 0.8rem;
  font-weight: 600;
}

.roster-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.roster-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
}

.btn-rain {
  background: #f0f9ff;
  color: #0369a1;
  border: 1px solid #bae6fd;
  font-weight: 700;
}

.btn-rain:hover {
  background: #e0f2fe;
  border-color: #7dd3fc;
}

.btn-rain.active {
  background: #0369a1;
  color: #fff;
  border-color: #0369a1;
}

.rain-mode-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  padding: 0.75rem 0.9rem;
  margin-bottom: 1rem;
  border-radius: 12px;
  background: #f0f9ff;
  border: 1px solid #bae6fd;
  color: #075985;
  font-size: 0.82rem;
  line-height: 1.45;
}

.rain-banner-text {
  min-width: 0;
  flex: 1 1 220px;
}

.rain-banner-text strong {
  display: block;
  margin-bottom: 2px;
  color: #0c4a6e;
}

.rain-banner-text p {
  margin: 0;
}

.btn-rain-clear-alfa {
  flex: none;
  min-height: 36px;
  padding: 0.35rem 0.75rem;
  border-radius: 8px;
  border: 1px solid #0284c7;
  background: #fff;
  color: #0369a1;
  font: inherit;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
}

@media (max-width: 640px) {
  .roster-toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 0.65rem;
  }

  .roster-actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
    width: 100%;
  }

  .roster-toolbar .btn {
    width: 100%;
    min-height: 42px;
    justify-content: center;
  }

  .btn-rain-clear-alfa {
    width: 100%;
    min-height: 40px;
  }
}

.roster-stats-chips {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

@media (max-width: 640px) {
  .roster-stats-chips {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0.35rem;
    width: 100%;
  }
  .roster-stats-chips.has-kosong .chip-kosong {
    grid-column: 1 / -1;
  }
}

.chip {
  padding: 0.2rem 0.6rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 700;
  text-align: center;
}

@media (max-width: 640px) {
  .chip {
    padding: 0.3rem 0.15rem;
    font-size: 0.72rem;
  }
}

.chip-hadir { background: #d1fae5; color: #065f46; }
.chip-sakit { background: #fef3c7; color: #92400e; }
.chip-izin { background: #e0e7ff; color: #3730a3; }
.chip-alpa { background: #fee2e2; color: #991b1b; }
.chip-kosong { background: #f1f5f9; color: #475569; border: 1px dashed #cbd5e1; }

.santri-item.status-kosong {
  background: #f8fafc;
  border-style: dashed;
  border-color: #cbd5e1;
}

.santri-avatar.is-kosong {
  background: #e2e8f0;
  color: #64748b;
}

.santri-flags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 5px;
}

.pj-check-badge {
  padding: 3px 9px;
  border-radius: 8px;
  line-height: 1.35;
  background: #fff3d6;
  color: #7a4b06;
  font-size: 0.7rem;
  font-weight: 700;
}

.pj-check-badge.is-unseen {
  background: #e0f2fe;
  color: #075985;
}

.kosong-badge {
  flex: none;
  padding: 2px 8px;
  border-radius: 999px;
  background: #e2e8f0;
  color: #475569;
  font-size: 0.7rem;
  font-weight: 700;
  white-space: nowrap;
}

.roster-search-box {
  margin-bottom: 1rem;
}

.search-input {
  width: 100%;
  padding: 0.6rem 0.85rem;
  border-radius: 8px;
  border: 1px solid var(--gray-300, #d1d5db);
  font-size: 0.9rem;
  box-sizing: border-box;
}

.roster-list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.santri-item {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  justify-content: space-between;
  align-items: center;
  background: white;
  border: 1px solid var(--gray-200, #e5e7eb);
  border-radius: 10px;
  padding: 0.75rem 1rem;
  transition: all 0.2s ease;
  min-width: 0;
  box-sizing: border-box;
}

@media (max-width: 640px) {
  .santri-item {
    flex-direction: column;
    align-items: flex-start;
    padding: 0.75rem 0.85rem;
    gap: 0.65rem;
  }
}

.kbm-tes-note {
  margin: 0 0 0.75rem;
  padding: 0.6rem 0.8rem;
  border: 1px solid rgba(10, 92, 64, 0.22);
  border-radius: 10px;
  background: #eef7f2;
  color: #0b3b2a;
  font-size: 0.86rem;
  line-height: 1.45;
}

.kbm-tes-note.is-warn {
  border-color: #f4c95d;
  background: #fffaeb;
  color: #7c3a0d;
}

.kbm-tes-mode {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  max-width: 420px;
  margin-bottom: 0.75rem;
  padding: 4px;
  border-radius: 14px;
  background: #efe9db;
}

.kbm-tes-mode button {
  min-height: 44px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: #475a50;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
}

.kbm-tes-mode button[aria-pressed='true'] {
  background: #fff;
  color: #0a5c40;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12);
}

.kbm-drill {
  margin-bottom: 1rem;
}

.journal-from-test {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 0.75rem;
  margin-bottom: 0.9rem;
  padding: 0.65rem 0.8rem;
  border: 1.5px dashed rgba(10, 92, 64, 0.35);
  border-radius: 10px;
  background: #f6fbf8;
  color: #0b3b2a;
  font-size: 0.86rem;
}

.journal-from-test .btn {
  min-height: 40px;
}

.santri-name-col {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
}

.santri-name-stack {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  flex: 1;
}

.santri-name-line {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  max-width: 100%;
}

.santri-name-line button {
  flex: none;
}

.kbm-nickname {
  display: inline-block;
  align-self: flex-start;
  margin-top: 3px;
  padding: 1px 8px;
  border-radius: 999px;
  background: #eef6f1;
  border: 1px solid #cce3d6;
  font-size: 0.76rem;
  font-weight: 500;
  color: #35584a;
  line-height: 1.4;
}

.kbm-nickname em {
  font-style: normal;
  font-weight: 700;
  color: #0a5c40;
}

@media (max-width: 640px) {
  .santri-name-col {
    width: 100%;
    gap: 0.6rem;
  }
}

.santri-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--primary-light, #d8f3dc);
  color: var(--primary-dark, #1b4332);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.85rem;
  flex-shrink: 0;
}

.santri-name {
  font-weight: 600;
  color: var(--gray-800, #1f2937);
  font-size: 0.95rem;
}

@media (max-width: 640px) {
  .santri-name {
    font-size: 0.92rem;
    min-width: 0;
    overflow-wrap: anywhere;
  }
}

.status-pills {
  display: flex;
  gap: 0.35rem;
}

@media (max-width: 640px) {
  .status-pills {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0.35rem;
    width: 100%;
  }
}

.pill-btn {
  padding: 0.4rem 0.75rem;
  border-radius: 8px;
  font-size: 0.8rem;
  font-weight: 600;
  border: 1px solid var(--gray-200, #e5e7eb);
  background: white;
  color: var(--gray-600, #4b5563);
  cursor: pointer;
  transition: all 0.15s ease;
  min-width: 0;
  box-sizing: border-box;
}

@media (max-width: 640px) {
  .pill-btn {
    padding: 0.5rem 0.2rem;
    font-size: 0.78rem;
    text-align: center;
    width: 100%;
  }
}

.pill-hadir.active { background: #0a5c40; color: white; border-color: #0a5c40; }
.pill-sakit.active { background: #f59e0b; color: white; border-color: #f59e0b; }
.pill-izin.active { background: #6366f1; color: white; border-color: #6366f1; }
.pill-alpa.active { background: #ef4444; color: white; border-color: #ef4444; }

/* Journal RPP Suggestion Box */
.rpp-suggestion-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  background: #f0fdf4;
  border: 1px solid #86efac;
  border-radius: 12px;
  padding: 0.75rem 1rem;
  margin-bottom: 0.85rem;
  box-sizing: border-box;
}

@media (max-width: 640px) {
  .rpp-suggestion-box {
    flex-direction: column;
    align-items: flex-start;
    padding: 0.75rem;
    gap: 0.5rem;
  }
  .btn-use-rpp {
    width: 100%;
    justify-content: center;
  }
}

.rpp-suggestion-info {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: 0;
}

.rpp-sparkle {
  font-size: 1.25rem;
  flex-shrink: 0;
}

.rpp-sug-title {
  font-size: 0.78rem;
  color: #166534;
  display: block;
}

.rpp-sug-text {
  font-size: 0.9rem;
  color: #14532d;
  word-break: break-word;
}

/* Quick Materials Chips */
.quick-materials-wrap {
  margin-bottom: 0.85rem;
}

.quick-materials-label {
  display: block;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--gray-600, #4b5563);
  margin-bottom: 0.4rem;
}

.quick-materials-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.quick-mat-chip {
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  padding: 0.35rem 0.65rem;
  font-size: 0.78rem;
  font-weight: 600;
  color: #334155;
  cursor: pointer;
  transition: all 0.15s ease;
  line-height: 1.2;
}

.quick-mat-chip:hover {
  background: #d8f3dc;
  border-color: #2d6a4f;
  color: #1b4332;
  transform: translateY(-1px);
}

.quick-mat-chip.active {
  background: var(--primary, #2d6a4f);
  color: white;
  border-color: var(--primary-dark, #1b4332);
  box-shadow: 0 2px 6px rgba(45, 106, 79, 0.25);
}

.quick-mat-chip:active {
  transform: scale(0.97);
}

/* Journal */
.journal-fields {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.form-hint-wali {
  margin: 4px 0 0;
  font-size: 0.78rem;
  line-height: 1.4;
  color: #6b7280;
}

.form-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--gray-700, #374151);
}

.required {
  color: #ef4444;
}

.form-input, .form-textarea {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1.5px solid var(--gray-200, #e5e7eb);
  border-radius: 10px;
  font-size: 0.95rem;
  transition: border-color 0.2s ease;
  box-sizing: border-box;
}

@media (max-width: 640px) {
  .form-input, .form-textarea {
    padding: 0.65rem 0.85rem;
    font-size: 0.9rem;
  }
}

.form-input:focus, .form-textarea:focus {
  outline: none;
  border-color: var(--primary, #2d6a4f);
}

/* Sidebar Summary */
.summary-panel {
  padding: 1.5rem;
  border-radius: 16px;
  position: sticky;
  top: 1.5rem;
}

.summary-panel h3 {
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--primary-dark, #1b4332);
  margin: 0;
}

.summary-subtitle {
  font-size: 0.85rem;
  color: var(--gray-500, #6b7280);
  margin: 0.2rem 0 1.25rem 0;
}

.summary-checklist {
  list-style: none;
  padding: 0;
  margin: 0 0 1.5rem 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.check-item {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  font-size: 0.9rem;
  color: var(--gray-600, #4b5563);
}

.check-item.ok {
  color: var(--gray-800, #1f2937);
  font-weight: 600;
}

.check-icon {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 800;
  background: var(--gray-200, #e5e7eb);
  color: var(--gray-500, #6b7280);
}

.check-item.ok .check-icon {
  background: #d1fae5;
  color: #065f46;
}

.btn-save-kbm {
  font-weight: 800;
  letter-spacing: 0.03em;
  padding: 0.9rem;
  font-size: 1rem;
}

/* Mobile Workspace Sidebar & Summary Panel */
@media (max-width: 1023px) {
  .workspace-sidebar {
    position: static;
    width: 100%;
    margin-top: 0.5rem;
    box-sizing: border-box;
  }

  .summary-panel {
    position: static;
    padding: 1.25rem 1rem;
    margin-bottom: 2rem;
    box-sizing: border-box;
  }

  .summary-panel h3 {
    font-size: 1.15rem;
    display: block;
  }

  .summary-subtitle {
    display: block;
    margin-bottom: 1rem;
  }

  .summary-checklist {
    display: flex;
    margin-bottom: 1.25rem;
  }

  .btn-save-kbm {
    width: 100%;
    padding: 0.95rem;
    font-size: 1.05rem;
    border-radius: 12px;
  }
}

/* State Cards */
.state-card {
  padding: 3rem 1.5rem;
  border-radius: 16px;
}

.state-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.state-title {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--gray-800, #1f2937);
  margin-bottom: 0.5rem;
}

.state-desc {
  color: var(--gray-600, #4b5563);
  max-width: 500px;
  margin: 0 auto;
}

/* Modal */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 1rem;
}

.modal-card {
  background: white;
  padding: 2rem;
  border-radius: 20px;
  max-width: 440px;
  width: 100%;
  box-sizing: border-box;
}

@media (max-width: 640px) {
  .modal-card {
    padding: 1.5rem 1.25rem;
    border-radius: 16px;
  }
}

.success-icon-wrap {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #d1fae5;
  color: #059669;
  font-size: 2rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem auto;
}

.modal-desc {
  color: var(--gray-600, #4b5563);
  font-size: 0.95rem;
  margin: 0.5rem 0 1.25rem 0;
}

.modal-summary-box {
  background: #f9fafb;
  border: 1px solid var(--gray-200, #e5e7eb);
  border-radius: 12px;
  padding: 0.85rem;
  text-align: left;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--gray-700, #374151);
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin-bottom: 1.5rem;
}

.btn-next-day {
  background: linear-gradient(135deg, #053d2c 0%, #0a5c40 100%);
  color: white;
  border: none;
  padding: 0.95rem 1rem;
  border-radius: 12px;
  box-shadow: 0 4px 14px rgba(3, 41, 29, 0.3);
  transition: all 0.2s ease;
  cursor: pointer;
}

.btn-next-day:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(45, 106, 79, 0.4);
}

.btn-next-day-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
}

.btn-next-day-title {
  font-size: 1rem;
  font-weight: 800;
  letter-spacing: 0.01em;
}

.btn-next-day-subtitle {
  font-size: 0.8rem;
  font-weight: 600;
  opacity: 0.9;
}

.backfill-completed-notice {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  background: #d1fae5;
  border: 1px solid #a7f3d0;
  color: #065f46;
  font-size: 0.85rem;
  font-weight: 700;
  padding: 0.75rem 1rem;
  border-radius: 10px;
  margin-bottom: 0.75rem;
  text-align: left;
}

.backfill-completed-hero {
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
  border: 1.5px solid #86efac;
  border-radius: 12px;
  padding: 1rem;
  margin-bottom: 0.75rem;
  text-align: center;
}

.completed-hero-badge {
  display: inline-block;
  background: #059669;
  color: white;
  font-size: 0.85rem;
  font-weight: 800;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  margin-bottom: 0.5rem;
}

.completed-hero-text {
  font-size: 0.85rem;
  color: #14532d;
  margin: 0 0 0.85rem 0;
  line-height: 1.4;
}

.btn-finish-lpj {
  background: linear-gradient(135deg, #0a5c40 0%, #053d2c 100%);
  color: white;
  font-weight: 800;
  font-size: 0.95rem;
  padding: 0.85rem 1rem;
  border-radius: 10px;
  border: none;
  box-shadow: 0 4px 12px rgba(3, 41, 29, 0.3);
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-finish-lpj:hover {
  background: linear-gradient(135deg, #0f6b4a 0%, #0a5c40 100%);
  box-shadow: 0 6px 16px rgba(3, 41, 29, 0.4);
}

.btn-outline-secondary {
  background: white;
  border: 1.5px solid var(--gray-300, #d1d5db);
  color: var(--gray-700, #374151);
  font-weight: 600;
  padding: 0.65rem 1rem;
  border-radius: 10px;
  transition: all 0.15s ease;
  cursor: pointer;
}

.btn-outline-secondary:hover {
  background: var(--gray-50, #f9fafb);
  border-color: var(--gray-400, #9ca3af);
  color: var(--gray-900, #111827);
}

/* --- Rename Santri Button & Modal --- */
.btn-rename-santri {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 4px 6px;
  color: #475569;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.18s ease;
  margin-left: 6px;
  flex-shrink: 0;
}

.btn-rename-santri:hover {
  background: #d8f3dc;
  border-color: #2d6a4f;
  color: #1b4332;
  transform: scale(1.08);
}

.rename-modal-card {
  max-width: 440px;
  width: 92%;
  padding: 1.5rem;
  background: white;
  border-radius: 16px;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  box-sizing: border-box;
}

@media (max-width: 640px) {
  .rename-modal-card {
    padding: 1.25rem 1rem;
  }
}

.rename-modal-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 1.25rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--gray-200, #e5e7eb);
}

.rename-header-icon {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: rgba(45, 106, 79, 0.12);
  color: var(--primary, #2d6a4f);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.rename-modal-body .help-text {
  display: block;
  font-size: 0.78rem;
  color: var(--gray-500, #6b7280);
  margin-top: 0.35rem;
}

.rename-input {
  font-size: 0.95rem;
  font-weight: 500;
  padding: 10px 14px;
  width: 100%;
  box-sizing: border-box;
}

.modal-action-buttons {
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
  margin-top: 1.25rem;
}

/* --- Inactive / Graduated Santri Section --- */
.inactive-santri-section {
  margin-top: 1.5rem;
  padding: 1.1rem 1.25rem;
  background: #f8fafc;
  border: 1px dashed #cbd5e1;
  border-radius: var(--radius-lg, 12px);
  box-sizing: border-box;
}

@media (max-width: 640px) {
  .inactive-santri-section {
    padding: 0.85rem;
    margin-top: 1.15rem;
  }
}

.inactive-header {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  margin-bottom: 0.85rem;
}

.inactive-icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #e2e8f0;
  color: #475569;
  flex-shrink: 0;
  margin-top: 2px;
}

.inactive-title {
  font-size: 0.925rem;
  font-weight: 700;
  color: #334155;
  margin: 0;
}

.inactive-desc {
  font-size: 0.8rem;
  color: #64748b;
  margin: 2px 0 0 0;
  line-height: 1.35;
}

.inactive-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

@media (max-width: 640px) {
  .inactive-list {
    flex-direction: column;
    gap: 0.45rem;
  }
}

.inactive-item {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 6px 12px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  box-sizing: border-box;
}

@media (max-width: 640px) {
  .inactive-item {
    display: flex;
    justify-content: space-between;
    width: 100%;
    padding: 0.5rem 0.75rem;
  }
}

.inactive-item-main {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  flex: 1;
}

.inactive-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #f1f5f9;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  font-weight: 700;
  flex-shrink: 0;
}

.inactive-name {
  font-size: 0.85rem;
  font-weight: 600;
  color: #334155;
  word-break: break-word;
}

.badge-status-santri {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 9999px;
  text-transform: capitalize;
  flex-shrink: 0;
}

.badge-santri-lulus {
  background: #e0f2fe;
  color: #0369a1;
  border: 1px solid #bae6fd;
}

.badge-santri-nonaktif {
  background: #fef3c7;
  color: #b45309;
  border: 1px solid #fde68a;
}

/* Badal */
.badal-section {
  padding-top: 14px;
  padding-bottom: 14px;
}

.badal-toggle {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  font-weight: 600;
  color: var(--lp-ink, #0b3b2a);
  cursor: pointer;
}

.badal-toggle input {
  width: 20px;
  height: 20px;
  accent-color: #0a5c40;
}

.badal-pick {
  margin-top: 8px;
}

.badal-select {
  width: 100%;
  min-height: 46px;
  padding: 0 12px;
  border-radius: 12px;
  border: 1px solid rgba(11, 59, 42, 0.25);
  background: #fff;
  font-size: 0.95rem;
}

.badal-hint {
  margin: 6px 0 0;
  font-size: 0.8rem;
  color: #b45309;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

/* Fokus KBM hari ini selector */
.kbm-focus-wrap {
  display: grid;
  gap: 8px;
  margin-bottom: 12px;
}

.kbm-focus-label {
  font-size: 0.8rem;
  font-weight: 700;
  color: #355044;
}

.kbm-focus-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

@media (min-width: 720px) {
  .kbm-focus-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.kbm-focus-btn {
  display: grid;
  gap: 2px;
  text-align: left;
  min-height: 54px;
  padding: 9px 12px;
  border-radius: 13px;
  border: 1.5px solid rgba(11, 59, 42, 0.16);
  background: #fff;
  color: #1e3b2f;
  cursor: pointer;
  transition: border-color 0.16s, background 0.16s, box-shadow 0.16s;
}

.kbm-focus-btn strong {
  font-size: 0.86rem;
  font-weight: 800;
  line-height: 1.2;
}

.kbm-focus-btn small {
  font-size: 0.74rem;
  color: #5b6b62;
  line-height: 1.25;
}

.kbm-focus-btn[aria-pressed='true'] {
  border-color: #0a5c40;
  background: #0a5c40;
  color: #fff;
  box-shadow: 0 4px 12px rgba(10, 92, 64, 0.22);
}

.kbm-focus-btn[aria-pressed='true'] small {
  color: #d3e7dc;
}

.kbm-tes-mode.is-three {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.kbm-jurnal-only {
  display: grid;
  gap: 10px;
  margin-bottom: 12px;
  padding: 12px 14px;
  border-radius: 14px;
  border: 1px solid rgba(10, 92, 64, 0.22);
  background: #eef6f1;
  color: #0b3b2a;
  font-size: 0.85rem;
  line-height: 1.48;
}

.kbm-jurnal-only p {
  margin: 0;
}

.kbm-jurnal-sync {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding-top: 8px;
  border-top: 1px dashed rgba(10, 92, 64, 0.2);
  font-size: 0.82rem;
  cursor: pointer;
}

.kbm-jurnal-sync input {
  width: 19px;
  height: 19px;
  margin-top: 1px;
  flex: none;
  accent-color: #0a5c40;
}
</style>
