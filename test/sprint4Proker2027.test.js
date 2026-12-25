import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  PROKER_2027_PATH,
  DASHBOARD_PROKER_2027_PATH,
  YPAY_DASHBOARD_PATH,
  OPERATOR_YPAY_MENU_GROUPS,
  evaluateDashboardAccess,
  isProker2027Path,
} from "../src/utils/ypayAccess.js";
import { squash, has } from "./helpers/sourceText.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const readRaw = (p) => fs.readFileSync(path.join(here, "..", p), "utf8");
const read = (p) => squash(readRaw(p));

test("HomeView includes public-safe Sinergi YPAY block without leaking budget or PII", () => {
  const raw = readRaw("src/views/HomeView.vue");
  const home = squash(raw);

  assert.ok(has(home, 'id="sinergi-ypay"'));
  assert.ok(has(home, "Sinergi Bersama YPAY Amanah Sejahtera"));
  assert.ok(has(home, "/logo-ypay.png"));
  assert.ok(has(home, 'to="/proker-2027"'));
  assert.ok(has(home, "Portal Proker 2027 (Internal Pengurus)"));

  // Extract only the Sinergi YPAY block to verify zero budget/PII/forbidden terms leak publicly
  const start = raw.indexOf('id="sinergi-ypay"');
  const end = raw.indexOf("</section>", start);
  const block = raw.slice(start, end);
  assert.equal(/12\.100\.000|1\.150\.000|4\.200\.000|3\.500\.000/i.test(block), false, "Public block must not leak Proker budget");
  assert.equal(/wa[\s-]*bot/i.test(block), false, "Public block must not mention WA bot");
  assert.equal(/\bS2\b|Magister/i.test(block), false, "Public block must not mention S2/Magister");
});

test("Route /proker-2027 & /dashboard/proker-2027 exist and operator_ypay remains isolated strictly to Sinergi YPAY & Proker 2027", () => {
  const routerSrc = read("src/router/index.js");
  assert.ok(has(routerSrc, 'path: "/proker-2027"'));
  assert.ok(has(routerSrc, 'name: "Proker2027"'));
  assert.ok(has(routerSrc, 'path: "proker-2027"'));
  assert.ok(has(routerSrc, 'name: "DashboardProker2027"'));
  assert.ok(has(routerSrc, "props: { embedded: true }"));

  assert.equal(isProker2027Path("/proker-2027"), true);
  assert.equal(isProker2027Path("/dashboard/proker-2027"), true);
  assert.equal(isProker2027Path("/dashboard/users"), false);

  const op = { role: "operator_ypay", displayName: "Sdri. Dila" };
  assert.deepEqual(
    evaluateDashboardAccess(op, { path: YPAY_DASHBOARD_PATH, meta: { role: ["admin", "operator_ypay"] } }),
    { allowed: true },
  );
  assert.deepEqual(
    evaluateDashboardAccess(op, { path: PROKER_2027_PATH, meta: {} }),
    { allowed: true },
  );
  assert.deepEqual(
    evaluateDashboardAccess(op, { path: DASHBOARD_PROKER_2027_PATH, meta: { role: ["admin", "guru", "operator_ypay"] } }),
    { allowed: true },
  );
  assert.deepEqual(
    evaluateDashboardAccess(op, { path: "/dashboard/users", meta: { role: "admin" } }),
    { allowed: false, redirect: YPAY_DASHBOARD_PATH },
  );

  // Sidebar for operator_ypay has ONLY Sinergi YPAY, embedded Proker 2027, and Panduan
  const items = OPERATOR_YPAY_MENU_GROUPS.flatMap((g) => g.items.map((i) => i.to));
  assert.deepEqual(items, ["/dashboard/ypay", "/dashboard/proker-2027", "/dashboard/panduan"]);
});

test("Proker2027View enforces private PIN gate, official content, and zero forbidden wording", () => {
  const raw = readRaw("src/views/Proker2027View.vue");
  const view = squash(raw);

  // Private gate & dual access
  assert.ok(has(view, "PIN Akses Pengurus YPAY"));
  assert.ok(has(view, 'api.post("/proker-2027/unlock"'));
  assert.ok(has(view, 'api.get("/proker-2027/overview"'));
  assert.ok(has(view, "/docs/proker-tpq-amanah-2027.pdf"));
  assert.ok(has(view, "Unduh Dokumen PDF Resmi"));
  assert.ok(has(view, "Dokumen PDF ringkasan Proker (Hal. 1–5); daftar rinci anak binaan terproteksi pada menu Sinergi YPAY."));

  const robots = readRaw("public/robots.txt");
  assert.ok(robots.includes("Disallow: /proker-2027"));
  assert.ok(robots.includes("Disallow: /docs/"));

  // Official sections & wording
  assert.ok(has(view, "Notifikasi Real-Time"));
  assert.ok(has(view, "notifikasi WhatsApp real-time"));
  assert.ok(has(view, "Pos Infrastruktur Digital"));
  assert.ok(has(view, "Estimasi Indikatif PHBI"));
  assert.ok(has(view, "Matriks 8 Poin Tindak Lanjut Pengurus"));
  assert.ok(has(view, "Ruang Saran, Arahan &amp; Tanggapan Pengurus"));

  // Forbidden wording guard
  assert.equal(/\bS2\b|Magister/i.test(raw), false, "Proker2027View must not contain S2/Magister");
  assert.equal(/wa[\s-]*bot/i.test(raw), false, "Proker2027View must not contain WA bot / wa-bot");
  assert.equal(/100\+\s*alumni/i.test(raw), false, "Proker2027View must not contain 100+ alumni");
  assert.equal(/3\.000\.000|tak terduga/i.test(raw), false, "Proker2027View must not contain Rp3.000.000 / Tak Terduga");
});
