const LEVELS = { 1: 'Jilid 1', 2: 'Jilid 2', 3: 'Jilid 3', 4: 'Jilid 4', 5: 'Jilid 5', 6: 'Jilid 6', 7: 'Marhalah' }
const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
const COUNT_CODES = ['H', 'I', 'S', 'A', 'H*']
const DASH = '–'

export function lpjAttendanceDateBounds(batch) {
  const [year, month] = batch.endPeriod.split('-').map(Number)
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return { min: `${batch.startPeriod}-01`, max: `${batch.endPeriod}-${lastDay}` }
}

function groupBy(items, keyOf) {
  const groups = new Map()
  for (const item of items) {
    const key = keyOf(item)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(item)
  }
  return groups
}

const slotKey = (r) => `${r.santriId}|${r.date}|${r.slotId}`
const classOf = (rows = []) => {
  const classes = new Set(rows.map((row) => row.classId))
  return classes.size === 1 ? rows[0].classId : null
}

function classOn(day, records, history, observed, activeClass) {
  const official = history.findLast((entry) => entry.date <= day.date)
  if (official) return official.to
  const nextChange = history[0]
  const before = observed.findLast((entry) => entry.date < day.date)
  const after = observed.find((entry) => entry.date > day.date)
  // Class labels on a KBM outside the child's usual class do not move the child's promotion date.
  if (nextChange?.from && observed.some((entry) => entry.date <= day.date && entry.classId === nextChange.from)) {
    return nextChange.from
  }
  if (records.length) return classOf(records)
  if (day.kind === 'future') return activeClass

  if (!before) return null
  if (after && (!nextChange || after.date < nextChange.date)) return before.classId === after.classId ? before.classId : null
  if (nextChange) return null
  return activeClass === before.classId ? before.classId : null
}

function dailyCode(day, records, kept, active) {
  const statuses = new Set(records.map((record) => record.status))
  if (statuses.has('hadir')) return 'H'
  if (statuses.has('izin') && statuses.has('sakit')) return 'PV'
  if (statuses.has('izin')) return 'I'
  if (statuses.has('sakit')) return 'S'
  if (statuses.has('alfa') || statuses.has('alpa')) return 'A'
  if (day.kind === 'holiday' || day.kind === 'weekend' || kept) return DASH
  if (day.kind === 'future') return active ? 'H*' : DASH
  return 'BC'
}

function isInactiveOn(student, date) {
  if (!student) return false
  if (student.lastDate) return date > student.lastDate
  return Boolean(student.inactiveDate && date >= student.inactiveDate)
}

// One owner per class for the institution export. The person recording a child's attendance
// does not determine where that attendance is printed.
function classOwners(documents, through) {
  const owners = new Map()
  const ordered = [...documents].sort((a, b) => a.guru.name.localeCompare(b.guru.name, 'id') || a.guru.id.localeCompare(b.guru.id))
  for (const { guru, months } of ordered) {
    const assigned = new Set(guru.printClassIds || [])
    const sessions = months.flatMap((month) => month.days.flatMap((day) => day.date <= through ? day.sessions : []))
    const own = groupBy(sessions.filter((session) => !session.substituteFor && LEVELS[session.levelKey]), (s) => s.levelKey)
    const classes = guru.printClassSource === 'admin' ? assigned : new Set([...assigned, ...own.keys()])
    for (const classId of classes) {
      const score = (assigned.has(classId) ? 1 : 0) + 2 * (own.get(classId)?.length || 0)
      if (!owners.has(classId) || owners.get(classId).score < score) owners.set(classId, { guruId: guru.id, score })
    }
  }
  return owners
}

// Builds printable rows only. The source documents keep the original attendance, KBM and journal.
export function buildStudentPrintTables(documents, through, { roster, presence, kbm = [], history = [], kept = [], inactiveStudents = [] }) {
  const owners = classOwners(documents, through)
  const months = documents[0].months
    .map((month) => ({ ...month, days: month.days.filter((day) => day.date <= through) }))
    .filter((month) => month.days.length)
  const days = months.flatMap((month) => month.days)
  const actualSlots = new Set(presence.map(slotKey))
  const keptSlots = new Set(kept.map(slotKey))
  const recordsByChild = groupBy([...presence, ...kbm.filter((row) => !actualSlots.has(slotKey(row)) && !keptSlots.has(slotKey(row)))], (row) => row.santriId)
  const historyByChild = groupBy(history, (row) => row.santriId)
  const keptByChild = groupBy(kept, (row) => row.santriId)
  const current = new Map(roster.map((student) => [student.santriId, student]))
  const inactiveById = new Map(inactiveStudents.map((student) => [student.santriId, student]))
  const tables = new Map()

  function put({ student, guruId, classId, date, code, continuation = false }) {
    const period = date.slice(0, 7)
    const key = `${guruId}|${period}|${classId}|${continuation}`
    if (!tables.has(key)) tables.set(key, { guruId, period, classId, continuation, rows: new Map() })
    const rows = tables.get(key).rows
    if (!rows.has(student.santriId)) rows.set(student.santriId, { ...student, codes: new Map() })
    rows.get(student.santriId).codes.set(date, code)
  }

  for (const santriId of new Set([...recordsByChild.keys(), ...current.keys(), ...historyByChild.keys()])) {
    const records = recordsByChild.get(santriId) || []
    const active = current.get(santriId)
    if (!active && !records.length) continue
    const inactive = inactiveById.get(santriId)
    const student = { santriId, name: active?.name || records[0].name, inactive }
    const byDate = groupBy(records, (record) => record.date)
    const observed = [...byDate].map(([date, rows]) => ({ date, classId: classOf(rows) })).sort((a, b) => a.date.localeCompare(b.date))
    const changes = (historyByChild.get(santriId) || []).sort((a, b) => a.date.localeCompare(b.date) || a.at - b.at)
    const keptDates = new Set((keptByChild.get(santriId) || []).map((r) => r.date))
    const movedThisMonth = new Set()
    let previousClass = null
    let origin = null
    let period = ''

    for (const day of days) {
      const date = day.date
      if (date.slice(0, 7) !== period) {
        period = date.slice(0, 7)
        movedThisMonth.clear()
      }
      const dayRecords = byDate.get(date) || []
      // Old nonactive entries can lack a date. Preserve historical marks and leave the tail
      // as dashes instead of using the date of the last record as a withdrawal date.
      if (!dayRecords.length && inactive && (isInactiveOn(inactive, date) ||
        (!inactive.lastDate && !inactive.inactiveDate && date > observed.at(-1)?.date))) continue
      const classId = classOn(day, dayRecords, changes, observed, active?.classId || inactive?.classId)
      if (!classId) {
        if (origin && day.kind === 'active') put({ student, ...origin, date, code: 'PV' })
        continue
      }
      const change = changes.findLast((entry) => entry.date === date)
      const oldClass = change?.from || previousClass
      if (Number(classId) > Number(oldClass) && owners.has(oldClass)) {
        movedThisMonth.add(oldClass)
        origin = { classId: oldClass, guruId: owners.get(oldClass).guruId }
      }
      movedThisMonth.delete(classId)
      for (const old of movedThisMonth) {
        put({ student, guruId: owners.get(old).guruId, classId: old, date, code: 'NJ' })
      }
      previousClass = classId
      const code = dailyCode(day, dayRecords, keptDates.has(date), active?.classId === classId)
      const owner = owners.get(classId)
      if (owner) {
        origin = { guruId: owner.guruId, classId }
        if (code !== DASH) put({ student, ...origin, date, code })
      } else if (origin && code !== DASH) {
        put({ student, guruId: origin.guruId, classId, date, code, continuation: true })
      }
    }
  }

  const monthByPeriod = new Map(months.map((month) => [month.period, month]))
  const sorted = [...tables.values()].sort((a, b) =>
    Number(a.continuation) - Number(b.continuation) || a.period.localeCompare(b.period) || Number(a.classId) - Number(b.classId))
  return groupBy(sorted.map((table) => {
    const month = monthByPeriod.get(table.period)
    const days = month.days.filter((day) => day.kind === 'active' || day.kind === 'future' ||
      [...table.rows.values()].some((row) => COUNT_CODES.includes(row.codes.get(day.date))))
    const columns = days.map((day) => `${DAYS[day.weekday]}\n${Number(day.date.slice(-2))}`)
    const rows = [...table.rows.values()].sort((a, b) => a.name.localeCompare(b.name, 'id')).map((row) => {
      const codes = days.map((day) => row.codes.get(day.date) || (isInactiveOn(row.inactive, day.date) ? 'NA' : DASH))
      const name = row.inactive && (!row.inactive.lastDate && !row.inactive.inactiveDate || days.some((day) => isInactiveOn(row.inactive, day.date)))
        ? `${row.name} (Nonaktif)`
        : row.name
      return { name, codes, totals: COUNT_CODES.map((code) => codes.filter((value) => value === code).length) }
    })
    return { ...table, level: LEVELS[table.classId], label: month.label, columns, rows }
  }).filter((table) => table.columns.length), (table) => table.guruId)
}
