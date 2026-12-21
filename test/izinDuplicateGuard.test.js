import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { squash, has } from "./helpers/sourceText.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (p) => squash(fs.readFileSync(path.join(here, "..", p), "utf8"));

test("holiday views keep the calendar and history available while hiding forms and blocked choices", () => {
  const staff = read("src/views/dashboard/guru/IzinSantriView.vue");
  const wali = read("src/views/wali/WaliIzin.vue");
  assert.ok(has(staff, 'v-if="canOpenGeneralComposer"'));
  assert.ok(has(staff, '<footer v-if="canCreateOnSelectedDate"'));
  assert.ok(has(staff, "if (date ? !canCreateOnDate(date) : !canOpenGeneralComposer.value) return"));
  assert.ok(has(staff, 'v-for="d in openDaysForForm"'));
  assert.ok(has(staff, 'v-for="s in composerSlots"'));
  assert.ok(has(wali, 'v-else-if="!openSlots.length"'));
  assert.ok(has(wali, 'v-for="d in days"'));
  assert.ok(has(wali, 'v-if="canEditDates(x)"'));
});

test("WaliIzin: marks dates with existing active izin, warns before duplicate submit, and supports replace/edit flow", () => {
  const view = read("src/views/wali/WaliIzin.vue");
  assert.ok(has(view, "class=\"day-chip\" :class=\"{ 'has-existing': !!activeByDay.get(d) }\""));
  assert.ok(has(view, "Sudah ada catatan"));
  assert.ok(has(view, "Isi form untuk ubah"));
  assert.ok(has(view, "Ubah izin"));
  assert.ok(has(view, "reason: reason.value, replace"));
  assert.ok(has(view, "resp.code === 'DUPLICATE_IZIN'"));
});

test("IzinSantriView: warns staff on overlapping active izin, supports replace, and counts unique santri per day", () => {
  const view = read("src/views/dashboard/guru/IzinSantriView.vue");
  assert.ok(has(view, "v-if=\"composerOverlaps.length && selectedSantri && !othersBlocked\""));
  assert.ok(has(view, "Muat alasan lama untuk diubah"));
  assert.ok(has(view, "resp.code === 'DUPLICATE_IZIN'"));
  assert.ok(has(view, "selectedUniqueSantriCount"));
  assert.ok(has(view, "todayUniqueSantriCount"));
});
