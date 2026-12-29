import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  getBookVisibility,
  getBookType,
  getVisibilityOptionsForBook,
  getBookTypeCopy,
  buildPublicHelpWaUrl,
} from '../src/utils/savingsMeta.js'
import {
  normalizeTargetAmount,
  computeMemberStatus,
  buildPeriodMemberSummary,
  sortAndFilterMembers,
  getMemberTransactions,
  buildMemberWaSummary,
} from '../src/utils/savingsReport.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const readView = (rel) => fs.readFileSync(path.resolve(__dirname, '..', 'src', 'views', rel), 'utf8')

test('visibility normalization handles 3-tier and legacy isPublished fields', () => {
  assert.equal(getBookVisibility({ createdByRole: 'guru', isPublished: false }), 'private')
  assert.equal(getBookVisibility({ createdByRole: 'guru', isPublished: true }), 'public')
  assert.equal(getBookVisibility({ createdByRole: 'guru', visibility: 'internal' }), 'internal')
  // Admin books are always open to teachers (never private)
  assert.equal(getBookVisibility({ createdByRole: 'admin', isPublished: false }), 'internal')
  assert.equal(getBookVisibility({ createdByRole: 'admin', visibility: 'private' }), 'internal')
  assert.equal(getBookVisibility({ createdByRole: 'admin', visibility: 'public' }), 'public')

  assert.deepEqual(
    getVisibilityOptionsForBook({ isAdminBook: true }).map((o) => o.value),
    ['internal', 'public'],
  )
  assert.deepEqual(
    getVisibilityOptionsForBook({ isAdminBook: false }).map((o) => o.value),
    ['private', 'internal', 'public'],
  )
})

test('bookType adapts terminology between santri and general (Kas Umum)', () => {
  assert.equal(getBookType({ createdByRole: 'admin' }), 'general')
  assert.equal(getBookType({ createdByRole: 'guru' }), 'santri')
  assert.equal(getBookType({ createdByRole: 'guru', bookType: 'general' }), 'general')

  const generalCopy = getBookTypeCopy({ bookType: 'general' })
  assert.match(generalCopy.incomeFieldLabel, /Sumber/i)
  assert.equal(generalCopy.summaryTabLabel, 'Rekap Sumber')

  const santriCopy = getBookTypeCopy({ bookType: 'santri' })
  assert.match(santriCopy.incomeFieldLabel, /Santri/i)
  assert.equal(santriCopy.summaryTabLabel, 'Rekap Santri')
})

test('PublicSavingsView uses real TPQ WA contact and distinguishes internal vs private', () => {
  const pubSrc = readView('PublicSavingsView.vue')
  assert.ok(!pubSrc.includes('6281234567890'), 'placeholder WA number must not remain')
  assert.ok(buildPublicHelpWaUrl('Kas TPQ').startsWith('https://wa.me/6289530397058?text='))
  assert.ok(pubSrc.includes('Internal Guru'))
  assert.ok(pubSrc.includes('recordedByName'))
})

test('Savings views wire 3-tier visibility, scope tabs, and transaction-level modify guards', () => {
  const guruList = readView('dashboard/guru/SavingsView.vue')
  assert.ok(guruList.includes("activeScope === 'shared'"))
  assert.ok(guruList.includes("activeScope === 'others'"))
  assert.ok(guruList.includes('VISIBILITY_OPTIONS'))

  const detail = readView('dashboard/guru/SavingsDetailView.vue')
  assert.ok(detail.includes('canModifyTx(tx)'))
  assert.ok(detail.includes('isReadOnlyBook'))
  assert.ok(detail.includes('isGeneralBook'))
  assert.ok(detail.includes('member-mobile-list'), 'mobile zero-horizontal-scroll member cards present')
  assert.ok(detail.includes('member-detail-modal'), 'member detail bottom sheet present')
  assert.ok(detail.includes('renderMemberSummaryPdfSection'), 'PDF Rekap Per Santri wired')
  assert.ok(detail.includes('buildSingleMemberSlipPdf'), 'individual member PDF slip wired')
  assert.ok(detail.includes('quick-amount-chips'), 'quick amount presets wired')
  assert.ok(
    detail.includes('saya sengaja matikan , jangan di hidupkan dan jangan di hapus ya'),
    'author signature comment preserved intact',
  )
})

test('savingsReport: period member recap, target status, sorting/filtering, and WA summary', () => {
  assert.equal(normalizeTargetAmount('100.000'), 100000)
  assert.equal(normalizeTargetAmount(''), null)
  assert.equal(normalizeTargetAmount(0), null)

  assert.equal(computeMemberStatus(80000, 100000).isPaid, false)
  assert.equal(computeMemberStatus(80000, 100000).remaining, 20000)
  assert.equal(computeMemberStatus(80000, 100000).statusLabel, 'Kurang Rp 20.000')
  assert.equal(computeMemberStatus(100000, 100000).isPaid, true)
  assert.equal(computeMemberStatus(100000, 100000).statusLabel, 'Lunas')

  const txs = [
    { id: '1', santriId: 's1', santriName: 'Aini', type: 'income', amount: 50000, date: '2026-12-01T08:00:00Z' },
    { id: '2', santriId: 's1', santriName: 'Aini', type: 'income', amount: 50000, date: '2026-12-15T08:00:00Z' },
    { id: '3', santriId: 's2', santriName: 'Febi', type: 'income', amount: 70000, date: '2026-12-20T08:00:00Z', notes: 'Cicilan 1' },
    { id: '4', santriId: null, description: 'Beli snack', type: 'expense', amount: -25000, date: '2026-12-21T08:00:00Z' },
    { id: '5', santriId: 's2', santriName: 'Febi', type: 'income', amount: 10000, date: '2026-11-10T08:00:00Z' },
  ]

  // All-time recap excludes expense & computes exact count + target status
  const allReport = buildPeriodMemberSummary(txs, { targetAmount: 100000 })
  assert.equal(allReport.totalMembers, 2)
  assert.equal(allReport.totalTxCount, 4)
  assert.equal(allReport.totalDeposit, 180000)
  assert.equal(allReport.paidCount, 1)
  assert.equal(allReport.unpaidCount, 1)

  // Period-filtered (Dec 2026 only) excludes Nov transaction
  const decReport = buildPeriodMemberSummary(txs, {
    start: new Date('2026-12-01T00:00:00Z'),
    end: new Date('2026-12-31T23:59:59Z'),
    targetAmount: 100000,
  })
  assert.equal(decReport.totalTxCount, 3)
  assert.equal(decReport.rows.find((r) => r.santriId === 's2').balance, 70000)

  // Sort & filter helpers
  const unpaidOnly = sortAndFilterMembers(allReport.rows, {
    statusFilter: 'unpaid',
    targetAmount: 100000,
  })
  assert.deepEqual(unpaidOnly.map((r) => r.santriName), ['Febi'])

  const byBalance = sortAndFilterMembers(allReport.rows, { sortBy: 'balance_desc' })
  assert.deepEqual(byBalance.map((r) => r.santriName), ['Aini', 'Febi'])

  // Individual member transactions & WA summary
  const febiTxs = getMemberTransactions(txs, { santriId: 's2', santriName: 'Febi' })
  assert.equal(febiTxs.length, 2)
  const wa = buildMemberWaSummary({
    bookTitle: 'Kas Guru',
    member: allReport.rows.find((r) => r.santriId === 's2'),
    memberTransactions: febiTxs,
    targetAmount: 100000,
    memberWord: 'Santri',
  })
  assert.ok(wa.includes('Febi') && wa.includes('2x') && wa.includes('Rp 80.000') && wa.includes('Kurang Rp 20.000'))
})
