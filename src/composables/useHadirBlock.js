// "Hadir" may not be recorded for a teacher before their sesi starts (today), nor for a day still to come; the server
// refuses it (utils/session_window.js teacherHadirOpen). The admin's pages ask once per guru + date and switch the
// Hadir button off with the reason. The same lookup provides the holiday for the teacher's sesi.
//
//   const { block, check, reset } = useHadirBlock()
//   check(guruId, 'YYYY-MM-DD', originalStatus)   // block.value: null | { short, reason }
import { ref, computed } from 'vue'
import api from '@/services/api'

export function useHadirBlock() {
  const info = ref(null)
  const pending = ref(false)
  const holiday = computed(() => info.value?.holiday || null)
  let seq = 0 // an old answer never replaces a newer question

  async function check(guruId, date, originalStatus = '') {
    const mine = ++seq
    info.value = null
    pending.value = !!guruId && /^\d{4}-\d{2}-\d{2}$/.test(String(date || ''))
    if (!pending.value) return
    try {
      const { data } = await api.get('/attendance/hadir-window', { params: { guruId, date, includeHoliday: 1 }, cache: false })
      if (mine === seq) info.value = originalStatus === 'hadir' ? { ...data, open: true } : data
    } catch {
      if (mine === seq) info.value = null // the save itself still checks
    } finally {
      if (mine === seq) pending.value = false
    }
  }

  function reset() {
    seq += 1
    info.value = null
    pending.value = false
  }

  const block = computed(() => {
    const i = info.value
    if (!i || i.open !== false) return null
    return {
      short: i.opensAt ? `Dibuka pukul ${String(i.opensAt).replace(':', '.')}, saat sesi guru dimulai` : 'Belum bisa untuk hari yang akan datang',
      reason: i.reason || 'Absen hadir belum bisa diisi sekarang.',
    }
  })

  return { block, check, reset, holiday, pending }
}
