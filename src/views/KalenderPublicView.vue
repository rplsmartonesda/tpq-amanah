<template>
  <div class="min-h-screen font-sans lp flex flex-col !bg-[#03291d] kal-pub-shell">
    <NavbarComponent class="no-print" />

    <!-- Symmetrical Emerald Header Band matching Dokumentasi (/dokumentasi) -->
    <section class="relative overflow-hidden lp-emerald lp-on-dark pt-28 pb-16 sm:pt-32 sm:pb-20 isolate no-print">
      <div class="kal-hero-khatam" aria-hidden="true"></div>
      <svg
        class="kal-hero-mihrab"
        viewBox="0 0 640 360"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="kal-mihrab-stroke" x1="0" y1="0" x2="0" y2="360" gradientUnits="userSpaceOnUse">
            <stop offset="0" stop-color="#fde68a" stop-opacity="0.38" />
            <stop offset="0.65" stop-color="#fcd34d" stop-opacity="0.14" />
            <stop offset="1" stop-color="#fcd34d" stop-opacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M52 360 V192 C52 104 166 44 320 14 C474 44 588 104 588 192 V360"
          stroke="url(#kal-mihrab-stroke)"
          stroke-width="1.4"
        />
        <path
          d="M78 360 V198 C78 118 182 64 320 36 C458 64 562 118 562 198 V360"
          stroke="url(#kal-mihrab-stroke)"
          stroke-width="0.9"
          stroke-dasharray="3 5"
        />
        <g transform="translate(320 14)" stroke="#fde68a" stroke-opacity="0.45" stroke-width="1" fill="#fcd34d" fill-opacity="0.14">
          <path d="M0 -11 L11 0 L0 11 L-11 0 Z" />
          <path d="M-7.8 -7.8 H7.8 V7.8 H-7.8 Z" />
        </g>
      </svg>

      <div class="relative z-10 lp-wrap lp-page-rise">
        <nav aria-label="Breadcrumb" class="flex items-center justify-center gap-2 mb-5 text-xs sm:text-sm font-medium text-emerald-100/80">
          <router-link to="/" class="transition-colors hover:text-amber-300">
            Beranda
          </router-link>
          <span aria-hidden="true" class="text-amber-300/60">/</span>
          <span class="font-semibold text-amber-300" aria-current="page">Kalender TPQ</span>
        </nav>

        <div class="max-w-3xl mx-auto text-center">
          <OrnamentRule class="mb-4" />
          <h1 class="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl text-balance">
            Kalender TPQ {{ activeYear }}
          </h1>
          <p class="mt-4 text-sm leading-relaxed sm:text-base text-emerald-100/85 text-pretty">
            Acuan jadwal masuk aktif mengaji, pekan ujian kenaikan jilid serentak, kegiatan PHBI,
            pembagian pengampu kelas, dan hari libur resmi TPQ Amanah Sawotratap.
          </p>
        </div>

        <!-- Year Selector & Print Trigger inside Hero -->
        <div class="flex flex-wrap items-center justify-center gap-2.5 mt-7">
          <div
            class="inline-flex items-center gap-1 p-1 border rounded-full bg-white/10 border-amber-200/25 backdrop-blur-sm"
            role="group"
            aria-label="Pilih tahun kalender"
          >
            <button
              v-for="y in KALENDER_YEARS"
              :key="y"
              type="button"
              class="min-h-[38px] px-4 rounded-full text-sm font-bold transition-colors tabular-nums focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              :class="
                activeYear === y
                  ? 'bg-amber-300 text-slate-950 shadow-sm'
                  : 'text-emerald-50 hover:bg-white/15'
              "
              @click="activeYear = y"
            >
              {{ y }}
            </button>
          </div>

          <button
            type="button"
            class="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full text-sm font-bold border border-amber-200/35 bg-white/10 text-amber-100 hover:bg-white/20 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
            @click="triggerPrint"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            <span>Cetak A4</span>
          </button>
        </div>
      </div>

      <span class="lp-fringe-bottom" aria-hidden="true"></span>
    </section>

    <!-- Main Warm Ivory Canvas -->
    <main class="relative flex-1 py-8 lp-ivory sm:py-12 kal-pub-main">
      <div class="lp-wrap">
        <KalenderBoard
          mode="public"
          :year="activeYear"
          hide-page-header
          @update:year="activeYear = $event"
        />

        <!-- Helpful CTA Band matching Dokumentasi -->
        <div class="p-6 mt-12 text-center lp-dark-panel sm:p-10 no-print">
          <h2 class="text-xl font-extrabold text-white sm:text-2xl text-balance">
            Pantau Kehadiran &amp; Progres Mengaji Ananda dari HP
          </h2>
          <p class="max-w-xl mx-auto mt-2 text-sm leading-relaxed text-emerald-100/85">
            Wali santri dapat melihat absensi harian, Kartu Prestasi, rapor digital, serta ajukan izin langsung melalui Portal Wali Santri.
          </p>
          <div class="flex flex-col gap-3 mt-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
            <router-link to="/wali" class="w-full sm:w-auto lp-btn-gold">
              Buka Portal Wali &rarr;
            </router-link>
            <router-link to="/daftar" class="w-full sm:w-auto lp-btn-ghost">
              Daftar Santri Baru
            </router-link>
          </div>
        </div>
      </div>
    </main>

    <FooterComponent class="no-print" />
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from "vue";
import "@/styles/landing.css";
import NavbarComponent from "@/components/NavbarComponent.vue";
import FooterComponent from "@/components/FooterComponent.vue";
import OrnamentRule from "@/components/landing/OrnamentRule.vue";
import KalenderBoard from "@/components/kalender/KalenderBoard.vue";
import { useLenisScroll } from "@/composables/useLenisScroll";
import { applyPageSeo, SITE_URL } from "@/utils/seoMeta";
import { KALENDER_YEARS, defaultKalenderYear } from "@/utils/kalenderHelpers";

useLenisScroll();

const activeYear = ref(defaultKalenderYear());
let restoreSeo = null;

function triggerPrint() {
  window.print();
}

function updateSeo() {
  const title = `Kalender TPQ ${activeYear.value} | TPQ Amanah Sawotratap`;
  const description = `Kalender pendidikan, jadwal masuk aktif, pekan ujian kenaikan jilid, kegiatan PHBI, pembagian kelas asatidz, dan hari libur TPQ Amanah Sawotratap tahun ${activeYear.value}.`;
  restoreSeo = applyPageSeo({
    title,
    description,
    canonicalPath: "/kalender",
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Beranda", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Kalender TPQ", item: `${SITE_URL}/kalender` },
          ],
        },
        {
          "@type": "WebPage",
          name: title,
          description,
          url: `${SITE_URL}/kalender`,
          isPartOf: { "@id": `${SITE_URL}/#website` },
        },
      ],
    },
  });
}

watch(activeYear, () => updateSeo());

onMounted(() => updateSeo());
onBeforeUnmount(() => restoreSeo?.());
</script>

<style scoped>
.kal-hero-khatam {
  position: absolute;
  inset: 0;
  z-index: 0;
  background-image: linear-gradient(180deg, #03291d 0, #03291d 4px, rgba(3, 41, 29, 0) 110px), var(--lp-khatam-gold);
  background-size: 100% 100%, 64px 64px;
  background-position: center top;
  opacity: 0.14;
  -webkit-mask-image: radial-gradient(ellipse 72% 80% at 50% 35%, #000 0%, transparent 78%);
  mask-image: radial-gradient(ellipse 72% 80% at 50% 35%, #000 0%, transparent 78%);
  pointer-events: none;
}

.kal-hero-mihrab {
  position: absolute;
  left: 50%;
  top: 4.5rem;
  transform: translateX(-50%);
  width: min(94vw, 44rem);
  height: auto;
  z-index: 0;
  pointer-events: none;
}

@media print {
  .no-print {
    display: none !important;
  }
  .kal-pub-shell {
    background: #fff !important;
  }
  .kal-pub-main {
    background: #fff !important;
    padding: 0 !important;
  }
}
</style>
