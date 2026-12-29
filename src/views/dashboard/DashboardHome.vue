<template>
  <div class="dashboard-home">
    <header class="page-header">
      <h1>Dashboard</h1>
      <p>Selamat datang, {{ user?.displayName }}!</p>
    </header>

    <!-- Pending Kalender TPQ proposals banner (eye-catching trigger for BOTH Admin & Guru;
         dismissible per proposal ID so new proposals reappear automatically, and auto-clears once executed by Admin) -->
    <div v-if="visibleKalenderProposals.length" class="dash-kal-prop" role="status">
      <router-link :to="kalenderProposalTarget" class="dash-kal-prop-link">
        <span class="dash-kal-prop-badge" aria-hidden="true">{{ visibleKalenderProposals.length }}</span>
        <span class="dash-kal-prop-text">
          <strong class="dash-kal-prop-title">
            <template v-if="visibleKalenderProposals.length === 1">
              Usulan Kalender TPQ: {{ visibleKalenderProposals[0].title }}
            </template>
            <template v-else>
              {{ visibleKalenderProposals.length }} Usulan Agenda di Kalender TPQ
            </template>
          </strong>
          <small class="dash-kal-prop-sub">
            <template v-if="visibleKalenderProposals.length === 1">
              {{ visibleKalenderProposals[0].whenLabel }} · oleh {{ visibleKalenderProposals[0].createdByName }} ·
              {{ isAdmin ? 'Ketuk untuk tinjau & tetapkan' : 'Ketuk untuk lihat & ikut diskusi' }}
            </template>
            <template v-else>
              Termasuk "{{ visibleKalenderProposals[0].title }}" ({{ visibleKalenderProposals[0].whenLabel }}) ·
              {{ isAdmin ? 'Ketuk untuk tinjau semua' : 'Ketuk untuk lihat & ikut diskusi' }}
            </template>
          </small>
        </span>
        <span class="dash-kal-prop-cta" aria-hidden="true">Lihat ›</span>
      </router-link>
      <button
        type="button"
        class="dash-kal-prop-close"
        aria-label="Tutup pemberitahuan usulan agenda"
        title="Tutup sementara"
        @click="dismissKalenderBanner"
      >
        <LineIcon name="x" :size="16" />
      </button>
    </div>

    <!-- New feature / Panduan reminder strip (admin & guru, dismissed per device) -->
    <div v-if="staffNewFeatures.length" class="dash-new-feat" role="status">
      <router-link
        :to="{ path: '/dashboard/panduan', query: { topik: staffNewFeatures.length > 1 ? 'baru' : staffNewFeatures[0].topics[staffRole] } }"
        class="dash-new-feat-link"
      >
        <span class="dash-new-feat-icon" aria-hidden="true">
          <LineIcon name="sparkle" :size="18" />
        </span>
        <span class="dash-new-feat-text">
          <span class="dash-new-feat-title">Baru: {{ releaseTitle(staffNewFeatures[0], staffRole) }}</span>
          <small>
            {{
              staffNewFeatures.length > 1
                ? `dan ${staffNewFeatures.length - 1} pembaruan lainnya · Buka Panduan`
                : 'Lihat panduan fitur baru ini →'
            }}
          </small>
        </span>
      </router-link>
      <button
        type="button"
        class="dash-new-feat-close"
        aria-label="Tutup pemberitahuan fitur baru"
        @click="dismissStaffNews"
      >
        <LineIcon name="x" :size="16" />
      </button>
    </div>

    <!-- the admin: what waits, today, and how the TPQ is doing (AdminDashboard.vue); the teachers keep theirs -->
    <AdminDashboard v-if="isAdmin" />
    <template v-else>

    <!-- New registrants waiting to be contacted (admin, or a guru given "Pendaftaran santri"). While the count loads,
         a skeleton holds its place when there were registrants last time (utils/cardMemory.js) -->
    <div v-if="seesRegistrations && regLoading && regExpected && !newRegistrations" class="reg-alert reg-skeleton" role="status" aria-busy="true">
      <span class="reg-sr-only">Memuat pendaftar baru</span>
      <span class="reg-alert-num reg-bone" aria-hidden="true"></span>
      <span class="reg-alert-text" aria-hidden="true">
        <span class="reg-bone reg-bone-line"></span>
        <span class="reg-bone reg-bone-line reg-bone-short"></span>
      </span>
    </div>
    <router-link v-else-if="seesRegistrations && newRegistrations" to="/dashboard/pendaftaran" class="reg-alert">
      <span class="reg-alert-num">{{ newRegistrations }}</span>
      <span class="reg-alert-text">
        <strong>Pendaftar baru menunggu dihubungi</strong>
        <span>Hubungi wali lewat WhatsApp, lalu jadwalkan penempatan jilid.</span>
      </span>
      <span class="reg-alert-go" aria-hidden="true">›</span>
    </router-link>

    <!-- Kelengkapan LPJ (hanya guru yang masuk LPJ) -->
    <LpjStatusCard v-if="isGuru" />

    <!-- the teacher: today's tasks, izin from the parents, who needs attention, my KBM, my jilid (GuruDashboard.vue) -->
    <GuruDashboard v-if="isGuru" />

    <!-- the special access this guru was given: one card each, to where it is used; nothing given -> nothing shown -->
    <section v-if="isGuru && accessCards.length" class="permissions-actions" aria-labelledby="akses-khusus-title">
      <h2 id="akses-khusus-title">Akses Khusus</h2>
      <div class="action-grid">
        <router-link v-for="c in accessCards" :key="c.id" :to="c.to" class="action-card glass-card permission-card">
          <div class="action-icon permission-icon"><LineIcon :name="c.icon" :size="24" /></div>
          <span class="access-label">{{ c.label }}</span>
          <small class="access-hint">{{ c.hint }}</small>
        </router-link>
        <!-- the PDF of every guru's attendance this month, in one tap (part of Rekap Absensi) -->
        <button v-if="hasPermission('admin-attendance-view')" type="button" class="action-card glass-card permission-card"
          @click="handleExportPDF" :disabled="exporting">
          <div class="action-icon permission-icon"><LineIcon name="file" :size="24" /></div>
          <span class="access-label">{{ exporting ? 'Mengunduh...' : 'Export PDF' }}</span>
          <small class="access-hint">Rekap absensi bulan ini</small>
        </button>
      </div>
    </section>
    </template>
  </div>
</template>

<script setup>
import { usePendaftaranCount } from '@/composables/usePendaftaranCount'
import {
  useKalenderProposals,
  readDismissedProposalIds,
  dismissProposalIds,
  filterVisibleProposalBanner,
} from '@/composables/useKalenderProposals'
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import api from '@/services/api'
import SkeletonLoader from '@/components/SkeletonLoader.vue'
import LpjStatusCard from '@/components/LpjStatusCard.vue'
import AdminDashboard from '@/views/dashboard/admin/AdminDashboard.vue'
import GuruDashboard from '@/views/dashboard/guru/GuruDashboard.vue'
import { loadPdfLibs } from '@/utils/pdf'
import { useToast } from '@/composables/useToast'
import LineIcon from '@/components/LineIcon.vue'
import { ACCESS_CARDS } from '@/utils/guruRights'
import { expectCard, rememberCard } from '@/utils/cardMemory'
import { unseenReleases, markReleasesSeen, releaseTitle } from '@/content/panduan'

const { success, error: showError } = useToast()

const authStore = useAuthStore()

const user = computed(() => authStore.user)
const isAdmin = computed(() => authStore.isAdmin)
const staffRole = computed(() => (isAdmin.value ? 'admin' : authStore.isGuru ? 'guru' : ''))
const staffNewFeatures = ref([])

function refreshStaffNews() {
  staffNewFeatures.value = staffRole.value ? unseenReleases(staffRole.value) : []
}

function dismissStaffNews() {
  if (!staffRole.value || !staffNewFeatures.value.length) return
  markReleasesSeen(
    staffRole.value,
    staffNewFeatures.value.map((r) => r.id),
  )
  refreshStaffNews()
}

refreshStaffNews()
watch(staffRole, refreshStaffNews)
onMounted(() => window.addEventListener('panduan-seen', refreshStaffNews))
onBeforeUnmount(() => window.removeEventListener('panduan-seen', refreshStaffNews))

// Pending Kalender TPQ proposals banner (shared store, smart per-proposal ID dismissal)
const { items: kalenderProposals, refresh: refreshKalenderProposals } = useKalenderProposals()
const proposalUid = computed(() => authStore.user?.uid || authStore.user?.id || '')
const dismissedProposalIds = ref(readDismissedProposalIds(proposalUid.value))
watch(proposalUid, (uid) => {
  dismissedProposalIds.value = readDismissedProposalIds(uid)
})
const visibleKalenderProposals = computed(() =>
  staffRole.value ? filterVisibleProposalBanner(kalenderProposals.value, dismissedProposalIds.value) : [],
)
const kalenderProposalTarget = computed(() => {
  const first = visibleKalenderProposals.value[0]
  return {
    path: '/dashboard/kalender',
    query: {
      usulan: '1',
      ...(first?.year ? { year: String(first.year) } : {}),
    },
  }
})
function dismissKalenderBanner() {
  if (!proposalUid.value || !visibleKalenderProposals.value.length) return
  dismissedProposalIds.value = dismissProposalIds(
    proposalUid.value,
    visibleKalenderProposals.value.map((p) => p.id),
  )
}
onMounted(() => {
  if (staffRole.value) refreshKalenderProposals()
})
const { count: newRegistrations, refresh: refreshRegistrations } = usePendaftaranCount()
const seesRegistrations = computed(() => isAdmin.value || (authStore.user?.permissions?.features || []).includes('pendaftaran'))
const regUid = authStore.user?.uid || authStore.user?.id || ''
const regExpected = expectCard('pendaftaran', regUid, false)
const regLoading = ref(false)
onMounted(() => {
  if (!seesRegistrations.value) return
  regLoading.value = true
  Promise.resolve(refreshRegistrations()).finally(() => {
    regLoading.value = false
    rememberCard('pendaftaran', regUid, Number(newRegistrations.value) > 0)
  })
})
const isGuru = computed(() => authStore.isGuru)
const isSantri = computed(() => authStore.isSantri)

// Permissions helpers
const hasCustomPermissions = computed(() => {
  return isGuru.value && user.value?.permissions?.features?.length > 0
})

// one card per special access given (a feature with no card shows nothing)
const accessCards = computed(() => (isGuru.value ? ACCESS_CARDS.filter((c) => hasPermission(c.id)) : []))

const hasPermission = (permissionId) => {
  return user.value?.permissions?.features?.includes(permissionId) || false
}


const loading = ref(true)
const exporting = ref(false)
const exportData = ref({ attendance: [], teachers: [] }) // Cache for synchronous export
const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

const formatCurrency = (num) => num.toLocaleString('id-ID')

const stats = ref({
  totalUsers: 0,
  totalGuru: 0,
  totalSantri: 0,
  attendanceThisMonth: 0,
  activePeriods: 0
})

const parseDate = (val) => {
  if (!val) return null
  if (val.toDate && typeof val.toDate === 'function') return val.toDate()
  if (val._seconds !== undefined) return new Date(val._seconds * 1000)
  if (val.seconds !== undefined) return new Date(val.seconds * 1000)
  const d = new Date(val)
  return isNaN(d.getTime()) ? null : d
}

const fetchUserStats = async () => {
  const { data: users } = await api.get('/users')
  stats.value.totalUsers = users.length
  stats.value.totalGuru = users.filter(u => u.role === 'guru').length
  stats.value.totalSantri = users.filter(u => u.role === 'santri').length
}

const fetchMyAttendanceStats = async () => {
  const { data: attendance } = await api.get('/attendance/me', {
    params: {
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear()
    }
  })
  const uniqueDays = new Map()
  const myAtt = (attendance || []).filter(a => a.type !== 'student_attendance')
  myAtt.forEach(a => {
    const d = parseDate(a.date)
    if (d && !isNaN(d.getTime())) {
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      if (!uniqueDays.has(key) || a.status === 'hadir') {
        uniqueDays.set(key, a)
      }
    }
  })
  const uniqueList = uniqueDays.size > 0 ? Array.from(uniqueDays.values()) : myAtt
  stats.value.attendanceThisMonth = uniqueList.filter(a => a.status === 'hadir').length
}

const fetchPeriodStats = async () => {
  const { data: periods } = await api.get('/grading/periods')
  stats.value.activePeriods = periods.filter(p => p.status === 'active').length
}

// Pre-fetch export data if user has permission (so the download starts immediately on click)
const prepareExport = async () => {
  const today = new Date()
  const year = today.getFullYear()

  try {
    const [attResponse, teachersResponse] = await Promise.all([
      api.get('/attendance', { params: { month: today.getMonth() + 1, year } }),
      api.get('/users', { params: { role: 'guru' } }),
      loadPdfLibs()
    ])

    exportData.value.attendance = (attResponse.data || []).filter(a => a.type !== 'student_attendance')
    exportData.value.teachers = teachersResponse.data
  } catch (err) {
    console.error('Failed to pre-fetch export data:', err)
  }
}

const fetchStats = async () => {
  // Admin numbers come from AdminDashboard; Guru numbers come from GuruDashboard;
  // PDF export data is fetched on demand when the export button is clicked.
  loading.value = false
}

// Prepared export data (Computed for performance/consistency)
const exportStats = computed(() => {
  if (exportData.value.teachers.length === 0) return []

  const attendanceData = exportData.value.attendance
  return exportData.value.teachers.map(t => {
    const teacherAttendance = attendanceData.filter(a => a.guruId === t.id && a.type !== 'student_attendance')
    const uniqueDays = new Map()
    teacherAttendance.forEach(a => {
      const d = parseDate(a.date)
      if (d && !isNaN(d.getTime())) {
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        if (!uniqueDays.has(key) || a.status === 'hadir') {
          uniqueDays.set(key, a)
        }
      }
    })
    const uniqueRecords = uniqueDays.size > 0 ? Array.from(uniqueDays.values()) : teacherAttendance
    const hadirCount = uniqueRecords.filter(a => a.status === 'hadir').length
    const tidakHadirCount = uniqueRecords.filter(a => a.status !== 'hadir').length
    return { ...t, hadirCount, tidakHadirCount }
  })
})

// Export PDF - fetch data on demand then download
const handleExportPDF = async () => {
  exporting.value = true
  try {
    if (exportStats.value.length === 0) {
      await prepareExport()
    }
    if (exportStats.value.length === 0) {
      showError('Data belum siap atau kosong. Silakan coba lagi.')
      return
    }

    const { jsPDF, autoTable } = await loadPdfLibs()
    const today = new Date()
    const monthName = monthNames[today.getMonth()]
    const year = today.getFullYear()

    // Create PDF
    const doc = new jsPDF()

    // Header (Match AdminAttendanceView style exactly)
    doc.setFontSize(18)
    doc.setFont('helvetica', 'bold')
    doc.text('LAPORAN ABSENSI GURU', 105, 20, { align: 'center' })

    doc.setFontSize(14)
    doc.setFont('helvetica', 'normal')
    doc.text('TPQ AMANAH', 105, 28, { align: 'center' })

    doc.setFontSize(11)
    doc.text(`Periode: ${monthName} ${year}`, 105, 36, { align: 'center' })

    doc.setDrawColor(0, 100, 0)
    doc.setLineWidth(0.5)
    doc.line(14, 42, 196, 42)

    const tableData = exportStats.value.map((teacher, index) => [
      index + 1,
      teacher.displayName,
      teacher.hadirCount,
      teacher.tidakHadirCount,
      `Rp ${formatCurrency(teacher.hadirCount * 10000)}`
    ])

    autoTable(doc, {
      startY: 48,
      head: [['No', 'Nama Guru', 'Hadir', 'Izin/Tidak Hadir', 'Gaji']],
      body: tableData,
      theme: 'striped',
      headStyles: {
        fillColor: [34, 139, 34],
        textColor: 255,
        fontStyle: 'bold',
        halign: 'center'
      },
      columnStyles: {
        0: { halign: 'center', cellWidth: 15 },
        1: { halign: 'center', cellWidth: 60 },
        2: { halign: 'center', cellWidth: 25 },
        3: { halign: 'center', cellWidth: 35 },
        4: { halign: 'center', cellWidth: 45 }
      },
      styles: { fontSize: 10, cellPadding: 4 },
      alternateRowStyles: { fillColor: [245, 245, 245] }
    })

    const totalHadir = exportStats.value.reduce((sum, t) => sum + t.hadirCount, 0)
    const totalGaji = totalHadir * 10000
    const finalY = (doc.lastAutoTable?.finalY || 100) + 10

    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text(`Total Kehadiran: ${totalHadir}`, 14, finalY)
    doc.text(`Total Gaji: Rp ${formatCurrency(totalGaji)}`, 14, finalY + 7)

    const now = new Date()
    doc.setFontSize(9)
    doc.setFont('helvetica', 'italic')
    doc.text(`Dicetak pada: ${now.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`, 14, finalY + 18)

    const filename = `${year}_${monthName.toLowerCase()}_report_absen.pdf`
    doc.save(filename)

    success(`Berhasil mengunduh ${filename}`)
  } catch (error) {
    console.error('Export PDF error:', error)
    showError('Gagal mengexport PDF')
  } finally {
    exporting.value = false
  }
}

const loadDashboard = () => fetchStats()

onMounted(loadDashboard)

// Only role and permissions change what this page loads; profile refreshes must not reload it.
watch(
  () => `${user.value?.role}|${user.value?.permissions?.features?.join(',') ?? ''}`,
  () => {
    if (user.value) loadDashboard()
  }
)
</script>

<style scoped>
.reg-alert {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 18px;
  padding: 14px 16px;
  border-radius: 16px;
  background: #fffbeb;
  border: 1px solid #f3d58b;
  color: #3b2404;
  text-decoration: none;
}

.reg-skeleton {
  border-color: var(--gray-200, #e5e7eb);
  background: #fff;
}

.reg-skeleton .reg-bone {
  display: block;
  border-radius: 8px;
  background: linear-gradient(90deg, #e0e0e0 25%, #f0f0f0 50%, #e0e0e0 75%);
  background-size: 200% 100%;
  animation: reg-shimmer 1.5s ease-in-out infinite;
}

.reg-skeleton .reg-alert-num {
  width: 44px;
}

.reg-skeleton .reg-alert-text {
  gap: 8px;
}

.reg-bone-line {
  width: 75%;
  height: 0.95rem;
}

.reg-bone-short {
  width: 95%;
  height: 0.8rem;
}

@keyframes reg-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

@media (prefers-reduced-motion: reduce) {
  .reg-skeleton .reg-bone { animation: none; }
}

.reg-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.reg-alert:focus-visible {
  outline: 3px solid #b45309;
  outline-offset: 2px;
}

.reg-alert-num {
  flex: none;
  display: grid;
  place-items: center;
  min-width: 44px;
  height: 44px;
  padding: 0 8px;
  border-radius: 12px;
  background: #b45309;
  color: #fff;
  font-size: 1.2rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.reg-alert-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.reg-alert-text strong {
  font-size: 0.98rem;
}

.reg-alert-text span {
  font-size: 0.85rem;
  color: #6b4a12;
}

.reg-alert-go {
  font-size: 1.6rem;
  line-height: 1;
  color: #b45309;
}

/* Operate surface: the ornament stays in the details (gold hairline, emerald/gold tiles); cards never move on hover. */

@media (min-width: 1024px) {
  .dashboard-home {
    padding-top: 0;
  }
}

.page-header {
  margin-bottom: var(--space-2xl);
}

.page-header h1 {
  font-size: 2rem;
  font-weight: 700;
  color: var(--lp-ink);
  margin-bottom: var(--space-xs);
}

.page-header p {
  color: var(--lp-body);
}

/* gold rule with a diamond, the same mark the landing uses between headings and copy */
.page-header::after {
  content: "";
  display: block;
  width: 72px;
  height: 9px;
  margin-top: 0.85rem;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='72' height='9' viewBox='0 0 72 9'%3E%3Cpath d='M0 4.5H27M45 4.5H72' stroke='%23b45309' stroke-width='1'/%3E%3Cpath d='M36 0.5 L40 4.5 L36 8.5 L32 4.5 Z' fill='%23b45309'/%3E%3C/svg%3E") no-repeat center / 72px 9px;
  opacity: 0.85;
}

.dashboard-cards {
  display: grid;
  grid-template-columns: repeat(1, 1fr);
  gap: var(--space-lg);
  margin-bottom: var(--space-2xl);
}

@media (min-width: 640px) {
  .dashboard-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .dashboard-cards {
    grid-template-columns: repeat(3, 1fr);
  }
}

/* shared card surface: solid white, hairline border, soft emerald shadow, no blur and no lift */
.stat-card.glass-card,
.action-card.glass-card,
.under-construction.glass-card {
  background: #fff;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  border: 1px solid rgba(11, 59, 42, 0.1);
  border-radius: 1.125rem;
  box-shadow: 0 1px 2px rgba(3, 41, 29, 0.05), 0 6px 18px -8px rgba(3, 41, 29, 0.14);
  transform: none;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: var(--space-lg);
  padding: var(--space-xl);
}

.stat-card-icon {
  flex: none;
  width: 60px;
  height: 60px;
  border-radius: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--lp-gold);
  background: linear-gradient(145deg, var(--lp-emerald-1), var(--lp-emerald-2));
  box-shadow: inset 0 0 0 1px rgba(252, 211, 77, 0.28);
}

/* the "needs attention / result" tile is the one gold tile on the page */
.stat-card-icon.grading {
  color: var(--lp-emerald-1);
  background: linear-gradient(145deg, #fde68a, var(--lp-gold));
  box-shadow: inset 0 0 0 1px rgba(180, 83, 9, 0.25);
}

.stat-card-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.stat-card-value {
  font-size: 2.125rem;
  font-weight: 700;
  color: var(--lp-ink);
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.stat-card-label {
  color: var(--lp-body);
  font-size: 0.875rem;
  margin-top: var(--space-xs);
}

/* Under Construction */
.under-construction {
  grid-column: 1 / -1;
  text-align: center;
  padding: var(--space-3xl);
}

.under-construction-icon {
  color: var(--lp-gold-deep);
  margin-bottom: var(--space-lg);
}

.under-construction h2 {
  color: var(--lp-ink);
  margin-bottom: var(--space-md);
}

.under-construction p {
  color: var(--lp-body);
  max-width: 500px;
  margin: 0 auto;
}

/* Quick Actions */
.quick-actions {
  margin-top: var(--space-2xl);
}

.quick-actions h2,
.access-label {
  font-weight: 700;
}

.access-hint {
  margin-top: -0.4rem;
  font-size: 0.8rem;
  line-height: 1.4;
  color: var(--lp-body, #475a50);
}

.permissions-actions h2 {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--lp-ink);
  margin-bottom: var(--space-lg);
}

/* small gold diamond before each section title, echoing the sidebar group labels */
.quick-actions h2::before,
.permissions-actions h2::before {
  content: "";
  flex: none;
  width: 8px;
  height: 8px;
  background: var(--lp-gold-deep);
  transform: rotate(45deg);
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-md);
}

@media (min-width: 768px) {
  .action-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

.action-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-xl);
  text-align: center;
  color: var(--lp-ink);
  transition: background-color 0.18s ease, color 0.18s ease, border-color 0.18s ease;
}

.action-card:hover {
  background: var(--lp-emerald-1);
  border-color: var(--lp-emerald-1);
  color: #fff;
}

/* the small description has its own colour: it must turn light with the card */
.action-card:hover .access-hint {
  color: rgba(255, 255, 255, 0.86);
}

.action-card:focus-visible {
  outline: 3px solid var(--lp-gold-deep);
  outline-offset: 2px;
}

.action-card:active {
  transform: scale(0.985);
}

.action-icon {
  width: 50px;
  height: 50px;
  border-radius: var(--radius-full);
  background: #eef4ef;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--lp-emerald-1);
  transition: background-color 0.18s ease, color 0.18s ease;
}

.action-card:hover .action-icon {
  background: var(--lp-gold);
  color: var(--lp-emerald-1);
}

.action-card span {
  font-weight: 600;
  font-size: 0.875rem;
}

/* Permissions Actions */
.permissions-actions {
  margin-top: var(--space-2xl);
}

/* special-access cards carry a gold hairline so they read as a separate group */
.permission-card.glass-card {
  cursor: pointer;
  border-color: rgba(180, 83, 9, 0.3);
}

.permission-card.glass-card:hover {
  border-color: var(--lp-emerald-1);
}

.permission-icon {
  background: var(--lp-emerald-1) !important;
  color: var(--lp-gold) !important;
}

.permission-card:hover .permission-icon {
  background: var(--lp-gold) !important;
  color: var(--lp-emerald-1) !important;
}

.permission-card:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

button.action-card {
  width: 100%;
  font: inherit;
}

.savings-icon {
  background: #fdf1c9 !important;
  color: var(--lp-gold-deep) !important;
}

.savings-action:hover .savings-icon {
  background: var(--lp-gold) !important;
  color: var(--lp-emerald-1) !important;
}

.dash-kal-prop {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
  padding: 6px 6px 6px 10px;
  border-radius: 14px;
  border: 1.5px solid #f59e0b;
  background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
  box-shadow: 0 6px 18px rgba(180, 83, 9, 0.12);
}

.dash-kal-prop-link {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
  padding: 6px 4px;
  text-decoration: none;
  color: #451a03;
}

.dash-kal-prop-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 34px;
  height: 34px;
  padding: 0 8px;
  border-radius: 10px;
  background: #d97706;
  color: #ffffff;
  font-size: 0.92rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  box-shadow: 0 0 0 3px rgba(217, 119, 6, 0.22);
  flex-shrink: 0;
}

.dash-kal-prop-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}

.dash-kal-prop-title {
  font-size: 0.88rem;
  font-weight: 800;
  color: #451a03;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.dash-kal-prop-sub {
  font-size: 0.76rem;
  font-weight: 600;
  color: #92400e;
  line-height: 1.35;
}

.dash-kal-prop-cta {
  display: inline-flex;
  align-items: center;
  padding: 5px 10px;
  border-radius: 999px;
  background: #ffffff;
  border: 1px solid #d97706;
  color: #92400e;
  font-size: 0.76rem;
  font-weight: 800;
  white-space: nowrap;
  flex-shrink: 0;
}

.dash-kal-prop-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: #92400e;
  cursor: pointer;
  flex-shrink: 0;
}

.dash-kal-prop-close:hover {
  background: rgba(180, 83, 9, 0.12);
  color: #451a03;
}

.dash-kal-prop-link:focus-visible,
.dash-kal-prop-close:focus-visible {
  outline: 2px solid #b45309;
  outline-offset: 2px;
  border-radius: 10px;
}

@media (max-width: 520px) {
  .dash-kal-prop {
    align-items: flex-start;
    padding: 8px 6px 8px 10px;
  }

  .dash-kal-prop-cta {
    display: none;
  }

  .dash-kal-prop-badge {
    margin-top: 2px;
  }
}

.dash-new-feat {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 18px;
  padding: 6px 8px 6px 10px;
  border-radius: 14px;
  border: 1px solid rgba(180, 123, 22, 0.34);
  background: linear-gradient(135deg, #fffdf5 0%, #f3faf6 100%);
  box-shadow: 0 4px 14px rgba(5, 51, 35, 0.06);
}

.dash-new-feat-link {
  display: flex;
  align-items: center;
  gap: 11px;
  flex: 1;
  min-width: 0;
  padding: 5px 4px;
  text-decoration: none;
  color: #053323;
}

.dash-new-feat-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: #fef3c7;
  color: #92400e;
  flex-shrink: 0;
}

.dash-new-feat-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.dash-new-feat-title {
  font-size: 0.88rem;
  font-weight: 800;
  color: #053323;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dash-new-feat-text small {
  font-size: 0.78rem;
  font-weight: 600;
  color: #0f766e;
}

.dash-new-feat-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: #5c756b;
  cursor: pointer;
  flex-shrink: 0;
}

.dash-new-feat-close:hover {
  background: rgba(5, 51, 35, 0.08);
  color: #053323;
}

@media (prefers-reduced-motion: reduce) {
  .action-card,
  .action-icon {
    transition: none;
  }
}
</style>
