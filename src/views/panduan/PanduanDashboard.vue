<template>
  <!-- /dashboard/panduan: admin reads all guides; guru reads guru & wali; operator_ypay reads operator_ypay -->
  <PanduanGuide :roles="rolesFor(role)" :own-role="role" tone="dashboard" />
</template>

<script setup>
import { computed } from 'vue'
import PanduanGuide from '@/components/panduan/PanduanGuide.vue'
import { useAuthStore } from '@/stores/auth'
import { rolesFor } from '@/content/panduan'

defineOptions({ name: 'PanduanDashboard' })

const authStore = useAuthStore()
const role = computed(() => {
  const r = authStore.user?.role
  if (r === 'admin') return 'admin'
  if (r === 'operator_ypay') return 'operator_ypay'
  return 'guru'
})
</script>
