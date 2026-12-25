// Panduan (user decision 2026-11-28): one /panduan for everybody, the guide of the person's own role, "Yang baru"
// release notes, phone screenshots. These checks keep it from going stale when menus or releases change.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { squash, has } from "./helpers/sourceText.js";
import { GUIDES, RELEASES, rolesFor, unseenReleases, markReleasesSeen, newsFor, releasesFor, releaseTitle, groupsFor, topicLink, isQuiet } from "../src/content/panduan.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = (rel) => fs.readFileSync(path.join(here, "..", "src", rel), "utf8");
const read = (rel) => squash(src(rel));

test("every menu of the dashboard is described in the guide of its role", () => {
  const layout = src("views/dashboard/DashboardLayout.vue");
  const adminPart = layout.slice(layout.indexOf("const ADMIN_GROUPS"), layout.indexOf("const menuGroups"));
  const guruPart = layout.slice(layout.indexOf("const menuGroups"), layout.indexOf("const isItemActive"));
  const links = (part) => [...part.matchAll(/to: '(\/dashboard[^']*)'/g)].map((m) => m[1]);
  const described = (role) => new Set(GUIDES[role].menus.flatMap((g) => g.items.map((i) => i.to)).filter(Boolean));
  for (const to of links(adminPart)) assert.ok(described("admin").has(to), `admin menu ${to} is in the guide`);
  for (const to of links(guruPart)) assert.ok(described("guru").has(to), `guru menu ${to} is in the guide`);
  assert.ok(described("admin").has("/dashboard/panduan") && described("guru").has("/dashboard/panduan"));
});

test("the wali's bottom menu is described", () => {
  const layout = src("views/wali/WaliLayout.vue");
  const navTo = [...layout.matchAll(/to: '(\/wali[^']*)'/g)].map((m) => m[1]);
  const described = new Set(GUIDES.wali.menus.flatMap((g) => g.items.map((i) => i.to)).filter(Boolean));
  for (const to of navTo) assert.ok(described.has(to), `wali menu ${to} is in the guide`);
});

test("releases point at topics that exist; topic ids are unique; screenshots exist", () => {
  for (const r of RELEASES) {
    for (const role of r.roles) {
      assert.ok(GUIDES[role].topics.some((t) => t.id === r.topics[role]), `${r.id}: ${role} topic ${r.topics[role]}`);
      assert.ok((r.points[role] || []).length, `${r.id}: points for ${role}`);
    }
  }
  for (const [role, g] of Object.entries(GUIDES)) {
    const ids = g.topics.map((t) => t.id);
    assert.equal(new Set(ids).size, ids.length, `${role}: unique topic ids`);
    for (const t of g.topics) for (const s of t.shots || []) assert.ok(fs.existsSync(path.join(here, "..", "public", s.src)), `${s.src} exists`);
  }
});

test("who reads which guide; 'Baru' until opened on this device", () => {
  assert.deepEqual(rolesFor("admin"), ["admin", "guru", "operator_ypay", "wali"]);
  assert.deepEqual(rolesFor("guru"), ["guru", "wali"]);
  assert.deepEqual(rolesFor("operator_ypay"), ["operator_ypay"]);
  assert.deepEqual(rolesFor("wali"), ["wali"]);
  assert.deepEqual(rolesFor(undefined), ["wali"]);
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const options = { today: "2026-12-02" };
  const fresh = unseenReleases("wali", storage, options);
  assert.ok(fresh.length > 1);
  markReleasesSeen("wali", [fresh[0].id], storage);
  assert.deepEqual(unseenReleases("wali", storage, options).map((r) => r.id), fresh.slice(1).map((r) => r.id), "only what was shown");
  markReleasesSeen("wali", fresh.map((r) => r.id), storage);
  assert.equal(unseenReleases("wali", storage, options).length, 0);
  assert.ok(unseenReleases("guru", storage, options).length > 0, "per role");
});

test("routes: /panduan sends a signed-in person to their own area; entry points in the menus", () => {
  const r = read("router/index.js");
  assert.ok(has(r, 'path: "/panduan"'));
  assert.ok(has(r, 'return { path: auth.user?.role === "wali" ? "/wali/panduan" : "/dashboard/panduan", query: to.query, hash: to.hash };'));
  assert.ok(has(r, '{ path: "panduan", name: "PanduanDashboard"'));
  assert.ok(has(r, '{ path: "panduan", name: "PanduanWali"'));
  const layout = read("views/dashboard/DashboardLayout.vue");
  assert.ok(has(layout, "if (isAdmin.value) return [...ADMIN_GROUPS, BANTUAN]"), "admin: its own group, open by default");
  assert.ok(has(layout, "panduan: panduanNew.value"));
  assert.ok(has(read("views/wali/WaliAkun.vue"), 'to="/wali/panduan"'));
  assert.ok(has(read("views/wali/WaliHome.vue"), "useWaliPanduan(me)"));
  const guide = read("components/panduan/PanduanGuide.vue");
  assert.ok(has(guide, 'loading="lazy"'), "screenshots load lazily");
});

test("izin by any teacher and the LPJ signatures are explained to admin and guru", () => {
  for (const id of ["2026-12-izin", "2026-12-lpj"]) {
    const release = RELEASES.find((r) => r.id === id);
    assert.deepEqual(release.roles, ["admin", "guru"], id);
  }
  const topic = (role, id) => JSON.stringify(GUIDES[role].topics.find((t) => t.id === id));
  for (const role of ["admin", "guru"]) assert.match(topic(role, "izin-guru"), /Semua guru bisa/);
  assert.match(topic("guru", "lpj-guru"), /Nama lengkap sesuai KTP/);
  assert.match(topic("admin", "lpj-admin"), /Tetap cetak/);
});

/* ---- user decision 2026-12-02: a parent sees only what is for parents and concerns their children */
test("every release for the wali has its own title, in a parent's words", () => {
  for (const r of releasesFor("wali")) {
    assert.ok(r.titles?.wali, `${r.id}: titles.wali`);
    assert.doesNotMatch(r.titles.wali, /KBM|jurnal|PJ|Monitor|admin|dari nomor peserta/i, `${r.id}: not the teachers' words`);
    assert.ok(r.titles.wali.length <= (isQuiet(r, "wali") ? 60 : 30), `${r.id}: one line`);
  }
});

test("news of a parent: recent, not a small change, only what concerns their children, not seen", () => {
  const today = "2026-12-02";
  const ids = (o) => newsFor("wali", { today, ...o }).map((r) => r.id);
  assert.deepEqual(ids({ tags: [] }), ["2026-11-nyaman", "2026-11-kps", "2026-11-ttd"], "every parent");
  assert.ok(ids({ tags: ["susulan"] }).includes("2026-11-susulan"));
  assert.ok(!ids({ tags: ["munaqosyah"] }).includes("2026-11-susulan"));
  assert.deepEqual(ids({ tags: ["rapor"] }).filter((x) => x === "2026-11-rapor"), ["2026-11-rapor"]);
  assert.ok(!ids({ tags: null }).some((id) => isQuiet(RELEASES.find((r) => r.id === id), "wali")));
  assert.deepEqual(ids({ tags: [], seen: ["2026-11-kps"] }), ["2026-11-nyaman", "2026-11-ttd"]);
  assert.deepEqual(newsFor("wali", { tags: null, today: "2026-12-31" }), [], "nothing older than 14 days");
  assert.ok(releasesFor("wali", { tags: [] }).every((r) => !r.when?.wali), "the list too");
  assert.equal(releaseTitle(RELEASES.find((r) => r.id === "2026-11-tes-kbm"), "wali"), "Kartu Prestasi bisa dicetak lebih rapi");
});

test("help centre: every topic is in exactly one group; popular topics and links point at topics", () => {
  for (const [role, g] of Object.entries(GUIDES)) {
    const grouped = g.groups.flatMap((x) => x.topics);
    assert.deepEqual([...grouped].sort(), g.topics.map((t) => t.id).sort(), role);
    for (const p of g.popular) assert.ok(grouped.includes(p.topic), `${role}: ${p.topic}`);
    const menus = new Set(g.menus.flatMap((m) => m.items.map((i) => i.to)).filter(Boolean));
    for (const [id, link] of Object.entries(g.links)) {
      assert.ok(grouped.includes(id), `${role}: link ${id}`);
      if (role !== "wali") assert.ok(menus.has(link.to) || ["/dashboard", "/dashboard/profile"].includes(link.to), `${role}: ${link.to}`);
    }
  }
  const all = (tags) => groupsFor("wali", { tags }).flatMap((x) => x.topics.map((t) => t.id));
  assert.ok(!all([]).includes("susulan-wali") && !all([]).includes("munaqosyah-wali"));
  assert.ok(all(null).includes("susulan-wali"), "staff read all of it");
  assert.equal(topicLink("wali", "kps-wali", ["s1"]), "/wali/santri/s1/prestasi");
  assert.equal(topicLink("wali", "kps-wali", ["s1", "s2"]), "/wali", "several children: Beranda");
  assert.equal(topicLink("wali", "izin-wali", ["s1", "s2"]), "/wali/izin");
  assert.equal(topicLink("wali", "masuk", ["s1"]), "");
});

test("the guide: one view at a time in the address, the old #links still open their topic, seen on the parent's account", () => {
  const guide = read("components/panduan/PanduanGuide.vue");
  assert.ok(has(guide, "const view = computed(() => String(route.query.topik || ''))"));
  assert.ok(has(guide, "/^#?(admin|guru|wali)-(.+)$/"));
  assert.ok(has(guide, "Buka fitur ini"));
  const panduan = read("composables/useWaliPanduan.js");
  assert.ok(has(panduan, "api.put('/wali/panduan/seen', { ids: fresh }, { background: true })"));
  const home = read("views/wali/WaliHome.vue");
  assert.ok(has(home, "Baru: {{ releaseTitle(newFeatures[0], 'wali') }}") && has(home, "text-overflow: ellipsis"), "one line on Beranda");
});
