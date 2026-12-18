const DAY_MS = 86_400_000

export function customHolidayDates(start, end = start) {
  const from = Date.parse(`${start}T00:00:00Z`)
  const to = Date.parse(`${end}T00:00:00Z`)
  const count = (to - from) / DAY_MS + 1
  if (!Number.isInteger(count) || count < 1 || count > 366) return []
  return Array.from({ length: count }, (_, i) => new Date(from + i * DAY_MS).toISOString().slice(0, 10))
}

const dateFormat = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
})

export function formatCustomHolidayRange(start, end) {
  const first = dateFormat.format(new Date(start))
  return start === end ? first : `${first} s/d ${dateFormat.format(new Date(end))}`
}

export function customHolidayPeriodsForMonth(holidays, month) {
  const groups = []
  const latestByName = new Map()
  for (const { date, name } of [...holidays].sort((a, b) => a.date.localeCompare(b.date))) {
    const latest = latestByName.get(name)
    if (latest?.dates.at(-1) === date) continue
    if (latest && Date.parse(date) - Date.parse(latest.dates.at(-1)) === DAY_MS) {
      latest.dates.push(date)
    } else {
      const group = { name, dates: [date] }
      latestByName.set(name, group)
      groups.push(group)
    }
  }

  return groups.flatMap(({ name, dates }) => {
    const monthDates = dates.filter((date) => date.startsWith(`${month}-`))
    if (!monthDates.length) return []
    return [{
      name,
      monthRange: formatCustomHolidayRange(monthDates[0], monthDates.at(-1)),
      monthDays: monthDates.length,
      fullRange: formatCustomHolidayRange(dates[0], dates.at(-1)),
      fullDays: dates.length,
    }]
  })
}
