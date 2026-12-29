<template>
  <div class="savings-detail">
    <div class="page-header">
      <button class="back-btn" @click="router.back()">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M19 12H5M12 5l-7 7 7 7" />
        </svg>
        <span>Kembali</span>
      </button>
      <div class="header-main-row">
        <div class="header-info" v-if="book">
          <div class="title-row">
            <h1>{{ book.title }}</h1>
            <span class="book-badge" :class="book.status">{{
              book.status === "active" ? "Aktif" : "Ditutup"
            }}</span>
            <span
              class="vis-badge-detail"
              :class="visibilityMeta.badgeClass"
              :title="visibilityMeta.shortDesc"
            >
              <svg
                v-if="bookVisibility === 'public'"
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.4"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              <svg
                v-else-if="bookVisibility === 'internal'"
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.4"
              >
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              </svg>
              <svg
                v-else
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.4"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              {{ visibilityMeta.label }}
            </span>
            <span class="type-badge-detail">{{ bookTypeCopy.shortLabel }}</span>
            <span
              v-if="bookTargetAmount"
              class="target-badge-detail"
              title="Target iuran per orang pada buku ini"
            >
              Target: Rp {{ formatCurrency(bookTargetAmount) }}
            </span>
          </div>
          <p v-if="book.description">{{ book.description }}</p>
          <p class="book-meta">
            Dibuat oleh {{ book.createdByName }} &middot;
            {{ formatDate(book.createdAt) }}
          </p>
        </div>
        <div v-if="book" class="header-actions">
          <button
            v-if="bookVisibility === 'public' || canManageBook"
            class="share-trigger-btn"
            type="button"
            @click="openShareModal"
            title="Bagikan Tautan Publik"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            Bagikan
          </button>
          <button
            class="print-trigger-btn"
            type="button"
            @click="openPrintModal"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <polyline points="6 9 6 2 18 2 18 9" />
              <path
                d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"
              />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            Cetak PDF
          </button>
          <!-- Book action menu: hanya owner atau admin -->
          <div v-if="canManageBook" class="book-action-wrap" @click.stop>
            <button
              class="book-action-dots"
              @click="showBookMenu = !showBookMenu"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
              >
                <circle cx="12" cy="5" r="1.5" />
                <circle cx="12" cy="12" r="1.5" />
                <circle cx="12" cy="19" r="1.5" />
              </svg>
            </button>
            <div v-if="showBookMenu" class="book-action-dropdown">
              <button
                class="bad-item"
                @click="
                  openShareModal();
                  showBookMenu = false;
                "
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
                Bagikan Tautan Publik
              </button>
              <button
                class="bad-item"
                @click="
                  openBookEdit();
                  showBookMenu = false;
                "
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path
                    d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
                  />
                  <path
                    d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
                  />
                </svg>
                Edit Buku &amp; Akses
              </button>
              <button
                v-if="book.status === 'active'"
                class="bad-item warning"
                @click="
                  confirmBookClose();
                  showBookMenu = false;
                "
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
                Tutup Buku
              </button>
              <button
                v-else
                class="bad-item success"
                @click="
                  reopenThisBook();
                  showBookMenu = false;
                "
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <polyline points="1 4 1 10 7 10" />
                  <path d="M3.51 15a9 9 0 1 0 .49-4.95" />
                </svg>
                Buka Kembali
              </button>
              <div class="bad-divider"></div>
              <button
                class="bad-item danger"
                @click="
                  confirmBookDelete();
                  showBookMenu = false;
                "
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14H6L5 6" />
                  <path d="M10 11v6M14 11v6" />
                  <path d="M9 6V4h6v2" />
                </svg>
                Hapus Buku
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <PageSkeleton
      v-if="loading"
      :stats="4"
      :rows="8"
      label="Memuat buku tabungan"
    />

    <template v-else-if="bookAccessError">
      <section class="book-unavailable glass-card">
        <div class="unavailable-icon">
          <svg
            width="34"
            height="34"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <rect x="3" y="11" width="18" height="10" rx="2" />
            <path d="M7 11V8a5 5 0 0 1 9.8-1.4" />
            <path d="M18 2l4 4-4 4" />
          </svg>
        </div>
        <div class="unavailable-content">
          <span class="unavailable-eyebrow">{{
            bookAccessError.publicPath
              ? "Buku milik guru lain"
              : "Buku tidak tersedia"
          }}</span>
          <h1>{{ bookAccessError.title }}</h1>
          <p>{{ bookAccessError.message }}</p>
          <div v-if="bookAccessError.ownerName" class="unavailable-owner">
            <span>Pemilik buku</span>
            <strong>{{ bookAccessError.ownerName }}</strong>
          </div>
        </div>
        <div class="unavailable-actions">
          <router-link
            v-if="bookAccessError.publicPath"
            class="btn-save unavailable-public"
            :to="bookAccessError.publicPath"
          >
            Lihat halaman publik
          </router-link>
          <button
            :class="bookAccessError.publicPath ? 'btn-cancel' : 'btn-save'"
            @click="goToSavingsList"
          >
            Kembali ke Tabungan
          </button>
          <button class="btn-cancel" @click="router.back()">Kembali</button>
        </div>
      </section>
    </template>

    <template v-else>
      <!-- Access Mode Banner -->
      <div v-if="isReadOnlyBook" class="access-banner access-banner-readonly">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        <span><strong>Mode Lihat Saja:</strong> Buku ini dikelola oleh {{ book?.createdByName }}. Anda dapat melihat riwayat, ringkasan, dan mengunduh PDF tanpa mengubah data.</span>
      </div>
      <div v-else-if="isSharedCollabBook" class="access-banner access-banner-collab">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
        <span><strong>Buku Bersama TPQ:</strong> Anda dapat mencatat pemasukan &amp; pengeluaran. Nama Anda otomatis tercatat, dan Anda dapat mengedit atau menghapus transaksi yang Anda catat sendiri.</span>
      </div>

      <!-- Summary Cards -->
      <div class="summary-grid">
        <div class="sum-card glass-card">
          <div class="sum-icon icon-members">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div class="sum-info">
            <span class="sum-val tabular-num">{{ summary.length }}</span>
            <span class="sum-label">{{ bookTypeCopy.memberWord }}</span>
          </div>
        </div>

        <div class="sum-card glass-card">
          <div class="sum-icon icon-tx">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <rect x="9" y="2" width="6" height="4" rx="1" />
              <path
                d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"
              />
              <line x1="9" y1="12" x2="15" y2="12" />
              <line x1="9" y1="16" x2="15" y2="16" />
            </svg>
          </div>
          <div class="sum-info">
            <span class="sum-val">{{ transactions.length }}</span>
            <span class="sum-label">Transaksi</span>
          </div>
        </div>

        <div class="sum-card glass-card">
          <div class="sum-icon icon-expense">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <path d="M19 12H5" />
              <path d="M18 6l4 6-4 6" />
            </svg>
          </div>
          <div class="sum-info">
            <span class="sum-val text-expense"
              >Rp {{ formatCurrency(totalExpense) }}</span
            >
            <span class="sum-label">Pengeluaran</span>
          </div>
        </div>

        <div class="sum-card glass-card sum-card-balance">
          <div class="sum-icon icon-balance">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <rect x="2" y="6" width="20" height="12" rx="2" />
              <circle cx="12" cy="12" r="2" />
              <path d="M6 12h.01M18 12h.01" />
            </svg>
          </div>
          <div class="sum-info">
            <span class="sum-val text-balance">{{
              formatLedgerCurrency(totalBalance)
            }}</span>
            <span class="sum-label">Saldo Buku</span>
          </div>
        </div>
      </div>

      <!-- Mobile Segmented View Tabs (< 1024px) -->
      <div
        class="mobile-view-tabs mobile-only"
        style="z-index: 99; position: sticky; top: var(--appbar-h, 0px)"
      >
        <button
          v-if="canRecordBook && book?.status === 'active'"
          type="button"
          class="mobile-tab-btn"
          :class="{ active: mobileView === 'form' }"
          @click="setMobileView('form')"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>Catat</span>
        </button>
        <button
          type="button"
          class="mobile-tab-btn"
          :class="{ active: mobileView === 'history' }"
          @click="setMobileView('history')"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <rect x="9" y="2" width="6" height="4" rx="1" />
            <path
              d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"
            />
            <line x1="9" y1="12" x2="15" y2="12" />
            <line x1="9" y1="16" x2="15" y2="16" />
          </svg>
          <span>Riwayat</span>
          <span class="mobile-tab-count">{{ transactions.length }}</span>
        </button>
        <button
          type="button"
          class="mobile-tab-btn"
          :class="{ active: mobileView === 'members' }"
          @click="setMobileView('members')"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          <span>{{ bookTypeCopy.summaryTabShort }}</span>
          <span class="mobile-tab-count">{{ summary.length }}</span>
        </button>
      </div>

      <!-- Main Layout: 2 Kolom di Desktop (>= 1024px), Tampilan Dinamis di Mobile (< 1024px) -->
      <div
        class="detail-main-layout"
        :class="{
          'form-collapsed': isFormCollapsed || !canRecordBook || book?.status !== 'active',
        }"
      >
        <!-- Side Column: Form Catat Transaksi (only if active and user can record) -->
        <aside
          v-if="canRecordBook && book?.status === 'active'"
          class="layout-side-col"
          :class="{ 'mobile-visible': mobileView === 'form' }"
          style="position: sticky; top: calc(var(--appbar-h, 0px) + 12px)"
        >
          <!-- Collapsed State on Desktop -->
          <div
            v-if="isFormCollapsed"
            class="collapsed-form-card glass-card desktop-only"
            @click="isFormCollapsed = false"
            title="Klik untuk membuka form pencatatan"
          >
            <div class="collapsed-content">
              <div class="collapsed-icon">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </div>
              <span class="collapsed-label">Buka Form Catat</span>
            </div>
          </div>

          <!-- Active Form Card -->
          <div
            v-show="!isFormCollapsed"
            class="add-section glass-card sticky-card"
          >
            <div class="side-col-header">
              <h2>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                <span>Catat Transaksi Baru</span>
              </h2>
              <button
                type="button"
                class="collapse-toggle-btn desktop-only"
                @click="isFormCollapsed = true"
                title="Sembunyikan Form untuk memperluas tabel"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
            </div>

            <!-- Segmented Type Tabs: Pemasukan / Pengeluaran -->
            <div class="transaction-type-tabs">
              <button
                type="button"
                class="type-tab income"
                :class="{ active: newTx.type === 'income' }"
                @click="setTransactionType('income')"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                <span>Pemasukan</span>
              </button>
              <button
                type="button"
                class="type-tab expense"
                :class="{ active: newTx.type === 'expense' }"
                @click="setTransactionType('expense')"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                <span>Pengeluaran</span>
              </button>
            </div>

            <div class="add-form side-form">
              <!-- Pemasukan: Adaptive for General (Kas Umum) vs Santri -->
              <div
                v-if="newTx.type === 'income'"
                class="form-group"
                style="position: relative"
              >
                <!-- General / Kas Umum mode: direct custom input + quick-pick chips -->
                <template v-if="isGeneralBook">
                  <label class="form-label">{{ bookTypeCopy.incomeFieldLabel }}</label>
                  <input
                    v-model="newTx.santriName"
                    type="text"
                    class="form-input"
                    :placeholder="bookTypeCopy.incomePlaceholder"
                    @input="newTx.santriId = ''"
                    autocomplete="off"
                  />
                  <div v-if="summary.length > 0" class="quick-sources-wrap">
                    <span class="quick-sources-label">Pilih cepat dari riwayat:</span>
                    <div class="quick-sources-chips">
                      <button
                        v-for="s in summary.slice(0, 8)"
                        :key="s.santriId"
                        type="button"
                        class="quick-source-chip"
                        :class="{ active: newTx.santriName === s.santriName }"
                        @click="pickQuickSource(s)"
                      >
                        {{ s.santriName }}
                      </button>
                    </div>
                  </div>
                </template>

                <!-- Santri mode: Riwayat dropdown or Search/Manual input -->
                <template v-else>
                  <div class="form-label-row">
                    <label class="mb-0 form-label">{{ bookTypeCopy.incomeFieldLabel }}</label>
                    <div class="santri-input-modes">
                      <button
                        class="mode-btn"
                        :class="{ active: inputMode === 'select' }"
                        @click="
                          inputMode = 'select';
                          resetSantriInput();
                        "
                        type="button"
                      >
                        Riwayat
                      </button>
                      <button
                        class="mode-btn"
                        :class="{ active: inputMode === 'search' }"
                        @click="
                          inputMode = 'search';
                          resetSantriInput();
                        "
                        type="button"
                      >
                        Cari / Ketik
                      </button>
                    </div>
                  </div>

                  <select
                    v-if="inputMode === 'select'"
                    v-model="selectedExistingSantri"
                    class="mt-2 form-input"
                    @change="onSelectExisting"
                  >
                    <option value="">-- Pilih Santri --</option>
                    <option
                      v-for="s in summary"
                      :key="s.santriId"
                      :value="s.santriId"
                    >
                      {{ s.santriName }}
                    </option>
                  </select>

                  <div v-else class="mt-2" style="position: relative">
                    <input
                      v-model="newTx.santriName"
                      type="text"
                      class="form-input"
                      :placeholder="bookTypeCopy.incomePlaceholder"
                      @input="searchSantri"
                      @focus="showSuggestions = true"
                      autocomplete="off"
                    />
                    <div
                      v-if="showSuggestions && suggestions.length"
                      class="suggestions-dropdown"
                    >
                      <div
                        v-for="s in suggestions"
                        :key="s.id"
                        class="suggestion-item"
                        @mousedown.prevent="selectSantri(s)"
                      >
                        {{ s.name }}
                      </div>
                    </div>
                  </div>
                </template>
              </div>

              <div v-else class="form-group">
                <label class="form-label">Keterangan Pengeluaran *</label>
                <input
                  v-model="newTx.description"
                  type="text"
                  class="form-input"
                  :placeholder="bookTypeCopy.expensePlaceholder"
                />
              </div>

              <!-- Amount -->
              <div class="form-group">
                <label class="form-label">{{
                  newTx.type === "expense"
                    ? "Jumlah Pengeluaran (Rp) *"
                    : "Jumlah Pemasukan (Rp) *"
                }}</label>
                <MoneyInput
                  v-model="newTx.amount"
                  input-class="form-input"
                  placeholder="cth: 5.000"
                  :aria-label="
                    newTx.type === 'expense'
                      ? 'Jumlah pengeluaran'
                      : 'Jumlah pemasukan'
                  "
                />
                <div class="quick-amount-chips" role="group" aria-label="Pilih nominal cepat">
                  <button
                    v-for="preset in QUICK_AMOUNT_PRESETS"
                    :key="preset"
                    type="button"
                    class="quick-amt-btn"
                    :class="{ active: Number(newTx.amount) === preset }"
                    @click="newTx.amount = preset"
                  >
                    {{ preset >= 1000 ? `${preset / 1000}rb` : preset }}
                  </button>
                  <button
                    v-if="selectedSantriRemaining > 0"
                    type="button"
                    class="quick-amt-btn quick-amt-payoff"
                    @click="newTx.amount = selectedSantriRemaining"
                  >
                    Lunasi ({{ formatRp(selectedSantriRemaining) }})
                  </button>
                </div>
              </div>

              <!-- Date -->
              <div class="form-group">
                <label class="form-label"
                  >Waktu Transaksi (Jam & Menit) *</label
                >
                <input
                  v-model="newTx.date"
                  type="datetime-local"
                  class="form-input"
                  :max="nowStr"
                />
              </div>

              <!-- Notes -->
              <div class="form-group form-group-notes">
                <label class="form-label">Catatan (Opsional)</label>
                <input
                  v-model="newTx.notes"
                  type="text"
                  class="form-input"
                  :placeholder="
                    newTx.type === 'expense'
                      ? 'cth: Dibayar tunai oleh bendahara'
                      : bookTypeCopy.incomeNotesPlaceholder
                  "
                />
              </div>

              <button
                class="btn-add"
                :class="{ 'btn-expense': newTx.type === 'expense' }"
                @click="addTransaction"
                :disabled="submitting"
              >
                <svg
                  v-if="!submitting"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                >
                  <line
                    v-if="newTx.type === 'income'"
                    x1="12"
                    y1="5"
                    x2="12"
                    y2="19"
                  />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                <span>
                  {{
                    submitting
                      ? "Menyimpan..."
                      : newTx.type === "expense"
                        ? "Simpan Pengeluaran"
                        : "Simpan Pemasukan"
                  }}
                </span>
              </button>

              <!-- Mobile Quick Switch to History -->
              <div
                class="mobile-only quick-history-link"
                v-if="transactions.length > 0"
              >
                <button
                  type="button"
                  class="btn-text-link"
                  @click="setMobileView('history')"
                >
                  Lihat riwayat transaksi ({{ transactions.length }}) &rarr;
                </button>
              </div>
            </div>
          </div>
        </aside>

        <!-- Main Column: Data Workspace (Riwayat & Ringkasan Anggota) -->
        <main
          class="layout-main-col"
          :class="{ 'mobile-visible': mobileView !== 'form' }"
        >
          <div
            v-if="book?.status !== 'active'"
            class="closed-notice glass-card"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              style="vertical-align: middle; margin-right: 6px"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            Buku tabungan ini sudah ditutup. Tidak ada transaksi baru yang dapat
            ditambahkan.
          </div>

          <div class="data-workspace-card glass-card">
            <!-- Workspace Tabs Bar (Riwayat & Anggota) -->
            <div class="ws-tabs-bar">
              <div class="ws-tabs-left">
                <button
                  type="button"
                  class="ws-tab-btn"
                  :class="{ active: activeDataTab === 'history' }"
                  @click="setActiveDataTab('history')"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <rect x="9" y="2" width="6" height="4" rx="1" />
                    <path
                      d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"
                    />
                    <line x1="9" y1="12" x2="15" y2="12" />
                    <line x1="9" y1="16" x2="15" y2="16" />
                  </svg>
                  <span>Riwayat Transaksi</span>
                  <span class="tab-count-badge">{{ transactions.length }}</span>
                </button>

                <button
                  type="button"
                  class="ws-tab-btn"
                  :class="{ active: activeDataTab === 'members' }"
                  @click="setActiveDataTab('members')"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                  <span>{{ bookTypeCopy.summaryTabLabel }}</span>
                  <span class="tab-count-badge">{{ summary.length }}</span>
                </button>
              </div>

              <!-- Quick uncollapse button on desktop if form is collapsed -->
              <div
                v-if="isFormCollapsed && canRecordBook && book?.status === 'active'"
                class="ws-tabs-right desktop-only"
              >
                <button class="uncollapse-btn" @click="isFormCollapsed = false">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.5"
                  >
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  <span>Buka Form Catat</span>
                </button>
              </div>
            </div>

            <!-- Tab Panel 1: Riwayat Transaksi -->
            <div v-if="activeDataTab === 'history'" class="tab-panel">
              <div class="history-controls-row">
                <div class="tx-filter-chips">
                  <button
                    type="button"
                    class="filter-chip"
                    :class="{ active: txFilterType === 'all' }"
                    @click="txFilterType = 'all'"
                  >
                    Semua ({{ transactions.length }})
                  </button>
                  <button
                    type="button"
                    class="filter-chip income-chip"
                    :class="{ active: txFilterType === 'income' }"
                    @click="txFilterType = 'income'"
                  >
                    Pemasukan ({{ incomeTxCount }})
                  </button>
                  <button
                    type="button"
                    class="filter-chip expense-chip"
                    :class="{ active: txFilterType === 'expense' }"
                    @click="txFilterType = 'expense'"
                  >
                    Pengeluaran ({{ expenseTxCount }})
                  </button>
                </div>

                <div class="tx-search-wrap">
                  <svg
                    class="search-icon"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.5"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    v-model="searchTx"
                    type="text"
                    class="search-input"
                    placeholder="Cari transaksi..."
                  />
                  <button
                    v-if="searchTx"
                    type="button"
                    class="clear-search-btn"
                    @click="searchTx = ''"
                    title="Hapus pencarian"
                  >
                    &times;
                  </button>
                </div>
              </div>

              <div v-if="filteredTx.length === 0" class="empty-text">
                <div class="empty-icon-wrap">
                  <svg
                    width="36"
                    height="36"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.5"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="8" y1="12" x2="16" y2="12" />
                  </svg>
                </div>
                <p>
                  {{
                    searchTx
                      ? "Tidak ada transaksi yang cocok dengan pencarian"
                      : "Belum ada riwayat transaksi"
                  }}
                </p>
              </div>

              <div v-else class="tx-list scrollable-tx-list">
                <div
                  v-for="tx in filteredTx"
                  :key="tx.id"
                  class="tx-item"
                  :class="{ expense: isExpenseTransaction(tx) }"
                >
                  <div
                    class="tx-avatar"
                    :class="{ expense: isExpenseTransaction(tx) }"
                  >
                    {{ getTransactionInitial(tx) }}
                  </div>
                  <div class="tx-info">
                    <span class="tx-santri">{{ getTransactionTitle(tx) }}</span>
                    <span class="tx-notes">{{
                      getTransactionSubtitle(tx)
                    }}</span>
                    <span class="tx-meta">
                      {{ formatDateTime(tx.date) }} &middot; dicatat oleh
                      {{ tx.recordedByName || "-" }}
                      <span
                        v-if="tx.recordedBy && tx.recordedBy === authStore.user?.id"
                        class="tx-you-tag"
                      >Anda</span>
                    </span>
                  </div>

                  <div class="tx-right">
                    <span
                      class="tx-amount tabular-num"
                      :class="{ expense: isExpenseTransaction(tx) }"
                    >
                      {{ formatTransactionAmount(tx) }}
                    </span>
                    <div v-if="canModifyTx(tx)" class="tx-actions">
                      <button
                        class="icon-btn edit"
                        @click="openEditTx(tx)"
                        title="Edit"
                      >
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="2"
                        >
                          <path
                            d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
                          />
                          <path
                            d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
                          />
                        </svg>
                      </button>
                      <button
                        class="icon-btn delete"
                        @click="confirmDeleteTx(tx)"
                        title="Hapus"
                      >
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="2"
                        >
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14H6L5 6" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Tab Panel 2: Ringkasan per Santri / Sumber -->
            <div v-else-if="activeDataTab === 'members'" class="tab-panel">
              <div class="members-controls-row">
                <div class="members-top-left">
                  <div class="members-summary-badge">
                    Total {{ bookTypeCopy.memberWord }}: <strong>{{ summary.length }}</strong>
                    <template v-if="bookTargetAmount && summary.length">
                      &middot; <span class="paid-count-text">{{ paidMembersCount }}/{{ summary.length }} Lunas</span>
                    </template>
                  </div>

                  <button
                    v-if="summary.length > 0"
                    type="button"
                    class="members-pdf-btn"
                    @click="openPrintModal({ reportType: 'members', mode: 'all' })"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                      <polyline points="6 9 6 2 18 2 18 9" />
                      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                      <rect x="6" y="14" width="12" height="8" />
                    </svg>
                    <span>PDF Rekap</span>
                  </button>
                </div>

                <div class="tx-search-wrap">
                  <svg
                    class="search-icon"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.5"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    v-model="searchMember"
                    type="text"
                    class="search-input"
                    :placeholder="bookTypeCopy.summarySearchPlaceholder"
                  />
                  <button
                    v-if="searchMember"
                    type="button"
                    class="clear-search-btn"
                    @click="searchMember = ''"
                    title="Hapus pencarian"
                  >
                    &times;
                  </button>
                </div>
              </div>

              <!-- Sort & Target Status Quick Filter Bar -->
              <div v-if="summary.length > 0" class="member-sort-bar">
                <div class="member-sort-chips" role="group" aria-label="Urutkan daftar">
                  <button
                    v-for="opt in MEMBER_SORT_OPTIONS"
                    :key="opt.value"
                    type="button"
                    class="msort-chip"
                    :class="{ active: memberSortBy === opt.value }"
                    @click="memberSortBy = opt.value"
                  >
                    {{ opt.label }}
                  </button>
                </div>

                <div v-if="bookTargetAmount" class="member-status-chips" role="group" aria-label="Filter status target">
                  <button
                    type="button"
                    class="msort-chip"
                    :class="{ active: memberStatusFilter === 'all' }"
                    @click="memberStatusFilter = 'all'"
                  >
                    Semua
                  </button>
                  <button
                    type="button"
                    class="msort-chip is-warn"
                    :class="{ active: memberStatusFilter === 'unpaid' }"
                    @click="memberStatusFilter = 'unpaid'"
                  >
                    Belum Lunas ({{ summary.length - paidMembersCount }})
                  </button>
                  <button
                    type="button"
                    class="msort-chip is-ok"
                    :class="{ active: memberStatusFilter === 'paid' }"
                    @click="memberStatusFilter = 'paid'"
                  >
                    Lunas ({{ paidMembersCount }})
                  </button>
                </div>
              </div>

              <div v-if="filteredSummary.length === 0" class="empty-text">
                <div class="empty-icon-wrap">
                  <svg
                    width="36"
                    height="36"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.5"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="8" y1="12" x2="16" y2="12" />
                  </svg>
                </div>
                <p>
                  {{
                    searchMember || memberStatusFilter !== "all"
                      ? "Tidak ditemukan data yang cocok"
                      : bookTypeCopy.summaryEmptyText
                  }}
                </p>
              </div>

              <template v-else>
                <!-- MOBILE CARD LIST (< 768px): Zero horizontal scroll, full unclipped Rupiah -->
                <div class="member-mobile-list">
                  <button
                    v-for="s in filteredSummary"
                    :key="`mob-${s.santriId}`"
                    type="button"
                    class="member-mobile-card"
                    @click="openMemberDetail(s)"
                  >
                    <div class="mmc-main">
                      <div class="member-avatar">
                        {{ s.santriName ? s.santriName.charAt(0).toUpperCase() : "A" }}
                      </div>
                      <div class="mmc-info">
                        <div class="mmc-name-row">
                          <span class="mmc-name">{{ s.santriName }}</span>
                          <span
                            v-if="s.status?.hasTarget"
                            class="mmc-status-pill"
                            :class="s.status.isPaid ? 'is-paid' : 'is-unpaid'"
                          >
                            {{ s.status.isPaid ? "Lunas" : `Kurang ${formatRp(s.status.remaining)}` }}
                          </span>
                        </div>
                        <span class="mmc-meta">
                          <strong>{{ s.transactionCount }}x</strong> setor &middot; {{ formatDate(s.lastTransaction) }}
                        </span>
                      </div>
                      <div class="mmc-right">
                        <span class="mmc-amount tabular-num">Rp {{ formatCurrency(s.balance) }}</span>
                        <span class="mmc-chevron" aria-hidden="true">›</span>
                      </div>
                    </div>
                    <div v-if="s.status?.hasTarget" class="mmc-progress-track" aria-hidden="true">
                      <span
                        class="mmc-progress-fill"
                        :class="{ 'is-paid': s.status.isPaid }"
                        :style="{ width: `${s.status.percent}%` }"
                      ></span>
                    </div>
                  </button>
                </div>

                <!-- DESKTOP TABLE (>= 768px): Clickable rows open Member Detail Sheet -->
                <div class="santri-table-wrap scrollable-table-wrap member-desktop-table">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>{{ bookTypeCopy.memberWord }}</th>
                        <th>Transaksi</th>
                        <th>{{ bookTypeCopy.summaryTotalLabel }}</th>
                        <th v-if="bookTargetAmount">Status Target</th>
                        <th>{{ bookTypeCopy.summaryLastLabel }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="s in filteredSummary"
                        :key="s.santriId"
                        class="member-row-clickable"
                        role="button"
                        tabindex="0"
                        @click="openMemberDetail(s)"
                        @keydown.enter.prevent="openMemberDetail(s)"
                        @keydown.space.prevent="openMemberDetail(s)"
                      >
                        <td>
                          <div class="member-name-cell">
                            <div class="member-avatar">
                              {{
                                s.santriName
                                  ? s.santriName.charAt(0).toUpperCase()
                                  : "A"
                              }}
                            </div>
                            <span class="santri-name">{{ s.santriName }}</span>
                          </div>
                        </td>
                        <td>
                          <span class="tx-count-pill"
                            >{{ s.transactionCount }}x</span
                          >
                        </td>
                        <td class="amount-cell tabular-num">
                          Rp {{ formatCurrency(s.balance) }}
                        </td>
                        <td v-if="bookTargetAmount">
                          <span
                            class="mmc-status-pill"
                            :class="s.status.isPaid ? 'is-paid' : 'is-unpaid'"
                          >
                            {{ s.status.statusLabel }}
                          </span>
                        </td>
                        <td class="muted">
                          {{ formatDateTime(s.lastTransaction) }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </template>
            </div>
          </div>
        </main>
      </div>
    </template>

    <!-- Edit Tx Modal -->
    <div v-if="editingTx" class="modal-overlay" @click.self="editingTx = null">
      <div class="modal glass-card">
        <div class="modal-header">
          <h3>Edit {{ isEditingExpense ? "Pengeluaran" : "Pemasukan" }}</h3>
          <button class="close-btn" @click="editingTx = null">&times;</button>
        </div>
        <div v-if="isEditingExpense" class="form-group">
          <label class="form-label">Keterangan Pengeluaran</label>
          <input
            v-model="editForm.description"
            type="text"
            class="form-input"
          />
        </div>
        <div v-else class="form-group">
          <label class="form-label">{{ bookTypeCopy.incomeEditLabel }}</label>
          <input
            v-model="editForm.santriName"
            type="text"
            class="form-input"
          />
        </div>
        <div class="form-group">
          <label class="form-label">{{
            isEditingExpense
              ? "Jumlah Pengeluaran (Rp)"
              : "Jumlah Pemasukan (Rp)"
          }}</label>
          <MoneyInput
            v-model="editForm.amount"
            input-class="form-input"
            :aria-label="
              isEditingExpense ? 'Jumlah pengeluaran' : 'Jumlah pemasukan'
            "
          />
        </div>
        <div class="form-group">
          <label class="form-label">Waktu Transaksi</label>
          <input
            v-model="editForm.date"
            type="datetime-local"
            class="form-input"
            :max="nowStr"
          />
        </div>
        <div class="form-group">
          <label class="form-label">Catatan</label>
          <input v-model="editForm.notes" type="text" class="form-input" />
        </div>
        <div class="modal-actions">
          <button class="btn-cancel" @click="editingTx = null">Batal</button>
          <button class="btn-save" @click="saveEditTx" :disabled="saving">
            {{ saving ? "Menyimpan..." : "Simpan" }}
          </button>
        </div>
      </div>
    </div>

    <!-- Delete Tx Confirm -->
    <div
      v-if="deletingTx"
      class="modal-overlay"
      @click.self="deletingTx = null"
    >
      <div class="modal glass-card confirm-modal">
        <div class="confirm-icon danger-icon">
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4h6v2" />
          </svg>
        </div>
        <h3>Hapus Transaksi?</h3>
        <p>
          <strong>{{ getTransactionTitle(deletingTx) }}</strong> sebesar
          <strong>{{
            formatLedgerCurrency(Math.abs(getTxAmount(deletingTx)))
          }}</strong>
          akan dihapus.
        </p>
        <div class="modal-actions">
          <button class="btn-cancel" @click="deletingTx = null">Batal</button>
          <button class="btn-delete" @click="deleteTx" :disabled="saving">
            {{ saving ? "Menghapus..." : "Ya, Hapus" }}
          </button>
        </div>
      </div>
    </div>

    <!-- Book Edit Modal -->
    <div
      v-if="showBookEditModal"
      class="modal-overlay"
      @click.self="showBookEditModal = false"
    >
      <div class="modal glass-card modal-edit-book">
        <div class="modal-header">
          <h3>Edit Buku &amp; Pengaturan Akses</h3>
          <button class="close-btn" @click="showBookEditModal = false">
            &times;
          </button>
        </div>
        <div class="form-group">
          <label class="form-label">Judul *</label>
          <input
            v-model="bookEditForm.title"
            type="text"
            class="form-input"
            maxlength="100"
          />
        </div>
        <div class="form-group">
          <label class="form-label">Deskripsi</label>
          <textarea
            v-model="bookEditForm.description"
            class="form-input"
            rows="2"
          ></textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Jenis Pencatatan</label>
          <div class="detail-choice-grid">
            <button
              v-for="opt in BOOK_TYPE_OPTIONS"
              :key="opt.value"
              type="button"
              class="detail-choice-card"
              :class="{ selected: bookEditForm.bookType === opt.value }"
              @click="bookEditForm.bookType = opt.value"
            >
              <div class="dcc-top">
                <span class="dcc-title">{{ opt.label }}</span>
                <span class="dcc-radio" :class="{ checked: bookEditForm.bookType === opt.value }"></span>
              </div>
              <span class="dcc-desc">{{ opt.desc }}</span>
            </button>
          </div>
        </div>
        <div class="form-group">
          <div class="form-label-row">
            <label class="mb-0 form-label">Target Iuran per Orang (Opsional)</label>
            <button
              v-if="bookEditForm.targetAmount"
              type="button"
              class="clear-target-link"
              @click="bookEditForm.targetAmount = ''"
            >
              Kosongkan
            </button>
          </div>
          <MoneyInput
            v-model="bookEditForm.targetAmount"
            input-class="form-input mt-2"
            placeholder="Kosongkan jika tabungan bebas (cth: 100.000)"
            aria-label="Target iuran per orang"
          />
          <p class="field-helper-hint">
            Jika diisi, sistem otomatis menghitung status Lunas / Kurang di tampilan HP &amp; PDF Rekap.
          </p>
        </div>

        <div class="form-group">
          <label class="form-label">Akses Buku</label>
          <div class="detail-choice-list">
            <button
              v-for="opt in editVisibilityOptions"
              :key="opt.value"
              type="button"
              class="detail-choice-card"
              :class="{ selected: bookEditForm.visibility === opt.value }"
              @click="bookEditForm.visibility = opt.value"
            >
              <div class="dcc-top">
                <span class="dcc-title">{{ opt.label }}</span>
                <span class="dcc-radio" :class="{ checked: bookEditForm.visibility === opt.value }"></span>
              </div>
              <span class="dcc-desc">{{ isAdminCreatedBook(book) ? (opt.adminDesc || opt.desc) : opt.desc }}</span>
            </button>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn-cancel" @click="showBookEditModal = false">
            Batal
          </button>
          <button class="btn-save" @click="saveBookEdit" :disabled="saving">
            {{ saving ? "Menyimpan..." : "Simpan" }}
          </button>
        </div>
      </div>
    </div>

    <!-- Book Close Confirm -->
    <div
      v-if="showBookCloseModal"
      class="modal-overlay"
      @click.self="showBookCloseModal = false"
    >
      <div class="modal glass-card confirm-modal">
        <div class="confirm-icon warning-icon">
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <h3>Tutup Buku?</h3>
        <p>
          Buku "<strong>{{ book?.title }}</strong
          >" akan ditutup. Tidak ada transaksi baru yang bisa ditambahkan, namun
          riwayat tetap tersimpan.
        </p>
        <div class="modal-actions">
          <button class="btn-cancel" @click="showBookCloseModal = false">
            Batal
          </button>
          <button
            class="btn-close-book"
            @click="closeThisBook"
            :disabled="saving"
          >
            {{ saving ? "Menutup..." : "Ya,Tutup" }}
          </button>
        </div>
      </div>
    </div>

    <!-- Book Delete Confirm -->
    <div
      v-if="showBookDeleteModal"
      class="modal-overlay"
      @click.self="showBookDeleteModal = false"
    >
      <div class="modal glass-card confirm-modal">
        <div class="confirm-icon danger-icon">
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4h6v2" />
          </svg>
        </div>
        <h3>Hapus Buku?</h3>
        <p>
          Buku "<strong>{{ book?.title }}</strong
          >" akan dihapus permanen. Hanya buku tanpa transaksi yang bisa
          dihapus.
        </p>
        <div class="modal-actions">
          <button class="btn-cancel" @click="showBookDeleteModal = false">
            Batal
          </button>
          <button class="btn-delete" @click="deleteThisBook" :disabled="saving">
            {{ saving ? "Menghapus..." : "Ya, Hapus" }}
          </button>
        </div>
      </div>
    </div>

    <!-- Member Detail Bottom Sheet (Tap any Santri/Member -> History, +Catat, Copy WA, Single PDF) -->
    <div
      data-draft="off"
      v-if="selectedMember"
      class="modal-overlay member-sheet-overlay"
      @click.self="selectedMember = null"
    >
      <div class="modal glass-card member-detail-modal" role="dialog" aria-modal="true">
        <div class="modal-header member-sheet-head">
          <div class="member-sheet-identity">
            <div class="member-avatar member-avatar-lg">
              {{ selectedMember.santriName ? selectedMember.santriName.charAt(0).toUpperCase() : "A" }}
            </div>
            <div class="member-sheet-title-wrap">
              <h3>{{ selectedMember.santriName }}</h3>
              <p class="member-sheet-sub">
                {{ selectedMember.transactionCount }}x setoran &middot; Terkumpul
                <strong>Rp {{ formatCurrency(selectedMember.balance) }}</strong>
              </p>
            </div>
          </div>
          <button type="button" class="close-btn" aria-label="Tutup" @click="selectedMember = null">
            &times;
          </button>
        </div>

        <div v-if="selectedMemberStatus.hasTarget" class="member-target-box">
          <div class="mtb-row">
            <span>Target: <strong>{{ formatRp(selectedMemberStatus.target) }}</strong></span>
            <span class="mmc-status-pill" :class="selectedMemberStatus.isPaid ? 'is-paid' : 'is-unpaid'">
              {{ selectedMemberStatus.statusLabel }}
            </span>
          </div>
          <div class="mmc-progress-track">
            <span
              class="mmc-progress-fill"
              :class="{ 'is-paid': selectedMemberStatus.isPaid }"
              :style="{ width: `${selectedMemberStatus.percent}%` }"
            ></span>
          </div>
        </div>

        <!-- Quick 1-Tap Actions -->
        <div class="member-sheet-actions">
          <button
            v-if="canRecordBook && book?.status === 'active'"
            type="button"
            class="ms-action-btn is-primary"
            @click="recordDepositForMember(selectedMember)"
          >
            + Catat Setoran
          </button>
          <button
            type="button"
            class="ms-action-btn"
            @click="copyMemberWa(selectedMember)"
          >
            Salin WA
          </button>
          <button
            type="button"
            class="ms-action-btn"
            :disabled="generatingPdf"
            @click="downloadMemberPdf(selectedMember)"
          >
            {{ generatingPdf ? "Membuat..." : "Unduh PDF" }}
          </button>
        </div>

        <div class="member-tx-section">
          <p class="member-tx-heading">
            Riwayat Setoran ({{ selectedMemberTransactions.length }})
          </p>
          <div v-if="selectedMemberTransactions.length === 0" class="member-tx-empty">
            Belum ada rincian setoran tercatat.
          </div>
          <ul v-else class="member-tx-list">
            <li v-for="tx in selectedMemberTransactions" :key="`mtx-${tx.id}`" class="member-tx-row">
              <div class="member-tx-left">
                <span class="member-tx-date">{{ formatDateTime(tx.date || tx.createdAt) }}</span>
                <span v-if="tx.notes" class="member-tx-note">{{ tx.notes }}</span>
                <span v-if="tx.recordedByName" class="member-tx-by">Dicatat oleh {{ tx.recordedByName }}</span>
              </div>
              <span class="member-tx-amt tabular-num">+Rp {{ formatCurrency(Math.abs(getTxAmount(tx))) }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Print Period & Report Type Modal -->
    <div data-draft="off"
      v-if="showPrintModal"
      class="modal-overlay"
      @click.self="showPrintModal = false"
    >
      <div class="modal glass-card print-modal">
        <div class="modal-header">
          <h3>Cetak Laporan PDF</h3>
          <button class="close-btn" @click="showPrintModal = false">
            &times;
          </button>
        </div>

        <div class="form-group">
          <label class="form-label">Jenis Laporan PDF</label>
          <div class="print-type-list">
            <button
              v-for="opt in REPORT_TYPE_OPTIONS"
              :key="opt.value"
              type="button"
              class="print-type-card"
              :class="{ active: printForm.reportType === opt.value }"
              @click="selectPrintReportType(opt.value)"
            >
              <div class="ptc-top">
                <strong>{{ isGeneralBook ? opt.generalLabel : opt.santriLabel }}</strong>
                <span class="dcc-radio" :class="{ checked: printForm.reportType === opt.value }"></span>
              </div>
              <span>{{ opt.desc }}</span>
            </button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Periode Laporan</label>
          <div class="print-option-grid">
            <button
              type="button"
              class="print-option"
              :class="{ active: printForm.mode === 'all' }"
              @click="printForm.mode = 'all'"
            >
              Semua
            </button>
            <button
              type="button"
              class="print-option"
              :class="{ active: printForm.mode === 'month' }"
              @click="printForm.mode = 'month'"
            >
              Per Bulan
            </button>
            <button
              type="button"
              class="print-option"
              :class="{ active: printForm.mode === 'range' }"
              @click="printForm.mode = 'range'"
            >
              Rentang
            </button>
          </div>
        </div>

        <div v-if="printForm.mode === 'month'" class="form-group">
          <label class="form-label">Bulan</label>
          <input v-model="printForm.month" type="month" class="form-input" />
        </div>

        <div v-else-if="printForm.mode === 'range'" class="print-range-grid">
          <div class="form-group">
            <label class="form-label">Dari Tanggal</label>
            <input
              v-model="printForm.startDate"
              type="date"
              class="form-input"
            />
          </div>
          <div class="form-group">
            <label class="form-label">Sampai Tanggal</label>
            <input v-model="printForm.endDate" type="date" class="form-input" />
          </div>
        </div>

        <p v-if="!printRange.isValid" class="print-warning">
          Lengkapi periode laporan dengan tanggal yang benar.
        </p>

        <div class="print-summary-box">
          <div>
            <span>Periode</span>
            <strong>{{ printRange.label }}</strong>
          </div>
          <template v-if="printForm.reportType === 'members'">
            <div>
              <span>Total {{ bookTypeCopy.memberWord }}</span>
              <strong>
                {{ printMemberReport.totalMembers }} orang
                <template v-if="bookTargetAmount"> ({{ printMemberReport.paidCount }} lunas)</template>
              </strong>
            </div>
            <div>
              <span>Jumlah Setoran</span>
              <strong>{{ printMemberReport.totalTxCount }}x setoran</strong>
            </div>
            <div>
              <span>Total Terkumpul</span>
              <strong>{{ formatLedgerCurrency(printMemberReport.totalDeposit) }}</strong>
            </div>
          </template>
          <template v-else>
            <div>
              <span>Saldo Awal</span>
              <strong>{{ formatLedgerCurrency(printOpeningBalance) }}</strong>
            </div>
            <div>
              <span>Transaksi</span>
              <strong>
                {{ selectedPrintTransactions.length }} data
                <template v-if="printForm.reportType === 'complete'">
                  &middot; {{ printMemberReport.totalMembers }} {{ bookTypeCopy.memberWord.toLowerCase() }}
                </template>
              </strong>
            </div>
            <div>
              <span>Saldo Akhir</span>
              <strong>{{ formatLedgerCurrency(printEndingBalance) }}</strong>
            </div>
          </template>
        </div>

        <div class="modal-actions">
          <button class="btn-cancel" @click="showPrintModal = false">
            Batal
          </button>
          <button
            class="btn-save"
            @click="printLedger"
            :disabled="!canPrintLedger || generatingPdf"
          >
            {{ generatingPdf ? "Membuat PDF..." : "Unduh PDF" }}
          </button>
        </div>
      </div>
    </div>

    <!-- Share Public Modal -->
    <div data-draft="off"
      v-if="showShareModal"
      class="modal-overlay"
      @click.self="showShareModal = false"
    >
      <div class="modal glass-card share-modal">
        <div class="modal-header">
          <div class="share-header-title">
            <span class="share-header-icon">🌐</span>
            <h3>Bagikan Tautan Publik</h3>
          </div>
          <button class="close-btn" @click="showShareModal = false">
            &times;
          </button>
        </div>

        <div class="share-modal-body">
          <div v-if="bookVisibility !== 'public'" class="share-warning-box">
            <div class="share-warning-text">
              <strong>Buku Saat Ini Berstatus {{ visibilityMeta.label }}</strong>
              <p>
                Tautan publik hanya bisa dibuka oleh wali santri atau tamu jika
                akses buku diubah ke <strong>Publik</strong>.
              </p>
              <button
                v-if="canManageBook"
                type="button"
                class="btn-enable-publish"
                :disabled="saving"
                @click="enablePublishAndShare"
              >
                {{ saving ? "Mengaktifkan..." : "Ubah ke Publik Sekarang" }}
              </button>
            </div>
          </div>

          <div v-else class="share-success-box">
            <div class="share-status-pill">
              <span class="pulse-dot"></span>
              <span>Status: Publik (Dapat Diakses Siapa Saja Tanpa Login)</span>
            </div>

            <div class="form-group" style="margin-top: 0.85rem">
              <label class="form-label">Tautan Web Publik:</label>
              <div class="copy-input-group">
                <input
                  type="text"
                  readonly
                  :value="publicShareUrl"
                  class="form-input copy-input"
                />
                <button type="button" class="btn-copy" @click="copyPublicUrl">
                  {{ copiedShareLink ? "✓ Tersalin" : "Salin" }}
                </button>
              </div>
            </div>

            <div class="share-actions-grid">
              <a
                :href="whatsappShareUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-wa-share"
              >
                <svg
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"
                  />
                </svg>
                <span>Bagikan ke WhatsApp</span>
              </a>

              <a
                :href="publicShareUrl"
                target="_blank"
                class="btn-preview-public"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path
                    d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
                  />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
                <span>Pratinjau Publik ↗</span>
              </a>
            </div>
          </div>
        </div>

        <div class="modal-actions" style="margin-top: 1.25rem">
          <button class="btn-cancel" @click="showShareModal = false">
            Tutup
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeUnmount, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import api from "@/services/api";
import PageSkeleton from "@/components/PageSkeleton.vue";
import MoneyInput from "@/components/MoneyInput.vue";
import { loadPdfLibs } from "@/utils/pdf";
import { prefetchWhenIdle } from "@/utils/prefetch";
import { useToast } from "@/composables/useToast";
import { useAuthStore } from "@/stores/auth";
import {
  BOOK_TYPE_OPTIONS,
  isAdminCreatedBook,
  getBookVisibility,
  getBookType,
  getVisibilityMeta,
  getVisibilityOptionsForBook,
  getBookTypeCopy,
} from "@/utils/savingsMeta";
import {
  QUICK_AMOUNT_PRESETS,
  REPORT_TYPE_OPTIONS,
  normalizeTargetAmount,
  formatRp,
  computeMemberStatus,
  buildPeriodMemberSummary,
  sortAndFilterMembers,
  getMemberTransactions,
  buildMemberWaSummary,
  renderMemberSummaryPdfSection,
  buildSingleMemberSlipPdf,
} from "@/utils/savingsReport";

const route = useRoute();
const router = useRouter();
const { success, error: showError } = useToast();
const authStore = useAuthStore();
const bookId = route.params.bookId;

const book = ref(null);
const bookAccessError = ref(null);
const summary = ref([]);
const transactions = ref([]);
const loading = ref(true);
const submitting = ref(false);
const saving = ref(false);
const searchTx = ref("");
const suggestions = ref([]);
const showSuggestions = ref(false);
const editingTx = ref(null);
const deletingTx = ref(null);
const editForm = ref({
  amount: 0,
  date: "",
  notes: "",
  description: "",
  santriName: "",
  type: "income",
});

// Book management state
const showBookMenu = ref(false);
const showBookEditModal = ref(false);
const showBookCloseModal = ref(false);
const showBookDeleteModal = ref(false);
const bookEditForm = ref({
  title: "",
  description: "",
  visibility: "private",
  bookType: "santri",
  targetAmount: "",
});
const showPrintModal = ref(false);
const printGeneratedAt = ref(new Date());
const generatingPdf = ref(false);
const selectedMember = ref(null);
const memberSortBy = ref("name_asc");
const memberStatusFilter = ref("all");

const MEMBER_SORT_OPTIONS = [
  { value: "name_asc", label: "A–Z" },
  { value: "balance_desc", label: "Terbanyak" },
  { value: "count_desc", label: "Tersering" },
  { value: "recent_desc", label: "Terbaru" },
];

// Share Modal State
const showShareModal = ref(false);
const copiedShareLink = ref(false);

const publicShareUrl = computed(() => {
  return `${window.location.origin}/tabungan/${bookId}`;
});

const whatsappShareUrl = computed(() => {
  const title = book.value?.title || "Buku Tabungan";
  const balance = formatLedgerCurrency(totalBalance.value || 0);
  const text = `Assalamu'alaikum Warahmatullahi Wabarakatuh.\n\nBerikut tautan transparansi pembukuan & tabungan TPQ AMANAH:\n📖 *${title}*\n💰 Saldo Saat Ini: *${balance}*\n\nSilakan pantau riwayat dan rincian transaksi selengkapnya pada tautan resmi berikut:\n👉 ${publicShareUrl.value}\n\nJazakumullah khairan katsiran.`;
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
});

const openShareModal = () => {
  copiedShareLink.value = false;
  showShareModal.value = true;
};

const copyPublicUrl = async () => {
  try {
    await navigator.clipboard.writeText(publicShareUrl.value);
    copiedShareLink.value = true;
    success("Tautan publik berhasil disalin ke clipboard!");
    setTimeout(() => {
      copiedShareLink.value = false;
    }, 2500);
  } catch (e) {
    showError("Gagal menyalin tautan");
  }
};

const enablePublishAndShare = async () => {
  saving.value = true;
  try {
    await api.put(`/savings/books/${bookId}`, {
      visibility: "public",
      isPublished: true,
    });
    if (book.value) {
      book.value = { ...book.value, visibility: "public", isPublished: true };
    }
    success(
      "Status buku berhasil diubah ke Publik! Siapa saja kini dapat melihatnya tanpa login.",
    );
  } catch (e) {
    console.error("Enable publish error:", e);
    showError("Gagal mengubah status buku menjadi publik");
  } finally {
    saving.value = false;
  }
};

const bookVisibility = computed(() => getBookVisibility(book.value));
const visibilityMeta = computed(() => getVisibilityMeta(book.value));
const bookTypeCopy = computed(() => getBookTypeCopy(book.value));
const isGeneralBook = computed(() => getBookType(book.value) === "general");
const bookTargetAmount = computed(() => normalizeTargetAmount(book.value?.targetAmount));

const canManageBook = computed(() => {
  if (!book.value) return false;
  if (book.value.permissions?.canManageBook !== undefined) {
    return Boolean(book.value.permissions.canManageBook);
  }
  return authStore.isAdmin || book.value.createdBy === authStore.user?.id;
});

const canRecordBook = computed(() => {
  if (!book.value) return false;
  if (book.value.permissions?.canRecordTransaction !== undefined) {
    return Boolean(book.value.permissions.canRecordTransaction);
  }
  return canManageBook.value || isAdminCreatedBook(book.value);
});

const isReadOnlyBook = computed(() => Boolean(book.value && !canRecordBook.value));
const isSharedCollabBook = computed(() =>
  Boolean(book.value && canRecordBook.value && !canManageBook.value && isAdminCreatedBook(book.value)),
);

const editVisibilityOptions = computed(() =>
  getVisibilityOptionsForBook({ isAdminBook: isAdminCreatedBook(book.value) }),
);

const canModifyTx = (tx) => {
  if (!book.value || book.value.status !== "active") return false;
  if (tx?.canModify !== undefined) return Boolean(tx.canModify);
  if (canManageBook.value) return true;
  return isAdminCreatedBook(book.value) && Boolean(tx?.recordedBy) && tx.recordedBy === authStore.user?.id;
};

const pickQuickSource = (s) => {
  newTx.value.santriId = s.santriId;
  newTx.value.santriName = s.santriName;
};

const getNowStr = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};

const nowStr = ref(getNowStr());
const inputMode = ref("select"); // 'select' or 'search'
const selectedExistingSantri = ref("");

// Workspace Tabs & Layout state
const activeDataTab = ref("history"); // 'history' | 'members'
const mobileView = ref("history"); // 'form' | 'history' | 'members'
const isFormCollapsed = ref(false);
const txFilterType = ref("all"); // 'all' | 'income' | 'expense'
const searchMember = ref("");

const setMobileView = (tab) => {
  mobileView.value = tab;
  if (tab === "history" || tab === "members") {
    activeDataTab.value = tab;
  }
};

const setActiveDataTab = (tab) => {
  activeDataTab.value = tab;
  mobileView.value = tab;
};

const paidMembersCount = computed(() => {
  if (!bookTargetAmount.value) return 0;
  return summary.value.filter((s) => computeMemberStatus(s.balance, bookTargetAmount.value).isPaid).length;
});

const filteredSummary = computed(() =>
  sortAndFilterMembers(summary.value, {
    query: searchMember.value,
    sortBy: memberSortBy.value,
    statusFilter: memberStatusFilter.value,
    targetAmount: bookTargetAmount.value,
  }),
);

const selectedMemberTransactions = computed(() =>
  getMemberTransactions(transactions.value, selectedMember.value),
);

const selectedMemberStatus = computed(() =>
  computeMemberStatus(selectedMember.value?.balance, bookTargetAmount.value),
);

const selectedSantriRemaining = computed(() => {
  if (newTx.value.type !== "income" || !bookTargetAmount.value) return 0;
  const sid = newTx.value.santriId;
  const name = String(newTx.value.santriName || "").trim().toLowerCase();
  if (!sid && !name) return 0;
  const match = summary.value.find(
    (s) => (sid && s.santriId === sid) || (name && String(s.santriName || "").trim().toLowerCase() === name),
  );
  const current = match ? match.balance : 0;
  return Math.max(0, bookTargetAmount.value - current);
});

const openMemberDetail = (member) => {
  selectedMember.value = member;
};

const recordDepositForMember = (member) => {
  if (!member) return;
  selectedMember.value = null;
  newTx.value.type = "income";
  newTx.value.santriId = member.santriId;
  newTx.value.santriName = member.santriName;
  selectedExistingSantri.value = member.santriId;
  inputMode.value = isGeneralBook.value ? "search" : "select";
  isFormCollapsed.value = false;
  mobileView.value = "form";
  if (typeof window !== "undefined") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
};

const copyMemberWa = async (member) => {
  if (!member) return;
  const text = buildMemberWaSummary({
    bookTitle: book.value?.title || "Buku Tabungan",
    member,
    memberTransactions: getMemberTransactions(transactions.value, member),
    targetAmount: bookTargetAmount.value,
    memberWord: bookTypeCopy.value.memberWord,
  });
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    success(`Rekap WA untuk ${member.santriName} disalin!`);
  } catch {
    showError("Gagal menyalin ringkasan WA");
  }
};

const downloadMemberPdf = async (member) => {
  if (!member || generatingPdf.value) return;
  generatingPdf.value = true;
  try {
    const { jsPDF, autoTable } = await loadPdfLibs();
    const printedBy = authStore.user?.displayName || authStore.user?.name || "-";
    const doc = buildSingleMemberSlipPdf({
      jsPDF,
      autoTable,
      book: book.value,
      member,
      memberTransactions: getMemberTransactions(transactions.value, member),
      printedBy,
      bookTypeCopy: bookTypeCopy.value,
      generatedAt: new Date(),
    });
    const filename = `rekap-${sanitizeFilenamePart(member.santriName, "santri")}-${sanitizeFilenamePart(book.value?.title, "tabungan")}.pdf`;
    doc.save(filename);
    success(`Berhasil mengunduh ${filename}`);
  } catch (e) {
    console.error("Generate member slip PDF error:", e);
    showError("Gagal membuat PDF rekap peserta");
  } finally {
    generatingPdf.value = false;
  }
};

const newTx = ref({
  type: "income",
  santriId: "",
  santriName: "",
  description: "",
  amount: "",
  date: nowStr.value,
  notes: "",
});
const getMonthInputValue = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
};
const getDateInputValue = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};
const printForm = ref({
  reportType: "members",
  mode: "all",
  month: getMonthInputValue(),
  startDate: getDateInputValue(new Date()),
  endDate: getDateInputValue(new Date()),
});

const transactionAmountTotal = (predicate) => {
  return transactions.value.reduce((total, tx) => {
    const amount = getTxAmount(tx);
    return predicate(amount) ? total + Math.abs(amount) : total;
  }, 0);
};
const totalIncome = computed(
  () =>
    book.value?.totalIncome ?? transactionAmountTotal((amount) => amount > 0),
);
const totalExpense = computed(
  () =>
    book.value?.totalExpense ?? transactionAmountTotal((amount) => amount < 0),
);
const totalBalance = computed(
  () => book.value?.totalBalance ?? totalIncome.value - totalExpense.value,
);

const formatCurrency = (n) => (n || 0).toLocaleString("id-ID");
const formatDate = (d) => {
  if (!d) return "-";
  const dt = d?.seconds ? new Date(d.seconds * 1000) : new Date(d);
  return isNaN(dt)
    ? "-"
    : dt.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};
const formatDateTime = (d) => {
  if (!d) return "-";
  const dt = d?.seconds ? new Date(d.seconds * 1000) : new Date(d);
  return isNaN(dt)
    ? "-"
    : dt.toLocaleString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
};
const formatDateShort = (d) => {
  const dt = parseDateValue(d);
  return !dt
    ? "-"
    : dt.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
};
const formatMonthYear = (d) => {
  const dt = parseDateValue(d);
  return !dt
    ? "-"
    : dt.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
};
const formatLedgerCurrency = (n) => {
  const amount = Math.round(Number(n) || 0);
  return `${amount < 0 ? "-Rp " : "Rp "}${formatCurrency(Math.abs(amount))}`;
};

const parseDateValue = (value) => {
  if (!value) return null;
  const dt = value?.seconds ? new Date(value.seconds * 1000) : new Date(value);
  return isNaN(dt) ? null : dt;
};

const getTxDate = (tx) => parseDateValue(tx.date || tx.createdAt);
const getTxAmount = (tx) => {
  const raw = Math.round(Number(tx.amount) || 0);
  if (tx.type === "expense" || tx.type === "withdrawal") return -Math.abs(raw);
  return raw;
};
const isExpenseTransaction = (tx) => getTxAmount(tx) < 0;

const incomeTxCount = computed(
  () => transactions.value.filter((t) => !isExpenseTransaction(t)).length,
);
const expenseTxCount = computed(
  () => transactions.value.filter((t) => isExpenseTransaction(t)).length,
);

const filteredTx = computed(() => {
  let list = transactions.value;
  if (txFilterType.value === "income") {
    list = list.filter((t) => !isExpenseTransaction(t));
  } else if (txFilterType.value === "expense") {
    list = list.filter((t) => isExpenseTransaction(t));
  }
  if (!searchTx.value.trim()) return list;
  const q = searchTx.value.toLowerCase();
  return list.filter((t) => {
    return [t.santriName, t.description, t.notes, t.recordedByName]
      .filter(Boolean)
      .some((value) => value.toLowerCase().includes(q));
  });
});
const getTransactionTitle = (tx) => {
  if (!tx) return "-";
  if (isExpenseTransaction(tx))
    return tx.description || tx.santriName || "Pengeluaran";
  return tx.santriName || tx.description || "Pemasukan";
};
const getTransactionSubtitle = (tx) => {
  if (!tx) return "-";
  if (tx.notes?.trim()) return tx.notes.trim();
  return isExpenseTransaction(tx) ? "Pengeluaran kas" : "Pemasukan kas";
};
const getTransactionInitial = (tx) => {
  if (isExpenseTransaction(tx)) return "-";
  return getTransactionTitle(tx)?.charAt(0)?.toUpperCase() || "+";
};
const formatTransactionAmount = (tx) => {
  const amount = getTxAmount(tx);
  const prefix = amount < 0 ? "-Rp " : "+Rp ";
  return `${prefix}${formatCurrency(Math.abs(amount))}`;
};
const buildTxDescription = (tx) => {
  const title = getTransactionTitle(tx);
  if (isExpenseTransaction(tx)) {
    return tx.notes?.trim() ? `${title} - ${tx.notes.trim()}` : title;
  }
  return tx.notes?.trim()
    ? `${tx.notes.trim()} - ${title}`
    : `Pemasukan - ${title}`;
};
const isEditingExpense = computed(() =>
  editingTx.value ? isExpenseTransaction(editingTx.value) : false,
);

const printRange = computed(() => {
  const mode = printForm.value.mode;
  if (mode === "all") {
    return { start: null, end: null, label: "Semua Transaksi", isValid: true };
  }

  if (mode === "month") {
    const [year, month] = String(printForm.value.month || "")
      .split("-")
      .map(Number);
    if (!year || !month)
      return { start: null, end: null, label: "-", isValid: false };

    const start = new Date(year, month - 1, 1, 0, 0, 0, 0);
    const end = new Date(year, month, 0, 23, 59, 59, 999);
    return { start, end, label: formatMonthYear(start), isValid: true };
  }

  const start = printForm.value.startDate
    ? new Date(`${printForm.value.startDate}T00:00:00`)
    : null;
  const end = printForm.value.endDate
    ? new Date(`${printForm.value.endDate}T23:59:59.999`)
    : null;
  if (!start || !end || isNaN(start) || isNaN(end) || start > end) {
    return { start, end, label: "-", isValid: false };
  }

  return {
    start,
    end,
    label: `${formatDateShort(start)} - ${formatDateShort(end)}`,
    isValid: true,
  };
});

const chronologicalTransactions = computed(() => {
  return transactions.value
    .map((tx) => ({
      ...tx,
      _printDate: getTxDate(tx),
      _printAmount: getTxAmount(tx),
    }))
    .filter((tx) => tx._printDate)
    .sort((a, b) => a._printDate - b._printDate);
});

const selectedPrintTransactions = computed(() => {
  const range = printRange.value;
  if (!range.isValid) return [];

  return chronologicalTransactions.value.filter((tx) => {
    if (range.start && tx._printDate < range.start) return false;
    if (range.end && tx._printDate > range.end) return false;
    return true;
  });
});

const printOpeningBalance = computed(() => {
  const range = printRange.value;
  if (!range.isValid || !range.start) return 0;

  return chronologicalTransactions.value.reduce((total, tx) => {
    return tx._printDate < range.start ? total + tx._printAmount : total;
  }, 0);
});

const printLedgerRows = computed(() => {
  let balance = printOpeningBalance.value;
  let lastMonthKey = "";

  return selectedPrintTransactions.value.map((tx) => {
    const amount = tx._printAmount;
    const monthKey = getMonthInputValue(tx._printDate);
    const showMonth = monthKey !== lastMonthKey;
    lastMonthKey = monthKey;
    balance += amount;

    return {
      id: tx.id,
      dateLabel: formatDateShort(tx._printDate),
      monthLabel: formatMonthYear(tx._printDate),
      showMonth,
      description: buildTxDescription(tx),
      recordedByName: tx.recordedByName,
      debit: amount > 0 ? amount : 0,
      credit: amount < 0 ? Math.abs(amount) : 0,
      balance,
    };
  });
});

const printTotalDebit = computed(() => {
  return selectedPrintTransactions.value.reduce((total, tx) => {
    return tx._printAmount > 0 ? total + tx._printAmount : total;
  }, 0);
});
const printTotalCredit = computed(() => {
  return selectedPrintTransactions.value.reduce((total, tx) => {
    return tx._printAmount < 0 ? total + Math.abs(tx._printAmount) : total;
  }, 0);
});
const printEndingBalance = computed(
  () =>
    printOpeningBalance.value + printTotalDebit.value - printTotalCredit.value,
);
const printMonthSummaries = computed(() => {
  let runningBalance = printOpeningBalance.value;
  const summaries = new Map();

  selectedPrintTransactions.value.forEach((tx) => {
    const key = getMonthInputValue(tx._printDate);
    if (!summaries.has(key)) {
      summaries.set(key, {
        key,
        label: formatMonthYear(tx._printDate),
        debit: 0,
        credit: 0,
        closingBalance: runningBalance,
      });
    }

    const item = summaries.get(key);
    if (tx._printAmount >= 0) item.debit += tx._printAmount;
    else item.credit += Math.abs(tx._printAmount);
    runningBalance += tx._printAmount;
    item.closingBalance = runningBalance;
  });

  return Array.from(summaries.values());
});
const printMemberReport = computed(() => {
  const range = printRange.value;
  return buildPeriodMemberSummary(transactions.value, {
    start: range.isValid ? range.start : null,
    end: range.isValid ? range.end : null,
    targetAmount: bookTargetAmount.value,
  });
});

const canPrintLedger = computed(() =>
  Boolean(book.value && printRange.value.isValid),
);
const printDocumentNumber = computed(() => {
  const idPart = String(bookId || "BUKU")
    .slice(0, 6)
    .toUpperCase();
  const datePart = getDateInputValue(printGeneratedAt.value).replace(/-/g, "");
  return `PBK-${idPart}-${datePart}`;
});

const buildBookAccessError = (error) => {
  const status = error?.response?.status;
  const data = error?.response?.data || {};

  if (status === 403) {
    // a public book of another teacher: readable on its public page, not managed here
    if (data.publicPath) {
      return {
        title: "Buku ini dikelola oleh pemiliknya",
        message:
          "Buku publik guru lain tidak masuk ke Tabungan Anda dan tidak bisa dicatat dari akun Anda. Anda tetap bisa melihat isinya di halaman publik.",
        ownerName: data.ownerName || null,
        publicPath: data.publicPath,
      };
    }
    return {
      title: "Buku ini tidak tersedia untuk Anda",
      message:
        "Buku ini pribadi milik guru lain. Isi buku tidak ditampilkan agar data tetap aman.",
      ownerName: data.ownerName || null,
    };
  }

  if (status === 404) {
    return {
      title: "Buku tabungan tidak ditemukan",
      message:
        "Link buku ini tidak valid, buku sudah dihapus, atau Anda membuka tautan lama.",
      ownerName: null,
    };
  }

  return {
    title: "Gagal memuat buku tabungan",
    message:
      data.error ||
      "Terjadi kendala saat memuat buku ini. Silakan kembali ke daftar tabungan dan coba lagi.",
    ownerName: null,
  };
};

const fetchAll = async () => {
  loading.value = true;
  bookAccessError.value = null;
  try {
    const results = await Promise.allSettled([
      api.get(`/savings/books/${bookId}`),
      api.get(`/savings/books/${bookId}/transactions`),
      api.get(`/savings/books/${bookId}/summary`),
    ]);
    // The book request carries the detailed access error, so it must win over the other two.
    const failed = results.find((result) => result.status === "rejected");
    if (failed) throw failed.reason;

    const [bookRes, txRes, sumRes] = results.map((result) => result.value);
    book.value = bookRes.data;
    transactions.value = txRes.data;
    summary.value = sumRes.data;

    // Default to search if no summary
    if (summary.value.length === 0) {
      inputMode.value = "search";
    }
  } catch (e) {
    book.value = null;
    transactions.value = [];
    summary.value = [];
    bookAccessError.value = buildBookAccessError(e);

    if (![403, 404].includes(e?.response?.status)) {
      showError(e.response?.data?.error || "Gagal memuat data buku tabungan");
    }
  } finally {
    loading.value = false;
  }
};

const goToSavingsList = () => {
  router.push(
    authStore.isAdmin ? "/dashboard/admin-savings" : "/dashboard/savings",
  );
};

const setTransactionType = (type) => {
  if (newTx.value.type === type) return;
  newTx.value.type = type;
  resetSantriInput();
  newTx.value.description = "";
  suggestions.value = [];
  showSuggestions.value = false;
  inputMode.value =
    type === "income" && summary.value.length > 0 ? "select" : "search";
};

const resetSantriInput = () => {
  selectedExistingSantri.value = "";
  newTx.value.santriId = "";
  newTx.value.santriName = "";
};

const onSelectExisting = () => {
  const selectedId = selectedExistingSantri.value;
  if (!selectedId) {
    newTx.value.santriId = "";
    newTx.value.santriName = "";
    return;
  }
  const s = summary.value.find((x) => x.santriId === selectedId);
  if (s) {
    newTx.value.santriId = s.santriId;
    newTx.value.santriName = s.santriName;
  }
};

let searchTimer = null;
const searchSantri = () => {
  clearTimeout(searchTimer);
  newTx.value.santriId = "";
  if (!newTx.value.santriName.trim() || newTx.value.santriName.length < 2) {
    suggestions.value = [];
    return;
  }
  searchTimer = setTimeout(async () => {
    try {
      const { data } = await api.get("/santri/search", {
        params: { q: newTx.value.santriName },
      });
      suggestions.value = data.slice(0, 6);
    } catch {
      suggestions.value = [];
    }
  }, 300);
};

const selectSantri = (s) => {
  newTx.value.santriId = s.id;
  newTx.value.santriName = s.name;
  suggestions.value = [];
  showSuggestions.value = false;
};

const addTransaction = async () => {
  const isExpense = newTx.value.type === "expense";
  if (!isExpense && !newTx.value.santriName.trim()) {
    showError(
      isGeneralBook.value
        ? "Sumber pemasukan atau nama wajib diisi"
        : "Nama santri wajib diisi",
    );
    return;
  }
  if (!isExpense && !newTx.value.santriId) {
    // Allow manual / custom name entry - generate deterministic id from name
    const slug = newTx.value.santriName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "");
    newTx.value.santriId = "manual_" + (slug || "umum");
  }
  if (isExpense && !newTx.value.description.trim()) {
    showError("Keterangan pengeluaran wajib diisi");
    return;
  }
  if (
    !newTx.value.amount ||
    parseInt(String(newTx.value.amount).replace(/[^0-9]/g, ""), 10) <= 0
  ) {
    showError(
      isExpense
        ? "Jumlah pengeluaran harus lebih dari 0"
        : "Jumlah pemasukan harus lebih dari 0",
    );
    return;
  }
  submitting.value = true;
  try {
    // Generate ISO string from local datetime
    let finalDate;
    if (newTx.value.date) {
      finalDate = new Date(newTx.value.date).toISOString();
    } else {
      finalDate = new Date().toISOString();
    }

    await api.post(`/savings/books/${bookId}/transactions`, {
      type: newTx.value.type,
      santriId: isExpense ? null : newTx.value.santriId,
      santriName: isExpense
        ? newTx.value.description.trim()
        : newTx.value.santriName.trim(),
      description: isExpense ? newTx.value.description.trim() : "",
      amount: Math.round(
        Number(String(newTx.value.amount).replace(/[^0-9]/g, "")),
      ),
      notes: newTx.value.notes,
      date: finalDate,
    });
    success(
      isExpense ? "Pengeluaran berhasil dicatat" : "Pemasukan berhasil dicatat",
    );

    resetSantriInput();
    newTx.value.description = "";
    newTx.value.amount = "";
    newTx.value.notes = "";
    nowStr.value = getNowStr();
    newTx.value.date = nowStr.value;

    await fetchAll();
  } catch (e) {
    showError(e.response?.data?.error || "Gagal mencatat transaksi");
  } finally {
    submitting.value = false;
  }
};

const openEditTx = (tx) => {
  editingTx.value = tx;
  const d = tx.date?.seconds
    ? new Date(tx.date.seconds * 1000)
    : new Date(tx.date);

  editForm.value = {
    amount: Math.abs(getTxAmount(tx)),
    date: isNaN(d)
      ? getNowStr()
      : new Date(d.getTime() - d.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16),
    notes: tx.notes || "",
    description: tx.description || tx.santriName || "",
    santriName: tx.santriName || "",
    type: isExpenseTransaction(tx) ? "expense" : "income",
  };
};

const saveEditTx = async () => {
  const isExpense = editForm.value.type === "expense";
  if (isExpense && !editForm.value.description.trim()) {
    showError("Keterangan pengeluaran wajib diisi");
    return;
  }
  if (!isExpense && !editForm.value.santriName.trim()) {
    showError(
      isGeneralBook.value
        ? "Sumber pemasukan atau nama wajib diisi"
        : "Nama santri wajib diisi",
    );
    return;
  }
  if (
    !editForm.value.amount ||
    parseInt(String(editForm.value.amount).replace(/[^0-9]/g, ""), 10) <= 0
  ) {
    showError(
      isExpense
        ? "Jumlah pengeluaran harus lebih dari 0"
        : "Jumlah pemasukan harus lebih dari 0",
    );
    return;
  }
  saving.value = true;
  try {
    let finalDate = editForm.value.date
      ? new Date(editForm.value.date).toISOString()
      : new Date().toISOString();
    await api.put(`/savings/transactions/${editingTx.value.id}`, {
      type: editForm.value.type,
      amount: Math.round(
        Number(String(editForm.value.amount).replace(/[^0-9]/g, "")),
      ),
      date: finalDate,
      notes: editForm.value.notes,
      description: isExpense ? editForm.value.description.trim() : "",
      ...(isExpense ? {} : { santriName: editForm.value.santriName.trim() }),
    });
    success("Transaksi berhasil diperbarui");
    editingTx.value = null;
    await fetchAll();
  } catch (e) {
    showError(e.response?.data?.error || "Gagal memperbarui transaksi");
  } finally {
    saving.value = false;
  }
};

const confirmDeleteTx = (tx) => {
  deletingTx.value = tx;
};

const deleteTx = async () => {
  saving.value = true;
  try {
    await api.delete(`/savings/transactions/${deletingTx.value.id}`);
    success("Transaksi berhasil dihapus");
    deletingTx.value = null;
    await fetchAll();
  } catch (e) {
    showError(e.response?.data?.error || "Gagal menghapus transaksi");
  } finally {
    saving.value = false;
  }
};

// Book management functions
const openBookEdit = () => {
  bookEditForm.value = {
    title: book.value.title,
    description: book.value.description || "",
    visibility: getBookVisibility(book.value),
    bookType: getBookType(book.value),
    targetAmount: bookTargetAmount.value || "",
  };
  showBookEditModal.value = true;
};

const saveBookEdit = async () => {
  if (!bookEditForm.value.title.trim() || bookEditForm.value.title.trim().length < 3) {
    showError("Judul buku wajib diisi minimal 3 karakter");
    return;
  }
  saving.value = true;
  try {
    const cleanTarget = normalizeTargetAmount(bookEditForm.value.targetAmount);
    const payload = {
      title: bookEditForm.value.title.trim(),
      description: bookEditForm.value.description.trim(),
      visibility: bookEditForm.value.visibility,
      isPublished: bookEditForm.value.visibility === "public",
      bookType: bookEditForm.value.bookType,
      targetAmount: cleanTarget,
    };
    const { data } = await api.put(`/savings/books/${bookId}`, payload);
    const nextVis = data?.visibility || payload.visibility;
    const nextType = data?.bookType || payload.bookType;
    const nextTarget = data?.targetAmount !== undefined ? normalizeTargetAmount(data.targetAmount) : cleanTarget;
    book.value = {
      ...book.value,
      title: payload.title,
      description: payload.description,
      visibility: nextVis,
      isPublished: nextVis === "public",
      bookType: nextType,
      targetAmount: nextTarget,
    };
    if (!nextTarget) memberStatusFilter.value = "all";
    showBookEditModal.value = false;
    success("Pengaturan buku berhasil diperbarui");
  } catch (e) {
    showError(e.response?.data?.error || "Gagal memperbarui buku");
  } finally {
    saving.value = false;
  }
};

const confirmBookClose = () => {
  showBookCloseModal.value = true;
};

const closeThisBook = async () => {
  saving.value = true;
  try {
    await api.put(`/savings/books/${bookId}`, { status: "closed" });
    book.value = { ...book.value, status: "closed" };
    showBookCloseModal.value = false;
    success("Buku berhasil ditutup");
  } catch (e) {
    showError(e.response?.data?.error || "Gagal menutup buku");
  } finally {
    saving.value = false;
  }
};

const reopenThisBook = async () => {
  try {
    await api.put(`/savings/books/${bookId}`, { status: "active" });
    book.value = { ...book.value, status: "active" };
    success("Buku berhasil dibuka kembali");
  } catch (e) {
    showError(e.response?.data?.error || "Gagal membuka buku");
  }
};

const confirmBookDelete = () => {
  showBookDeleteModal.value = true;
};

const deleteThisBook = async () => {
  saving.value = true;
  try {
    await api.delete(`/savings/books/${bookId}`);
    success("Buku berhasil dihapus");
    router.push(
      authStore.isAdmin ? "/dashboard/admin-savings" : "/dashboard/savings",
    );
  } catch (e) {
    showError(e.response?.data?.error || "Gagal menghapus buku");
  } finally {
    saving.value = false;
  }
};

const openPrintModal = (preset = {}) => {
  if (!printForm.value.month) printForm.value.month = getMonthInputValue();
  if (!printForm.value.startDate)
    printForm.value.startDate = getDateInputValue();
  if (!printForm.value.endDate) printForm.value.endDate = getDateInputValue();

  const defaultReportType =
    preset?.reportType ||
    (activeDataTab.value === "members" || !isGeneralBook.value ? "members" : "ledger");
  printForm.value.reportType = defaultReportType;
  printForm.value.mode =
    preset?.mode || (defaultReportType === "ledger" ? "month" : "all");

  printGeneratedAt.value = new Date();
  showPrintModal.value = true;
};

const selectPrintReportType = (type) => {
  printForm.value.reportType = type;
  if (type === "members" && printForm.value.mode === "month") {
    printForm.value.mode = "all";
  }
};

const sanitizeFilenamePart = (value, fallback = "laporan") => {
  const slug = String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || fallback;
};

const ensurePdfSpace = (doc, currentY, neededHeight = 42) => {
  const pageHeight = doc.internal.pageSize.getHeight();
  if (currentY + neededHeight <= pageHeight - 16) return currentY;
  doc.addPage();
  return 18;
};

const addPdfPageNumbers = (doc) => {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const pageCount = doc.internal.getNumberOfPages();

  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100);
    doc.text(`Halaman ${page}/${pageCount}`, pageWidth - 14, pageHeight - 8, {
      align: "right",
    });
  }
};

const printLedger = async () => {
  if (!canPrintLedger.value) {
    showError("Periode laporan belum valid");
    return;
  }
  if (generatingPdf.value) return;

  generatingPdf.value = true;
  try {
    const { jsPDF, autoTable } = await loadPdfLibs();
    printGeneratedAt.value = new Date();
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const marginX = 14;
    const printedBy =
      authStore.user?.displayName || authStore.user?.name || "-";
    const reportType = printForm.value.reportType || "members";
    const memberLabelUpper = (bookTypeCopy.value.memberWord || "SANTRI").toUpperCase();

    const mainTitle =
      reportType === "members"
        ? `REKAP SETORAN PER ${memberLabelUpper}`
        : reportType === "complete"
          ? `LAPORAN LENGKAP TABUNGAN & PEMBUKUAN`
          : "LAPORAN PEMBUKUAN";

    doc.setFontSize(17);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(17, 24, 39);
    doc.text(mainTitle, pageWidth / 2, 18, { align: "center" });

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text("TPQ AMANAH SAWOTRATAP", pageWidth / 2, 25, { align: "center" });

    doc.setFontSize(9);
    doc.setTextColor(75, 85, 99);
    doc.text(
      `Dicetak pada: ${formatDateTime(printGeneratedAt.value)}`,
      pageWidth / 2,
      32,
      { align: "center" },
    );

    doc.setDrawColor(15, 61, 28);
    doc.setLineWidth(0.5);
    doc.line(marginX, 38, pageWidth - marginX, 38);

    const metaBody = [
      [
        "Nama Buku",
        book.value?.title || "-",
        "Periode",
        printRange.value.label,
      ],
      [
        "Dibuat Oleh",
        book.value?.createdByName || "-",
        "Dicetak Oleh",
        printedBy,
      ],
      [
        "No. Dokumen",
        printDocumentNumber.value,
        "Status Buku",
        book.value?.status === "closed" ? "Ditutup" : "Aktif",
      ],
    ];
    if (bookTargetAmount.value) {
      metaBody.push([
        "Target / Orang",
        formatRp(bookTargetAmount.value),
        "Capaian Lunas",
        `${printMemberReport.value.paidCount} dari ${printMemberReport.value.totalMembers} ${bookTypeCopy.value.memberWord.toLowerCase()}`,
      ]);
    }

    autoTable(doc, {
      startY: 43,
      body: metaBody,
      theme: "grid",
      styles: {
        fontSize: 9,
        cellPadding: 2.5,
        lineColor: [209, 213, 219],
        lineWidth: 0.2,
        textColor: [17, 24, 39],
      },
      columnStyles: {
        0: { cellWidth: 28, fontStyle: "bold", fillColor: [249, 250, 251] },
        1: { cellWidth: 64 },
        2: { cellWidth: 28, fontStyle: "bold", fillColor: [249, 250, 251] },
        3: { cellWidth: 62 },
      },
    });

    let nextY = (doc.lastAutoTable?.finalY || 68) + 7;

    // 1. Rekap Per Santri / Peserta (for 'members' or 'complete')
    if (reportType === "members" || reportType === "complete") {
      nextY = renderMemberSummaryPdfSection({
        doc,
        autoTable,
        startY: nextY,
        memberReport: printMemberReport.value,
        bookTypeCopy: bookTypeCopy.value,
        sectionTitle:
          reportType === "complete"
            ? `A. Rekap Setoran Per ${bookTypeCopy.value.memberWord}`
            : "",
        bookTotals:
          reportType === "members"
            ? {
                income: printTotalDebit.value,
                expense: printTotalCredit.value,
                balance: printEndingBalance.value,
              }
            : null,
      });
      nextY += 9;
    }

    // 2. Buku Kas Kronologis (for 'ledger' or 'complete')
    if (reportType === "ledger" || reportType === "complete") {
      if (reportType === "complete") {
        nextY = ensurePdfSpace(doc, nextY, 44);
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(15, 61, 28);
        doc.text("B. Buku Kas Kronologis (Debet / Kredit)", marginX, nextY);
        nextY += 4;
      }

      const ledgerBody = [
        [
          "-",
          "Saldo awal periode",
          "-",
          "-",
          formatLedgerCurrency(printOpeningBalance.value),
        ],
      ];

      if (printLedgerRows.value.length === 0) {
        ledgerBody.push([
          {
            content: "Tidak ada transaksi pada periode ini.",
            colSpan: 5,
            styles: {
              halign: "center",
              fontStyle: "italic",
              textColor: [107, 114, 128],
              minCellHeight: 12,
            },
          },
        ]);
      } else {
        printLedgerRows.value.forEach((row) => {
          if (row.showMonth) {
            ledgerBody.push([
              {
                content: row.monthLabel.toUpperCase(),
                colSpan: 5,
                styles: {
                  fillColor: [243, 244, 246],
                  textColor: [15, 61, 28],
                  fontStyle: "bold",
                  halign: "center",
                  valign: "middle",
                },
              },
            ]);
          }

          ledgerBody.push([
            row.dateLabel,
            `${row.description}${row.recordedByName ? `\nDicatat oleh ${row.recordedByName}` : ""}`,
            row.debit ? formatLedgerCurrency(row.debit) : "-",
            row.credit ? formatLedgerCurrency(row.credit) : "-",
            formatLedgerCurrency(row.balance),
          ]);
        });
      }

      ledgerBody.push([
        {
          content: "Total Periode",
          colSpan: 2,
          styles: { fontStyle: "bold", fillColor: [249, 250, 251] },
        },
        {
          content: formatLedgerCurrency(printTotalDebit.value),
          styles: {
            fontStyle: "bold",
            fillColor: [249, 250, 251],
            halign: "right",
          },
        },
        {
          content: formatLedgerCurrency(printTotalCredit.value),
          styles: {
            fontStyle: "bold",
            fillColor: [249, 250, 251],
            halign: "right",
          },
        },
        {
          content: formatLedgerCurrency(printEndingBalance.value),
          styles: {
            fontStyle: "bold",
            fillColor: [249, 250, 251],
            halign: "right",
          },
        },
      ]);

      autoTable(doc, {
        startY: nextY,
        head: [["Tanggal", "Keterangan", "Debet", "Kredit", "Saldo"]],
        body: ledgerBody,
        theme: "grid",
        headStyles: {
          fillColor: [27, 94, 32],
          textColor: 255,
          fontStyle: "bold",
        },
        styles: {
          fontSize: 8.5,
          cellPadding: 2.2,
          lineColor: [156, 163, 175],
          lineWidth: 0.18,
          valign: "middle",
          textColor: [17, 24, 39],
        },
        columnStyles: {
          0: { cellWidth: 21, halign: "center" },
          1: { cellWidth: 65 },
          2: { cellWidth: 32, halign: "right" },
          3: { cellWidth: 32, halign: "right" },
          4: { cellWidth: 32, halign: "right" },
        },
        alternateRowStyles: { fillColor: [252, 252, 252] },
        didParseCell: (data) => {
          if (data.section === "head") {
            data.cell.styles.halign = data.column.index > 1 ? "right" : "center";
          }
        },
      });

      nextY = (doc.lastAutoTable?.finalY || 120) + 9;

      if (printMonthSummaries.value.length > 1) {
        nextY = ensurePdfSpace(doc, nextY, 44);
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(17, 24, 39);
        doc.text("Rekap Per Bulan", marginX, nextY);

        autoTable(doc, {
          startY: nextY + 4,
          head: [["Bulan", "Debet", "Kredit", "Saldo Akhir"]],
          body: printMonthSummaries.value.map((month) => [
            month.label,
            formatLedgerCurrency(month.debit),
            formatLedgerCurrency(month.credit),
            formatLedgerCurrency(month.closingBalance),
          ]),
          theme: "grid",
          headStyles: {
            fillColor: [27, 94, 32],
            textColor: 255,
            fontStyle: "bold",
          },
          styles: {
            fontSize: 8.5,
            cellPadding: 2.2,
            lineColor: [156, 163, 175],
            lineWidth: 0.18,
          },
          columnStyles: {
            0: { cellWidth: 62, halign: "left" },
            1: { cellWidth: 40, halign: "right" },
            2: { cellWidth: 40, halign: "right" },
            3: { cellWidth: 40, halign: "right" },
          },
          didParseCell: (data) => {
            if (data.section === "head") {
              data.cell.styles.halign =
                data.column.index === 0 ? "left" : "right";
            }
          },
        });

        nextY = (doc.lastAutoTable?.finalY || nextY + 30) + 14;
      }
    }

    // saya sengaja matikan , jangan di hidupkan dan jangan di hapus ya
    // nextY = ensurePdfSpace(doc, nextY, 54);
    // doc.setFontSize(10);
    // doc.setFont("helvetica", "normal");
    // doc.setTextColor(17, 24, 39);
    // doc.text("Mengetahui,", 52, nextY, { align: "center" });
    // doc.text("Admin / Bendahara", 52, nextY + 6, { align: "center" });
    // doc.text("Dicetak oleh,", 156, nextY, { align: "center" });
    // doc.text(printedBy, 156, nextY + 6, { align: "center" });
    // doc.line(30, nextY + 38, 74, nextY + 38);
    // doc.line(134, nextY + 38, 178, nextY + 38);

    addPdfPageNumbers(doc);

    const filePrefix =
      reportType === "members"
        ? "rekap-santri"
        : reportType === "complete"
          ? "laporan-lengkap"
          : "pembukuan";
    const filename = `${filePrefix}-${sanitizeFilenamePart(book.value?.title, "buku")}-${sanitizeFilenamePart(printRange.value.label, "periode")}.pdf`;
    doc.save(filename);
    showPrintModal.value = false;
    success(`Berhasil mengunduh ${filename}`);
  } catch (error) {
    console.error("Generate savings ledger PDF error:", error);
    showError("Gagal membuat PDF pembukuan");
  } finally {
    generatingPdf.value = false;
  }
};

const closeBookMenu = () => {
  showBookMenu.value = false;
};

onMounted(() => {
  fetchAll();
  prefetchWhenIdle([loadPdfLibs]);
  document.addEventListener("click", closeBookMenu);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", closeBookMenu);
});
</script>

<style scoped>

@media (min-width: 1024px) {
  .savings-detail {
    padding-top: 0;
  }
}

.page-header {
  margin-bottom: var(--space-xl);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-md);
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--primary);
  font-weight: 700;
  font-size: 0.85rem;
  margin-bottom: var(--space-md);
  padding: 6px 14px;
  border-radius: var(--radius-md);
  background: rgba(10, 92, 64, 0.06);
  border: 1px solid rgba(10, 92, 64, 0.12);
  transition: all 0.2s ease;
  cursor: pointer;
}

.back-btn:hover {
  background: rgba(10, 92, 64, 0.12);
  transform: translateX(-2px);
}

.header-main-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-md);
  width: 100%;
  flex-wrap: wrap;
}

.header-info {
  flex: 1;
  min-width: 0;
}

.title-row {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  flex-wrap: wrap;
  margin-bottom: 4px;
}

.title-row h1 {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--primary-dark);
  margin: 0;
  line-height: 1.25;
}

.header-info p {
  color: var(--gray-600);
  margin-top: 4px;
  font-size: 0.92rem;
  line-height: 1.45;
}

.book-meta {
  color: var(--gray-500) !important;
  font-size: 0.8rem !important;
  margin-top: 4px;
}

.book-badge {
  font-size: 0.68rem;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: var(--radius-full);
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.book-badge.active {
  background: rgba(76, 175, 80, 0.15);
  color: var(--success);
}

.book-badge.closed {
  background: rgba(158, 158, 158, 0.15);
  color: var(--gray-500);
}

.badge-shared {
  font-size: 0.65rem;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: var(--radius-full);
  background: rgba(33, 150, 243, 0.12);
  color: #1565c0;
  white-space: nowrap;
}

/* Header Actions */
.header-actions {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  flex-shrink: 0;
}

.share-trigger-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  min-height: 40px;
  padding: 0 var(--space-lg);
  border-radius: var(--radius-lg);
  background: rgba(10, 92, 64, 0.08);
  color: var(--primary);
  border: 1px solid rgba(10, 92, 64, 0.2);
  font-size: 0.85rem;
  font-weight: 600;
  transition: all 0.2s;
  cursor: pointer;
  white-space: nowrap;
}

.share-trigger-btn:hover {
  background: rgba(10, 92, 64, 0.15);
  transform: translateY(-1px);
}

.badge-private {
  font-size: 0.65rem;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: var(--radius-full);
  background: rgba(100, 116, 139, 0.12);
  color: #475569;
  white-space: nowrap;
}

.share-modal {
  max-width: 480px;
  width: 90%;
  padding: var(--space-xl);
}

.share-header-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.share-header-icon {
  font-size: 1.25rem;
}

.share-modal-body {
  margin-top: var(--space-md);
}

.share-warning-box {
  display: flex;
  gap: var(--space-md);
  padding: var(--space-md);
  background: #fffbeb;
  border: 1px solid #fde68a;
  border-radius: var(--radius-xl);
  color: #92400e;
  font-size: 0.85rem;
}

.share-warning-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.share-warning-text p {
  margin: 4px 0 10px 0;
  color: #78350f;
  line-height: 1.4;
  font-size: 0.8rem;
}

.btn-enable-publish {
  background: var(--primary);
  color: white;
  border: none;
  padding: 8px 14px;
  border-radius: var(--radius-md);
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-enable-publish:hover {
  background: var(--primary-dark);
}

.share-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: var(--radius-full);
  background: rgba(76, 175, 80, 0.12);
  color: #0f6b4a;
  font-size: 0.78rem;
  font-weight: 700;
}

.pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #0f6b4a;
  box-shadow: 0 0 0 2px rgba(46, 125, 50, 0.2);
}

.copy-input-group {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.copy-input {
  flex: 1;
  font-family: monospace;
  font-size: 0.82rem;
  padding: 8px 12px;
  background: #f8fafc;
}

.btn-copy {
  background: var(--primary);
  color: white;
  border: none;
  padding: 0 14px;
  border-radius: var(--radius-md);
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

.btn-copy:hover {
  background: var(--primary-dark);
}

.share-actions-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: var(--space-md);
}

.btn-wa-share {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 9px 12px;
  border-radius: var(--radius-md);
  background: #25d366;
  color: white;
  text-decoration: none;
  font-size: 0.82rem;
  font-weight: 700;
  transition: all 0.2s;
}

.btn-wa-share:hover {
  background: #20ba59;
}

.btn-preview-public {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 9px 12px;
  border-radius: var(--radius-md);
  background: #f1f5f9;
  color: #334155;
  text-decoration: none;
  font-size: 0.82rem;
  font-weight: 700;
  transition: all 0.2s;
}

.btn-preview-public:hover {
  background: #e2e8f0;
}

.print-trigger-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  min-height: 40px;
  padding: 0 var(--space-lg);
  border-radius: var(--radius-lg);
  background: var(--primary-gradient);
  color: white;
  font-size: 0.85rem;
  font-weight: 600;
  box-shadow: 0 4px 14px rgba(10, 92, 64, 0.25);
  transition: all 0.2s;
  border: none;
  cursor: pointer;
  white-space: nowrap;
}

.print-trigger-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 20px rgba(10, 92, 64, 0.35);
}

.book-action-wrap {
  position: relative;
  flex-shrink: 0;
}

.book-action-dots {
  width: 40px;
  height: 40px;
  min-width: 40px;
  min-height: 40px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--gray-500);
  transition: all 0.2s;
  background: var(--gray-50);
  border: 1.5px solid var(--gray-200);
  cursor: pointer;
}

.book-action-dots:hover {
  background: var(--gray-100);
  color: var(--gray-800);
}

.book-action-dropdown {
  position: absolute;
  right: 0;
  top: 46px;
  background: white;
  border-radius: var(--radius-lg);
  box-shadow:
    0 12px 36px rgba(0, 0, 0, 0.16),
    0 2px 8px rgba(0, 0, 0, 0.06);
  border: 1px solid var(--gray-200);
  min-width: 200px;
  z-index: 200;
  padding: 6px;
  overflow: hidden;
}

.bad-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 14px;
  border-radius: var(--radius-md);
  font-size: 0.84rem;
  color: var(--gray-700);
  text-align: left;
  transition: background 0.15s;
  background: transparent;
  border: none;
  cursor: pointer;
}

.bad-item:hover {
  background: var(--gray-100);
}

.bad-item.active {
  color: #1565c0;
  font-weight: 600;
}

.bad-item.warning {
  color: var(--warning);
}

.bad-item.success {
  color: var(--success);
}

.bad-item.danger {
  color: var(--error);
}

.bad-item.danger:hover {
  background: rgba(244, 67, 54, 0.08);
}

.bad-divider {
  height: 1px;
  background: var(--gray-200);
  margin: 4px 0;
}

/* Unavailable State */
.book-unavailable {
  max-width: 760px;
  margin: var(--space-3xl) auto;
  padding: var(--space-3xl);
  text-align: center;
}

.unavailable-icon {
  width: 78px;
  height: 78px;
  margin: 0 auto var(--space-xl);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 152, 0, 0.12);
  color: #e65100;
}

.unavailable-content {
  max-width: 560px;
  margin: 0 auto;
}

.unavailable-eyebrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 26px;
  padding: 0 var(--space-md);
  border-radius: var(--radius-full);
  background: rgba(10, 92, 64, 0.08);
  color: var(--primary);
  font-size: 0.72rem;
  font-weight: 800;
  text-transform: uppercase;
}

.unavailable-content h1 {
  margin-top: var(--space-md);
  color: var(--primary-dark);
  font-size: 1.55rem;
  line-height: 1.25;
}

.unavailable-content p {
  margin-top: var(--space-sm);
  color: var(--gray-600);
  font-size: 0.95rem;
  line-height: 1.7;
}

.unavailable-owner {
  display: inline-flex;
  align-items: center;
  gap: var(--space-sm);
  margin-top: var(--space-xl);
  padding: var(--space-sm) var(--space-lg);
  border-radius: var(--radius-lg);
  background: var(--gray-50);
  border: 1px solid var(--gray-200);
}

.unavailable-owner span {
  color: var(--gray-500);
  font-size: 0.78rem;
  font-weight: 600;
}

.unavailable-owner strong {
  color: var(--primary-dark);
  font-size: 0.88rem;
}

.unavailable-public {
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.unavailable-actions {
  display: flex;
  justify-content: center;
  gap: var(--space-md);
  flex-wrap: wrap;
  margin-top: var(--space-2xl);
}

/* ── Summary Cards Grid ── */
.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-md);
  margin-bottom: var(--space-xl);
}

.sum-card {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-lg);
}

.sum-icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.sum-icon.icon-members {
  background: rgba(46, 125, 50, 0.12);
  color: #0f6b4a;
}

.sum-icon.icon-tx {
  background: rgba(2, 132, 199, 0.12);
  color: #0284c7;
}

.sum-icon.icon-expense {
  background: rgba(239, 68, 68, 0.12);
  color: #dc2626;
}

.sum-icon.icon-balance {
  background: rgba(245, 158, 11, 0.14);
  color: #b45309;
}

.sum-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.sum-val {
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--primary-dark);
  line-height: 1.2;
}

.sum-val.text-expense {
  color: #dc2626;
}

.sum-val.text-balance {
  color: #b45309;
  font-size: clamp(1rem, 2.3vw, 1.25rem);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sum-label {
  font-size: 0.72rem;
  color: var(--gray-500);
  margin-top: 2px;
}

/* ── Add Transaction & Side Column ── */
.add-section {
  padding: var(--space-xl);
  border-radius: var(--radius-xl);
}

.side-col-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm);
  margin-bottom: var(--space-lg);
}

.side-col-header h2 {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--primary-dark);
  margin: 0;
}

.collapse-toggle-btn {
  width: 32px;
  height: 32px;
  min-width: 32px;
  min-height: 32px;
  border-radius: var(--radius-md);
  border: 1px solid var(--gray-200);
  background: var(--gray-50);
  color: var(--gray-500);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.collapse-toggle-btn:hover {
  background: var(--gray-100);
  color: var(--gray-800);
}

.collapsed-form-card {
  cursor: pointer;
  padding: var(--space-md) var(--space-lg);
  border-radius: var(--radius-xl);
  margin-bottom: var(--space-xl);
  border: 1.5px dashed rgba(10, 92, 64, 0.3);
  background: rgba(10, 92, 64, 0.04);
  transition: all 0.2s;
}

.collapsed-form-card:hover {
  background: rgba(10, 92, 64, 0.08);
  border-color: var(--primary);
}

.collapsed-content {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--primary-dark);
  font-weight: 700;
  font-size: 0.88rem;
}

.collapsed-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--primary);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
}

.transaction-type-tabs {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
  background: var(--gray-100);
  padding: 5px;
  border-radius: var(--radius-xl);
  margin-bottom: var(--space-xl);
}

.type-tab {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  border-radius: var(--radius-lg);
  border: none;
  background: transparent;
  color: var(--gray-600);
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.type-tab:hover:not(.active) {
  background: rgba(255, 255, 255, 0.5);
  color: var(--gray-800);
}

.type-tab.active.income {
  background: var(--primary-gradient);
  color: white;
  box-shadow: 0 4px 14px rgba(10, 92, 64, 0.25);
}

.type-tab.active.expense {
  background: linear-gradient(135deg, #d32f2f, #b71c1c);
  color: white;
  box-shadow: 0 4px 14px rgba(211, 47, 47, 0.25);
}

.add-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm);
  margin-bottom: var(--space-xs);
  flex-wrap: wrap;
}

.form-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--gray-700);
  margin-bottom: var(--space-xs);
}

.mb-0 {
  margin-bottom: 0 !important;
}

.santri-input-modes {
  display: flex;
  gap: 4px;
  background: var(--gray-100);
  padding: 3px;
  border-radius: var(--radius-md);
}

.mode-btn {
  padding: 4px 10px;
  border-radius: var(--radius-sm);
  font-size: 0.72rem;
  font-weight: 700;
  background: transparent;
  color: var(--gray-600);
  border: none;
  cursor: pointer;
  transition: all 0.18s;
}

.mode-btn.active {
  background: white;
  color: var(--primary-dark);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.form-input {
  padding: 10px 14px;
  border: 1.5px solid var(--gray-200);
  border-radius: var(--radius-lg);
  font-size: 0.88rem;
  font-family: inherit;
  outline: none;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
  background: white;
}

.form-input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(10, 92, 64, 0.1);
}

.mt-2 {
  margin-top: 8px;
}

.suggestions-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1.5px solid var(--gray-200);
  border-radius: var(--radius-lg);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.12);
  z-index: 50;
  max-height: 220px;
  overflow-y: auto;
  margin-top: 4px;
}

.suggestion-item {
  padding: 10px 14px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: background 0.15s;
}

.suggestion-item:hover {
  background: var(--gray-50);
  color: var(--primary);
}

.btn-add {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  min-height: 46px;
  padding: 0 var(--space-xl);
  background: var(--primary-gradient);
  color: white;
  border-radius: var(--radius-lg);
  font-weight: 700;
  font-size: 0.92rem;
  transition: all 0.2s;
  box-shadow: 0 4px 15px rgba(10, 92, 64, 0.28);
  border: none;
  cursor: pointer;
  margin-top: var(--space-xs);
}

.btn-add:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(10, 92, 64, 0.38);
}

.btn-add.btn-expense {
  background: linear-gradient(135deg, #d32f2f, #b71c1c);
  box-shadow: 0 4px 15px rgba(211, 47, 47, 0.28);
}

.btn-add.btn-expense:hover {
  box-shadow: 0 8px 24px rgba(211, 47, 47, 0.38);
}

.btn-add:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.quick-history-link {
  text-align: center;
  margin-top: var(--space-sm);
}

.btn-text-link {
  background: none;
  border: none;
  color: var(--primary);
  font-weight: 700;
  font-size: 0.84rem;
  cursor: pointer;
  text-decoration: underline;
  padding: 4px 8px;
}

.closed-notice {
  padding: var(--space-xl);
  text-align: center;
  color: var(--gray-600);
  font-size: 0.9rem;
  margin-bottom: var(--space-xl);
  background: rgba(245, 158, 11, 0.08);
  border: 1px solid rgba(245, 158, 11, 0.25);
  border-radius: var(--radius-xl);
}

/* ── Mobile Segmented View Tabs (< 1024px) ── */
.mobile-view-tabs {
  display: flex;
  gap: 6px;
  background: var(--gray-100);
  padding: 5px;
  border-radius: var(--radius-xl);
  margin-bottom: var(--space-xl);
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.03);
}

.mobile-tab-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 42px;
  padding: 0 8px;
  border-radius: var(--radius-lg);
  border: none;
  background: transparent;
  color: var(--gray-600);
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.mobile-tab-btn.active {
  background: white;
  color: var(--primary-dark);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.mobile-tab-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: var(--radius-full);
  font-size: 0.7rem;
  font-weight: 800;
  background: var(--gray-200);
  color: var(--gray-700);
}

.mobile-tab-btn.active .mobile-tab-count {
  background: rgba(10, 92, 64, 0.15);
  color: var(--primary-dark);
}

/* ── Main Layout Architecture (Split Grid on Desktop) ── */
.detail-main-layout {
  display: grid;
  grid-template-columns: 390px 1fr;
  gap: var(--space-xl);
  align-items: start;
  margin-bottom: var(--space-2xl);
}

@media (max-width: 1023px) {
  .detail-main-layout {
    margin-bottom: 0; /* the layout leaves the room above the bottom bar */
  }
}

.detail-main-layout.form-collapsed {
  grid-template-columns: 1fr;
}

.layout-side-col {
  min-width: 0;
}

.sticky-card {
  position: sticky;
  top: 20px;
  z-index: 10;
}

.layout-main-col {
  min-width: 0;
}

/* ── Data Workspace Card ── */
.data-workspace-card {
  padding: var(--space-xl);
  border-radius: var(--radius-xl);
}

.ws-tabs-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1.5px solid var(--gray-200);
  padding-bottom: var(--space-md);
  margin-bottom: var(--space-lg);
  gap: var(--space-md);
  flex-wrap: wrap;
}

.ws-tabs-left {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.ws-tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: var(--radius-lg);
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--gray-600);
  background: transparent;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
}

.ws-tab-btn:hover:not(.active) {
  background: var(--gray-100);
  color: var(--gray-800);
}

.ws-tab-btn.active {
  background: rgba(10, 92, 64, 0.1);
  color: var(--primary-dark);
}

.tab-count-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: var(--radius-full);
  font-size: 0.72rem;
  font-weight: 800;
  background: var(--gray-200);
  color: var(--gray-700);
}

.ws-tab-btn.active .tab-count-badge {
  background: var(--primary);
  color: white;
}

.uncollapse-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: var(--radius-md);
  font-size: 0.8rem;
  font-weight: 700;
  background: rgba(10, 92, 64, 0.08);
  color: var(--primary);
  border: 1px solid rgba(10, 92, 64, 0.18);
  cursor: pointer;
  transition: all 0.18s;
}

.uncollapse-btn:hover {
  background: rgba(10, 92, 64, 0.15);
}

/* ── History & Member Controls ── */
.history-controls-row,
.members-controls-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
  flex-wrap: wrap;
}

.tx-filter-chips {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.filter-chip {
  padding: 6px 14px;
  border-radius: var(--radius-full);
  font-size: 0.78rem;
  font-weight: 600;
  border: 1px solid var(--gray-200);
  background: white;
  color: var(--gray-600);
  cursor: pointer;
  transition: all 0.2s;
}

.filter-chip:hover:not(.active) {
  background: var(--gray-50);
  border-color: var(--gray-300);
}

.filter-chip.active {
  background: var(--primary-gradient);
  color: white;
  border-color: transparent;
  box-shadow: 0 2px 8px rgba(10, 92, 64, 0.2);
}

.filter-chip.expense-chip.active {
  background: linear-gradient(135deg, #d32f2f, #b71c1c);
  box-shadow: 0 2px 8px rgba(211, 47, 47, 0.2);
}

.members-summary-badge {
  font-size: 0.88rem;
  color: var(--gray-600);
  font-weight: 500;
}

.members-summary-badge strong {
  color: var(--primary-dark);
  font-weight: 700;
}

.tx-search-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.tx-search-wrap .search-icon {
  position: absolute;
  left: 12px;
  color: var(--gray-400);
  pointer-events: none;
}

.tx-search-wrap .search-input {
  padding: 8px 32px 8px 36px;
  border: 1.5px solid var(--gray-200);
  border-radius: var(--radius-lg);
  font-size: 0.85rem;
  width: 220px;
  outline: none;
  background: white;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}

.tx-search-wrap .search-input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(10, 92, 64, 0.1);
}

.clear-search-btn {
  position: absolute;
  right: 8px;
  background: none;
  border: none;
  font-size: 1.15rem;
  color: var(--gray-400);
  cursor: pointer;
  line-height: 1;
  padding: 0 4px;
}

.clear-search-btn:hover {
  color: var(--gray-700);
}

.empty-text {
  text-align: center;
  color: var(--gray-500);
  padding: var(--space-2xl) var(--space-lg);
  font-size: 0.9rem;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.empty-icon-wrap {
  color: var(--gray-300);
  margin-bottom: var(--space-xs);
}

/* ── Scrollable Containers ── */
.scrollable-tx-list {
  overflow-y: auto;
  padding-right: 4px;
}

.scrollable-tx-list::-webkit-scrollbar,
.scrollable-table-wrap::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.scrollable-tx-list::-webkit-scrollbar-track,
.scrollable-table-wrap::-webkit-scrollbar-track {
  background: var(--gray-50);
  border-radius: 4px;
}

.scrollable-tx-list::-webkit-scrollbar-thumb,
.scrollable-table-wrap::-webkit-scrollbar-thumb {
  background: var(--gray-300);
  border-radius: 4px;
}

.scrollable-tx-list::-webkit-scrollbar-thumb:hover,
.scrollable-table-wrap::-webkit-scrollbar-thumb:hover {
  background: var(--gray-400);
}

.scrollable-table-wrap {
  max-height: 640px;
  overflow-y: auto;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  border-radius: var(--radius-lg);
  border: 1px solid var(--gray-100);
}

/* ── Table ── */
.santri-table-wrap {
  margin-top: var(--space-xs);
}

.data-table {
  width: 100%;
  min-width: 480px;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.data-table th {
  text-align: left;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--gray-500);
  padding: var(--space-sm) var(--space-md);
  border-bottom: 2px solid var(--gray-200);
  position: sticky;
  top: 0;
  background: #fbfdfa;
  z-index: 5;
}

.data-table td {
  padding: var(--space-md);
  border-bottom: 1px solid var(--gray-100);
  vertical-align: middle;
}

.data-table tr:hover td {
  background: rgba(10, 92, 64, 0.02);
}

.data-table tr:last-child td {
  border-bottom: none;
}

.member-name-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.member-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(10, 92, 64, 0.09);
  color: var(--primary-dark);
  font-weight: 700;
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.santri-name {
  font-weight: 600;
  color: var(--primary-dark);
}

.tx-count-pill {
  display: inline-block;
  padding: 3px 8px;
  border-radius: var(--radius-full);
  background: var(--gray-100);
  color: var(--gray-700);
  font-weight: 700;
  font-size: 0.75rem;
}

.amount-cell {
  font-weight: 700;
  color: var(--success);
}

.muted {
  color: var(--gray-400);
  font-size: 0.8rem;
}

/* ── Transactions List ── */
.tx-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.tx-item {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-md);
  border-radius: var(--radius-lg);
  background: var(--gray-50);
  border: 1px solid var(--gray-100);
  transition: all 0.2s;
}

.tx-item:hover {
  background: rgba(10, 92, 64, 0.04);
  border-color: rgba(10, 92, 64, 0.15);
}

.tx-item.expense:hover {
  background: rgba(211, 47, 47, 0.04);
  border-color: rgba(211, 47, 47, 0.15);
}

.tx-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--primary-gradient);
  color: white;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  flex-shrink: 0;
}

.tx-avatar.expense {
  background: linear-gradient(135deg, #c62828, #ff7043);
}

.tx-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.tx-santri {
  font-weight: 700;
  color: var(--primary-dark);
  font-size: 0.875rem;
}

.tx-notes {
  color: var(--gray-600);
  font-size: 0.78rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-top: 1px;
}

.tx-meta {
  color: var(--gray-400);
  font-size: 0.72rem;
  margin-top: 2px;
}

.tx-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--space-xs);
  flex-shrink: 0;
}

.tx-amount {
  font-weight: 700;
  color: var(--success);
  font-size: 0.92rem;
  white-space: nowrap;
}

.tx-amount.expense {
  color: #d32f2f;
}

.tx-actions {
  display: flex;
  gap: 4px;
}

.icon-btn {
  width: 32px;
  height: 32px;
  min-width: 32px;
  min-height: 32px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  border: none;
  cursor: pointer;
}

.icon-btn.edit {
  color: var(--info);
  background: rgba(33, 150, 243, 0.1);
}

.icon-btn.edit:hover {
  background: rgba(33, 150, 243, 0.2);
}

.icon-btn.delete {
  color: var(--error);
  background: rgba(244, 67, 54, 0.1);
}

.icon-btn.delete:hover {
  background: rgba(244, 67, 54, 0.2);
}

/* ── Mobile & Responsive Breakpoints ── */
@media (min-width: 1024px) {
  .mobile-only {
    display: none !important;
  }
}

@media (max-width: 1023px) {
  .desktop-only {
    display: none !important;
  }

  .detail-main-layout {
    display: block;
  }

  .layout-side-col {
    display: none;
  }

  .layout-side-col.mobile-visible {
    display: block;
  }

  .layout-main-col {
    display: none;
  }

  .layout-main-col.mobile-visible {
    display: block;
  }

  .scrollable-tx-list,
  .scrollable-table-wrap {
    max-height: none;
  }
}

@media (max-width: 1100px) {
  .summary-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .header-main-row {
    flex-direction: column;
    align-items: stretch;
    gap: var(--space-md);
  }

  .header-actions {
    width: 100%;
    justify-content: space-between;
    margin-left: 0;
  }

  .share-trigger-btn,
  .print-trigger-btn {
    flex: 1;
  }

  .summary-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: var(--space-sm);
  }

  .sum-card-balance {
    grid-column: 1 / -1;
  }

  .sum-card {
    padding: var(--space-md) !important;
    gap: var(--space-sm) !important;
  }

  .sum-icon {
    width: 38px !important;
    height: 38px !important;
  }

  .sum-val {
    font-size: clamp(0.95rem, 2.2vw, 1.15rem) !important;
  }

  .add-section {
    padding: var(--space-lg);
  }

  .data-workspace-card {
    padding: var(--space-lg);
  }

  .history-controls-row,
  .members-controls-row {
    flex-direction: column;
    align-items: stretch;
    gap: var(--space-sm);
  }

  .tx-search-wrap {
    width: 100%;
  }

  .tx-search-wrap .search-input {
    width: 100%;
  }

  .tx-item {
    padding: var(--space-sm) var(--space-md);
    gap: var(--space-sm);
  }

  .tx-avatar {
    width: 36px;
    height: 36px;
    font-size: 0.85rem;
  }

  .tx-santri {
    font-size: 0.82rem;
  }

  .tx-notes {
    font-size: 0.74rem;
  }

  .tx-amount {
    font-size: 0.84rem;
  }
}

@media (max-width: 480px) {
  .book-unavailable {
    margin: var(--space-xl) auto;
    padding: var(--space-2xl) var(--space-xl);
  }

  .unavailable-content h1 {
    font-size: 1.25rem;
  }

  .unavailable-owner {
    align-items: flex-start;
    flex-direction: column;
    gap: 2px;
  }
}

@media (max-width: 360px) {
  .summary-grid {
    grid-template-columns: 1fr;
  }
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: var(--z-modal);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-lg);
  backdrop-filter: blur(4px);
}

.modal {
  width: 100%;
  max-width: 440px;
  padding: var(--space-2xl);
}

.print-modal {
  max-width: 560px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-xl);
}

.modal-header h3 {
  font-size: 1.1rem;
  color: var(--primary-dark);
}

.close-btn {
  font-size: 1.5rem;
  color: var(--gray-400);
  line-height: 1;
  padding: 0 4px;
}

.modal-actions {
  display: flex;
  gap: var(--space-md);
  justify-content: flex-end;
  margin-top: var(--space-xl);
}

.btn-cancel {
  padding: var(--space-md) var(--space-xl);
  border-radius: var(--radius-lg);
  color: var(--gray-600);
  background: var(--gray-100);
  font-weight: 600;
  transition: background 0.2s;
}

.btn-cancel:hover {
  background: var(--gray-200);
}

.btn-save {
  padding: var(--space-md) var(--space-xl);
  border-radius: var(--radius-lg);
  background: var(--primary-gradient);
  color: white;
  font-weight: 600;
}

.btn-save:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.print-option-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-sm);
}

.print-option {
  min-height: 42px;
  padding: 0 var(--space-sm);
  border-radius: var(--radius-md);
  border: 1.5px solid var(--gray-200);
  background: var(--gray-50);
  color: var(--gray-700);
  font-size: 0.8rem;
  font-weight: 700;
  transition: all 0.2s;
}

.print-option.active {
  border-color: transparent;
  background: var(--primary);
  color: white;
  box-shadow: 0 8px 18px rgba(10, 92, 64, 0.18);
}

.print-range-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-md);
}

.print-warning {
  margin-top: var(--space-sm);
  color: var(--error);
  font-size: 0.8rem;
  font-weight: 600;
}

.print-summary-box {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-sm);
  margin-top: var(--space-lg);
  padding: var(--space-md);
  border-radius: var(--radius-lg);
  background: var(--gray-50);
}

.print-summary-box div {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.print-summary-box span {
  color: var(--gray-500);
  font-size: 0.72rem;
  font-weight: 600;
}

.print-summary-box strong {
  color: var(--primary-dark);
  font-size: 0.85rem;
  overflow-wrap: anywhere;
}

@media (max-width: 520px) {
  .print-range-grid,
  .print-summary-box {
    grid-template-columns: 1fr;
  }
}

.confirm-modal {
  text-align: center;
  max-width: 380px;
}

.confirm-modal h3 {
  color: var(--primary-dark);
  margin-bottom: var(--space-sm);
}

.confirm-modal p {
  color: var(--gray-600);
  font-size: 0.875rem;
  line-height: 1.6;
}

.btn-delete {
  padding: var(--space-md) var(--space-xl);
  border-radius: var(--radius-lg);
  background: linear-gradient(135deg, #c62828, #f44336);
  color: white;
  font-weight: 600;
}

.btn-delete:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-close-book {
  padding: var(--space-md) var(--space-xl);
  border-radius: var(--radius-lg);
  background: linear-gradient(135deg, #e65100, #ff9800);
  color: white;
  font-weight: 600;
}

.btn-close-book:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Confirm icon variants */
.confirm-icon {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto var(--space-md);
}

.confirm-icon.danger-icon {
  background: rgba(244, 67, 54, 0.1);
  color: #f44336;
}

.confirm-icon.warning-icon {
  background: rgba(255, 152, 0, 0.1);
  color: #ff9800;
}

/* Sum icon SVG fix */
.sum-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.tabular-num {
  font-variant-numeric: tabular-nums;
}

/* 3-tier visibility & type badges in header */
.vis-badge-detail {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: var(--radius-full);
  white-space: nowrap;
}

.vis-badge-detail.vis-public {
  background: rgba(21, 101, 192, 0.12);
  color: #1565c0;
}

.vis-badge-detail.vis-internal {
  background: rgba(180, 83, 9, 0.12);
  color: #92400e;
}

.vis-badge-detail.vis-private {
  background: rgba(100, 116, 139, 0.14);
  color: #475569;
}

.type-badge-detail {
  display: inline-flex;
  align-items: center;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: var(--radius-sm);
  background: var(--gray-100);
  color: var(--gray-600);
}

/* Access mode notice banners */
.access-banner {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 15px;
  border-radius: var(--radius-lg);
  font-size: 0.83rem;
  line-height: 1.5;
  margin-bottom: var(--space-lg);
}

.access-banner svg {
  flex-shrink: 0;
  margin-top: 2px;
}

.access-banner-collab {
  background: rgba(10, 92, 64, 0.07);
  border: 1px solid rgba(10, 92, 64, 0.22);
  color: var(--primary-dark);
}

.access-banner-readonly {
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  color: #334155;
}

/* Quick source chips for general books */
.quick-sources-wrap {
  margin-top: 8px;
}

.quick-sources-label {
  display: block;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--gray-500);
  margin-bottom: 6px;
}

.quick-sources-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.quick-source-chip {
  padding: 5px 10px;
  border-radius: var(--radius-full);
  border: 1px solid var(--gray-200);
  background: var(--gray-50);
  color: var(--gray-700);
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}

.quick-source-chip:hover {
  border-color: var(--primary);
  color: var(--primary-dark);
}

.quick-source-chip.active {
  background: var(--primary);
  border-color: var(--primary);
  color: #ffffff;
}

/* "Anda" tag next to recorder name */
.tx-you-tag {
  display: inline-block;
  margin-left: 5px;
  padding: 1px 6px;
  border-radius: var(--radius-full);
  background: rgba(10, 92, 64, 0.12);
  color: var(--primary-dark);
  font-size: 0.68rem;
  font-weight: 700;
}

/* Edit book modal choice cards */
.modal-edit-book {
  max-width: 520px;
}

.detail-choice-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

@media (max-width: 520px) {
  .detail-choice-grid {
    grid-template-columns: 1fr;
  }
}

.detail-choice-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-choice-card {
  width: 100%;
  text-align: left;
  padding: 11px 12px;
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--gray-200);
  background: #ffffff;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition: border-color 0.18s, background 0.18s;
}

.detail-choice-card.selected {
  border-color: var(--primary);
  background: rgba(10, 92, 64, 0.05);
}

.dcc-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.dcc-title {
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--primary-dark);
}

.dcc-desc {
  font-size: 0.74rem;
  color: var(--gray-600);
  line-height: 1.4;
}

.dcc-radio {
  width: 17px;
  height: 17px;
  border-radius: 50%;
  border: 2px solid var(--gray-300);
  flex-shrink: 0;
  position: relative;
}

.dcc-radio.checked {
  border-color: var(--primary);
}

.dcc-radio.checked::after {
  content: "";
  position: absolute;
  inset: 3px;
  border-radius: 50%;
  background: var(--primary);
}

/* ── Target Badge, Quick Amount Chips, Sort Bar, Mobile Member Cards, Member Detail Sheet, PDF Report Types ── */
.target-badge-detail {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  background: #fef3c7;
  color: #92400e;
  border: 1px solid #f5d08a;
  font-variant-numeric: tabular-nums;
}

.clear-target-link {
  border: 0;
  background: transparent;
  color: #b45309;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  padding: 2px 4px;
}

.field-helper-hint {
  margin: 5px 0 0;
  font-size: 0.74rem;
  color: var(--gray-500);
  line-height: 1.4;
}

.quick-amount-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.quick-amt-btn {
  padding: 6px 11px;
  min-height: 34px;
  border-radius: 999px;
  border: 1px solid #cde0d6;
  background: #f5faf7;
  color: #0b4a33;
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.14s ease, border-color 0.14s ease;
  font-variant-numeric: tabular-nums;
}

.quick-amt-btn:hover,
.quick-amt-btn.active {
  background: var(--primary);
  border-color: var(--primary);
  color: #ffffff;
}

.quick-amt-payoff {
  background: #fffbeb;
  border-color: #f59e0b;
  color: #92400e;
}

.quick-amt-payoff:hover {
  background: #f59e0b;
  border-color: #d97706;
  color: #ffffff;
}

.members-top-left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.paid-count-text {
  color: #065f46;
  font-weight: 700;
}

.members-pdf-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 34px;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid #b5d5c6;
  background: #eef8f3;
  color: #065f46;
  font-size: 0.76rem;
  font-weight: 800;
  cursor: pointer;
  transition: background 0.14s ease, border-color 0.14s ease;
}

.members-pdf-btn:hover {
  background: #065f46;
  border-color: #065f46;
  color: #ffffff;
}

.member-sort-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}

.member-sort-chips,
.member-status-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.msort-chip {
  min-height: 32px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid #d5e4dc;
  background: #ffffff;
  color: #35584a;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}

.msort-chip.active {
  background: var(--primary);
  border-color: var(--primary);
  color: #ffffff;
}

.msort-chip.is-warn.active {
  background: #d97706;
  border-color: #d97706;
}

.msort-chip.is-ok.active {
  background: #059669;
  border-color: #059669;
}

/* Mobile Member Card List (< 768px): Zero horizontal scroll */
.member-mobile-list {
  display: none;
}

.member-desktop-table {
  display: block;
}

.member-row-clickable {
  cursor: pointer;
  transition: background 0.14s ease;
}

.member-row-clickable:hover {
  background: #f4faf6 !important;
}

@media (max-width: 767px) {
  .member-mobile-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .member-desktop-table {
    display: none;
  }

  .data-workspace-card {
    padding: 14px !important;
  }

  .members-top-left {
    width: 100%;
    justify-content: space-between;
  }
}

.member-mobile-card {
  width: 100%;
  text-align: left;
  padding: 11px 12px;
  border-radius: 13px;
  border: 1px solid #dce8e1;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 8px;
  cursor: pointer;
  font-family: inherit;
  transition: border-color 0.14s ease, background 0.14s ease;
}

.member-mobile-card:hover {
  border-color: #0a5c40;
  background: #f8fcf9;
}

.mmc-main {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-width: 0;
}

.mmc-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.mmc-name-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.mmc-name {
  font-size: 0.88rem;
  font-weight: 700;
  color: #0b2e21;
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.mmc-meta {
  font-size: 0.74rem;
  color: #547266;
}

.mmc-right {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
}

.mmc-amount {
  font-size: 0.88rem;
  font-weight: 800;
  color: #065f46;
  white-space: nowrap;
}

.mmc-chevron {
  font-size: 1.15rem;
  color: #7c978b;
  line-height: 1;
}

.mmc-status-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.69rem;
  font-weight: 800;
  white-space: nowrap;
}

.mmc-status-pill.is-paid {
  background: #dcfce7;
  color: #166534;
}

.mmc-status-pill.is-unpaid {
  background: #fef3c7;
  color: #92400e;
}

.mmc-progress-track {
  width: 100%;
  height: 5px;
  border-radius: 999px;
  background: #e6f0ea;
  overflow: hidden;
}

.mmc-progress-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: #d97706;
  transition: width 0.25s ease;
}

.mmc-progress-fill.is-paid {
  background: #059669;
}

/* Member Detail Bottom Sheet */
.member-sheet-overlay {
  align-items: flex-end;
  padding: 0;
}

@media (min-width: 640px) {
  .member-sheet-overlay {
    align-items: center;
    padding: var(--space-lg);
  }
}

.member-detail-modal {
  max-width: 520px;
  max-height: 88dvh;
  display: flex;
  flex-direction: column;
  gap: 14px;
  overflow: hidden;
  padding: 18px 18px calc(18px + env(safe-area-inset-bottom));
  border-radius: 18px 18px 0 0;
}

@media (min-width: 640px) {
  .member-detail-modal {
    border-radius: 18px;
    padding: 22px;
  }
}

.member-sheet-head {
  margin-bottom: 0 !important;
  align-items: flex-start !important;
  gap: 10px;
}

.member-sheet-identity {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.member-avatar-lg {
  width: 42px;
  height: 42px;
  font-size: 1rem;
  flex-shrink: 0;
}

.member-sheet-title-wrap {
  min-width: 0;
}

.member-sheet-title-wrap h3 {
  margin: 0;
  font-size: 1.05rem;
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.member-sheet-sub {
  margin: 2px 0 0;
  font-size: 0.8rem;
  color: #46685b;
}

.member-target-box {
  padding: 10px 12px;
  border-radius: 12px;
  background: #f6faf8;
  border: 1px solid #dce8e1;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.mtb-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 0.8rem;
  color: #1f4436;
}

.member-sheet-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ms-action-btn {
  flex: 1 1 auto;
  min-height: 40px;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid #cde0d6;
  background: #ffffff;
  color: #0b3b2a;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.14s ease, border-color 0.14s ease;
}

.ms-action-btn:hover:not(:disabled) {
  background: #f2f8f5;
}

.ms-action-btn.is-primary {
  background: var(--primary-gradient);
  border-color: transparent;
  color: #ffffff;
}

.ms-action-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.member-tx-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  overflow-y: auto;
}

.member-tx-heading {
  margin: 0;
  font-size: 0.76rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #547266;
}

.member-tx-empty {
  padding: 14px;
  border-radius: 12px;
  background: #f6faf8;
  text-align: center;
  font-size: 0.82rem;
  color: #547266;
}

.member-tx-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.member-tx-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 11px;
  border-radius: 10px;
  border: 1px solid #e5efe9;
  background: #fbfdfb;
}

.member-tx-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.member-tx-date {
  font-size: 0.8rem;
  font-weight: 700;
  color: #0b2e21;
}

.member-tx-note {
  font-size: 0.76rem;
  color: #365246;
}

.member-tx-by {
  font-size: 0.71rem;
  color: #648276;
}

.member-tx-amt {
  font-size: 0.84rem;
  font-weight: 800;
  color: #065f46;
  white-space: nowrap;
  flex-shrink: 0;
}

/* PDF Report Type Selector inside Print Modal */
.print-type-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.print-type-card {
  width: 100%;
  text-align: left;
  padding: 10px 12px;
  border-radius: 11px;
  border: 1.5px solid var(--gray-200);
  background: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 3px;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.print-type-card.active {
  border-color: var(--primary);
  background: rgba(10, 92, 64, 0.05);
}

.ptc-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.ptc-top strong {
  font-size: 0.84rem;
  color: var(--primary-dark);
}

.print-type-card > span {
  font-size: 0.74rem;
  color: var(--gray-600);
  line-height: 1.35;
}
</style>
