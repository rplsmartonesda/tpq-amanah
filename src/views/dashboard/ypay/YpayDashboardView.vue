<template>
  <div class="pp ypay-page">
    <header class="pp-head ypay-no-print">
      <div>
        <h1>Sinergi YPAY Amanah Sejahtera</h1>
        <p>
          Sinkronisasi data anak binaan YPAY (Yatim &amp; Dhuafa') dengan santri TPQ Amanah, pemantauan kelengkapan biodata, daftar binaan belum terhubung, dan rekap SPP kolektif bulanan.
        </p>
      </div>
      <div class="ypay-head-actions">
        <button type="button" class="pp-btn pp-btn-ghost" :disabled="loadingAll" @click="loadAll">
          {{ loadingAll ? "Memuat…" : "Muat Ulang" }}
        </button>
      </div>
    </header>

    <p v-if="loadError" class="pp-note is-danger ypay-no-print" role="alert">{{ loadError }}</p>

    <!-- KPI Cards -->
    <section class="ypay-kpi-grid ypay-no-print" aria-label="Ringkasan sinergi YPAY">
      <article class="ypay-kpi">
        <span class="ypay-kpi-label">Binaan YPAY Aktif di TPQ</span>
        <strong class="ypay-kpi-value">{{ summary.totalBinaanAktif }}</strong>
        <span class="ypay-kpi-sub">
          {{ summary.breakdown.yatim_ypay }} Yatim · {{ summary.breakdown.dhuafa_ypay }} Dhuafa' (dari {{ summary.totalActiveSantri }} santri aktif)
        </span>
      </article>

      <button type="button" class="ypay-kpi ypay-kpi-btn" :class="{ 'is-warn': summary.incompleteBinaanCount > 0 }" @click="jumpToIncomplete">
        <span class="ypay-kpi-label">Biodata Belum Lengkap</span>
        <strong class="ypay-kpi-value">{{ summary.incompleteBinaanCount }}</strong>
        <span class="ypay-kpi-sub">
          {{ summary.incompleteBinaanCount > 0 ? "Prioritas dilengkapi (WA / TTL / Ortu) →" : "Seluruh binaan aktif lengkap ✓" }}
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
        <span class="ypay-kpi-label">Estimasi SPP Kolektif ({{ summary.month || reportMonth }})</span>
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
        Sinkronisasi Santri TPQ
        <span class="ypay-tab-count">{{ santriList.length }}</span>
      </button>
      <button
        type="button"
        role="tab"
        class="ypay-tab"
        :aria-selected="activeTab === 'report'"
        :class="{ 'is-active': activeTab === 'report' }"
        @click="activeTab = 'report'"
      >
        Rekap Kehadiran &amp; SPP Bulanan
      </button>
      <button
        type="button"
        role="tab"
        class="ypay-tab"
        :aria-selected="activeTab === 'roster'"
        :class="{ 'is-active': activeTab === 'roster' }"
        @click="activeTab = 'roster'"
      >
        Anak YPAY Belum Terhubung
        <span class="ypay-tab-count">{{ summary.unlinkedRosterCount }}</span>
      </button>
    </nav>

    <!-- ============================================================ -->
    <!-- TAB 1: Sinkronisasi Santri TPQ & Kelengkapan Data            -->
    <!-- ============================================================ -->
    <section v-if="activeTab === 'santri'" class="ypay-panel" aria-label="Sinkronisasi Santri TPQ">
      <div class="pp-tools ypay-tools">
        <div class="pp-chips" role="group" aria-label="Filter kategori binaan">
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
          <label class="ypay-toggle">
            <input v-model="onlyIncomplete" type="checkbox" />
            <span>Biodata Belum Lengkap</span>
          </label>
          <label class="ypay-toggle">
            <input v-model="onlyActive" type="checkbox" />
            <span>Hanya Aktif</span>
          </label>
          <label class="pp-search">
            <span class="sr-only">Cari santri</span>
            <input
              v-model="santriSearch"
              class="pp-input"
              type="search"
              placeholder="Cari nama, No. Induk, ortu…"
            />
          </label>
        </div>
      </div>

      <p v-if="loadingSantri" class="pp-empty">Memuat daftar santri TPQ…</p>
      <p v-else-if="!filteredSantri.length" class="pp-empty">Tidak ada santri yang sesuai filter saat ini.</p>

      <div v-else class="ypay-table-wrap">
        <table class="ypay-table">
          <thead>
            <tr>
              <th>Santri</th>
              <th>Jilid</th>
              <th>Kategori &amp; SPP</th>
              <th>Kelengkapan Biodata</th>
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
                    {{ s.nomorInduk }}
                    <template v-if="s.status !== 'aktif'"> · <em class="ypay-inactive">{{ s.status }}</em></template>
                  </span>
                </div>
              </td>
              <td>{{ s.classLabel }}</td>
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
                <button type="button" class="pp-btn pp-btn-ghost ypay-btn-sm" @click="openEditSantri(s)">
                  Edit / Lengkapi
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- ============================================================ -->
    <!-- TAB 2: Rekap Kehadiran & SPP Kolektif Bulanan                -->
    <!-- ============================================================ -->
    <section v-if="activeTab === 'report'" class="ypay-panel" aria-label="Rekap Kehadiran dan SPP Kolektif Bulanan">
      <!-- Print-only header -->
      <div class="ypay-print-head">
        <h2>REKAP KEHADIRAN &amp; TAGIHAN SPP KOLEKTIF BINAAN YPAY</h2>
        <p>TPQ Amanah Sawotratap · Sinergi YPAY Amanah Sejahtera · Periode {{ reportMonth }}</p>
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
          <button type="button" class="pp-btn pp-btn-ghost" :disabled="downloadingCsv || loadingReport" @click="downloadCsv">
            {{ downloadingCsv ? "Mengunduh…" : "Unduh CSV (Excel)" }}
          </button>
          <button type="button" class="pp-btn pp-btn-primary" :disabled="loadingReport" @click="printReport">
            Cetak / Print-Friendly
          </button>
        </div>
      </div>

      <div v-if="monthlyReport" class="ypay-report-summary">
        <div><span>Total Binaan Aktif</span><strong>{{ monthlyReport.totals.totalBinaanAktif }} santri</strong></div>
        <div><span>Ditanggung Yayasan</span><strong>{{ monthlyReport.totals.totalSppYayasan }} santri</strong></div>
        <div><span>Tarif SPP Bulanan</span><strong>{{ formatRupiah(monthlyReport.sppMonthlyRate) }}</strong></div>
        <div class="is-highlight">
          <span>Grand Total Tagihan YPAY</span>
          <strong>{{ formatRupiah(monthlyReport.totals.grandTotalSpp) }}</strong>
        </div>
      </div>

      <p v-if="loadingReport" class="pp-empty">Memuat rekap bulanan…</p>
      <p v-else-if="!monthlyReport?.rows?.length" class="pp-empty">
        Belum ada santri aktif berstatus binaan YPAY untuk periode {{ reportMonth }}.
      </p>

      <div v-else class="ypay-table-wrap">
        <table class="ypay-table ypay-report-table">
          <thead>
            <tr>
              <th>No</th>
              <th>No. Induk</th>
              <th>Nama Santri</th>
              <th>Jilid</th>
              <th>Kategori</th>
              <th>Biodata</th>
              <th class="is-num">H</th>
              <th class="is-num">I</th>
              <th class="is-num">S</th>
              <th class="is-num">A</th>
              <th class="is-num">SPP Bulanan</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(r, idx) in monthlyReport.rows" :key="r.id">
              <td>{{ idx + 1 }}</td>
              <td><span class="ypay-mono">{{ r.nomorInduk }}</span></td>
              <td><strong>{{ r.name }}</strong></td>
              <td>{{ r.classLabel }}</td>
              <td>
                <span class="ypay-badge" :class="`is-${r.binaanStatus}`">{{ binaanLabel(r.binaanStatus) }}</span>
              </td>
              <td>
                <span class="ypay-badge" :class="r.dynamicDataStatus === 'complete' ? 'is-ok' : 'is-warn'">
                  {{ r.dynamicDataStatus === "complete" ? "Lengkap" : "Belum Lengkap" }}
                </span>
              </td>
              <td class="is-num">{{ r.attendance.hadir }}</td>
              <td class="is-num">{{ r.attendance.izin }}</td>
              <td class="is-num">{{ r.attendance.sakit }}</td>
              <td class="is-num">{{ r.attendance.alfa }}</td>
              <td class="is-num"><strong>{{ formatRupiah(r.sppAmount) }}</strong></td>
            </tr>
          </tbody>
          <tfoot>
            <tr class="ypay-grand-row">
              <td colspan="6"><strong>GRAND TOTAL TAGIHAN KOLEKTIF YPAY ({{ monthlyReport.month }})</strong></td>
              <td class="is-num"><strong>{{ monthlyReport.totals.attendance.hadir }}</strong></td>
              <td class="is-num"><strong>{{ monthlyReport.totals.attendance.izin }}</strong></td>
              <td class="is-num"><strong>{{ monthlyReport.totals.attendance.sakit }}</strong></td>
              <td class="is-num"><strong>{{ monthlyReport.totals.attendance.alfa }}</strong></td>
              <td class="is-num"><strong>{{ formatRupiah(monthlyReport.totals.grandTotalSpp) }}</strong></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>

    <!-- ============================================================ -->
    <!-- TAB 3: Daftar Anak YPAY Belum Terhubung ke TPQ (ypay_roster) -->
    <!-- ============================================================ -->
    <section v-if="activeTab === 'roster'" class="ypay-panel" aria-label="Daftar Anak YPAY Belum Terhubung ke TPQ">
      <div class="pp-tools ypay-tools">
        <div class="pp-chips" role="group" aria-label="Filter status roster YPAY">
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

        <div class="ypay-tools-right">
          <label class="pp-search">
            <span class="sr-only">Cari anak binaan YPAY</span>
            <input
              v-model="rosterSearch"
              class="pp-input"
              type="search"
              placeholder="Cari nama atau orang tua…"
            />
          </label>
          <button type="button" class="pp-btn pp-btn-primary" @click="openCreateRoster">
            + Tambah Data Binaan YPAY
          </button>
        </div>
      </div>

      <p v-if="loadingRoster" class="pp-empty">Memuat daftar binaan YPAY belum terhubung…</p>
      <p v-else-if="!filteredRoster.length" class="pp-empty">
        Belum ada data pada daftar binaan YPAY yang sesuai filter.
      </p>

      <div v-else class="ypay-table-wrap">
        <table class="ypay-table">
          <thead>
            <tr>
              <th>Nama Anak Binaan</th>
              <th>Kategori</th>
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
                  <span v-if="item.sourceNo" class="ypay-sub">No. Urut YPAY #{{ item.sourceNo }}</span>
                </div>
              </td>
              <td>
                <span class="ypay-badge" :class="`is-${item.binaanStatus}`">{{ binaanLabel(item.binaanStatus) }}</span>
              </td>
              <td>
                <span class="ypay-badge" :class="`is-roster-${item.status}`">{{ rosterStatusLabel(item.status) }}</span>
                <div v-if="item.status === 'linked' && item.linkedSantriName" class="ypay-sub">
                  → {{ item.linkedSantriName }}
                </div>
              </td>
              <td>
                <div class="ypay-cell-main">
                  <span>{{ item.parentName || "Orang tua belum tercatat" }}</span>
                  <span class="ypay-sub">
                    {{ item.phoneMasked && item.phoneMasked !== "-" ? item.phoneMasked : "No. WA kosong" }}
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
                    Hubungkan ke TPQ
                  </button>
                  <button type="button" class="pp-btn pp-btn-ghost ypay-btn-sm" @click="openEditRoster(item)">
                    Edit
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- ============================================================ -->
    <!-- MODAL 1: Edit / Lengkapi Data Santri TPQ                     -->
    <!-- ============================================================ -->
    <Teleport to="body">
      <div v-if="santriModal" class="pp-overlay" @click.self="closeSantriModal" @keydown.esc="closeSantriModal">
        <form class="pp-sheet" role="dialog" aria-modal="true" aria-labelledby="ypay-santri-title" @submit.prevent="submitSantriModal">
          <span class="pp-grab" aria-hidden="true"></span>
          <div class="pp-sheet-head">
            <div>
              <h3 id="ypay-santri-title">Edit / Lengkapi Data Binaan</h3>
              <p>{{ santriModal.name }} · {{ santriModal.nomorInduk }} · {{ santriModal.classLabel }}</p>
            </div>
            <button type="button" class="pp-close" aria-label="Tutup" @click="closeSantriModal">✕</button>
          </div>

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
              <label for="ys-birthplace" class="pp-label">Tempat Lahir</label>
              <input id="ys-birthplace" v-model="santriForm.birthPlace" type="text" class="pp-input" placeholder="Contoh: Sidoarjo" />
            </div>

            <div class="pp-field">
              <label for="ys-birthdate" class="pp-label">Tanggal Lahir</label>
              <input id="ys-birthdate" v-model="santriForm.birthDate" type="date" class="pp-input" />
            </div>

            <div class="pp-field">
              <label for="ys-parent" class="pp-label">Nama Orang Tua / Wali</label>
              <input id="ys-parent" v-model="santriForm.parentName" type="text" class="pp-input" placeholder="Nama Ibu / Ayah / Wali" />
            </div>

            <div class="pp-field">
              <label for="ys-phone" class="pp-label">No. WA Wali (Tambah / Tautkan)</label>
              <input id="ys-phone" v-model="santriForm.phone" type="tel" class="pp-input" placeholder="08xxxxxxxxxx (opsional)" />
              <p class="pp-help">
                {{ santriModal.guardianPhonesMasked?.length ? `WA tertaut saat ini: ${santriModal.guardianPhonesMasked.join(", ")}` : "Belum ada WA wali tertaut. Nomor sama otomatis terhubung ke kakak-beradik." }}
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

          <div class="pp-sheet-actions">
            <button type="button" class="pp-btn pp-btn-ghost" :disabled="saving" @click="closeSantriModal">Batal</button>
            <button type="submit" class="pp-btn pp-btn-primary" :disabled="saving">
              {{ saving ? "Menyimpan…" : "Simpan Perubahan" }}
            </button>
          </div>
        </form>
      </div>
    </Teleport>

    <!-- ============================================================ -->
    <!-- MODAL 2: Tambah / Edit Entri Roster YPAY                     -->
    <!-- ============================================================ -->
    <Teleport to="body">
      <div v-if="rosterModal" class="pp-overlay" @click.self="closeRosterModal" @keydown.esc="closeRosterModal">
        <form class="pp-sheet" role="dialog" aria-modal="true" aria-labelledby="ypay-roster-title" @submit.prevent="submitRosterModal">
          <span class="pp-grab" aria-hidden="true"></span>
          <div class="pp-sheet-head">
            <div>
              <h3 id="ypay-roster-title">{{ rosterModal.mode === "create" ? "Tambah Data Binaan YPAY" : "Edit Data Binaan YPAY" }}</h3>
              <p>Anak binaan YPAY yang belum masuk atau belum terhubung ke data santri TPQ.</p>
            </div>
            <button type="button" class="pp-close" aria-label="Tutup" @click="closeRosterModal">✕</button>
          </div>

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
                <option value="unlinked">Belum Terhubung (Perlu Cek)</option>
                <option value="not_enrolled">Belum Mengaji di TPQ</option>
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
              <textarea id="yr-notes" v-model="rosterForm.notes" class="pp-input" rows="2" maxlength="500"></textarea>
            </div>
          </div>

          <p v-if="modalError" class="pp-error" role="alert">{{ modalError }}</p>

          <div class="pp-sheet-actions">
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
        <form class="pp-sheet" role="dialog" aria-modal="true" aria-labelledby="ypay-link-title" @submit.prevent="submitLinkModal">
          <span class="pp-grab" aria-hidden="true"></span>
          <div class="pp-sheet-head">
            <div>
              <h3 id="ypay-link-title">Hubungkan ke Santri TPQ</h3>
              <p>Menautkan <strong>{{ linkModal.name }}</strong> ({{ binaanLabel(linkModal.binaanStatus) }}) ke santri TPQ aktif.</p>
            </div>
            <button type="button" class="pp-close" aria-label="Tutup" @click="closeLinkModal">✕</button>
          </div>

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

          <div class="pp-sheet-actions">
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
import { useToast } from "@/composables/useToast";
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
const loadingAll = ref(false);
const loadingSantri = ref(false);
const loadingReport = ref(false);
const loadingRoster = ref(false);
const downloadingCsv = ref(false);
const loadError = ref("");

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

    await api.patch(`/ypay/santri/${santriModal.value.id}`, payload);
    santriModal.value = null;
    success("Data binaan santri berhasil diperbarui");
    await Promise.all([loadSummary(), loadSantri(), loadMonthlyReport()]);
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

/* ---- CSV Export & Print ---- */
async function downloadCsv() {
  if (downloadingCsv.value) return;
  downloadingCsv.value = true;
  try {
    const response = await api.get("/ypay/monthly-report", {
      params: { month: reportMonth.value, format: "csv" },
      responseType: "blob",
      cache: false,
    });
    const blob = new Blob([response.data], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rekap-ypay-${reportMonth.value}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    success(`Rekap CSV periode ${reportMonth.value} diunduh`);
  } catch (err) {
    showError("Gagal mengunduh file CSV");
  } finally {
    downloadingCsv.value = false;
  }
}

function printReport() {
  window.print();
}

onMounted(loadAll);
</script>

<style src="@/styles/people.css"></style>
<style scoped>
.ypay-page {
  max-width: 1180px;
}

.ypay-head-actions {
  display: flex;
  gap: 8px;
  align-items: center;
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

/* Print-friendly layout */
.ypay-print-head {
  display: none;
}

@media (max-width: 960px) {
  .ypay-kpi-grid,
  .ypay-report-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .ypay-kpi-grid,
  .ypay-report-summary,
  .ypay-form-grid {
    grid-template-columns: 1fr;
  }

  .ypay-panel {
    padding: 12px;
  }
}

@media print {
  .ypay-no-print {
    display: none !important;
  }

  .ypay-print-head {
    display: block;
    margin-bottom: 14px;
    border-bottom: 2px solid #064e3b;
    padding-bottom: 8px;
  }

  .ypay-print-head h2 {
    margin: 0;
    font-size: 1.15rem;
    color: #000000;
  }

  .ypay-print-head p {
    margin: 4px 0 0;
    font-size: 0.86rem;
    color: #333333;
  }

  .ypay-panel {
    border: none;
    padding: 0;
  }

  .ypay-table th,
  .ypay-table td {
    padding: 6px 8px;
    font-size: 0.78rem;
  }
}
</style>
