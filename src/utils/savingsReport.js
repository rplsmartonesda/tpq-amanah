// Pure helpers & reusable jsPDF builders for Tabungan / Iuran Santri & Kas Umum.
// Used by SavingsDetailView.vue (Dashboard Admin/Guru) and PublicSavingsView.vue (/tabungan/:id).

export const QUICK_AMOUNT_PRESETS = [5000, 10000, 20000, 50000]

export const REPORT_TYPE_OPTIONS = [
  {
    value: 'members',
    label: 'Rekap Per Peserta',
    santriLabel: 'Rekap Per Santri',
    generalLabel: 'Rekap Per Sumber',
    desc: 'Ringkasan berapa kali setor & total terkumpul per orang',
  },
  {
    value: 'complete',
    label: 'Laporan Lengkap',
    santriLabel: 'Lengkap (Rekap + Kas)',
    generalLabel: 'Lengkap (Rekap + Kas)',
    desc: 'Rekap per orang di halaman depan + buku kas kronologis',
  },
  {
    value: 'ledger',
    label: 'Buku Kas Kronologis',
    santriLabel: 'Buku Kas Kronologis',
    generalLabel: 'Buku Kas Kronologis',
    desc: 'Mutasi debet, kredit, saldo berjalan & rekap bulanan',
  },
]

export function normalizeTargetAmount(input) {
  const raw = typeof input === 'object' && input !== null ? input.targetAmount : input
  const cleaned = typeof raw === 'string' ? raw.replace(/[^0-9]/g, '') : raw
  const num = Math.round(Number(cleaned) || 0)
  return Number.isFinite(num) && num > 0 ? num : null
}

export function formatRp(amount, { signed = false } = {}) {
  const num = Math.round(Number(amount) || 0)
  const abs = Math.abs(num).toLocaleString('id-ID')
  if (num < 0) return `-Rp ${abs}`
  if (signed && num > 0) return `+Rp ${abs}`
  return `Rp ${abs}`
}

export function parseSavingsDate(val) {
  if (!val) return null
  if (val instanceof Date) return Number.isNaN(val.getTime()) ? null : val
  if (val?.seconds !== undefined) return new Date(val.seconds * 1000)
  if (val?._seconds !== undefined) return new Date(val._seconds * 1000)
  if (typeof val?.toDate === 'function') return val.toDate()
  const dt = new Date(val)
  return Number.isNaN(dt.getTime()) ? null : dt
}

export function formatShortDateId(val) {
  const dt = parseSavingsDate(val)
  if (!dt) return '-'
  return dt.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatShortDateTimeId(val) {
  const dt = parseSavingsDate(val)
  if (!dt) return '-'
  const datePart = dt.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  const timePart = dt.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  })
  return `${datePart}, ${timePart}`
}

export function isExpenseTx(tx) {
  const t = String(tx?.type || '').toLowerCase()
  return t === 'expense' || t === 'withdrawal' || Number(tx?.amount) < 0
}

export function computeMemberStatus(balance, targetAmount) {
  const total = Math.max(0, Math.round(Number(balance) || 0))
  const target = normalizeTargetAmount(targetAmount)
  if (!target) {
    return {
      hasTarget: false,
      target: null,
      isPaid: false,
      remaining: 0,
      excess: 0,
      percent: 0,
      statusLabel: '-',
    }
  }
  const remaining = Math.max(0, target - total)
  const excess = Math.max(0, total - target)
  const isPaid = remaining === 0
  const percent = Math.min(100, Math.round((total / target) * 100))
  const statusLabel = isPaid
    ? excess > 0
      ? `Lunas (+${formatRp(excess)})`
      : 'Lunas'
    : `Kurang ${formatRp(remaining)}`

  return {
    hasTarget: true,
    target,
    isPaid,
    remaining,
    excess,
    percent,
    statusLabel,
  }
}

export function buildPeriodMemberSummary(transactions = [], { start = null, end = null, targetAmount = null } = {}) {
  const map = new Map()
  let totalTxCount = 0
  let totalDeposit = 0

  for (const tx of transactions || []) {
    if (!tx || isExpenseTx(tx)) continue
    const dt = parseSavingsDate(tx.date || tx.createdAt)
    if (start && dt && dt < start) continue
    if (end && dt && dt > end) continue

    const amount = Math.abs(Math.round(Number(tx.amount) || 0))
    if (amount <= 0) continue

    const name = String(tx.santriName || tx.description || '').trim()
    if (!name) continue
    const key = String(tx.santriId || `name_${name.toLowerCase()}`)

    if (!map.has(key)) {
      map.set(key, {
        santriId: tx.santriId || key,
        santriName: name,
        balance: 0,
        totalDeposit: 0,
        transactionCount: 0,
        lastTransaction: null,
      })
    }

    const entry = map.get(key)
    entry.balance += amount
    entry.totalDeposit += amount
    entry.transactionCount += 1
    if (dt && (!entry.lastTransaction || dt > entry.lastTransaction)) {
      entry.lastTransaction = dt
    }

    totalTxCount += 1
    totalDeposit += amount
  }

  const target = normalizeTargetAmount(targetAmount)
  const rows = [...map.values()]
    .sort((a, b) => a.santriName.localeCompare(b.santriName, 'id'))
    .map((entry) => ({
      ...entry,
      status: computeMemberStatus(entry.balance, target),
    }))

  const paidCount = target ? rows.filter((r) => r.status.isPaid).length : 0
  const unpaidCount = target ? rows.length - paidCount : 0

  return {
    rows,
    totalMembers: rows.length,
    totalTxCount,
    totalDeposit,
    targetAmount: target,
    paidCount,
    unpaidCount,
  }
}

export function sortAndFilterMembers(
  members = [],
  { query = '', sortBy = 'name_asc', statusFilter = 'all', targetAmount = null } = {},
) {
  const q = String(query || '').trim().toLowerCase()
  const target = normalizeTargetAmount(targetAmount)

  let list = (members || []).map((m) => ({
    ...m,
    status: computeMemberStatus(m.balance, target),
  }))

  if (q) {
    list = list.filter((m) => String(m.santriName || '').toLowerCase().includes(q))
  }

  if (target && statusFilter === 'paid') {
    list = list.filter((m) => m.status.isPaid)
  } else if (target && statusFilter === 'unpaid') {
    list = list.filter((m) => !m.status.isPaid)
  }

  list.sort((a, b) => {
    if (sortBy === 'balance_desc') {
      return (b.balance || 0) - (a.balance || 0) || a.santriName.localeCompare(b.santriName, 'id')
    }
    if (sortBy === 'count_desc') {
      return (b.transactionCount || 0) - (a.transactionCount || 0) || (b.balance || 0) - (a.balance || 0)
    }
    if (sortBy === 'recent_desc') {
      const ta = parseSavingsDate(a.lastTransaction)?.getTime() || 0
      const tb = parseSavingsDate(b.lastTransaction)?.getTime() || 0
      return tb - ta || a.santriName.localeCompare(b.santriName, 'id')
    }
    return String(a.santriName || '').localeCompare(String(b.santriName || ''), 'id')
  })

  return list
}

export function getMemberTransactions(transactions = [], member = null) {
  if (!member) return []
  const targetId = String(member.santriId || '').trim()
  const targetName = String(member.santriName || '').trim().toLowerCase()

  return (transactions || [])
    .filter((tx) => {
      if (!tx || isExpenseTx(tx)) return false
      if (targetId && tx.santriId && String(tx.santriId) === targetId) return true
      return targetName && String(tx.santriName || '').trim().toLowerCase() === targetName
    })
    .sort((a, b) => {
      const ta = parseSavingsDate(a.date || a.createdAt)?.getTime() || 0
      const tb = parseSavingsDate(b.date || b.createdAt)?.getTime() || 0
      return tb - ta
    })
}

export function buildMemberWaSummary({
  bookTitle = 'Buku Tabungan',
  member,
  memberTransactions = [],
  targetAmount = null,
  memberWord = 'Santri',
} = {}) {
  if (!member) return ''
  const status = computeMemberStatus(member.balance, targetAmount)
  const sortedAsc = [...memberTransactions].reverse()

  const lines = [
    "Assalamu'alaikum warahmatullahi wabarakatuh.",
    '',
    `📒 *Rekap ${bookTitle}*`,
    `• ${memberWord}: *${member.santriName}*`,
    `• Jumlah Setoran: *${member.transactionCount || sortedAsc.length}x*`,
    `• Total Terkumpul: *${formatRp(member.balance)}*`,
  ]

  if (status.hasTarget) {
    lines.push(`• Target Iuran: ${formatRp(status.target)} (*${status.statusLabel}*)`)
  }

  if (sortedAsc.length > 0) {
    lines.push('', '*Rincian Setoran:*')
    sortedAsc.slice(-15).forEach((tx, idx) => {
      const amt = Math.abs(Math.round(Number(tx.amount) || 0))
      const notePart = tx.notes ? ` (${tx.notes})` : ''
      lines.push(`${idx + 1}. ${formatShortDateId(tx.date || tx.createdAt)} — *${formatRp(amt)}*${notePart}`)
    })
    if (sortedAsc.length > 15) {
      lines.push(`...dan ${sortedAsc.length - 15} setoran sebelumnya.`)
    }
  }

  lines.push('', '_TPQ Amanah Sawotratap_')
  return lines.join('\n')
}

export function renderMemberSummaryPdfSection({
  doc,
  autoTable,
  startY,
  memberReport,
  bookTypeCopy,
  sectionTitle = '',
  bookTotals = null,
}) {
  const marginX = 14
  let y = startY
  const target = memberReport.targetAmount
  const memberLabel = bookTypeCopy?.memberWord || 'Santri'
  const totalColLabel = bookTypeCopy?.summaryTotalLabel || 'Total Terkumpul'

  if (sectionTitle) {
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(15, 61, 28)
    doc.text(sectionTitle, marginX, y)
    y += 4
  }

  const head = target
    ? [['No', memberLabel, 'Setoran', totalColLabel, 'Terakhir Setor', 'Status Target']]
    : [['No', memberLabel, 'Setoran', totalColLabel, 'Terakhir Setor']]

  const body =
    memberReport.rows.length === 0
      ? [
          [
            {
              content: `Belum ada setoran ${memberLabel.toLowerCase()} pada periode ini.`,
              colSpan: head[0].length,
              styles: {
                halign: 'center',
                fontStyle: 'italic',
                textColor: [107, 114, 128],
                minCellHeight: 12,
              },
            },
          ],
        ]
      : memberReport.rows.map((row, idx) => {
          const base = [
            String(idx + 1),
            row.santriName,
            `${row.transactionCount}x`,
            formatRp(row.balance),
            formatShortDateId(row.lastTransaction),
          ]
          if (target) {
            base.push(row.status.statusLabel)
          }
          return base
        })

  const totalRow = [
    {
      content: `Total (${memberReport.totalMembers} ${memberLabel.toLowerCase()})`,
      colSpan: 2,
      styles: { fontStyle: 'bold', fillColor: [240, 253, 244], textColor: [6, 78, 59] },
    },
    {
      content: `${memberReport.totalTxCount}x`,
      styles: { fontStyle: 'bold', fillColor: [240, 253, 244], textColor: [6, 78, 59], halign: 'center' },
    },
    {
      content: formatRp(memberReport.totalDeposit),
      styles: { fontStyle: 'bold', fillColor: [240, 253, 244], textColor: [6, 78, 59], halign: 'right' },
    },
    {
      content: target ? `${memberReport.paidCount}/${memberReport.totalMembers} Lunas` : '-',
      colSpan: target ? 2 : 1,
      styles: { fontStyle: 'bold', fillColor: [240, 253, 244], textColor: [6, 78, 59], halign: 'center' },
    },
  ]
  body.push(totalRow)

  const columnStyles = target
    ? {
        0: { cellWidth: 11, halign: 'center' },
        1: { cellWidth: 56 },
        2: { cellWidth: 19, halign: 'center' },
        3: { cellWidth: 32, halign: 'right' },
        4: { cellWidth: 28, halign: 'center' },
        5: { cellWidth: 36, halign: 'center' },
      }
    : {
        0: { cellWidth: 12, halign: 'center' },
        1: { cellWidth: 74 },
        2: { cellWidth: 24, halign: 'center' },
        3: { cellWidth: 38, halign: 'right' },
        4: { cellWidth: 34, halign: 'center' },
      }

  autoTable(doc, {
    startY: y,
    head,
    body,
    theme: 'grid',
    headStyles: {
      fillColor: [27, 94, 32],
      textColor: 255,
      fontStyle: 'bold',
    },
    styles: {
      fontSize: 8.5,
      cellPadding: 2.3,
      lineColor: [156, 163, 175],
      lineWidth: 0.18,
      valign: 'middle',
      textColor: [17, 24, 39],
    },
    columnStyles,
    alternateRowStyles: { fillColor: [250, 252, 251] },
    didParseCell: (data) => {
      if (data.section === 'head') {
        if (data.column.index === 1) data.cell.styles.halign = 'left'
        else if (data.column.index === 3) data.cell.styles.halign = 'right'
        else data.cell.styles.halign = 'center'
      }
      if (target && data.section === 'body' && data.column.index === 5 && data.row.index < memberReport.rows.length) {
        const row = memberReport.rows[data.row.index]
        data.cell.styles.textColor = row.status.isPaid ? [6, 95, 70] : [180, 83, 9]
        data.cell.styles.fontStyle = 'bold'
      }
    },
  })

  let finalY = doc.lastAutoTable?.finalY || y + 30

  // Optional compact book balance strip at bottom (when printing Rekap Per Santri standalone)
  if (bookTotals) {
    finalY += 6
    const pageHeight = doc.internal.pageSize.getHeight()
    if (finalY + 26 > pageHeight - 16) {
      doc.addPage()
      finalY = 18
    }
    autoTable(doc, {
      startY: finalY,
      body: [
        [
          'Total Pemasukan',
          formatRp(bookTotals.income),
          'Total Pengeluaran',
          formatRp(bookTotals.expense),
          'Saldo Buku',
          formatRp(bookTotals.balance),
        ],
      ],
      theme: 'grid',
      styles: {
        fontSize: 8.5,
        cellPadding: 2.4,
        lineColor: [209, 213, 219],
        lineWidth: 0.2,
        textColor: [17, 24, 39],
      },
      columnStyles: {
        0: { cellWidth: 30, fontStyle: 'bold', fillColor: [249, 250, 251] },
        1: { cellWidth: 30, halign: 'right', fontStyle: 'bold', textColor: [6, 95, 70] },
        2: { cellWidth: 32, fontStyle: 'bold', fillColor: [249, 250, 251] },
        3: { cellWidth: 30, halign: 'right', fontStyle: 'bold', textColor: [185, 28, 28] },
        4: { cellWidth: 26, fontStyle: 'bold', fillColor: [240, 253, 244] },
        5: { cellWidth: 34, halign: 'right', fontStyle: 'bold', fillColor: [240, 253, 244], textColor: [6, 78, 59] },
      },
    })
    finalY = doc.lastAutoTable?.finalY || finalY + 14
  }

  return finalY
}

export function buildSingleMemberSlipPdf({
  jsPDF,
  autoTable,
  book,
  member,
  memberTransactions = [],
  printedBy = '-',
  bookTypeCopy,
  generatedAt = new Date(),
}) {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const marginX = 14
  const memberLabel = bookTypeCopy?.memberWord || 'Santri'
  const target = normalizeTargetAmount(book?.targetAmount)
  const status = computeMemberStatus(member?.balance, target)

  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(17, 24, 39)
  doc.text(`REKAP SETORAN ${memberLabel.toUpperCase()}`, pageWidth / 2, 18, { align: 'center' })

  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.text('TPQ AMANAH SAWOTRATAP', pageWidth / 2, 25, { align: 'center' })

  doc.setFontSize(8.5)
  doc.setTextColor(75, 85, 99)
  doc.text(`Dicetak pada: ${formatShortDateTimeId(generatedAt)}`, pageWidth / 2, 31, { align: 'center' })

  doc.setDrawColor(15, 61, 28)
  doc.setLineWidth(0.5)
  doc.line(marginX, 36, pageWidth - marginX, 36)

  const metaRows = [
    ['Nama Buku', book?.title || '-', memberLabel, member?.santriName || '-'],
    ['Jumlah Setoran', `${member?.transactionCount || memberTransactions.length}x`, 'Total Terkumpul', formatRp(member?.balance)],
  ]
  if (status.hasTarget) {
    metaRows.push(['Target Iuran', formatRp(status.target), 'Status', status.statusLabel])
  }
  metaRows.push(['Pengelola Buku', book?.createdByName || '-', 'Dicetak Oleh', printedBy])

  autoTable(doc, {
    startY: 41,
    body: metaRows,
    theme: 'grid',
    styles: {
      fontSize: 9,
      cellPadding: 2.5,
      lineColor: [209, 213, 219],
      lineWidth: 0.2,
      textColor: [17, 24, 39],
    },
    columnStyles: {
      0: { cellWidth: 30, fontStyle: 'bold', fillColor: [249, 250, 251] },
      1: { cellWidth: 61 },
      2: { cellWidth: 30, fontStyle: 'bold', fillColor: [249, 250, 251] },
      3: { cellWidth: 61 },
    },
  })

  const asc = [...memberTransactions].reverse()
  let running = 0
  const body =
    asc.length === 0
      ? [
          [
            {
              content: 'Belum ada transaksi setoran tercatat.',
              colSpan: 5,
              styles: { halign: 'center', fontStyle: 'italic', textColor: [107, 114, 128] },
            },
          ],
        ]
      : asc.map((tx, idx) => {
          const amt = Math.abs(Math.round(Number(tx.amount) || 0))
          running += amt
          const desc = [tx.notes || 'Setoran', tx.recordedByName ? `Dicatat oleh ${tx.recordedByName}` : '']
            .filter(Boolean)
            .join('\n')
          return [
            String(idx + 1),
            formatShortDateId(tx.date || tx.createdAt),
            desc,
            formatRp(amt),
            formatRp(running),
          ]
        })

  body.push([
    {
      content: `Total (${asc.length}x setoran)`,
      colSpan: 3,
      styles: { fontStyle: 'bold', fillColor: [240, 253, 244], textColor: [6, 78, 59] },
    },
    {
      content: formatRp(running),
      styles: { fontStyle: 'bold', fillColor: [240, 253, 244], textColor: [6, 78, 59], halign: 'right' },
    },
    {
      content: status.hasTarget ? status.statusLabel : formatRp(running),
      styles: { fontStyle: 'bold', fillColor: [240, 253, 244], textColor: [6, 78, 59], halign: 'right' },
    },
  ])

  autoTable(doc, {
    startY: (doc.lastAutoTable?.finalY || 68) + 6,
    head: [['No', 'Tanggal', 'Keterangan / Catatan', 'Nominal', 'Akumulasi']],
    body,
    theme: 'grid',
    headStyles: { fillColor: [27, 94, 32], textColor: 255, fontStyle: 'bold' },
    styles: {
      fontSize: 8.5,
      cellPadding: 2.3,
      lineColor: [156, 163, 175],
      lineWidth: 0.18,
      valign: 'middle',
      textColor: [17, 24, 39],
    },
    columnStyles: {
      0: { cellWidth: 12, halign: 'center' },
      1: { cellWidth: 30, halign: 'center' },
      2: { cellWidth: 74 },
      3: { cellWidth: 33, halign: 'right' },
      4: { cellWidth: 33, halign: 'right' },
    },
    didParseCell: (data) => {
      if (data.section === 'head') {
        if (data.column.index >= 3) data.cell.styles.halign = 'right'
        else if (data.column.index === 2) data.cell.styles.halign = 'left'
        else data.cell.styles.halign = 'center'
      }
    },
  })

  const pageCount = doc.internal.getNumberOfPages()
  const pageHeight = doc.internal.pageSize.getHeight()
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p)
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(100)
    doc.text(`Halaman ${p}/${pageCount}`, pageWidth - 14, pageHeight - 8, { align: 'right' })
  }

  return doc
}
