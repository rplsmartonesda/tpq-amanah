<template>
  <div class="pp ypay-page">
    <header class="pp-head ypay-head ypay-no-print">
      <div class="ypay-head-copy">
        <div class="ypay-title-row">
          <h1>Sinergi YPAY Amanah Sejahtera</h1>
          <span class="ypay-sync" :class="{ 'is-on': syncShown }" role="status" aria-live="polite">
            <span class="ypay-sync-dot" aria-hidden="true"></span>
            <span>{{ syncShown ? "Memperbarui…" : "" }}</span>
          </span>
        </div>
        <p>
          Sinkronisasi binaan YPAY (Yatim &amp; Dhuafa'), kelengkapan biodata, dan rekap SPP kolektif.
        </p>
      </div>
      <div class="ypay-head-actions">
        <button
          type="button"
          class="pp-btn pp-btn-ghost ypay-profile-btn"
          :class="{ 'is-needs-wa': isOperatorYpay && !myProfile.phone }"
          title="Pengaturan profil & nomor WhatsApp notifikasi"
          @click="openProfileModal"
        >
          <svg class="ypay-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          <span class="ypay-profile-label">{{ isOperatorYpay && !myProfile.phone ? "Atur No. WA" : "Profil &amp; WA" }}</span>
          <span v-if="isOperatorYpay && !myProfile.phone" class="ypay-dot-warn" aria-hidden="true"></span>
        </button>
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

      <button type="button" class="ypay-kpi ypay-kpi-btn" :class="{ 'is-warn': (summary.pendingEnrollCount || 0) > 0 }" @click="jumpToRoster">
        <span class="ypay-kpi-label">Anak YPAY Belum Terhubung</span>
        <strong class="ypay-kpi-value">{{ summary.unlinkedRosterCount }}</strong>
        <span class="ypay-kpi-sub">
          <template v-if="(summary.pendingEnrollCount || 0) > 0">
            <strong>{{ summary.pendingEnrollCount }} menunggu ACC Admin</strong> · {{ summary.rosterBreakdown.not_enrolled }} belum mengaji
          </template>
          <template v-else>
            {{ summary.rosterBreakdown.unlinked }} perlu cek · {{ summary.rosterBreakdown.not_enrolled }} belum mengaji
            <template v-if="(summary.rosterBreakdown.alumni || 0) + (summary.rosterBreakdown.exited_ypay || 0) > 0">
              · {{ (summary.rosterBreakdown.alumni || 0) + (summary.rosterBreakdown.exited_ypay || 0) }} arsip
            </template>
          </template>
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

    <!-- Navigation Tabs (Icon-led segmented bar, clean 1-line on mobile) -->
    <nav class="ypay-tabs ypay-no-print" role="tablist" aria-label="Menu Sinergi YPAY">
      <button
        type="button"
        role="tab"
        class="ypay-tab"
        :aria-selected="activeTab === 'santri'"
        :class="{ 'is-active': activeTab === 'santri' }"
        @click="activeTab = 'santri'"
      >
        <span class="ypay-tab-top">
          <svg class="ypay-tab-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          <span class="ypay-tab-count">{{ santriBasePool.length }}</span>
        </span>
        <span class="ypay-tab-full">Sinkronisasi Santri TPQ</span>
        <span class="ypay-tab-short" aria-hidden="true">Santri</span>
      </button>
      <button
        type="button"
        role="tab"
        class="ypay-tab"
        :aria-selected="activeTab === 'report'"
        :class="{ 'is-active': activeTab === 'report' }"
        @click="activeTab = 'report'"
      >
        <span class="ypay-tab-top">
          <svg class="ypay-tab-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
        </span>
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
        <span class="ypay-tab-top">
          <svg class="ypay-tab-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
            <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
          </svg>
          <span class="ypay-tab-count" :class="{ 'is-alert': (summary.pendingEnrollCount || 0) > 0 }">{{ summary.unlinkedRosterCount }}</span>
        </span>
        <span class="ypay-tab-full">Anak YPAY Belum Terhubung</span>
        <span class="ypay-tab-short" aria-hidden="true">Daftar YPAY</span>
      </button>
    </nav>

    <!-- ============================================================ -->
    <!-- TAB 1: Sinkronisasi Santri TPQ & Kelengkapan Data            -->
    <!-- ============================================================ -->
    <section v-if="activeTab === 'santri'" class="ypay-panel" aria-label="Sinkronisasi Santri TPQ">
      <div class="ypay-toolbar">
        <div class="ypay-toolbar-main">
          <div class="ypay-search-box">
            <svg class="ypay-search-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <label class="sr-only" for="ypay-santri-search">Cari santri</label>
            <input
              id="ypay-santri-search"
              v-model="santriSearch"
              class="pp-input ypay-search-input"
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

          <div class="ypay-select-wrap">
            <label class="sr-only" for="ypay-santri-filter">Filter kategori binaan</label>
            <svg class="ypay-filter-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
            </svg>
            <select id="ypay-santri-filter" v-model="santriFilter" class="pp-input ypay-filter-select">
              <option v-for="chip in santriFilterChips" :key="chip.id" :value="chip.id">
                {{ chip.label }} ({{ chip.count }})
              </option>
            </select>
          </div>
        </div>

        <div class="ypay-toggles">
          <label class="ypay-toggle-pill" :class="{ 'is-on': onlyIncomplete }">
            <input v-model="onlyIncomplete" type="checkbox" />
            <span>Biodata Belum Lengkap</span>
          </label>
          <label class="ypay-toggle-pill" :class="{ 'is-on': onlyActive }">
            <input v-model="onlyActive" type="checkbox" />
            <span>Hanya Aktif</span>
          </label>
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
                      <template v-if="s.guardianPhonesMasked?.length">
                        {{ s.guardianPhonesMasked.join(", ") }}
                      </template>
                      <template v-else-if="s.profilePhoneEntries?.length">
                        Biodata: {{ s.profilePhoneEntries.map((p) => p.masked).join(", ") }}
                      </template>
                      <template v-else>Belum ada WA</template>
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
                  <template v-if="s.guardianPhonesMasked?.length">
                    {{ s.guardianPhonesMasked.join(", ") }}
                  </template>
                  <template v-else-if="s.profilePhoneEntries?.length">
                    Biodata: {{ s.profilePhoneEntries.map((p) => p.masked).join(", ") }}
                  </template>
                  <template v-else>Belum ada WA</template>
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
        <!-- Desktop + Print compact zero-scroll official table -->
        <div class="ypay-table-wrap ypay-report-table-wrap ypay-desktop-table ypay-print-show">
          <table class="ypay-table ypay-report-table">
            <thead>
              <tr>
                <th class="is-center ypay-rcol-no">No</th>
                <th>Santri</th>
                <th class="ypay-rcol-cat">Kategori</th>
                <th class="is-num ypay-rcol-att" title="Hadir">H</th>
                <th class="is-num ypay-rcol-att" title="Izin">I</th>
                <th class="is-num ypay-rcol-att" title="Sakit">S</th>
                <th class="is-num ypay-rcol-att" title="Alfa">A</th>
                <th class="is-num ypay-rcol-tot" title="Total Pertemuan">Tot</th>
                <th class="is-num ypay-rcol-spp">SPP / Bln</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!monthlyReport.rows.length">
                <td colspan="9" class="ypay-empty-cell">
                  Belum ada santri aktif berstatus binaan YPAY untuk periode {{ reportMonthLabel }}.
                </td>
              </tr>
              <tr v-for="(r, idx) in monthlyReport.rows" :key="r.id">
                <td class="is-center ypay-rcol-no">{{ idx + 1 }}</td>
                <td>
                  <div class="ypay-cell-main">
                    <strong>{{ r.name }}</strong>
                    <span class="ypay-sub ypay-report-sub">
                      <span class="ypay-jilid-pill">{{ r.classLabel }}</span>
                      <span class="ypay-mono">{{ r.nomorInduk }}</span>
                    </span>
                  </div>
                </td>
                <td class="ypay-rcol-cat">
                  <div class="ypay-report-cat">
                    <span class="ypay-badge" :class="`is-${r.binaanStatus}`">{{ binaanLabel(r.binaanStatus) }}</span>
                    <span
                      class="ypay-bio-mini ypay-no-print"
                      :class="r.dynamicDataStatus === 'complete' ? 'is-ok' : 'is-warn'"
                    >
                      {{ r.dynamicDataStatus === "complete" ? "✓ Biodata lengkap" : "⚠ Biodata kurang" }}
                    </span>
                  </div>
                </td>
                <td class="is-num ypay-rcol-att">{{ r.attendance.hadir }}</td>
                <td class="is-num ypay-rcol-att">{{ r.attendance.izin }}</td>
                <td class="is-num ypay-rcol-att">{{ r.attendance.sakit }}</td>
                <td class="is-num ypay-rcol-att" :class="{ 'is-alfa-warn': r.attendance.alfa > 0 }">{{ r.attendance.alfa }}</td>
                <td class="is-num ypay-rcol-tot"><strong>{{ r.attendance.total }}</strong></td>
                <td class="is-num ypay-rcol-spp">
                  <span class="ypay-spp-pill">{{ formatRupiah(r.sppAmount) }}</span>
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="ypay-grand-row">
                <td colspan="3"><strong>GRAND TOTAL TAGIHAN KOLEKTIF YPAY ({{ reportMonthLabel.toUpperCase() }})</strong></td>
                <td class="is-num ypay-rcol-att"><strong>{{ monthlyReport.totals.attendance.hadir }}</strong></td>
                <td class="is-num ypay-rcol-att"><strong>{{ monthlyReport.totals.attendance.izin }}</strong></td>
                <td class="is-num ypay-rcol-att"><strong>{{ monthlyReport.totals.attendance.sakit }}</strong></td>
                <td class="is-num ypay-rcol-att"><strong>{{ monthlyReport.totals.attendance.alfa }}</strong></td>
                <td class="is-num ypay-rcol-tot"><strong>{{ monthlyReport.totals.attendance.total }}</strong></td>
                <td class="is-num ypay-rcol-spp"><strong class="ypay-grand-spp">{{ formatRupiah(monthlyReport.totals.grandTotalSpp) }}</strong></td>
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
              <div class="ypay-mcard-spp-box">
                <span class="ypay-mcard-spp-lbl">SPP / bln</span>
                <strong class="ypay-mcard-spp">{{ formatRupiah(r.sppAmount) }}</strong>
              </div>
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
      <div class="ypay-toolbar">
        <div class="ypay-toolbar-main ypay-toolbar-roster">
          <div class="ypay-search-box">
            <svg class="ypay-search-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <label class="sr-only" for="ypay-roster-search">Cari anak binaan YPAY</label>
            <input
              id="ypay-roster-search"
              v-model="rosterSearch"
              class="pp-input ypay-search-input"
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

          <div class="ypay-roster-controls">
            <div class="ypay-select-wrap">
              <label class="sr-only" for="ypay-roster-filter">Filter status roster YPAY</label>
              <svg class="ypay-filter-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              <select id="ypay-roster-filter" v-model="rosterFilter" class="pp-input ypay-filter-select">
                <option v-for="chip in rosterFilterChips" :key="chip.id" :value="chip.id">
                  {{ chip.label }} ({{ chip.count }})
                </option>
              </select>
            </div>

            <button type="button" class="pp-btn pp-btn-primary ypay-add-btn" @click="openCreateRoster">
              <svg class="ypay-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span class="ypay-btn-full">Tambah Binaan</span>
              <span class="ypay-btn-short" aria-hidden="true">Tambah</span>
            </button>
          </div>
        </div>

        <button
          v-if="(summary.pendingEnrollCount || 0) > 0 && rosterFilter !== 'pending_tpq'"
          type="button"
          class="ypay-pending-banner"
          @click="rosterFilter = 'pending_tpq'"
        >
          <span><strong>{{ summary.pendingEnrollCount }} pengajuan</strong> menunggu ACC Admin TPQ</span>
          <span>Lihat &rarr;</span>
        </button>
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
                  <div v-if="item.status === 'linked' && item.linkedSantriStatus && item.linkedSantriStatus !== 'aktif'" class="ypay-sub">
                    <span class="ypay-badge is-roster-exited_ypay">TPQ: {{ item.linkedSantriStatus }}</span>
                  </div>
                  <div v-else-if="item.status === 'linked' && item.linkedSantriBinaanStatus === 'reguler'" class="ypay-sub">
                    <span class="ypay-badge is-reguler">Status TPQ: Reguler</span>
                  </div>
                  <div v-else-if="item.status === 'pending_tpq'" class="ypay-sub">
                    Diajukan {{ item.requestedEnrollBy ? `oleh ${item.requestedEnrollBy}` : "ke Admin TPQ" }}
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
                <td>
                  <span class="ypay-notes">
                    {{ item.status === "pending_tpq" && item.requestedEnrollNote ? item.requestedEnrollNote : (item.notes || "—") }}
                  </span>
                </td>
                <td class="ypay-col-action">
                  <div class="ypay-action-row">
                    <template v-if="item.status === 'pending_tpq'">
                      <template v-if="isAdmin">
                        <button type="button" class="pp-btn pp-btn-primary ypay-btn-sm" @click="openApproveModal(item)">
                          ACC &amp; Pilih Jilid
                        </button>
                        <button type="button" class="pp-btn pp-btn-ghost ypay-btn-sm" @click="openRejectModal(item)">
                          Kembalikan
                        </button>
                      </template>
                      <button type="button" class="pp-btn pp-btn-ghost ypay-btn-sm" @click="openEditRoster(item)">
                        Edit
                      </button>
                      <button type="button" class="pp-btn ypay-btn-danger ypay-btn-sm" title="Hapus data" @click="handleDeleteRoster(item)">
                        Hapus
                      </button>
                    </template>
                    <template v-else-if="item.status !== 'linked'">
                      <button
                        v-if="!['alumni', 'exited_ypay'].includes(item.status)"
                        type="button"
                        class="pp-btn pp-btn-primary ypay-btn-sm"
                        @click="openRequestEnrollModal(item)"
                      >
                        Ajukan ke TPQ
                      </button>
                      <button
                        v-if="!['alumni', 'exited_ypay'].includes(item.status)"
                        type="button"
                        class="pp-btn pp-btn-ghost ypay-btn-sm"
                        @click="openLinkModal(item)"
                      >
                        Hubungkan
                      </button>
                      <button type="button" class="pp-btn pp-btn-ghost ypay-btn-sm" @click="openEditRoster(item)">
                        Edit
                      </button>
                      <button type="button" class="pp-btn ypay-btn-danger ypay-btn-sm" title="Hapus data" @click="handleDeleteRoster(item)">
                        Hapus
                      </button>
                    </template>
                    <template v-else>
                      <button type="button" class="pp-btn pp-btn-ghost ypay-btn-sm" @click="openEditRoster(item)">
                        Edit di TPQ
                      </button>
                      <button v-if="isAdmin" type="button" class="pp-btn ypay-btn-danger ypay-btn-sm" @click="handleUnlinkRoster(item)">
                        Putus Tautan
                      </button>
                    </template>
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
              <span v-if="item.status === 'linked' && item.linkedSantriStatus && item.linkedSantriStatus !== 'aktif'" class="ypay-badge is-roster-exited_ypay">
                TPQ: {{ item.linkedSantriStatus }}
              </span>
              <span v-else-if="item.status === 'linked' && item.linkedSantriBinaanStatus === 'reguler'" class="ypay-badge is-reguler">
                Status TPQ: Reguler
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

            <div class="ypay-mcard-actions is-pair">
              <template v-if="item.status === 'pending_tpq'">
                <template v-if="isAdmin">
                  <button type="button" class="pp-btn pp-btn-primary ypay-mcard-btn" @click="openApproveModal(item)">
                    ACC &amp; Pilih Jilid
                  </button>
                  <button type="button" class="pp-btn pp-btn-ghost ypay-mcard-btn" @click="openRejectModal(item)">
                    Kembalikan
                  </button>
                </template>
                <button type="button" class="pp-btn pp-btn-ghost ypay-mcard-btn" @click="openEditRoster(item)">
                  Edit Data
                </button>
                <button type="button" class="pp-btn ypay-btn-danger ypay-mcard-btn" @click="handleDeleteRoster(item)">
                  Hapus
                </button>
              </template>
              <template v-else-if="item.status !== 'linked'">
                <template v-if="!['alumni', 'exited_ypay'].includes(item.status)">
                  <button type="button" class="pp-btn pp-btn-primary ypay-mcard-btn" @click="openRequestEnrollModal(item)">
                    Ajukan ke TPQ
                  </button>
                  <button type="button" class="pp-btn pp-btn-ghost ypay-mcard-btn" @click="openLinkModal(item)">
                    Hubungkan
                  </button>
                </template>
                <button type="button" class="pp-btn pp-btn-ghost ypay-mcard-btn" @click="openEditRoster(item)">
                  Edit Data
                </button>
                <button type="button" class="pp-btn ypay-btn-danger ypay-mcard-btn" @click="handleDeleteRoster(item)">
                  Hapus
                </button>
              </template>
              <template v-else>
                <button type="button" class="pp-btn pp-btn-ghost ypay-mcard-btn" :class="{ 'ypay-span-2': !isAdmin }" @click="openEditRoster(item)">
                  Edit Data di TPQ
                </button>
                <button v-if="isAdmin" type="button" class="pp-btn ypay-btn-danger ypay-mcard-btn" @click="handleUnlinkRoster(item)">
                  Putus Tautan
                </button>
              </template>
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
                    {{ santriModal.guardianPhonesMasked?.length ? `✓ ${santriModal.guardianPhonesMasked.length} Tertaut di TPQ` : "Belum tertaut" }}
                  </em>
                </label>

                <div v-if="santriModal.guardianPhonesMasked?.length" class="ypay-linked-phones">
                  <span v-for="ph in santriModal.guardianPhonesMasked" :key="ph" class="ypay-phone-chip">
                    ✓ {{ ph }}
                  </span>
                </div>

                <div v-if="santriModal.profilePhoneEntries?.length" class="ypay-biodata-phones">
                  <span class="ypay-biodata-phones-label">Kontak di biodata formulir (bukan akun Portal Wali):</span>
                  <span
                    v-for="entry in santriModal.profilePhoneEntries"
                    :key="`${entry.label}-${entry.masked}`"
                    class="ypay-phone-chip is-biodata"
                  >
                    {{ entry.label }}: {{ entry.masked }}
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
                <select id="yr-status" v-model="rosterForm.status" class="pp-input" :disabled="rosterModal.item?.status === 'linked' || rosterForm.requestEnroll">
                  <option value="unlinked">Belum Terhubung</option>
                  <option value="not_enrolled">Belum Mengaji</option>
                  <option value="alumni">Alumni / Lulus</option>
                  <option value="exited_ypay">Keluar dari YPAY</option>
                  <option v-if="rosterForm.status === 'pending_tpq' || rosterForm.requestEnroll" value="pending_tpq">Menunggu ACC Admin</option>
                </select>
              </div>

              <div v-if="rosterModal.mode === 'create'" class="pp-field ypay-span-2">
                <label class="ypay-enroll-check">
                  <input v-model="rosterForm.requestEnroll" type="checkbox" />
                  <span>
                    <strong>Langsung ajukan masuk mengaji ke Admin TPQ</strong>
                    <small>Admin TPQ otomatis menerima notifikasi WhatsApp untuk menentukan Jilid &amp; menerbitkan No. Induk.</small>
                  </span>
                </label>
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

    <!-- ============================================================ -->
    <!-- MODAL 4: Profil & No. WA Notifikasi Operator YPAY / Admin    -->
    <!-- ============================================================ -->
    <Teleport to="body">
      <div v-if="profileModalOpen" class="pp-overlay" @click.self="closeProfileModal" @keydown.esc="closeProfileModal">
        <form class="pp-sheet ypay-sheet" role="dialog" aria-modal="true" aria-labelledby="ypay-profile-title" @submit.prevent="submitProfileModal">
          <div class="ypay-sheet-head">
            <span class="pp-grab" aria-hidden="true"></span>
            <div class="pp-sheet-head">
              <div>
                <h3 id="ypay-profile-title">Profil &amp; No. WA Notifikasi</h3>
                <p>Nomor WhatsApp ini menerima kabar otomatis saat pengajuan binaan YPAY disetujui atau ditanggapi Admin TPQ.</p>
              </div>
              <button type="button" class="pp-close" aria-label="Tutup" @click="closeProfileModal">✕</button>
            </div>
          </div>

          <div class="ypay-sheet-body">
            <div class="ypay-form-grid">
              <div class="pp-field ypay-span-2">
                <label for="yp-name" class="pp-label">Nama Tampilan</label>
                <input id="yp-name" v-model="profileForm.displayName" type="text" class="pp-input" required minlength="3" maxlength="80" placeholder="Nama lengkap Anda" />
              </div>

              <div class="pp-field ypay-span-2">
                <label for="yp-phone" class="pp-label">No. WhatsApp Notifikasi</label>
                <input id="yp-phone" v-model="profileForm.phone" type="tel" class="pp-input" placeholder="08xxxxxxxxxx" />
                <p class="pp-help">
                  Contoh: 081234567890. Kosongkan jika sementara tidak ingin menerima notifikasi WhatsApp.
                </p>
              </div>
            </div>

            <p v-if="modalError" class="pp-error" role="alert">{{ modalError }}</p>
          </div>

          <div class="pp-sheet-actions ypay-sheet-foot">
            <button type="button" class="pp-btn pp-btn-ghost" :disabled="saving" @click="closeProfileModal">Batal</button>
            <button type="submit" class="pp-btn pp-btn-primary" :disabled="saving">
              {{ saving ? "Menyimpan…" : "Simpan Profil" }}
            </button>
          </div>
        </form>
      </div>
    </Teleport>

    <!-- ============================================================ -->
    <!-- MODAL 5: Ajukan Anak Binaan Masuk Mengaji ke Admin TPQ       -->
    <!-- ============================================================ -->
    <Teleport to="body">
      <div v-if="requestEnrollModal" class="pp-overlay" @click.self="closeRequestEnrollModal" @keydown.esc="closeRequestEnrollModal">
        <form class="pp-sheet ypay-sheet" role="dialog" aria-modal="true" aria-labelledby="ypay-req-title" @submit.prevent="submitRequestEnrollModal">
          <div class="ypay-sheet-head">
            <span class="pp-grab" aria-hidden="true"></span>
            <div class="pp-sheet-head">
              <div>
                <h3 id="ypay-req-title">Ajukan Masuk Mengaji ke TPQ</h3>
                <p>Mengajukan <strong>{{ requestEnrollModal.name }}</strong> ({{ binaanLabel(requestEnrollModal.binaanStatus) }}) untuk ACC &amp; penempatan Jilid oleh Admin TPQ.</p>
              </div>
              <button type="button" class="pp-close" aria-label="Tutup" @click="closeRequestEnrollModal">✕</button>
            </div>
          </div>

          <div class="ypay-sheet-body">
            <div class="pp-field">
              <label for="yreq-note" class="pp-label">Catatan untuk Admin TPQ (Opsional)</label>
              <textarea
                id="yreq-note"
                v-model="requestEnrollNote"
                class="pp-input"
                rows="3"
                maxlength="300"
                placeholder="Contoh: Anak baru dari YPAY, rencana mulai mengaji Senin depan sesi Sore, sudah bisa iqro/jilid dasar…"
              ></textarea>
              <p class="pp-help">
                Admin TPQ akan langsung menerima notifikasi WhatsApp real-time untuk mengecek &amp; menentukan Jilid tanpa perlu mengetik ulang biodata.
              </p>
            </div>
            <p v-if="modalError" class="pp-error" role="alert">{{ modalError }}</p>
          </div>

          <div class="pp-sheet-actions ypay-sheet-foot">
            <button type="button" class="pp-btn pp-btn-ghost" :disabled="saving" @click="closeRequestEnrollModal">Batal</button>
            <button type="submit" class="pp-btn pp-btn-primary" :disabled="saving">
              {{ saving ? "Mengirim Pengajuan…" : "Kirim Pengajuan (+ Notif WA)" }}
            </button>
          </div>
        </form>
      </div>
    </Teleport>

    <!-- ============================================================ -->
    <!-- MODAL 6: Admin ACC & Tentukan Jilid Santri Baru dari YPAY    -->
    <!-- ============================================================ -->
    <Teleport to="body">
      <div v-if="approveModal" class="pp-overlay" @click.self="closeApproveModal" @keydown.esc="closeApproveModal">
        <form class="pp-sheet ypay-sheet" role="dialog" aria-modal="true" aria-labelledby="ypay-acc-title" @submit.prevent="submitApproveModal">
          <div class="ypay-sheet-head">
            <span class="pp-grab" aria-hidden="true"></span>
            <div class="pp-sheet-head">
              <div>
                <h3 id="ypay-acc-title">ACC &amp; Daftarkan Santri dari YPAY</h3>
                <p>Otomatis menerbitkan No. Induk TPQ, menandai {{ binaanLabel(approveModal.binaanStatus) }} (SPP Yayasan), dan mengirim notif WA ke Operator YPAY.</p>
              </div>
              <button type="button" class="pp-close" aria-label="Tutup" @click="closeApproveModal">✕</button>
            </div>
          </div>

          <div class="ypay-sheet-body">
            <div v-if="approveModal.requestedEnrollNote" class="ypay-info-box">
              <strong>Catatan Operator YPAY:</strong>
              <span>{{ approveModal.requestedEnrollNote }}</span>
            </div>

            <div class="ypay-form-grid">
              <div class="pp-field ypay-span-2">
                <label for="yacc-name" class="pp-label">Nama Resmi Santri</label>
                <input id="yacc-name" v-model="approveForm.name" type="text" class="pp-input" required minlength="2" maxlength="120" />
              </div>

              <div class="pp-field ypay-span-2">
                <label for="yacc-class" class="pp-label">Penempatan Jilid / Marhalah</label>
                <select id="yacc-class" v-model="approveForm.currentClassId" class="pp-input" required>
                  <option value="1">Jilid 1</option>
                  <option value="2">Jilid 2</option>
                  <option value="3">Jilid 3</option>
                  <option value="4">Jilid 4</option>
                  <option value="5">Jilid 5</option>
                  <option value="6">Jilid 6</option>
                  <option value="7">Marhalah</option>
                </select>
              </div>
            </div>

            <p class="pp-help">
              Biodata ({{ approveModal.parentName || "Ortu belum diisi" }}, {{ approveModal.phoneMasked && approveModal.phoneMasked !== "-" ? `WA ${approveModal.phoneMasked}` : "WA belum diisi" }}) otomatis disalin ke profil TPQ.
            </p>
            <p v-if="modalError" class="pp-error" role="alert">{{ modalError }}</p>
          </div>

          <div class="pp-sheet-actions ypay-sheet-foot">
            <button type="button" class="pp-btn pp-btn-ghost" :disabled="saving" @click="closeApproveModal">Batal</button>
            <button type="submit" class="pp-btn pp-btn-primary" :disabled="saving">
              {{ saving ? "Mendaftarkan…" : "ACC &amp; Daftarkan Santri" }}
            </button>
          </div>
        </form>
      </div>
    </Teleport>

    <!-- ============================================================ -->
    <!-- MODAL 7: Admin Kembalikan / Tunda Pengajuan YPAY             -->
    <!-- ============================================================ -->
    <Teleport to="body">
      <div v-if="rejectModal" class="pp-overlay" @click.self="closeRejectModal" @keydown.esc="closeRejectModal">
        <form class="pp-sheet ypay-sheet" role="dialog" aria-modal="true" aria-labelledby="ypay-rej-title" @submit.prevent="submitRejectModal">
          <div class="ypay-sheet-head">
            <span class="pp-grab" aria-hidden="true"></span>
            <div class="pp-sheet-head">
              <div>
                <h3 id="ypay-rej-title">Kembalikan Pengajuan ke Daftar YPAY</h3>
                <p>Data <strong>{{ rejectModal.name }}</strong> tidak dihapus — status dikembalikan ke Belum Mengaji dan Operator YPAY diberi kabar via WA.</p>
              </div>
              <button type="button" class="pp-close" aria-label="Tutup" @click="closeRejectModal">✕</button>
            </div>
          </div>

          <div class="ypay-sheet-body">
            <div class="pp-field">
              <label for="yrej-reason" class="pp-label">Catatan / Alasan untuk Operator YPAY</label>
              <textarea
                id="yrej-reason"
                v-model="rejectReason"
                class="pp-input"
                rows="3"
                maxlength="300"
                placeholder="Contoh: Mohon konfirmasi jadwal mengaji (Sore/Malam) ke wali santri terlebih dahulu…"
              ></textarea>
            </div>
            <p v-if="modalError" class="pp-error" role="alert">{{ modalError }}</p>
          </div>

          <div class="pp-sheet-actions ypay-sheet-foot">
            <button type="button" class="pp-btn pp-btn-ghost" :disabled="saving" @click="closeRejectModal">Batal</button>
            <button type="submit" class="pp-btn pp-btn-primary" :disabled="saving">
              {{ saving ? "Memproses…" : "Kembalikan Pengajuan" }}
            </button>
          </div>
        </form>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, onActivated, onBeforeUnmount, onMounted, ref, watch } from "vue";
import api from "@/services/api";
import PageSkeleton from "@/components/PageSkeleton.vue";
import { useAuthStore } from "@/stores/auth";
import { useConfirm, useToast } from "@/composables/useToast";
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
import {
  fetchFreshYpay,
  peekYpay,
  prefetchYpay,
  setYpayOwner,
  YPAY_CACHE_KEYS,
  ypayRefreshingCount,
} from "@/utils/ypayCache";

defineOptions({ name: "YpayDashboardView" });

const { success, error: showError } = useToast();
const { confirm } = useConfirm();
const authStore = useAuthStore();
const isAdmin = computed(() => authStore.isAdmin);
const isOperatorYpay = computed(() => authStore.isOperatorYpay);

// Bind SWR cache strictly to the current signed-in user before reading cached snapshots
const uidOf = () => authStore.user?.id || authStore.user?.uid || "";
setYpayOwner(uidOf());
watch(uidOf, (uid) => {
  if (uid) setYpayOwner(uid);
});

const initialReportMonth = currentMonthYyyyMm();
const cachedSummary = peekYpay(YPAY_CACHE_KEYS.summary)?.data || null;
const cachedSantri = peekYpay(YPAY_CACHE_KEYS.santri)?.data || null;
const cachedRoster = peekYpay(YPAY_CACHE_KEYS.roster)?.data || null;
const cachedProfile = peekYpay(YPAY_CACHE_KEYS.myProfile)?.data || null;
const cachedReport = peekYpay(YPAY_CACHE_KEYS.report(initialReportMonth))?.data || null;
const hasWarmCache = Boolean(cachedSummary && Array.isArray(cachedSantri));

const myProfile = ref(cachedProfile || { displayName: "", phone: null, phoneMasked: "-" });
const profileModalOpen = ref(false);
const profileForm = ref({ displayName: "", phone: "" });

const requestEnrollModal = ref(null);
const requestEnrollNote = ref("");
const approveModal = ref(null);
const approveForm = ref({ name: "", currentClassId: "1" });
const rejectModal = ref(null);
const rejectReason = ref("");

const activeTab = ref("santri");
const initialLoading = ref(!hasWarmCache);
const lastLoadedAt = ref(hasWarmCache ? peekYpay(YPAY_CACHE_KEYS.summary)?.at || 0 : 0);
const loadingAll = ref(false);
const loadingSantri = ref(!Array.isArray(cachedSantri));
const loadingReport = ref(!cachedReport);
const loadingRoster = ref(!Array.isArray(cachedRoster));
const downloadingXlsx = ref(false);
const loadError = ref("");

// Subtle "Memperbarui…" badge (only shown if background revalidation takes > 450ms)
const syncShown = ref(false);
let syncTimer = null;
watch(ypayRefreshingCount, (n) => {
  clearTimeout(syncTimer);
  if (n > 0 && !initialLoading.value) {
    syncTimer = setTimeout(() => {
      syncShown.value = true;
    }, 450);
  } else {
    syncShown.value = false;
  }
});
onBeforeUnmount(() => clearTimeout(syncTimer));

const MONTHS_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const summary = ref(
  cachedSummary || {
    totalSantriMaster: 0,
    totalActiveSantri: 0,
    breakdown: { yatim_ypay: 0, dhuafa_ypay: 0, reguler: 0 },
    totalBinaanAktif: 0,
    sppYayasanCount: 0,
    incompleteBinaanCount: 0,
    completeBinaanCount: 0,
    unlinkedRosterCount: 0,
    pendingEnrollCount: 0,
    rosterBreakdown: { unlinked: 0, pending_tpq: 0, not_enrolled: 0, alumni: 0, exited_ypay: 0, linked: 0, total: 0 },
    sppMonthlyRate: YPAY_SPP_MONTHLY_RATE,
    estimatedMonthlySppTotal: 0,
    month: initialReportMonth,
  },
);

const santriList = ref(Array.isArray(cachedSantri) ? cachedSantri : []);
const rosterList = ref(Array.isArray(cachedRoster) ? cachedRoster : []);
const monthlyReport = ref(cachedReport || null);

// Tab 1 filters
const santriFilter = ref("all");
const onlyIncomplete = ref(false);
const onlyActive = ref(true);
const santriSearch = ref("");

// Tab 2 month
const reportMonth = ref(initialReportMonth);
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
  requestEnroll: false,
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
    { id: "pending_tpq", label: "Menunggu ACC", count: list.filter((r) => r.status === "pending_tpq").length },
    { id: "unlinked", label: "Belum Terhubung", count: list.filter((r) => r.status === "unlinked").length },
    { id: "not_enrolled", label: "Belum Mengaji", count: list.filter((r) => r.status === "not_enrolled").length },
    { id: "alumni", label: "Alumni", count: list.filter((r) => r.status === "alumni").length },
    { id: "exited_ypay", label: "Keluar YPAY", count: list.filter((r) => r.status === "exited_ypay").length },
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

function jumpToRoster() {
  activeTab.value = "roster";
  if ((summary.value.pendingEnrollCount || 0) > 0) {
    rosterFilter.value = "pending_tpq";
  }
}

async function loadMyProfile() {
  try {
    const data = await fetchFreshYpay(YPAY_CACHE_KEYS.myProfile, () =>
      api.get("/ypay/my-profile", { cache: false }).then((r) => r.data),
    );
    if (data) myProfile.value = data;
  } catch {
    /* non-fatal */
  }
}

async function loadSummary() {
  const data = await fetchFreshYpay(YPAY_CACHE_KEYS.summary, () =>
    api.get("/ypay/summary", { cache: false }).then((r) => r.data),
  );
  if (data) summary.value = data;
}

async function loadSantri({ silent = false } = {}) {
  if (!silent && !santriList.value.length) loadingSantri.value = true;
  try {
    const data = await fetchFreshYpay(YPAY_CACHE_KEYS.santri, () =>
      api.get("/ypay/santri", { cache: false }).then((r) => (Array.isArray(r.data) ? r.data : [])),
    );
    santriList.value = Array.isArray(data) ? data : [];
  } finally {
    loadingSantri.value = false;
  }
}

async function loadRoster({ silent = false } = {}) {
  if (!silent && !rosterList.value.length) loadingRoster.value = true;
  try {
    const data = await fetchFreshYpay(YPAY_CACHE_KEYS.roster, () =>
      api.get("/ypay/roster", { cache: false }).then((r) => (Array.isArray(r.data) ? r.data : [])),
    );
    rosterList.value = Array.isArray(data) ? data : [];
  } finally {
    loadingRoster.value = false;
  }
}

async function loadMonthlyReport({ silent = false } = {}) {
  const month = reportMonth.value;
  const cached = peekYpay(YPAY_CACHE_KEYS.report(month))?.data || null;
  if (cached) {
    monthlyReport.value = cached;
    loadingReport.value = false;
  } else if (!silent) {
    loadingReport.value = true;
  }
  try {
    const data = await fetchFreshYpay(YPAY_CACHE_KEYS.report(month), () =>
      api.get("/ypay/monthly-report", { params: { month }, cache: false }).then((r) => r.data || null),
    );
    if (reportMonth.value === month) {
      monthlyReport.value = data || null;
    }
  } catch (err) {
    if (!silent && !cached) {
      showError(err.response?.data?.error || "Gagal memuat rekap bulanan YPAY");
    }
  } finally {
    loadingReport.value = false;
  }
}

let prokerWarmed = false;
function warmUpProker2027() {
  if (prokerWarmed || !authStore.token) return;
  prokerWarmed = true;
  const run = () => {
    const headers = { Authorization: `Bearer ${authStore.token}` };
    prefetchYpay(
      YPAY_CACHE_KEYS.prokerOverview,
      () => api.get("/proker-2027/overview", { cache: false, headers }).then((r) => r.data),
      { maxAgeMs: 120 * 1000 },
    );
    prefetchYpay(
      YPAY_CACHE_KEYS.prokerFeedback,
      () =>
        api
          .get("/proker-2027/feedback", { cache: false, headers })
          .then((r) => (Array.isArray(r.data) ? r.data : [])),
      { maxAgeMs: 120 * 1000 },
    );
  };
  if (typeof window !== "undefined" && "requestIdleCallback" in window) {
    window.requestIdleCallback(run, { timeout: 1500 });
  } else {
    setTimeout(run, 400);
  }
}

async function loadAll({ silent = false } = {}) {
  setYpayOwner(uidOf());
  if (!silent) {
    loadingAll.value = true;
    loadError.value = "";
  }
  try {
    await Promise.all([
      loadSummary(),
      loadSantri({ silent }),
      loadRoster({ silent }),
      loadMonthlyReport({ silent }),
      loadMyProfile(),
    ]);
    lastLoadedAt.value = Date.now();
    warmUpProker2027();
  } catch (err) {
    if (!silent && !hasWarmCache) {
      loadError.value = err.response?.data?.error || "Gagal memuat data Sinergi YPAY.";
    }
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
    requestEnroll: false,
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
      payload.status = f.requestEnroll ? "pending_tpq" : f.status;
      if (f.requestEnroll) payload.requestEnroll = true;
      const { data } = await api.post("/ypay/roster", payload);
      success(
        f.requestEnroll
          ? data?.notifiedAdmin
            ? "Pengajuan masuk TPQ dikirim & Admin diberi kabar via WA"
            : "Pengajuan masuk TPQ tersimpan (menunggu ACC Admin)"
          : "Data binaan YPAY ditambahkan ke daftar belum terhubung",
      );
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

/* ---- Modal 4: Own Profile & WA Notification Number ---- */
function openProfileModal() {
  modalError.value = "";
  profileForm.value = {
    displayName: myProfile.value.displayName || authStore.user?.displayName || "",
    phone: myProfile.value.phone || "",
  };
  profileModalOpen.value = true;
}

function closeProfileModal() {
  if (saving.value) return;
  profileModalOpen.value = false;
}

async function submitProfileModal() {
  if (saving.value) return;
  saving.value = true;
  modalError.value = "";
  try {
    const { data } = await api.patch("/ypay/my-profile", {
      displayName: profileForm.value.displayName.trim(),
      phone: profileForm.value.phone.trim(),
    });
    if (data) {
      myProfile.value = data;
      if (authStore.user && data.displayName) {
        authStore.user = { ...authStore.user, displayName: data.displayName, phone: data.phone };
      }
    }
    profileModalOpen.value = false;
    success("Profil & nomor WhatsApp notifikasi berhasil disimpan");
  } catch (err) {
    modalError.value = err.response?.data?.error || "Gagal menyimpan profil.";
  } finally {
    saving.value = false;
  }
}

/* ---- Modal 5: Request Enroll into TPQ ---- */
function openRequestEnrollModal(item) {
  modalError.value = "";
  requestEnrollModal.value = item;
  requestEnrollNote.value = item.requestedEnrollNote || "";
}

function closeRequestEnrollModal() {
  if (saving.value) return;
  requestEnrollModal.value = null;
}

async function submitRequestEnrollModal() {
  if (saving.value || !requestEnrollModal.value) return;
  saving.value = true;
  modalError.value = "";
  try {
    const { data } = await api.post(`/ypay/roster/${requestEnrollModal.value.id}/request-enroll`, {
      note: requestEnrollNote.value.trim(),
    });
    requestEnrollModal.value = null;
    success(
      data?.notifiedAdmin
        ? "Pengajuan terkirim & notifikasi WA dikirim ke Admin TPQ"
        : "Pengajuan masuk TPQ tersimpan (menunggu ACC Admin)",
    );
    await Promise.all([loadSummary(), loadRoster()]);
  } catch (err) {
    modalError.value = err.response?.data?.error || "Gagal mengirim pengajuan.";
  } finally {
    saving.value = false;
  }
}

/* ---- Modal 6: Admin Approve & Enroll ---- */
function openApproveModal(item) {
  modalError.value = "";
  approveModal.value = item;
  approveForm.value = {
    name: item.name || "",
    currentClassId: "1",
  };
}

function closeApproveModal() {
  if (saving.value) return;
  approveModal.value = null;
}

async function submitApproveModal() {
  if (saving.value || !approveModal.value) return;
  saving.value = true;
  modalError.value = "";
  try {
    const { data } = await api.post(`/ypay/roster/${approveModal.value.id}/approve-enroll`, {
      name: approveForm.value.name.trim(),
      currentClassId: approveForm.value.currentClassId,
    });
    approveModal.value = null;
    const ni = data?.santri?.nomorInduk ? ` (No. Induk ${data.santri.nomorInduk})` : "";
    success(
      data?.notifiedOperator
        ? `Santri resmi terdaftar${ni} & notifikasi WA dikirim ke Operator YPAY`
        : `Santri resmi terdaftar${ni} di TPQ Amanah`,
    );
    await Promise.all([loadSummary(), loadSantri(), loadRoster(), loadMonthlyReport()]);
  } catch (err) {
    modalError.value = err.response?.data?.error || "Gagal menyetujui pengajuan.";
  } finally {
    saving.value = false;
  }
}

/* ---- Modal 7: Admin Reject / Return ---- */
function openRejectModal(item) {
  modalError.value = "";
  rejectModal.value = item;
  rejectReason.value = "";
}

function closeRejectModal() {
  if (saving.value) return;
  rejectModal.value = null;
}

async function submitRejectModal() {
  if (saving.value || !rejectModal.value) return;
  saving.value = true;
  modalError.value = "";
  try {
    const { data } = await api.post(`/ypay/roster/${rejectModal.value.id}/reject-enroll`, {
      reason: rejectReason.value.trim(),
    });
    rejectModal.value = null;
    success(
      data?.notifiedOperator
        ? "Pengajuan dikembalikan & Operator YPAY diberi kabar via WA"
        : "Pengajuan dikembalikan ke daftar Belum Mengaji",
    );
    await Promise.all([loadSummary(), loadRoster()]);
  } catch (err) {
    modalError.value = err.response?.data?.error || "Gagal mengembalikan pengajuan.";
  } finally {
    saving.value = false;
  }
}

/* ---- Safe Delete Roster (non-linked only) & Admin-only Unlink ---- */
async function handleDeleteRoster(item) {
  if (!item || saving.value) return;
  const ok = await confirm(
    `Data "${item.name}" akan dihapus permanen dari daftar binaan YPAY belum terhubung. Data santri aktif di TPQ tidak terpengaruh.`,
    {
      title: "Hapus Data Binaan?",
      type: "danger",
      confirmText: "Ya, Hapus",
      cancelText: "Batal",
    },
  );
  if (!ok) return;
  try {
    await api.delete(`/ypay/roster/${item.id}`);
    success(`Data "${item.name}" berhasil dihapus`);
    await Promise.all([loadSummary(), loadRoster()]);
  } catch (err) {
    showError(err.response?.data?.error || "Gagal menghapus data.");
  }
}

async function handleUnlinkRoster(item) {
  if (!item || !isAdmin.value || saving.value) return;
  const ok = await confirm(
    `Putus tautan "${item.name}" dari santri TPQ "${item.linkedSantriName || "-"}"? Santri tersebut akan dikembalikan menjadi Reguler (SPP Mandiri) tanpa menghapus riwayat absen/rapor TPQ, dan data di daftar YPAY kembali menjadi Belum Terhubung.`,
    {
      title: "Putus Tautan YPAY?",
      type: "danger",
      confirmText: "Ya, Putus Tautan",
      cancelText: "Batal",
    },
  );
  if (!ok) return;
  try {
    await api.post(`/ypay/roster/${item.id}/unlink`, { revertToReguler: true });
    success(`Tautan "${item.name}" berhasil diputus`);
    await Promise.all([loadSummary(), loadSantri(), loadRoster(), loadMonthlyReport()]);
  } catch (err) {
    showError(err.response?.data?.error || "Gagal memutus tautan.");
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

onMounted(() => loadAll({ silent: hasWarmCache }));

onActivated(() => {
  if (initialLoading.value) return;
  if (Date.now() - lastLoadedAt.value < 20_000) return;
  loadAll({ silent: true });
});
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

.ypay-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 10px;
}

.ypay-sync {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.74rem;
  font-weight: 700;
  color: #065f46;
  background: #ecfdf5;
  border: 1px solid rgba(6, 95, 70, 0.16);
  padding: 2px 9px;
  border-radius: 999px;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}

.ypay-sync.is-on {
  opacity: 1;
}

.ypay-sync-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #10b981;
  animation: ypay-pulse 1.1s ease-in-out infinite;
}

@keyframes ypay-pulse {
  0%, 100% { opacity: 0.4; transform: scale(0.85); }
  50% { opacity: 1; transform: scale(1.1); }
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

.ypay-tab-top {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.ypay-tab-ico {
  flex-shrink: 0;
}

.ypay-tab-count.is-alert {
  background: #fef3c7;
  color: #9a3412;
}

.ypay-tab.is-active .ypay-tab-count.is-alert {
  background: rgba(254, 243, 199, 0.28);
  color: #fef3c7;
}

/* Clean Unified Toolbar (replaces multi-row chip sprawl) */
.ypay-toolbar {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 14px;
}

.ypay-toolbar-main {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.ypay-roster-controls {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-shrink: 0;
}

.ypay-toggles {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.ypay-toggle-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid rgba(10, 92, 64, 0.16);
  background: #f6faf8;
  font-size: 0.81rem;
  font-weight: 600;
  color: #2d473b;
  cursor: pointer;
  user-select: none;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.ypay-toggle-pill.is-on {
  background: #ecfdf5;
  border-color: rgba(6, 95, 70, 0.35);
  color: #064e3b;
}

.ypay-search-box {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1 1 240px;
  min-width: 0;
}

.ypay-search-ico {
  position: absolute;
  left: 12px;
  color: #6b8176;
  pointer-events: none;
}

.ypay-search-input {
  padding-left: 36px !important;
  padding-right: 34px !important;
  width: 100%;
}

.ypay-select-wrap {
  position: relative;
  display: flex;
  align-items: center;
  min-width: 190px;
}

.ypay-filter-ico {
  position: absolute;
  left: 11px;
  color: #4f6b5d;
  pointer-events: none;
}

.ypay-filter-select {
  padding-left: 32px !important;
  font-weight: 600;
  color: #163026;
  background-color: #f8fbf9;
}

.ypay-pending-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  padding: 9px 14px;
  border-radius: 12px;
  border: 1px solid rgba(217, 119, 6, 0.38);
  background: #fffbeb;
  color: #92400e;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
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

.ypay-biodata-phones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}

.ypay-biodata-phones-label {
  font-size: 0.74rem;
  color: #5b7267;
  width: 100%;
}

.ypay-phone-chip.is-biodata {
  background: #f1f5f9;
  border-color: #cbd5e1;
  color: #334155;
  font-weight: 600;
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

.ypay-badge.is-roster-pending_tpq {
  background: #ffedd5;
  color: #c2410c;
  border: 1px solid rgba(194, 65, 12, 0.25);
}

.ypay-profile-btn {
  position: relative;
}

.ypay-profile-btn.is-needs-wa {
  border-color: rgba(217, 119, 6, 0.45);
  background: #fffbeb;
  color: #92400e;
}

.ypay-dot-warn {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #d97706;
}

.ypay-enroll-check {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 11px 13px;
  border-radius: 12px;
  background: #f0fdf4;
  border: 1px solid rgba(6, 95, 70, 0.2);
  cursor: pointer;
}

.ypay-enroll-check input {
  margin-top: 3px;
}

.ypay-enroll-check span {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 0.85rem;
  color: #053827;
}

.ypay-enroll-check small {
  font-size: 0.77rem;
  color: #4b6358;
}

.ypay-info-box {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 10px 12px;
  margin-bottom: 12px;
  border-radius: 12px;
  background: #fffbeb;
  border: 1px solid rgba(217, 119, 6, 0.3);
  font-size: 0.84rem;
  color: #78350f;
}

.ypay-badge.is-roster-not_enrolled {
  background: #f3f4f6;
  color: #4b5563;
}

.ypay-badge.is-roster-alumni {
  background: #e0e7ff;
  color: #3730a3;
}

.ypay-badge.is-roster-exited_ypay {
  background: #fee2e2;
  color: #991b1b;
}

.ypay-btn-danger {
  background: #fef2f2;
  border: 1px solid rgba(185, 28, 28, 0.24);
  color: #b91c1c;
}

.ypay-btn-danger:hover:not(:disabled) {
  background: #fee2e2;
  border-color: rgba(185, 28, 28, 0.45);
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
  font-size: 0.9rem;
}

/* Zero-scroll compact Report Table */
.ypay-report-table-wrap {
  overflow-x: visible;
}

.ypay-report-table th,
.ypay-report-table td {
  padding: 10px 8px;
  vertical-align: middle;
}

.ypay-rcol-no {
  width: 38px;
}

.ypay-rcol-cat {
  width: 132px;
}

.ypay-rcol-att {
  width: 40px;
  padding-left: 5px !important;
  padding-right: 5px !important;
}

.ypay-rcol-tot {
  width: 48px;
  padding-left: 6px !important;
  padding-right: 8px !important;
}

.ypay-rcol-spp {
  width: 112px;
}

.ypay-report-sub {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  margin-top: 2px;
}

.ypay-report-cat {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
}

.ypay-bio-mini {
  font-size: 0.72rem;
  font-weight: 600;
}

.ypay-bio-mini.is-ok {
  color: #15803d;
}

.ypay-bio-mini.is-warn {
  color: #b45309;
}

.is-alfa-warn {
  color: #b91c1c;
  font-weight: 700;
}

.ypay-spp-pill {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  background: #ecfdf5;
  border: 1px solid rgba(6, 95, 70, 0.22);
  color: #065f46;
  font-size: 0.84rem;
  font-weight: 800;
  white-space: nowrap;
}

.ypay-grand-spp {
  color: #064e3b;
  font-size: 0.96rem;
}

.ypay-mcard-spp-box {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 1px;
  padding: 5px 10px;
  border-radius: 10px;
  background: #ecfdf5;
  border: 1px solid rgba(6, 95, 70, 0.2);
  flex-shrink: 0;
}

.ypay-mcard-spp-lbl {
  font-size: 0.65rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #047857;
}

@media (max-width: 960px) {
  .ypay-report-table th,
  .ypay-report-table td {
    padding: 8px 6px;
    font-size: 0.82rem;
  }

  .ypay-rcol-cat {
    width: 112px;
  }

  .ypay-rcol-spp {
    width: 96px;
  }

  .ypay-spp-pill {
    padding: 3px 8px;
    font-size: 0.78rem;
  }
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

  .ypay-toolbar-main {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }

  .ypay-search-box {
    flex: 0 0 auto;
    width: 100%;
  }

  .ypay-select-wrap {
    width: 100%;
    min-width: 0;
  }

  .ypay-roster-controls {
    display: grid;
    grid-template-columns: 1fr auto;
    width: 100%;
    gap: 8px;
  }

  .ypay-add-btn {
    white-space: nowrap;
    padding: 0 14px;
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
    min-width: 40px;
    min-height: 40px;
    padding: 0;
    justify-content: center;
  }

  .ypay-profile-btn {
    min-height: 40px;
    padding: 0 10px;
    font-size: 0.8rem;
  }

  .ypay-tabs {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 4px;
    padding: 4px;
    border-bottom: none;
    background: #ffffff;
    border: 1px solid rgba(10, 92, 64, 0.14);
    border-radius: 14px;
    box-shadow: 0 2px 8px -6px rgba(3, 41, 29, 0.18);
  }

  .ypay-tab {
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 8px 4px;
    font-size: 0.74rem;
    gap: 3px;
    border-radius: 10px;
    text-align: center;
    border: none;
    white-space: nowrap;
  }

  .ypay-tab-count {
    font-size: 0.68rem;
    padding: 1px 6px;
  }

  .ypay-tab-full {
    display: none;
  }

  .ypay-tab-short {
    display: inline;
  }

  .ypay-toggle-pill {
    font-size: 0.76rem;
    padding: 5px 10px;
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

  .ypay-spp-pill {
    padding: 0 !important;
    border: none !important;
    background: transparent !important;
    color: #000000 !important;
    font-size: 8.2pt !important;
    font-weight: 800;
  }

  .ypay-report-sub {
    font-size: 7pt !important;
    color: #334155 !important;
    gap: 4px;
  }

  .ypay-jilid-pill {
    padding: 0 4px !important;
    font-size: 7pt !important;
    border: 1px solid #cbd5e1;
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
