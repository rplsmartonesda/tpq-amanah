// Stale-While-Revalidate (SWR) client cache for Sinergi YPAY & embedded Proker 2027.
// Modeled after utils/waliCache.js so switching pages or revisiting the dashboard shows
// the last known data immediately (0ms, zero skeleton flash) while revalidating quietly.
//
//   - Scoped strictly per signed-in user uid in memory + localStorage
//   - Deduplicates concurrent in-flight requests per key
//   - Drops any late network response if the user signed out or switched accounts mid-flight
//   - Wiped completely on logout (stores/auth.js)
import { ref } from "vue";

const PREFIX = "tpq.ypay.cache.v1.";
const KEEP_MS = 24 * 3600 * 1000; // 24 hours max cache age
const MAX_KEYS = 30;

let owner = "";
const mem = new Map(); // key -> { data, at }
const inflight = new Map(); // key -> Promise
let saveTimer = null;

export const ypayRefreshingCount = ref(0);

export const YPAY_CACHE_KEYS = {
  summary: "summary",
  santri: "santri",
  roster: "roster",
  myProfile: "myProfile",
  report: (month) => `report:${month}`,
  prokerOverview: "proker:overview",
  prokerFeedback: "proker:feedback",
};

const storageKey = () => `${PREFIX}${owner}`;

function hasLocalStorage() {
  return typeof localStorage !== "undefined";
}

function hydrate() {
  mem.clear();
  if (!owner || !hasLocalStorage()) return;
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey()) || "{}");
    const now = Date.now();
    for (const [key, entry] of Object.entries(raw || {})) {
      if (entry && typeof entry.at === "number" && now - entry.at < KEEP_MS) {
        mem.set(key, { data: entry.data, at: entry.at });
      }
    }
  } catch {
    /* broken JSON or private mode: start empty */
  }
}

function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    if (!owner || !hasLocalStorage()) return;
    try {
      const newest = [...mem.entries()].sort((a, b) => b[1].at - a[1].at).slice(0, MAX_KEYS);
      localStorage.setItem(storageKey(), JSON.stringify(Object.fromEntries(newest)));
    } catch {
      /* storage quota exceeded or private mode: keep in-memory only */
    }
  }, 200);
}

export function setYpayOwner(uid) {
  const next = String(uid || "");
  if (next === owner) return;
  owner = next;
  inflight.clear();
  hydrate();
  // Remove leftover cache from another account on the same device
  if (owner && hasLocalStorage()) {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith(PREFIX) && k !== storageKey())
        .forEach((k) => localStorage.removeItem(k));
    } catch {
      /* ignore */
    }
  }
}

export function peekYpay(key) {
  return mem.get(key) || null;
}

export function putYpay(key, data) {
  if (!owner) return;
  mem.set(key, { data, at: Date.now() });
  persist();
}

export function fetchFreshYpay(key, fetcher) {
  if (inflight.has(key)) return inflight.get(key);
  const forOwner = owner;
  ypayRefreshingCount.value += 1;
  const p = Promise.resolve()
    .then(fetcher)
    .then((data) => {
      if (forOwner && forOwner === owner) {
        putYpay(key, data);
      }
      return data;
    })
    .finally(() => {
      inflight.delete(key);
      ypayRefreshingCount.value = Math.max(0, ypayRefreshingCount.value - 1);
    });
  inflight.set(key, p);
  return p;
}

export function prefetchYpay(key, fetcher, { maxAgeMs = 60 * 1000 } = {}) {
  if (!owner) return Promise.resolve(null);
  const entry = peekYpay(key);
  if (entry && Date.now() - entry.at < maxAgeMs) return Promise.resolve(entry.data);
  return fetchFreshYpay(key, fetcher).catch(() => null);
}

export function clearYpayCache() {
  clearTimeout(saveTimer);
  mem.clear();
  inflight.clear();
  owner = "";
  ypayRefreshingCount.value = 0;
  if (!hasLocalStorage()) return;
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
}
