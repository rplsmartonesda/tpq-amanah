<template>
  <div class="kal-dash-page">
    <KalenderBoard mode="staff" />
  </div>
</template>

<script setup>
import KalenderBoard from "@/components/kalender/KalenderBoard.vue";

defineOptions({ name: "KalenderDashboardView" });
</script>

<style scoped>
.kal-dash-page {
  max-width: 1180px;
  margin-inline: auto;
  padding-bottom: 2rem;
}
</style>
