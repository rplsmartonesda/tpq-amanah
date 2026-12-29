// Shared pending Kalender TPQ proposals store (for Dashboard banner, sidebar badge, and KalenderMiniWidget).
// Smart per-proposal dismissal: closing the banner hides only the currently shown proposal IDs on this device.
// Whenever a NEW proposal arrives, or Admin approves/rejects an existing one, the banner/badge reacts automatically.
import { ref } from 'vue'
import api, { getLastMutationAt } from '@/services/api'

const items = ref([])
const count = ref(0)
let lastAt = 0
let pending = null

const DISMISS_PREFIX = 'kalender_dismissed_proposals:'

export function readDismissedProposalIds(uid) {
  if (!uid || typeof localStorage === 'undefined') return []
  try {
    const raw = JSON.parse(localStorage.getItem(`${DISMISS_PREFIX}${uid}`) || '[]')
    return Array.isArray(raw) ? raw.map(String) : []
  } catch {
    return []
  }
}

export function dismissProposalIds(uid, ids = []) {
  if (!uid || typeof localStorage === 'undefined') return []
  const merged = [...new Set([...readDismissedProposalIds(uid), ...ids.map(String)])].slice(-60)
  try {
    localStorage.setItem(`${DISMISS_PREFIX}${uid}`, JSON.stringify(merged))
  } catch {
    /* ignore storage quota / private mode */
  }
  return merged
}

export function filterVisibleProposalBanner(proposalList = [], dismissedIds = []) {
  const hidden = new Set((dismissedIds || []).map(String))
  return (proposalList || []).filter((p) => p && p.id && !hidden.has(String(p.id)))
}

export function useKalenderProposals() {
  async function refresh({ force = false } = {}) {
    const mutatedSince = getLastMutationAt() > lastAt
    if (!force && !mutatedSince && Date.now() - lastAt < 60 * 1000) return items.value
    if (pending) return pending
    pending = api
      .get('/kalender/proposals/pending', { cache: false })
      .then(({ data }) => {
        const list = Array.isArray(data?.items) ? data.items : []
        items.value = list
        count.value = Number(data?.count ?? list.length)
        lastAt = Date.now()
        return list
      })
      .catch(() => items.value)
      .finally(() => {
        pending = null
      })
    return pending
  }

  return { items, count, refresh }
}
