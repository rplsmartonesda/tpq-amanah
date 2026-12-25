import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  YPAY_DASHBOARD_PATH,
  YPAY_SPP_MONTHLY_RATE,
  OPERATOR_YPAY_MENU_GROUPS,
  homeRouteForRole,
  isYpayRoutePath,
  evaluateDashboardAccess,
  formatRupiah,
  binaanLabel,
  rosterStatusLabel,
  missingFieldLabel,
} from "../src/utils/ypayAccess.js";
import { squash, has } from "./helpers/sourceText.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (p) => squash(fs.readFileSync(path.join(here, "..", p), "utf8"));

test("RBAC route guard: operator_ypay is strictly isolated to /dashboard/ypay", () => {
  const op = { role: "operator_ypay", displayName: "Sdri. Dila" };
  assert.equal(homeRouteForRole("operator_ypay"), "/dashboard/ypay");
  assert.equal(isYpayRoutePath("/dashboard/ypay"), true);
  assert.equal(isYpayRoutePath("/dashboard/santri"), false);

  assert.deepEqual(
    evaluateDashboardAccess(op, { path: "/dashboard/ypay", meta: { role: ["admin", "operator_ypay"] } }),
    { allowed: true },
  );
  assert.deepEqual(
    evaluateDashboardAccess(op, { path: "/dashboard/panduan", meta: {} }),
    { allowed: true },
  );

  const blockedRoutes = [
    { path: "/dashboard", meta: {} },
    { path: "/dashboard/users", meta: { role: "admin" } },
    { path: "/dashboard/santri", meta: { role: ["admin", "guru"] } },
    { path: "/dashboard/lpj-insentif", meta: { role: "admin" } },
    { path: "/dashboard/rapor", meta: {} },
    { path: "/dashboard/profile", meta: { role: ["guru", "admin"] } },
    { path: "/dashboard/admin-savings", meta: { role: "admin" } },
    { path: "/wali", meta: { wali: true } },
  ];

  for (const r of blockedRoutes) {
    const res = evaluateDashboardAccess(op, r);
    assert.deepEqual(res, { allowed: false, redirect: YPAY_DASHBOARD_PATH }, `Expected redirect to /dashboard/ypay for ${r.path}`);
  }
});

test("RBAC route guard: guru is blocked from /dashboard/ypay; admin is allowed", () => {
  const guru = { role: "guru", permissions: { features: ["pendaftaran"] } };
  const admin = { role: "admin" };
  const ypayRoute = { path: "/dashboard/ypay", meta: { role: ["admin", "operator_ypay"] } };

  assert.deepEqual(evaluateDashboardAccess(guru, ypayRoute), { allowed: false, redirect: "/dashboard" });
  assert.deepEqual(evaluateDashboardAccess(admin, ypayRoute), { allowed: true });
});

test("Sidebar & MobileChrome visibility: operator_ypay sees ONLY Sinergi YPAY (+ Proker 2027 & Panduan); admin sees Sinergi YPAY & can manage operator_ypay", () => {
  assert.equal(OPERATOR_YPAY_MENU_GROUPS.length, 1);
  assert.equal(OPERATOR_YPAY_MENU_GROUPS[0].items.length, 3);
  assert.equal(OPERATOR_YPAY_MENU_GROUPS[0].items[0].to, "/dashboard/ypay");
  assert.equal(OPERATOR_YPAY_MENU_GROUPS[0].items[0].label, "Sinergi YPAY");
  assert.equal(OPERATOR_YPAY_MENU_GROUPS[0].items[1].to, "/dashboard/proker-2027");
  assert.equal(OPERATOR_YPAY_MENU_GROUPS[0].items[1].label, "Proker 2027");
  assert.equal(OPERATOR_YPAY_MENU_GROUPS[0].items[2].to, "/dashboard/panduan");
  assert.equal(OPERATOR_YPAY_MENU_GROUPS[0].items[2].label, "Panduan");

  const layout = read("src/views/dashboard/DashboardLayout.vue");
  assert.ok(has(layout, "if (isOperatorYpay.value) return OPERATOR_YPAY_MENU_GROUPS"));
  assert.ok(has(layout, "{ to: '/dashboard/ypay', label: 'Sinergi YPAY', icon: ICON.ypay }"));
  assert.ok(has(layout, "{ to: '/dashboard/proker-2027', label: 'Proker 2027', icon: ICON.doc }"));
  assert.ok(has(layout, "<keep-alive :include=\"KEEP_ALIVE_VIEWS\">"));
  assert.ok(has(layout, "@after-leave=\"onAfterLeave\""));
  assert.ok(has(layout, 'v-if="!isOperatorYpay" to="/dashboard"'));
  assert.ok(has(layout, "if (!isOperatorYpay.value)"));

  const mobile = read("src/components/MobileChrome.vue");
  assert.ok(has(mobile, "operator_ypay: ["));
  assert.ok(has(mobile, "{ key: 'ypay', to: '/dashboard/ypay', label: 'Sinergi YPAY'"));
  assert.ok(has(mobile, "{ key: 'proker', to: '/dashboard/proker-2027', label: 'Proker 2027'"));
  assert.ok(has(mobile, "{ key: 'panduan', to: '/dashboard/panduan', label: 'Panduan'"));

  const userMgmt = read("src/views/dashboard/admin/UserManagement.vue");
  assert.ok(has(userMgmt, "{ id: 'operator_ypay', label: 'Operator YPAY' }"));

  const routerSrc = read("src/router/index.js");
  assert.ok(has(routerSrc, 'path: "ypay"'));
  assert.ok(has(routerSrc, 'path: "proker-2027"'));
  assert.ok(has(routerSrc, 'meta: { role: ["admin", "operator_ypay"] }'));
});

test("YpayDashboardView utilities & component structure cover KPI cards, 3 tabs, CSV export, print view, and modals", () => {
  assert.equal(YPAY_SPP_MONTHLY_RATE, 20000);
  assert.equal(formatRupiah(260000), "Rp260.000");
  assert.equal(binaanLabel("yatim_ypay"), "Yatim YPAY");
  assert.equal(binaanLabel("dhuafa_ypay"), "Dhuafa' YPAY");
  assert.equal(binaanLabel("reguler"), "Reguler");
  assert.equal(rosterStatusLabel("unlinked"), "Belum Terhubung");
  assert.equal(rosterStatusLabel("pending_tpq"), "Menunggu ACC Admin");
  assert.equal(rosterStatusLabel("not_enrolled"), "Belum Mengaji");
  assert.equal(rosterStatusLabel("alumni"), "Alumni");
  assert.equal(rosterStatusLabel("exited_ypay"), "Keluar YPAY");
  assert.equal(rosterStatusLabel("linked"), "Sudah Terhubung");
  assert.equal(missingFieldLabel("phone"), "No. WA Wali");

  const view = read("src/views/dashboard/ypay/YpayDashboardView.vue");
  assert.ok(has(view, "Binaan YPAY Aktif di TPQ"));
  assert.ok(has(view, "Biodata Belum Lengkap"));
  assert.ok(has(view, "Anak YPAY Belum Terhubung"));
  assert.ok(has(view, "Estimasi SPP Kolektif"));
  assert.ok(has(view, "Sinkronisasi Santri TPQ"));
  assert.ok(has(view, "Rekap Kehadiran &amp; SPP Bulanan"));
  assert.ok(has(view, "Unduh Excel (.xlsx)"));
  assert.ok(has(view, "Cetak / Print-Friendly"));
  assert.ok(has(view, "ypay-print-letterhead"));
  assert.ok(has(view, "ypay-print-signatures"));
  assert.ok(has(view, 'api.patch(`/ypay/santri/${santriModal.value.id}`, payload)'));
  assert.ok(has(view, 'api.post(`/ypay/roster/${linkModal.value.id}/link`'));
  assert.ok(has(view, 'api.post("/ypay/roster", payload)'));
});

test("buildYpayMonthlyWorkbook generates styled .xlsx with Rp format, Grand Total, signature block, and formula guard", async () => {
  const ExcelJS = (await import("exceljs")).default;
  const { buildYpayMonthlyWorkbook, ypayReportFilename } = await import("../src/utils/excelExports.js");

  assert.equal(ypayReportFilename({ month: "2027-01" }), "Rekap-SPP-YPAY-2027-01.xlsx");

  const wb = buildYpayMonthlyWorkbook(ExcelJS, {
    report: {
      month: "2027-01",
      sppMonthlyRate: 20000,
      totals: {
        totalBinaanAktif: 2,
        yatimCount: 1,
        dhuafaCount: 1,
        totalSppYayasan: 2,
        grandTotalSpp: 40000,
        attendance: { hadir: 15, izin: 2, sakit: 1, alfa: 0, total: 18 },
      },
      rows: [
        {
          nomorInduk: "411235151939-26-042",
          name: "=SUM(1,2) Alifah",
          classLabel: "Jilid 3",
          binaanStatus: "yatim_ypay",
          sppPayer: "yayasan",
          dynamicDataStatus: "complete",
          missingFields: [],
          attendance: { hadir: 8, izin: 1, sakit: 0, alfa: 0, total: 9 },
          sppAmount: 20000,
        },
        {
          nomorInduk: "411235151939-26-049",
          name: "Aiza",
          classLabel: "Jilid 2",
          binaanStatus: "dhuafa_ypay",
          sppPayer: "yayasan",
          dynamicDataStatus: "incomplete",
          missingFields: ["phone", "ttl"],
          attendance: { hadir: 7, izin: 1, sakit: 1, alfa: 0, total: 9 },
          sppAmount: 20000,
        },
      ],
    },
    exportedAt: new Date("2027-01-31T08:00:00Z"),
  });

  const sheet = wb.worksheets[0];
  assert.equal(sheet.name, "Rekap 2027-01");
  // Formula injection neutralized on row 6 col 3
  assert.equal(sheet.getCell(6, 3).value, "'=SUM(1,2) Alifah");
  // Grand Total row right below data (row 8)
  assert.match(String(sheet.getCell(8, 1).value), /GRAND TOTAL TAGIHAN KOLEKTIF YPAY/);
  assert.equal(sheet.getCell(8, 13).value, 40000);
  assert.equal(sheet.getCell(8, 13).numFmt, '"Rp"#,##0');
  // Signature block present
  assert.match(String(sheet.getCell(12, 2).value), /Bendahara YPAY/);
  assert.match(String(sheet.getCell(12, 9).value), /Kepala TPQ/);
});

test("ypayCache (SWR): per-account localStorage isolation, instant peek, in-flight dedup, and full wipe on logout", async () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    key: (i) => [...store.keys()][i] ?? null,
    get length() {
      return store.size;
    },
  };
  Object.defineProperty(globalThis, "localStorage", { value: globalThis.localStorage, configurable: true });

  const cache = await import("../src/utils/ypayCache.js");
  cache.clearYpayCache();

  // Account A caches summary & deduplicates concurrent requests
  cache.setYpayOwner("op-dila");
  let fetchCalls = 0;
  const fetcher = () =>
    new Promise((resolve) => {
      fetchCalls += 1;
      setTimeout(() => resolve({ totalBinaanAktif: 14 }), 15);
    });
  const [a, b] = await Promise.all([
    cache.fetchFreshYpay(cache.YPAY_CACHE_KEYS.summary, fetcher),
    cache.fetchFreshYpay(cache.YPAY_CACHE_KEYS.summary, fetcher),
  ]);
  assert.equal(fetchCalls, 1, "concurrent fetches for same key share 1 request");
  assert.equal(a.totalBinaanAktif, 14);
  assert.equal(b.totalBinaanAktif, 14);
  assert.equal(cache.peekYpay(cache.YPAY_CACHE_KEYS.summary)?.data?.totalBinaanAktif, 14);

  // Switching to Account B hides Account A's cached data
  cache.setYpayOwner("admin-riski");
  assert.equal(cache.peekYpay(cache.YPAY_CACHE_KEYS.summary), null);

  // Logout wipes everything cleanly
  cache.clearYpayCache();
  assert.equal(cache.peekYpay(cache.YPAY_CACHE_KEYS.summary), null);
  assert.equal(cache.ypayRefreshingCount.value, 0);

  // auth.js wipes ypayCache on logout
  const authSrc = read("src/stores/auth.js");
  assert.ok(has(authSrc, "clearYpayCache()"));
});
