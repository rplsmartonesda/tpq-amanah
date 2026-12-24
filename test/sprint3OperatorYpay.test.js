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

test("Sidebar & MobileChrome visibility: operator_ypay sees ONLY Sinergi YPAY (+ Proker 2027); admin sees Sinergi YPAY & can manage operator_ypay", () => {
  assert.equal(OPERATOR_YPAY_MENU_GROUPS.length, 1);
  assert.equal(OPERATOR_YPAY_MENU_GROUPS[0].items.length, 2);
  assert.equal(OPERATOR_YPAY_MENU_GROUPS[0].items[0].to, "/dashboard/ypay");
  assert.equal(OPERATOR_YPAY_MENU_GROUPS[0].items[0].label, "Sinergi YPAY");
  assert.equal(OPERATOR_YPAY_MENU_GROUPS[0].items[1].to, "/proker-2027");
  assert.equal(OPERATOR_YPAY_MENU_GROUPS[0].items[1].label, "Proker 2027");

  const layout = read("src/views/dashboard/DashboardLayout.vue");
  assert.ok(has(layout, "if (isOperatorYpay.value) return OPERATOR_YPAY_MENU_GROUPS"));
  assert.ok(has(layout, "{ to: '/dashboard/ypay', label: 'Sinergi YPAY', icon: ICON.ypay }"));
  assert.ok(has(layout, 'v-if="!isOperatorYpay" to="/dashboard"'));
  assert.ok(has(layout, "if (!isOperatorYpay.value)"));

  const mobile = read("src/components/MobileChrome.vue");
  assert.ok(has(mobile, "operator_ypay: ["));
  assert.ok(has(mobile, "{ key: 'ypay', to: '/dashboard/ypay', label: 'Sinergi YPAY'"));

  const userMgmt = read("src/views/dashboard/admin/UserManagement.vue");
  assert.ok(has(userMgmt, "{ id: 'operator_ypay', label: 'Operator YPAY' }"));

  const routerSrc = read("src/router/index.js");
  assert.ok(has(routerSrc, 'path: "ypay"'));
  assert.ok(has(routerSrc, 'meta: { role: ["admin", "operator_ypay"] }'));
});

test("YpayDashboardView utilities & component structure cover KPI cards, 3 tabs, CSV export, print view, and modals", () => {
  assert.equal(YPAY_SPP_MONTHLY_RATE, 20000);
  assert.equal(formatRupiah(260000), "Rp260.000");
  assert.equal(binaanLabel("yatim_ypay"), "Yatim YPAY");
  assert.equal(binaanLabel("dhuafa_ypay"), "Dhuafa' YPAY");
  assert.equal(binaanLabel("reguler"), "Reguler");
  assert.equal(rosterStatusLabel("unlinked"), "Belum Terhubung");
  assert.equal(rosterStatusLabel("not_enrolled"), "Belum Mengaji");
  assert.equal(rosterStatusLabel("alumni"), "Alumni");
  assert.equal(rosterStatusLabel("linked"), "Sudah Terhubung");
  assert.equal(missingFieldLabel("phone"), "No. WA Wali");

  const view = read("src/views/dashboard/ypay/YpayDashboardView.vue");
  assert.ok(has(view, "Binaan YPAY Aktif di TPQ"));
  assert.ok(has(view, "Biodata Belum Lengkap"));
  assert.ok(has(view, "Anak YPAY Belum Terhubung"));
  assert.ok(has(view, "Estimasi SPP Kolektif"));
  assert.ok(has(view, "Sinkronisasi Santri TPQ"));
  assert.ok(has(view, "Rekap Kehadiran &amp; SPP Bulanan"));
  assert.ok(has(view, "Unduh CSV (Excel)"));
  assert.ok(has(view, "Cetak / Print-Friendly"));
  assert.ok(has(view, 'api.patch(`/ypay/santri/${santriModal.value.id}`, payload)'));
  assert.ok(has(view, 'api.post(`/ypay/roster/${linkModal.value.id}/link`'));
  assert.ok(has(view, 'api.post("/ypay/roster", payload)'));
});
