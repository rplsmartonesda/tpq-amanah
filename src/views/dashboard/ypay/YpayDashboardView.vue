<template>
  <div class="pp ypay-page">
    <header class="pp-head ypay-head ypay-no-print">
      <div class="ypay-head-copy">
        <h1>Sinergi YPAY Amanah Sejahtera</h1>
        <p>
          Sinkronisasi binaan YPAY (Yatim &amp; Dhuafa'), kelengkapan biodata, dan rekap SPP kolektif.
        </p>
      </div>
      <div class="ypay-head-actions">
        <button
          type="button"
          class="pp-btn pp-btn-ghost ypay-refresh-btn"
          :disabled="loadingAll"
          :title="loadingAll ? 'Memuat data…' : 'Muat ulang data'"
          :aria-label="loadingAll ? 'Memuat data' : 'Muat ulang data'"
          @click="loadAll"
        >
          <svg
            class="ypay-ico"
            :class="{ 'is-spin': loadingAll }"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.1"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <polyline points="23 4 23 10 17 10" />
            <polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
          <span class="ypay-refresh-label">{{ loadingAll ? "Memuat…" : "Muat Ulang" }}</span>
        </button>
      </div>
    </header>

    <p v-if="loadError" class="pp-note is-danger ypay-no-print" role="alert">{{ loadError }}</p>

    <!-- Initial Skeleton Loading State (prevents 0 / Rp0 flash on first visit & refresh) -->
    <div v-if="initialLoading" class="ypay-skel-wrap ypay-no-print" role="status" aria-busy="true" aria-label="Memuat data Sinergi YPAY">
      <div class="ypay-kpi-grid" aria-hidden="true">
        <div v-for="i in 4" :key="`kpi-sk-${i}`" class="ypay-kpi ypay-skel-card">
          <span class="ypay-bone ypay-b-sm ypay-bw-70"></span>
          <span class="ypay-bone ypay-b-xl ypay-bw-45"></span>
          <span class="ypay-bone ypay-b-xs ypay-bw-85"></span>
        </div>
      </div>

      <div class="ypay-tabs ypay-skel-tabs" aria-hidden="true">
        <span class="ypay-bone ypay-b-tab"></span>
        <span class="ypay-bone ypay-b-tab"></span>
        <span class="ypay-bone ypay-b-tab"></span>
      </div>

      <div class="ypay-panel" aria-hidden="true">
        <div class="ypay-skel-chips">
          <span v-for="i in 5" :key="`ch-sk-${i}`" class="ypay-bone ypay-b-chip"></span>
        </div>
        <PageSkeleton variant="list" :rows="6" label="Memuat daftar santri TPQ" />
      </div>
    </div>

    <template v-else>
    <!-- KPI Cards (clickable 1-tap shortcuts, 2x2 grid on mobile) -->
    <section class="ypay-kpi-grid ypay-no-print" aria-label="Ringkasan sinergi YPAY">
      <button type="button" class="ypay-kpi ypay-kpi-btn" @click="jumpToBinaan">
        <span class="ypay-kpi-label">Binaan YPAY Aktif di TPQ</span>
        <strong class="ypay-kpi-value">{{ summary.totalBinaanAktif }}</strong>
        <span class="ypay-kpi-sub">
          {{ summary.breakdown.yatim_ypay }} Yatim · {{ summary.breakdown.dhuafa_ypay }} Dhuafa' (dari {{ summary.totalActiveSantri }} aktif)
        </span>
      </button>

      <button type="button" class="ypay-kpi ypay-kpi-btn" :class="{ 'is-warn': summary.incompleteBinaanCount > 0 }" @click="jumpToIncomplete">
        <span class="ypay-kpi-label">Biodata Belum Lengkap</span>
        <strong class="ypay-kpi-value">{{ summary.incompleteBinaanCount }}</strong>
        <span class="ypay-kpi-sub">
          {{ summary.incompleteBinaanCount > 0 ? "Ketuk untuk melengkapi →" : "Seluruh binaan aktif lengkap ✓" }}
        </span>
      </button>

      <button type="button" class="ypay-kpi ypay-kpi-btn" @click="activeTab = 'roster'">
        <span class="ypay-kpi-label">Anak YPAY Belum Terhubung</span>
        <strong class="ypay-kpi-value">{{ summary.unlinkedRosterCount }}</strong>
        <span class="ypay-kpi-sub">
          {{ summary.rosterBreakdown.unlinked }} perlu cek · {{ summary.rosterBreakdown.not_enrolled }} belum mengaji · {{ summary.rosterBreakdown.alumni }} alumni
        </span>
      </button>

      <button type="button" class="ypay-kpi ypay-kpi-btn is-gold" @click="activeTab = 'report'">
        <span class="ypay-kpi-label">Estimasi SPP Kolektif ({{ summaryMonthLabel }})</span>
        <strong class="ypay-kpi-value">{{ formatRupiah(summary.estimatedMonthlySppTotal) }}</strong>
        <span class="ypay-kpi-sub">
          {{ summary.sppYayasanCount }} santri aktif × {{ formatRupiah(summary.sppMonthlyRate) }}
        </span>
      </button>
    </section>

    <!-- Navigation Tabs -->
    <nav class="ypay-tabs ypay-no-print" role="tablist" aria-label="Menu Sinergi YPAY">
      <button
        type="button"
        role="tab"
        class="ypay-tab"
        :aria-selected="activeTab === 'santri'"
        :class="{ 'is-active': activeTab === 'santri' }"
        @click="activeTab = 'santri'"
      >
        <span class="ypay-tab-full">Sinkronisasi Santri TPQ</span>
        <span class="ypay-tab-short" aria-hidden="true">Santri TPQ</span>
        <span class="ypay-tab-count">{{ santriBasePool.length }}</span>
      </button>
      <button
        type="button"
        role="tab"
        class="ypay-tab"
        :aria-selected="activeTab === 'report'"
        :class="{ 'is-active': activeTab === 'report' }"
        @click="activeTab = 'report'"
      >
        <span class="ypay-tab-full">Rekap Kehadiran &amp; SPP Bulanan</span>
        <span class="ypay-tab-short" aria-hidden="true">Rekap SPP</span>
      </button>
      <button
        type="button"
        role="tab"
        class="ypay-tab"
        :aria-selected="activeTab === 'roster'"
        :class="{ 'is-active': activeTab === 'roster' }"
        @click="activeTab = 'roster'"
      >
        <span class="ypay-tab-full">Anak YPAY Belum Terhubung</span>
        <span class="ypay-tab-short" aria-hidden="true">Belum Terhubung</span>
        <span class="ypay-tab-count">{{ summary.unlinkedRosterCount }}</span>
      </button>
    </nav>

    <!-- ============================================================ -->
    <!-- TAB 1: Sinkronisasi Santri TPQ & Kelengkapan Data            -->
    <!-- ============================================================ -->
    <section v-if="activeTab === 'santri'" class="ypay-panel" aria-label="Sinkronisasi Santri TPQ">
      <div class="pp-tools ypay-tools">
        <div class="pp-chips ypay-chips" role="group" aria-label="Filter kategori binaan">
          <button
            v-for="chip in santriFilterChips"
            :key="chip.id"
            type="button"
            class="pp-chip"
            :aria-pressed="santriFilter === chip.id"
            @click="santriFilter = chip.id"
          >
            {{ chip.label }}<span>{{ chip.count }}</span>
          </button>
        </div>

        <div class="ypay-tools-right">
          <div class="ypay-toggles">
            <label class="ypay-toggle">
              <input v-model="onlyIncomplete" type="checkbox" />
              <span>Biodata Belum Lengkap</span>
            </label>
            <label class="ypay-toggle">
              <input v-model="onlyActive" type="checkbox" />
              <span>Hanya Aktif</span>
            </label>
          </div>
          <div class="pp-search ypay-search-box">
            <label class="sr-only" for="ypay-santri-search">Cari santri</label>
            <input
              id="ypay-santri-search"
              v-model="santriSearch"
              class="pp-input"
              type="text"
              inputmode="search"
              placeholder="Cari nama, No. Induk, ortu…"
            />
            <button
              v-if="santriSearch"
              type="button"
              class="ypay-search-clear"
              aria-label="Hapus pencarian"
              @click="santriSearch = ''"
            >
              ✕
            </button>
          </div>
        </div>
      </div>

      <PageSkeleton v-if="loadingSantri" variant="list" :rows="6" label="Memuat daftar santri TPQ" />
      <p v-else-if="!filteredSantri.length" class="pp-empty">Tidak ada santri yang sesuai filter saat ini.</p>

      <template v-else>
        <!-- Desktop compact 5-column table (fits cleanly without horizontal clipping) -->
        <div class="ypay-table-wrap ypay-desktop-table">
          <table class="ypay-table">
            <thead>
              <tr>
                <th>Santri &amp; Jilid</th>
                <th>Kategori &amp; SPP</th>
                <th>Biodata</th>
                <th>Orang Tua / WA Wali</th>
                <th class="ypay-col-action">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="s in filteredSantri" :key="s.id">
                <td>
                  <div class="ypay-cell-main">
                    <strong>{{ s.name }}</strong>
                    <span class="ypay-sub">
                      <span class="ypay-jilid-pill">{{ s.classLabel }}</span>
                      <span>{{ s.nomorInduk }}</span>
                      <template v-if="s.status !== 'aktif'"> · <em class="ypay-inactive">{{ s.status }}</em></template>
                    </span>
                  </div>
                </td>
                <td>
                  <div class="ypay-badges">
                    <span class="ypay-badge" :class="`is-${s.binaanStatus}`">{{ binaanLabel(s.binaanStatus) }}</span>
                    <span class="ypay-badge" :class="s.sppPayer === 'yayasan' ? 'is-yayasan' : 'is-mandiri'">
                      SPP: {{ s.sppPayer === "yayasan" ? "Yayasan" : "Mandiri" }}
                    </span>
                  </div>
                </td>
                <td>
                  <span v-if="s.dynamicDataStatus === 'complete'" class="ypay-badge is-ok">Lengkap</span>
                  <div v-else class="ypay-missing">
                    <span class="ypay-badge is-warn">Belum Lengkap</span>
                    <small>Kurang: {{ s.missingFields.map(missingFieldLabel).join(", ") }}</small>
                  </div>
                </td>
                <td>
                  <div class="ypay-cell-main">
                    <span>{{ s.parentName || "—" }}</span>
                    <span class="ypay-sub">
                      {{ s.guardianPhonesMasked?.length ? s.guardianPhonesMasked.join(", ") : "Belum ada WA" }}
                      <span v-if="s.siblingCount > 1" class="ypay-sibling-pill">{{ s.siblingCount }} bersaudara</span>
                    </span>
                    <span v-if="s.birthDate" class="ypay-sub">
                      {{ s.birthPlace ? `${s.birthPlace}, ` : "" }}{{ s.birthDate }}
                    </span>
                  </div>
                </td>
                <td class="ypay-col-action">
                  <button
                    type="button"
                    class="pp-btn ypay-btn-sm"
                    :class="s.dynamicDataStatus === 'incomplete' ? 'pp-btn-primary' : 'pp-btn-ghost'"
                    @click="openEditSantri(s)"
                  >
                    <svg class="ypay-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                    <span>{{ s.dynamicDataStatus === "incomplete" ? "Lengkapi" : "Edit" }}</span>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Mobile card list (zero horizontal scroll, thumb-friendly actions) -->
        <div class="ypay-mobile-cards ypay-no-print">
          <article v-for="s in filteredSantri" :key="`m-${s.id}`" class="ypay-mcard">
            <div class="ypay-mcard-top">
              <div class="ypay-mcard-title">
                <strong>{{ s.name }}</strong>
                <span class="ypay-sub">
                  {{ s.classLabel }} · {{ s.nomorInduk }}
                  <template v-if="s.status !== 'aktif'"> · <em class="ypay-inactive">{{ s.status }}</em></template>
                </span>
              </div>
              <span class="ypay-badge" :class="`is-${s.binaanStatus}`">{{ binaanLabel(s.binaanStatus) }}</span>
            </div>

            <div class="ypay-badges">
              <span class="ypay-badge" :class="s.sppPayer === 'yayasan' ? 'is-yayasan' : 'is-mandiri'">
                SPP: {{ s.sppPayer === "yayasan" ? "Yayasan" : "Mandiri" }}
              </span>
              <span class="ypay-badge" :class="s.dynamicDataStatus === 'complete' ? 'is-ok' : 'is-warn'">
                {{ s.dynamicDataStatus === "complete" ? "Biodata Lengkap" : `Kurang: ${s.missingFields.map(missingFieldLabel).join(", ")}` }}
              </span>
            </div>

            <dl class="ypay-mcard-meta">
              <div>
                <dt>Ortu / Wali</dt>
                <dd>{{ s.parentName || "Belum diisi" }}</dd>
              </div>
              <div>
                <dt>No. WA Wali</dt>
                <dd>
                  {{ s.guardianPhonesMasked?.length ? s.guardianPhonesMasked.join(", ") : "Belum ada WA" }}
                  <span v-if="s.siblingCount > 1" class="ypay-sibling-pill">{{ s.siblingCount }} bersaudara</span>
                </dd>
              </div>
              <div v-if="s.birthDate">
                <dt>TTL</dt>
                <dd>{{ s.birthPlace ? `${s.birthPlace}, ` : "" }}{{ s.birthDate }}</dd>
              </div>
            </dl>

            <div class="ypay-mcard-actions">
              <button
                type="button"
                class="pp-btn ypay-mcard-btn"
                :class="s.dynamicDataStatus === 'incomplete' ? 'pp-btn-primary' : 'pp-btn-ghost'"
                @click="openEditSantri(s)"
              >
                {{ s.dynamicDataStatus === "incomplete" ? "Lengkapi Biodata / Status" : "Edit Status & Biodata" }}
              </button>
            </div>
          </article>
        </div>
      </template>
    </section>

    <!-- ============================================================ -->
    <!-- TAB 2: Rekap Kehadiran & SPP Kolektif Bulanan                -->
    <!-- ============================================================ -->
    <section v-if="activeTab === 'report'" class="ypay-panel" aria-label="Rekap Kehadiran dan SPP Kolektif Bulanan">
      <!-- Formal Official Print Letterhead (shown only on print) -->
      <header class="ypay-print-letterhead">
        <img src="/logo-sm.png" alt="Logo TPQ Amanah" class="ypay-print-logo" />
        <div class="ypay-print-kop">
          <strong>TAMAN PENDIDIKAN AL-QUR'AN (TPQ) AMANAH SAWOTRATAP</strong>
          <span>Sinergi Yayasan Penyantun Anak Yatim Piatu (YPAY) Amanah Sejahtera</span>
          <small>Jl. Kertanegara No. 20, Dusun Tratap, Sawotratap, Kec. Gedangan, Kab. Sidoarjo · NSPQ 411235151939</small>
        </div>
        <img src="/logo-ypay.png" alt="Logo YPAY Amanah Sejahtera" class="ypay-print-logo" />
      </header>

      <div class="ypay-print-title-block">
        <h2>REKAPITULASI KEHADIRAN &amp; TAGIHAN SPP KOLEKTIF ANAK BINAAN YPAY</h2>
        <div class="ypay-print-meta">
          <span><strong>Periode:</strong> {{ reportMonthLabel }}</span>
          <span><strong>Tarif SPP:</strong> {{ formatRupiah(monthlyReport?.sppMonthlyRate || 20000) }}/santri/bln</span>
          <span><strong>Dicetak:</strong> {{ printDateLabel }}</span>
        </div>
      </div>

      <div class="ypay-report-bar ypay-no-print">
        <div class="ypay-month-pick">
          <label for="ypay-report-month" class="pp-label">Periode Bulan</label>
          <input
            id="ypay-report-month"
            v-model="reportMonth"
            type="month"
            class="pp-input"
            @change="loadMonthlyReport"
          />
        </div>
        <div class="ypay-report-actions">
          <button type="button" class="pp-btn pp-btn-ghost" :disabled="downloadingXlsx || loadingReport" @click="downloadExcel">
            <svg class="ypay-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span class="ypay-btn-full">{{ downloadingXlsx ? "Menyiapkan Excel…" : "Unduh Excel (.xlsx)" }}</span>
            <span class="ypay-btn-short" aria-hidden="true">{{ downloadingXlsx ? "Menyiapkan…" : "Excel (.xlsx)" }}</span>
          </button>
          <button type="button" class="pp-btn pp-btn-primary" :disabled="loadingReport" @click="printReport">
            <svg class="ypay-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            <span class="ypay-btn-full">Cetak / Print-Friendly</span>
            <span class="ypay-btn-short" aria-hidden="true">Cetak A4</span>
          </button>
        </div>
      </div>

      <div v-if="loadingReport" class="ypay-report-summary ypay-no-print" aria-hidden="true">
        <div v-for="i in 4" :key="`rep-sk-${i}`" class="ypay-skel-summary">
          <span class="ypay-bone ypay-b-xs ypay-bw-60"></span>
          <span class="ypay-bone ypay-b-md ypay-bw-50"></span>
        </div>
      </div>

      <div v-else-if="monthlyReport" class="ypay-report-summary">
        <div><span>Total Binaan Aktif</span><strong>{{ monthlyReport.totals.totalBinaanAktif }} santri</strong></div>
        <div><span>Ditanggung Yayasan</span><strong>{{ monthlyReport.totals.totalSppYayasan }} santri</strong></div>
        <div><span>Tarif SPP Bulanan</span><strong>{{ formatRupiah(monthlyReport.sppMonthlyRate) }}</strong></div>
        <div class="is-highlight">
          <span>Grand Total Tagihan YPAY</span>
          <strong>{{ formatRupiah(monthlyReport.totals.grandTotalSpp) }}</strong>
        </div>
      </div>

      <PageSkeleton v-if="loadingReport" variant="list" :rows="6" label="Memuat rekap bulanan YPAY" />

      <template v-else-if="monthlyReport">
        <!-- Desktop + Print full official table -->
        <div class="ypay-table-wrap ypay-desktop-table ypay-print-show">
          <table class="ypay-table ypay-report-table">
            <thead>
              <tr>
                <th class="is-center">No</th>
                <th class="ypay-print-hide-col">No. Induk</th>
                <th>Nama Santri</th>
                <th class="is-center">Jilid</th>
                <th class="is-center">Kategori</th>
                <th class="is-center ypay-print-hide-col">Biodata</th>
                <th class="is-num">H</th>
                <th class="is-num">I</th>
                <th class="is-num">S</th>
                <th class="is-num">A</th>
                <th class="is-num">Total</th>
                <th class="is-num">SPP Bulanan</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!monthlyReport.rows.length">
                <td colspan="12" class="ypay-empty-cell">
                  Belum ada santri aktif berstatus binaan YPAY untuk periode {{ reportMonthLabel }}.
                </td>
              </tr>
              <tr v-for="(r, idx) in monthlyReport.rows" :key="r.id">
                <td class="is-center">{{ idx + 1 }}</td>
                <td class="ypay-print-hide-col"><span class="ypay-mono">{{ r.nomorInduk }}</span></td>
                <td>
                  <strong>{{ r.name }}</strong>
                  <span class="ypay-print-sub-ni">{{ r.nomorInduk }}</span>
                </td>
                <td class="is-center">{{ r.classLabel }}</td>
                <td class="is-center">
                  <span class="ypay-badge" :class="`is-${r.binaanStatus}`">{{ binaanLabel(r.binaanStatus) }}</span>
                </td>
                <td class="is-center ypay-print-hide-col">
                  <span class="ypay-badge" :class="r.dynamicDataStatus === 'complete' ? 'is-ok' : 'is-warn'">
                    {{ r.dynamicDataStatus === "complete" ? "Lengkap" : "Belum Lengkap" }}
                  </span>
                </td>
                <td class="is-num">{{ r.attendance.hadir }}</td>
                <td class="is-num">{{ r.attendance.izin }}</td>
                <td class="is-num">{{ r.attendance.sakit }}</td>
                <td class="is-num">{{ r.attendance.alfa }}</td>
                <td class="is-num">{{ r.attendance.total }}</td>
                <td class="is-num"><strong>{{ formatRupiah(r.sppAmount) }}</strong></td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="ypay-grand-row ypay-no-print">
                <td colspan="6"><strong>GRAND TOTAL TAGIHAN KOLEKTIF YPAY ({{ reportMonthLabel.toUpperCase() }})</strong></td>
                <td class="is-num"><strong>{{ monthlyReport.totals.attendance.hadir }}</strong></td>
                <td class="is-num"><strong>{{ monthlyReport.totals.attendance.izin }}</strong></td>
                <td class="is-num"><strong>{{ monthlyReport.totals.attendance.sakit }}</strong></td>
                <td class="is-num"><strong>{{ monthlyReport.totals.attendance.alfa }}</strong></td>
                <td class="is-num"><strong>{{ monthlyReport.totals.attendance.total }}</strong></td>
                <td class="is-num"><strong>{{ formatRupiah(monthlyReport.totals.grandTotalSpp) }}</strong></td>
              </tr>
              <tr class="ypay-grand-row ypay-print-only-row">
                <td colspan="4"><strong>GRAND TOTAL TAGIHAN KOLEKTIF YPAY ({{ reportMonthLabel.toUpperCase() }})</strong></td>
                <td class="is-num"><strong>{{ monthlyReport.totals.attendance.hadir }}</strong></td>
                <td class="is-num"><strong>{{ monthlyReport.totals.attendance.izin }}</strong></td>
                <td class="is-num"><strong>{{ monthlyReport.totals.attendance.sakit }}</strong></td>
                <td class="is-num"><strong>{{ monthlyReport.totals.attendance.alfa }}</strong></td>
                <td class="is-num"><strong>{{ monthlyReport.totals.attendance.total }}</strong></td>
                <td class="is-num"><strong>{{ formatRupiah(monthlyReport.totals.grandTotalSpp) }}</strong></td>
              </tr>
            </tfoot>
          </table>
        </div>

        <!-- Mobile report card list -->
        <div class="ypay-mobile-cards ypay-no-print">
          <p v-if="!monthlyReport.rows.length" class="pp-empty">
            Belum ada santri aktif berstatus binaan YPAY untuk periode {{ reportMonthLabel }}.
          </p>
          <article v-for="(r, idx) in monthlyReport.rows" :key="`mr-${r.id}`" class="ypay-mcard">
            <div class="ypay-mcard-top">
              <div class="ypay-mcard-title">
                <strong>{{ idx + 1 }}. {{ r.name }}</strong>
                <span class="ypay-sub">{{ r.classLabel }} · {{ r.nomorInduk }}</span>
              </div>
              <strong class="ypay-mcard-spp">{{ formatRupiah(r.sppAmount) }}</strong>
            </div>
            <div class="ypay-badges">
              <span class="ypay-badge" :class="`is-${r.binaanStatus}`">{{ binaanLabel(r.binaanStatus) }}</span>
              <span class="ypay-badge" :class="r.dynamicDataStatus === 'complete' ? 'is-ok' : 'is-warn'">
                {{ r.dynamicDataStatus === "complete" ? "Biodata Lengkap" : "Biodata Kurang" }}
              </span>
            </div>
            <div class="ypay-att-strip" aria-label="Rekap kehadiran">
              <div><span>Hadir</span><strong>{{ r.attendance.hadir }}</strong></div>
              <div><span>Izin</span><strong>{{ r.attendance.izin }}</strong></div>
              <div><span>Sakit</span><strong>{{ r.attendance.sakit }}</strong></div>
              <div><span>Alfa</span><strong>{{ r.attendance.alfa }}</strong></div>
              <div class="is-total"><span>Total</span><strong>{{ r.attendance.total }}</strong></div>
            </div>
          </article>

          <div v-if="monthlyReport.rows.length" class="ypay-mcard-grand">
            <div>
              <span>Grand Total Tagihan YPAY</span>
              <small>{{ reportMonthLabel }} · {{ monthlyReport.totals.totalSppYayasan }} santri</small>
            </div>
            <strong>{{ formatRupiah(monthlyReport.totals.grandTotalSpp) }}</strong>
          </div>
        </div>
      </template>

      <!-- Official Signature Footer (shown only on print) -->
      <footer class="ypay-print-signatures">
        <div class="ypay-sig-box">
          <p>Mengetahui,</p>
          <strong>Pengurus / Bendahara YPAY Amanah Sejahtera</strong>
          <div class="ypay-sig-space"></div>
          <span>( ............................................ )</span>
        </div>
        <div class="ypay-sig-box">
          <p>Sawotratap, {{ printDateLabel }}</p>
          <strong>Kepala TPQ Amanah Sawotratap</strong>
          <div class="ypay-sig-space">
            <svg
              v-if="monthlyReport?.kepala?.signature?.d"
              class="ypay-sig-svg"
              :viewBox="`0 0 ${monthlyReport.kepala.signature.w || 300} ${monthlyReport.kepala.signature.h || 150}`"
              preserveAspectRatio="xMidYMid meet"
              aria-label="Tanda tangan Kepala TPQ Amanah"
            >
              <path
                :d="monthlyReport.kepala.signature.d"
                fill="none"
                stroke="#1f3b8f"
                stroke-width="3.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>
          <strong>( {{ monthlyReport?.kepala?.name || "Ustadz Riski" }} )</strong>
        </div>
      </footer>
    </section>

    <!-- ============================================================ -->
    <!-- TAB 3: Daftar Anak YPAY Belum Terhubung ke TPQ (ypay_roster) -->
    <!-- ============================================================ -->
    <section v-if="activeTab === 'roster'" class="ypay-panel" aria-label="Daftar Anak YPAY Belum Terhubung ke TPQ">
      <div class="pp-tools ypay-tools">
        <div class="pp-chips ypay-chips" role="group" aria-label="Filter status roster YPAY">
          <button
            v-for="chip in rosterFilterChips"
            :key="chip.id"
            type="button"
            class="pp-chip"
            :aria-pressed="rosterFilter === chip.id"
            @click="rosterFilter = chip.id"
          >
            {{ chip.label }}<span>{{ chip.count }}</span>
          </button>
        </div>

        <div class="ypay-tools-right ypay-roster-bar">
          <div class="pp-search ypay-search-box">
            <label class="sr-only" for="ypay-roster-search">Cari anak binaan YPAY</label>
            <input
              id="ypay-roster-search"
              v-model="rosterSearch"
              class="pp-input"
              type="text"
              inputmode="search"
              placeholder="Cari nama atau orang tua…"
            />
            <button
              v-if="rosterSearch"
              type="button"
              class="ypay-search-clear"
              aria-label="Hapus pencarian"
              @click="rosterSearch = ''"
            >
              ✕
            </button>
          </div>
          <button type="button" class="pp-btn pp-btn-primary ypay-add-btn" @click="openCreateRoster">
            + Tambah Data Binaan YPAY
          </button>
        </div>
      </div>

      <PageSkeleton v-if="loadingRoster" variant="list" :rows="5" label="Memuat daftar binaan YPAY belum terhubung" />
      <div v-else-if="!filteredRoster.length" class="ypay-empty-state">
        <p>Belum ada data pada daftar binaan YPAY yang sesuai filter.</p>
        <small>Klik <strong>+ Tambah Data Binaan YPAY</strong> untuk mencatat anak binaan baru dari yayasan.</small>
      </div>

      <template v-else>
        <!-- Desktop compact 5-column table -->
        <div class="ypay-table-wrap ypay-desktop-table">
          <table class="ypay-table">
            <thead>
              <tr>
                <th>Nama &amp; Kategori</th>
                <th>Status Hubungan TPQ</th>
                <th>Biodata &amp; Orang Tua</th>
                <th>Catatan</th>
                <th class="ypay-col-action">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in filteredRoster" :key="item.id">
                <td>
                  <div class="ypay-cell-main">
                    <strong>{{ item.name }}</strong>
                    <div class="ypay-badges">
                      <span class="ypay-badge" :class="`is-${item.binaanStatus}`">{{ binaanLabel(item.binaanStatus) }}</span>
                      <span v-if="item.sourceNo" class="ypay-sub">No. #{{ item.sourceNo }}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <span class="ypay-badge" :class="`is-roster-${item.status}`">{{ rosterStatusLabel(item.status) }}</span>
                  <div v-if="item.status === 'linked' && item.linkedSantriName" class="ypay-sub">
                    → {{ item.linkedSantriName }}<template v-if="item.linkedClassLabel"> ({{ item.linkedClassLabel }})</template>
                  </div>
                </td>
                <td>
                  <div class="ypay-cell-main">
                    <span>{{ item.parentName || "Orang tua belum tercatat" }}</span>
                    <span class="ypay-sub">
                      {{
                        item.guardianPhonesMasked?.length
                          ? item.guardianPhonesMasked.join(", ")
                          : item.phoneMasked && item.phoneMasked !== "-"
                            ? item.phoneMasked
                            : "No. WA kosong"
                      }}
                      <template v-if="item.birthDate"> · {{ item.birthPlace ? `${item.birthPlace}, ` : "" }}{{ item.birthDate }}</template>
                    </span>
                  </div>
                </td>
                <td><span class="ypay-notes">{{ item.notes || "—" }}</span></td>
                <td class="ypay-col-action">
                  <div class="ypay-action-row">
                    <button
                      v-if="item.status !== 'linked'"
                      type="button"
                      class="pp-btn pp-btn-primary ypay-btn-sm"
                      @click="openLinkModal(item)"
                    >
                      Hubungkan
                    </button>
                    <button type="button" class="pp-btn pp-btn-ghost ypay-btn-sm" @click="openEditRoster(item)">
                      {{ item.status === "linked" ? "Edit di TPQ" : "Edit" }}
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Mobile card list for roster -->
        <div class="ypay-mobile-cards ypay-no-print">
          <article v-for="item in filteredRoster" :key="`mrst-${item.id}`" class="ypay-mcard">
            <div class="ypay-mcard-top">
              <div class="ypay-mcard-title">
                <strong>{{ item.name }}</strong>
                <span v-if="item.sourceNo" class="ypay-sub">No. Urut YPAY #{{ item.sourceNo }}</span>
              </div>
              <span class="ypay-badge" :class="`is-${item.binaanStatus}`">{{ binaanLabel(item.binaanStatus) }}</span>
            </div>

            <div class="ypay-badges">
              <span class="ypay-badge" :class="`is-roster-${item.status}`">{{ rosterStatusLabel(item.status) }}</span>
              <span v-if="item.status === 'linked' && item.linkedSantriName" class="ypay-sub">
                → {{ item.linkedSantriName }}<template v-if="item.linkedClassLabel"> ({{ item.linkedClassLabel }})</template>
              </span>
            </div>

            <dl class="ypay-mcard-meta">
              <div>
                <dt>Ortu / Wali</dt>
                <dd>{{ item.parentName || "Belum tercatat" }}</dd>
              </div>
              <div>
                <dt>No. WA Wali</dt>
                <dd>
                  {{
                    item.guardianPhonesMasked?.length
                      ? item.guardianPhonesMasked.join(", ")
                      : item.phoneMasked && item.phoneMasked !== "-"
                        ? item.phoneMasked
                        : "Kosong"
                  }}
                </dd>
              </div>
              <div v-if="item.birthDate">
                <dt>TTL</dt>
                <dd>{{ item.birthPlace ? `${item.birthPlace}, ` : "" }}{{ item.birthDate }}</dd>
              </div>
              <div v-if="item.notes">
                <dt>Catatan</dt>
                <dd>{{ item.notes }}</dd>
              </div>
            </dl>

            <div class="ypay-mcard-actions" :class="{ 'is-pair': item.status !== 'linked' }">
              <button
                v-if="item.status !== 'linked'"
                type="button"
                class="pp-btn pp-btn-primary ypay-mcard-btn"
                @click="openLinkModal(item)"
              >
                Hubungkan ke TPQ
              </button>
              <button type="button" class="pp-btn pp-btn-ghost ypay-mcard-btn" @click="openEditRoster(item)">
                {{ item.status === "linked" ? "Edit Data Santri di TPQ" : "Edit Data" }}
              </button>
            </div>
          </article>
        </div>
      </template>
    </section>
    </template>

    <!-- ============================================================ -->
    <!-- MODAL 1: Edit / Lengkapi Data Santri TPQ (Sticky Head/Foot)  -->
    <!-- ============================================================ -->
    <Teleport to="body">
      <div v-if="santriModal" class="pp-overlay" @click.self="closeSantriModal" @keydown.esc="closeSantriModal">
        <form class="pp-sheet ypay-sheet" role="dialog" aria-modal="true" aria-labelledby="ypay-santri-title" @submit.prevent="submitSantriModal">
          <div class="ypay-sheet-head">
            <span class="pp-grab" aria-hidden="true"></span>
            <div class="pp-sheet-head">
              <div>
                <h3 id="ypay-santri-title">Edit / Lengkapi Data Binaan</h3>
                <p>{{ santriModal.name }} · {{ santriModal.classLabel }} · {{ santriModal.nomorInduk }}</p>
              </div>
              <button type="button" class="pp-close" aria-label="Tutup" @click="closeSantriModal">✕</button>
            </div>
          </div>

          <div class="ypay-sheet-body">
            <div class="ypay-form-grid">
              <div class="pp-field">
                <label for="ys-binaan" class="pp-label">Kategori Binaan</label>
                <select id="ys-binaan" v-model="santriForm.binaanStatus" class="pp-input" @change="onSantriBinaanChange">
                  <option value="reguler">Reguler (Non-Yayasan)</option>
                  <option value="yatim_ypay">Yatim YPAY</option>
                  <option value="dhuafa_ypay">Dhuafa' YPAY</option>
                </select>
              </div>

              <div class="pp-field">
                <label for="ys-payer" class="pp-label">Sumber Pembayar SPP</label>
                <select id="ys-payer" v-model="santriForm.sppPayer" class="pp-input">
                  <option value="mandiri">Mandiri</option>
                  <option value="yayasan">Yayasan (YPAY)</option>
                </select>
              </div>

              <div class="pp-field">
                <label for="ys-birthplace" class="pp-label ypay-label-row">
                  <span>Tempat Lahir</span>
                  <em class="ypay-field-pill" :class="santriModal.birthPlace ? 'is-ok' : 'is-warn'">
                    {{ santriModal.birthPlace ? "✓ Terisi" : "Belum diisi" }}
                  </em>
                </label>
                <input id="ys-birthplace" v-model="santriForm.birthPlace" type="text" class="pp-input" placeholder="Contoh: Sidoarjo" />
              </div>

              <div class="pp-field">
                <label for="ys-birthdate" class="pp-label ypay-label-row">
                  <span>Tanggal Lahir</span>
                  <em class="ypay-field-pill" :class="santriModal.birthDate ? 'is-ok' : 'is-warn'">
                    {{ santriModal.birthDate ? "✓ Terisi" : "Belum diisi" }}
                  </em>
                </label>
                <input id="ys-birthdate" v-model="santriForm.birthDate" type="date" class="pp-input" />
              </div>

              <div class="pp-field">
                <label for="ys-parent" class="pp-label ypay-label-row">
                  <span>Nama Orang Tua / Wali</span>
                  <em class="ypay-field-pill" :class="santriModal.parentName ? 'is-ok' : 'is-warn'">
                    {{ santriModal.parentName ? "✓ Terisi" : "Belum diisi" }}
                  </em>
                </label>
                <input id="ys-parent" v-model="santriForm.parentName" type="text" class="pp-input" placeholder="Nama Ibu / Ayah / Wali" />
              </div>

              <div class="pp-field ypay-span-2">
                <label for="ys-phone" class="pp-label ypay-label-row">
                  <span>{{ santriModal.guardianPhonesMasked?.length ? "Tambah No. WA Wali Tambahan (Opsional)" : "No. WA Wali" }}</span>
                  <em class="ypay-field-pill" :class="santriModal.guardianPhonesMasked?.length ? 'is-ok' : 'is-warn'">
                    {{ santriModal.guardianPhonesMasked?.length ? `✓ ${santriModal.guardianPhonesMasked.length} Tertaut di TPQ` : "Belum diisi" }}
                  </em>
                </label>

                <div v-if="santriModal.guardianPhonesMasked?.length" class="ypay-linked-phones">
                  <span v-for="ph in santriModal.guardianPhonesMasked" :key="ph" class="ypay-phone-chip">
                    ✓ {{ ph }}
                  </span>
                </div>

                <input
                  id="ys-phone"
                  v-model="santriForm.phone"
                  type="tel"
                  class="pp-input"
                  :disabled="(santriModal.guardianCount || 0) >= 2"
                  :placeholder="(santriModal.guardianCount || 0) >= 2 ? 'Batas maksimal 2 nomor wali sudah terisi' : '08xxxxxxxxxx (opsional)'"
                />
                <p class="pp-help">
                  <template v-if="(santriModal.guardianCount || 0) >= 2">
                    Santri ini sudah memiliki 2 nomor WA wali tertaut (batas maksimal Portal Wali TPQ).
                  </template>
                  <template v-else-if="santriModal.guardianPhonesMasked?.length">
                    Nomor TPQ di atas otomatis dipakai &amp; tidak terhapus. Isi kolom ini hanya jika ingin menambah nomor wali ke-2.
                  </template>
                  <template v-else>
                    Belum ada WA wali tertaut. Nomor sama otomatis terhubung ke kakak-beradik.
                  </template>
                </p>
              </div>

              <div class="pp-field ypay-span-2">
                <label for="ys-notes" class="pp-label">Catatan Sinkronisasi YPAY</label>
                <textarea id="ys-notes" v-model="santriForm.ypayNotes" class="pp-input" rows="2" maxlength="500" placeholder="Catatan verifikasi atau tindak lanjut…"></textarea>
              </div>
            </div>

            <p class="pp-help">
              Pengisian biodata bersifat non-destruktif: field yang sudah terisi lengkap di TPQ tidak akan tertimpa.
            </p>
            <p v-if="modalError" class="pp-error" role="alert">{{ modalError }}</p>
          </div>

          <div class="pp-sheet-actions ypay-sheet-foot">
            <button type="button" class="pp-btn pp-btn-ghost" :disabled="saving" @click="closeSantriModal">Batal</button>
            <button type="submit" class="pp-btn pp-btn-primary" :disabled="saving">
              {{ saving ? "Menyimpan…" : "Simpan Perubahan" }}
            </button>
          </div>
        </form>
      </div>
    </Teleport>

    <!-- ============================================================ -->
    <!-- MODAL 2: Tambah / Edit Entri Roster YPAY (Sticky Head/Foot)  -->
    <!-- ============================================================ -->
    <Teleport to="body">
      <div v-if="rosterModal" class="pp-overlay" @click.self="closeRosterModal" @keydown.esc="closeRosterModal">
        <form class="pp-sheet ypay-sheet" role="dialog" aria-modal="true" aria-labelledby="ypay-roster-title" @submit.prevent="submitRosterModal">
          <div class="ypay-sheet-head">
            <span class="pp-grab" aria-hidden="true"></span>
            <div class="pp-sheet-head">
              <div>
                <h3 id="ypay-roster-title">{{ rosterModal.mode === "create" ? "Tambah Data Binaan YPAY" : "Edit Data Binaan YPAY" }}</h3>
                <p>Anak binaan YPAY yang belum masuk atau belum terhubung ke data santri TPQ.</p>
              </div>
              <button type="button" class="pp-close" aria-label="Tutup" @click="closeRosterModal">✕</button>
            </div>
          </div>

          <div class="ypay-sheet-body">
            <div class="ypay-form-grid">
              <div class="pp-field ypay-span-2">
                <label for="yr-name" class="pp-label">Nama Lengkap Anak</label>
                <input id="yr-name" v-model="rosterForm.name" type="text" class="pp-input" required placeholder="Nama anak binaan" />
              </div>

              <div class="pp-field">
                <label for="yr-cat" class="pp-label">Kategori Binaan</label>
                <select id="yr-cat" v-model="rosterForm.binaanStatus" class="pp-input">
                  <option value="yatim_ypay">Yatim YPAY</option>
                  <option value="dhuafa_ypay">Dhuafa' YPAY</option>
                </select>
              </div>

              <div class="pp-field">
                <label for="yr-status" class="pp-label">Status di TPQ</label>
                <select id="yr-status" v-model="rosterForm.status" class="pp-input" :disabled="rosterModal.item?.status === 'linked'">
                  <option value="unlinked">Belum Terhubung</option>
                  <option value="not_enrolled">Belum Mengaji</option>
                  <option value="alumni">Alumni / Lulus</option>
                </select>
              </div>

              <div class="pp-field">
                <label for="yr-birthplace" class="pp-label">Tempat Lahir</label>
                <input id="yr-birthplace" v-model="rosterForm.birthPlace" type="text" class="pp-input" placeholder="Sidoarjo" />
              </div>

              <div class="pp-field">
                <label for="yr-birthdate" class="pp-label">Tanggal Lahir</label>
                <input id="yr-birthdate" v-model="rosterForm.birthDate" type="date" class="pp-input" />
              </div>

              <div class="pp-field">
                <label for="yr-parent" class="pp-label">Nama Orang Tua / Wali</label>
                <input id="yr-parent" v-model="rosterForm.parentName" type="text" class="pp-input" placeholder="Nama Ibu / Ayah / Wali" />
              </div>

              <div class="pp-field">
                <label for="yr-phone" class="pp-label">No. WA Wali</label>
                <input id="yr-phone" v-model="rosterForm.phone" type="tel" class="pp-input" placeholder="08xxxxxxxxxx" />
              </div>

              <div class="pp-field ypay-span-2">
                <label for="yr-notes" class="pp-label">Catatan</label>
                <textarea id="yr-notes" v-model="rosterForm.notes" class="pp-input" rows="2" maxlength="500" placeholder="Keterangan tambahan (opsional)…"></textarea>
              </div>
            </div>

            <p v-if="modalError" class="pp-error" role="alert">{{ modalError }}</p>
          </div>

          <div class="pp-sheet-actions ypay-sheet-foot">
            <button type="button" class="pp-btn pp-btn-ghost" :disabled="saving" @click="closeRosterModal">Batal</button>
            <button type="submit" class="pp-btn pp-btn-primary" :disabled="saving">
              {{ saving ? "Menyimpan…" : "Simpan" }}
            </button>
          </div>
        </form>
      </div>
    </Teleport>

    <!-- ============================================================ -->
    <!-- MODAL 3: Hubungkan Roster YPAY ke Santri TPQ Eksisting       -->
    <!-- ============================================================ -->
    <Teleport to="body">
      <div v-if="linkModal" class="pp-overlay" @click.self="closeLinkModal" @keydown.esc="closeLinkModal">
        <form class="pp-sheet ypay-sheet" role="dialog" aria-modal="true" aria-labelledby="ypay-link-title" @submit.prevent="submitLinkModal">
          <div class="ypay-sheet-head">
            <span class="pp-grab" aria-hidden="true"></span>
            <div class="pp-sheet-head">
              <div>
                <h3 id="ypay-link-title">Hubungkan ke Santri TPQ</h3>
                <p>Menautkan <strong>{{ linkModal.name }}</strong> ({{ binaanLabel(linkModal.binaanStatus) }}) ke santri TPQ aktif.</p>
              </div>
              <button type="button" class="pp-close" aria-label="Tutup" @click="closeLinkModal">✕</button>
            </div>
          </div>

          <div class="ypay-sheet-body">
            <div class="pp-field">
              <label for="yl-search" class="pp-label">Cari Santri TPQ</label>
              <input
                id="yl-search"
                v-model="linkSearch"
                type="search"
                class="pp-input"
                placeholder="Ketik nama atau No. Induk santri TPQ…"
              />
            </div>

            <div class="ypay-pick-list" role="radiogroup" aria-label="Pilih santri TPQ tujuan">
              <label
                v-for="s in linkCandidates"
                :key="s.id"
                class="ypay-pick-row"
                :class="{ 'is-selected': selectedLinkSantriId === s.id }"
              >
                <input v-model="selectedLinkSantriId" type="radio" :value="s.id" />
                <div>
                  <strong>{{ s.name }}</strong>
                  <span class="ypay-sub">{{ s.nomorInduk }} · {{ s.classLabel }} · {{ binaanLabel(s.binaanStatus) }}</span>
                </div>
              </label>
              <p v-if="!linkCandidates.length" class="pp-empty">Tidak ada santri TPQ yang cocok.</p>
            </div>

            <p class="pp-help">
              Santri terpilih akan ditandai sebagai {{ binaanLabel(linkModal.binaanStatus) }} (SPP Yayasan). Biodata yang sudah terisi di TPQ tidak akan tertimpa.
            </p>
            <p v-if="modalError" class="pp-error" role="alert">{{ modalError }}</p>
          </div>

          <div class="pp-sheet-actions ypay-sheet-foot">
            <button type="button" class="pp-btn pp-btn-ghost" :disabled="saving" @click="closeLinkModal">Batal</button>
            <button type="submit" class="pp-btn pp-btn-primary" :disabled="saving || !selectedLinkSantriId">
              {{ saving ? "Menghubungkan…" : "Hubungkan Sekarang" }}
            </button>
          </div>
        </form>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import api from "@/services/api";
import PageSkeleton from "@/components/PageSkeleton.vue";
import { useToast } from "@/composables/useToast";
import { downloadWorkbook, loadExcelLib } from "@/utils/excel";
import { buildYpayMonthlyWorkbook, ypayReportFilename } from "@/utils/excelExports";
import {
  binaanLabel,
  currentMonthYyyyMm,
  formatRupiah,
  missingFieldLabel,
  rosterStatusLabel,
  YPAY_SPP_MONTHLY_RATE,
} from "@/utils/ypayAccess";

const { success, error: showError } = useToast();

const activeTab = ref("santri");
const initialLoading = ref(true);
const loadingAll = ref(false);
const loadingSantri = ref(true);
const loadingReport = ref(true);
const loadingRoster = ref(true);
const downloadingXlsx = ref(false);
const loadError = ref("");

const MONTHS_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const summary = ref({
  totalSantriMaster: 0,
  totalActiveSantri: 0,
  breakdown: { yatim_ypay: 0, dhuafa_ypay: 0, reguler: 0 },
  totalBinaanAktif: 0,
  sppYayasanCount: 0,
  incompleteBinaanCount: 0,
  completeBinaanCount: 0,
  unlinkedRosterCount: 0,
  rosterBreakdown: { unlinked: 0, not_enrolled: 0, alumni: 0, linked: 0, total: 0 },
  sppMonthlyRate: YPAY_SPP_MONTHLY_RATE,
  estimatedMonthlySppTotal: 0,
  month: currentMonthYyyyMm(),
});

const santriList = ref([]);
const rosterList = ref([]);
const monthlyReport = ref(null);

// Tab 1 filters
const santriFilter = ref("all");
const onlyIncomplete = ref(false);
const onlyActive = ref(true);
const santriSearch = ref("");

// Tab 2 month
const reportMonth = ref(currentMonthYyyyMm());
const formatMonthId = (ym) => {
  const m = String(ym || "").match(/^(\d{4})-(\d{2})$/);
  if (!m) return ym || "-";
  return `${MONTHS_ID[Number(m[2]) - 1] || m[2]} ${m[1]}`;
};
const reportMonthLabel = computed(() => formatMonthId(reportMonth.value));
const summaryMonthLabel = computed(() => formatMonthId(summary.value.month || reportMonth.value));
const printDateLabel = computed(() =>
  new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "long" }).format(new Date()),
);

// Tab 3 filters
const rosterFilter = ref("all");
const rosterSearch = ref("");

// Modals state
const saving = ref(false);
const modalError = ref("");

const santriModal = ref(null);
const santriForm = ref({
  binaanStatus: "reguler",
  sppPayer: "mandiri",
  birthPlace: "",
  birthDate: "",
  parentName: "",
  phone: "",
  ypayNotes: "",
});

const rosterModal = ref(null); // { mode: 'create' | 'edit', item? }
const rosterForm = ref({
  name: "",
  binaanStatus: "yatim_ypay",
  status: "unlinked",
  birthPlace: "",
  birthDate: "",
  parentName: "",
  phone: "",
  notes: "",
});

const linkModal = ref(null);
const linkSearch = ref("");
const selectedLinkSantriId = ref("");

const santriBasePool = computed(() =>
  onlyActive.value ? santriList.value.filter((s) => s.status === "aktif") : santriList.value,
);

const santriFilterChips = computed(() => {
  const pool = santriBasePool.value;
  return [
    { id: "all", label: "Semua Santri TPQ", count: pool.length },
    { id: "binaan", label: "Binaan YPAY", count: pool.filter((s) => s.binaanStatus !== "reguler").length },
    { id: "yatim_ypay", label: "Yatim YPAY", count: pool.filter((s) => s.binaanStatus === "yatim_ypay").length },
    { id: "dhuafa_ypay", label: "Dhuafa' YPAY", count: pool.filter((s) => s.binaanStatus === "dhuafa_ypay").length },
    { id: "reguler", label: "Reguler", count: pool.filter((s) => s.binaanStatus === "reguler").length },
  ];
});

const filteredSantri = computed(() => {
  const q = santriSearch.value.trim().toLowerCase();
  return santriBasePool.value.filter((s) => {
    if (santriFilter.value === "binaan" && s.binaanStatus === "reguler") return false;
    if (!["all", "binaan"].includes(santriFilter.value) && s.binaanStatus !== santriFilter.value) return false;
    if (onlyIncomplete.value && s.dynamicDataStatus !== "incomplete") return false;
    if (q) {
      const hay = `${s.name} ${s.nomorInduk} ${s.parentName || ""} ${s.classLabel}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
});

const rosterFilterChips = computed(() => {
  const list = rosterList.value;
  return [
    { id: "all", label: "Semua", count: list.length },
    { id: "unlinked", label: "Belum Terhubung", count: list.filter((r) => r.status === "unlinked").length },
    { id: "not_enrolled", label: "Belum Mengaji", count: list.filter((r) => r.status === "not_enrolled").length },
    { id: "alumni", label: "Alumni", count: list.filter((r) => r.status === "alumni").length },
    { id: "linked", label: "Sudah Terhubung", count: list.filter((r) => r.status === "linked").length },
  ];
});

const filteredRoster = computed(() => {
  const q = rosterSearch.value.trim().toLowerCase();
  return rosterList.value.filter((r) => {
    if (rosterFilter.value !== "all" && r.status !== rosterFilter.value) return false;
    if (q) {
      const hay = `${r.name} ${r.parentName || ""} ${r.notes || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
});

const linkCandidates = computed(() => {
  const q = linkSearch.value.trim().toLowerCase();
  const active = santriList.value.filter((s) => s.status === "aktif");
  const filtered = q
    ? active.filter((s) => `${s.name} ${s.nomorInduk} ${s.classLabel}`.toLowerCase().includes(q))
    : active;
  return filtered.slice(0, 25);
});

function jumpToBinaan() {
  activeTab.value = "santri";
  santriFilter.value = "binaan";
  onlyIncomplete.value = false;
  onlyActive.value = true;
}

function jumpToIncomplete() {
  activeTab.value = "santri";
  santriFilter.value = "binaan";
  onlyIncomplete.value = true;
  onlyActive.value = true;
}

async function loadSummary() {
  const { data } = await api.get("/ypay/summary", { cache: false });
  if (data) summary.value = data;
}

async function loadSantri() {
  loadingSantri.value = true;
  try {
    const { data } = await api.get("/ypay/santri", { cache: false });
    santriList.value = Array.isArray(data) ? data : [];
  } finally {
    loadingSantri.value = false;
  }
}

async function loadRoster() {
  loadingRoster.value = true;
  try {
    const { data } = await api.get("/ypay/roster", { cache: false });
    rosterList.value = Array.isArray(data) ? data : [];
  } finally {
    loadingRoster.value = false;
  }
}

async function loadMonthlyReport() {
  loadingReport.value = true;
  try {
    const { data } = await api.get("/ypay/monthly-report", {
      params: { month: reportMonth.value },
      cache: false,
    });
    monthlyReport.value = data || null;
  } catch (err) {
    showError(err.response?.data?.error || "Gagal memuat rekap bulanan YPAY");
  } finally {
    loadingReport.value = false;
  }
}

async function loadAll() {
  loadingAll.value = true;
  loadError.value = "";
  try {
    await Promise.all([loadSummary(), loadSantri(), loadRoster(), loadMonthlyReport()]);
  } catch (err) {
    loadError.value = err.response?.data?.error || "Gagal memuat data Sinergi YPAY.";
  } finally {
    loadingAll.value = false;
    initialLoading.value = false;
  }
}

/* ---- Modal 1: Edit / Lengkapi Data Santri TPQ ---- */
function openEditSantri(s) {
  modalError.value = "";
  santriModal.value = s;
  santriForm.value = {
    binaanStatus: s.binaanStatus || "reguler",
    sppPayer: s.sppPayer || "mandiri",
    birthPlace: s.birthPlace || "",
    birthDate: s.birthDate || "",
    parentName: s.parentName || "",
    phone: "",
    ypayNotes: s.ypayNotes || "",
  };
}

function closeSantriModal() {
  if (saving.value) return;
  santriModal.value = null;
}

function onSantriBinaanChange() {
  santriForm.value.sppPayer =
    santriForm.value.binaanStatus === "yatim_ypay" || santriForm.value.binaanStatus === "dhuafa_ypay"
      ? "yayasan"
      : "mandiri";
}

async function submitSantriModal() {
  if (saving.value || !santriModal.value) return;
  saving.value = true;
  modalError.value = "";
  try {
    const f = santriForm.value;
    const payload = {
      binaanStatus: f.binaanStatus,
      sppPayer: f.sppPayer,
      ypayNotes: f.ypayNotes,
    };
    if (f.birthPlace.trim()) payload.birthPlace = f.birthPlace.trim();
    if (f.birthDate.trim()) payload.birthDate = f.birthDate.trim();
    if (f.parentName.trim()) payload.parentName = f.parentName.trim();
    if (f.phone.trim()) payload.phone = f.phone.trim();

    const { data } = await api.patch(`/ypay/santri/${santriModal.value.id}`, payload);
    santriModal.value = null;
    const linkReason = data?.guardianLinkResult?.reason;
    if (linkReason === "max_guardians_reached") {
      success("Data tersimpan (santri sudah memiliki 2 nomor WA wali — batas maksimal)");
    } else if (linkReason === "already_linked") {
      success("Data tersimpan (nomor WA tersebut sudah tertaut di TPQ)");
    } else {
      success("Data binaan santri berhasil diperbarui");
    }
    await Promise.all([loadSummary(), loadSantri(), loadRoster(), loadMonthlyReport()]);
  } catch (err) {
    modalError.value = err.response?.data?.error || "Gagal menyimpan perubahan.";
  } finally {
    saving.value = false;
  }
}

/* ---- Modal 2: Roster Create / Edit ---- */
function openCreateRoster() {
  modalError.value = "";
  rosterModal.value = { mode: "create" };
  rosterForm.value = {
    name: "",
    binaanStatus: "yatim_ypay",
    status: "unlinked",
    birthPlace: "",
    birthDate: "",
    parentName: "",
    phone: "",
    notes: "",
  };
}

function openEditRoster(item) {
  if (item.status === "linked" && item.linkedSantriId) {
    const linked = santriList.value.find((s) => s.id === item.linkedSantriId);
    if (linked) {
      openEditSantri(linked);
      return;
    }
  }
  modalError.value = "";
  rosterModal.value = { mode: "edit", item };
  rosterForm.value = {
    name: item.name || "",
    binaanStatus: item.binaanStatus || "yatim_ypay",
    status: item.status === "linked" ? "unlinked" : item.status || "unlinked",
    birthPlace: item.birthPlace || "",
    birthDate: item.birthDate || "",
    parentName: item.parentName || "",
    phone: item.phoneNormalized || "",
    notes: item.notes || "",
  };
}

function closeRosterModal() {
  if (saving.value) return;
  rosterModal.value = null;
}

async function submitRosterModal() {
  if (saving.value || !rosterModal.value) return;
  saving.value = true;
  modalError.value = "";
  try {
    const f = rosterForm.value;
    const payload = {
      name: f.name.trim(),
      binaanStatus: f.binaanStatus,
      birthPlace: f.birthPlace.trim(),
      birthDate: f.birthDate.trim(),
      parentName: f.parentName.trim(),
      phone: f.phone.trim(),
      notes: f.notes.trim(),
    };
    if (rosterModal.value.mode === "create") {
      payload.status = f.status;
      await api.post("/ypay/roster", payload);
      success("Data binaan YPAY ditambahkan ke daftar belum terhubung");
    } else {
      if (rosterModal.value.item.status !== "linked") payload.status = f.status;
      await api.patch(`/ypay/roster/${rosterModal.value.item.id}`, payload);
      success("Data roster YPAY diperbarui");
    }
    rosterModal.value = null;
    await Promise.all([loadSummary(), loadRoster()]);
  } catch (err) {
    modalError.value = err.response?.data?.error || "Gagal menyimpan data roster.";
  } finally {
    saving.value = false;
  }
}

/* ---- Modal 3: Link Roster to Santri ---- */
function openLinkModal(item) {
  modalError.value = "";
  linkModal.value = item;
  linkSearch.value = item.name.split(" ")[0] || "";
  selectedLinkSantriId.value = "";
}

function closeLinkModal() {
  if (saving.value) return;
  linkModal.value = null;
}

async function submitLinkModal() {
  if (saving.value || !linkModal.value || !selectedLinkSantriId.value) return;
  saving.value = true;
  modalError.value = "";
  try {
    await api.post(`/ypay/roster/${linkModal.value.id}/link`, {
      santriId: selectedLinkSantriId.value,
    });
    linkModal.value = null;
    success("Anak binaan berhasil dihubungkan ke santri TPQ");
    await Promise.all([loadSummary(), loadSantri(), loadRoster(), loadMonthlyReport()]);
  } catch (err) {
    modalError.value = err.response?.data?.error || "Gagal menghubungkan data.";
  } finally {
    saving.value = false;
  }
}

/* ---- Styled Excel (.xlsx) Export & Print ---- */
async function downloadExcel() {
  if (downloadingXlsx.value) return;
  downloadingXlsx.value = true;
  try {
    let report = monthlyReport.value;
    if (!report || report.month !== reportMonth.value) {
      const { data } = await api.get("/ypay/monthly-report", {
        params: { month: reportMonth.value },
        cache: false,
      });
      report = data;
      monthlyReport.value = data;
    }
    const ExcelJS = await loadExcelLib();
    const workbook = buildYpayMonthlyWorkbook(ExcelJS, { report, exportedAt: new Date() });
    await downloadWorkbook(workbook, ypayReportFilename({ month: report.month || reportMonth.value }));
    success(`Rekap Excel (.xlsx) periode ${reportMonthLabel.value} berhasil diunduh`);
  } catch (err) {
    showError("Gagal menyiapkan file Excel (.xlsx)");
  } finally {
    downloadingXlsx.value = false;
  }
}

function printReport() {
  const prevTitle = document.title;
  const slug = String(reportMonthLabel.value || reportMonth.value || "bulanan").replace(/\s+/g, "-");
  document.title = `Rekap-SPP-YPAY-${slug}`;
  const restore = () => {
    document.title = prevTitle;
    window.removeEventListener("afterprint", restore);
  };
  window.addEventListener("afterprint", restore, { once: true });
  window.print();
  setTimeout(restore, 1500);
}

onMounted(loadAll);
</script>

<style src="@/styles/people.css"></style>
<style scoped>
.ypay-page {
  max-width: 1180px;
}

.ypay-head {
  align-items: flex-start;
  gap: 12px;
}

.ypay-head-copy p {
  max-width: 66ch;
}

.ypay-head-actions {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-shrink: 0;
}

.ypay-ico {
  flex-shrink: 0;
}

.ypay-ico.is-spin {
  animation: ypay-spin 0.85s linear infinite;
}

@keyframes ypay-spin {
  to {
    transform: rotate(360deg);
  }
}

.ypay-tab-short,
.ypay-btn-short {
  display: none;
}

.ypay-toggles {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.ypay-search-box {
  position: relative;
  display: flex;
  align-items: center;
}

.ypay-search-box .pp-input {
  padding-right: 34px;
  min-width: 220px;
}

.ypay-search-clear {
  position: absolute;
  right: 8px;
  width: 24px;
  height: 24px;
  border-radius: 999px;
  border: none;
  background: rgba(10, 92, 64, 0.1);
  color: #1f4737;
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.ypay-roster-bar {
  width: 100%;
  justify-content: space-between;
}

.ypay-jilid-pill {
  display: inline-block;
  margin-right: 6px;
  padding: 1px 7px;
  border-radius: 999px;
  background: #edf6f2;
  color: #065f46;
  font-weight: 700;
  font-size: 0.73rem;
}

.ypay-empty-state {
  text-align: center;
  padding: 26px 16px;
  border-radius: 14px;
  background: #f6faf8;
  border: 1px dashed rgba(10, 92, 64, 0.2);
  color: #4b6358;
}

.ypay-empty-state p {
  margin: 0 0 4px;
  font-weight: 600;
}

.ypay-empty-state small {
  font-size: 0.82rem;
  color: #5b7267;
}

/* Mobile Card Lists (hidden on desktop, shown <= 768px) */
.ypay-mobile-cards {
  display: none;
  flex-direction: column;
  gap: 12px;
}

.ypay-mcard {
  background: #ffffff;
  border: 1px solid rgba(10, 92, 64, 0.14);
  border-radius: 14px;
  padding: 13px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  box-shadow: 0 2px 10px -8px rgba(3, 41, 29, 0.22);
}

.ypay-mcard-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
}

.ypay-mcard-title {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.ypay-mcard-title strong {
  font-size: 0.95rem;
  color: #053827;
  line-height: 1.25;
}

.ypay-mcard-spp {
  font-size: 0.96rem;
  color: #064e3b;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.ypay-mcard-meta {
  margin: 0;
  padding-top: 8px;
  border-top: 1px dashed rgba(10, 92, 64, 0.14);
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 0.82rem;
}

.ypay-mcard-meta > div {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.ypay-mcard-meta dt {
  color: #5b7267;
  flex-shrink: 0;
}

.ypay-mcard-meta dd {
  margin: 0;
  color: #163026;
  font-weight: 600;
  text-align: right;
  word-break: break-word;
}

.ypay-mcard-actions {
  display: flex;
  gap: 8px;
  padding-top: 4px;
}

.ypay-mcard-actions.is-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.ypay-mcard-btn {
  width: 100%;
  min-height: 42px;
  justify-content: center;
  font-size: 0.85rem;
}

.ypay-att-strip {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 6px;
}

.ypay-att-strip > div {
  background: #f6faf8;
  border: 1px solid rgba(10, 92, 64, 0.1);
  border-radius: 10px;
  padding: 6px 4px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.ypay-att-strip span {
  font-size: 0.68rem;
  color: #5b7267;
}

.ypay-att-strip strong {
  font-size: 0.9rem;
  color: #053827;
  font-variant-numeric: tabular-nums;
}

.ypay-att-strip .is-total {
  background: #ecfdf5;
  border-color: rgba(6, 95, 70, 0.25);
}

.ypay-mcard-grand {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 14px;
  border-radius: 14px;
  background: linear-gradient(135deg, #ecfdf5 0%, #fef9e7 100%);
  border: 1px solid rgba(6, 95, 70, 0.28);
}

.ypay-mcard-grand > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ypay-mcard-grand span {
  font-size: 0.8rem;
  font-weight: 700;
  color: #064e3b;
}

.ypay-mcard-grand small {
  font-size: 0.76rem;
  color: #4b6358;
}

.ypay-mcard-grand strong {
  font-size: 1.15rem;
  color: #053827;
  font-variant-numeric: tabular-nums;
}

/* Sticky Modal Layout (prevents clipped Save/Cancel footer) */
.ypay-sheet {
  display: flex !important;
  flex-direction: column !important;
  max-height: min(90dvh, 720px) !important;
  padding: 0 !important;
  overflow: hidden !important;
}

.ypay-sheet-head {
  flex-shrink: 0;
  padding: 14px 20px 12px;
  border-bottom: 1px solid rgba(10, 92, 64, 0.12);
  background: #ffffff;
}

.ypay-sheet-head .pp-sheet-head {
  margin-bottom: 0 !important;
}

.ypay-sheet-body {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 16px 20px;
  -webkit-overflow-scrolling: touch;
}

.ypay-sheet-foot {
  flex-shrink: 0;
  margin-top: 0 !important;
  padding: 12px 20px calc(12px + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid rgba(10, 92, 64, 0.12);
  background: #f9fcfb;
}

.ypay-label-row {
  display: flex !important;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.ypay-field-pill {
  font-style: normal;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 1px 7px;
  border-radius: 999px;
  white-space: nowrap;
}

.ypay-field-pill.is-ok {
  background: #dcfce7;
  color: #166534;
}

.ypay-field-pill.is-warn {
  background: #fef3c7;
  color: #9a3412;
}

.ypay-linked-phones {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 6px;
}

.ypay-phone-chip {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: #ecfdf5;
  border: 1px solid rgba(6, 95, 70, 0.22);
  color: #065f46;
  font-size: 0.78rem;
  font-weight: 700;
}

/* Shimmer Skeleton Loader */
.ypay-skel-wrap {
  display: flex;
  flex-direction: column;
}

.ypay-skel-card {
  gap: 10px;
  min-height: 112px;
  justify-content: center;
}

.ypay-skel-tabs {
  align-items: center;
}

.ypay-skel-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.ypay-skel-summary {
  gap: 8px !important;
  justify-content: center;
}

.ypay-bone {
  display: block;
  border-radius: 999px;
  background: linear-gradient(
    90deg,
    rgba(10, 92, 64, 0.08) 25%,
    rgba(10, 92, 64, 0.16) 50%,
    rgba(10, 92, 64, 0.08) 75%
  );
  background-size: 200% 100%;
  animation: ypay-shimmer 1.35s ease-in-out infinite;
}

.ypay-b-xs { height: 11px; }
.ypay-b-sm { height: 13px; }
.ypay-b-md { height: 20px; }
.ypay-b-xl { height: 30px; border-radius: 10px; }
.ypay-b-tab { height: 38px; width: 170px; border-radius: 12px; }
.ypay-b-chip { height: 32px; width: 112px; }
.ypay-bw-45 { width: 45%; }
.ypay-bw-50 { width: 50%; }
.ypay-bw-60 { width: 60%; }
.ypay-bw-70 { width: 70%; }
.ypay-bw-85 { width: 85%; }

@keyframes ypay-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

@media (prefers-reduced-motion: reduce) {
  .ypay-bone {
    animation: none;
  }
}

/* KPI Grid */
.ypay-kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 20px;
}

.ypay-kpi {
  background: #ffffff;
  border: 1px solid rgba(10, 92, 64, 0.14);
  border-radius: 16px;
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: left;
  box-shadow: 0 4px 16px -10px rgba(3, 41, 29, 0.18);
}

.ypay-kpi-btn {
  cursor: pointer;
  transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}

.ypay-kpi-btn:hover {
  transform: translateY(-1px);
  border-color: rgba(10, 92, 64, 0.35);
}

.ypay-kpi.is-warn {
  border-color: rgba(217, 119, 6, 0.42);
  background: #fffbeb;
}

.ypay-kpi.is-gold {
  border-color: rgba(180, 130, 30, 0.42);
  background: linear-gradient(135deg, #fffdf6 0%, #fef9e7 100%);
}

.ypay-kpi-label {
  font-size: 0.78rem;
  font-weight: 700;
  color: #4b6358;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.ypay-kpi-value {
  font-size: 1.65rem;
  font-weight: 800;
  color: #053827;
  line-height: 1.2;
}

.ypay-kpi-sub {
  font-size: 0.8rem;
  color: #5b7267;
}

/* Tabs */
.ypay-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  border-bottom: 1px solid rgba(10, 92, 64, 0.14);
  padding-bottom: 10px;
}

.ypay-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 12px;
  border: 1px solid transparent;
  background: transparent;
  font-weight: 700;
  font-size: 0.9rem;
  color: #3f5a4d;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.ypay-tab:hover {
  background: rgba(10, 92, 64, 0.06);
}

.ypay-tab.is-active {
  background: #064e3b;
  color: #ffffff;
}

.ypay-tab-count {
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 0.76rem;
  background: rgba(10, 92, 64, 0.12);
  color: inherit;
}

.ypay-tab.is-active .ypay-tab-count {
  background: rgba(255, 255, 255, 0.2);
}

/* Panel & Tools */
.ypay-panel {
  background: #ffffff;
  border: 1px solid rgba(10, 92, 64, 0.12);
  border-radius: 18px;
  padding: 18px;
}

.ypay-tools {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

.ypay-tools-right {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.ypay-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.84rem;
  font-weight: 600;
  color: #2d473b;
  cursor: pointer;
  user-select: none;
}

/* Table */
.ypay-table-wrap {
  width: 100%;
  overflow-x: auto;
}

.ypay-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
}

.ypay-table th,
.ypay-table td {
  padding: 11px 12px;
  border-bottom: 1px solid rgba(10, 92, 64, 0.1);
  text-align: left;
  vertical-align: top;
}

.ypay-table th {
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #4f6b5d;
  background: #f6faf8;
  white-space: nowrap;
}

.ypay-table th.is-num,
.ypay-table td.is-num {
  text-align: right;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.ypay-table th.is-center,
.ypay-table td.is-center {
  text-align: center;
}

.ypay-empty-cell {
  text-align: center !important;
  padding: 20px 12px !important;
  color: #5b7267;
  font-style: italic;
}

.ypay-cell-main {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ypay-sub {
  font-size: 0.79rem;
  color: #5b7267;
}

.ypay-inactive {
  color: #b91c1c;
  font-style: normal;
  font-weight: 700;
}

.ypay-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.8rem;
}

.ypay-notes {
  font-size: 0.82rem;
  color: #4b6358;
  display: inline-block;
  max-width: 260px;
}

.ypay-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.ypay-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 700;
  white-space: nowrap;
}

.ypay-badge.is-yatim_ypay {
  background: #d1fae5;
  color: #065f46;
}

.ypay-badge.is-dhuafa_ypay {
  background: #dbeafe;
  color: #1e40af;
}

.ypay-badge.is-reguler {
  background: #f3f4f6;
  color: #4b5563;
}

.ypay-badge.is-yayasan {
  background: #fef3c7;
  color: #92400e;
}

.ypay-badge.is-mandiri {
  background: #f3f4f6;
  color: #6b7280;
}

.ypay-badge.is-ok {
  background: #dcfce7;
  color: #166534;
}

.ypay-badge.is-warn {
  background: #fef3c7;
  color: #9a3412;
}

.ypay-badge.is-roster-unlinked {
  background: #fef3c7;
  color: #9a3412;
}

.ypay-badge.is-roster-not_enrolled {
  background: #f3f4f6;
  color: #4b5563;
}

.ypay-badge.is-roster-alumni {
  background: #e0e7ff;
  color: #3730a3;
}

.ypay-badge.is-roster-linked {
  background: #dcfce7;
  color: #166534;
}

.ypay-missing {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.ypay-missing small {
  font-size: 0.75rem;
  color: #9a3412;
}

.ypay-sibling-pill {
  display: inline-block;
  margin-left: 4px;
  padding: 1px 6px;
  border-radius: 999px;
  background: #ecfdf5;
  color: #047857;
  font-size: 0.72rem;
  font-weight: 700;
}

.ypay-col-action {
  white-space: nowrap;
  text-align: right;
}

.ypay-action-row {
  display: inline-flex;
  gap: 6px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.ypay-btn-sm {
  min-height: 34px;
  padding: 6px 11px;
  font-size: 0.8rem;
}

/* Report Tab */
.ypay-report-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 16px;
}

.ypay-month-pick {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ypay-report-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ypay-report-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 16px;
}

.ypay-report-summary > div {
  background: #f6faf8;
  border: 1px solid rgba(10, 92, 64, 0.12);
  border-radius: 12px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ypay-report-summary span {
  font-size: 0.76rem;
  color: #5b7267;
}

.ypay-report-summary strong {
  font-size: 1.05rem;
  color: #053827;
}

.ypay-report-summary .is-highlight {
  background: #fef9e7;
  border-color: rgba(180, 130, 30, 0.4);
}

.ypay-grand-row td {
  background: #f0fdf4;
  border-top: 2px solid #065f46;
  font-size: 0.92rem;
}

/* Forms in modals */
.ypay-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.ypay-span-2 {
  grid-column: 1 / -1;
}

.ypay-pick-list {
  max-height: 280px;
  overflow-y: auto;
  border: 1px solid rgba(10, 92, 64, 0.18);
  border-radius: 12px;
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 10px;
}

.ypay-pick-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  cursor: pointer;
}

.ypay-pick-row:hover {
  background: #f3faf6;
}

.ypay-pick-row.is-selected {
  background: #d1fae5;
}

.ypay-pick-row div {
  display: flex;
  flex-direction: column;
}

/* Print-friendly official A4 Portrait layout */
.ypay-print-letterhead,
.ypay-print-title-block,
.ypay-print-signatures,
.ypay-print-sub-ni,
.ypay-print-only-row {
  display: none;
}

@media (max-width: 960px) {
  .ypay-kpi-grid,
  .ypay-report-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .ypay-desktop-table {
    display: none;
  }

  .ypay-mobile-cards {
    display: flex;
  }

  .ypay-kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin-bottom: 14px;
  }

  .ypay-kpi {
    padding: 12px 13px;
    border-radius: 14px;
  }

  .ypay-kpi-label {
    font-size: 0.7rem;
    line-height: 1.25;
  }

  .ypay-kpi-value {
    font-size: 1.35rem;
  }

  .ypay-kpi-sub {
    font-size: 0.73rem;
    line-height: 1.3;
  }

  .ypay-tools {
    flex-direction: column;
    align-items: stretch;
  }

  .ypay-tools-right {
    width: 100%;
    flex-direction: column;
    align-items: stretch;
  }

  .ypay-search-box,
  .ypay-search-box .pp-input,
  .ypay-add-btn {
    width: 100%;
    min-width: 0;
  }

  .ypay-report-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .ypay-report-actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    width: 100%;
  }

  .ypay-report-actions .pp-btn {
    justify-content: center;
  }

  .ypay-btn-full {
    display: none;
  }

  .ypay-btn-short {
    display: inline;
  }
}

@media (max-width: 640px) {
  .ypay-refresh-label {
    display: none;
  }

  .ypay-refresh-btn {
    min-width: 42px;
    min-height: 42px;
    padding: 0;
    justify-content: center;
  }

  .ypay-tabs {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
    padding: 4px;
    border-bottom: none;
    background: #eef5f1;
    border-radius: 14px;
  }

  .ypay-tab {
    justify-content: center;
    padding: 9px 6px;
    font-size: 0.78rem;
    gap: 5px;
    border-radius: 10px;
    text-align: center;
  }

  .ypay-tab-full {
    display: none;
  }

  .ypay-tab-short {
    display: inline;
  }

  .ypay-b-tab {
    width: 100%;
    height: 34px;
  }

  .ypay-report-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .ypay-form-grid {
    grid-template-columns: 1fr;
  }

  .ypay-panel {
    padding: 12px;
    border-radius: 16px;
  }

  .ypay-sheet-head,
  .ypay-sheet-body,
  .ypay-sheet-foot {
    padding-left: 16px;
    padding-right: 16px;
  }
}

@media print {
  @page {
    size: A4 portrait;
    margin: 11mm 10mm 12mm;
  }

  .ypay-no-print,
  .ypay-print-hide-col {
    display: none !important;
  }

  .ypay-print-show {
    display: block !important;
  }

  .ypay-print-only-row {
    display: table-row !important;
  }

  .ypay-print-sub-ni {
    display: block;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 7pt;
    color: #475569;
    margin-top: 1px;
  }

  .ypay-page {
    max-width: none !important;
    padding: 0 !important;
    margin: 0 !important;
    color: #000000;
    background: #ffffff;
  }

  .ypay-panel {
    border: none !important;
    border-radius: 0 !important;
    padding: 0 !important;
    background: #ffffff !important;
    box-shadow: none !important;
  }

  .ypay-print-letterhead {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding-bottom: 8px;
    margin-bottom: 10px;
    border-bottom: 3px double #064e3b;
  }

  .ypay-print-logo {
    width: 48px;
    height: 48px;
    object-fit: contain;
    flex-shrink: 0;
  }

  .ypay-print-kop {
    flex: 1;
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  .ypay-print-kop strong {
    font-size: 11.5pt;
    letter-spacing: 0.015em;
    color: #064e3b;
  }

  .ypay-print-kop span {
    font-size: 9pt;
    font-weight: 700;
    color: #1f2937;
  }

  .ypay-print-kop small {
    font-size: 7.5pt;
    color: #374151;
  }

  .ypay-print-title-block {
    display: block;
    text-align: center;
    margin-bottom: 10px;
  }

  .ypay-print-title-block h2 {
    margin: 0 0 4px;
    font-size: 10.5pt;
    font-weight: 800;
    color: #000000;
  }

  .ypay-print-meta {
    display: flex;
    justify-content: center;
    gap: 16px;
    font-size: 8.2pt;
    color: #1f2937;
  }

  .ypay-report-summary {
    display: grid !important;
    grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
    gap: 6px;
    margin-bottom: 10px;
  }

  .ypay-report-summary > div {
    border: 1px solid #94a3b8 !important;
    border-radius: 4px !important;
    padding: 5px 7px !important;
    background: #ffffff !important;
  }

  .ypay-report-summary span {
    font-size: 7pt !important;
  }

  .ypay-report-summary strong {
    font-size: 9.5pt !important;
  }

  .ypay-report-summary .is-highlight {
    background: #ecfdf5 !important;
    border-color: #065f46 !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .ypay-table-wrap {
    overflow: visible !important;
  }

  .ypay-table {
    border: 1px solid #334155;
    font-size: 8.2pt;
  }

  .ypay-table thead {
    display: table-header-group;
  }

  .ypay-table tr {
    break-inside: avoid;
  }

  .ypay-table th {
    background: #064e3b !important;
    color: #ffffff !important;
    border: 1px solid #064e3b !important;
    padding: 5px 5px !important;
    font-size: 7.6pt !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .ypay-table td {
    border: 1px solid #94a3b8 !important;
    padding: 4.5px 5px !important;
    color: #000000 !important;
    vertical-align: middle;
  }

  .ypay-badge {
    border: 1px solid #cbd5e1;
    padding: 1px 6px;
    font-size: 7pt;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .ypay-grand-row td {
    background: #e8f5e9 !important;
    border-top: 2px solid #064e3b !important;
    font-size: 8.4pt !important;
    padding: 6px 5px !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .ypay-print-signatures {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
    margin-top: 18px;
    break-inside: avoid;
  }

  .ypay-sig-box {
    text-align: center;
    font-size: 9pt;
    color: #000000;
  }

  .ypay-sig-box p {
    margin: 0 0 2px;
  }

  .ypay-sig-space {
    height: 54px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 2px 0;
  }

  .ypay-sig-svg {
    height: 50px;
    max-width: 170px;
    width: auto;
    display: block;
  }
}
</style>
