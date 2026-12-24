<template>
  <main :class="shellClass">
    <!-- ================================================================= -->
    <!-- SKELETON LOADING STATE (FIRST VISIT / REFRESH)                    -->
    <!-- ================================================================= -->
    <section v-if="bootLoading" class="pk-wrap pk-skel-wrap" role="status" aria-busy="true" aria-label="Memuat Portal Proker 2027">
      <div class="pk-header pk-skel-header" aria-hidden="true">
        <div class="pk-header-top">
          <div class="pk-brand-row">
            <div class="pk-dual-logo is-compact">
              <img src="/logo-sm.png" alt="" width="34" height="34" />
              <span class="pk-crest-divider is-sm" aria-hidden="true"></span>
              <img v-if="!ypayLogoError" src="/logo-ypay.png" alt="" width="34" height="34" @error="ypayLogoError = true" />
              <span v-else class="pk-logo-fallback is-sm">YPAY</span>
            </div>
            <span class="pk-bone pk-bone-light pk-bw-120 pk-bh-sm"></span>
          </div>
          <div class="pk-icon-bar">
            <span class="pk-bone pk-bone-light pk-bh-btn pk-bw-72"></span>
            <span class="pk-bone pk-bone-light pk-bh-btn pk-bw-72"></span>
          </div>
        </div>
        <div class="pk-skel-hero-lines">
          <span class="pk-bone pk-bone-light pk-bh-lg pk-bw-65"></span>
          <span class="pk-bone pk-bone-light pk-bh-sm pk-bw-45"></span>
        </div>
      </div>

      <div class="pk-baseline-strip pk-skel-strip" aria-hidden="true">
        <div v-for="i in 4" :key="`pk-st-${i}`" class="pk-baseline-cell pk-skel-cell">
          <span class="pk-bone pk-bh-xl pk-bw-40"></span>
          <span class="pk-bone pk-bh-sm pk-bw-70"></span>
          <span class="pk-bone pk-bh-xs pk-bw-85"></span>
        </div>
      </div>

      <div class="pk-skel-tabs" aria-hidden="true">
        <span v-for="i in 4" :key="`pk-tb-${i}`" class="pk-bone pk-bh-tab"></span>
      </div>

      <PageSkeleton variant="cards" :rows="4" label="Memuat konten Proker 2027" />
    </section>

    <!-- ================================================================= -->
    <!-- PRIVATE PIN GATE (UNAUTHENTICATED VISITORS / PENGURUS YPAY)       -->
    <!-- ================================================================= -->
    <section v-else-if="!unlocked" class="pk-gate-wrap" aria-labelledby="pk-gate-title">
      <div class="pk-gate-card pk-gate-rise">
        <!-- Mihrab dome carrying the TPQ x YPAY dual crest -->
        <div class="pk-gate-dome">
          <div class="pk-gate-crest">
            <img src="/logo-sm.png" alt="Logo TPQ Amanah" width="58" height="58" class="pk-crest-logo" />
            <span class="pk-crest-divider" aria-hidden="true"></span>
            <img
              v-if="!ypayLogoError"
              src="/logo-ypay.png"
              alt="Logo YPAY Amanah Sejahtera"
              width="58"
              height="58"
              class="pk-crest-logo"
              @error="ypayLogoError = true"
            />
            <span v-else class="pk-logo-fallback">YPAY</span>
          </div>

          <span class="pk-lock-pill">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            Akses Privat Pengurus
          </span>

          <h1 id="pk-gate-title" class="pk-gate-title">Portal Proker TPQ Amanah 2027</h1>
          <p class="pk-gate-sub">
            Program Kerja &amp; Rencana Pengembangan 2027 khusus Pengurus YPAY Amanah Sejahtera dan Dewan Asatidz TPQ Amanah.
          </p>
        </div>

        <div class="pk-gate-body">
          <OrnamentRule class="pk-gate-ornament" />

          <form class="pk-pin-form" @submit.prevent="submitPin">
            <label for="proker-pin" class="pk-gate-label">PIN Akses Pengurus YPAY</label>
            <div class="pk-pin-field">
              <svg class="pk-pin-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="7.5" cy="15.5" r="4.5" />
                <path d="m21 2-9.6 9.6" />
                <path d="m15.5 7.5 3 3L22 7l-3-3" />
              </svg>
              <input
                id="proker-pin"
                v-model="pinInput"
                :type="showPin ? 'text' : 'password'"
                autocomplete="off"
                autocapitalize="none"
                spellcheck="false"
                class="pk-gate-input"
                placeholder="Masukkan PIN akses pengurus"
                required
              />
              <button
                type="button"
                class="pk-pin-eye"
                :aria-label="showPin ? 'Sembunyikan PIN' : 'Tampilkan PIN'"
                :aria-pressed="showPin"
                @click="showPin = !showPin"
              >
                <svg v-if="!showPin" width="19" height="19" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <svg v-else width="19" height="19" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              </button>
            </div>

            <p v-if="gateError" class="pk-gate-error" role="alert">{{ gateError }}</p>

            <button type="submit" class="lp-btn-gold pk-gold-btn" :disabled="unlocking">
              <span v-if="unlocking" class="pk-btn-spin">
                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Memverifikasi PIN…
              </span>
              <span v-else>Buka Portal Proker 2027</span>
            </button>
          </form>

          <div class="pk-gate-divider"><span>atau</span></div>

          <div class="pk-gate-links">
            <router-link to="/login?redirect=/proker-2027" class="pk-gate-secondary">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
              </svg>
              <span>Masuk dengan Akun Dashboard</span>
            </router-link>
            <router-link to="/" class="pk-back-link">&larr; Kembali ke Beranda TPQ Amanah</router-link>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================= -->
    <!-- UNLOCKED INTERACTIVE PROKER 2027 PORTAL                           -->
    <!-- ================================================================= -->
    <div v-else class="pk-wrap">
      <!-- Official A4 Portrait Print Letterhead (shown ONLY on print) -->
      <header class="pk-print-letterhead">
        <img src="/logo-sm.png" alt="Logo TPQ Amanah" class="pk-print-logo" />
        <div class="pk-print-kop">
          <strong>TAMAN PENDIDIKAN AL-QUR'AN (TPQ) AMANAH SAWOTRATAP</strong>
          <span>Sinergi Yayasan Penyantun Anak Yatim Piatu (YPAY) Amanah Sejahtera</span>
          <small>Jl. Kertanegara No. 20, Dusun Tratap, Sawotratap, Kec. Gedangan, Kab. Sidoarjo · NSPQ 411235151939</small>
        </div>
        <img v-if="!ypayLogoError" src="/logo-ypay.png" alt="Logo YPAY Amanah Sejahtera" class="pk-print-logo" @error="ypayLogoError = true" />
      </header>

      <div class="pk-print-dochead">
        <h2>{{ overview.title }}</h2>
        <div class="pk-print-meta">
          <span><strong>Dokumen Internal:</strong> Sinergi TPQ Amanah &amp; YPAY Amanah Sejahtera</span>
          <span><strong>Progres Tindak Lanjut:</strong> {{ overview.actionProgressSummary?.selesai || 0 }}/{{ overview.actionItems?.length || 8 }} selesai</span>
          <span><strong>Dicetak:</strong> {{ printDateLabel }}</span>
        </div>
      </div>

      <!-- Compact Executive Header (screen only; replaced by formal Kop Surat on print) -->
      <header class="pk-header pk-no-print">
        <div class="pk-header-top">
          <div class="pk-brand-row">
            <div class="pk-dual-logo is-compact">
              <img src="/logo-sm.png" alt="Logo TPQ Amanah" width="34" height="34" />
              <span class="pk-crest-divider is-sm" aria-hidden="true"></span>
              <img v-if="!ypayLogoError" src="/logo-ypay.png" alt="Logo YPAY Amanah Sejahtera" width="34" height="34" @error="ypayLogoError = true" />
              <span v-else class="pk-logo-fallback is-sm">YPAY</span>
            </div>
            <span class="pk-session-meta">Internal 2027 · {{ viewerLabel }}</span>
          </div>

          <div class="pk-icon-bar pk-no-print" aria-label="Aksi cepat">
            <button
              type="button"
              class="pk-icon-btn"
              title="Cetak Halaman"
              aria-label="Cetak Halaman"
              @click="printPage"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="6 9 6 2 18 2 18 9" />
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <rect x="6" y="14" width="12" height="8" />
              </svg>
              <span class="pk-icon-label">Cetak</span>
            </button>

            <router-link
              v-if="!embedded && staffDashboardLink"
              :to="staffDashboardLink"
              class="pk-icon-btn"
              title="Ke Dashboard"
              aria-label="Ke Dashboard"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
              </svg>
              <span class="pk-icon-label">Dashboard</span>
            </router-link>

            <button
              v-if="!embedded"
              type="button"
              class="pk-icon-btn"
              :title="isGuestSession ? 'Keluar / Kunci Sesi' : 'Kembali ke Beranda'"
              :aria-label="isGuestSession ? 'Keluar / Kunci Sesi' : 'Kembali ke Beranda'"
              @click="lockOrExit"
            >
              <svg v-if="isGuestSession" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <svg v-else width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              <span class="pk-icon-label">{{ isGuestSession ? "Kunci" : "Beranda" }}</span>
            </button>
          </div>
        </div>

        <div class="pk-header-body">
          <div class="pk-header-text">
            <h1>{{ overview.title }}</h1>
            <p class="pk-subtitle">{{ overview.subtitle }}</p>
          </div>

          <div class="pk-header-cta pk-no-print">
            <a
              :href="overview.pdfDownloadUrl || '/docs/proker-tpq-amanah-2027.pdf'"
              download="Program-Kerja-TPQ-Amanah-2027.pdf"
              class="pk-btn pk-btn-primary pk-download-btn"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Unduh Dokumen PDF Resmi</span>
            </a>
            <p class="pk-pdf-note">
              Dokumen PDF ringkasan Proker (Hal. 1–5); daftar rinci anak binaan terproteksi pada menu Sinergi YPAY.
            </p>
          </div>
        </div>
      </header>

      <!-- Unified Baseline Strip (Single Container, Crisp Hairline Dividers) -->
      <section class="pk-stats-strip" aria-label="Ringkasan kondisi terkini TPQ Amanah">
        <div class="pk-stat">
          <span class="pk-stat-num">{{ overview.baseline.activeSantri }}</span>
          <span class="pk-stat-title">Santri Aktif</span>
          <span class="pk-stat-sub">Sore 15:30 · Malam 18:00</span>
        </div>
        <div class="pk-stat">
          <span class="pk-stat-num">{{ overview.baseline.ypayBinaan.total }}</span>
          <span class="pk-stat-title">Binaan YPAY</span>
          <span class="pk-stat-sub">{{ overview.baseline.ypayBinaan.yatimPiatu }} Yatim · {{ overview.baseline.ypayBinaan.dhuafa }} Dhuafa'</span>
        </div>
        <div class="pk-stat">
          <span class="pk-stat-num">{{ overview.baseline.asatidz.total }}</span>
          <span class="pk-stat-title">Asatidz</span>
          <span class="pk-stat-sub">{{ overview.baseline.asatidz.certifiedCount }} PGPQ · {{ overview.baseline.asatidz.targetCount }} Target</span>
        </div>
        <div class="pk-stat">
          <span class="pk-stat-num is-text">Notifikasi Real-Time</span>
          <span class="pk-stat-title">Layanan Digital</span>
          <span class="pk-stat-sub">Portal Wali &amp; notifikasi WhatsApp real-time</span>
        </div>
      </section>

      <!-- Always-Visible 4-Column Segmented Navigation (Zero Clipping on Any Screen) -->
      <nav class="pk-nav pk-no-print" role="tablist" aria-label="Navigasi dokumen Proker 2027">
        <button
          v-for="tab in TABS"
          :key="tab.id"
          type="button"
          role="tab"
          class="pk-nav-btn"
          :aria-selected="activeTab === tab.id"
          :class="{ 'is-active': activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          <span class="pk-nav-icon-row">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="tab.icon"></svg>
            <span v-if="tab.id === 'matrix'" class="pk-nav-count">
              {{ overview.actionProgressSummary.selesai }}/{{ overview.actionProgressSummary.total }}
            </span>
            <span v-else-if="tab.id === 'feedback' && feedbackList.length" class="pk-nav-count">
              {{ feedbackList.length }}
            </span>
          </span>
          <span class="pk-nav-label">{{ tab.shortLabel }}</span>
        </button>
      </nav>

      <!-- =============================================================== -->
      <!-- TAB 1: Empat Pilar, KBM Mingguan, SDM PGPQ & Infrastruktur      -->
      <!-- =============================================================== -->
      <section v-show="activeTab === 'pillars' || isPrinting" class="pk-section">
        <div class="pk-block">
          <h2 class="pk-section-title">Empat Pilar Pengembangan 2027</h2>
          <div class="pk-pillar-grid">
            <article v-for="p in overview.pillars" :key="p.no" class="pk-card">
              <div class="pk-card-head-inline">
                <span class="pk-num-badge">{{ p.no }}</span>
                <h3>{{ p.title }}</h3>
              </div>
              <p>{{ p.summary }}</p>
            </article>
          </div>
        </div>

        <div class="pk-block">
          <h2 class="pk-section-title">Jadwal KBM Mingguan (Senin–Jumat)</h2>
          <div class="pk-card pk-schedule-list">
            <div
              v-for="row in overview.weeklySchedule"
              :key="row.day"
              class="pk-sched-row"
              :class="{ 'is-thursday': row.highlight }"
            >
              <div class="pk-sched-day">
                <strong>{{ row.day }}</strong>
                <span v-if="row.highlight" class="pk-pill is-gold">Khusus</span>
              </div>
              <div class="pk-sched-slots">
                <div class="pk-slot-line">
                  <span class="pk-slot-tag">Sore</span>
                  <span>{{ row.sore }}</span>
                </div>
                <div class="pk-slot-line">
                  <span class="pk-slot-tag" :class="{ 'is-thursday': row.highlight }">Malam</span>
                  <strong v-if="row.highlight" class="pk-thursday-text">{{ row.malam }}</strong>
                  <span v-else>{{ row.malam }}</span>
                </div>
                <p class="pk-sched-note">{{ row.note }}</p>
              </div>
            </div>
          </div>

          <div class="pk-enrichment-grid">
            <article v-for="prog in overview.enrichmentPrograms" :key="prog.name" class="pk-card">
              <div class="pk-card-head-spread">
                <h3>{{ prog.name }}</h3>
                <span class="pk-pill is-emerald">{{ prog.phase }}</span>
              </div>
              <p>{{ prog.description }}</p>
            </article>
          </div>
        </div>

        <div class="pk-block">
          <h2 class="pk-section-title">Status Syahadah PGPQ (8 Asatidz) &amp; Dukungan Lembaga</h2>
          <div class="pk-two-col">
            <article class="pk-card">
              <h3>Sudah Bersyahadah PGPQ ({{ overview.baseline.asatidz.certifiedCount }} Asatidz)</h3>
              <ul class="pk-list">
                <li v-for="t in overview.baseline.asatidz.certified" :key="t.name">
                  <strong>{{ t.name }}</strong>
                  <span class="pk-pill is-emerald">{{ t.status }}</span>
                </li>
              </ul>
            </article>
            <article class="pk-card">
              <h3>Target PGPQ 2027 Fleksibel ({{ overview.baseline.asatidz.targetCount }} Asatidz)</h3>
              <ul class="pk-list">
                <li v-for="t in overview.baseline.asatidz.target2027" :key="t.name">
                  <strong>{{ t.name }}</strong>
                  <span class="pk-pill is-gold">{{ t.status }}</span>
                </li>
              </ul>
            </article>
          </div>

          <div class="pk-two-col">
            <article class="pk-card">
              <h3>{{ overview.bisyarohPolicy.option }}</h3>
              <p>{{ overview.bisyarohPolicy.summary }}</p>
            </article>
            <article class="pk-card pk-infra-card">
              <div class="pk-infra-head">
                <h3>Pos Infrastruktur Digital (Tahunan)</h3>
                <strong class="pk-money">{{ formatRupiah(overview.digitalInfrastructure.totalPerYear) }}/thn</strong>
              </div>
              <ul class="pk-list">
                <li v-for="item in overview.digitalInfrastructure.items" :key="item.name">
                  <div>
                    <strong>{{ item.name }}</strong>
                    <small>{{ item.notes }}</small>
                  </div>
                  <strong class="pk-num-val">{{ formatRupiah(item.amount) }}</strong>
                </li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      <!-- =============================================================== -->
      <!-- TAB 2: Kalender 2027 (Unified Rail Timeline) & Estimasi PHBI    -->
      <!-- =============================================================== -->
      <section v-show="activeTab === 'calendar' || isPrinting" class="pk-section">
        <div class="pk-block">
          <h2 class="pk-section-title">Kalender Program Kerja Tahun 2027</h2>
          <ol class="pk-timeline">
            <li v-for="(step, idx) in overview.calendar2027" :key="step.period" class="pk-tl-item">
              <div class="pk-tl-rail" aria-hidden="true">
                <span class="pk-tl-dot">{{ idx + 1 }}</span>
                <span v-if="idx < overview.calendar2027.length - 1" class="pk-tl-line"></span>
              </div>
              <article class="pk-card pk-tl-card">
                <span class="pk-tl-period">{{ step.period }}</span>
                <h3>{{ step.title }}</h3>
                <p>{{ step.details }}</p>
              </article>
            </li>
          </ol>
        </div>

        <article class="pk-card pk-budget-highlight">
          <div class="pk-budget-head">
            <div>
              <h2>Estimasi Indikatif PHBI &amp; Apresiasi THR/Parcel Guru</h2>
              <p class="pk-budget-scheme">{{ overview.indicativePhbiBudget.scheme }}</p>
              <p>{{ overview.indicativePhbiBudget.note }}</p>
            </div>
            <div class="pk-budget-total">
              <span>Total Indikatif / Tahun</span>
              <strong>{{ formatRupiah(overview.indicativePhbiBudget.grandTotalIndicative) }}</strong>
            </div>
          </div>

          <div class="pk-budget-rows">
            <div v-for="item in overview.indicativePhbiBudget.phbiItems" :key="item.name" class="pk-budget-row">
              <span>{{ item.name }}</span>
              <strong class="pk-num-val">{{ formatRupiah(item.amount) }}</strong>
            </div>
            <div class="pk-budget-row is-sub">
              <span>Subtotal Kegiatan PHBI (3 Agenda)</span>
              <strong class="pk-num-val">{{ formatRupiah(overview.indicativePhbiBudget.phbiSubtotal) }}</strong>
            </div>
            <div class="pk-budget-row">
              <span>{{ overview.indicativePhbiBudget.teacherAppreciation.name }}</span>
              <strong class="pk-num-val">{{ formatRupiah(overview.indicativePhbiBudget.teacherAppreciation.amount) }}</strong>
            </div>
            <div class="pk-budget-row is-grand">
              <strong>TOTAL ESTIMASI INDIKATIF PHBI &amp; THR/PARCEL</strong>
              <strong class="pk-num-val">{{ formatRupiah(overview.indicativePhbiBudget.grandTotalIndicative) }}</strong>
            </div>
          </div>
        </article>
      </section>

      <!-- =============================================================== -->
      <!-- TAB 3: Matriks 8 Poin Tindak Lanjut (Live Progress Tracker)     -->
      <!-- =============================================================== -->
      <section v-show="activeTab === 'matrix' || isPrinting" class="pk-section">
        <div class="pk-matrix-head">
          <div>
            <h2 class="pk-section-title">Matriks 8 Poin Tindak Lanjut Pengurus</h2>
            <p class="pk-muted">
              Pelacakan progres kesepakatan bersama TPQ Amanah &amp; YPAY Amanah Sejahtera secara real-time.
            </p>
          </div>
          <div class="pk-progress-box">
            <div class="pk-progress-meta">
              <span>Progres Aktif / Selesai</span>
              <strong>{{ progressPercent }}%</strong>
            </div>
            <div class="pk-progress-track" role="progressbar" :aria-valuenow="progressPercent" aria-valuemin="0" aria-valuemax="100">
              <div class="pk-progress-fill" :style="{ width: `${progressPercent}%` }"></div>
            </div>
            <div class="pk-progress-counts">
              <span>{{ overview.actionProgressSummary.menunggu_arahan }} Menunggu</span>
              <span>{{ overview.actionProgressSummary.disetujui }} Disetujui</span>
              <span>{{ overview.actionProgressSummary.berjalan }} Berjalan</span>
              <span>{{ overview.actionProgressSummary.selesai }} Selesai</span>
            </div>
          </div>
        </div>

        <div class="pk-matrix-list">
          <article v-for="item in overview.actionItems" :key="item.id" class="pk-card pk-matrix-card">
            <div class="pk-matrix-top">
              <span class="pk-num-badge">{{ item.no }}</span>
              <div class="pk-matrix-main">
                <div class="pk-matrix-title-row">
                  <h3>{{ item.title }}</h3>
                  <span class="pk-status-pill" :class="`is-${item.status}`">{{ actionStatusLabel(item.status) }}</span>
                </div>
                <p>{{ item.description }}</p>
                <div class="pk-matrix-meta">
                  <span><strong>PIC:</strong> {{ item.pic }}</span>
                  <span><strong>Target:</strong> {{ item.target }}</span>
                </div>
                <p v-if="item.progressNote" class="pk-progress-note">
                  <strong>Catatan Progres:</strong> {{ item.progressNote }}
                  <small v-if="item.updatedBy"> · diperbarui oleh {{ item.updatedBy }}</small>
                </p>
              </div>
            </div>

            <!-- Admin-only progress controls -->
            <form
              v-if="overview.viewer?.canEditProgress"
              class="pk-admin-edit pk-no-print"
              @submit.prevent="saveActionItem(item)"
            >
              <select v-model="draftStatus[item.id].status" class="pk-input is-sm" :aria-label="`Status poin ${item.no}`">
                <option value="menunggu_arahan">Menunggu Arahan</option>
                <option value="disetujui">Disetujui</option>
                <option value="berjalan">Berjalan</option>
                <option value="selesai">Selesai</option>
              </select>
              <input
                v-model="draftStatus[item.id].progressNote"
                type="text"
                class="pk-input is-sm pk-grow"
                placeholder="Catatan tindak lanjut (opsional)…"
                maxlength="500"
              />
              <button type="submit" class="pk-btn pk-btn-primary is-sm" :disabled="savingActionId === item.id">
                {{ savingActionId === item.id ? "Menyimpan…" : "Simpan" }}
              </button>
            </form>
          </article>
        </div>
      </section>

      <!-- =============================================================== -->
      <!-- TAB 4: Ruang Saran & Tanggapan Pengurus                         -->
      <!-- =============================================================== -->
      <section v-show="activeTab === 'feedback' || isPrinting" class="pk-section">
        <div class="pk-block">
          <h2 class="pk-section-title">Ruang Saran, Arahan &amp; Tanggapan Pengurus</h2>
          <p class="pk-muted">
            Sampaikan masukan, arahan pengurus YPAY, atau usulan pembaruan KBM. Setiap tanggapan yang masuk langsung diteruskan ke Admin TPQ melalui notifikasi real-time.
          </p>
        </div>

        <div class="pk-feedback-grid">
          <form class="pk-card pk-feedback-form pk-no-print" @submit.prevent="submitFeedback">
            <h3>Kirim Masukan / Arahan</h3>
            <div class="pk-field">
              <label for="fb-name" class="pk-label">Nama Pengirim</label>
              <input id="fb-name" v-model="feedbackForm.senderName" type="text" class="pk-input" required placeholder="Contoh: Ketua YPAY / Ustadz..." />
            </div>
            <div class="pk-field">
              <label for="fb-role" class="pk-label">Jabatan / Peran</label>
              <input id="fb-role" v-model="feedbackForm.senderRole" type="text" class="pk-input" required placeholder="Contoh: Pengurus YPAY / Asatidz" />
            </div>
            <div class="pk-field">
              <label for="fb-cat" class="pk-label">Kategori</label>
              <select id="fb-cat" v-model="feedbackForm.category" class="pk-input">
                <option value="kbm">KBM &amp; Kurikulum</option>
                <option value="data_spp">Data Binaan &amp; SPP</option>
                <option value="sdm_pgpq">SDM &amp; Syahadah PGPQ</option>
                <option value="anggaran_digital">Anggaran &amp; Digitalisasi</option>
                <option value="sarpras">Sarana &amp; Prasarana</option>
                <option value="lainnya">Lainnya</option>
              </select>
            </div>
            <div class="pk-field">
              <label for="fb-msg" class="pk-label">Isi Masukan / Usulan</label>
              <textarea
                id="fb-msg"
                v-model="feedbackForm.message"
                class="pk-input"
                rows="4"
                required
                minlength="5"
                maxlength="1500"
                placeholder="Tuliskan arahan, saran, atau usulan perbaikan…"
              ></textarea>
            </div>
            <p v-if="feedbackError" class="pk-error" role="alert">{{ feedbackError }}</p>
            <p v-if="feedbackNotice" class="pk-success" role="status">{{ feedbackNotice }}</p>
            <button type="submit" class="pk-btn pk-btn-primary" :disabled="submittingFeedback">
              {{ submittingFeedback ? "Mengirim…" : "Kirim Masukan" }}
            </button>
          </form>

          <div class="pk-feedback-list">
            <h3>Daftar Tanggapan Masuk ({{ feedbackList.length }})</h3>
            <p v-if="!feedbackList.length" class="pk-card pk-muted">
              Belum ada masukan tertulis. Silakan kirim tanggapan atau arahan pertama melalui formulir yang tersedia.
            </p>
            <article v-for="fb in feedbackList" :key="fb.id" class="pk-card pk-fb-card">
              <div class="pk-fb-head">
                <div>
                  <strong>{{ fb.senderName }}</strong>
                  <span class="pk-fb-role"> · {{ fb.senderRole }}</span>
                </div>
                <div class="pk-fb-head-right">
                  <span class="pk-pill is-emerald">{{ feedbackCategoryLabel(fb.category) }}</span>
                  <button
                    v-if="overview.viewer?.canDeleteFeedback || overview.viewer?.canReplyFeedback"
                    type="button"
                    class="pk-del-btn pk-no-print"
                    :disabled="deletingId === fb.id"
                    title="Hapus masukan"
                    aria-label="Hapus masukan"
                    @click="deleteFeedbackItem(fb)"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                      <path d="M10 11v6" />
                      <path d="M14 11v6" />
                      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                    </svg>
                  </button>
                </div>
              </div>
              <p class="pk-fb-msg">{{ fb.message }}</p>
              <small v-if="fb.createdAt" class="pk-muted">{{ formatDateTime(fb.createdAt) }}</small>

              <div v-if="fb.adminReply" class="pk-admin-reply">
                <strong>Tanggapan Resmi {{ fb.adminReply.byName }}:</strong>
                <p>{{ fb.adminReply.text }}</p>
              </div>

              <form
                v-if="overview.viewer?.canReplyFeedback"
                class="pk-reply-form pk-no-print"
                @submit.prevent="submitReply(fb)"
              >
                <input
                  v-model="replyDrafts[fb.id]"
                  type="text"
                  class="pk-input is-sm pk-grow"
                  :placeholder="fb.adminReply ? 'Perbarui balasan resmi admin…' : 'Tulis balasan resmi admin…'"
                />
                <button type="submit" class="pk-btn pk-btn-outline is-sm" :disabled="replyingId === fb.id">
                  {{ replyingId === fb.id ? "Menyimpan…" : "Balas" }}
                </button>
              </form>
            </article>
          </div>
        </div>
      </section>

      <!-- Official Print Signature Footer (shown ONLY on print) -->
      <footer class="pk-print-signatures">
        <div class="pk-print-sig">
          <p>Mengetahui,</p>
          <strong>Pengurus YPAY Amanah Sejahtera</strong>
          <div class="pk-print-sig-space"></div>
          <span>( ............................................ )</span>
        </div>
        <div class="pk-print-sig">
          <p>Sawotratap, {{ printDateLabel }}</p>
          <strong>Kepala TPQ Amanah Sawotratap</strong>
          <div class="pk-print-sig-space"></div>
          <strong>( Ustadz Riski )</strong>
        </div>
      </footer>
    </div>
  </main>
</template>

<script setup>
import { computed, onActivated, onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import api from "@/services/api";
import "@/styles/landing.css";
import OrnamentRule from "@/components/landing/OrnamentRule.vue";
import PageSkeleton from "@/components/PageSkeleton.vue";
import { useAuthStore } from "@/stores/auth";
import { useConfirm, useToast } from "@/composables/useToast";
import { formatRupiah, homeRouteForRole } from "@/utils/ypayAccess";
import {
  fetchFreshYpay,
  peekYpay,
  putYpay,
  setYpayOwner,
  YPAY_CACHE_KEYS,
} from "@/utils/ypayCache";

defineOptions({ name: "Proker2027View" });

const props = defineProps({
  embedded: { type: Boolean, default: false },
});

const GUEST_TOKEN_KEY = "tpq_proker_2027_token";
const STAFF_ROLES = new Set(["admin", "guru", "operator_ypay"]);

const TABS = [
  {
    id: "pillars",
    shortLabel: "Pilar & KBM",
    icon: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />',
  },
  {
    id: "calendar",
    shortLabel: "Kalender",
    icon: '<rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />',
  },
  {
    id: "matrix",
    shortLabel: "Tindak Lanjut",
    icon: '<path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />',
  },
  {
    id: "feedback",
    shortLabel: "Masukan",
    icon: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />',
  },
];

const router = useRouter();
const authStore = useAuthStore();
const { confirm } = useConfirm();
const { success: showSuccess } = useToast();

const uidOf = () => authStore.user?.id || authStore.user?.uid || "";
const isSignedInStaff = () =>
  Boolean(authStore.isAuthenticated && STAFF_ROLES.has(authStore.user?.role) && authStore.token);

if (isSignedInStaff()) {
  setYpayOwner(uidOf());
}

const cachedOverview = isSignedInStaff() ? peekYpay(YPAY_CACHE_KEYS.prokerOverview)?.data || null : null;
const cachedFeedback = isSignedInStaff() ? peekYpay(YPAY_CACHE_KEYS.prokerFeedback)?.data || null : null;

const bootLoading = ref(!cachedOverview);
const unlocked = ref(Boolean(cachedOverview));
const lastLoadedAt = ref(cachedOverview ? peekYpay(YPAY_CACHE_KEYS.prokerOverview)?.at || 0 : 0);
const activeTab = ref("pillars");

const shellClass = computed(() => {
  if (!bootLoading.value && !unlocked.value) {
    return "pk-shell is-gate lp lp-emerald lp-on-dark";
  }
  return props.embedded ? "pk-shell is-embedded" : "pk-shell";
});
const isPrinting = ref(false);
const ypayLogoError = ref(false);

const pinInput = ref("");
const showPin = ref(false);
const unlocking = ref(false);
const gateError = ref("");

const activeToken = ref("");
const isGuestSession = ref(false);

const overview = ref(cachedOverview);
const feedbackList = ref(Array.isArray(cachedFeedback) ? cachedFeedback : []);
const draftStatus = reactive({});
const savingActionId = ref("");

if (cachedOverview?.actionItems?.length) {
  for (const item of cachedOverview.actionItems) {
    draftStatus[item.id] = {
      status: item.status || "menunggu_arahan",
      progressNote: item.progressNote || "",
    };
  }
}

const feedbackForm = reactive({
  senderName: "",
  senderRole: "Pengurus YPAY",
  category: "kbm",
  message: "",
});
const submittingFeedback = ref(false);
const feedbackError = ref("");
const feedbackNotice = ref("");

const replyDrafts = reactive({});
const replyingId = ref("");
const deletingId = ref("");

const viewerLabel = computed(() => {
  const role = overview.value?.viewer?.role;
  return (
    {
      admin: "Admin TPQ",
      guru: "Asatidz TPQ",
      operator_ypay: "Operator YPAY",
      pengurus_ypay: "Pengurus YPAY",
    }[role] || "Pengurus"
  );
});

const staffDashboardLink = computed(() => {
  const role = authStore.user?.role;
  if (!STAFF_ROLES.has(role)) return "";
  return homeRouteForRole(role);
});

const progressPercent = computed(() => {
  const s = overview.value?.actionProgressSummary;
  if (!s || !s.total) return 0;
  const activeCount = (s.disetujui || 0) + (s.berjalan || 0) + (s.selesai || 0);
  return Math.round((activeCount / s.total) * 100);
});

function authConfig() {
  return {
    cache: false,
    headers: { Authorization: `Bearer ${activeToken.value}` },
  };
}

function actionStatusLabel(status) {
  return (
    {
      menunggu_arahan: "Menunggu Arahan",
      disetujui: "Disetujui",
      berjalan: "Berjalan",
      selesai: "Selesai",
    }[status] || "Menunggu Arahan"
  );
}

function feedbackCategoryLabel(category) {
  return (
    {
      kbm: "KBM & Kurikulum",
      data_spp: "Data Binaan & SPP",
      sdm_pgpq: "SDM & Syahadah PGPQ",
      anggaran_digital: "Anggaran & Digitalisasi",
      sarpras: "Sarana & Prasarana",
      lainnya: "Lainnya",
    }[category] || "Lainnya"
  );
}

function formatDateTime(iso) {
  try {
    return new Date(iso).toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

function syncDrafts(items = []) {
  for (const item of items) {
    draftStatus[item.id] = {
      status: item.status || "menunggu_arahan",
      progressNote: item.progressNote || "",
    };
  }
}

async function fetchPortalData(token, guestMode) {
  activeToken.value = token;
  isGuestSession.value = guestMode;
  if (!guestMode) {
    setYpayOwner(uidOf());
  }

  let ovData;
  let fbData;
  if (!guestMode) {
    [ovData, fbData] = await Promise.all([
      fetchFreshYpay(YPAY_CACHE_KEYS.prokerOverview, () =>
        api.get("/proker-2027/overview", authConfig()).then((r) => r.data),
      ),
      fetchFreshYpay(YPAY_CACHE_KEYS.prokerFeedback, () =>
        api
          .get("/proker-2027/feedback", authConfig())
          .then((r) => (Array.isArray(r.data) ? r.data : [])),
      ),
    ]);
  } else {
    const [ovRes, fbRes] = await Promise.all([
      api.get("/proker-2027/overview", authConfig()),
      api.get("/proker-2027/feedback", authConfig()),
    ]);
    ovData = ovRes.data;
    fbData = Array.isArray(fbRes.data) ? fbRes.data : [];
  }

  overview.value = ovData;
  feedbackList.value = Array.isArray(fbData) ? fbData : [];
  syncDrafts(overview.value.actionItems || []);

  if (!feedbackForm.senderName && overview.value?.viewer?.displayName && !guestMode) {
    feedbackForm.senderName = overview.value.viewer.displayName;
    feedbackForm.senderRole = viewerLabel.value;
  }
  lastLoadedAt.value = Date.now();
  unlocked.value = true;
}

async function submitPin() {
  if (unlocking.value || !pinInput.value.trim()) return;
  unlocking.value = true;
  gateError.value = "";
  try {
    const { data } = await api.post("/proker-2027/unlock", { pin: pinInput.value.trim() });
    try {
      sessionStorage.setItem(GUEST_TOKEN_KEY, data.token);
    } catch {
      /* sessionStorage optional */
    }
    pinInput.value = "";
    await fetchPortalData(data.token, true);
  } catch (err) {
    gateError.value = err.response?.data?.error || "PIN akses tidak sesuai.";
  } finally {
    unlocking.value = false;
  }
}

async function saveActionItem(item) {
  if (savingActionId.value) return;
  savingActionId.value = item.id;
  try {
    const draft = draftStatus[item.id];
    const { data } = await api.patch(
      `/proker-2027/action-items/${item.id}`,
      { status: draft.status, progressNote: draft.progressNote },
      authConfig(),
    );
    const idx = overview.value.actionItems.findIndex((x) => x.id === item.id);
    if (idx >= 0) overview.value.actionItems[idx] = data;
    const all = overview.value.actionItems;
    overview.value.actionProgressSummary = {
      total: all.length,
      menunggu_arahan: all.filter((i) => i.status === "menunggu_arahan").length,
      disetujui: all.filter((i) => i.status === "disetujui").length,
      berjalan: all.filter((i) => i.status === "berjalan").length,
      selesai: all.filter((i) => i.status === "selesai").length,
    };
    if (!isGuestSession.value) putYpay(YPAY_CACHE_KEYS.prokerOverview, overview.value);
  } catch (err) {
    gateError.value = err.response?.data?.error || "Gagal menyimpan status progres.";
  } finally {
    savingActionId.value = "";
  }
}

async function submitFeedback() {
  if (submittingFeedback.value) return;
  submittingFeedback.value = true;
  feedbackError.value = "";
  feedbackNotice.value = "";
  try {
    const { data } = await api.post(
      "/proker-2027/feedback",
      {
        senderName: feedbackForm.senderName,
        senderRole: feedbackForm.senderRole,
        category: feedbackForm.category,
        message: feedbackForm.message,
      },
      authConfig(),
    );
    feedbackList.value = [data, ...feedbackList.value];
    if (!isGuestSession.value) putYpay(YPAY_CACHE_KEYS.prokerFeedback, feedbackList.value);
    feedbackForm.message = "";
    feedbackNotice.value = "Terima kasih, masukan Anda tersimpan dan diteruskan ke Admin TPQ.";
  } catch (err) {
    feedbackError.value = err.response?.data?.error || "Gagal mengirim masukan.";
  } finally {
    submittingFeedback.value = false;
  }
}

async function submitReply(fb) {
  const text = String(replyDrafts[fb.id] || "").trim();
  if (!text || replyingId.value) return;
  replyingId.value = fb.id;
  try {
    const { data } = await api.patch(
      `/proker-2027/feedback/${fb.id}/reply`,
      { reply: text },
      authConfig(),
    );
    const idx = feedbackList.value.findIndex((x) => x.id === fb.id);
    if (idx >= 0) feedbackList.value[idx] = data;
    if (!isGuestSession.value) putYpay(YPAY_CACHE_KEYS.prokerFeedback, feedbackList.value);
    replyDrafts[fb.id] = "";
  } catch (err) {
    feedbackError.value = err.response?.data?.error || "Gagal menyimpan balasan admin.";
  } finally {
    replyingId.value = "";
  }
}

async function deleteFeedbackItem(fb) {
  if (deletingId.value) return;
  const ok = await confirm(
    `Masukan dari "${fb.senderName}" akan dihapus permanen dari daftar tanggapan Proker 2027.`,
    {
      title: "Hapus Masukan?",
      type: "danger",
      confirmText: "Ya, Hapus",
      cancelText: "Batal",
    },
  );
  if (!ok) return;
  deletingId.value = fb.id;
  feedbackError.value = "";
  try {
    await api.delete(`/proker-2027/feedback/${fb.id}`, authConfig());
    feedbackList.value = feedbackList.value.filter((x) => x.id !== fb.id);
    if (!isGuestSession.value) putYpay(YPAY_CACHE_KEYS.prokerFeedback, feedbackList.value);
    delete replyDrafts[fb.id];
    showSuccess("Masukan berhasil dihapus");
  } catch (err) {
    feedbackError.value = err.response?.data?.error || "Gagal menghapus masukan.";
  } finally {
    deletingId.value = "";
  }
}

function lockOrExit() {
  if (isGuestSession.value) {
    try {
      sessionStorage.removeItem(GUEST_TOKEN_KEY);
    } catch {
      /* ignore */
    }
    activeToken.value = "";
    overview.value = null;
    feedbackList.value = [];
    unlocked.value = false;
    isGuestSession.value = false;
    return;
  }
  router.push("/");
}

const printDateLabel = computed(() =>
  new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "long" }).format(new Date()),
);

function printPage() {
  const prevTitle = document.title;
  document.title = "Proker-TPQ-Amanah-2027-Live";
  isPrinting.value = true;
  const restore = () => {
    document.title = prevTitle;
    isPrinting.value = false;
    window.removeEventListener("afterprint", restore);
  };
  window.addEventListener("afterprint", restore, { once: true });
  setTimeout(() => {
    window.print();
    setTimeout(restore, 1200);
  }, 90);
}

onMounted(async () => {
  try {
    if (!authStore.authChecked && authStore.token) {
      try {
        await authStore.checkAuth();
      } catch {
        /* ignore */
      }
    }

    if (authStore.isAuthenticated && STAFF_ROLES.has(authStore.user?.role) && authStore.token) {
      setYpayOwner(uidOf());
      if (!overview.value) {
        const hit = peekYpay(YPAY_CACHE_KEYS.prokerOverview)?.data || null;
        const fbHit = peekYpay(YPAY_CACHE_KEYS.prokerFeedback)?.data || null;
        if (hit) {
          overview.value = hit;
          feedbackList.value = Array.isArray(fbHit) ? fbHit : [];
          syncDrafts(hit.actionItems || []);
          unlocked.value = true;
          bootLoading.value = false;
        }
      }
      await fetchPortalData(authStore.token, false);
      return;
    }

    let guestToken = "";
    try {
      guestToken = sessionStorage.getItem(GUEST_TOKEN_KEY) || "";
    } catch {
      guestToken = "";
    }
    if (guestToken) {
      try {
        await fetchPortalData(guestToken, true);
        return;
      } catch {
        try {
          sessionStorage.removeItem(GUEST_TOKEN_KEY);
        } catch {
          /* ignore */
        }
      }
    }
  } finally {
    bootLoading.value = false;
  }
});

onActivated(() => {
  if (!unlocked.value || !activeToken.value) return;
  if (Date.now() - lastLoadedAt.value < 20_000) return;
  fetchPortalData(activeToken.value, isGuestSession.value).catch(() => {});
});
</script>

<style scoped>
.pk-shell {
  min-height: 100dvh;
  background: #f8f6ef;
  color: #163026;
  padding: 20px 16px 64px;
  font-variant-numeric: tabular-nums;
}

.pk-shell.is-embedded {
  min-height: auto;
  background: transparent;
  padding: 0 0 28px;
}

.pk-shell.is-embedded .pk-wrap {
  max-width: 1180px;
}

.pk-shell.is-gate {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 16px;
  background-color: var(--lp-forest, #042f22);
  position: relative;
  isolation: isolate;
}

.pk-wrap {
  max-width: 1040px;
  margin: 0 auto;
}

/* Gate: Mihrab-arched ivory card on TPQ Amanah's signature deep emerald canvas */
.pk-gate-wrap {
  width: 100%;
  max-width: 27.5rem;
  margin: 0 auto;
}

.pk-gate-card {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  width: 100%;
  border-radius: 12.5rem 12.5rem 1.75rem 1.75rem;
  border: 1px solid rgba(252, 211, 77, 0.52);
  background: var(--lp-ivory, #fdfbf4);
  color: var(--lp-ink, #0b2e23);
  box-shadow:
    0 40px 70px -30px rgba(0, 0, 0, 0.65),
    0 0 0 6px rgba(252, 211, 77, 0.07);
}

.pk-gate-card::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background-image: var(--lp-khatam-brown);
  background-size: 64px 64px;
  background-position: center top;
  opacity: 0.065;
  -webkit-mask-image: linear-gradient(180deg, #000, transparent 58%);
  mask-image: linear-gradient(180deg, #000, transparent 58%);
}

.pk-gate-card::after {
  content: "";
  position: absolute;
  inset: 7px;
  border-radius: 12rem 12rem 1.4rem 1.4rem;
  border: 1px solid rgba(180, 83, 9, 0.16);
  pointer-events: none;
}

.pk-gate-rise {
  animation: pk-gate-rise 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes pk-gate-rise {
  from {
    opacity: 0;
    transform: translateY(16px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.pk-gate-dome {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 3.1rem 1.75rem 0;
  text-align: center;
}

.pk-gate-crest {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  margin-bottom: 14px;
}

.pk-crest-logo {
  width: 58px;
  height: 58px;
  object-fit: contain;
  filter: drop-shadow(0 6px 12px rgba(4, 47, 34, 0.14));
}

.pk-crest-divider {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1px;
  height: 40px;
  background: linear-gradient(180deg, transparent, rgba(180, 83, 9, 0.45), transparent);
}

.pk-crest-divider::after {
  content: "";
  width: 6px;
  height: 6px;
  transform: rotate(45deg);
  background: #d97706;
  border-radius: 1px;
  box-shadow: 0 0 0 3px var(--lp-ivory, #fdfbf4);
}

.pk-crest-divider.is-sm {
  height: 24px;
}

.pk-crest-divider.is-sm::after {
  width: 4.5px;
  height: 4.5px;
  box-shadow: 0 0 0 2px #ffffff;
}

.pk-gate-body {
  padding: 0 2rem 2.15rem;
}

.pk-gate-ornament {
  margin: 1.15rem 0 1.35rem;
}

.pk-dual-logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  border-radius: 14px;
  background: #f5faf7;
  border: 1px solid rgba(6, 78, 59, 0.12);
  margin-bottom: 14px;
}

.pk-dual-logo.is-compact {
  margin-bottom: 0;
  padding: 5px 10px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.96);
  border-color: transparent;
}

.pk-dual-logo img {
  object-fit: contain;
}

.pk-dual-logo > span {
  font-weight: 800;
  color: #b45309;
  font-size: 0.9rem;
}

.pk-logo-fallback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 58px;
  height: 58px;
  border-radius: 999px;
  background: #064e3b;
  color: #fde68a;
  font-weight: 800;
  font-size: 0.85rem;
}

.pk-logo-fallback.is-sm {
  width: 34px;
  height: 34px;
  font-size: 0.7rem;
}

.pk-lock-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(254, 243, 199, 0.9);
  border: 1px solid rgba(180, 83, 9, 0.22);
  color: #92400e;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  margin-bottom: 10px;
}

.pk-gate-title {
  font-size: 1.42rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.25;
  margin: 0 0 8px;
  color: var(--lp-ink, #053827);
}

.pk-gate-sub {
  font-size: 0.86rem;
  line-height: 1.55;
  color: var(--lp-body, #4b6358);
  margin: 0;
  max-width: 34ch;
}

.pk-pin-form {
  width: 100%;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pk-gate-label {
  display: block;
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--lp-ink, #0b2e23);
  margin-bottom: -2px;
}

.pk-pin-field {
  position: relative;
  display: flex;
  align-items: center;
}

.pk-pin-ico {
  position: absolute;
  left: 0.9rem;
  color: #8a968f;
  pointer-events: none;
}

.pk-gate-input {
  width: 100%;
  min-height: 3rem;
  padding: 0 3rem 0 2.75rem;
  border-radius: 0.8rem;
  border: 1px solid rgba(180, 83, 9, 0.32);
  background: #ffffff;
  color: var(--lp-ink, #0b2e23);
  font-size: 1rem;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.pk-gate-input::placeholder {
  color: #8a968f;
}

.pk-gate-input:hover {
  border-color: rgba(180, 83, 9, 0.55);
}

.pk-gate-input:focus {
  border-color: #047857;
  box-shadow: 0 0 0 4px rgba(4, 120, 87, 0.16);
}

.pk-pin-eye {
  position: absolute;
  right: 0.25rem;
  top: 50%;
  transform: translateY(-50%);
  width: 2.65rem;
  height: 2.65rem;
  display: grid;
  place-items: center;
  border: none;
  background: transparent;
  border-radius: 0.6rem;
  color: #7a8680;
  cursor: pointer;
  transition: color 0.15s ease;
}

.pk-pin-eye:hover {
  color: var(--lp-ink, #0b2e23);
}

.pk-gate-error {
  margin: 0;
  padding: 9px 12px;
  border-radius: 0.7rem;
  background: #fef2f2;
  border: 1px solid rgba(185, 28, 28, 0.24);
  color: #b91c1c;
  font-size: 0.83rem;
  font-weight: 600;
  line-height: 1.45;
}

.pk-gold-btn {
  width: 100%;
  min-height: 3rem;
  margin-top: 4px;
  border-radius: 0.85rem;
  font-size: 0.96rem;
  font-weight: 800;
  cursor: pointer;
}

.pk-gold-btn:disabled {
  opacity: 0.72;
  cursor: not-allowed;
}

.pk-btn-spin {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.pk-btn-spin svg {
  animation: pk-rot 0.8s linear infinite;
}

@keyframes pk-rot {
  to {
    transform: rotate(360deg);
  }
}

.pk-gate-divider {
  width: 100%;
  margin: 18px 0 16px;
  position: relative;
  text-align: center;
  font-size: 0.78rem;
  color: #6b7d73;
}

.pk-gate-divider::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 1px;
  background: rgba(180, 83, 9, 0.18);
}

.pk-gate-divider span {
  position: relative;
  background: var(--lp-ivory, #fdfbf4);
  padding: 0 12px;
}

.pk-gate-links {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.pk-gate-secondary {
  width: 100%;
  min-height: 2.9rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 16px;
  border-radius: 0.85rem;
  border: 1px solid rgba(6, 95, 70, 0.24);
  background: rgba(255, 255, 255, 0.82);
  color: #065f46;
  font-size: 0.9rem;
  font-weight: 700;
  text-decoration: none;
  transition: background-color 0.18s ease, border-color 0.18s ease, transform 0.15s ease;
}

.pk-gate-secondary:hover {
  background: #ffffff;
  border-color: rgba(6, 95, 70, 0.45);
  transform: translateY(-1px);
}

.pk-back-link {
  font-size: 0.84rem;
  font-weight: 600;
  color: #065f46;
  text-decoration: none;
  opacity: 0.88;
  transition: opacity 0.15s ease;
}

.pk-back-link:hover {
  opacity: 1;
  text-decoration: underline;
}

@media (max-width: 480px) {
  .pk-shell.is-gate {
    padding: 18px 12px;
  }

  .pk-gate-card {
    border-radius: 8.5rem 8.5rem 1.5rem 1.5rem;
  }

  .pk-gate-card::after {
    border-radius: 8rem 8rem 1.2rem 1.2rem;
  }

  .pk-gate-dome {
    padding: 2.5rem 1.25rem 0;
  }

  .pk-gate-body {
    padding: 0 1.25rem 1.75rem;
  }

  .pk-crest-logo {
    width: 50px;
    height: 50px;
  }

  .pk-gate-title {
    font-size: 1.28rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pk-gate-rise {
    animation: none;
  }
}

/* Header */
.pk-header {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 14px;
  background: linear-gradient(135deg, #042f22 0%, #064e3b 62%, #0a5c44 100%);
  color: #ffffff;
  padding: 18px 24px 20px;
  border-radius: 22px;
  margin-bottom: 14px;
  border: 1px solid rgba(252, 211, 77, 0.28);
  box-shadow: 0 20px 40px -26px rgba(3, 41, 29, 0.55);
}

.pk-header::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background-image: var(--lp-khatam-gold);
  background-size: 68px 68px;
  opacity: 0.06;
  pointer-events: none;
}

.pk-header-text h1 {
  text-wrap: balance;
}

.pk-print-letterhead,
.pk-print-dochead,
.pk-print-signatures {
  display: none;
}

.pk-header-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.pk-brand-row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.pk-session-meta {
  font-size: 0.76rem;
  font-weight: 600;
  color: #a7f3d0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pk-icon-bar {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.pk-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 36px;
  height: 36px;
  padding: 0 10px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #ecfdf5;
  font-size: 0.78rem;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.15s ease;
}

.pk-icon-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.pk-header-body {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 14px;
}

.pk-header-text {
  flex: 1;
  min-width: 240px;
}

.pk-header h1 {
  font-size: 1.32rem;
  font-weight: 800;
  line-height: 1.25;
  letter-spacing: -0.015em;
  margin: 0 0 4px;
  color: #ffffff;
}

.pk-subtitle {
  margin: 0;
  font-size: 0.84rem;
  line-height: 1.45;
  color: #d1fae5;
}

.pk-header-cta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
}

.pk-download-btn {
  white-space: nowrap;
}

.pk-pdf-note {
  margin: 0;
  font-size: 0.72rem;
  line-height: 1.4;
  color: rgba(209, 250, 229, 0.82);
  text-align: right;
  max-width: 320px;
}

/* Unified Baseline Strip (replaces 4 separate bulky cards) */
.pk-stats-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  background: #ffffff;
  border: 1px solid rgba(6, 78, 59, 0.13);
  border-radius: 16px;
  overflow: hidden;
  margin-bottom: 14px;
}

.pk-stat {
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  border-right: 1px solid rgba(6, 78, 59, 0.1);
}

.pk-stat:last-child {
  border-right: none;
}

.pk-stat-num {
  font-size: 1.4rem;
  font-weight: 800;
  line-height: 1.15;
  color: #053827;
}

.pk-stat-num.is-text {
  font-size: 0.98rem;
  line-height: 1.25;
  color: #065f46;
}

.pk-stat-title {
  font-size: 0.8rem;
  font-weight: 700;
  color: #1e3f32;
}

.pk-stat-sub {
  font-size: 0.74rem;
  line-height: 1.35;
  color: #5b7267;
}

/* Always-Visible 4-Column Segmented Nav (Zero Clipping) */
.pk-nav {
  position: sticky;
  top: 8px;
  z-index: 25;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
  background: #ffffff;
  padding: 5px;
  border-radius: 14px;
  border: 1px solid rgba(6, 78, 59, 0.14);
  box-shadow: 0 8px 24px -16px rgba(3, 41, 29, 0.35);
  margin-bottom: 20px;
}

.pk-nav-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 8px 4px;
  border-radius: 10px;
  border: none;
  background: transparent;
  color: #415d50;
  font-weight: 700;
  font-size: 0.78rem;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.pk-nav-btn:hover {
  background: #f2f8f5;
}

.pk-nav-btn.is-active {
  background: #064e3b;
  color: #ffffff;
}

.pk-nav-icon-row {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.pk-nav-label {
  line-height: 1.15;
  text-align: center;
}

.pk-nav-count {
  font-size: 0.68rem;
  font-weight: 800;
  padding: 1px 5px;
  border-radius: 999px;
  background: rgba(6, 78, 59, 0.12);
  color: inherit;
}

.pk-nav-btn.is-active .pk-nav-count {
  background: rgba(255, 255, 255, 0.22);
}

/* Sections & Rhythm */
.pk-section {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.pk-block {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pk-section-title {
  font-size: 1.12rem;
  font-weight: 800;
  letter-spacing: -0.01em;
  color: #053827;
  margin: 0;
}

.pk-card {
  background: #ffffff;
  border: 1px solid rgba(6, 78, 59, 0.12);
  border-radius: 16px;
  padding: 16px 18px;
}

.pk-card h3 {
  margin: 0 0 6px;
  font-size: 0.96rem;
  font-weight: 700;
  color: #053827;
  line-height: 1.35;
}

.pk-card p {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.55;
  color: #3a5247;
}

.pk-card-head-inline {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.pk-card-head-inline h3 {
  margin: 0;
}

.pk-card-head-spread {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}

.pk-card-head-spread h3 {
  margin: 0;
}

.pk-num-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 9px;
  background: #ecfdf5;
  color: #065f46;
  font-weight: 800;
  font-size: 0.8rem;
  flex-shrink: 0;
}

.pk-pillar-grid,
.pk-two-col {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.pk-enrichment-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

/* Responsive Schedule List (readable on both mobile & desktop) */
.pk-schedule-list {
  padding: 4px 16px;
}

.pk-sched-row {
  display: grid;
  grid-template-columns: 112px 1fr;
  gap: 12px;
  padding: 12px 4px;
  border-bottom: 1px solid rgba(6, 78, 59, 0.09);
  align-items: start;
}

.pk-sched-row:last-child {
  border-bottom: none;
}

.pk-sched-row.is-thursday {
  background: #fffbeb;
  margin: 4px -12px;
  padding: 12px 16px;
  border-radius: 12px;
  border-bottom: none;
}

.pk-sched-day {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  font-size: 0.92rem;
  color: #053827;
}

.pk-sched-slots {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.pk-slot-line {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: 0.86rem;
  color: #1f3b2e;
}

.pk-slot-tag {
  display: inline-block;
  min-width: 48px;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: #4b6358;
}

.pk-slot-tag.is-thursday,
.pk-thursday-text {
  color: #92400e;
}

.pk-sched-note {
  font-size: 0.78rem !important;
  color: #5b7267 !important;
  margin-top: 2px !important;
}

/* Lists & Infra */
.pk-list {
  list-style: none;
  margin: 10px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.pk-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding-bottom: 8px;
  border-bottom: 1px dashed rgba(6, 78, 59, 0.12);
  font-size: 0.88rem;
}

.pk-list li:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.pk-list small {
  display: block;
  font-size: 0.76rem;
  color: #5b7267;
}

.pk-infra-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 10px;
}

.pk-money {
  font-size: 1.05rem;
  color: #065f46;
  white-space: nowrap;
}

.pk-num-val {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

/* Unified Rail Timeline (Period sits INSIDE its card — zero floating detached bars) */
.pk-timeline {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
}

.pk-tl-item {
  display: grid;
  grid-template-columns: 32px 1fr;
  gap: 12px;
}

.pk-tl-rail {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.pk-tl-dot {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: #064e3b;
  color: #fde68a;
  font-size: 0.76rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 14px;
}

.pk-tl-line {
  width: 2px;
  flex: 1;
  background: rgba(6, 78, 59, 0.18);
  margin-top: 4px;
}

.pk-tl-card {
  margin-bottom: 12px;
}

.pk-tl-item:last-child .pk-tl-card {
  margin-bottom: 0;
}

.pk-tl-period {
  display: inline-block;
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: #065f46;
  background: #ecfdf5;
  padding: 3px 9px;
  border-radius: 999px;
  margin-bottom: 8px;
}

/* Budget Highlight */
.pk-budget-highlight {
  background: linear-gradient(155deg, #fffdf7 0%, #fef9e7 100%);
  border-color: rgba(180, 130, 30, 0.36);
}

.pk-budget-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 14px;
}

.pk-budget-head h2 {
  margin: 0 0 4px;
  font-size: 1.08rem;
  color: #053827;
}

.pk-budget-scheme {
  font-size: 0.8rem !important;
  font-weight: 700;
  color: #92400e !important;
  margin-bottom: 4px !important;
}

.pk-budget-total {
  background: #064e3b;
  color: #ffffff;
  padding: 10px 16px;
  border-radius: 12px;
  text-align: right;
}

.pk-budget-total span {
  display: block;
  font-size: 0.72rem;
  color: #d1fae5;
}

.pk-budget-total strong {
  font-size: 1.25rem;
  color: #fde68a;
}

.pk-budget-rows {
  display: flex;
  flex-direction: column;
  border-top: 1px solid rgba(6, 78, 59, 0.12);
}

.pk-budget-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  padding: 10px 4px;
  border-bottom: 1px solid rgba(6, 78, 59, 0.09);
  font-size: 0.86rem;
}

.pk-budget-row.is-sub {
  background: rgba(6, 78, 59, 0.04);
  padding: 10px 8px;
  font-weight: 600;
}

.pk-budget-row.is-grand {
  background: #ecfdf5;
  padding: 12px 10px;
  border-radius: 10px;
  border-bottom: none;
  margin-top: 6px;
  color: #053827;
}

/* Matrix */
.pk-matrix-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 12px;
}

.pk-progress-box {
  min-width: 260px;
  background: #ffffff;
  border: 1px solid rgba(6, 78, 59, 0.14);
  border-radius: 14px;
  padding: 12px 14px;
}

.pk-progress-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
  margin-bottom: 6px;
}

.pk-progress-track {
  height: 7px;
  border-radius: 999px;
  background: #e5efe9;
  overflow: hidden;
  margin-bottom: 6px;
}

.pk-progress-fill {
  height: 100%;
  background: #059669;
  transition: width 0.25s ease;
}

.pk-progress-counts {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 0.74rem;
  color: #5b7267;
}

.pk-matrix-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pk-matrix-top {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.pk-matrix-main {
  flex: 1;
  min-width: 0;
}

.pk-matrix-title-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 6px;
  margin-bottom: 4px;
}

.pk-matrix-title-row h3 {
  margin: 0;
}

.pk-matrix-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 8px;
  font-size: 0.78rem;
  color: #4b6358;
}

.pk-progress-note {
  margin-top: 8px !important;
  padding: 8px 10px;
  border-radius: 10px;
  background: #f4faf6;
  font-size: 0.82rem !important;
}

.pk-admin-edit {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed rgba(6, 78, 59, 0.16);
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* Status & Pills */
.pk-pill,
.pk-status-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  white-space: nowrap;
}

.pk-pill.is-gold {
  background: #fef3c7;
  color: #92400e;
}

.pk-pill.is-emerald {
  background: #d1fae5;
  color: #065f46;
}

.pk-status-pill.is-menunggu_arahan {
  background: #fef3c7;
  color: #92400e;
}

.pk-status-pill.is-disetujui {
  background: #dbeafe;
  color: #1e40af;
}

.pk-status-pill.is-berjalan {
  background: #e0f2fe;
  color: #0369a1;
}

.pk-status-pill.is-selesai {
  background: #dcfce7;
  color: #166534;
}

/* Feedback */
.pk-feedback-grid {
  display: grid;
  grid-template-columns: 360px 1fr;
  gap: 16px;
  align-items: start;
}

.pk-feedback-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pk-feedback-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pk-feedback-list h3 {
  margin: 0;
  font-size: 0.98rem;
  color: #053827;
}

.pk-fb-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}

.pk-fb-role {
  font-size: 0.82rem;
  color: #5b7267;
}

.pk-fb-msg {
  white-space: pre-wrap;
  margin-bottom: 6px !important;
}

.pk-admin-reply {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #ecfdf5;
  border: 1px solid rgba(5, 150, 105, 0.25);
  font-size: 0.85rem;
}

.pk-reply-form {
  margin-top: 10px;
  display: flex;
  gap: 8px;
}

/* Controls */
.pk-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.pk-label {
  font-size: 0.8rem;
  font-weight: 700;
  color: #294538;
}

.pk-input {
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid rgba(6, 78, 59, 0.24);
  background: #ffffff;
  font-size: 0.9rem;
  color: #163026;
}

.pk-input.is-sm {
  padding: 7px 10px;
  font-size: 0.84rem;
  width: auto;
}

.pk-grow {
  flex: 1;
  min-width: 180px;
}

.pk-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 16px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.85rem;
  cursor: pointer;
  text-decoration: none;
  border: 1px solid transparent;
  transition: opacity 0.15s ease, background 0.15s ease;
}

.pk-btn.is-sm {
  padding: 7px 12px;
  font-size: 0.82rem;
}

.pk-btn-full {
  width: 100%;
}

.pk-btn-primary {
  background: #d97706;
  color: #ffffff;
}

.pk-btn-primary:hover:not(:disabled) {
  background: #b45309;
}

.pk-btn-outline {
  background: #ffffff;
  color: #064e3b;
  border-color: rgba(6, 78, 59, 0.3);
}

.pk-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.pk-muted {
  color: #5b7267;
  font-size: 0.86rem;
  margin: 0;
}

.pk-error {
  color: #b91c1c;
  font-size: 0.84rem;
  font-weight: 600;
  margin: 0;
}

.pk-success {
  color: #166534;
  font-size: 0.84rem;
  font-weight: 600;
  margin: 0;
}

@media (max-width: 900px) {
  .pk-stats-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .pk-stat:nth-child(2n) {
    border-right: none;
  }

  .pk-stat:nth-child(1),
  .pk-stat:nth-child(2) {
    border-bottom: 1px solid rgba(6, 78, 59, 0.1);
  }

  .pk-enrichment-grid,
  .pk-feedback-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .pk-shell {
    padding: 12px 12px 48px;
  }

  .pk-shell.is-embedded {
    padding: 0 0 24px;
  }

  .pk-header {
    padding: 14px 16px 16px;
    border-radius: 18px;
  }

  .pk-session-meta {
    display: none;
  }

  .pk-header h1 {
    font-size: 1.12rem;
  }

  .pk-subtitle {
    font-size: 0.8rem;
  }

  .pk-icon-btn {
    padding: 0;
    width: 36px;
  }

  .pk-icon-label {
    display: none;
  }

  .pk-header-cta {
    width: 100%;
    align-items: stretch;
  }

  .pk-download-btn {
    width: 100%;
  }

  .pk-pdf-note {
    text-align: left;
    max-width: none;
  }

  .pk-stat {
    padding: 12px;
  }

  .pk-stat-num {
    font-size: 1.2rem;
  }

  .pk-stat-num.is-text {
    font-size: 0.86rem;
  }

  .pk-nav {
    top: 6px;
    padding: 4px;
  }

  .pk-nav-btn {
    font-size: 0.69rem;
    padding: 7px 2px;
  }

  .pk-pillar-grid,
  .pk-two-col {
    grid-template-columns: 1fr;
  }

  .pk-sched-row {
    grid-template-columns: 1fr;
    gap: 6px;
  }

  .pk-sched-day {
    flex-direction: row;
    align-items: center;
  }

  .pk-progress-box {
    min-width: 0;
    width: 100%;
  }

  .pk-budget-total {
    width: 100%;
    text-align: left;
  }

  .pk-admin-edit .pk-input.is-sm,
  .pk-admin-edit .pk-btn,
  .pk-reply-form .pk-input.is-sm,
  .pk-reply-form .pk-btn {
    width: 100%;
  }

  .pk-reply-form {
    flex-direction: column;
  }

  .pk-tl-item {
    grid-template-columns: 26px 1fr;
    gap: 8px;
  }

  .pk-tl-dot {
    width: 24px;
    height: 24px;
    font-size: 0.7rem;
  }
}

/* Skeleton Loader for Proker 2027 */
.pk-fb-head-right {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.pk-del-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid rgba(185, 28, 28, 0.22);
  background: #fef2f2;
  color: #b91c1c;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.pk-del-btn:hover:not(:disabled) {
  background: #fee2e2;
  border-color: rgba(185, 28, 28, 0.42);
}

.pk-del-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.pk-skel-wrap {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.pk-skel-header {
  gap: 18px;
}

.pk-skel-hero-lines {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pk-skel-cell {
  gap: 8px;
  min-height: 76px;
  justify-content: center;
}

.pk-skel-tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}

.pk-bone {
  display: block;
  border-radius: 999px;
  background: linear-gradient(
    90deg,
    rgba(6, 78, 59, 0.08) 25%,
    rgba(6, 78, 59, 0.16) 50%,
    rgba(6, 78, 59, 0.08) 75%
  );
  background-size: 200% 100%;
  animation: pk-shimmer 1.35s ease-in-out infinite;
}

.pk-bone-light {
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.14) 25%,
    rgba(255, 255, 255, 0.28) 50%,
    rgba(255, 255, 255, 0.14) 75%
  );
  background-size: 200% 100%;
}

.pk-bh-xs { height: 10px; }
.pk-bh-sm { height: 13px; }
.pk-bh-lg { height: 26px; border-radius: 10px; }
.pk-bh-xl { height: 28px; border-radius: 10px; }
.pk-bh-btn { height: 34px; border-radius: 10px; }
.pk-bh-tab { height: 42px; border-radius: 12px; width: 100%; }
.pk-bw-40 { width: 40%; }
.pk-bw-45 { width: 45%; }
.pk-bw-65 { width: 65%; }
.pk-bw-70 { width: 70%; }
.pk-bw-72 { width: 72px; }
.pk-bw-85 { width: 85%; }
.pk-bw-120 { width: 120px; }

@keyframes pk-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

@media (prefers-reduced-motion: reduce) {
  .pk-bone {
    animation: none;
  }
}

@media print {
  @page {
    size: A4 portrait;
    margin: 11mm 11mm 12mm;
  }

  .pk-no-print {
    display: none !important;
  }

  .pk-shell {
    background: #ffffff !important;
    padding: 0 !important;
    color: #000000;
  }

  .pk-wrap {
    max-width: none !important;
  }

  .pk-print-letterhead {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding-bottom: 7px;
    margin-bottom: 9px;
    border-bottom: 3px double #064e3b;
  }

  .pk-print-logo {
    width: 46px;
    height: 46px;
    object-fit: contain;
    flex-shrink: 0;
  }

  .pk-print-kop {
    flex: 1;
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  .pk-print-kop strong {
    font-size: 11.5pt;
    letter-spacing: 0.015em;
    color: #064e3b;
  }

  .pk-print-kop span {
    font-size: 8.8pt;
    font-weight: 700;
    color: #1f2937;
  }

  .pk-print-kop small {
    font-size: 7.4pt;
    color: #374151;
  }

  .pk-print-dochead {
    display: block;
    text-align: center;
    margin-bottom: 10px;
  }

  .pk-print-dochead h2 {
    margin: 0 0 4px;
    font-size: 11pt;
    font-weight: 800;
    color: #000000;
  }

  .pk-print-meta {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 14px;
    font-size: 8pt;
    color: #334155;
  }

  .pk-stats-strip {
    display: grid !important;
    grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
    border: 1px solid #94a3b8 !important;
    border-radius: 6px !important;
    box-shadow: none !important;
    margin-bottom: 10px !important;
    break-inside: avoid;
  }

  .pk-stat {
    padding: 7px 9px !important;
    border-right: 1px solid #cbd5e1 !important;
    border-bottom: none !important;
  }

  .pk-stat:last-child {
    border-right: none !important;
  }

  .pk-stat-num {
    font-size: 12pt !important;
  }

  .pk-stat-num.is-text {
    font-size: 9pt !important;
  }

  .pk-stat-title {
    font-size: 8pt !important;
  }

  .pk-stat-sub {
    font-size: 7pt !important;
  }

  .pk-section {
    gap: 12px !important;
    margin-bottom: 12px;
  }

  .pk-section-title {
    font-size: 10.2pt !important;
    margin-bottom: 6px !important;
    padding-bottom: 3px;
    border-bottom: 1px solid #cbd5e1;
    break-after: avoid;
  }

  .pk-pillar-grid,
  .pk-two-col,
  .pk-enrichment-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 8px !important;
  }

  .pk-card,
  .pk-budget-highlight,
  .pk-tl-item,
  .pk-matrix-card,
  .pk-fb-card,
  .pk-sched-row,
  .pk-progress-box {
    box-shadow: none !important;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .pk-card,
  .pk-matrix-card,
  .pk-fb-card,
  .pk-progress-box {
    border: 1px solid #cbd5e1 !important;
    border-radius: 6px !important;
    padding: 9px 11px !important;
    font-size: 8.3pt !important;
  }

  .pk-card h3,
  .pk-budget-head h2 {
    font-size: 9.2pt !important;
  }

  .pk-schedule-list {
    padding: 0 !important;
    overflow: hidden;
  }

  .pk-sched-row {
    border: none !important;
    border-bottom: 1px solid #e2e8f0 !important;
    border-radius: 0 !important;
    margin: 0 !important;
    padding: 6px 10px !important;
    font-size: 8pt !important;
    grid-template-columns: 92px 1fr !important;
  }

  .pk-sched-row:last-child {
    border-bottom: none !important;
  }

  .pk-sched-row.is-thursday {
    margin: 0 !important;
    padding: 6px 10px !important;
    border-radius: 0 !important;
    border-bottom: 1px solid #e2e8f0 !important;
    background: #fffbeb !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .pk-tl-item {
    grid-template-columns: 24px 1fr !important;
    gap: 8px !important;
  }

  .pk-tl-dot {
    width: 20px !important;
    height: 20px !important;
    font-size: 7pt !important;
    margin-top: 8px !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .pk-tl-card {
    margin-bottom: 7px !important;
  }

  .pk-budget-highlight {
    background: #fffdf7 !important;
    border: 1px solid #d4a72c !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .pk-budget-total {
    background: #064e3b !important;
    color: #ffffff !important;
    border: 1px solid #064e3b !important;
    padding: 7px 12px !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .pk-budget-total strong {
    font-size: 10.5pt !important;
  }

  .pk-budget-row {
    padding: 5px 4px !important;
    font-size: 8pt !important;
  }

  .pk-budget-row.is-sub,
  .pk-budget-row.is-grand {
    padding: 6px 8px !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .pk-feedback-grid {
    grid-template-columns: 1fr !important;
  }

  .pk-pill,
  .pk-status-pill,
  .pk-num-badge,
  .pk-tl-period {
    border: 1px solid #cbd5e1;
    font-size: 7.2pt !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .pk-progress-track,
  .pk-progress-fill {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .pk-print-signatures {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
    margin-top: 18px;
    padding-top: 8px;
    break-inside: avoid;
  }

  .pk-print-sig {
    text-align: center;
    font-size: 8.8pt;
    color: #000000;
  }

  .pk-print-sig p {
    margin: 0 0 2px;
  }

  .pk-print-sig-space {
    height: 48px;
  }
}
</style>
