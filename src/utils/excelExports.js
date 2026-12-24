// Workbook builders for the Excel exports. Each takes the exceljs library as an argument.
import { COLORS, addTableSheet, createWorkbook, dateStamp, timeStamp } from './excel.js'
import { STATE_META, boardColumns, cellInfo, dayNumber, dayShort, issuesOf, longDate, monthTitle } from './kbmMonitor.js'

const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

const monthDatesOf = (period) => {
  const [year, month] = String(period).split('-').map(Number)
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return Array.from({ length: last }, (_, i) => `${period}-${String(i + 1).padStart(2, '0')}`)
}
const weekdayOf = (date) => new Date(`${date}T12:00:00Z`).getUTCDay()
const toExcelDate = (date) => {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}
const plainWeekday = (date) => longDate(date).split(',')[0]

/* ------------------------------------------------------------------ Kelola Santri */

export const santriFilename = ({ filtered = false, date = new Date() } = {}) =>
  `Daftar-Santri-${dateStamp(date)}${filtered ? '-filter' : ''}.xlsx`

// rows: [{ nomorInduk, name, level, status }] already filtered and sorted like the table on screen.
export function buildSantriWorkbook(ExcelJS, { rows, exportedAt = new Date() }) {
  const workbook = createWorkbook(ExcelJS, { subject: 'Daftar Santri TPQ AMANAH', createdAt: exportedAt })
  addTableSheet(workbook, 'Daftar Santri', {
    columns: [
      { header: 'No', width: 6, align: 'center' },
      // Nomor induk is an identifier, not a quantity: always text, so Excel never turns it into 4,11E+16.
      { header: 'No. Induk', width: 24, text: true },
      { header: 'Nama', width: 34 },
      { header: 'Jilid / Marhalah', width: 18 },
      { header: 'Status', width: 12, align: 'center' },
    ],
    rows: rows.map((row, index) => [index + 1, row.nomorInduk || 'Belum ada', row.name, row.level, row.status]),
    landscape: false,
  })
  return workbook
}

/* ------------------------------------------------------------------ Monitor KBM */

export const monitorFilename = ({ period, filtered = false } = {}) => `Monitor-KBM-${period}${filtered ? '-filter' : ''}.xlsx`

// Symbols are plain characters every font has; the legend under the board explains them.
const BOARD_SYMBOL = { complete: '✓', incomplete: '½', not_created: '!', no_attendance: '?', leave: '–' }
const BOARD_FILL = { complete: COLORS.ok, incomplete: COLORS.warn, not_created: COLORS.alert, leave: COLORS.muted, holiday: COLORS.off }

const boardCell = (guru, day) => {
  const info = cellInfo(guru, day)
  if (info.state === 'holiday') return { v: '', fill: BOARD_FILL.holiday, align: 'center' }
  if (!BOARD_SYMBOL[info.state]) return { v: '', align: 'center' }
  return { v: BOARD_SYMBOL[info.state], fill: BOARD_FILL[info.state], bold: true, align: 'center' }
}

const issueNote = (item) => {
  if (item.state === 'incomplete') {
    return item.sessions
      .filter((s) => !s.complete)
      .map((s) => `${s.slot} ${s.level}: ${s.missing.join(' & ')} belum diisi`)
      .join('; ')
  }
  if (item.state === 'not_created') return 'Hadir, tapi belum membuat KBM'
  return 'Belum ada absen kehadiran guru'
}

// data: the /kbm-monitor response; gurus: the teachers to export (already filtered like the board on screen).
export function buildKbmMonitorWorkbook(ExcelJS, { data, gurus, filterNote = '', exportedAt = new Date() }) {
  const workbook = createWorkbook(ExcelJS, { subject: `Monitor KBM ${monthTitle(data.period)}`, createdAt: exportedAt })
  const sum = (key) => gurus.reduce((total, g) => total + g.counts[key], 0)
  const counted = gurus.reduce((total, g) => total + g.counted, 0)
  const percent = counted ? Math.round((sum('complete') / counted) * 100) : 0

  addTableSheet(workbook, 'Ringkasan', {
    title: `Monitor KBM - ${monthTitle(data.period)}`,
    lines: [
      `Diekspor ${timeStamp(exportedAt)} | ${gurus.length} guru | ${data.summary.teachingDays} hari mengajar${filterNote ? ` | ${filterNote}` : ''}`,
      `Lengkap ${sum('complete')} dari ${counted} hari (${percent}%) | belum lengkap ${sum('incomplete')} | KBM belum dibuat ${sum('not_created')} | belum absen ${sum('no_attendance')} | izin/sakit ${sum('leave')}`,
      'Lengkap = hadir, KBM dibuat, absen santri terisi, dan jurnal terisi.',
    ],
    columns: [
      { header: 'Guru', width: 28 },
      { header: 'Hari dihitung', width: 12, align: 'center' },
      { header: 'Lengkap', width: 10, align: 'center' },
      { header: 'Belum lengkap', width: 14, align: 'center' },
      { header: 'KBM belum dibuat', width: 17, align: 'center' },
      { header: 'Belum absen', width: 13, align: 'center' },
      { header: 'Izin / sakit', width: 12, align: 'center' },
      { header: '% Lengkap', width: 11, align: 'center', numFmt: '0%' },
      { header: 'KBM terakhir', width: 20, align: 'center' },
    ],
    rows: gurus.map((g) => [
      g.name,
      g.counted,
      g.counts.complete,
      g.counts.incomplete ? { v: g.counts.incomplete, fill: COLORS.warn, align: 'center' } : g.counts.incomplete,
      g.counts.not_created ? { v: g.counts.not_created, fill: COLORS.alert, align: 'center' } : g.counts.not_created,
      g.counts.no_attendance ? { v: g.counts.no_attendance, fill: COLORS.muted, align: 'center' } : g.counts.no_attendance,
      g.counts.leave,
      g.percent === null ? '-' : g.percent / 100,
      g.lastKbm ? longDate(g.lastKbm) : '-',
    ]),
    freezeColumns: 1,
    zebra: false,
  })

  const columns = boardColumns(data.days)
  const board = addTableSheet(workbook, 'Papan', {
    columns: [
      { header: 'Guru', width: 26, align: 'left' },
      ...columns.map((day) => ({ header: `${dayShort(day.date)} ${dayNumber(day.date)}`, width: 6.5, align: 'center' })),
      { header: 'Lengkap', width: 10, align: 'center' },
      { header: 'Perlu', width: 8, align: 'center' },
    ],
    rows: gurus.map((g) => [
      g.name,
      ...columns.map((day) => boardCell(g, day)),
      `${g.counts.complete}/${g.counted}`,
      g.needsAction ? { v: g.needsAction, fill: COLORS.alert, bold: true, align: 'center' } : 0,
    ]),
    freezeColumns: 1,
    zebra: false,
  })
  const legend = [
    ['✓  Lengkap', COLORS.ok],
    ['½  KBM belum lengkap', COLORS.warn],
    ['!  KBM belum dibuat', COLORS.alert],
    ['?  Belum absen', null],
    ['–  Izin / sakit', COLORS.muted],
    ['    Libur', COLORS.off],
  ]
  let row = board.lastDataRow + 2
  board.sheet.getCell(row, 1).value = 'Keterangan'
  board.sheet.getCell(row, 1).font = { bold: true }
  for (const [text, fill] of legend) {
    row += 1
    const cell = board.sheet.getCell(row, 1)
    cell.value = text
    if (fill) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fill } }
  }

  const followUp = []
  for (const g of gurus) {
    for (const item of issuesOf(g).reverse()) {
      followUp.push([g.name, toExcelDate(item.date), plainWeekday(item.date), STATE_META[item.state].label, issueNote(item)])
    }
  }
  addTableSheet(workbook, 'Perlu Tindak Lanjut', {
    columns: [
      { header: 'Guru', width: 26 },
      { header: 'Tanggal', width: 13, align: 'center', numFmt: 'dd/mm/yyyy' },
      { header: 'Hari', width: 11, align: 'center' },
      { header: 'Status', width: 20 },
      { header: 'Keterangan', width: 70, wrap: true },
    ],
    rows: followUp.length ? followUp : [['-', '-', '-', 'Semua lengkap', 'Tidak ada yang perlu ditindaklanjuti']],
    freezeColumns: 1,
  })

  return workbook
}

/* ------------------------------------------------------------------ Rekap Absensi Guru */

export const attendanceFilename = ({ period } = {}) => `Rekap-Absensi-Guru-${period}.xlsx`

const ATTENDANCE_CODES = {
  hadir: { code: 'H', fill: COLORS.ok },
  izin: { code: 'I', fill: COLORS.info },
  sakit: { code: 'S', fill: COLORS.warn },
  alfa: { code: 'A', fill: COLORS.danger },
  alpa: { code: 'A', fill: COLORS.danger },
  tidak_hadir: { code: 'TH', fill: COLORS.danger },
}

// teachers: [{ id, name, hadirCount, tidakHadirCount }]  records: [{ guruId, date: 'YYYY-MM-DD', status }]
// holidays: [{ date: 'YYYY-MM-DD', name }]   (national + custom, as shown on the page)
export function buildAttendanceWorkbook(ExcelJS, { period, teachers, records, holidays = [], customHolidayPeriods = [], dailyRate = 10000, exportedAt = new Date() }) {
  const [year, month] = period.split('-').map(Number)
  const monthLabel = `${MONTHS[month - 1]} ${year}`
  const dates = monthDatesOf(period)
  const holidayByDate = new Map(holidays.map((h) => [h.date, h.name]))
  const isWeekend = (date) => [0, 6].includes(weekdayOf(date))
  const effectiveDays = dates.filter((d) => !isWeekend(d) && !holidayByDate.has(d)).length
  const workbook = createWorkbook(ExcelJS, { subject: `Rekap Absensi Guru ${monthLabel}`, createdAt: exportedAt })

  const totalHadir = teachers.reduce((total, t) => total + t.hadirCount, 0)
  const rekap = addTableSheet(workbook, 'Rekap', {
    title: 'LAPORAN ABSENSI GURU - TPQ AMANAH',
    lines: [`Periode: ${monthLabel}`, `Diekspor ${timeStamp(exportedAt)}`],
    columns: [
      { header: 'No', width: 6, align: 'center' },
      { header: 'Nama Guru', width: 32 },
      { header: 'Hadir', width: 10, align: 'center' },
      { header: 'Izin / Tidak Hadir', width: 18, align: 'center' },
      { header: 'Gaji', width: 18, align: 'right', numFmt: '"Rp" #,##0' },
    ],
    rows: teachers.map((t, index) => [index + 1, t.name, t.hadirCount, t.tidakHadirCount, t.hadirCount * dailyRate]),
    filter: false,
    landscape: false,
  })

  const sheet = rekap.sheet
  let row = rekap.lastDataRow + 2
  const put = (label, value, numFmt) => {
    sheet.getCell(row, 2).value = label
    sheet.getCell(row, 2).font = { bold: true }
    const cell = sheet.getCell(row, 3)
    cell.value = value
    cell.alignment = { horizontal: 'left' }
    if (numFmt) cell.numFmt = numFmt
    row += 1
  }
  put('Total kehadiran', totalHadir)
  put('Total gaji', totalHadir * dailyRate, '"Rp" #,##0')
  put('Total hari efektif', `${effectiveDays} hari`)
  put('Potensi gaji maksimal per guru', effectiveDays * dailyRate, '"Rp" #,##0')
  if (customHolidayPeriods.length > 0) {
    row += 1
    sheet.getCell(row, 2).value = 'Hari libur tambahan bulan ini'
    sheet.getCell(row, 2).font = { bold: true }
    row += 1
    for (const holiday of customHolidayPeriods) {
      const lines = [`${holiday.name} | ${holiday.monthRange} (${holiday.monthDays} hari kalender)`]
      if (holiday.fullDays > holiday.monthDays) {
        lines.push(`Rentang lengkap ${holiday.fullRange} (${holiday.fullDays} hari kalender)`)
      }
      for (const line of lines) {
        sheet.mergeCells(row, 2, row, 5)
        const cell = sheet.getCell(row, 2)
        cell.value = line
        cell.alignment = { wrapText: true, vertical: 'middle' }
        sheet.getRow(row).height = Math.max(18, Math.ceil(line.length / 70) * 15)
        row += 1
      }
    }
  }
  if (holidayByDate.size > 0) {
    row += 1
    sheet.getCell(row, 2).value = 'Hari libur bulan ini'
    sheet.getCell(row, 2).font = { bold: true }
    row += 1
    for (const [date, name] of [...holidayByDate.entries()].sort(([a], [b]) => a.localeCompare(b))) {
      sheet.getCell(row, 2).value = `${longDate(date)}`
      sheet.getCell(row, 3).value = name
      row += 1
    }
  }

  // One record per teacher per day; "hadir" wins when there are several.
  const byTeacherDay = new Map()
  for (const record of records) {
    const key = `${record.guruId}|${record.date}`
    const status = String(record.status || '').toLowerCase()
    if (!byTeacherDay.has(key) || status === 'hadir') byTeacherDay.set(key, status)
  }
  const cellFor = (teacher, date) => {
    if (isWeekend(date) || holidayByDate.has(date)) return { v: '', fill: COLORS.off, align: 'center' }
    const status = byTeacherDay.get(`${teacher.id}|${date}`)
    const code = status && (ATTENDANCE_CODES[status] || { code: status.slice(0, 2).toUpperCase(), fill: COLORS.muted })
    return code ? { v: code.code, fill: code.fill, bold: true, align: 'center' } : { v: '', align: 'center' }
  }
  const grid = addTableSheet(workbook, 'Per Tanggal', {
    columns: [
      { header: 'Guru', width: 26 },
      ...dates.map((d) => ({ header: `${dayShort(d)} ${Number(d.slice(8, 10))}`, width: 6.5, align: 'center' })),
      { header: 'Hadir', width: 8, align: 'center' },
      { header: 'Tidak hadir', width: 11, align: 'center' },
    ],
    rows: teachers.map((t) => [t.name, ...dates.map((d) => cellFor(t, d)), t.hadirCount, t.tidakHadirCount]),
    freezeColumns: 1,
    zebra: false,
  })
  const legend = [
    ['H  Hadir', COLORS.ok],
    ['I  Izin', COLORS.info],
    ['S  Sakit', COLORS.warn],
    ['A / TH  Alpa / tidak hadir', COLORS.danger],
    ['    Akhir pekan / libur', COLORS.off],
  ]
  let legendRow = grid.lastDataRow + 2
  grid.sheet.getCell(legendRow, 1).value = 'Keterangan'
  grid.sheet.getCell(legendRow, 1).font = { bold: true }
  for (const [text, fill] of legend) {
    legendRow += 1
    const cell = grid.sheet.getCell(legendRow, 1)
    cell.value = text
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fill } }
  }

  return workbook
}

/* ------------------------------------------------------------------ Data Wali Santri: the full data */

export const santriDataFilename = ({ filtered = false, date = new Date() } = {}) =>
  `Data-Santri-Lengkap-${dateStamp(date)}${filtered ? '-filter' : ''}.xlsx`

const PROFILE_STATUS_FILL = { idle: COLORS.muted, warn: COLORS.warn, info: COLORS.info, danger: COLORS.danger, ok: COLORS.ok }
const levelLabel = (id) => (String(id) === '7' ? 'Marhalah' : id ? `Jilid ${id}` : 'Tanpa jilid')
const valueAt = (data, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), data)
const tsToDate = (v) => {
  if (!v) return null
  const d = v._seconds !== undefined ? new Date(v._seconds * 1000) : v.seconds !== undefined ? new Date(v.seconds * 1000) : new Date(v)
  return Number.isNaN(d.getTime()) ? null : d
}
const phoneText = (v) => {
  const s = String(v || '').replace(/\D/g, '')
  if (!s) return ''
  const local = s.startsWith('62') ? `0${s.slice(2)}` : s
  return local.replace(/(\d{4})(\d{4})(\d+)/, '$1 $2 $3')
}
const fieldColumn = (f) => {
  const header = f.label.replace(/\s*\((opsional|bila ada)\)/i, '')
  if (f.type === 'date') return { header, width: 14, numFmt: 'dd/mm/yyyy', align: 'center' }
  if (f.type === 'digits16') return { header, width: 20, text: true }
  if (f.type === 'phone') return { header, width: 16, text: true }
  if (f.type === 'digits') return { header, width: 9, text: true, align: 'center' }
  if (f.type === 'gender') return { header, width: 12 }
  if (f.type === 'textarea') return { header, width: 40, wrap: true }
  return { header }
}
const fieldValue = (f, raw) => {
  if (raw === undefined || raw === null || raw === '') return ''
  if (f.type === 'gender') return raw === 'L' ? 'Laki-laki' : raw === 'P' ? 'Perempuan' : raw
  if (f.type === 'phone') return phoneText(raw)
  if (f.type === 'date') {
    const [y, m, d] = String(raw).split('-').map(Number)
    return y && m && d ? new Date(Date.UTC(y, m - 1, d)) : raw
  }
  return raw
}

/**
 * rows:   from GET /wali/admin/export, already narrowed to what is on screen
 * steps:  STEPS of santriProfile.js (the columns follow the form, so a new field shows up here too)
 * status: STATUS of santriProfile.js; relations: RELATIONS
 */
export function buildSantriDataWorkbook(ExcelJS, { rows, steps, status, relations, exportedAt = new Date(), filterLabel = '' }) {
  const workbook = createWorkbook(ExcelJS, { subject: 'Data Santri Lengkap TPQ AMANAH', createdAt: exportedAt })
  const fields = steps.flatMap((s) => s.fields)
  const relationLabel = (r) => relations.find((x) => x.value === r)?.label || r || ''
  const statusOf = (r) => status[r.profileStatus] || status.empty

  addTableSheet(workbook, 'Data Santri', {
    title: 'Data Santri Lengkap - TPQ AMANAH',
    lines: [
      `Diekspor pada ${timeStamp(exportedAt)}${filterLabel ? ` · ${filterLabel}` : ''} · ${rows.length} santri`,
      'Berisi data pribadi (NIK dan KK). Simpan dengan aman dan jangan dibagikan.',
    ],
    columns: [
      { header: 'No', width: 6, align: 'center' },
      { header: 'No. Induk', width: 24, text: true },
      { header: 'Nama (data TPQ)', width: 28 },
      { header: 'Jilid / Marhalah', width: 16 },
      { header: 'Status data', width: 22 },
      ...fields.map(fieldColumn),
      { header: 'Wali tertaut', width: 34 },
      { header: 'Foto KK', width: 10, align: 'center' },
      { header: 'Perubahan identitas', width: 20 },
      { header: 'Dikirim', width: 14, numFmt: 'dd/mm/yyyy', align: 'center' },
      { header: 'Diverifikasi', width: 14, numFmt: 'dd/mm/yyyy', align: 'center' },
      { header: 'Diverifikasi oleh', width: 20 },
    ],
    rows: rows.map((r, i) => {
      const st = statusOf(r)
      return [
        i + 1,
        r.nomorInduk || '',
        r.name,
        levelLabel(r.classId),
        { v: st.label, fill: PROFILE_STATUS_FILL[st.tone] },
        ...fields.map((f) => fieldValue(f, valueAt(r.data || {}, f.path))),
        (r.guardians || []).map((g) => `${relationLabel(g.relation)} ${phoneText(g.phone)}`.trim()).join('; '),
        r.hasKkPhoto ? 'Ada' : '',
        r.hasPendingIdentity ? { v: 'Menunggu admin', fill: COLORS.warn } : '',
        tsToDate(r.submittedAt),
        tsToDate(r.verifiedAt),
        r.verifiedByName || '',
      ]
    }),
    freezeColumns: 3,
  })

  // Progress per jilid: where to follow up
  const keys = ['total', 'linked', 'empty', 'draft', 'submitted', 'needs_fix', 'verified']
  const byLevel = new Map()
  for (const r of rows) {
    const key = r.classId || ''
    if (!byLevel.has(key)) byLevel.set(key, Object.fromEntries(keys.map((k) => [k, 0])))
    const e = byLevel.get(key)
    e.total += 1
    if ((r.guardians || []).length) e.linked += 1
    e[status[r.profileStatus] ? r.profileStatus : 'empty'] += 1
  }
  const order = [...byLevel.keys()].sort((a, b) => (a || '99').localeCompare(b || '99', undefined, { numeric: true }))
  const total = Object.fromEntries(keys.map((k) => [k, order.reduce((n, id) => n + byLevel.get(id)[k], 0)]))
  const line = (label, e, bold = false) => [
    bold ? { v: label, bold: true } : label,
    ...keys.map((k) => (bold ? { v: e[k], bold: true, align: 'center' } : e[k])),
  ]
  addTableSheet(workbook, 'Ringkasan per jilid', {
    title: 'Ringkasan pengisian data per jilid',
    lines: [`Diekspor pada ${timeStamp(exportedAt)}`],
    columns: [
      { header: 'Jilid / Marhalah', width: 18 },
      { header: 'Santri', width: 10, align: 'center' },
      { header: 'Tertaut wali', width: 13, align: 'center' },
      { header: status.empty.label, width: 13, align: 'center' },
      { header: status.draft.label, width: 15, align: 'center' },
      { header: status.submitted.label, width: 22, align: 'center' },
      { header: status.needs_fix.label, width: 17, align: 'center' },
      { header: status.verified.label, width: 15, align: 'center' },
    ],
    rows: [...order.map((id) => line(levelLabel(id), byLevel.get(id))), line('Jumlah', total, true)],
    filter: false,
    zebra: false,
    landscape: false,
  })
  return workbook
}

/* ------------------------------------------------------------------ pendaftaran santri baru */

export const registrationFilename = ({ date = new Date(), filtered = false } = {}) =>
  `Pendaftaran-Santri-Baru-${dateStamp(date)}${filtered ? '-filter' : ''}.xlsx`

const REG_FILL = { idle: COLORS.muted, warn: COLORS.warn, info: COLORS.info, danger: COLORS.danger, ok: COLORS.ok }
const regColumn = (f) => {
  const header = f.label.replace(/\s*\((opsional|bila berkenan)\)/i, '').replace(/\?$/, '')
  if (f.type === 'date') return { header, width: 14, numFmt: 'dd/mm/yyyy', align: 'center' }
  if (f.type === 'phone') return { header, width: 16, text: true }
  if (f.type === 'digits') return { header, width: 9, text: true, align: 'center' }
  if (f.type === 'textarea') return { header, width: 40, wrap: true }
  if (f.type === 'chips' || f.type === 'cards' || f.type === 'select') return { header, width: 20 }
  return { header }
}

/**
 * rows:    from GET /pendaftaran/admin?full=1 (summary + data), already narrowed to what is on screen
 * steps:   STEPS of pendaftaran.js; shown: (field, data) -> text (shownValue), status: REG_STATUS
 */
export function buildRegistrationWorkbook(ExcelJS, { rows, steps, shown, status, exportedAt = new Date(), filterLabel = '' }) {
  const workbook = createWorkbook(ExcelJS, { subject: 'Pendaftaran Santri Baru TPQ AMANAH', createdAt: exportedAt })
  const fields = steps.flatMap((s) => s.fields)
  const cellOf = (f, data) => {
    if (f.type === 'date') return fieldValue({ type: 'date' }, valueAt(data, f.path))
    return shown(f, data) || ''
  }
  addTableSheet(workbook, 'Pendaftar', {
    title: 'Pendaftaran Santri Baru - TPQ AMANAH',
    lines: [
      `Diekspor pada ${timeStamp(exportedAt)}${filterLabel ? ` · ${filterLabel}` : ''} · ${rows.length} pendaftar`,
      'Berisi data pribadi calon santri dan orang tua. Simpan dengan aman dan jangan dibagikan.',
    ],
    columns: [
      { header: 'No', width: 6, align: 'center' },
      { header: 'No. Pendaftaran', width: 16, text: true },
      { header: 'Status', width: 18 },
      { header: 'Tanggal daftar', width: 14, numFmt: 'dd/mm/yyyy', align: 'center' },
      { header: 'No. WhatsApp', width: 16, text: true },
      ...fields.map(regColumn),
      { header: 'Jadwal penempatan', width: 22 },
      { header: 'Diterima di', width: 14 },
      { header: 'No. Induk', width: 24, text: true },
      { header: 'Alasan batal', width: 30 },
      { header: 'Catatan admin', width: 30, wrap: true },
    ],
    rows: rows.map((r, i) => {
      const st = status[r.status] || status.submitted
      const data = r.data || {}
      return [
        i + 1,
        r.number || '',
        { v: st.label, fill: REG_FILL[st.tone] },
        tsToDate(r.submittedAt),
        phoneText(r.phone),
        ...fields.map((f) => cellOf(f, data)),
        r.schedule ? `${r.schedule.date.split('-').reverse().join('/')}${r.schedule.time ? ` ${r.schedule.time}` : ''}` : '',
        r.status === 'accepted' ? levelLabel(r.classId) : '',
        r.nomorInduk || '',
        r.status === 'cancelled' ? r.cancelReason || '' : '',
        r.adminNote || '',
      ]
    }),
    freezeColumns: 2,
  })
  return workbook
}

/* ------------------------------------------------------------------ Sinergi YPAY Bulanan */

const safeExcelText = (val) => {
  const s = String(val ?? '')
  return /^[\s]*[=+\-@\t\r]/.test(s) ? `'${s}` : s
}

const formatMonthId = (monthStr = '') => {
  const m = String(monthStr).match(/^(\d{4})-(\d{2})$/)
  if (!m) return monthStr || '-'
  const idx = Number(m[2]) - 1
  return `${MONTHS[idx] || m[2]} ${m[1]}`
}

export const ypayReportFilename = ({ month = '' } = {}) =>
  `Rekap-SPP-YPAY-${month || dateStamp()}.xlsx`

/**
 * Styled .xlsx workbook for monthly YPAY collective SPP & attendance report.
 * Ready for Bendahara YPAY in Excel (Indonesia locale friendly, Rp currency format, Grand Total & signature block).
 */
export function buildYpayMonthlyWorkbook(ExcelJS, { report, exportedAt = new Date() }) {
  const month = report?.month || dateStamp(exportedAt).slice(0, 7)
  const monthLabel = formatMonthId(month)
  const rows = Array.isArray(report?.rows) ? report.rows : []
  const totals = report?.totals || {
    totalBinaanAktif: rows.length,
    yatimCount: 0,
    dhuafaCount: 0,
    totalSppYayasan: 0,
    grandTotalSpp: 0,
    attendance: { hadir: 0, izin: 0, sakit: 0, alfa: 0, total: 0 },
  }
  const rate = Number(report?.sppMonthlyRate) || 20000

  const workbook = createWorkbook(ExcelJS, {
    subject: `Rekap Kehadiran & SPP Kolektif YPAY - ${monthLabel}`,
    createdAt: exportedAt,
  })

  const categoryCell = (status) => {
    if (status === 'yatim_ypay') return { v: 'Yatim YPAY', fill: COLORS.ok, align: 'center' }
    if (status === 'dhuafa_ypay') return { v: "Dhuafa' YPAY", fill: COLORS.info, align: 'center' }
    return { v: 'Reguler', align: 'center' }
  }

  const biodataCell = (r) => {
    if (r.dynamicDataStatus === 'complete') return { v: 'Lengkap', fill: COLORS.ok, align: 'center' }
    const missing = (r.missingFields || []).join(', ')
    return { v: missing ? `Belum Lengkap (${missing})` : 'Belum Lengkap', fill: COLORS.warn, align: 'center' }
  }

  const { sheet, lastDataRow } = addTableSheet(workbook, `Rekap ${month}`, {
    title: `REKAPITULASI KEHADIRAN & TAGIHAN SPP KOLEKTIF YPAY — ${monthLabel.toUpperCase()}`,
    lines: [
      `TPQ Amanah Sawotratap × YPAY Amanah Sejahtera · Diekspor ${timeStamp(exportedAt)}`,
      `Binaan Aktif: ${totals.totalBinaanAktif} santri (${totals.yatimCount || 0} Yatim, ${totals.dhuafaCount || 0} Dhuafa') · Ditanggung Yayasan: ${totals.totalSppYayasan} santri · Tarif: Rp${rate.toLocaleString('id-ID')}/bulan`,
    ],
    columns: [
      { header: 'No', width: 6, align: 'center' },
      { header: 'No. Induk', width: 24, text: true, align: 'center' },
      { header: 'Nama Santri', width: 32, text: true },
      { header: 'Jilid / Marhalah', width: 16, align: 'center' },
      { header: 'Kategori Binaan', width: 16, align: 'center' },
      { header: 'Pembayar SPP', width: 14, align: 'center' },
      { header: 'Kelengkapan Biodata', width: 24, align: 'center' },
      { header: 'Hadir', width: 9, align: 'center', numFmt: '#,##0' },
      { header: 'Izin', width: 8, align: 'center', numFmt: '#,##0' },
      { header: 'Sakit', width: 8, align: 'center', numFmt: '#,##0' },
      { header: 'Alfa', width: 8, align: 'center', numFmt: '#,##0' },
      { header: 'Total Pertemuan', width: 15, align: 'center', numFmt: '#,##0' },
      { header: 'SPP Bulanan', width: 18, align: 'right', numFmt: '"Rp"#,##0' },
    ],
    rows: rows.map((r, idx) => [
      idx + 1,
      safeExcelText(r.nomorInduk || '-'),
      safeExcelText(r.name || ''),
      r.classLabel || '-',
      categoryCell(r.binaanStatus),
      r.sppPayer === 'yayasan'
        ? { v: 'Yayasan', fill: COLORS.warn, bold: true, align: 'center' }
        : { v: 'Mandiri', align: 'center' },
      biodataCell(r),
      r.attendance?.hadir ?? 0,
      r.attendance?.izin ?? 0,
      r.attendance?.sakit ?? 0,
      r.attendance?.alfa ?? 0,
      r.attendance?.total ?? 0,
      Number(r.sppAmount) || 0,
    ]),
    freezeColumns: 3,
    filter: rows.length > 0,
    landscape: false,
  })

  // Append Grand Total row directly below data rows
  const totalRowIdx = lastDataRow + 1
  const totalBorder = {
    top: { style: 'medium', color: { argb: COLORS.header } },
    bottom: { style: 'double', color: { argb: COLORS.header } },
    left: { style: 'thin', color: { argb: COLORS.border } },
    right: { style: 'thin', color: { argb: COLORS.border } },
  }
  sheet.mergeCells(totalRowIdx, 1, totalRowIdx, 7)
  const labelCell = sheet.getCell(totalRowIdx, 1)
  labelCell.value = `GRAND TOTAL TAGIHAN KOLEKTIF YPAY (${monthLabel.toUpperCase()})`
  labelCell.alignment = { vertical: 'middle', horizontal: 'right' }

  const att = totals.attendance || { hadir: 0, izin: 0, sakit: 0, alfa: 0, total: 0 }
  const totalValues = [
    [8, att.hadir ?? 0, 'center', '#,##0'],
    [9, att.izin ?? 0, 'center', '#,##0'],
    [10, att.sakit ?? 0, 'center', '#,##0'],
    [11, att.alfa ?? 0, 'center', '#,##0'],
    [12, att.total ?? 0, 'center', '#,##0'],
    [13, Number(totals.grandTotalSpp) || 0, 'right', '"Rp"#,##0'],
  ]
  for (const [col, val, align, fmt] of totalValues) {
    const c = sheet.getCell(totalRowIdx, col)
    c.value = val
    c.alignment = { vertical: 'middle', horizontal: align }
    c.numFmt = fmt
  }
  for (let col = 1; col <= 13; col += 1) {
    const c = sheet.getCell(totalRowIdx, col)
    c.font = { bold: true, size: 11, color: { argb: COLORS.header } }
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8F5E9' } }
    c.border = totalBorder
  }
  sheet.getRow(totalRowIdx).height = 26

  // Signature block below table (print-ready inside Excel too)
  const sigTop = totalRowIdx + 3
  sheet.mergeCells(sigTop, 2, sigTop, 5)
  sheet.getCell(sigTop, 2).value = 'Mengetahui,'
  sheet.getCell(sigTop, 2).alignment = { horizontal: 'center' }
  sheet.mergeCells(sigTop + 1, 2, sigTop + 1, 5)
  sheet.getCell(sigTop + 1, 2).value = 'Pengurus / Bendahara YPAY Amanah Sejahtera'
  sheet.getCell(sigTop + 1, 2).font = { bold: true }
  sheet.getCell(sigTop + 1, 2).alignment = { horizontal: 'center' }
  sheet.mergeCells(sigTop + 5, 2, sigTop + 5, 5)
  sheet.getCell(sigTop + 5, 2).value = '( .................................................... )'
  sheet.getCell(sigTop + 5, 2).alignment = { horizontal: 'center' }

  const kepalaName = String(report.kepala?.name || '').trim() || 'Ustadz Riski'
  const printDate = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'long' }).format(exportedAt)
  sheet.mergeCells(sigTop, 9, sigTop, 13)
  sheet.getCell(sigTop, 9).value = `Sawotratap, ${printDate}`
  sheet.getCell(sigTop, 9).alignment = { horizontal: 'center' }
  sheet.mergeCells(sigTop + 1, 9, sigTop + 1, 13)
  sheet.getCell(sigTop + 1, 9).value = 'Kepala TPQ Amanah Sawotratap'
  sheet.getCell(sigTop + 1, 9).font = { bold: true }
  sheet.getCell(sigTop + 1, 9).alignment = { horizontal: 'center' }
  sheet.mergeCells(sigTop + 5, 9, sigTop + 5, 13)
  sheet.getCell(sigTop + 5, 9).value = `( ${kepalaName} )`
  sheet.getCell(sigTop + 5, 9).font = { bold: true }
  sheet.getCell(sigTop + 5, 9).alignment = { horizontal: 'center' }

  // Embed Kepala TPQ digital signature PNG when running in browser
  const sigPng = renderSignaturePngBase64(report.kepala?.signature)
  if (sigPng && typeof workbook.addImage === 'function') {
    const imageId = workbook.addImage({ base64: sigPng, extension: 'png' })
    sheet.addImage(imageId, {
      tl: { col: 9.2, row: sigTop + 1.1 },
      ext: { width: 148, height: 64 },
    })
  }

  return workbook
}

function renderSignaturePngBase64(sig) {
  if (!sig?.d || typeof document === 'undefined' || typeof Path2D === 'undefined') return null
  try {
    const w = 360
    const h = 156
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return null

    const srcW = Number(sig.w) || 300
    const srcH = Number(sig.h) || 150
    const pad = 14
    const scale = Math.min((w - pad * 2) / srcW, (h - pad * 2) / srcH)
    const ox = (w - srcW * scale) / 2
    const oy = (h - srcH * scale) / 2

    ctx.save()
    ctx.translate(ox, oy)
    ctx.scale(scale, scale)
    ctx.strokeStyle = '#1f3b8f'
    ctx.lineWidth = Math.max(2.2, 3.2 / scale)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.stroke(new Path2D(sig.d))
    ctx.restore()
    return canvas.toDataURL('image/png')
  } catch {
    return null
  }
}
