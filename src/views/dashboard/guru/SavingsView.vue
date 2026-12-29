<template>
  <div class="savings-view">
    <header class="page-header">
      <div class="header-content">
        <div>
          <h1>Notulen Keuangan</h1>
          <p>Kelola buku milik Anda, isi buku bersama TPQ, atau pantau buku guru lain</p>
        </div>
        <button class="btn-create" @click="openCreateModal">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>Buku Baru</span>
        </button>
      </div>
    </header>

    <!-- Panduan Penggunaan (collapsible) -->
    <div class="guide-box glass-card" :class="{ collapsed: guideCollapsed }">
      <button class="guide-toggle" type="button" @click="guideCollapsed = !guideCollapsed">
        <div class="guide-toggle-left">
          <span class="guide-icon-wrap" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          </span>
          <span class="guide-title">Panduan Akses & Jenis Buku Keuangan</span>
        </div>
        <div class="guide-toggle-right">
          <span class="guide-hint">{{ guideCollapsed ? 'Buka Panduan' : 'Tutup' }}</span>
          <svg class="guide-chevron" :class="{ rotated: !guideCollapsed }" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </button>
      <div class="guide-content" v-show="!guideCollapsed">
        <div class="guide-steps">
          <div class="guide-step">
            <div class="step-num">1</div>
            <div class="step-body">
              <strong>3 Pilihan Akses Buku</strong>
              <span><em>Pribadi</em> hanya untuk Anda & Admin. <em>Internal Guru</em> bisa dilihat semua guru di dashboard tanpa membuka tautan luar. <em>Publik</em> bisa dilihat guru lain sekaligus dipantau wali/umum lewat tautan khusus.</span>
            </div>
          </div>
          <div class="guide-step">
            <div class="step-num">2</div>
            <div class="step-body">
              <strong>Buku Bersama (Admin TPQ)</strong>
              <span>Buku yang dibuat Admin selalu terbuka untuk seluruh guru. Anda bisa ikut mencatat pemasukan & pengeluaran, serta mengedit atau menghapus catatan yang Anda buat sendiri.</span>
            </div>
          </div>
          <div class="guide-step">
            <div class="step-num">3</div>
            <div class="step-body">
              <strong>Jenis Santri vs Kas Umum</strong>
              <span>Pilih <em>Tabungan Santri</em> untuk iuran/tabungan per santri, atau <em>Kas Umum</em> untuk pencatatan kas guru, infaq, dan bendahara (bebas isi sumber pemasukan tanpa harus memilih santri).</span>
            </div>
          </div>
          <div class="guide-step">
            <div class="step-num">4</div>
            <div class="step-body">
              <strong>Buku Guru Lain (Hanya Baca)</strong>
              <span>Buku Internal atau Publik milik guru lain muncul di tab <em>Buku Guru Lain</em> untuk dipantau dan dicetak PDF, tanpa bisa mengubah datanya.</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Category Scope Tabs (Mobile-first segmented bar) -->
    <nav class="scope-tabs glass-card" aria-label="Kategori buku keuangan">
      <button
        type="button"
        class="scope-tab"
        :class="{ active: activeScope === 'mine' }"
        @click="activeScope = 'mine'"
      >
        <span class="scope-tab-label">Buku Saya</span>
        <span class="scope-count">{{ myBooks.length }}</span>
      </button>
      <button
        type="button"
        class="scope-tab"
        :class="{ active: activeScope === 'shared' }"
        @click="activeScope = 'shared'"
      >
        <span class="scope-tab-label">Buku TPQ</span>
        <span class="scope-count">{{ sharedAdminBooks.length }}</span>
      </button>
      <button
        type="button"
        class="scope-tab"
        :class="{ active: activeScope === 'others' }"
        @click="activeScope = 'others'"
      >
        <span class="scope-tab-label">Guru Lain</span>
        <span class="scope-count">{{ otherTeacherBooks.length }}</span>
      </button>
    </nav>

    <!-- Contextual Scope Hint -->
    <div v-if="!loading && activeScope === 'shared'" class="scope-notice scope-notice-shared">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
      <span><strong>Buku Bersama TPQ:</strong> Dibuat oleh Admin. Anda dapat melihat saldo dan ikut mencatat pemasukan maupun pengeluaran (nama Anda otomatis tercatat).</span>
    </div>
    <div v-else-if="!loading && activeScope === 'others'" class="scope-notice scope-notice-readonly">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
      <span><strong>Mode Pantau (Hanya Baca):</strong> Buku Internal Guru dan Publik milik rekan guru lain dapat Anda lihat riwayatnya dan cetak PDF, tanpa mengubah isi buku.</span>
    </div>

    <!-- Stats Row (Scoped to active tab so balances never mix!) -->
    <div class="stats-row" v-if="!loading">
      <div class="stat-pill glass-card">
        <div class="pill-icon-wrapper icon-books">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          </svg>
        </div>
        <div class="pill-info">
          <span class="pill-value tabular-num">{{ displayedBooks.length }}</span>
          <span class="pill-label">{{ scopeStatsLabels.total }}</span>
        </div>
      </div>

      <div class="stat-pill glass-card">
        <div class="pill-icon-wrapper icon-active">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>
        <div class="pill-info">
          <span class="pill-value tabular-num">{{ displayedBooks.filter(b => b.status === 'active').length }}</span>
          <span class="pill-label">Buku Aktif</span>
        </div>
      </div>

      <div class="stat-pill glass-card stat-saldo">
        <div class="pill-icon-wrapper icon-balance">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="2" y="6" width="20" height="12" rx="2" />
            <circle cx="12" cy="12" r="2" />
            <path d="M6 12h.01M18 12h.01" />
          </svg>
        </div>
        <div class="pill-info">
          <span class="pill-value text-balance tabular-num">{{ formatLedgerCurrency(displayedTotalBalance) }}</span>
          <span class="pill-label">{{ scopeStatsLabels.balance }}</span>
        </div>
      </div>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="loading" class="books-grid">
      <div v-for="i in 3" :key="i" class="book-card-skeleton glass-card"></div>
    </div>

    <!-- Empty State -->
    <div v-else-if="displayedBooks.length === 0" class="empty-state glass-card">
      <div class="empty-icon-circle">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
          <rect x="2" y="6" width="20" height="12" rx="2" />
          <circle cx="12" cy="12" r="2" />
          <path d="M6 12h.01M18 12h.01" />
        </svg>
      </div>
      <template v-if="activeScope === 'mine'">
        <h3>Belum Ada Buku Milik Anda</h3>
        <p>Buat buku catatan pertama Anda untuk mencatat tabungan santri, iuran kegiatan, atau kas kelompok.</p>
        <button class="btn-create m-auto" @click="openCreateModal">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>Buat Buku Pertama</span>
        </button>
      </template>
      <template v-else-if="activeScope === 'shared'">
        <h3>Belum Ada Buku Bersama TPQ</h3>
        <p>Buku keuangan yang dibuat oleh Admin TPQ akan otomatis muncul di sini agar seluruh guru bisa melihat dan ikut mencatat.</p>
      </template>
      <template v-else>
        <h3>Belum Ada Buku Terbuka dari Guru Lain</h3>
        <p>Buku milik rekan guru lain yang diatur ke mode Internal Guru atau Publik akan muncul di sini untuk dipantau.</p>
      </template>
    </div>

    <!-- Books Grid -->
    <div v-else class="books-grid">
      <div
        v-for="book in displayedBooks"
        :key="book.id"
        class="book-card glass-card"
        :class="{ closed: book.status === 'closed' }"
        @click="goToDetail(book.id)"
      >
        <div class="book-card-header">
          <div class="book-icon-box" :class="getBookType(book) === 'general' ? 'type-general' : 'type-santri'">
            <svg v-if="getBookType(book) === 'general'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="6" width="20" height="12" rx="2" />
              <circle cx="12" cy="12" r="2" />
              <path d="M6 12h.01M18 12h.01" />
            </svg>
            <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          </div>
          <div class="book-badges">
            <span class="book-status" :class="book.status">
              {{ book.status === 'active' ? 'Aktif' : 'Ditutup' }}
            </span>
            <span class="vis-badge" :class="getVisibilityMeta(book).badgeClass" :title="getVisibilityMeta(book).shortDesc">
              <svg v-if="getBookVisibility(book) === 'public'" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              <svg v-else-if="getBookVisibility(book) === 'internal'" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              </svg>
              <svg v-else width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              {{ getVisibilityMeta(book).label }}
            </span>
          </div>
        </div>

        <div class="book-meta-strip">
          <span class="type-pill">{{ getBookTypeCopy(book).shortLabel }}</span>
          <span v-if="!isOwnBook(book)" class="book-owner">Oleh {{ book.createdByName }}</span>
        </div>

        <h3 class="book-title">{{ book.title }}</h3>
        <p class="book-desc" v-if="book.description">{{ book.description }}</p>

        <div class="book-stats">
          <div class="bstat">
            <span class="bstat-val tabular-num">{{ book.santriCount || 0 }}</span>
            <span class="bstat-label">{{ getBookTypeCopy(book).memberWord }}</span>
          </div>
          <div class="bstat">
            <span class="bstat-val tabular-num">{{ book.totalTransactions || 0 }}</span>
            <span class="bstat-label">Transaksi</span>
          </div>
          <div class="bstat">
            <span class="bstat-val balance tabular-num">{{ formatLedgerCurrency(book.totalBalance || 0) }}</span>
            <span class="bstat-label">Saldo</span>
          </div>
        </div>

        <div class="book-footer">
          <span class="book-date">{{ formatDate(book.createdAt) }}</span>

          <!-- Own book dropdown menu -->
          <div v-if="isOwnBook(book)" class="book-menu-wrap" @click.stop>
            <button
              class="dots-btn"
              type="button"
              @click="toggleMenu(book.id)"
              :aria-expanded="openMenuId === book.id"
              aria-label="Menu Aksi Buku"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <circle cx="12" cy="5" r="1.5" />
                <circle cx="12" cy="12" r="1.5" />
                <circle cx="12" cy="19" r="1.5" />
              </svg>
            </button>
            <div v-if="openMenuId === book.id" class="book-dropdown">
              <button class="dd-item" type="button" @click="shareBookPublic(book); openMenuId = null">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
                Bagikan Tautan Publik
              </button>
              <button class="dd-item" type="button" @click="openEditModal(book); openMenuId = null">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
                Edit Buku & Akses
              </button>
              <button v-if="book.status === 'active'" class="dd-item warning" type="button" @click="confirmClose(book); openMenuId = null">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                Tutup Buku
              </button>
              <button v-else class="dd-item success" type="button" @click="reopenBook(book); openMenuId = null">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="1 4 1 10 7 10" />
                  <path d="M3.51 15a9 9 0 1 0 .49-4.95" />
                </svg>
                Buka Kembali
              </button>
              <div class="dd-divider"></div>
              <button class="dd-item danger" type="button" @click="confirmDelete(book); openMenuId = null">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14H6L5 6" />
                  <path d="M10 11v6M14 11v6" />
                  <path d="M9 6V4h6v2" />
                </svg>
                Hapus Buku
              </button>
            </div>
          </div>

          <!-- Shared Admin book CTA -->
          <span v-else-if="isAdminCreatedBook(book)" class="footer-cta cta-collab">
            <span>{{ book.status === 'active' ? 'Buka & Catat' : 'Lihat Arsip' }}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </span>

          <!-- Other teacher read-only CTA -->
          <span v-else class="footer-cta cta-readonly">
            <span>Lihat Saja</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </span>
        </div>
      </div>
    </div>

    <!-- Create/Edit Modal (Bottom-sheet friendly on mobile) -->
    <div v-if="showFormModal" class="modal-overlay" @click.self="closeFormModal">
      <div class="modal glass-card modal-sheet">
        <div class="modal-header">
          <h3>{{ editingBook ? 'Edit Buku & Pengaturan Akses' : 'Buat Buku Baru' }}</h3>
          <button class="close-btn" type="button" @click="closeFormModal" aria-label="Tutup">&times;</button>
        </div>

        <div class="form-group">
          <label class="form-label">Judul Buku *</label>
          <input
            v-model="form.title"
            type="text"
            class="form-input"
            placeholder="cth: Tabungan Ramadhan 2026 atau Kas Guru"
            maxlength="100"
          />
        </div>

        <div class="form-group">
          <label class="form-label">Deskripsi (Opsional)</label>
          <textarea
            v-model="form.description"
            class="form-input"
            rows="2"
            placeholder="Catatan singkat tentang tujuan buku ini..."
          ></textarea>
        </div>

        <!-- Jenis Pencatatan: Santri vs Kas Umum -->
        <div class="form-group">
          <label class="form-label">Jenis Pencatatan</label>
          <div class="choice-grid choice-grid-2">
            <button
              v-for="opt in BOOK_TYPE_OPTIONS"
              :key="opt.value"
              type="button"
              class="choice-card"
              :class="{ selected: form.bookType === opt.value }"
              @click="form.bookType = opt.value"
            >
              <div class="choice-top">
                <span class="choice-title">{{ opt.label }}</span>
                <span class="choice-radio" :class="{ checked: form.bookType === opt.value }"></span>
              </div>
              <span class="choice-desc">{{ opt.desc }}</span>
            </button>
          </div>
        </div>

        <!-- Target Iuran per Orang (Opsional) -->
        <div class="form-group">
          <label class="form-label">Target Iuran per Orang (Opsional)</label>
          <MoneyInput
            v-model="form.targetAmount"
            input-class="form-input"
            placeholder="Kosongkan jika tabungan bebas (cth: 100.000)"
            aria-label="Target iuran per orang"
          />
          <small class="form-hint">Jika diisi, status Lunas / Kurang otomatis dihitung di tampilan HP &amp; PDF Rekap.</small>
        </div>

        <!-- 3-Tier Visibility Selector -->
        <div class="form-group">
          <label class="form-label">Siapa yang Bisa Mengakses?</label>
          <div class="choice-list">
            <button
              v-for="opt in VISIBILITY_OPTIONS"
              :key="opt.value"
              type="button"
              class="choice-card choice-row"
              :class="{ selected: form.visibility === opt.value }"
              @click="form.visibility = opt.value"
            >
              <div class="choice-row-icon" :class="opt.badgeClass">
                <svg v-if="opt.value === 'public'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
                <svg v-else-if="opt.value === 'internal'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                </svg>
                <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <div class="choice-row-body">
                <div class="choice-top">
                  <span class="choice-title">{{ opt.label }}</span>
                  <span class="choice-radio" :class="{ checked: form.visibility === opt.value }"></span>
                </div>
                <span class="choice-desc">{{ opt.desc }}</span>
              </div>
            </button>
          </div>
        </div>

        <div class="modal-actions">
          <button class="btn-cancel" type="button" @click="closeFormModal">Batal</button>
          <button class="btn-save" type="button" @click="saveBook" :disabled="saving">
            {{ saving ? 'Menyimpan...' : (editingBook ? 'Simpan Perubahan' : 'Buat Buku') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Confirm Close Modal -->
    <div v-if="showCloseModal" class="modal-overlay" @click.self="showCloseModal = false">
      <div class="modal glass-card confirm-modal">
        <div class="confirm-icon-circle warning">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="11" width="18" height="11" rx="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <h3>Tutup Buku?</h3>
        <p>Buku "<strong>{{ closingBook?.title }}</strong>" akan ditutup. Tidak ada transaksi baru yang bisa ditambahkan atau diubah, namun riwayat tetap tersimpan.</p>
        <div class="modal-actions">
          <button class="btn-cancel" type="button" @click="showCloseModal = false">Batal</button>
          <button class="btn-close-book" type="button" @click="closeBook" :disabled="saving">
            {{ saving ? 'Menutup...' : 'Ya, Tutup Buku' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Confirm Delete Modal -->
    <div v-if="showDeleteModal" class="modal-overlay" @click.self="showDeleteModal = false">
      <div class="modal glass-card confirm-modal">
        <div class="confirm-icon-circle danger">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4h6v2" />
          </svg>
        </div>
        <h3>Hapus Buku?</h3>
        <p>Buku "<strong>{{ deletingBook?.title }}</strong>" akan dihapus permanen. Hanya buku yang belum memiliki transaksi yang bisa dihapus.</p>
        <div class="modal-actions">
          <button class="btn-cancel" type="button" @click="showDeleteModal = false">Batal</button>
          <button class="btn-delete" type="button" @click="deleteBook" :disabled="saving">
            {{ saving ? 'Menghapus...' : 'Ya, Hapus' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Share Modal -->
    <div data-draft="off" v-if="showShareModal && sharingBook" class="modal-overlay" @click.self="showShareModal = false">
      <div class="modal glass-card share-modal">
        <div class="modal-header">
          <div class="share-header-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            <h3>Bagikan Tautan Publik</h3>
          </div>
          <button class="close-btn" type="button" @click="showShareModal = false">&times;</button>
        </div>

        <div class="share-modal-body">
          <div v-if="getBookVisibility(sharingBook) !== 'public'" class="share-warning-box">
            <div class="share-warning-text">
              <strong>Buku Saat Ini Berstatus {{ getVisibilityMeta(sharingBook).label }}</strong>
              <p>
                Tautan publik hanya bisa dibuka oleh wali santri atau tamu jika status akses buku diubah ke <strong>Publik</strong>.
              </p>
              <button
                type="button"
                class="btn-enable-publish"
                :disabled="saving"
                @click="enablePublishAndShare"
              >
                {{ saving ? 'Mengaktifkan...' : 'Ubah ke Publik Sekarang' }}
              </button>
            </div>
          </div>

          <div v-else class="share-success-box">
            <div class="share-status-pill">
              <span class="pulse-dot"></span>
              <span>Status: Publik (Dapat Diakses Tanpa Login)</span>
            </div>

            <div class="form-group" style="margin-top: 0.85rem;">
              <label class="form-label">Tautan Web Publik:</label>
              <div class="copy-input-group">
                <input type="text" readonly :value="publicShareUrl" class="form-input copy-input" />
                <button type="button" class="btn-copy" @click="copyPublicUrl">
                  {{ copiedShareLink ? 'Tersalin' : 'Salin' }}
                </button>
              </div>
            </div>

            <div class="share-actions-grid">
              <a :href="whatsappShareUrl" target="_blank" rel="noopener noreferrer" class="btn-wa-share">
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                <span>Bagikan ke WA</span>
              </a>
              <a :href="publicShareUrl" target="_blank" class="btn-preview-public">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
                <span>Pratinjau Publik</span>
              </a>
            </div>
          </div>
        </div>

        <div class="modal-actions" style="margin-top: 1.25rem;">
          <button class="btn-cancel" type="button" @click="showShareModal = false">Tutup</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'
import MoneyInput from '@/components/MoneyInput.vue'
import { useToast } from '@/composables/useToast'
import { useAuthStore } from '@/stores/auth'
import { normalizeTargetAmount } from '@/utils/savingsReport'
import {
  VISIBILITY_OPTIONS,
  BOOK_TYPE_OPTIONS,
  isAdminCreatedBook,
  getBookVisibility,
  getBookType,
  getVisibilityMeta,
  getBookTypeCopy,
} from '@/utils/savingsMeta'

const router = useRouter()
const { success, error: showError } = useToast()
const authStore = useAuthStore()

const books = ref([])
const loading = ref(true)
const saving = ref(false)
const guideCollapsed = ref(true)
const openMenuId = ref(null)
const activeScope = ref('mine') // 'mine' | 'shared' | 'others'
const hasInitializedScope = ref(false)

const isOwnBook = (book) => book?.createdBy === authStore.user?.id

const myBooks = computed(() => books.value.filter((b) => isOwnBook(b)))
const sharedAdminBooks = computed(() => books.value.filter((b) => !isOwnBook(b) && isAdminCreatedBook(b)))
const otherTeacherBooks = computed(() => books.value.filter((b) => !isOwnBook(b) && !isAdminCreatedBook(b)))

const displayedBooks = computed(() => {
  if (activeScope.value === 'shared') return sharedAdminBooks.value
  if (activeScope.value === 'others') return otherTeacherBooks.value
  return myBooks.value
})

const scopeStatsLabels = computed(() => {
  if (activeScope.value === 'shared') {
    return { total: 'Buku Bersama', balance: 'Total Saldo Buku TPQ' }
  }
  if (activeScope.value === 'others') {
    return { total: 'Buku Guru Lain', balance: 'Total Saldo Terpantau' }
  }
  return { total: 'Buku Saya', balance: 'Total Saldo Buku Saya' }
})

const displayedTotalBalance = computed(() =>
  displayedBooks.value.reduce((sum, b) => sum + (Number(b.totalBalance) || 0), 0),
)

const toggleMenu = (id) => {
  openMenuId.value = openMenuId.value === id ? null : id
}

const showFormModal = ref(false)
const showCloseModal = ref(false)
const showDeleteModal = ref(false)
const showShareModal = ref(false)

const editingBook = ref(null)
const closingBook = ref(null)
const deletingBook = ref(null)
const sharingBook = ref(null)
const copiedShareLink = ref(false)

const form = ref({
  title: '',
  description: '',
  visibility: 'private',
  bookType: 'santri',
  targetAmount: '',
})

const formatCurrency = (num) => Math.abs(Math.round(Number(num) || 0)).toLocaleString('id-ID')
const formatLedgerCurrency = (num) => {
  const val = Math.round(Number(num) || 0)
  return `${val < 0 ? '-Rp ' : 'Rp '}${Math.abs(val).toLocaleString('id-ID')}`
}

const formatDate = (d) => {
  if (!d) return '-'
  const date = d?.seconds ? new Date(d.seconds * 1000) : new Date(d)
  return isNaN(date) ? '-' : date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

const publicShareUrl = computed(() => {
  if (!sharingBook.value) return ''
  return `${window.location.origin}/tabungan/${sharingBook.value.id}`
})

const whatsappShareUrl = computed(() => {
  if (!sharingBook.value) return ''
  const title = sharingBook.value.title || 'Buku Keuangan'
  const balance = formatLedgerCurrency(sharingBook.value.totalBalance || 0)
  const text = `Assalamu'alaikum Warahmatullahi Wabarakatuh.\n\nBerikut tautan transparansi pembukuan TPQ AMANAH:\n📖 *${title}*\n💰 Saldo Saat Ini: *${balance}*\n\nSilakan pantau riwayat dan rincian transaksi selengkapnya pada tautan resmi berikut:\n👉 ${publicShareUrl.value}\n\nJazakumullah khairan katsiran.`
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`
})

const shareBookPublic = (book) => {
  sharingBook.value = book
  copiedShareLink.value = false
  showShareModal.value = true
}

const copyPublicUrl = async () => {
  try {
    await navigator.clipboard.writeText(publicShareUrl.value)
    copiedShareLink.value = true
    success('Tautan publik berhasil disalin!')
    setTimeout(() => { copiedShareLink.value = false }, 2500)
  } catch {
    showError('Gagal menyalin tautan')
  }
}

const enablePublishAndShare = async () => {
  if (!sharingBook.value) return
  saving.value = true
  try {
    await api.put(`/savings/books/${sharingBook.value.id}`, { visibility: 'public' })
    const idx = books.value.findIndex((b) => b.id === sharingBook.value.id)
    if (idx !== -1) {
      books.value[idx] = { ...books.value[idx], visibility: 'public', isPublished: true }
      sharingBook.value = books.value[idx]
    }
    success('Buku diubah ke Publik! Kini bisa dipantau lewat tautan.')
  } catch (e) {
    showError(e.response?.data?.error || 'Gagal mengubah status buku menjadi publik')
  } finally {
    saving.value = false
  }
}

const fetchBooks = async () => {
  loading.value = true
  try {
    const { data } = await api.get('/savings/books')
    books.value = Array.isArray(data) ? data : []

    // Smart initial tab: if teacher has no own books yet, open Buku TPQ (or Guru Lain) so screen is immediately useful
    if (!hasInitializedScope.value) {
      hasInitializedScope.value = true
      if (myBooks.value.length > 0) {
        activeScope.value = 'mine'
      } else if (sharedAdminBooks.value.length > 0) {
        activeScope.value = 'shared'
      } else if (otherTeacherBooks.value.length > 0) {
        activeScope.value = 'others'
      } else {
        activeScope.value = 'mine'
      }
    }
  } catch {
    showError('Gagal memuat daftar buku keuangan')
  } finally {
    loading.value = false
  }
}

const goToDetail = (id) => router.push(`/dashboard/savings/${id}`)

const openCreateModal = () => {
  editingBook.value = null
  form.value = { title: '', description: '', visibility: 'private', bookType: 'santri', targetAmount: '' }
  showFormModal.value = true
}

const openEditModal = (book) => {
  editingBook.value = book
  form.value = {
    title: book.title,
    description: book.description || '',
    visibility: getBookVisibility(book),
    bookType: getBookType(book),
    targetAmount: normalizeTargetAmount(book?.targetAmount) || '',
  }
  showFormModal.value = true
}

const closeFormModal = () => {
  showFormModal.value = false
  editingBook.value = null
}

const saveBook = async () => {
  if (!form.value.title.trim() || form.value.title.trim().length < 3) {
    showError('Judul buku wajib diisi minimal 3 karakter')
    return
  }
  saving.value = true
  try {
    const payload = {
      title: form.value.title.trim(),
      description: form.value.description.trim(),
      visibility: form.value.visibility,
      isPublished: form.value.visibility === 'public',
      bookType: form.value.bookType,
      targetAmount: normalizeTargetAmount(form.value.targetAmount),
    }
    if (editingBook.value) {
      await api.put(`/savings/books/${editingBook.value.id}`, payload)
      success('Buku berhasil diperbarui')
    } else {
      await api.post('/savings/books', payload)
      activeScope.value = 'mine'
      const visLabel = getVisibilityMeta({ visibility: form.value.visibility }).label
      success(`Buku berhasil dibuat (${visLabel})`)
    }
    closeFormModal()
    await fetchBooks()
  } catch (e) {
    showError(e.response?.data?.error || 'Gagal menyimpan buku')
  } finally {
    saving.value = false
  }
}

const confirmClose = (book) => {
  closingBook.value = book
  showCloseModal.value = true
}

const closeBook = async () => {
  if (!closingBook.value) return
  saving.value = true
  try {
    await api.put(`/savings/books/${closingBook.value.id}`, { status: 'closed' })
    success('Buku berhasil ditutup')
    showCloseModal.value = false
    await fetchBooks()
  } catch (e) {
    showError(e.response?.data?.error || 'Gagal menutup buku')
  } finally {
    saving.value = false
  }
}

const reopenBook = async (book) => {
  try {
    await api.put(`/savings/books/${book.id}`, { status: 'active' })
    success('Buku berhasil dibuka kembali')
    await fetchBooks()
  } catch (e) {
    showError(e.response?.data?.error || 'Gagal membuka buku')
  }
}

const confirmDelete = (book) => {
  deletingBook.value = book
  showDeleteModal.value = true
}

const deleteBook = async () => {
  if (!deletingBook.value) return
  saving.value = true
  try {
    await api.delete(`/savings/books/${deletingBook.value.id}`)
    success('Buku berhasil dihapus')
    showDeleteModal.value = false
    await fetchBooks()
  } catch (e) {
    showError(e.response?.data?.error || 'Gagal menghapus buku')
  } finally {
    saving.value = false
  }
}

const closeOpenMenu = () => { openMenuId.value = null }

onMounted(() => {
  fetchBooks()
  document.addEventListener('click', closeOpenMenu)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', closeOpenMenu)
})
</script>

<style scoped>
.tabular-num {
  font-variant-numeric: tabular-nums;
}

@media (min-width: 1024px) {
  .savings-view {
    padding-top: 0;
  }
}

.page-header {
  margin-bottom: var(--space-lg);
}

.header-content {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-md);
  flex-wrap: wrap;
}

.page-header h1 {
  font-size: 1.65rem;
  font-weight: 700;
  color: var(--primary-dark);
  margin-bottom: 4px;
}

.page-header p {
  font-size: 0.9rem;
  color: var(--gray-600);
  line-height: 1.45;
}

@media (max-width: 640px) {
  .page-header h1 {
    font-size: 1.4rem;
  }

  .header-content {
    flex-direction: column;
    align-items: stretch;
  }

  .btn-create {
    width: 100%;
    justify-content: center;
  }
}

/* ── Panduan / Guide Box ── */
.guide-box {
  margin-bottom: var(--space-lg);
  overflow: hidden;
  transition: all 0.25s ease;
}

.guide-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 48px;
  padding: var(--space-md) var(--space-lg);
  text-align: left;
  transition: background 0.2s;
  background: transparent;
  border: none;
  cursor: pointer;
}

.guide-toggle:hover {
  background: rgba(10, 92, 64, 0.04);
}

.guide-toggle-left {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.guide-icon-wrap {
  width: 30px;
  height: 30px;
  border-radius: var(--radius-md);
  background: rgba(10, 92, 64, 0.1);
  color: var(--primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.guide-title {
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--primary-dark);
}

.guide-toggle-right {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.guide-hint {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--primary);
}

.guide-chevron {
  color: var(--gray-400);
  transition: transform 0.25s ease;
}

.guide-chevron.rotated {
  transform: rotate(180deg);
}

.guide-content {
  padding: 0 var(--space-lg) var(--space-lg);
}

.guide-steps {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-sm);
}

@media (max-width: 680px) {
  .guide-steps {
    grid-template-columns: 1fr;
  }
}

.guide-step {
  display: flex;
  gap: var(--space-sm);
  align-items: flex-start;
  padding: var(--space-md);
  background: rgba(10, 92, 64, 0.04);
  border-radius: var(--radius-lg);
  border: 1px solid rgba(10, 92, 64, 0.12);
}

.step-num {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--primary-gradient);
  color: white;
  font-size: 0.72rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.step-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.step-body strong {
  font-size: 0.82rem;
  color: var(--primary-dark);
  font-weight: 700;
}

.step-body span {
  font-size: 0.78rem;
  color: var(--gray-600);
  line-height: 1.48;
}

.step-body em {
  font-style: normal;
  font-weight: 600;
  color: var(--primary);
}

/* ── Scope Tabs (Mobile-First Segmented Bar) ── */
.scope-tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  padding: 6px;
  margin-bottom: var(--space-md);
}

.scope-tab {
  min-height: 44px;
  padding: 8px 10px;
  border-radius: var(--radius-lg);
  border: 1px solid transparent;
  background: transparent;
  color: var(--gray-600);
  font-weight: 700;
  font-size: 0.84rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.scope-tab:hover {
  background: rgba(10, 92, 64, 0.05);
  color: var(--primary-dark);
}

.scope-tab.active {
  background: var(--primary-gradient);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(10, 92, 64, 0.24);
}

.scope-count {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: var(--radius-full);
  background: rgba(10, 92, 64, 0.1);
  color: var(--primary-dark);
  font-variant-numeric: tabular-nums;
}

.scope-tab.active .scope-count {
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}

@media (max-width: 480px) {
  .scope-tab {
    font-size: 0.78rem;
    padding: 8px 6px;
    gap: 4px;
  }

  .scope-count {
    padding: 1px 6px;
    font-size: 0.68rem;
  }
}

/* ── Scope Notice Banner ── */
.scope-notice {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--radius-lg);
  font-size: 0.82rem;
  line-height: 1.5;
  margin-bottom: var(--space-md);
}

.scope-notice svg {
  flex-shrink: 0;
  margin-top: 2px;
}

.scope-notice-shared {
  background: rgba(10, 92, 64, 0.07);
  border: 1px solid rgba(10, 92, 64, 0.2);
  color: var(--primary-dark);
}

.scope-notice-readonly {
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  color: #334155;
}

/* ── Stats Row ── */
.stats-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-md);
  margin-bottom: var(--space-xl);
}

.stat-pill {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-lg);
}

.pill-icon-wrapper {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon-books {
  background: rgba(33, 150, 243, 0.12);
  color: #1976d2;
}

.icon-active {
  background: rgba(46, 125, 50, 0.12);
  color: #0f6b4a;
}

.icon-balance {
  background: rgba(245, 158, 11, 0.14);
  color: #b45309;
}

.pill-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.pill-value {
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--primary-dark);
  line-height: 1.2;
}

.pill-value.text-balance {
  font-size: clamp(1rem, 2.3vw, 1.25rem);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pill-label {
  font-size: 0.72rem;
  color: var(--gray-500);
  margin-top: 2px;
}

@media (max-width: 640px) {
  .stats-row {
    grid-template-columns: repeat(2, 1fr);
    gap: var(--space-sm);
    margin-bottom: var(--space-lg);
  }

  .stat-saldo {
    grid-column: 1 / -1;
  }

  .stat-pill {
    padding: var(--space-md);
  }

  .pill-icon-wrapper {
    width: 38px;
    height: 38px;
  }
}

/* ── Books Grid ── */
.books-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: var(--space-lg);
}

@media (max-width: 480px) {
  .books-grid {
    grid-template-columns: 1fr;
    gap: var(--space-md);
  }
}

.book-card-skeleton {
  height: 220px;
  border-radius: var(--radius-xl);
  animation: pulse 1.5s ease infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.45; }
}

.book-card {
  padding: var(--space-lg);
  cursor: pointer;
  transition: transform 0.22s ease, box-shadow 0.22s ease;
  position: relative;
  display: flex;
  flex-direction: column;
}

.book-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 14px 32px rgba(10, 92, 64, 0.13);
}

.book-card.closed {
  opacity: 0.76;
}

.book-card.closed:hover {
  transform: none;
}

.book-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-sm);
  margin-bottom: var(--space-sm);
}

.book-icon-box {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.book-icon-box.type-santri {
  background: rgba(10, 92, 64, 0.09);
  color: var(--primary);
}

.book-icon-box.type-general {
  background: rgba(217, 119, 6, 0.11);
  color: #b45309;
}

.book-badges {
  display: flex;
  gap: 6px;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.book-status {
  font-size: 0.66rem;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: var(--radius-full);
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.book-status.active {
  background: rgba(76, 175, 80, 0.14);
  color: var(--success);
}

.book-status.closed {
  background: rgba(158, 158, 158, 0.15);
  color: var(--gray-600);
}

.vis-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.68rem;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: var(--radius-full);
  white-space: nowrap;
}

.vis-badge.vis-public {
  background: rgba(21, 101, 192, 0.12);
  color: #1565c0;
}

.vis-badge.vis-internal {
  background: rgba(180, 83, 9, 0.12);
  color: #92400e;
}

.vis-badge.vis-private {
  background: rgba(100, 116, 139, 0.13);
  color: #475569;
}

.book-meta-strip {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}

.type-pill {
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--gray-600);
  background: var(--gray-100);
  padding: 2px 8px;
  border-radius: var(--radius-sm);
}

.book-owner {
  font-size: 0.74rem;
  color: var(--gray-500);
  font-weight: 500;
}

.book-title {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--primary-dark);
  margin-bottom: 4px;
  line-height: 1.35;
}

.book-desc {
  font-size: 0.8rem;
  color: var(--gray-500);
  margin-bottom: var(--space-md);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.45;
}

.book-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-xs);
  background: var(--gray-50);
  border-radius: var(--radius-lg);
  padding: var(--space-md) var(--space-sm);
  margin-top: auto;
  margin-bottom: var(--space-md);
}

.bstat {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  min-width: 0;
}

.bstat-val {
  font-weight: 700;
  color: var(--primary-dark);
  font-size: 0.88rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.bstat-val.balance {
  font-size: 0.78rem;
}

.bstat-label {
  font-size: 0.66rem;
  color: var(--gray-500);
  margin-top: 2px;
}

.book-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: var(--space-xs);
  min-height: 38px;
}

.book-date {
  font-size: 0.75rem;
  color: var(--gray-500);
}

.footer-cta {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.78rem;
  font-weight: 700;
  padding: 5px 10px;
  border-radius: var(--radius-md);
}

.cta-collab {
  background: rgba(10, 92, 64, 0.1);
  color: var(--primary-dark);
}

.cta-readonly {
  background: var(--gray-100);
  color: var(--gray-600);
}

/* ── Dots Dropdown Menu ── */
.book-menu-wrap {
  position: relative;
}

.dots-btn {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--gray-600);
  transition: all 0.2s;
  background: var(--gray-50);
  border: 1px solid var(--gray-200);
  cursor: pointer;
}

.dots-btn:hover {
  background: var(--gray-100);
  color: var(--gray-800);
}

.book-dropdown {
  position: absolute;
  right: 0;
  bottom: 46px;
  background: white;
  border-radius: var(--radius-lg);
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.16), 0 2px 8px rgba(0, 0, 0, 0.06);
  border: 1px solid var(--gray-200);
  min-width: 210px;
  z-index: 100;
  padding: 6px;
}

.dd-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 40px;
  padding: 8px 12px;
  border-radius: var(--radius-md);
  font-size: 0.84rem;
  color: var(--gray-700);
  text-align: left;
  transition: background 0.15s;
  background: transparent;
  border: none;
  cursor: pointer;
}

.dd-item:hover {
  background: var(--gray-100);
}

.dd-item.warning { color: var(--warning); }
.dd-item.success { color: var(--success); }
.dd-item.danger { color: var(--error); }
.dd-item.danger:hover { background: rgba(244, 67, 54, 0.08); }

.dd-divider {
  height: 1px;
  background: var(--gray-200);
  margin: 4px 0;
}

/* ── Empty State ── */
.empty-state {
  text-align: center;
  padding: var(--space-2xl) var(--space-lg);
}

.empty-icon-circle {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  margin: 0 auto var(--space-md);
  background: rgba(10, 92, 64, 0.08);
  color: var(--primary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-state h3 {
  color: var(--primary-dark);
  font-size: 1.1rem;
  font-weight: 700;
  margin-bottom: var(--space-xs);
}

.empty-state p {
  color: var(--gray-500);
  font-size: 0.88rem;
  max-width: 420px;
  margin: 0 auto var(--space-lg);
  line-height: 1.5;
}

/* ── Buttons ── */
.btn-create {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  min-height: 44px;
  padding: 10px 18px;
  background: var(--primary-gradient);
  color: white;
  border-radius: var(--radius-lg);
  font-weight: 600;
  font-size: 0.9rem;
  transition: all 0.2s;
  box-shadow: 0 4px 14px rgba(10, 92, 64, 0.28);
  white-space: nowrap;
  border: none;
  cursor: pointer;
}

.btn-create:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 22px rgba(10, 92, 64, 0.36);
}

.m-auto { margin: 0 auto; }

/* ── Choice Cards in Create/Edit Modal ── */
.choice-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

@media (max-width: 520px) {
  .choice-grid-2 {
    grid-template-columns: 1fr;
  }
}

.choice-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.choice-card {
  width: 100%;
  text-align: left;
  padding: 12px 13px;
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--gray-200);
  background: #ffffff;
  cursor: pointer;
  transition: border-color 0.18s, background 0.18s, box-shadow 0.18s;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.choice-card:hover {
  border-color: rgba(10, 92, 64, 0.45);
}

.choice-card.selected {
  border-color: var(--primary);
  background: rgba(10, 92, 64, 0.05);
  box-shadow: 0 0 0 3px rgba(10, 92, 64, 0.08);
}

.choice-row {
  flex-direction: row;
  align-items: flex-start;
  gap: 11px;
}

.choice-row-icon {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 2px;
}

.choice-row-icon.vis-public { background: rgba(21, 101, 192, 0.12); color: #1565c0; }
.choice-row-icon.vis-internal { background: rgba(180, 83, 9, 0.12); color: #92400e; }
.choice-row-icon.vis-private { background: rgba(100, 116, 139, 0.14); color: #475569; }

.choice-row-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.choice-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.choice-title {
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--primary-dark);
}

.choice-desc {
  font-size: 0.75rem;
  color: var(--gray-600);
  line-height: 1.42;
}

.choice-radio {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid var(--gray-300);
  flex-shrink: 0;
  position: relative;
  transition: border-color 0.15s;
}

.choice-radio.checked {
  border-color: var(--primary);
}

.choice-radio.checked::after {
  content: '';
  position: absolute;
  inset: 3px;
  border-radius: 50%;
  background: var(--primary);
}

/* ── Modals (Bottom-sheet on mobile) ── */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.52);
  z-index: var(--z-modal);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-md);
  backdrop-filter: blur(4px);
}

.modal {
  width: 100%;
  max-width: 520px;
  padding: var(--space-xl);
  max-height: 90vh;
  overflow-y: auto;
}

@media (max-width: 520px) {
  .modal-overlay {
    align-items: flex-end;
    padding: 0;
  }

  .modal-sheet,
  .modal {
    border-radius: 22px 22px 0 0;
    max-width: 100%;
    max-height: 92vh;
    padding: var(--space-lg);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-lg);
}

.modal-header h3 {
  font-size: 1.1rem;
  color: var(--primary-dark);
  font-weight: 700;
}

.close-btn {
  font-size: 1.5rem;
  color: var(--gray-500);
  line-height: 1;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  cursor: pointer;
  border-radius: var(--radius-md);
}

.close-btn:hover {
  color: var(--gray-800);
  background: var(--gray-100);
}

.form-group {
  margin-bottom: var(--space-md);
}

.form-label {
  display: block;
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--gray-700);
  margin-bottom: 6px;
}

.form-input {
  width: 100%;
  padding: 11px 14px;
  border: 1.5px solid var(--gray-200);
  border-radius: var(--radius-lg);
  font-size: 0.9rem;
  font-family: inherit;
  outline: none;
  background: #ffffff;
  transition: border-color 0.2s, box-shadow 0.2s;
  resize: vertical;
}

.form-input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(10, 92, 64, 0.1);
}

.modal-actions {
  display: flex;
  gap: var(--space-sm);
  justify-content: flex-end;
  margin-top: var(--space-lg);
}

@media (max-width: 480px) {
  .modal-actions {
    flex-direction: column-reverse;
  }

  .btn-cancel,
  .btn-save,
  .btn-close-book,
  .btn-delete {
    width: 100%;
    text-align: center;
    justify-content: center;
  }
}

.btn-cancel {
  min-height: 44px;
  padding: 10px 18px;
  border-radius: var(--radius-lg);
  color: var(--gray-700);
  background: var(--gray-100);
  font-weight: 600;
  border: none;
  cursor: pointer;
}

.btn-cancel:hover { background: var(--gray-200); }

.btn-save {
  min-height: 44px;
  padding: 10px 20px;
  border-radius: var(--radius-lg);
  background: var(--primary-gradient);
  color: white;
  font-weight: 600;
  border: none;
  cursor: pointer;
}

.btn-save:disabled,
.btn-close-book:disabled,
.btn-delete:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* ── Confirm Modal ── */
.confirm-modal {
  text-align: center;
  max-width: 420px;
}

.confirm-icon-circle {
  width: 58px;
  height: 58px;
  border-radius: 50%;
  margin: 0 auto var(--space-md);
  display: flex;
  align-items: center;
  justify-content: center;
}

.confirm-icon-circle.warning { background: rgba(245, 124, 0, 0.12); color: #e65100; }
.confirm-icon-circle.danger { background: rgba(211, 47, 47, 0.12); color: #c62828; }

.confirm-modal h3 {
  color: var(--primary-dark);
  margin-bottom: var(--space-xs);
  font-weight: 700;
}

.confirm-modal p {
  color: var(--gray-600);
  font-size: 0.88rem;
  line-height: 1.55;
  margin-bottom: var(--space-md);
}

.btn-close-book {
  min-height: 44px;
  padding: 10px 18px;
  border-radius: var(--radius-lg);
  background: linear-gradient(135deg, #f57c00, #ff9800);
  color: white;
  font-weight: 600;
  border: none;
  cursor: pointer;
}

.btn-delete {
  min-height: 44px;
  padding: 10px 18px;
  border-radius: var(--radius-lg);
  background: linear-gradient(135deg, #c62828, #f44336);
  color: white;
  font-weight: 600;
  border: none;
  cursor: pointer;
}

/* Share Modal */
.share-modal { max-width: 480px; }
.share-header-title { display: flex; align-items: center; gap: 8px; color: var(--primary-dark); }
.share-modal-body { margin-top: var(--space-xs); }

.share-warning-box {
  padding: var(--space-md);
  background: #fffbeb;
  border: 1px solid #fde68a;
  border-radius: var(--radius-lg);
  color: #92400e;
  font-size: 0.85rem;
}

.share-warning-text p {
  margin: 6px 0 12px 0;
  color: #78350f;
  line-height: 1.45;
  font-size: 0.82rem;
}

.btn-enable-publish {
  min-height: 40px;
  background: var(--primary);
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: var(--radius-md);
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
}

.btn-enable-publish:hover { background: var(--primary-dark); }

.share-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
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
}

.copy-input-group {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.copy-input {
  flex: 1;
  font-family: monospace;
  font-size: 0.8rem;
  padding: 9px 12px;
  background: #f8fafc;
}

.btn-copy {
  background: var(--primary);
  color: white;
  border: none;
  padding: 0 16px;
  border-radius: var(--radius-md);
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

.share-actions-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: var(--space-md);
}

.btn-wa-share,
.btn-preview-public {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 42px;
  padding: 9px 12px;
  border-radius: var(--radius-md);
  text-decoration: none;
  font-size: 0.82rem;
  font-weight: 700;
}

.btn-wa-share { background: #25d366; color: white; }
.btn-wa-share:hover { background: #20ba59; }
.btn-preview-public { background: #f1f5f9; color: #334155; }
.btn-preview-public:hover { background: #e2e8f0; }
</style>
