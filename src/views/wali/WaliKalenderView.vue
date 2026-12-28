<template>
  <div class="kal-wali-page">
    <header class="kal-wali-top no-print">
      <router-link to="/wali" class="kal-wali-back">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        <span>Kembali ke Beranda</span>
      </router-link>
    </header>

    <KalenderBoard mode="wali" />
  </div>
</template>

<script setup>
import KalenderBoard from "@/components/kalender/KalenderBoard.vue";
</script>

<style scoped>
.kal-wali-page {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding-bottom: 1.5rem;
}

.kal-wali-back {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.86rem;
  font-weight: 700;
  color: #065f46;
  text-decoration: none;
}

.kal-wali-back:hover {
  text-decoration: underline;
}

@media print {
  .no-print {
    display: none !important;
  }
}
</style>
