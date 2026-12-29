<template>
  <div class="admin-savings">
    <header class="page-header">
      <div class="header-row">
        <div>
          <h1>Rekap Notulen Keuangan</h1>
          <p>Kelola buku bersama TPQ dan pantau seluruh buku keuangan guru</p>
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

    <!-- Global Stats -->
    <div class="stats-grid" v-if="!loading">
      <div class="stat-card glass-card">
        <div class="stat-icon-box icon-books">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-val tabular-num">{{ allBooks.length }}</span>
          <span class="stat-label">Total Buku</span>
        </div>
      </div>

      <div class="stat-card glass-card">
        <div class="stat-icon-box icon-active">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-val tabular-num">{{ allBooks.filter(b => b.status === 'active').length }}</span>
          <span class="stat-label">Buku Aktif</span>
        </div>
      </div>

      <div class="stat-card glass-card stat-card-total">
        <div class="stat-icon-box icon-total">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="2" y="6" width="20" height="12" rx="2" />
            <circle cx="12" cy="12" r="2" />
            <path d="M6 12h.01M18 12h.01" />
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-val grand-amount tabular-num">{{ formatLedgerCurrency(grandTotal) }}</span>
          <span class="stat-label">Grand Total Saldo</span>
        </div>
      </div>

      <div class="stat-card glass-card">
        <div class="stat-icon-box icon-tx">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="2" width="6" height="4" rx="1" />
            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
            <line x1="9" y1="12" x2="15" y2="12" />
            <line x1="9" y1="16" x2="15" y2="16" />
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-val tabular-num">{{ totalTransactions }}</span>
          <span class="stat-label">Total Transaksi</span>
        </div>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="filter-bar glass-card" v-if="!loading && allBooks.length > 0">
      <div class="filter-search-wrap">
        <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input v-model="searchQ" type="text" class="search-input" placeholder="Cari judul buku..." />
      </div>

      <div class="filter-controls-wrap">
        <div class="filter-item">
          <label class="filter-label">Pembuat:</label>
          <select v-model="filterGuru" class="filter-select">
            <option value="">Semua</option>
            <option v-for="g in guruList" :key="g.id" :value="g.id">{{ g.name }}</option>
          </select>
        </div>

        <div class="filter-item">
          <label class="filter-label">Akses:</label>
          <select v-model="filterVisibility" class="filter-select">
            <option value="">Semua Akses</option>
            <option value="public">Publik</option>
            <option value="internal">Internal Guru</option>
            <option value="private">Pribadi</option>
          </select>
        </div>

        <div class="filter-item">
          <label class="filter-label">Status:</label>
          <select v-model="filterStatus" class="filter-select">
            <option value="">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="closed">Ditutup</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="loading" class="books-grid">
      <div v-for="i in 4" :key="i" class="book-skeleton glass-card"></div>
    </div>

    <!-- Empty State -->
    <div v-else-if="filteredBooks.length === 0" class="empty-state glass-card">
      <div class="empty-icon-circle">
        <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <rect x="2" y="6" width="20" height="12" rx="2" />
          <circle cx="12" cy="12" r="2" />
          <path d="M6 12h.01M18 12h.01" />
        </svg>
      </div>
      <h3>{{ allBooks.length === 0 ? 'Belum Ada Buku Catatan' : 'Tidak Ada Hasil' }}</h3>
      <p>{{ allBooks.length === 0 ? 'Buat buku pertama untuk memulai pembukuan bersama TPQ.' : 'Coba ubah kata kunci atau filter pencarian Anda.' }}</p>
    </div>

    <!-- Books List -->
    <div v-else class="books-grid">
      <div
        v-for="book in filteredBooks"
        :key="book.id"
        class="book-card glass-card"
        :class="{ closed: book.status === 'closed' }"
        @click="router.push(`/dashboard/savings/${book.id}`)"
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
            <span class="book-badge" :class="book.status">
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
          <span v-if="isAdminCreatedBook(book)" class="collab-pill">Kolaborasi Guru</span>
          <span class="guru-tag">Oleh {{ book.createdByName }}</span>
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
            <span class="bstat-val amount tabular-num">{{ formatLedgerCurrency(book.totalBalance || 0) }}</span>
            <span class="bstat-label">Saldo</span>
          </div>
        </div>

        <div class="book-footer">
          <span class="book-date">{{ formatDate(book.createdAt) }}</span>
          <span class="book-open-link">
            Buka Detail
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </span>
        </div>
      </div>
    </div>

    <!-- Create Book Modal -->
    <div v-if="showCreateModal" class="modal-overlay" @click.self="showCreateModal = false">
      <div class="modal glass-card modal-sheet">
        <div class="modal-header">
          <h3>Buat Buku Bersama TPQ</h3>
          <button class="close-btn" type="button" @click="showCreateModal = false">&times;</button>
        </div>

        <div class="form-group">
          <label class="form-label">Judul Buku *</label>
          <input
            v-model="createForm.title"
            type="text"
            class="form-input"
            placeholder="cth: Kas Operasional TPQ 2026"
            maxlength="100"
          />
        </div>

        <div class="form-group">
          <label class="form-label">Deskripsi (Opsional)</label>
          <textarea
            v-model="createForm.description"
            class="form-input"
            rows="2"
            placeholder="Catatan tentang buku ini..."
          ></textarea>
        </div>

        <!-- Jenis Pencatatan -->
        <div class="form-group">
          <label class="form-label">Jenis Pencatatan</label>
          <div class="choice-grid-2">
            <button
              v-for="opt in BOOK_TYPE_OPTIONS"
              :key="opt.value"
              type="button"
              class="choice-card"
              :class="{ selected: createForm.bookType === opt.value }"
              @click="createForm.bookType = opt.value"
            >
              <div class="choice-top">
                <span class="choice-title">{{ opt.label }}</span>
                <span class="choice-radio" :class="{ checked: createForm.bookType === opt.value }"></span>
              </div>
              <span class="choice-desc">{{ opt.desc }}</span>
            </button>
          </div>
        </div>

        <!-- Target Iuran per Orang (Opsional) -->
        <div class="form-group">
          <label class="form-label">Target Iuran per Orang (Opsional)</label>
          <MoneyInput
            v-model="createForm.targetAmount"
            input-class="form-input"
            placeholder="Kosongkan jika tabungan bebas (cth: 100.000)"
            aria-label="Target iuran per orang"
          />
        </div>

        <!-- Akses Buku Admin (Internal Guru / Publik - selalu terbuka untuk guru) -->
        <div class="form-group">
          <label class="form-label">Akses Buku</label>
          <div class="choice-list">
            <button
              v-for="opt in adminVisibilityOptions"
              :key="opt.value"
              type="button"
              class="choice-card choice-row"
              :class="{ selected: createForm.visibility === opt.value }"
              @click="createForm.visibility = opt.value"
            >
              <div class="choice-row-icon" :class="opt.badgeClass">
                <svg v-if="opt.value === 'public'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
                <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                </svg>
              </div>
              <div class="choice-row-body">
                <div class="choice-top">
                  <span class="choice-title">{{ opt.label }}</span>
                  <span class="choice-radio" :class="{ checked: createForm.visibility === opt.value }"></span>
                </div>
                <span class="choice-desc">{{ opt.adminDesc || opt.desc }}</span>
              </div>
            </button>
          </div>
        </div>

        <div class="modal-actions">
          <button class="btn-cancel" type="button" @click="showCreateModal = false">Batal</button>
          <button class="btn-save" type="button" @click="createBook" :disabled="creating">
            {{ creating ? 'Menyimpan...' : 'Buat Buku' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'
import MoneyInput from '@/components/MoneyInput.vue'
import { useToast } from '@/composables/useToast'
import { normalizeTargetAmount } from '@/utils/savingsReport'
import {
  BOOK_TYPE_OPTIONS,
  isAdminCreatedBook,
  getBookVisibility,
  getBookType,
  getVisibilityMeta,
  getVisibilityOptionsForBook,
  getBookTypeCopy,
} from '@/utils/savingsMeta'

const router = useRouter()
const { success, error: showError } = useToast()

const adminVisibilityOptions = getVisibilityOptionsForBook({ isAdminBook: true })

const allBooks = ref([])
const loading = ref(true)
const showCreateModal = ref(false)
const creating = ref(false)
const createForm = ref({
  title: '',
  description: '',
  visibility: 'internal',
  bookType: 'general',
  targetAmount: '',
})
const filterGuru = ref('')
const filterVisibility = ref('')
const filterStatus = ref('')
const searchQ = ref('')

const grandTotal = computed(() => allBooks.value.reduce((s, b) => s + (Number(b.totalBalance) || 0), 0))
const totalTransactions = computed(() => allBooks.value.reduce((s, b) => s + (Number(b.totalTransactions) || 0), 0))

const guruList = computed(() => {
  const map = new Map()
  allBooks.value.forEach((b) => {
    if (!map.has(b.createdBy)) map.set(b.createdBy, { id: b.createdBy, name: b.createdByName })
  })
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name))
})

const filteredBooks = computed(() => {
  return allBooks.value.filter((b) => {
    if (filterGuru.value && b.createdBy !== filterGuru.value) return false
    if (filterVisibility.value && getBookVisibility(b) !== filterVisibility.value) return false
    if (filterStatus.value && b.status !== filterStatus.value) return false
    if (searchQ.value && !b.title.toLowerCase().includes(searchQ.value.toLowerCase())) return false
    return true
  })
})

const formatLedgerCurrency = (n) => {
  const val = Math.round(Number(n) || 0)
  return `${val < 0 ? '-Rp ' : 'Rp '}${Math.abs(val).toLocaleString('id-ID')}`
}

const formatDate = (d) => {
  if (!d) return '-'
  const dt = d?.seconds ? new Date(d.seconds * 1000) : new Date(d)
  return isNaN(dt) ? '-' : dt.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

const openCreateModal = () => {
  createForm.value = { title: '', description: '', visibility: 'internal', bookType: 'general', targetAmount: '' }
  showCreateModal.value = true
}

const createBook = async () => {
  if (!createForm.value.title.trim() || createForm.value.title.trim().length < 3) {
    showError('Judul buku wajib diisi minimal 3 karakter')
    return
  }
  creating.value = true
  try {
    await api.post('/savings/books', {
      title: createForm.value.title.trim(),
      description: createForm.value.description.trim(),
      visibility: createForm.value.visibility,
      isPublished: createForm.value.visibility === 'public',
      bookType: createForm.value.bookType,
      targetAmount: normalizeTargetAmount(createForm.value.targetAmount),
    })
    const visLabel = getVisibilityMeta({ visibility: createForm.value.visibility, createdByRole: 'admin' }).label
    success(`Buku berhasil dibuat (${visLabel}) dan terbuka untuk seluruh guru`)
    showCreateModal.value = false
    const { data } = await api.get('/savings/books')
    allBooks.value = data
  } catch (e) {
    showError(e.response?.data?.error || 'Gagal membuat buku')
  } finally {
    creating.value = false
  }
}

onMounted(async () => {
  try {
    const { data } = await api.get('/savings/books')
    allBooks.value = data
  } catch {
    showError('Gagal memuat data tabungan')
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.tabular-num { font-variant-numeric: tabular-nums; }
.admin-savings { padding-top: 0; }
.page-header { margin-bottom: var(--space-lg); }

.header-row {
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
  font-size: 0.92rem;
  color: var(--gray-600);
}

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
  box-shadow: 0 4px 14px rgba(10, 92, 64, 0.28);
  white-space: nowrap;
  transition: all 0.2s;
  border: none;
  cursor: pointer;
}

.btn-create:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 22px rgba(10, 92, 64, 0.36);
}

@media (max-width: 640px) {
  .page-header h1 { font-size: 1.4rem; }
  .header-row { flex-direction: column; align-items: stretch; }
  .btn-create { width: 100%; justify-content: center; }
}

/* ── Stats Grid ── */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
}

@media (max-width: 1024px) {
  .stats-grid { grid-template-columns: repeat(2, 1fr); }
}

@media (max-width: 640px) {
  .stats-grid { grid-template-columns: repeat(2, 1fr); gap: var(--space-sm); }
  .stat-card-total { grid-column: 1 / -1; }
  .stat-card { padding: var(--space-md) !important; }
  .stat-icon-box { width: 38px !important; height: 38px !important; }
}

.stat-card {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-lg);
}

.stat-icon-box {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon-books { background: rgba(33, 150, 243, 0.12); color: #1976d2; }
.icon-active { background: rgba(46, 125, 50, 0.12); color: #0f6b4a; }
.icon-total { background: rgba(245, 158, 11, 0.14); color: #b45309; }
.icon-tx { background: rgba(14, 165, 233, 0.14); color: #0284c7; }

.stat-info { display: flex; flex-direction: column; min-width: 0; }
.stat-val { font-size: 1.15rem; font-weight: 700; color: var(--primary-dark); line-height: 1.2; }
.stat-val.grand-amount { font-size: clamp(1rem, 2.3vw, 1.25rem); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.stat-label { font-size: 0.72rem; color: var(--gray-500); margin-top: 2px; }

/* ── Filter Bar ── */
.filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  padding: var(--space-md) var(--space-lg);
  margin-bottom: var(--space-lg);
  flex-wrap: wrap;
}

.filter-search-wrap {
  position: relative;
  flex: 1;
  min-width: 200px;
  display: flex;
  align-items: center;
}

.search-icon { position: absolute; left: 14px; color: var(--gray-400); pointer-events: none; }

.search-input {
  width: 100%;
  min-height: 42px;
  padding: 9px 14px 9px 38px;
  border: 1.5px solid var(--gray-200);
  border-radius: var(--radius-lg);
  font-size: 0.875rem;
  outline: none;
  background: white;
}

.search-input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(10, 92, 64, 0.1);
}

.filter-controls-wrap {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  flex-wrap: wrap;
}

.filter-item { display: flex; align-items: center; gap: 6px; }
.filter-label { font-size: 0.78rem; font-weight: 600; color: var(--gray-600); white-space: nowrap; }

.filter-select {
  min-height: 40px;
  padding: 8px 10px;
  border: 1.5px solid var(--gray-200);
  border-radius: var(--radius-lg);
  font-size: 0.84rem;
  background: white;
  outline: none;
  cursor: pointer;
}

.filter-select:focus { border-color: var(--primary); }

@media (max-width: 640px) {
  .filter-bar { padding: var(--space-md); flex-direction: column; align-items: stretch; gap: var(--space-sm); }
  .filter-controls-wrap { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .filter-item { flex-direction: column; align-items: stretch; gap: 3px; }
  .filter-select { width: 100%; font-size: 0.78rem; padding: 8px 6px; }
}

@media (max-width: 400px) {
  .filter-controls-wrap { grid-template-columns: 1fr; }
}

/* ── Books Grid ── */
.books-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: var(--space-lg);
}

@media (max-width: 480px) {
  .books-grid { grid-template-columns: 1fr; gap: var(--space-md); }
}

.book-skeleton { height: 220px; border-radius: var(--radius-xl); animation: pulse 1.5s ease infinite; }
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }

.book-card {
  padding: var(--space-lg);
  cursor: pointer;
  transition: transform 0.22s ease, box-shadow 0.22s ease;
  display: flex;
  flex-direction: column;
  position: relative;
}

.book-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 14px 32px rgba(10, 92, 64, 0.13);
}

.book-card.closed { opacity: 0.76; }
.book-card.closed:hover { transform: none; }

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

.book-icon-box.type-santri { background: rgba(10, 92, 64, 0.09); color: var(--primary); }
.book-icon-box.type-general { background: rgba(217, 119, 6, 0.11); color: #b45309; }

.book-badges {
  display: flex;
  gap: 6px;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.book-badge {
  font-size: 0.66rem;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: var(--radius-full);
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.book-badge.active { background: rgba(76, 175, 80, 0.14); color: var(--success); }
.book-badge.closed { background: rgba(158, 158, 158, 0.15); color: var(--gray-600); }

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

.vis-badge.vis-public { background: rgba(21, 101, 192, 0.12); color: #1565c0; }
.vis-badge.vis-internal { background: rgba(180, 83, 9, 0.12); color: #92400e; }
.vis-badge.vis-private { background: rgba(100, 116, 139, 0.13); color: #475569; }

.book-meta-strip {
  display: flex;
  align-items: center;
  gap: 6px;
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

.collab-pill {
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--primary-dark);
  background: rgba(10, 92, 64, 0.1);
  padding: 2px 8px;
  border-radius: var(--radius-sm);
}

.guru-tag { font-size: 0.73rem; color: var(--gray-500); }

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

.bstat { display: flex; flex-direction: column; align-items: center; text-align: center; min-width: 0; }
.bstat-val { font-weight: 700; color: var(--primary-dark); font-size: 0.88rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.bstat-val.amount { font-size: 0.78rem; }
.bstat-label { font-size: 0.66rem; color: var(--gray-500); margin-top: 2px; }

.book-footer { display: flex; align-items: center; justify-content: space-between; padding-top: var(--space-xs); }
.book-date { font-size: 0.75rem; color: var(--gray-500); }
.book-open-link { font-size: 0.78rem; font-weight: 700; color: var(--primary); display: inline-flex; align-items: center; gap: 3px; }

/* ── Empty State ── */
.empty-state { text-align: center; padding: var(--space-2xl) var(--space-lg); }
.empty-icon-circle { width: 72px; height: 72px; border-radius: 50%; margin: 0 auto var(--space-md); background: rgba(10, 92, 64, 0.08); color: var(--primary); display: flex; align-items: center; justify-content: center; }
.empty-state h3 { color: var(--primary-dark); font-size: 1.1rem; font-weight: 700; margin-bottom: var(--space-xs); }
.empty-state p { color: var(--gray-500); font-size: 0.88rem; max-width: 420px; margin: 0 auto; line-height: 1.5; }

/* ── Choice Cards ── */
.choice-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
@media (max-width: 520px) { .choice-grid-2 { grid-template-columns: 1fr; } }
.choice-list { display: flex; flex-direction: column; gap: 8px; }

.choice-card {
  width: 100%;
  text-align: left;
  padding: 12px 13px;
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--gray-200);
  background: #ffffff;
  cursor: pointer;
  transition: border-color 0.18s, background 0.18s;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.choice-card:hover { border-color: rgba(10, 92, 64, 0.45); }
.choice-card.selected { border-color: var(--primary); background: rgba(10, 92, 64, 0.05); box-shadow: 0 0 0 3px rgba(10, 92, 64, 0.08); }
.choice-row { flex-direction: row; align-items: flex-start; gap: 11px; }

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

.choice-row-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.choice-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.choice-title { font-size: 0.86rem; font-weight: 700; color: var(--primary-dark); }
.choice-desc { font-size: 0.75rem; color: var(--gray-600); line-height: 1.42; }

.choice-radio {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid var(--gray-300);
  flex-shrink: 0;
  position: relative;
}
.choice-radio.checked { border-color: var(--primary); }
.choice-radio.checked::after { content: ''; position: absolute; inset: 3px; border-radius: 50%; background: var(--primary); }

/* ── Modal ── */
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
  .modal-overlay { align-items: flex-end; padding: 0; }
  .modal-sheet { border-radius: 22px 22px 0 0; max-width: 100%; max-height: 92vh; padding: var(--space-lg); }
}

.modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-lg); }
.modal-header h3 { font-size: 1.1rem; color: var(--primary-dark); font-weight: 700; }
.close-btn { font-size: 1.5rem; color: var(--gray-500); width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; background: transparent; border: none; cursor: pointer; border-radius: var(--radius-md); }
.close-btn:hover { color: var(--gray-800); background: var(--gray-100); }

.form-group { margin-bottom: var(--space-md); }
.form-label { display: block; font-size: 0.84rem; font-weight: 700; color: var(--gray-700); margin-bottom: 6px; }
.form-input { width: 100%; padding: 11px 14px; border: 1.5px solid var(--gray-200); border-radius: var(--radius-lg); font-size: 0.9rem; font-family: inherit; outline: none; background: #ffffff; resize: vertical; }
.form-input:focus { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(10, 92, 64, 0.1); }

.modal-actions { display: flex; gap: var(--space-sm); justify-content: flex-end; margin-top: var(--space-lg); }
@media (max-width: 480px) {
  .modal-actions { flex-direction: column-reverse; }
  .btn-cancel, .btn-save { width: 100%; text-align: center; justify-content: center; }
}

.btn-cancel { min-height: 44px; padding: 10px 18px; border-radius: var(--radius-lg); color: var(--gray-700); background: var(--gray-100); font-weight: 600; border: none; cursor: pointer; }
.btn-cancel:hover { background: var(--gray-200); }
.btn-save { min-height: 44px; padding: 10px 20px; border-radius: var(--radius-lg); background: var(--primary-gradient); color: white; font-weight: 600; border: none; cursor: pointer; }
.btn-save:disabled { opacity: 0.6; cursor: not-allowed; }
</style>
