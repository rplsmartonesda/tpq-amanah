// LPJ Insentif Guru PDF, built in the admin's browser (no server size or time limits).
//
// Whole TPQ ("lembaga", the default), following the numbering of the official list of attachments:
//   Cover LPJ
//   1. SPTJM                  - one per receiving teacher, with a box for the 10.000 materai (signed by hand)
//   2. Daftar Hadir Santri    - per teacher: a cover, then per month and class (badal included)
//   3. Daftar Hadir Guru      - a cover, then ONE recap for the TPQ: all receiving teachers x days, per month
//   4. Jurnal Mengajar        - per teacher: a cover plus 3 sheets from the chosen end of the period,
//                               laid out like the paper "Buku Jurnal & Berita Acara"
// One teacher ("guru"): their cover, SPTJM, Daftar Hadir Santri and Jurnal Mengajar.
//
// Parts 2-4 carry the digital signatures of the teacher and of the Kepala TPQ; the SPTJM stays blank.
// Covers are decorated full pages (lpjCover.js); every other page carries the kop surat, also where a table
// continues. The builder takes jsPDF, autoTable, the kop and logo images as arguments, so it also runs in Node.

import { drawCover } from './lpjCover.js'
import { drawSignature } from './lpjSignature.js'
import { buildStudentPrintTables } from './lpjAttendancePrint.js'

const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
const DAYS_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
const STUDENT_CODE = { hadir: 'H', izin: 'I', sakit: 'S', alfa: 'A', alpa: 'A', projected: 'H*' }
const TEACHER_CODE = { hadir: 'H', izin: 'I', sakit: 'S', alfa: 'A', alpa: 'A', tidak_hadir: 'A' }
const ATTENDANCE_TOTALS = ['H', 'I', 'S', 'A']
const PROJECTED_CODE = 'H*'
const ATTENDANCE_LEGEND = 'Keterangan: H = Hadir, I = Izin, S = Sakit, A = Alpa'
const PRINT_LEGEND = 'H* = Hadir sementara untuk persiapan LPJ. Total H hanya menghitung absensi tercatat.'
const STUDENT_DAILY_LEGEND = 'BC = Belum tercatat, NJ = Naik jilid, NA = Nonaktif, PV = Perlu verifikasi.'
const STUDENT_DASH_LEGEND = '– = Di luar jilid/jadwal, sengaja dikosongkan, atau tanggal keluar belum tercatat.'

const GREEN = [27, 94, 32]
const GREY_TEXT = [110, 110, 110]
const GREY_FILL = [235, 235, 235]
const SIGNATURE_COLUMN = 24
const KOP_RATIO = 261 / 1600
const KOP_WIDTH = 180
const KOP_HEIGHT = KOP_WIDTH * KOP_RATIO
const BLANK = '..............................'

// The paper journal sent with the LPJ is its cover plus the first three sheets.
export const JOURNAL_SHEETS = 3

const parts = (date) => {
  const [y, m, d] = String(date).split('-').map(Number)
  return { y, m, d, weekday: new Date(Date.UTC(y, m - 1, d, 12)).getUTCDay() }
}

// "10 Oktober 2026" (two-digit day, like the official SPTJM)
export function tanggalPanjang(date) {
  if (!date) return BLANK
  const p = parts(date)
  if (!p.m) return BLANK
  return `${String(p.d).padStart(2, '0')} ${MONTHS[p.m - 1]} ${p.y}`
}

const hari = (date) => DAYS[parts(date).weekday]

// "Isi Laporan" on the covers
const SECTIONS = {
  lembaga: 'SPTJM, Daftar Hadir Santri, Daftar Hadir Guru, Jurnal Mengajar',
  guru: 'SPTJM, Daftar Hadir Santri, Jurnal Mengajar',
}

/* ---------------------------------------------------------------- page helpers */

function pageSize(doc) {
  return { w: doc.internal.pageSize.getWidth(), h: doc.internal.pageSize.getHeight() }
}

// Every page goes through here (new pages and table continuation pages), so it also records the footer label.
function drawKop(ctx) {
  const { doc, kop } = ctx
  const { w } = pageSize(doc)
  ctx.pageLabels[doc.getCurrentPageInfo().pageNumber] = ctx.label
  const x = (w - KOP_WIDTH) / 2
  const y = 8
  if (kop) {
    doc.addImage(kop, 'JPEG', x, y, KOP_WIDTH, KOP_HEIGHT, 'kop-surat', 'FAST')
  } else {
    doc.setFont('times', 'bold')
    doc.setFontSize(14)
    doc.text('TAMAN PENDIDIKAN AL-QUR’AN "AMANAH"', w / 2, y + 12, { align: 'center' })
    doc.setLineWidth(0.6)
    doc.line(x, y + KOP_HEIGHT - 2, x + KOP_WIDTH, y + KOP_HEIGHT - 2)
  }
  return y + KOP_HEIGHT + 6
}

// The very first page of the PDF already exists (portrait), so the first cover uses it.
function startPage(ctx, orientation = 'portrait') {
  if (ctx.firstPageFree && orientation === 'portrait') {
    ctx.firstPageFree = false
  } else {
    ctx.doc.addPage('a4', orientation)
    ctx.firstPageFree = false
  }
  return drawKop(ctx)
}

function ensureSpace(ctx, y, needed, orientation) {
  const { h } = pageSize(ctx.doc)
  return y + needed > h - 13 ? startPage(ctx, orientation) : y
}

function centered(doc, text, y, { size = 12, style = 'bold', font = 'helvetica' } = {}) {
  doc.setFont(font, style)
  doc.setFontSize(size)
  doc.text(text, pageSize(doc).w / 2, y, { align: 'center' })
}

function titleBlock(ctx, y, title, lines) {
  const { doc } = ctx
  centered(doc, title, y, { size: 13 })
  let next = y + 6
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  for (const line of lines) {
    doc.text(line, pageSize(doc).w / 2, next, { align: 'center' })
    next += 5
  }
  return next + 2
}

const tableTheme = (ctx, topY) => ({
  theme: 'grid',
  rowPageBreak: 'avoid', // a row (and the signature in it) is never cut in two
  startY: topY,
  margin: { top: 8 + KOP_HEIGHT + 8, left: 12, right: 12, bottom: 16 },
  styles: { font: 'helvetica', fontSize: 9, cellPadding: 1.6, lineColor: [200, 200, 200], lineWidth: 0.2, textColor: [33, 33, 33], valign: 'middle' },
  headStyles: { fillColor: GREEN, textColor: 255, fontStyle: 'bold', halign: 'center' },
  // autoTable keeps the orientation for continuation pages; they get the kop too
  didDrawPage: (data) => {
    if (data.pageNumber > 1) drawKop(ctx)
  },
})

// compact: a lower signing space, used under the student lists so a class fits one page with its signatures
function signatures(ctx, y, { orientation, left, right, compact = false }) {
  const { doc } = ctx
  const { w } = pageSize(doc)
  const space = compact ? 12 : 18 // between the last line above and the name: where the signature goes
  const height = 11 + space // from the first line to the name
  y = ensureSpace(ctx, y, height, orientation)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  const colLeft = 25
  const colRight = w - 85
  const block = (x, lines, name, sub, sig) => {
    let yy = y
    for (const line of lines) {
      doc.text(line, x, yy)
      yy += 5
    }
    drawSignature(doc, sig, { x, y: yy - 3, w: 45, h: space - 1.5, align: 'left' })
    yy += space
    doc.setFont('helvetica', 'bold')
    doc.text(name || BLANK, x, yy)
    doc.setFont('helvetica', 'normal')
    if (sub) doc.text(sub, x, yy + 5)
  }
  if (left) block(colLeft, left.lines, left.name, left.sub, left.sig)
  if (right) block(colRight, right.lines, right.name, right.sub, right.sig)
  return y + height + 7
}

/* ---------------------------------------------------------------- covers (design: lpjCover.js) */

// "OKTOBER S/D DESEMBER 2026", "OKTOBER 2026 S/D MARET 2027" or "OKTOBER 2026"
export function coverPeriod({ startPeriod, endPeriod }) {
  const month = (p) => MONTHS[Number(String(p).slice(5, 7)) - 1]
  const year = (p) => String(p).slice(0, 4)
  if (startPeriod === endPeriod) return `${month(startPeriod)} ${year(startPeriod)}`
  const from = year(startPeriod) === year(endPeriod) ? month(startPeriod) : `${month(startPeriod)} ${year(startPeriod)}`
  return `${from} s/d ${month(endPeriod)} ${year(endPeriod)}`
}

// The school year starts in July. A period across the change names both.
export function schoolYear({ startPeriod, endPeriod }) {
  const of = (p) => {
    const [y, m] = String(p).split('-').map(Number)
    const first = m >= 7 ? y : y - 1
    return `${first}/${first + 1}`
  }
  const a = of(startPeriod)
  const b = of(endPeriod)
  return a === b ? a : `${a} – ${b}`
}

const LPJ_TITLE = [['LAPORAN', 31], ['PERTANGGUNGJAWABAN', 26], ['INSENTIF GURU TPQ', 20]]

// A cover is a full page of its own: no kop and no running footer.
function coverPage(ctx, d, title, rows) {
  if (ctx.firstPageFree) ctx.firstPageFree = false
  else ctx.doc.addPage('a4', 'portrait')
  const page = ctx.doc.getCurrentPageInfo().pageNumber
  ctx.coverPages.add(page)
  ctx.pageLabels[page] = ctx.label
  drawCover(ctx.doc, { logo: ctx.logo, title, period: coverPeriod(d.batch), tpqName: d.tpq.name, rows })
}

const tpqRows = (d) => [
  ['NSPQ', d.tpq.nsq],
  ['Alamat TPQ', d.tpq.address || BLANK],
]

// Whole TPQ: institution data, the receiving teachers and the contents.
function institutionCover(ctx, documents) {
  const d = documents[0]
  coverPage(ctx, d, LPJ_TITLE, [
    ...tpqRows(d),
    ['Kepala TPQ', d.tpq.headName || BLANK],
    ['Guru Penerima', { list: documents.map((x, index) => `${index + 1}.  ${x.guru.name}`) }],
    ['Isi Laporan', SECTIONS.lembaga],
  ])
}

// One teacher: their own data.
function teacherCover(ctx, d) {
  coverPage(ctx, d, LPJ_TITLE, [
    ['Nama Guru', d.guru.name],
    ['NIK', d.guru.nik || BLANK],
    ['Jabatan', d.guru.position],
    ...tpqRows(d),
    ['Isi Laporan', SECTIONS.guru],
  ])
}

// The class(es) the teacher taught, for the book covers.
const classNames = (d) => taughtLevels(d).join(', ') || '-'

function teacherBookCover(ctx, d, title) {
  coverPage(ctx, d, title, [
    ['Nama Ustadz/ah', d.guru.name],
    ['Bidang / Kelas', classNames(d)],
    ['Tahun Ajaran', schoolYear(d.batch)],
    ...tpqRows(d),
  ])
}

const studentCover = (ctx, d) => teacherBookCover(ctx, d, [['BUKU', 31], ['DAFTAR HADIR', 29], ['SANTRI', 20]])

function institutionAttendanceCover(ctx, documents) {
  const d = documents[0]
  coverPage(ctx, d, [['BUKU', 31], ['DAFTAR HADIR', 29], ['USTADZ / USTADZAH', 20]], [
    ['Tahun Ajaran', schoolYear(d.batch)],
    ['Jumlah Guru', `${documents.length} orang`],
    ['Kepala TPQ', d.tpq.headName || BLANK],
    ...tpqRows(d),
  ])
}

/* ---------------------------------------------------------------- 1. SPTJM */

const SPTJM_STATEMENTS = [
  'Saya merupakan Guru/Pengajar Taman Pendidikan Al-Qur’an (TPQ) yang masih aktif melaksanakan kegiatan pembelajaran pada TPQ sebagaimana tersebut di atas.',
  'Data dan dokumen yang saya sampaikan sebagai persyaratan untuk memperoleh Insentif Guru TPQ dari Pemerintah Kabupaten Sidoarjo adalah benar, lengkap, dan dapat dipertanggungjawabkan.',
  'Apabila di kemudian hari terdapat ketidaksesuaian atau ketidakbenaran data dan/atau dokumen yang saya sampaikan, saya bersedia bertanggung jawab sepenuhnya dan menerima segala konsekuensi sesuai dengan ketentuan peraturan perundang-undangan.',
  'Apabila terdapat kelebihan pembayaran atau kekeliruan dalam pencairan insentif yang disebabkan oleh kesalahan data yang saya sampaikan, saya bersedia mengembalikan kelebihan pembayaran tersebut sesuai dengan ketentuan yang berlaku.',
  'Insentif yang saya terima akan digunakan sebagaimana mestinya dan sesuai dengan tujuan pemberian insentif Guru TPQ.',
]
const SPTJM_CLOSING =
  'Demikian Surat Pernyataan Tanggung Jawab Mutlak ini saya buat dengan sebenar-benarnya, penuh kesadaran dan tanpa paksaan dari pihak manapun, untuk dipergunakan sebagaimana mestinya.'

function justified(doc, text, x, y, width, lineHeight) {
  const lines = doc.splitTextToSize(text, width)
  lines.forEach((line, index) => {
    const last = index === lines.length - 1
    doc.text(line, x, y + index * lineHeight, last ? undefined : { align: 'justify', maxWidth: width })
  })
  return y + lines.length * lineHeight
}

// Dashed box where the 10.000 materai is stuck before signing across it.
function materaiBox(doc, x, y) {
  const w = 30
  const h = 19
  doc.setDrawColor(150, 150, 150)
  doc.setLineWidth(0.3)
  doc.setLineDashPattern([1.5, 1.2], 0)
  doc.rect(x, y, w, h)
  doc.setLineDashPattern([], 0)
  doc.setDrawColor(0, 0, 0)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(...GREY_TEXT)
  doc.text('Materai', x + w / 2, y + h / 2 - 1, { align: 'center' })
  doc.text('10.000', x + w / 2, y + h / 2 + 3, { align: 'center' })
  doc.setTextColor(0, 0, 0)
}

function sptjmPage(ctx, d) {
  const { doc } = ctx
  const { w } = pageSize(doc)
  const left = 25
  const width = w - left - 20
  const lh = 5.6
  let y = startPage(ctx, 'portrait') + 2
  centered(doc, 'SURAT PERNYATAAN TANGGUNG JAWAB MUTLAK (SPTJM)', y, { size: 12, font: 'times' })
  centered(doc, 'PENERIMA INSENTIF GURU TAMAN PENDIDIKAN AL-QUR’AN (TPQ)', (y += 5.5), { size: 12, font: 'times' })

  doc.setFont('times', 'normal')
  doc.setFontSize(12)
  y += 11
  doc.text('Yang bertanda tangan di bawah ini:', left, y)
  y += 8
  const birth = d.guru.birthPlace || d.guru.birthDate ? `${d.guru.birthPlace || BLANK}, ${tanggalPanjang(d.guru.birthDate)}` : BLANK
  const identity = [
    ['Nama', d.guru.name],
    ['NIK', d.guru.nik || BLANK],
    ['Tempat/ Tanggal Lahir', birth],
    ['Alamat', d.guru.address || BLANK],
    ['Nama TPQ', d.tpq.name],
    ['Alamat TPQ', d.tpq.address || BLANK],
    ['Jabatan', d.guru.position],
  ]
  const valueX = left + 50
  for (const [label, value] of identity) {
    const lines = doc.splitTextToSize(String(value), w - valueX - 20)
    doc.text(label, left, y)
    doc.text(':', valueX - 3, y)
    doc.text(lines, valueX, y)
    y += lines.length * lh
  }

  y += 6
  doc.text('Dengan ini menyatakan dengan sebenar-benarnya bahwa:', left, y)
  y += 7
  SPTJM_STATEMENTS.forEach((statement, index) => {
    doc.text(`${index + 1}.`, left + 3, y)
    y = justified(doc, statement, left + 10, y, width - 10, lh) + 0.6
  })
  y += 5
  y = justified(doc, SPTJM_CLOSING, left, y, width, lh)

  y += 12
  const signX = w - 85
  doc.setFont('times', 'normal')
  doc.setFontSize(12)
  doc.text(`Sidoarjo, ${tanggalPanjang(d.batch.docDate)}`, signX, y)
  doc.text('Yang membuat pernyataan,', signX, y + lh)
  materaiBox(doc, signX, y + lh + 4)
  doc.setFont('times', 'normal')
  doc.setFontSize(12)
  doc.text(d.guru.name, signX, y + lh + 32)
  doc.text(`NIK. ${d.guru.nik || BLANK}`, signX, y + 2 * lh + 32)
}

/* ---------------------------------------------------------------- 2. Daftar Hadir Santri */

// Students x sessions for one class in one month. Exported for the tests.
export function studentMatrix(month, totals = ATTENDANCE_TOTALS) {
  const groups = new Map()
  for (const day of month.days) {
    for (const session of day.sessions || []) {
      if (!session.students?.length) continue
      const key = `${session.levelKey}|${session.level}`
      if (!groups.has(key)) groups.set(key, { level: session.level, levelKey: session.levelKey, sessions: [] })
      groups.get(key).sessions.push(session)
    }
  }
  return [...groups.values()]
    .sort((a, b) => String(a.levelKey).localeCompare(String(b.levelKey), 'id', { numeric: true }))
    .map((group) => {
      const sessions = group.sessions.sort((a, b) => a.date.localeCompare(b.date) || a.slotId.localeCompare(b.slotId))
      const sameDay = new Map()
      sessions.forEach((s) => sameDay.set(s.date, (sameDay.get(s.date) || 0) + 1))
      const columns = sessions.map((s) => {
        const p = parts(s.date)
        const slotMark = sameDay.get(s.date) > 1 ? (String(s.slotId).includes('2') ? ' M' : ' S') : ''
        return `${DAYS_SHORT[p.weekday]}\n${p.d}${slotMark}`
      })
      const students = new Map()
      sessions.forEach((s, col) => {
        for (const st of s.students) {
          const id = st.santriId || st.name
          if (!students.has(id)) students.set(id, { name: st.name, codes: Array(sessions.length).fill('') })
          students.get(id).name = st.name || students.get(id).name
          students.get(id).codes[col] = STUDENT_CODE[st.status] || '-'
        }
      })
      const rows = [...students.values()]
        .sort((a, b) => a.name.localeCompare(b.name, 'id'))
        .map((st) => {
          return { name: st.name, codes: st.codes, totals: totals.map((code) => st.codes.filter((c) => c === code).length) }
        })
      return { level: group.level, columns, rows }
    })
}

function studentAttendance(ctx, d) {
  const { doc, autoTable } = ctx
  const through = ctx.attendanceThrough
  const months = through ? d.months.filter((month) => month.days[0].date <= through) : d.months
  const tables = ctx.printStudentTables?.get(d.guru.id) || []
  const totals = through ? [...ATTENDANCE_TOTALS, PROJECTED_CODE] : ATTENDANCE_TOTALS
  const cutoff = through ? [`Batas cetak daftar hadir: ${tanggalPanjang(through)}`] : []
  const monthGroups = months.map((month) => ({
    label: month.label,
    groups: through ? tables.filter((table) => table.period === month.period && !table.continuation) : studentMatrix(month, totals),
  }))
  for (const table of tables.filter((table) => table.continuation)) monthGroups.push({ label: table.label, groups: [table] })
  for (const { label, groups } of monthGroups) {
    if (groups.length === 0) {
      const y = startPage(ctx, 'landscape')
      const emptyMessage = through
        ? 'Tidak ada data absensi santri untuk dicetak pada bulan ini.'
        : 'Tidak ada sesi mengajar dengan absensi santri pada bulan ini.'
      titleBlock(ctx, y, 'DAFTAR HADIR SANTRI', [`Bulan ${label}   |   Guru: ${d.guru.name}`, ...cutoff, emptyMessage])
      continue
    }
    for (const group of groups) {
      let y = startPage(ctx, 'landscape')
      const title = group.continuation ? 'KELANJUTAN ABSENSI SANTRI' : 'DAFTAR HADIR SANTRI'
      const teacherLabel = group.continuation ? 'Guru pada lampiran asal' : 'Guru'
      y = titleBlock(ctx, y, title, [`Bulan ${label}   |   Kelas: ${group.level}   |   ${teacherLabel}: ${d.guru.name}`, ...cutoff])
      const dateCols = group.columns.length
      const free = pageSize(doc).w - 24 - 9 - 48 - totals.length * 8
      const colW = Math.max(through ? 0 : 5.5, Math.min(12, free / Math.max(dateCols, 1)))
      const columnStyles = { 0: { cellWidth: 9, halign: 'center' }, 1: { cellWidth: 48, halign: 'left' } }
      for (let i = 0; i < dateCols; i++) columnStyles[i + 2] = { cellWidth: colW, halign: 'center' }
      totals.forEach((_, i) => (columnStyles[dateCols + 2 + i] = { cellWidth: 8, halign: 'center', fontStyle: 'bold' }))
      // a big class gets tighter rows so the table and its signatures stay on one page; a longer one breaks early
      // enough for the signatures to follow the last rows, never alone on a page
      const rowCount = group.rows.length
      const fontSize = rowCount > 24 ? 6.5 : dateCols > 22 || rowCount > 16 ? 7 : 8
      const cellPadding = rowCount > 24 ? 0.35 : rowCount > 16 ? 0.5 : 1
      autoTable(doc, {
        ...tableTheme(ctx, y),
        margin: { ...tableTheme(ctx, y).margin, bottom: through ? 60 : 46 },
        styles: { ...tableTheme(ctx, y).styles, fontSize, cellPadding, halign: 'center' },
        headStyles: { fillColor: GREEN, textColor: 255, fontStyle: 'bold', halign: 'center', fontSize: 7 },
        // As wide as its columns, so a class with only a few sessions stays compact.
        tableWidth: 'wrap',
        head: [['No', 'Nama Santri', ...group.columns, ...totals]],
        body: group.rows.map((row, index) => [index + 1, row.name, ...row.codes, ...row.totals]),
        columnStyles,
        didParseCell: (cell) => {
          if (cell.section !== 'body' || cell.column.index < 2 || cell.column.index >= dateCols + 2) return
          if (cell.cell.raw === 'A') cell.cell.styles.textColor = [198, 40, 40]
          if (cell.cell.raw === 'I' || cell.cell.raw === 'S') cell.cell.styles.textColor = [180, 110, 0]
          if (cell.cell.raw === PROJECTED_CODE) cell.cell.styles.fillColor = GREY_FILL
          if (['BC', 'NJ', 'NA', 'PV', '–'].includes(cell.cell.raw)) cell.cell.styles.textColor = GREY_TEXT
        },
      })
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8.5)
      y = doc.lastAutoTable.finalY + 5
      doc.text(ATTENDANCE_LEGEND, 12, y)
      if (through) {
        doc.text(PRINT_LEGEND, 12, (y += 4.5))
        doc.text(STUDENT_DAILY_LEGEND, 12, (y += 4.5))
        doc.text(STUDENT_DASH_LEGEND, 12, (y += 4.5))
      }
      signatures(ctx, y + 5, {
        orientation: 'landscape',
        compact: true,
        left: { lines: ['Mengetahui,', `Kepala ${d.tpq.name}`], name: d.tpq.headName, sig: d.tpq.headSignature },
        right: group.continuation ? null : { lines: [`Sidoarjo, ${tanggalPanjang(d.batch.docDate)}`, 'Ustadz/ah,'], name: d.guru.name, sig: d.guru.signature },
      })
    }
  }
}

/* ---------------------------------------------------------------- 3. Daftar Hadir Guru (lembaga) */

// All receiving teachers x days of one month. Exported for the tests.
// Columns are every date of the month; Saturdays/Sundays, holidays and days not yet held are greyed out.
export function teacherMatrix(documents, monthIndex, through = '') {
  const base = documents[0].months[monthIndex]
  const totalCodes = through ? [...ATTENDANCE_TOTALS, PROJECTED_CODE] : ATTENDANCE_TOTALS
  const columns = base.days.filter((day) => !through || day.date <= through).map((day) => {
    const p = parts(day.date)
    // the date only: weekday names do not fit 31 columns, and Saturdays/Sundays are already greyed out
    return { date: day.date, label: String(p.d), off: day.kind !== 'active', holidayName: day.kind === 'holiday' ? day.holidayName || 'Libur' : null }
  })
  const rows = documents
    .map((d) => {
      const days = new Map(d.months[monthIndex].days.map((day) => [day.date, day]))
      const codes = columns.map((col) => {
        const day = days.get(col.date)
        if (!day || day.kind === 'holiday' || day.kind === 'weekend') return ''
        if (col.off && !through) return ''
        if (day.attendance) return TEACHER_CODE[day.attendance.status] || ''
        if (through && day.kind === 'future' && (!d.guru.joined || day.date >= d.guru.joined)) return PROJECTED_CODE
        return ''
      })
      const count = (code) => codes.filter((c) => c === code).length
      return { name: d.guru.name, codes, totals: totalCodes.map(count), signature: d.guru.signature || null }
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'id'))
  return { label: base.label, columns, rows, totalCodes }
}

function institutionAttendance(ctx, documents) {
  const { doc, autoTable } = ctx
  const d = documents[0]
  const docDate = tanggalPanjang(d.batch.docDate)
  const through = ctx.attendanceThrough
  d.months.forEach((_, monthIndex) => {
    const { label, columns, rows, totalCodes } = teacherMatrix(documents, monthIndex, through)
    if (!columns.length) return
    let y = startPage(ctx, 'landscape')
    const subtitles = [`Bulan ${label}   |   ${d.tpq.name}`]
    if (through) subtitles.push(`Batas cetak daftar hadir: ${tanggalPanjang(through)}`)
    y = titleBlock(ctx, y, 'DAFTAR HADIR GURU', subtitles)
    const nameW = 46
    const totalsW = totalCodes.length * 8
    const colW = Math.min(7, (pageSize(doc).w - 24 - 8 - nameW - totalsW - SIGNATURE_COLUMN) / columns.length)
    const columnStyles = { 0: { cellWidth: 8, halign: 'center' }, 1: { cellWidth: nameW, halign: 'left' } }
    columns.forEach((_, i) => (columnStyles[i + 2] = { cellWidth: colW, halign: 'center' }))
    totalCodes.forEach((_, i) => (columnStyles[columns.length + 2 + i] = { cellWidth: 8, halign: 'center', fontStyle: 'bold' }))
    const signColumn = columns.length + 2 + totalCodes.length
    columnStyles[signColumn] = { cellWidth: SIGNATURE_COLUMN }
    autoTable(doc, {
      ...tableTheme(ctx, y),
      margin: { ...tableTheme(ctx, y).margin, bottom: through ? 72 : 66 },
      // many teachers: lower rows, so ten of them still share the page with the Kepala TPQ's signature
      styles: { ...tableTheme(ctx, y).styles, fontSize: 8, cellPadding: 0.8, halign: 'center', minCellHeight: rows.length > 10 ? 7 : rows.length > 7 ? 7.8 : 9 },
      headStyles: { fillColor: GREEN, textColor: 255, fontStyle: 'bold', halign: 'center', fontSize: 6.5 },
      tableWidth: 'wrap',
      head: [['No', 'Nama Guru', ...columns.map((c) => c.label), ...totalCodes, 'Tanda Tangan']],
      body: rows.map((row, index) => [index + 1, row.name, ...row.codes, ...row.totals, '']),
      columnStyles,
      didDrawCell: (cell) => {
        if (cell.section !== 'body' || cell.column.index !== signColumn) return
        const { x, y: top, width, height } = cell.cell
        drawSignature(doc, rows[cell.row.index]?.signature, { x: x + 1, y: top + 0.8, w: width - 2, h: height - 1.6 })
      },
      didParseCell: (cell) => {
        const col = columns[cell.column.index - 2]
        if (!col) return
        if (col.off) cell.cell.styles.fillColor = cell.section === 'head' ? [120, 144, 122] : GREY_FILL
        if (cell.section === 'body' && cell.cell.raw === 'A') cell.cell.styles.textColor = [198, 40, 40]
        if (cell.section === 'body' && (cell.cell.raw === 'I' || cell.cell.raw === 'S')) cell.cell.styles.textColor = [180, 110, 0]
      },
    })

    y = doc.lastAutoTable.finalY + 5
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    doc.text(`${ATTENDANCE_LEGEND}. Kolom abu-abu: Sabtu/Minggu, hari libur, atau hari yang belum berlangsung.`, 12, y)
    if (through) doc.text(PRINT_LEGEND, 12, (y += 4.5))
    const holidays = columns.filter((c) => c.holidayName).map((c) => `${parts(c.date).d} ${MONTHS_SHORT[parts(c.date).m - 1]} (${c.holidayName})`)
    if (holidays.length) {
      const lines = doc.splitTextToSize(`Hari libur: ${holidays.join(', ')}`, pageSize(doc).w - 24)
      doc.text(lines, 12, (y += 4.5))
      y += (lines.length - 1) * 3.5
    }
    signatures(ctx, y + 9, {
      orientation: 'landscape',
      right: { lines: [`Sidoarjo, ${docDate}`, `Mengetahui, Kepala ${d.tpq.name}`], name: d.tpq.headName, sig: d.tpq.headSignature },
    })
  })
}

/* ---------------------------------------------------------------- 4. Jurnal Mengajar */

// Reverse the dates for a newest-first journal while keeping each day's sessions in their original order.
// The day number and date are printed on the first row of each day only. Exported for the tests.
export function journalRows(d, limit = 60, journalOrder = 'oldest') {
  const rows = []
  let dayNo = 0
  const months = journalOrder === 'newest' ? [...d.months].reverse() : d.months
  for (const month of months) {
    const days = journalOrder === 'newest' ? [...month.days].reverse() : month.days
    for (const day of days) {
      const sessions = day.sessions || []
      if (!sessions.length) continue
      dayNo += 1
      sessions.forEach((s, index) => {
        const p = parts(s.date)
        const present = s.students.filter((st) => st.status === 'hadir').length
        const total = s.students.length
        rows.push({
          no: index === 0 ? String(dayNo) : '',
          date: index === 0 ? `${hari(s.date)},\n${p.d} ${MONTHS_SHORT[p.m - 1]} ${p.y}` : '',
          slot: String(s.slot || '').replace(/^Sesi\s+/i, ''),
          level: s.substituteFor ? `${s.level}\n(badal)` : s.level,
          total: total ? String(total) : '',
          present: total ? String(present) : '',
          absent: total ? String(total - present) : '',
          material: s.material || '-',
          supporting: s.supporting || s.notes || '',
        })
      })
      if (rows.length >= limit) return rows
    }
  }
  return rows
}

// Classes the teacher taught in the period (own classes first; badal only if that is all there is).
function taughtLevels(d) {
  const own = new Map()
  const badal = new Map()
  for (const month of d.months) {
    for (const day of month.days) {
      for (const s of day.sessions || []) {
        if (!s.students?.length) continue
        ;(s.substituteFor ? badal : own).set(s.levelKey, s.level)
      }
    }
  }
  const list = own.size ? own : badal
  return [...list.entries()].sort((a, b) => String(a[0]).localeCompare(String(b[0]), 'id', { numeric: true })).map(([, level]) => level)
}

const journalCover = (ctx, d) => teacherBookCover(ctx, d, [['BUKU', 31], ['JURNAL MENGAJAR', 27], ['& BERITA ACARA', 20]])

function journalSessionCells(row) {
  return [row.slot, row.level, row.total, row.present, row.absent, row.material, row.supporting, '']
}

function journalPageBodies(rows, heights, room) {
  const days = []
  rows.forEach((row, index) => {
    if (row.no) days.push([])
    days.at(-1).push({ row, height: heights[index] })
  })
  const pages = [[]]
  let used = 0
  const nextPage = () => {
    pages.push([])
    used = 0
  }
  for (const day of days) {
    const dayHeight = day.reduce((sum, entry) => sum + entry.height, 0)
    if (used && used + dayHeight > room) nextPage()
    let part = []
    const appendPart = () => {
      const { no, date } = day[0].row
      part.forEach(({ row }, index) => {
        const label = index ? [] : [{ content: no, rowSpan: part.length }, { content: date, rowSpan: part.length }]
        pages.at(-1).push([...label, ...journalSessionCells(row)])
      })
      part = []
    }
    for (const entry of day) {
      if (used && used + entry.height > room) {
        appendPart()
        nextPage()
      }
      used += entry.height
      part.push(entry)
    }
    appendPart()
  }
  return pages
}

function journalSheets(ctx, d) {
  const { doc, autoTable } = ctx
  const docDate = tanggalPanjang(d.batch.docDate)
  const rows = journalRows(d, 60, ctx.journalOrder)
  const header = (y) => {
    const subtitles = [`Ustadz/ah: ${d.guru.name}   |   Periode ${d.batch.rangeLabel}`]
    if (!rows.length) subtitles.push('Tidak ada sesi mengajar pada periode ini')
    return titleBlock(ctx, y, 'BUKU JURNAL & BERITA ACARA', subtitles)
  }

  // Signatures at the foot of every sheet, like the paper book.
  const footerSignatures = () => {
    const { w, h } = pageSize(doc)
    const y = h - 38
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9.5)
    doc.text('Mengetahui,', 25, y)
    doc.text(`Kepala ${d.tpq.name}`, 25, y + 4.5)
    doc.text(`Sidoarjo, ${docDate}`, w - 85, y)
    doc.text('Ustadz/ah,', w - 85, y + 4.5)
    drawSignature(doc, d.tpq.headSignature, { x: 25, y: y + 6, w: 45, h: 14, align: 'left' })
    drawSignature(doc, d.guru.signature, { x: w - 85, y: y + 6, w: 45, h: 14, align: 'left' })
    doc.setFont('helvetica', 'bold')
    doc.text(d.tpq.headName || BLANK, 25, y + 24)
    doc.text(d.guru.name, w - 85, y + 24)
  }

  const tableOptions = (y) => {
    const theme = tableTheme(ctx, y)
    return {
      ...theme,
      margin: { ...theme.margin, top: y, bottom: 44 },
      rowPageBreak: 'avoid',
      styles: { ...theme.styles, fontSize: 8, cellPadding: 1.3, minCellHeight: 9, valign: 'middle', lineColor: [150, 150, 150] },
      headStyles: { fillColor: GREEN, textColor: 255, fontStyle: 'bold', halign: 'center', valign: 'middle', fontSize: 8 },
      head: [
        [
          { content: 'No', rowSpan: 2 },
          { content: 'Hari/Tgl', rowSpan: 2 },
          { content: 'Gel', rowSpan: 2 },
          { content: 'Kelas', rowSpan: 2 },
          { content: 'Santri', colSpan: 3 },
          { content: 'Materi Inti', rowSpan: 2 },
          { content: 'Materi Penunjang', rowSpan: 2 },
          { content: 'Tanda Tangan', rowSpan: 2 },
        ],
        ['Jml', 'Masuk', 'Absen'],
      ],
      columnStyles: {
        0: { cellWidth: 9, halign: 'center' },
        1: { cellWidth: 28 },
        2: { cellWidth: 15, halign: 'center' },
        3: { cellWidth: 22, halign: 'center' },
        4: { cellWidth: 11, halign: 'center' },
        5: { cellWidth: 12, halign: 'center' },
        6: { cellWidth: 12, halign: 'center' },
        7: { cellWidth: 'auto' },
        8: { cellWidth: 62 },
        9: { cellWidth: 30 },
      },
    }
  }

  let y = header(startPage(ctx, 'landscape'))
  const options = tableOptions(y)
  const firstPage = doc.getNumberOfPages()
  let bodies = []
  if (rows.length) {
    // Measure the wrapped rows before adding row spans, which AutoTable cannot split across pages.
    const measure = new ctx.jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' })
    let heights = []
    let headHeight = 0
    autoTable(measure, {
      ...options,
      body: rows.map((row) => [row.no, row.date, ...journalSessionCells(row)]),
      willDrawPage: ({ table, pageNumber }) => {
        if (pageNumber !== 1) return
        heights = table.body.map((row) => row.height)
        headHeight = table.getHeadHeight(table.columns)
      },
    })
    const room = pageSize(doc).h - y - options.margin.bottom - headHeight - 1
    bodies = journalPageBodies(rows, heights, room)
  }

  const lastPage = firstPage + JOURNAL_SHEETS - 1
  for (let i = 0; doc.getNumberOfPages() <= lastPage; i++) {
    const body = bodies[i]
    autoTable(doc, {
      ...tableOptions(y),
      body: body || Array.from({ length: 8 }, () => Array(10).fill('')),
      didDrawCell: (cell) => {
        if (cell.section !== 'body' || cell.column.index !== 9 || !body) return
        const { x, y: top, width, height } = cell.cell
        drawSignature(doc, d.guru.signature, { x: x + 2, y: top + 0.8, w: width - 4, h: Math.min(height - 1.6, 11) })
      },
      didDrawPage: (data) => {
        if (data.pageNumber > 1) header(drawKop(ctx))
        footerSignatures()
      },
    })
    if (doc.getNumberOfPages() >= lastPage) break
    y = header(startPage(ctx, 'landscape'))
  }
  for (let page = doc.getNumberOfPages(); page > lastPage; page--) doc.deletePage(page)
}

function journal(ctx, d) {
  journalCover(ctx, d)
  journalSheets(ctx, d)
}

/* ---------------------------------------------------------------- assembly */

function footer(ctx, d) {
  const { doc } = ctx
  const total = doc.getNumberOfPages()
  for (let page = 1; page <= total; page++) {
    if (ctx.coverPages.has(page)) continue
    doc.setPage(page)
    const { w, h } = pageSize(doc)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(...GREY_TEXT)
    const label = ctx.pageLabels[page]
    doc.text(`LPJ Insentif Guru ${d.batch.rangeLabel}${label ? `  ·  ${label}` : ''}`, 12, h - 7)
    doc.text(`Halaman ${page} dari ${total}`, w - 12, h - 7, { align: 'right' })
    doc.setTextColor(0, 0, 0)
  }
  doc.setPage(total)
}

/**
 * documents: teacher documents from GET /lpj/:id/teachers/:guruId/document.
 * scope 'lembaga' (default): the whole TPQ in the order of the official list; 'guru': one teacher's own part.
 * Returns { doc, sections: [{ key, title, guruId?, fromPage, toPage }] }.
 */
export function renderLpj({
  jsPDF, autoTable, kop = null, logo = null, documents, scope = 'lembaga',
  attendanceThrough = '', attendanceData = null, journalOrder = 'oldest',
}) {
  if (!documents?.length) throw new Error('Tidak ada data guru untuk LPJ')
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true })
  doc.setProperties({ title: 'LPJ Insentif Guru', creator: 'TPQ AMANAH' })
  const printStudentTables = attendanceThrough ? buildStudentPrintTables(documents, attendanceThrough, attendanceData) : null
  const ctx = { doc, jsPDF, autoTable, kop, logo, firstPageFree: true, coverPages: new Set(), pageLabels: {}, label: '', attendanceThrough, printStudentTables, journalOrder }
  const sections = []
  const part = (key, title, guruId, draw) => {
    ctx.label = title
    const fromPage = ctx.firstPageFree ? 1 : doc.getNumberOfPages() + 1
    draw()
    sections.push({ key, title, ...(guruId ? { guruId } : {}), fromPage, toPage: doc.getNumberOfPages() })
  }

  if (scope === 'guru') {
    const d = documents[0]
    part('cover', 'Cover', d.guru.id, () => teacherCover(ctx, d))
    part('sptjm', `SPTJM · ${d.guru.name}`, d.guru.id, () => sptjmPage(ctx, d))
    part('santri', `Daftar Hadir Santri · ${d.guru.name}`, d.guru.id, () => {
      studentCover(ctx, d)
      studentAttendance(ctx, d)
    })
    part('jurnal', `Jurnal Mengajar · ${d.guru.name}`, d.guru.id, () => journal(ctx, d))
  } else {
    const ordered = [...documents].sort((a, b) => a.guru.name.localeCompare(b.guru.name, 'id'))
    part('cover', 'Cover', null, () => institutionCover(ctx, ordered))
    for (const d of ordered) part('sptjm', `SPTJM · ${d.guru.name}`, d.guru.id, () => sptjmPage(ctx, d))
    for (const d of ordered) {
      part('santri', `Daftar Hadir Santri · ${d.guru.name}`, d.guru.id, () => {
        studentCover(ctx, d)
        studentAttendance(ctx, d)
      })
    }
    part('guru', 'Daftar Hadir Guru', null, () => {
      institutionAttendanceCover(ctx, ordered)
      institutionAttendance(ctx, ordered)
    })
    for (const d of ordered) part('jurnal', `Jurnal Mengajar · ${d.guru.name}`, d.guru.id, () => journal(ctx, d))
  }
  footer(ctx, documents[0])
  return { doc, sections }
}

export function lpjFilename(batch, guruName = null) {
  const range = batch.startPeriod === batch.endPeriod ? batch.startPeriod : `${batch.startPeriod}_${batch.endPeriod}`
  const who = guruName ? `-${String(guruName).replace(/[\\/:*?"<>|]+/g, '').trim().replace(/\s+/g, '-')}` : '-Lembaga'
  return `LPJ-Insentif${who}-${range}.pdf`
}
