// Shared pure helpers for Kalender TPQ (Kalender Pendidikan & Agenda TPQ Amanah).

export const KALENDER_LEGEND =
  "Pekan ujian serentak adalah evaluasi berkala; kenaikan jilid individu tetap fleksibel menyesuaikan kesiapan bacaan ananda.";

export const KALENDER_YEARS = [2026, 2027, 2028];

export const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export const SHORT_MONTHS_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export const WEEKDAY_LABELS_ID = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

export const CATEGORY_META = {
  kbm: {
    label: "Mengaji & Masuk Aktif (KBM)",
    short: "Mengaji (KBM)",
    desc: "Jadwal masuk aktif & kegiatan belajar mengaji",
    tone: "emerald",
  },
  ujian: {
    label: "Ujian & Kenaikan Jilid",
    short: "Ujian Jilid",
    desc: "Ujian kenaikan jilid serentak & munaqosyah",
    tone: "amber",
  },
  rapor: {
    label: "Rapor & Evaluasi",
    short: "Rapor",
    desc: "Pembagian Laporan Perkembangan Santri (Rapor)",
    tone: "indigo",
  },
  phbi: {
    label: "Hari Besar Islam (PHBI)",
    short: "Hari Besar (PHBI)",
    desc: "Peringatan Hari Besar Islam (Isra' Mi'raj, Ramadan, Maulid, dll)",
    tone: "teal",
  },
  libur: {
    label: "Hari Libur TPQ",
    short: "Libur",
    desc: "Libur nasional, cuti bersama, & libur khusus TPQ",
    tone: "rose",
  },
  psb: {
    label: "Pendaftaran Santri Baru (PSB)",
    short: "Pendaftaran (PSB)",
    desc: "Penerimaan Santri Baru TPQ Amanah",
    tone: "sky",
  },
  internal: {
    label: "Internal Asatidz",
    short: "Internal Guru",
    desc: "Rapat & koordinasi internal dewan asatidz",
    tone: "slate",
  },
};

export const STATUS_META = {
  proposed: { label: "Usulan Guru", tone: "amber" },
  tentative: { label: "Tentatif", tone: "slate" },
  confirmed: { label: "Resmi", tone: "emerald" },
  postponed: { label: "Ditunda", tone: "orange" },
  cancelled: { label: "Dibatalkan", tone: "rose" },
};

export const VISIBILITY_META = {
  public: { label: "Publik", desc: "Tampil di Website, Portal Wali, & Dashboard" },
  wali: { label: "Wali Santri", desc: "Tampil di Portal Wali & Dashboard (tidak publik)" },
  internal: { label: "Internal Asatidz", desc: "Hanya tampil di Dashboard Admin & Guru" },
};

export const KBM_IMPACT_META = {
  normal: { label: "KBM Normal", tone: "emerald" },
  libur: { label: "KBM Libur", tone: "rose" },
  pengganti: { label: "Penyesuaian KBM", tone: "amber" },
};

export function defaultKalenderYear(now = new Date()) {
  const y = now.getFullYear();
  if (y <= 2027) return 2027;
  if (y >= 2028) return 2028;
  return y;
}

export function formatMonthHeading(yyyyMm) {
  if (!/^\d{4}-\d{2}$/.test(String(yyyyMm || ""))) return "Agenda Lainnya";
  const year = Number(yyyyMm.slice(0, 4));
  const monthIdx = Number(yyyyMm.slice(5, 7)) - 1;
  return `${MONTH_NAMES_ID[monthIdx] || ""} ${year}`.trim();
}

export function formatBadgeDate(ev) {
  if (ev?.startDate && /^\d{4}-\d{2}-\d{2}$/.test(ev.startDate)) {
    const sd = Number(ev.startDate.slice(8, 10));
    const sm = SHORT_MONTHS_ID[Number(ev.startDate.slice(5, 7)) - 1] || "";
    if (ev.endDate && /^\d{4}-\d{2}-\d{2}$/.test(ev.endDate) && ev.endDate > ev.startDate) {
      const ed = Number(ev.endDate.slice(8, 10));
      const em = SHORT_MONTHS_ID[Number(ev.endDate.slice(5, 7)) - 1] || "";
      if (sm === em) return { main: `${sd}–${ed}`, sub: sm };
      return { main: `${sd} ${sm}`, sub: `s/d ${ed} ${em}` };
    }
    return { main: String(sd).padStart(2, "0"), sub: sm };
  }
  const mIdx = ev?.targetMonth ? Number(ev.targetMonth.slice(5, 7)) - 1 : -1;
  return { main: "—", sub: SHORT_MONTHS_ID[mIdx] || "Menyusul" };
}

export function filterKalenderEvents(
  events = [],
  { semester = "all", category = "all", statusFilter = "all", showNationalHolidays = true, query = "" } = {},
) {
  const q = String(query || "").trim().toLowerCase();
  return events.filter((ev) => {
    if (!showNationalHolidays && ev.source === "holiday_national") return false;
    if (semester === "1" && ev.semester !== 1) return false;
    if (semester === "2" && ev.semester !== 2) return false;
    if (category !== "all" && ev.category !== category) return false;
    if (statusFilter === "proposed" && ev.status !== "proposed") return false;
    if (q) {
      const hay = `${ev.title || ""} ${ev.description || ""} ${ev.categoryLabel || ""} ${ev.whenLabel || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function groupEventsByMonth(events = []) {
  const map = new Map();
  for (const ev of events) {
    const key = ev.targetMonth || (ev.startDate ? ev.startDate.slice(0, 7) : `${ev.year || 2027}-01`);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(ev);
  }
  return [...map.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([monthKey, items]) => ({
      monthKey,
      label: formatMonthHeading(monthKey),
      items,
    }));
}

export function buildMonthGrid(year, monthIndex0) {
  const first = new Date(Date.UTC(year, monthIndex0, 1));
  const daysInMonth = new Date(Date.UTC(year, monthIndex0 + 1, 0)).getUTCDate();
  // Sunday = 0 ... Saturday = 6 (Minggu, Senin, Selasa, Rabu, Kamis, Jumat, Sabtu)
  const startOffset = first.getUTCDay();
  const cells = [];
  for (let i = 0; i < startOffset; i++) {
    cells.push({ empty: true, key: `pad-start-${i}` });
  }
  const mm = String(monthIndex0 + 1).padStart(2, "0");
  for (let day = 1; day <= daysInMonth; day++) {
    const dd = String(day).padStart(2, "0");
    const dateStr = `${year}-${mm}-${dd}`;
    const dow = new Date(Date.UTC(year, monthIndex0, day)).getUTCDay();
    cells.push({
      empty: false,
      key: dateStr,
      day,
      dateStr,
      isSunday: dow === 0,
      isWeekend: dow === 0 || dow === 6,
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ empty: true, key: `pad-end-${cells.length}` });
  }
  return cells;
}

export function eventsOnDate(events = [], dateStr) {
  return events.filter((ev) => {
    if (!ev.startDate) return false;
    const end = ev.endDate || ev.startDate;
    return dateStr >= ev.startDate && dateStr <= end;
  });
}

export function pickUpcomingPublicEvents(events = [], todayIso, limit = 4) {
  const today = String(todayIso || wibTodayIso());
  const todayMonth = today.slice(0, 7);
  return events
    .filter((ev) => {
      if (ev.source === "holiday_national") return false;
      if (ev.startDate) return (ev.endDate || ev.startDate) >= today;
      return (ev.targetMonth || "") >= todayMonth;
    })
    .slice(0, limit);
}

export function wibTodayIso(now = new Date()) {
  const wib = new Date(now.getTime() + 7 * 3600 * 1000);
  return wib.toISOString().slice(0, 10);
}

export function buildCurrentWeekDays(todayIso = wibTodayIso()) {
  const clean = /^\d{4}-\d{2}-\d{2}$/.test(String(todayIso || "")) ? todayIso : wibTodayIso();
  const [y, m, d] = clean.split("-").map(Number);
  const base = new Date(Date.UTC(y, m - 1, d));
  const dow = base.getUTCDay(); // 0 = Sunday
  const sundayMs = base.getTime() - dow * 86_400_000;
  const days = [];
  for (let i = 0; i < 7; i++) {
    const dt = new Date(sundayMs + i * 86_400_000);
    const dateStr = dt.toISOString().slice(0, 10);
    days.push({
      dateStr,
      dayNum: dt.getUTCDate(),
      dayShort: WEEKDAY_LABELS_ID[i],
      monthShort: SHORT_MONTHS_ID[dt.getUTCMonth()],
      isToday: dateStr === clean,
      isSunday: i === 0,
      isWeekend: i === 0 || i === 6,
    });
  }
  return days;
}

function nextIsoDay(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ""))) return "";
  const ms = Date.parse(`${iso}T00:00:00Z`) + 86_400_000;
  return new Date(ms).toISOString().slice(0, 10);
}

// Stitches identical multi-day events that were split across a year boundary (e.g., Dec 21–31 + Jan 1–5)
// when rolling widgets combine consecutive years.
export function mergeContiguousEvents(events = []) {
  const seenIds = new Set();
  const dated = [];
  const undated = [];

  for (const ev of events || []) {
    if (!ev) continue;
    if (ev.id && seenIds.has(ev.id)) continue;
    if (ev.id) seenIds.add(ev.id);
    if (ev.startDate && /^\d{4}-\d{2}-\d{2}$/.test(ev.startDate)) {
      dated.push({ ...ev });
    } else {
      undated.push(ev);
    }
  }

  dated.sort((a, b) => a.startDate.localeCompare(b.startDate));

  const merged = [];
  for (const ev of dated) {
    const normTitle = String(ev.title || "").trim().toLowerCase();
    const evEnd = ev.endDate && ev.endDate >= ev.startDate ? ev.endDate : ev.startDate;

    const prev = merged.find((m) => {
      if (String(m.title || "").trim().toLowerCase() !== normTitle) return false;
      if (m.category !== ev.category) return false;
      const sameOrigin =
        m.source === ev.source ||
        (m.category === "libur" && ev.category === "libur");
      if (!sameOrigin) return false;
      const mEnd = m.endDate && m.endDate >= m.startDate ? m.endDate : m.startDate;
      return ev.startDate <= nextIsoDay(mEnd);
    });

    if (prev) {
      const prevEnd = prev.endDate && prev.endDate >= prev.startDate ? prev.endDate : prev.startDate;
      if (evEnd > prevEnd) {
        prev.endDate = evEnd;
      }
      continue;
    }

    merged.push(ev);
  }

  return [...merged, ...undated];
}

export function formatCompactDateRange(ev) {
  if (ev?.startDate && /^\d{4}-\d{2}-\d{2}$/.test(ev.startDate)) {
    const sd = Number(ev.startDate.slice(8, 10));
    const sm = SHORT_MONTHS_ID[Number(ev.startDate.slice(5, 7)) - 1] || "";
    if (ev.endDate && /^\d{4}-\d{2}-\d{2}$/.test(ev.endDate) && ev.endDate > ev.startDate) {
      const ed = Number(ev.endDate.slice(8, 10));
      const em = SHORT_MONTHS_ID[Number(ev.endDate.slice(5, 7)) - 1] || "";
      if (sm === em) return `${sd}–${ed} ${sm}`;
      return `${sd} ${sm} – ${ed} ${em}`;
    }
    return `${sd} ${sm}`;
  }
  if (ev?.targetMonth && /^\d{4}-\d{2}$/.test(ev.targetMonth)) {
    const mIdx = Number(ev.targetMonth.slice(5, 7)) - 1;
    const yr = ev.targetMonth.slice(0, 4);
    return `${SHORT_MONTHS_ID[mIdx] || ""} ${yr}`.trim();
  }
  return "";
}

export function countdownLabel(ev, todayIso = wibTodayIso()) {
  const today = String(todayIso || wibTodayIso());
  if (ev?.startDate && /^\d{4}-\d{2}-\d{2}$/.test(ev.startDate)) {
    const end = ev.endDate && ev.endDate >= ev.startDate ? ev.endDate : ev.startDate;
    if (today >= ev.startDate && today <= end) {
      // Single-day event or day 1 of a multi-day event -> "Hari ini";
      // Day 2..N of an ongoing multi-day event -> "Berlangsung" (avoids ambiguous H+/H-).
      return today > ev.startDate && end > ev.startDate ? "Berlangsung" : "Hari ini";
    }
    const diff = Math.round(
      (Date.parse(`${ev.startDate}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000,
    );
    if (diff === 1) return "Besok";
    if (diff > 1 && diff <= 14) return `H-${diff}`;
    const dd = Number(ev.startDate.slice(8, 10));
    const mm = SHORT_MONTHS_ID[Number(ev.startDate.slice(5, 7)) - 1] || "";
    return `${dd} ${mm}`;
  }
  if (ev?.targetMonth && /^\d{4}-\d{2}$/.test(ev.targetMonth)) {
    const mm = SHORT_MONTHS_ID[Number(ev.targetMonth.slice(5, 7)) - 1] || "";
    return `${mm} · Tentatif`;
  }
  return "Menyusul";
}

export function pickRollingAgendaItems(events = [], todayIso = wibTodayIso(), { limit = 4, includeNational = true } = {}) {
  const today = String(todayIso || wibTodayIso());
  const todayMonth = today.slice(0, 7);
  const unified = mergeContiguousEvents(events);
  const candidates = [];

  for (const ev of unified) {
    if (!ev) continue;
    if (ev.status === "cancelled") continue;
    if (!includeNational && ev.source === "holiday_national") continue;
    const isFutureOrActive = ev.startDate
      ? (ev.endDate || ev.startDate) >= today
      : (ev.targetMonth || "") >= todayMonth;
    if (!isFutureOrActive) continue;
    candidates.push(ev);
  }

  candidates.sort((a, b) => {
    const ka = a.startDate ? `${a.startDate}__0` : `${a.targetMonth || "9999-99"}-99__1`;
    const kb = b.startDate ? `${b.startDate}__0` : `${b.targetMonth || "9999-99"}-99__1`;
    return ka.localeCompare(kb);
  });

  return candidates.slice(0, limit);
}

export function attendanceTone(status) {
  return (
    {
      hadir: "emerald",
      izin: "sky",
      sakit: "amber",
      alfa: "rose",
    }[String(status || "").toLowerCase()] || "slate"
  );
}

export function toAttendanceCalendarEvent(att) {
  const tone = attendanceTone(att?.status);
  const sourceLabel =
    att?.source === "wali"
      ? "Diajukan dari Portal Wali"
      : att?.source === "kbm"
        ? "Dicatat saat KBM"
        : "Dicatat di Absen Santri";
  const dd = Number(String(att?.date || "").slice(8, 10));
  const mm = SHORT_MONTHS_ID[Number(String(att?.date || "").slice(5, 7)) - 1] || "";
  const yyyy = String(att?.date || "").slice(0, 4);
  return {
    id: att.id,
    title: `${att.santriName} · ${att.statusLabel}`,
    description: att.reason
      ? `Alasan: "${att.reason}" (${att.sesiLabel} · ${sourceLabel})`
      : `${att.sesiLabel} · ${sourceLabel}`,
    category: "kehadiran",
    categoryLabel: `Absen: ${att.statusLabel}`,
    categoryTone: tone,
    status: "confirmed",
    statusLabel: att.statusLabel,
    visibility: "wali",
    startDate: att.date,
    endDate: null,
    targetMonth: att.targetMonth || String(att.date || "").slice(0, 7),
    year: Number(yyyy) || defaultKalenderYear(),
    semester: att.semester || (Number(String(att.date || "").slice(5, 7)) <= 6 ? 1 : 2),
    kbmImpact: "normal",
    markAsHoliday: false,
    whenLabel: dd && mm ? `${dd} ${mm} ${yyyy} · ${att.sesiLabel}` : att.date,
    source: "child_attendance",
    isSystemLayer: true,
    isAttendanceLayer: true,
    readOnly: true,
    attendanceMeta: {
      santriId: att.santriId,
      santriName: att.santriName,
      classLabel: att.classLabel || "",
      status: att.status,
      statusLabel: att.statusLabel,
      sesiLabel: att.sesiLabel,
      source: att.source,
      sourceLabel,
      reason: att.reason || "",
    },
  };
}

// Builds a compact 12-month × 31-day annual matrix + effective-day counts (5-day KBM: Mon–Fri)
// for the single-page A4 Landscape print layout.
export function buildAnnualPrintMatrix(year, events = []) {
  const y = Number(year) || defaultKalenderYear();
  const activeEvents = (events || []).filter((e) => e && e.status !== "cancelled");

  // Index dated TPQ/holiday events by YYYY-MM-DD (exclude child personal attendance from HE calculation)
  const dayEventsMap = new Map();
  const tentativeByMonth = new Map();

  for (const ev of activeEvents) {
    if (ev.isAttendanceLayer) continue;
    if (ev.startDate && /^\d{4}-\d{2}-\d{2}$/.test(ev.startDate)) {
      const startMs = Date.parse(`${ev.startDate}T00:00:00Z`);
      const endStr = ev.endDate && ev.endDate >= ev.startDate ? ev.endDate : ev.startDate;
      const endMs = Date.parse(`${endStr}T00:00:00Z`);
      const span = Math.min(62, Math.floor((endMs - startMs) / 86_400_000) + 1);
      for (let i = 0; i < span; i++) {
        const iso = new Date(startMs + i * 86_400_000).toISOString().slice(0, 10);
        if (!iso.startsWith(`${y}-`)) continue;
        if (!dayEventsMap.has(iso)) dayEventsMap.set(iso, []);
        dayEventsMap.get(iso).push(ev);
      }
    } else if (ev.targetMonth && ev.targetMonth.startsWith(`${y}-`)) {
      if (!tentativeByMonth.has(ev.targetMonth)) tentativeByMonth.set(ev.targetMonth, []);
      tentativeByMonth.get(ev.targetMonth).push(ev);
    }
  }

  const PRIORITY = [
    { match: (e) => e.category === "libur" || e.kbmImpact === "libur", code: "L", tone: "rose" },
    { match: (e) => e.category === "ujian", code: "U", tone: "amber" },
    { match: (e) => e.category === "phbi", code: "P", tone: "teal" },
    { match: (e) => e.category === "rapor", code: "R", tone: "indigo" },
    { match: (e) => e.category === "psb", code: "B", tone: "sky" },
    { match: (e) => e.category === "kbm", code: "M", tone: "emerald" },
    { match: (e) => e.category === "internal", code: "I", tone: "slate" },
  ];

  const months = [];
  let heSemester1 = 0;
  let heSemester2 = 0;

  for (let mIdx = 0; mIdx < 12; mIdx++) {
    const mm = String(mIdx + 1).padStart(2, "0");
    const monthKey = `${y}-${mm}`;
    const daysInMonth = new Date(Date.UTC(y, mIdx + 1, 0)).getUTCDate();
    const cells = [];
    let effectiveDays = 0;

    for (let day = 1; day <= 31; day++) {
      if (day > daysInMonth) {
        cells.push({ day, valid: false, code: "", tone: "invalid", isWeekend: false, isSunday: false, isEffective: false });
        continue;
      }
      const dd = String(day).padStart(2, "0");
      const iso = `${monthKey}-${dd}`;
      const dow = new Date(Date.UTC(y, mIdx, day)).getUTCDay();
      const isSunday = dow === 0;
      const isWeekend = dow === 0 || dow === 6;
      const list = dayEventsMap.get(iso) || [];

      const isHoliday = list.some((e) => e.category === "libur" || e.kbmImpact === "libur");
      const isEffective = !isWeekend && !isHoliday;
      if (isEffective) effectiveDays += 1;

      let code = "";
      let tone = isSunday ? "sunday" : isWeekend ? "weekend" : "effective";

      if (list.length) {
        for (const rule of PRIORITY) {
          if (list.some(rule.match)) {
            code = rule.code;
            tone = rule.tone;
            break;
          }
        }
      }

      cells.push({
        day,
        iso,
        valid: true,
        code,
        tone,
        isWeekend,
        isSunday,
        isEffective,
      });
    }

    if (mIdx < 6) heSemester1 += effectiveDays;
    else heSemester2 += effectiveDays;

    months.push({
      index: mIdx,
      monthKey,
      name: MONTH_NAMES_ID[mIdx],
      shortName: SHORT_MONTHS_ID[mIdx],
      semester: mIdx < 6 ? 1 : 2,
      effectiveDays,
      hasTentative: (tentativeByMonth.get(monthKey) || []).length > 0,
      cells,
    });
  }

  const tpqAgendas = activeEvents.filter(
    (e) => !e.isAttendanceLayer && e.source !== "holiday_national" && e.source !== "holiday_custom",
  );
  const holidays = activeEvents.filter(
    (e) => !e.isAttendanceLayer && (e.source === "holiday_national" || e.source === "holiday_custom"),
  );
  const attendanceNotes = activeEvents.filter((e) => e.isAttendanceLayer && e.attendanceMeta?.status !== "hadir");

  return {
    year: y,
    months,
    heSemester1,
    heSemester2,
    heTotal: heSemester1 + heSemester2,
    tpqAgendas,
    holidays,
    attendanceNotes,
  };
}

const DEFAULT_PUBLIC_SITE = "https://www.tpqamanahsawotratap.com";

// Formats a clean WhatsApp-ready summary (strictly excludes internal/proposed/cancelled/attendance items
// so staff never accidentally paste private internal notes or personal student data to parent groups).
export function buildKalenderWaSummary({
  year,
  monthKey = "",
  events = [],
  siteUrl = DEFAULT_PUBLIC_SITE,
} = {}) {
  const cleanSite = String(siteUrl || DEFAULT_PUBLIC_SITE).replace(/\/$/, "");
  const safeEvents = (events || []).filter(
    (ev) =>
      ev &&
      !ev.isAttendanceLayer &&
      ev.visibility !== "internal" &&
      ev.category !== "internal" &&
      ev.status !== "proposed" &&
      ev.status !== "cancelled" &&
      (!monthKey || ev.targetMonth === monthKey),
  );

  const scopeTitle = monthKey
    ? formatMonthHeading(monthKey)
    : `Tahun ${year || defaultKalenderYear()}`;

  const lines = [
    "Assalamu'alaikum warahmatullahi wabarakatuh.",
    "",
    `📅 *Info Kalender TPQ Amanah — ${scopeTitle}*`,
  ];

  if (!safeEvents.length) {
    lines.push("• Belum ada agenda khusus pada periode ini (KBM berjalan rutin Senin–Jumat).");
  } else {
    for (const ev of safeEvents.slice(0, 16)) {
      const tent = ev.status === "tentative" ? " _(Tentatif)_" : "";
      const impact = ev.kbmImpact === "libur" && ev.category !== "libur" ? " [KBM Libur]" : "";
      lines.push(`• *${ev.whenLabel}*: ${ev.title}${tent}${impact}`);
    }
    if (safeEvents.length > 16) {
      lines.push(`• ...dan ${safeEvents.length - 16} agenda lainnya`);
    }
  }

  lines.push(
    "",
    "⏰ Sesi Sore: 15:30–17:00 WIB | Sesi Malam: 18:00–19:30 WIB (Kamis Malam: Yasin & Tahlil)",
    `🔗 Lihat kalender lengkap: ${cleanSite}/kalender`,
    "",
    "_TPQ Amanah Sawotratap_",
  );

  return lines.join("\n");
}

export function buildSingleEventWaText(ev, siteUrl = DEFAULT_PUBLIC_SITE) {
  const cleanSite = String(siteUrl || DEFAULT_PUBLIC_SITE).replace(/\/$/, "");
  const lines = [
    `📅 *${ev?.title || "Agenda TPQ Amanah"}*`,
    `• Waktu: ${ev?.whenLabel || "Tanggal menyusul"}`,
    ...(ev?.categoryLabel ? [`• Kategori: ${ev.categoryLabel}`] : []),
    ...(ev?.kbmImpact === "libur" ? ["• Status KBM: Libur mengaji"] : []),
    ...(ev?.kbmImpact === "pengganti" ? ["• Status KBM: Penyesuaian jadwal"] : []),
    ...(ev?.description ? ["", ev.description] : []),
    "",
    `Kalender lengkap: ${cleanSite}/kalender`,
  ];
  return lines.join("\n");
}

function escapeIcsText(value) {
  return String(value || "")
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function addOneDayCompact(iso) {
  const ms = Date.parse(`${iso}T00:00:00Z`) + 86_400_000;
  return new Date(ms).toISOString().slice(0, 10).replace(/-/g, "");
}

// RFC 5545 all-day .ics file for Google Calendar / Apple Calendar / HP Calendar
export function buildEventIcs(ev, { siteUrl = DEFAULT_PUBLIC_SITE, now = new Date() } = {}) {
  if (!ev?.startDate || !/^\d{4}-\d{2}-\d{2}$/.test(ev.startDate)) return "";
  const dtStart = ev.startDate.replace(/-/g, "");
  const endSource = ev.endDate && /^\d{4}-\d{2}-\d{2}$/.test(ev.endDate) && ev.endDate >= ev.startDate
    ? ev.endDate
    : ev.startDate;
  const dtEnd = addOneDayCompact(endSource);
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const uid = `${String(ev.id || dtStart).replace(/[^a-zA-Z0-9_-]/g, "")}@tpqamanahsawotratap.com`;
  const cleanSite = String(siteUrl || DEFAULT_PUBLIC_SITE).replace(/\/$/, "");
  const desc = [
    ev.description || "",
    ev.categoryLabel ? `Kategori: ${ev.categoryLabel}` : "",
    `Info lengkap: ${cleanSite}/kalender`,
  ]
    .filter(Boolean)
    .join("\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//TPQ Amanah Sawotratap//Kalender TPQ//ID",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `DTEND;VALUE=DATE:${dtEnd}`,
    `SUMMARY:${escapeIcsText(ev.title || "Agenda TPQ Amanah")}`,
    `DESCRIPTION:${escapeIcsText(desc)}`,
    "LOCATION:TPQ Amanah Sawotratap\\, Jl. Kertanegara No. 20\\, Gedangan\\, Sidoarjo",
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:Pengingat besok: ${escapeIcsText(ev.title || "Agenda TPQ Amanah")}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
