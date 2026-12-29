import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  CATEGORY_META,
  KALENDER_LEGEND,
  WEEKDAY_LABELS_ID,
  buildAnnualPrintMatrix,
  buildCurrentWeekDays,
  buildEventIcs,
  buildKalenderWaSummary,
  buildMonthGrid,
  buildSingleEventWaText,
  countdownLabel,
  defaultKalenderYear,
  eventsOnDate,
  filterKalenderEvents,
  formatBadgeDate,
  formatCompactDateRange,
  groupEventsByMonth,
  mergeContiguousEvents,
  pickRollingAgendaItems,
  pickUpcomingPublicEvents,
  toAttendanceCalendarEvent,
} from "../src/utils/kalenderHelpers.js";
import {
  OPERATOR_YPAY_MENU_GROUPS,
  YPAY_DASHBOARD_PATH,
  evaluateDashboardAccess,
} from "../src/utils/ypayAccess.js";
import { GUIDES, newsFor, topicLink } from "../src/content/panduan.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const readSrc = (rel) => fs.readFileSync(path.join(here, "../src", rel), "utf8");

test("kalenderHelpers: default year, date badge, month grid, filtering, and upcoming picker", () => {
  assert.equal(defaultKalenderYear(new Date("2026-12-28T00:00:00Z")), 2027);
  assert.equal(defaultKalenderYear(new Date("2027-06-01T00:00:00Z")), 2027);
  assert.equal(defaultKalenderYear(new Date("2028-02-01T00:00:00Z")), 2028);

  assert.deepEqual(formatBadgeDate({ startDate: "2027-01-06" }), { main: "06", sub: "Jan" });
  assert.deepEqual(formatBadgeDate({ startDate: "2027-01-11", endDate: "2027-01-15" }), {
    main: "11–15",
    sub: "Jan",
  });
  assert.deepEqual(formatBadgeDate({ startDate: null, targetMonth: "2027-06" }), {
    main: "—",
    sub: "Jun",
  });

  // Week starts on Sunday (Minggu, Senin, Selasa, ...)
  assert.deepEqual(WEEKDAY_LABELS_ID, ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"]);

  // January 2027 starts on Friday (dow=5) -> 5 leading empty cells (Sun-Thu), 31 days -> 42 cells total
  const jan2027 = buildMonthGrid(2027, 0);
  assert.equal(jan2027.length % 7, 0);
  assert.equal(jan2027.filter((c) => !c.empty).length, 31);
  assert.equal(jan2027.slice(0, 5).every((c) => c.empty), true);
  assert.equal(jan2027[5].dateStr, "2027-01-01");
  assert.equal(jan2027[7].isSunday, true, "2027-01-03 is Sunday");

  const sample = [
    {
      id: "1",
      title: "Masuk Aktif",
      category: "kbm",
      categoryLabel: "KBM",
      status: "confirmed",
      startDate: "2027-01-06",
      endDate: null,
      targetMonth: "2027-01",
      semester: 1,
      source: "calendar",
    },
    {
      id: "2",
      title: "Pekan Ujian",
      category: "ujian",
      categoryLabel: "Ujian",
      status: "confirmed",
      startDate: "2027-01-11",
      endDate: "2027-01-15",
      targetMonth: "2027-01",
      semester: 1,
      source: "calendar",
    },
    {
      id: "3",
      title: "Libur Nasional",
      category: "libur",
      categoryLabel: "Libur",
      status: "confirmed",
      startDate: "2027-08-17",
      endDate: null,
      targetMonth: "2027-08",
      semester: 2,
      source: "holiday_national",
    },
    {
      id: "4",
      title: "Usulan Lomba",
      category: "phbi",
      categoryLabel: "PHBI",
      status: "proposed",
      startDate: null,
      endDate: null,
      targetMonth: "2027-08",
      semester: 2,
      source: "calendar",
    },
  ];

  assert.equal(eventsOnDate(sample, "2027-01-13").length, 1);
  assert.equal(filterKalenderEvents(sample, { showNationalHolidays: false }).length, 3);
  assert.equal(filterKalenderEvents(sample, { semester: "2" }).length, 2);
  assert.equal(filterKalenderEvents(sample, { statusFilter: "proposed" }).length, 1);
  assert.equal(groupEventsByMonth(sample).length, 2);

  const upcoming = pickUpcomingPublicEvents(sample, "2027-01-12", 2);
  assert.deepEqual(
    upcoming.map((e) => e.id),
    ["2", "4"],
    "skips past events and national holidays in compact preview",
  );
});

test("Router & RBAC: /kalender, /dashboard/kalender, /wali/kalender exist and operator_ypay stays isolated", () => {
  const routerSrc = readSrc("router/index.js");
  assert.ok(routerSrc.includes('path: "/kalender"'), "public /kalender route registered");
  assert.ok(routerSrc.includes('path: "kalender"') && routerSrc.includes("KalenderDashboardView.vue"));
  assert.ok(routerSrc.includes("WaliKalenderView.vue"));

  // operator_ypay MUST be denied /dashboard/kalender
  const opDecision = evaluateDashboardAccess(
    { role: "operator_ypay" },
    { path: "/dashboard/kalender", meta: { role: ["admin", "guru"] } },
  );
  assert.equal(opDecision.allowed, false);
  assert.equal(opDecision.redirect, YPAY_DASHBOARD_PATH);

  // admin & guru allowed
  assert.equal(
    evaluateDashboardAccess(
      { role: "admin" },
      { path: "/dashboard/kalender", meta: { role: ["admin", "guru"] } },
    ).allowed,
    true,
  );
  assert.equal(
    evaluateDashboardAccess(
      { role: "guru" },
      { path: "/dashboard/kalender", meta: { role: ["admin", "guru"] } },
    ).allowed,
    true,
  );

  // operator_ypay sidebar remains strictly scoped
  const opPaths = OPERATOR_YPAY_MENU_GROUPS.flatMap((g) => g.items.map((i) => i.to));
  assert.ok(!opPaths.includes("/dashboard/kalender"));
});

test("KalenderBoard & integrated views preserve official copy, print letterhead, modal hygiene, and navigation", () => {
  const boardSrc = readSrc("components/kalender/KalenderBoard.vue");
  const publicViewSrc = readSrc("views/KalenderPublicView.vue");
  const homeSrc = readSrc("views/HomeView.vue");
  const waliHomeSrc = readSrc("views/wali/WaliHome.vue");
  const navSrc = readSrc("components/NavbarComponent.vue");
  const footerSrc = readSrc("components/FooterComponent.vue");

  assert.ok(KALENDER_LEGEND.includes("kenaikan jilid individu tetap fleksibel"));
  assert.ok(boardSrc.includes("Kalender Pendidikan &amp; Agenda TPQ Amanah Tahun"));
  assert.ok(boardSrc.includes("Pembagian Kelas &amp; Pengampu Jilid"));
  assert.ok(boardSrc.includes("Catatan Persiapan &amp; Diskusi Asatidz"));
  assert.ok(boardSrc.includes("pengingat WhatsApp otomatis H-3"));
  assert.ok(boardSrc.includes("<Teleport to=\"body\">"));
  assert.ok(!boardSrc.includes("@mousedown.self"));
  assert.ok(boardSrc.includes("@page"));

  // Forbidden phrasing guards in public/board copy
  assert.doesNotMatch(boardSrc, /\bwa[- ]?bot\b/i, "No WA bot wording in KalenderBoard UI");
  assert.doesNotMatch(publicViewSrc, /\bwa[- ]?bot\b/i, "No WA bot wording in KalenderPublicView");

  // Public Kalender matches /dokumentasi styling & smooth scrolling
  assert.ok(publicViewSrc.includes("useLenisScroll()"), "Public Kalender uses Lenis smooth scrolling");
  assert.ok(publicViewSrc.includes("OrnamentRule"), "Public Kalender uses Islamic OrnamentRule");
  assert.ok(publicViewSrc.includes("lp-fringe-bottom"), "Public Kalender uses scalloped bottom fringe");
  assert.ok(publicViewSrc.includes("hide-page-header"), "Public Kalender avoids duplicate title below hero");

  // Entry points across website and portal wali
  assert.ok(navSrc.includes('to: "/kalender"'));
  assert.ok(footerSrc.includes('to: "/kalender"'));
  assert.ok(homeSrc.includes('to="/kalender"') && homeSrc.includes("/kalender/public"));
  assert.ok(waliHomeSrc.includes('to="/wali/kalender"'));
});

test("Panduan & new-feature reminders cover Admin, Guru, and Wali for Kalender TPQ", () => {
  const dashHomeSrc = readSrc("views/dashboard/DashboardHome.vue");
  const waliHomeSrc = readSrc("views/wali/WaliHome.vue");

  // Guides exist for admin, guru, and wali with valid role-scoped content & topic links
  const adminKal = GUIDES.admin.topics.find((t) => t.id === "kalender-tpq");
  const guruKal = GUIDES.guru.topics.find((t) => t.id === "kalender-tpq");
  const waliKal = GUIDES.wali.topics.find((t) => t.id === "kalender-wali");
  assert.ok(adminKal && guruKal && waliKal);
  assert.ok(adminKal.steps.join(" ").includes("Sinkronkan ke Hari Libur TPQ"), "Admin guide covers holiday sync");
  assert.ok(!guruKal.steps.join(" ").includes("Muat Draf 2027"), "Guru guide omits admin-only draft seed");
  assert.ok(!waliKal.steps.join(" ").includes("Usulkan Agenda"), "Wali guide omits staff-only proposal workflow");
  assert.ok(waliKal.steps.join(" ").includes("Simpan ke Kalender HP (.ics)"), "Wali guide covers .ics export");
  assert.equal(topicLink("admin", "kalender-tpq"), "/dashboard/kalender");
  assert.equal(topicLink("guru", "kalender-tpq"), "/dashboard/kalender");
  assert.equal(topicLink("wali", "kalender-wali"), "/wali/kalender");

  // Release 2026-12-kalender surfaces as active new-feature reminder on 2026-12-28 for all 3 roles
  for (const role of ["admin", "guru", "wali"]) {
    const fresh = newsFor(role, { tags: [], today: "2026-12-28" }).map((r) => r.id);
    assert.ok(fresh.includes("2026-12-kalender"), `${role} receives 2026-12-kalender reminder`);
  }

  // Both DashboardHome (Admin/Guru) and WaliHome (Wali) surface the unseen feature strip
  assert.ok(dashHomeSrc.includes("staffNewFeatures") && dashHomeSrc.includes("markReleasesSeen"));
  assert.ok(waliHomeSrc.includes("newFeatures") && waliHomeSrc.includes("useWaliPanduan"));
});

test("Rolling week widget & Wali child attendance/izin integration", () => {
  // 2026-12-28 is Monday -> Sunday-first rolling week spans 2026-12-27 (Min) .. 2027-01-02 (Sab)
  const week = buildCurrentWeekDays("2026-12-28");
  assert.equal(week.length, 7);
  assert.equal(week[0].dateStr, "2026-12-27");
  assert.equal(week[0].dayShort, "Min");
  assert.equal(week[0].isSunday, true);
  assert.equal(week[1].dateStr, "2026-12-28");
  assert.equal(week[1].isToday, true);
  assert.equal(week[6].dateStr, "2027-01-02");

  // Countdown labels
  assert.equal(countdownLabel({ startDate: "2026-12-28" }, "2026-12-28"), "Hari ini");
  assert.equal(
    countdownLabel({ startDate: "2026-12-21", endDate: "2027-01-05" }, "2026-12-28"),
    "Berlangsung",
    "ongoing multi-day event past day 1 shows Berlangsung instead of Hari ini / H-",
  );
  assert.equal(
    countdownLabel({ startDate: "2026-12-28", endDate: "2027-01-05" }, "2026-12-28"),
    "Hari ini",
    "day 1 of multi-day event still shows Hari ini",
  );
  assert.equal(countdownLabel({ startDate: "2026-12-29" }, "2026-12-28"), "Besok");
  assert.equal(countdownLabel({ startDate: "2027-01-06" }, "2026-12-28"), "H-9");
  assert.equal(countdownLabel({ startDate: null, targetMonth: "2027-01" }, "2026-12-28"), "Jan · Tentatif");

  // Cross-year split holiday (Dec 21-31 + Jan 1-5) merges into 1 ongoing span without duplicate H-4
  const mergedCrossYear = mergeContiguousEvents([
    {
      id: "sys_holiday_custom_2026-12-21",
      title: "Libur Semester 1 2026/2027",
      category: "libur",
      source: "holiday_custom",
      status: "confirmed",
      startDate: "2026-12-21",
      endDate: "2026-12-31",
    },
    {
      id: "sys_holiday_custom_2027-01-01",
      title: "Libur Semester 1 2026/2027",
      category: "libur",
      source: "holiday_custom",
      status: "confirmed",
      startDate: "2027-01-01",
      endDate: "2027-01-05",
    },
  ]);
  assert.equal(mergedCrossYear.length, 1);
  assert.equal(mergedCrossYear[0].startDate, "2026-12-21");
  assert.equal(mergedCrossYear[0].endDate, "2027-01-05");
  assert.equal(formatCompactDateRange(mergedCrossYear[0]), "21 Des – 5 Jan");
  assert.equal(countdownLabel(mergedCrossYear[0], "2026-12-28"), "Berlangsung");

  // Rolling agenda merges cross-year split and picks upcoming seamlessly across Dec -> Jan
  const rolling = pickRollingAgendaItems(
    [
      { id: "old", title: "Lama", category: "kbm", startDate: "2026-12-01", status: "confirmed" },
      { id: "jan6", title: "Masuk Aktif", category: "kbm", startDate: "2027-01-06", status: "confirmed" },
      {
        id: "hol_2026",
        title: "Libur Semester",
        category: "libur",
        source: "holiday_custom",
        startDate: "2026-12-21",
        endDate: "2026-12-31",
        status: "confirmed",
      },
      {
        id: "hol_2027",
        title: "Libur Semester",
        category: "libur",
        source: "holiday_custom",
        startDate: "2027-01-01",
        endDate: "2027-01-05",
        status: "confirmed",
      },
    ],
    "2026-12-28",
  );
  assert.deepEqual(rolling.map((e) => e.id), ["hol_2026", "jan6"]);
  assert.equal(rolling[0].endDate, "2027-01-05");

  // Child attendance converts cleanly to calendar event
  const attEv = toAttendanceCalendarEvent({
    id: "att_1",
    date: "2027-01-12",
    targetMonth: "2027-01",
    semester: 1,
    slot: "wave_1",
    sesiLabel: "Sesi Sore",
    santriId: "s1",
    santriName: "Nafisah",
    classLabel: "Jilid 4",
    status: "izin",
    statusLabel: "Izin",
    source: "wali",
    reason: "Acara keluarga",
  });
  assert.equal(attEv.isAttendanceLayer, true);
  assert.equal(attEv.categoryTone, "sky");
  assert.ok(attEv.title.includes("Nafisah") && attEv.description.includes("Acara keluarga"));

  // Mounted in AdminDashboard, GuruDashboard, KalenderBoard, and WaliHome
  const adminDash = readSrc("views/dashboard/admin/AdminDashboard.vue");
  const guruDash = readSrc("views/dashboard/guru/GuruDashboard.vue");
  const boardSrc = readSrc("components/kalender/KalenderBoard.vue");
  const waliHome = readSrc("views/wali/WaliHome.vue");

  assert.ok(adminDash.includes("KalenderMiniWidget"));
  assert.ok(guruDash.includes("KalenderMiniWidget"));
  assert.ok(boardSrc.includes("Kehadiran &amp; Izin Ananda") && boardSrc.includes("showIzinSakitAlfa"));
  assert.ok(waliHome.includes("waliUpcomingAgenda") && waliHome.includes("waliUpcomingIzin"));

  // Single-page A4 Landscape annual print matrix
  assert.ok(boardSrc.includes("size: A4 landscape"), "Kalender print uses A4 landscape");
  assert.ok(boardSrc.includes("print-color-adjust: exact"), "Kalender print preserves pastel tones");
  const matrix = buildAnnualPrintMatrix(2027, [
    { id: "h1", title: "Tahun Baru", category: "libur", kbmImpact: "libur", status: "confirmed", startDate: "2027-01-01", source: "holiday_national" },
    { id: "m1", title: "Masuk Aktif", category: "kbm", status: "confirmed", startDate: "2027-01-06", source: "calendar" },
    { id: "u1", title: "Pekan Ujian", category: "ujian", status: "confirmed", startDate: "2027-01-11", endDate: "2027-01-15", source: "calendar" },
    { id: "r1", title: "Rapor Tentatif", category: "rapor", status: "tentative", startDate: null, targetMonth: "2027-01", source: "calendar" },
  ]);
  assert.equal(matrix.months.length, 12);
  // Jan 2027 has 21 weekdays; 2027-01-01 is Friday (holiday) -> 20 effective KBM days
  assert.equal(matrix.months[0].effectiveDays, 20);
  assert.equal(matrix.months[0].hasTentative, true);
  assert.equal(matrix.months[0].cells[0].code, "L");
  assert.equal(matrix.months[0].cells[5].code, "M");
  assert.equal(matrix.months[0].cells[10].code, "U");
  assert.equal(matrix.months[1].cells[28].valid, false, "Feb 29 invalid in non-leap year 2027");
  assert.equal(matrix.heTotal, matrix.heSemester1 + matrix.heSemester2);

  // WA Summary copy (strictly excludes internal, proposed, cancelled, and child attendance)
  const waText = buildKalenderWaSummary({
    year: 2027,
    monthKey: "2027-01",
    events: [
      { id: "a", title: "Masuk Aktif KBM", whenLabel: "6 Jan 2027", targetMonth: "2027-01", status: "confirmed", visibility: "public", category: "kbm" },
      { id: "b", title: "Rapat Internal Guru", whenLabel: "8 Jan 2027", targetMonth: "2027-01", status: "confirmed", visibility: "internal", category: "internal" },
      { id: "c", title: "Usulan Belum Disetujui", whenLabel: "10 Jan 2027", targetMonth: "2027-01", status: "proposed", visibility: "public", category: "phbi" },
      { id: "d", title: "Nafisah · Izin", whenLabel: "12 Jan 2027", targetMonth: "2027-01", status: "confirmed", visibility: "wali", isAttendanceLayer: true },
    ],
  });
  assert.ok(waText.includes("Masuk Aktif KBM"));
  assert.ok(!waText.includes("Rapat Internal Guru"), "internal event never copied to WA summary");
  assert.ok(!waText.includes("Usulan Belum Disetujui"), "proposed event never copied to WA summary");
  assert.ok(!waText.includes("Nafisah"), "personal child attendance never copied to WA summary");

  const singleWa = buildSingleEventWaText({
    title: "Pekan Ujian Kenaikan Jilid",
    whenLabel: "11–15 Jan 2027",
    categoryLabel: "Ujian & Kenaikan Jilid",
  });
  assert.ok(singleWa.includes("Pekan Ujian Kenaikan Jilid") && singleWa.includes("/kalender"));

  // RFC 5545 .ics export
  const ics = buildEventIcs({
    id: "ujian_jan",
    title: "Pekan Ujian, Kenaikan Jilid",
    startDate: "2027-01-11",
    endDate: "2027-01-15",
    categoryLabel: "Ujian",
  });
  assert.ok(ics.includes("BEGIN:VCALENDAR"));
  assert.ok(ics.includes("DTSTART;VALUE=DATE:20270111"));
  assert.ok(ics.includes("DTEND;VALUE=DATE:20270116"), "exclusive next-day DTEND per RFC 5545");
  assert.ok(ics.includes("BEGIN:VALARM"));
  assert.equal(buildEventIcs({ id: "undated", title: "Tentatif", startDate: null }), "");

  // UI hooks present in KalenderBoard
  assert.ok(boardSrc.includes("Salin Info WA"));
  assert.ok(boardSrc.includes("Simpan ke Kalender HP (.ics)"));
  assert.ok(boardSrc.includes("Hari Ini") && boardSrc.includes("'is-today'"));

  // Plain-Indonesian category labels + semester-synced monthly strip + dot legend + instant tap-date sheet
  assert.ok(CATEGORY_META.kbm.short.includes("Mengaji") && CATEGORY_META.kbm.desc.length > 0);
  assert.ok(CATEGORY_META.phbi.short.includes("Hari Besar") && CATEGORY_META.phbi.desc.length > 0);
  assert.ok(CATEGORY_META.psb.short.includes("Pendaftaran") && CATEGORY_META.psb.desc.length > 0);
  assert.ok(boardSrc.includes("visibleMonthIndices") && boardSrc.includes("semesterCounts.smt2"));
  assert.ok(boardSrc.includes("kal-dot-legend") && boardSrc.includes("kal-cat-hint"));
  assert.ok(boardSrc.includes("daySheetOpen") && boardSrc.includes("Usulan · Belum Resmi"));
  assert.ok(boardSrc.includes("submitQuickForm") && boardSrc.includes("dayHasProposed"));
  assert.ok(boardSrc.includes("proposalSheetOpen") && boardSrc.includes("kal-active-filter-bar"));
  assert.ok(boardSrc.includes("prefers-reduced-motion") && boardSrc.includes(":focus-visible"));
  assert.ok(boardSrc.includes("handleProposalQueryTrigger") && boardSrc.includes("refreshGlobalProposals"));
  assert.ok(
    boardSrc.includes("authStore.user?.uid || authStore.user?.id"),
    "currentUserUid supports username/password user.id so guru can edit/delete own proposals",
  );

  // Dashboard proposal banner (dismissible per proposal ID) + sidebar badge + mini widget visibility for Guru
  const dashHomeSrc = readSrc("views/dashboard/DashboardHome.vue");
  const dashLayoutSrc = readSrc("views/dashboard/DashboardLayout.vue");
  const miniSrc = readSrc("components/kalender/KalenderMiniWidget.vue");
  const propStoreSrc = readSrc("composables/useKalenderProposals.js");
  assert.ok(dashHomeSrc.includes("visibleKalenderProposals") && dashHomeSrc.includes("dismissKalenderBanner"));
  assert.ok(dashLayoutSrc.includes("badge: 'kalender'") && dashLayoutSrc.includes("kalenderProposalsCount"));
  assert.ok(miniSrc.includes('v-if="pendingProposals > 0"') && miniSrc.includes("?usulan=1"));
  assert.ok(propStoreSrc.includes("filterVisibleProposalBanner"));
});
