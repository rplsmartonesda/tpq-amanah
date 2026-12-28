<template>
  <div class="min-h-screen font-sans lp">
    <NavbarComponent />

    <!-- ================================================================= -->
    <!-- 1. HERO: one centre axis, bismillah to seal. The artwork sits in a  -->
    <!-- mihrab niche (gold arch) under a slowly turning star halo.          -->
    <!-- ================================================================= -->
    <section
      id="beranda"
      ref="heroRef"
      class="relative overflow-hidden text-white hero isolate pt-28 sm:pt-32 lg:pt-36"
    >
      <div class="absolute inset-0 hero-ground -z-10" aria-hidden="true"></div>
      <div class="absolute inset-0 hero-khatam -z-10" aria-hidden="true"></div>

      <!-- Headline block -->
      <div
        class="relative flex flex-col items-center max-w-6xl px-4 mx-auto text-center sm:px-6 lg:px-8"
      >
        <p
          lang="ar"
          dir="rtl"
          class="hero-rise font-arabic text-[2rem] leading-[1.5] sm:text-4xl lg:text-5xl text-amber-300 select-none"
          style="--d: 0ms"
        >
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </p>

        <!-- Ornamental rule: line, eight-point star, line -->
        <svg
          class="w-56 h-4 mt-3 hero-rise text-amber-300"
          style="--d: 80ms"
          viewBox="0 0 224 16"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="hero-rule-l"
              x1="0"
              y1="0"
              x2="92"
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stop-color="#fcd34d" stop-opacity="0" />
              <stop offset="1" stop-color="#fcd34d" stop-opacity="0.9" />
            </linearGradient>
            <linearGradient
              id="hero-rule-r"
              x1="132"
              y1="0"
              x2="224"
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stop-color="#fcd34d" stop-opacity="0.9" />
              <stop offset="1" stop-color="#fcd34d" stop-opacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 8H92" stroke="url(#hero-rule-l)" stroke-width="1" />
          <path d="M132 8H224" stroke="url(#hero-rule-r)" stroke-width="1" />
          <path
            d="M119.00 8.00 L112.00 15.00 L105.00 8.00 L112.00 1.00 Z"
            fill="currentColor"
          />
          <path
            d="M116.95 12.95 L107.05 12.95 L107.05 3.05 L116.95 3.05 Z"
            fill="currentColor"
          />
        </svg>

        <h1
          class="hero-rise mt-6 font-extrabold tracking-tight text-balance leading-[1.08] text-[clamp(2.1rem,1.1rem+4.4vw,4rem)]"
          style="--d: 140ms"
        >
          Belajar Al-Qur'an dengan Tartil
          <span class="block text-amber-300">di TPQ Amanah Sawotratap</span>
        </h1>

        <p
          class="hero-rise mt-6 max-w-[42rem] text-base leading-relaxed text-balance sm:text-lg text-emerald-100/90"
          style="--d: 220ms"
        >
          Anak usia 4 tahun sampai SMA belajar membaca Al-Qur'an dengan
          <strong class="font-semibold text-white whitespace-nowrap"
            >Metode At-Tartil 6 Jilid</strong
          >. Bacaan setiap anak disimak satu per satu oleh ustadz dan ustadzah
          yang sabar. Kelas Senin sampai Jumat, pilih sesi sore atau ba'da
          Maghrib.
        </p>

        <!-- Actions -->
        <div
          class="flex flex-col items-stretch w-full max-w-sm gap-3 mt-8 hero-rise sm:w-auto sm:max-w-none sm:flex-row sm:items-center"
          style="--d: 300ms"
        >
          <router-link
            to="/daftar"
            class="hero-cta group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-base font-bold text-slate-950 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-200 rounded-xl shadow-[0_14px_30px_-10px_rgba(251,191,36,0.6)] hover:shadow-[0_18px_34px_-10px_rgba(251,191,36,0.75)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-200"
          >
            <span>Daftar Santri Baru</span>
            <svg
              class="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.5"
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              />
            </svg>
          </router-link>

          <a
            :href="contactElla.waLink"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-base font-semibold text-white rounded-xl border border-amber-200/40 bg-white/5 hover:bg-white/10 hover:border-amber-200/70 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-200"
          >
            <svg
              class="w-5 h-5 text-emerald-300 shrink-0"
              fill="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"
              />
            </svg>
            <span>Tanya via WhatsApp</span>
          </a>
        </div>

        <p
          class="hero-rise mt-5 flex flex-col items-center gap-0.5 text-sm text-emerald-200/90"
          style="--d: 360ms"
        >
          <span
            class="inline-flex items-center gap-2 font-medium text-white/95"
          >
            <span
              class="w-2 h-2 rounded-full bg-amber-400 motion-safe:animate-pulse"
              aria-hidden="true"
            ></span>
            Penerimaan Santri Baru &middot; Sawotratap, Sidoarjo
          </span>
          <span
            >Daftar online sekitar 5 menit dari HP. Tanpa biaya formulir.</span
          >
        </p>
      </div>

      <!-- Mihrab: the artwork in its niche -->
      <figure class="hero-mihrab relative mx-auto mt-10 w-[min(86vw,27rem)]">
        <!-- star halo -->
        <div class="pointer-events-none hero-halo-wrap" aria-hidden="true">
          <svg
            class="block w-full h-auto hero-halo"
            viewBox="-100 -100 200 200"
            fill="none"
            stroke="#fcd34d"
            stroke-width="0.5"
            stroke-opacity="0.38"
          >
            <circle r="97" />
            <circle
              r="93"
              stroke-dasharray="0.6 4"
              stroke-linecap="round"
              stroke-opacity="0.55"
            />
            <path d="M86.00 0.00 L0.00 86.00 L-86.00 0.00 L-0.00 -86.00 Z" />
            <path
              d="M60.81 60.81 L-60.81 60.81 L-60.81 -60.81 L60.81 -60.81 Z"
            />
            <path
              d="M59.13 24.49 L-24.49 59.13 L-59.13 -24.49 L24.49 -59.13 Z"
            />
            <path
              d="M24.49 59.13 L-59.13 24.49 L-24.49 -59.13 L59.13 -24.49 Z"
            />
            <path d="M44.00 0.00 L0.00 44.00 L-44.00 0.00 L-0.00 -44.00 Z" />
            <path
              d="M31.11 31.11 L-31.11 31.11 L-31.11 -31.11 L31.11 -31.11 Z"
            />
          </svg>
        </div>

        <!-- arch -->
        <svg
          class="relative block w-full h-auto"
          viewBox="0 -16 480 592"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="hero-arch-stroke"
              x1="0"
              y1="0"
              x2="0"
              y2="576"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stop-color="#fde68a" stop-opacity="0.95" />
              <stop offset="0.7" stop-color="#fcd34d" stop-opacity="0.55" />
              <stop offset="1" stop-color="#fcd34d" stop-opacity="0" />
            </linearGradient>
            <radialGradient
              id="hero-niche-fill"
              cx="240"
              cy="330"
              r="300"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stop-color="#fbbf24" stop-opacity="0.26" />
              <stop offset="0.55" stop-color="#10b981" stop-opacity="0.12" />
              <stop offset="1" stop-color="#022c1e" stop-opacity="0.35" />
            </radialGradient>
          </defs>
          <path
            class="hero-niche-in"
            d="M36 576 V266 C36 144 128 70 240 28 C352 70 444 144 444 266 V576 Z"
            fill="url(#hero-niche-fill)"
          />
          <path
            class="hero-draw"
            pathLength="1"
            d="M18 576 V262 C18 132 118 52 240 8 C362 52 462 132 462 262 V576"
            stroke="url(#hero-arch-stroke)"
            stroke-width="2"
          />
          <path
            class="hero-draw hero-draw-2"
            pathLength="1"
            d="M36 576 V266 C36 144 128 70 240 28 C352 70 444 144 444 266 V576"
            stroke="url(#hero-arch-stroke)"
            stroke-width="1"
          />
          <path
            class="hero-niche-in"
            d="M240 -12 L247 -4 L240 4 L233 -4 Z"
            fill="#fde68a"
          />
        </svg>

        <img
          src="/hero-blended-1.webp"
          alt="Santri mengaji riang bersama ustadzah di TPQ Amanah"
          width="480"
          height="480"
          fetchpriority="high"
          class="hero-img-in absolute bottom-0 left-0 w-full h-auto select-none pointer-events-none drop-shadow-[0_22px_34px_rgba(0,0,0,0.45)]"
        />
        <div class="hero-threshold" aria-hidden="true"></div>
      </figure>

      <!-- Below the niche: hadith, facts, registration seal -->
      <div
        class="relative flex flex-col items-center max-w-3xl px-4 pb-20 mx-auto mt-12 text-center sm:px-6 sm:pb-24 lg:pb-28"
      >
        <blockquote class="max-w-xl">
          <p class="text-lg italic leading-snug sm:text-xl text-amber-100">
            &ldquo;Sebaik-baik kalian adalah yang mempelajari Al-Qur'an dan
            mengajarkannya.&rdquo;
          </p>
          <footer class="mt-2 text-sm text-emerald-200/85">
            (HR. Bukhari No. 5027)
          </footer>
        </blockquote>

        <ul
          class="flex flex-col items-center justify-center mt-8 text-sm font-medium gap-y-1.5 sm:flex-row sm:flex-wrap sm:gap-x-4 text-emerald-100/90"
        >
          <li>6 Jilid Metode At-Tartil</li>
          <li class="hidden text-amber-300 sm:block" aria-hidden="true">
            <svg class="w-2.5 h-2.5" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 0 L16 8 L8 16 L0 8 Z" />
            </svg>
          </li>
          <li>2 Sesi: Sore &amp; Ba'da Maghrib</li>
          <li class="hidden text-amber-300 sm:block" aria-hidden="true">
            <svg class="w-2.5 h-2.5" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 0 L16 8 L8 16 L0 8 Z" />
            </svg>
          </li>
          <li>10+ Tahun Amanah Membina</li>
        </ul>

        <!-- Official registration: the number comes from the Tanda Daftar LPQ issued by Kemenag Sidoarjo -->
        <p
          class="flex flex-col items-center justify-center max-w-md gap-2.5 mt-6 text-sm leading-relaxed text-center text-balance sm:max-w-2xl sm:flex-row sm:gap-2 sm:mt-5 text-emerald-100/90"
        >
          <span
            class="inline-flex items-center justify-center w-11 h-11 rounded-full bg-amber-300/10 border border-amber-300/30 shadow-[0_0_20px_rgba(252,211,77,0.12)] sm:w-auto sm:h-auto sm:bg-transparent sm:border-0 sm:shadow-none shrink-0"
            aria-hidden="true"
          >
            <svg
              class="w-6 h-6 sm:w-5 sm:h-5 text-amber-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            </svg>
          </span>
          <span
            >Terdaftar resmi di Kementerian Agama Kabupaten Sidoarjo &middot;
            <span class="font-semibold text-white whitespace-nowrap"
              >NSPQ 411235151939</span
            ></span
          >
        </p>
      </div>

      <div class="lp-fringe-bottom" aria-hidden="true"></div>
    </section>

    <!-- ================================================================= -->
    <!-- 2. TRUST STRIP: four facts on one line, divided by gold hairlines  -->
    <!-- ================================================================= -->
    <section
      aria-labelledby="ringkasan-keunggulan"
      class="lp-section lp-ivory relative z-20 !pt-10 !pb-12 lg:!pt-14 lg:!pb-16"
    >
      <h2 id="ringkasan-keunggulan" class="sr-only">
        Ringkasan keunggulan TPQ Amanah
      </h2>
      <div class="lp-wrap">
        <ul
          class="grid max-w-6xl mx-auto gap-y-9 sm:grid-cols-2 lg:grid-cols-4 lg:gap-y-0 lg:divide-x lg:divide-amber-700/15"
        >
          <li class="flex flex-col items-center px-6 text-center">
            <StarBadge
              ><svg
                class="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                /></svg
            ></StarBadge>
            <h3 class="mt-4 text-base font-bold leading-snug lp-ink">
              Belajar Bertahap, 6 Jilid
            </h3>
            <p class="mt-1.5 text-sm leading-relaxed lp-body">
              Dari mengenal huruf hijaiyah sampai siap membaca mushaf, satu
              jilid demi satu jilid.
            </p>
          </li>
          <li class="flex flex-col items-center px-6 text-center">
            <StarBadge
              ><svg
                class="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"
                /></svg
            ></StarBadge>
            <h3 class="mt-4 text-base font-bold leading-snug lp-ink">
              Guru yang Sabar
            </h3>
            <p class="mt-1.5 text-sm leading-relaxed lp-body">
              Anak dibimbing tanpa bentakan dan tanpa tes yang menegangkan.
            </p>
          </li>
          <li class="flex flex-col items-center px-6 text-center">
            <StarBadge
              ><svg
                class="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                /></svg
            ></StarBadge>
            <h3 class="mt-4 text-base font-bold leading-snug lp-ink">
              Perkembangan Bisa Dipantau
            </h3>
            <p class="mt-1.5 text-sm leading-relaxed lp-body">
              Kehadiran, halaman bacaan terakhir, dan izin/sakit terpantau dari
              HP lewat Portal Wali &amp; E-Kitab.
            </p>
          </li>
          <li class="flex flex-col items-center px-6 text-center">
            <StarBadge
              ><svg
                class="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                /></svg
            ></StarBadge>
            <h3 class="mt-4 text-base font-bold leading-snug lp-ink">
              Mudah Dikunjungi
            </h3>
            <p class="mt-1.5 text-sm leading-relaxed lp-body">
              Jl. Kertanegara No. 20, Sawotratap, Gedangan, Sidoarjo.
            </p>
          </li>
        </ul>
      </div>
    </section>

    <!-- ================================================================= -->
    <!-- 3. PENDAFTARAN: four steps on the left, the mihrab panel (sesi, biaya, the button) on the right -->
    <!-- ================================================================= -->
    <section
      id="pendaftaran"
      ref="registrationRef"
      class="lp-section lp-ivory scroll-mt-28 !pt-12 lg:!pt-16"
    >
      <div class="lp-wrap">
        <SectionHeading title="Daftar Santri Baru, Langsung dari HP">
          Tanpa antre dan tanpa membuat akun: cukup
          <strong class="font-semibold lp-ink">nomor WhatsApp</strong>
          Bapak/Ibu. Tidak ada tes yang menggugurkan, ananda ditempatkan di
          jilid yang sesuai dengan kesiapannya.
        </SectionHeading>

        <div class="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          <!-- Steps -->
          <div class="flex flex-col p-6 lp-card sm:p-10 lg:col-span-7">
            <div
              class="flex flex-col gap-3 pb-6 mb-8 border-b sm:flex-row sm:items-center sm:justify-between border-amber-700/15"
            >
              <div>
                <h3 class="text-xl font-bold sm:text-2xl lp-ink">
                  Alur pendaftaran
                </h3>
                <p class="text-sm lp-body mt-0.5">
                  Dari mengisi formulir sampai mulai mengaji
                </p>
              </div>
              <span
                class="self-start px-3.5 py-1.5 text-xs font-bold whitespace-nowrap border rounded-full sm:self-auto border-amber-700/35 text-amber-800 bg-amber-50"
              >
                Formulir &plusmn; 5 menit
              </span>
            </div>

            <ol class="space-y-8">
              <li
                v-for="(s, i) in registrationSteps"
                :key="s.title"
                class="relative pl-[4.5rem]"
              >
                <StarBadge class="!absolute left-0 top-0">{{
                  i + 1
                }}</StarBadge>
                <span
                  v-if="i < registrationSteps.length - 1"
                  class="absolute left-[1.625rem] top-[3.5rem] -bottom-8 w-px bg-gradient-to-b from-amber-700/50 to-amber-700/10"
                  aria-hidden="true"
                ></span>
                <p
                  class="mb-0.5 text-xs font-bold tracking-wide uppercase text-amber-700"
                >
                  {{ s.who }}
                </p>
                <h4 class="mb-1 text-base font-bold sm:text-lg lp-ink">
                  {{ s.title }}
                </h4>
                <p class="text-sm leading-relaxed lp-body">{{ s.text }}</p>
              </li>
            </ol>

            <!-- what to have at hand, so nobody stops halfway -->
            <div
              class="p-5 border mt-9 rounded-2xl bg-emerald-50/70 border-emerald-900/10"
            >
              <p class="mb-3 text-sm font-bold lp-ink">
                Siapkan sebelum mengisi:
              </p>
              <ul class="grid gap-2 text-sm sm:grid-cols-2 lp-body">
                <li
                  v-for="item in registrationNeeds"
                  :key="item"
                  class="flex items-start gap-2"
                >
                  <svg
                    class="w-4 h-4 mt-0.5 shrink-0 text-emerald-700"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="3"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>{{ item }}</span>
                </li>
              </ul>
              <p class="mt-3 text-xs lp-body">
                NIK ananda dan nomor KK diminta nanti, setelah ananda diterima.
              </p>
            </div>

            <div
              class="flex flex-wrap items-center justify-between pt-6 mt-auto text-sm border-t gap-x-4 gap-y-2 border-amber-700/15 lp-body lg:mt-8"
            >
              <span
                class="inline-flex items-center gap-2 font-semibold text-emerald-800"
              >
                <i class="lp-diamond text-amber-600"></i>
                Terbuka untuk usia 4 tahun sampai SMA
              </span>
              <span>Kelas berjalan Senin sampai Jumat</span>
            </div>
          </div>

          <!-- Hub: mihrab-topped panel -->
          <div
            class="flex flex-col px-5 pt-16 pb-7 lp-dark-panel rounded-t-[9rem] sm:rounded-t-[14rem] sm:pt-24 sm:px-9 sm:pb-9 lg:col-span-5"
          >
            <div class="text-center">
              <span
                class="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold border rounded-full whitespace-nowrap border-amber-200/40 text-amber-100 bg-white/5"
              >
                <span
                  class="w-2 h-2 rounded-full bg-emerald-400 motion-safe:animate-pulse"
                  aria-hidden="true"
                ></span>
                Pendaftaran Dibuka
              </span>
              <h3
                class="mt-5 mb-2 text-2xl font-bold leading-tight tracking-tight text-white sm:text-[1.7rem] text-balance"
              >
                Formulir Pendaftaran Online
              </h3>
              <p class="mb-6 text-sm leading-relaxed text-emerald-100/85">
                Bisa diisi kapan saja, disimpan, dan dilanjutkan nanti. Status
                pendaftaran juga bisa dicek dari HP.
              </p>
            </div>

            <!-- the two sesi -->
            <p
              class="mb-2 text-xs font-bold tracking-wider uppercase text-amber-300"
            >
              Pilihan sesi
            </p>
            <div class="grid grid-cols-2 gap-2 mb-6">
              <div
                v-for="s in sessions"
                :key="s.name"
                class="p-3 border rounded-xl border-white/15 bg-white/5"
              >
                <p class="text-sm font-bold text-white">{{ s.name }}</p>
                <p class="text-xs font-semibold text-amber-200 tabular-nums">
                  {{ s.time }}
                </p>
                <p class="mt-1 text-xs leading-snug text-emerald-100/75">
                  {{ s.note }}
                </p>
              </div>
            </div>

            <!-- fees, as in the TPQ's terms -->
            <p
              class="mb-2 text-xs font-bold tracking-wider uppercase text-amber-300"
            >
              Rincian biaya
            </p>
            <ul class="mb-2 text-sm">
              <li
                v-for="f in fees"
                :key="f.label"
                class="flex items-baseline justify-between gap-3 py-2 border-b border-white/10"
              >
                <span class="text-emerald-50"
                  >{{ f.label }}
                  <span class="text-xs text-emerald-200/70">{{
                    f.note
                  }}</span></span
                >
                <strong class="font-bold text-white tabular-nums">{{
                  f.amount
                }}</strong>
              </li>
            </ul>
            <p class="text-xs mb-7 text-emerald-200/80">
              Mengisi formulir gratis. Pembayaran setelah ananda diterima.
            </p>

            <div class="pt-6 mt-auto space-y-4 border-t border-amber-200/20">
              <router-link to="/daftar" class="w-full lp-btn-gold">
                <span>Daftar Sekarang</span>
              </router-link>
              <p class="text-xs text-center text-emerald-100/80">
                Sudah mendaftar?
                <router-link
                  to="/wali"
                  class="font-bold underline text-amber-200 underline-offset-2 hover:text-amber-100"
                  >Cek status pendaftaran</router-link
                >
              </p>

              <div>
                <div
                  class="flex flex-wrap items-center justify-between mb-2.5 text-xs gap-x-3 gap-y-0.5"
                >
                  <span class="text-white/80">Butuh bantuan mengisi?</span>
                  <span class="font-bold text-amber-300"
                    >Koordinator pendaftaran</span
                  >
                </div>
                <div class="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
                  <a
                    :href="contactElla.waLink"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="lp-btn-ghost !text-xs !px-3 leading-tight"
                  >
                    WA Ustadzah Ella
                  </a>
                  <a
                    :href="contactRiski.waLink"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="lp-btn-ghost !text-xs !px-3 leading-tight"
                  >
                    WA Ustadz Riski
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================= -->
    <!-- 4. KEUNGGULAN: an arcade of four niches on an emerald band         -->
    <!-- ================================================================= -->
    <section
      id="keunggulan"
      class="lp-section lp-emerald lp-on-dark scroll-mt-28"
    >
      <span class="lp-fringe-top" aria-hidden="true"></span>
      <div class="lp-wrap">
        <SectionHeading
          dark
          title="Mengapa Mempercayakan Buah Hati di TPQ AMANAH?"
        >
          Orang tua biasanya ingin tahu tiga hal: bagaimana anak belajar, siapa
          yang membimbing, dan bagaimana perkembangannya bisa dipantau. Inilah
          yang kami kerjakan di setiap pertemuan.
        </SectionHeading>

        <div class="grid gap-6 pb-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          <article class="lp-niche">
            <StarBadge gold class="mb-5"
              ><svg
                class="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                /></svg
            ></StarBadge>
            <h3 class="mb-2 text-lg font-bold text-white">
              Metode At-Tartil 6 Jilid
            </h3>
            <p class="text-sm leading-relaxed text-emerald-100/80">
              Anak belajar bertahap: mulai dari huruf hijaiyah dan makhraj,
              kaidah tajwid, sampai membaca Al-Qur'an dengan tartil. Santri
              ditempatkan sesuai kesiapan membaca, bukan hanya usia.
            </p>
            <span
              class="inline-flex items-center gap-2 pt-5 mt-auto text-xs font-bold text-amber-300"
            >
              <i class="lp-diamond"></i>Kurikulum At-Tartil
            </span>
          </article>

          <article class="lp-niche">
            <StarBadge gold class="mb-5"
              ><svg
                class="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                /></svg
            ></StarBadge>
            <h3 class="mb-2 text-lg font-bold text-white">
              Pendidik Sabar &amp; Penuh Kasih
            </h3>
            <p class="text-sm leading-relaxed text-emerald-100/80">
              Ustadz dan ustadzah mendampingi tiap santri sesuai karakternya
              dengan pendekatan positif, tanpa bentakan.
            </p>
            <span
              class="inline-flex items-center gap-2 pt-5 mt-auto text-xs font-bold text-amber-300"
            >
              <i class="lp-diamond"></i>Bimbingan Hati ke Hati
            </span>
          </article>

          <article class="lp-niche">
            <StarBadge gold class="mb-5"
              ><svg
                class="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                /></svg
            ></StarBadge>
            <h3 class="mb-2 text-lg font-bold text-white">
              Adab &amp; Praktik Ibadah
            </h3>
            <p class="text-sm leading-relaxed text-emerald-100/80">
              Santri dibiasakan berwudhu dan shalat dengan tertib, menghafal doa
              harian, serta bersikap santun kepada orang tua dan guru.
            </p>
            <span
              class="inline-flex items-center gap-2 pt-5 mt-auto text-xs font-bold text-amber-300"
            >
              <i class="lp-diamond"></i>Akhlakul Karimah
            </span>
          </article>

          <article class="lp-niche">
            <StarBadge gold class="mb-5"
              ><svg
                class="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                /></svg
            ></StarBadge>
            <h3 class="mb-2 text-lg font-bold text-white">
              Portal Wali &amp; Digital Terpadu
            </h3>
            <p class="text-sm leading-relaxed text-emerald-100/80">
              Kehadiran harian, halaman bacaan terakhir, rapor, dan izin/sakit
              bisa dipantau langsung dari HP orang tua, lengkap dengan E-Kitab
              &amp; kabar WhatsApp otomatis.
            </p>
            <span
              class="inline-flex items-center gap-2 pt-5 mt-auto text-xs font-bold text-amber-300"
            >
              <i class="lp-diamond"></i>Amanah &amp; Terukur
            </span>
          </article>
        </div>

        <!-- Interactive Portal Wali Santri preview -->
        <WaliPortalShowcase />
      </div>
      <span class="lp-fringe-bottom" aria-hidden="true"></span>
    </section>

    <!-- ================================================================= -->
    <!-- 5. PROGRAM: six jilid as one path, zig-zagging around the centre   -->
    <!-- ================================================================= -->
    <section
      id="program"
      aria-label="Program Unggulan TPQ Amanah"
      class="lp-section lp-ivory scroll-mt-28"
    >
      <div class="lp-wrap">
        <SectionHeading title="Tahapan Kurikulum 6 Jilid At-Tartil">
          Enam jilid disusun berjenjang: dari mengenal huruf hijaiyah sampai
          siap membaca mushaf Al-Qur'an dengan tartil. Tiap jilid punya target
          yang jelas, jadi orang tua tahu apa yang sedang dipelajari anak.
        </SectionHeading>

        <ol class="mb-16 lp-journey">
          <li class="lp-reveal">
            <StarBadge class="lp-node">1</StarBadge>
            <article class="p-6 lp-card lp-lift sm:p-7 lp-journey-card">
              <div class="flex items-baseline justify-between gap-3 mb-3">
                <span class="text-sm font-extrabold lp-ink">Jilid 1</span>
                <span class="text-xs font-semibold text-amber-800"
                  >Dasar Hijaiyah</span
                >
              </div>
              <h3 class="mb-2 text-lg font-bold lp-ink">
                Huruf Tunggal Hijaiyah &amp; Fathah
              </h3>
              <p class="text-sm leading-relaxed lp-body">
                Mengenal dan melafalkan huruf hijaiyah alif sampai ya' dengan
                tepat sesuai makharijul huruf serta pelafalan harakat fathah
                secara tegas dan tidak tergesa-gesa.
              </p>
              <p
                class="flex items-start gap-2 pt-3.5 mt-5 text-sm font-semibold border-t border-amber-700/15 text-emerald-800"
              >
                <i class="lp-diamond mt-1.5 text-amber-600"></i>
                Target: Fasih membedakan bentuk &amp; bunyi huruf tunggal
              </p>
            </article>
            <JilidDemoStage :jilid="1" class="lp-journey-stage" />
          </li>

          <li class="lp-reveal">
            <StarBadge class="lp-node">2</StarBadge>
            <article class="p-6 lp-card lp-lift sm:p-7 lp-journey-card">
              <div class="flex items-baseline justify-between gap-3 mb-3">
                <span class="text-sm font-extrabold lp-ink">Jilid 2</span>
                <span class="text-xs font-semibold text-amber-800"
                  >Rangkaian Huruf</span
                >
              </div>
              <h3 class="mb-2 text-lg font-bold lp-ink">
                Huruf Sambung &amp; Kasrah/Dhammah
              </h3>
              <p class="text-sm leading-relaxed lp-body">
                Memahami perubahan bentuk huruf saat berada di awal, tengah, dan
                akhir kata serta melafalkan harakat kasrah (-i) dan dhammah (-u)
                secara presisi.
              </p>
              <p
                class="flex items-start gap-2 pt-3.5 mt-5 text-sm font-semibold border-t border-amber-700/15 text-emerald-800"
              >
                <i class="lp-diamond mt-1.5 text-amber-600"></i>
                Target: Lancar membaca 3-4 huruf yang bersambung
              </p>
            </article>
            <JilidDemoStage :jilid="2" class="lp-journey-stage" />
          </li>

          <li class="lp-reveal">
            <StarBadge class="lp-node">3</StarBadge>
            <article class="p-6 lp-card lp-lift sm:p-7 lp-journey-card">
              <div class="flex items-baseline justify-between gap-3 mb-3">
                <span class="text-sm font-extrabold lp-ink">Jilid 3</span>
                <span class="text-xs font-semibold text-amber-800"
                  >Mad Thabi'i</span
                >
              </div>
              <h3 class="mb-2 text-lg font-bold lp-ink">
                Kaidah Mad &amp; Bacaan Panjang
              </h3>
              <p class="text-sm leading-relaxed lp-body">
                Menanamkan kepekaan ritme panjang-pendek bacaan (2 harakat)
                dengan bantuan alif, ya' sukun, dan wawu sukun, menghindari
                kesalahan memanjangkan bacaan pendek.
              </p>
              <p
                class="flex items-start gap-2 pt-3.5 mt-5 text-sm font-semibold border-t border-amber-700/15 text-emerald-800"
              >
                <i class="lp-diamond mt-1.5 text-amber-600"></i>
                Target: Konsistensi ayunan ketukan 2 harakat
              </p>
            </article>
            <JilidDemoStage :jilid="3" class="lp-journey-stage" />
          </li>

          <li class="lp-reveal">
            <StarBadge class="lp-node">4</StarBadge>
            <article class="p-6 lp-card lp-lift sm:p-7 lp-journey-card">
              <div class="flex items-baseline justify-between gap-3 mb-3">
                <span class="text-sm font-extrabold lp-ink">Jilid 4</span>
                <span class="text-xs font-semibold text-amber-800"
                  >Tanwin &amp; Sukun</span
                >
              </div>
              <h3 class="mb-2 text-lg font-bold lp-ink">
                Tanwin, Sukun, &amp; Kaidah Qolqolah
              </h3>
              <p class="text-sm leading-relaxed lp-body">
                Membaca tanda tanwin (an, in, un), mematikan huruf (sukun),
                serta memantulkan 5 huruf qolqolah (ba, jim, dal, tha, qaf)
                dengan pantulan jernih.
              </p>
              <p
                class="flex items-start gap-2 pt-3.5 mt-5 text-sm font-semibold border-t border-amber-700/15 text-emerald-800"
              >
                <i class="lp-diamond mt-1.5 text-amber-600"></i>
                Target: Penguasaan huruf mati &amp; qolqolah sempurna
              </p>
            </article>
            <JilidDemoStage :jilid="4" class="lp-journey-stage" />
          </li>

          <li class="lp-reveal">
            <StarBadge class="lp-node">5</StarBadge>
            <article class="p-6 lp-card lp-lift sm:p-7 lp-journey-card">
              <div class="flex items-baseline justify-between gap-3 mb-3">
                <span class="text-sm font-extrabold lp-ink">Jilid 5</span>
                <span class="text-xs font-semibold text-amber-800"
                  >Tajwid Aplikatif</span
                >
              </div>
              <h3 class="mb-2 text-lg font-bold lp-ink">
                Tasydid, Idgham, &amp; Dengung (Ghunnah)
              </h3>
              <p class="text-sm leading-relaxed lp-body">
                Menerapkan hukum bacaan tasydid, idgham bighunnah/bilaghunnah,
                ikhfa', dan iqlab secara alami melalui ketukan lagu tartil tanpa
                beban hafalan rumus rumit.
              </p>
              <p
                class="flex items-start gap-2 pt-3.5 mt-5 text-sm font-semibold border-t border-amber-700/15 text-emerald-800"
              >
                <i class="lp-diamond mt-1.5 text-amber-600"></i>
                Target: Kesempurnaan dengung (ghunnah) 2 harakat
              </p>
            </article>
            <JilidDemoStage :jilid="5" class="lp-journey-stage" />
          </li>

          <li class="lp-reveal">
            <StarBadge class="lp-node">6</StarBadge>
            <article class="p-6 lp-card lp-lift sm:p-7 lp-journey-card">
              <div class="flex items-baseline justify-between gap-3 mb-3">
                <span class="text-sm font-extrabold lp-ink">Jilid 6</span>
                <span class="text-xs font-semibold text-amber-800"
                  >Menuju Mushaf</span
                >
              </div>
              <h3 class="mb-2 text-lg font-bold lp-ink">
                Tanda Waqaf &amp; Ayat Gharibah
              </h3>
              <p class="text-sm leading-relaxed lp-body">
                Mengenal cara berhenti (waqaf), hukum mad wajib/jaiz, bacaan
                khusus (gharib), dan transisi membaca Al-Qur'an mushaf standar
                dengan tartil.
              </p>
              <p
                class="flex items-start gap-2 pt-3.5 mt-5 text-sm font-semibold border-t border-amber-700/15 text-emerald-800"
              >
                <i class="lp-diamond mt-1.5 text-amber-600"></i>
                Target: Siap masuk Al-Qur'an besar &amp; tahfidz
              </p>
            </article>
            <JilidDemoStage :jilid="6" class="lp-journey-stage" />
          </li>
        </ol>

        <!-- Complementary programs -->
        <div class="p-6 lp-dark-panel sm:p-10 lg:p-12">
          <div
            class="grid divide-y divide-amber-200/15 md:grid-cols-3 md:divide-y-0 md:divide-x"
          >
            <div
              class="flex flex-col items-center pb-7 text-center md:items-start md:text-left md:pb-0 md:px-8 md:first:pl-0"
            >
              <StarBadge gold class="mb-4">1</StarBadge>
              <h3 class="mb-1.5 text-lg font-bold text-white">
                Al-Qur'an &amp; Tahsin Lanjutan
              </h3>
              <p class="text-sm leading-relaxed text-emerald-100/80">
                Bimbingan membaca mushaf Al-Qur'an besar secara individual
                (sorogan) dengan pendalaman makhraj dan tartil bersanad.
              </p>
            </div>
            <div
              class="flex flex-col items-center py-7 text-center md:items-start md:text-left md:py-0 md:px-8"
            >
              <StarBadge gold class="mb-4">2</StarBadge>
              <h3 class="mb-1.5 text-lg font-bold text-white">
                Tahfidzul Qur'an (Juz 'Amma)
              </h3>
              <p class="text-sm leading-relaxed text-emerald-100/80">
                Hafalan surat-surat pendek Juz 30 dan ayat pilihan melalui
                metode sima'i dan muraja'ah rutin berjenjang.
              </p>
            </div>
            <div
              class="flex flex-col items-center pt-7 text-center md:items-start md:text-left md:pt-0 md:px-8 md:last:pr-0"
            >
              <StarBadge gold class="mb-4">3</StarBadge>
              <h3 class="mb-1.5 text-lg font-bold text-white">
                Praktik Shalat &amp; Doa Harian
              </h3>
              <p class="text-sm leading-relaxed text-emerald-100/80">
                Praktik langsung wudhu sempurna, shalat berjamaah, hafalan doa
                keseharian anak muslim, dan sirah keteladanan Nabi.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================= -->
    <!-- 6. E-KITAB: books standing on a shelf                              -->
    <!-- ================================================================= -->
    <section id="at-tartil" class="lp-section lp-paper scroll-mt-28">
      <div class="lp-wrap">
        <SectionHeading title="At-Tartil Digital: E-Kitab 6 Jilid">
          Buku At-Tartil Jilid 1 sampai 6 bisa dibuka lewat HP atau komputer.
          Orang tua dapat membuka halaman yang sama dengan yang dipelajari anak
          di TPQ, lalu mengulang bacaan bersama di rumah. Halamannya dibalik
          seperti buku sungguhan dan bisa diperbesar.
        </SectionHeading>

        <div
          class="grid grid-cols-2 gap-x-6 gap-y-14 sm:grid-cols-3 lg:grid-cols-6"
        >
          <div
            v-for="book in tartilBooks"
            :key="book.jilid"
            class="flex flex-col items-center text-center group"
          >
            <div class="at-tartil-book mx-auto max-w-[130px] w-full">
              <div
                class="at-tartil-spine"
                :style="{ background: book.spineBg }"
              ></div>
              <div class="at-tartil-cover bg-slate-100">
                <img
                  :src="book.coverImage"
                  :alt="'Cover Buku At-Tartil Jilid ' + book.jilid"
                  width="130"
                  height="185"
                  loading="lazy"
                  class="object-cover w-full h-full select-none rounded-r-md"
                />
              </div>
            </div>
            <div
              class="w-full max-w-[170px] mt-3 lp-board"
              aria-hidden="true"
            ></div>

            <h3 class="text-base font-bold lp-ink mb-0.5">
              Jilid {{ book.jilid }}
            </h3>
            <p class="flex-1 text-sm leading-snug lp-body">{{ book.desc }}</p>

            <a
              :href="`https://at-tartil.tpqamanahsawotratap.com/?jilid=${book.jilid}`"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="`Buka E-Kitab At-Tartil Jilid ${book.jilid}`"
              class="w-full max-w-[170px] mt-4 lp-btn-line"
            >
              <span>Baca Jilid {{ book.jilid }}</span> &rarr;
            </a>
          </div>
        </div>

        <div class="text-center mt-14">
          <a
            href="https://at-tartil.tpqamanahsawotratap.com/"
            target="_blank"
            rel="noopener noreferrer"
            class="px-7 lp-btn-gold"
          >
            <svg
              class="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
            <span>Buka At-Tartil Digital ↗</span>
          </a>
        </div>
      </div>
    </section>

    <!-- ================================================================= -->
    <!-- 7. RUTINITAS 90 MENIT: the session as a proportional bar          -->
    <!-- ================================================================= -->
    <section
      aria-labelledby="rutinitas-title"
      class="lp-section lp-emerald lp-on-dark scroll-mt-28"
    >
      <span class="lp-fringe-top" aria-hidden="true"></span>
      <div class="lp-wrap">
        <SectionHeading
          dark
          heading-id="rutinitas-title"
          title="Rutinitas 90 Menit Sesi Belajar yang Terarah"
        >
          Setiap pertemuan berdurasi 90 menit disusun secara terstruktur
          sehingga anak tidak hanya belajar membaca, tetapi juga melatih
          hafalan, konsentrasi, dan adab.
        </SectionHeading>

        <div class="max-w-6xl pb-6 mx-auto">
          <div
            class="lp-bar"
            role="group"
            aria-label="Pembagian 90 menit: pilih segmen untuk melihat rinciannya"
          >
            <button
              v-for="(seg, idx) in routineSegments"
              :key="seg.range"
              type="button"
              :style="{ flex: seg.minutes, background: seg.color }"
              :aria-pressed="activeRoutine === idx"
              :aria-label="`${seg.minutes} menit: ${seg.title}`"
              @click="activeRoutine = idx"
            >
              <span>{{ seg.minutes }}</span>
              <span class="hidden font-semibold sm:inline opacity-80">mnt</span>
            </button>
          </div>
          <p class="mt-2.5 text-xs text-center text-emerald-200/80">
            Ketuk segmen durasi di atas · Total 90 menit per pertemuan
          </p>

          <!-- Mobile focused detail card (< 640px) to keep mobile scroll crisp -->
          <div class="mt-6 sm:hidden lp-routine-card is-active">
            <p
              class="inline-flex items-center gap-2 mb-2 text-sm font-bold text-amber-300"
            >
              <i
                class="lp-diamond"
                :style="{ color: routineSegments[activeRoutine].color }"
              ></i>
              {{ routineSegments[activeRoutine].range }} ({{
                routineSegments[activeRoutine].minutes
              }}
              menit)
            </p>
            <h3 class="mb-2 text-lg font-bold text-white">
              {{ routineSegments[activeRoutine].title }}
            </h3>
            <p class="text-sm leading-relaxed text-emerald-100/85">
              {{ routineSegments[activeRoutine].desc }}
            </p>
            <div class="flex flex-wrap gap-1.5 mt-4">
              <button
                v-for="(seg, idx) in routineSegments"
                :key="`m-${seg.range}`"
                type="button"
                class="px-2.5 py-1.5 rounded-full text-xs font-bold border transition-colors"
                :class="
                  activeRoutine === idx
                    ? 'bg-amber-300/20 border-amber-300 text-amber-100'
                    : 'bg-white/5 border-white/15 text-emerald-100/75'
                "
                @click="activeRoutine = idx"
              >
                {{ seg.minutes }} mnt · {{ seg.short }}
              </button>
            </div>
          </div>

          <!-- Tablet & Desktop 4-column interactive grid (>= 640px) -->
          <div class="hidden gap-4 mt-8 sm:grid sm:grid-cols-2 lg:grid-cols-4">
            <button
              v-for="(seg, idx) in routineSegments"
              :key="`d-${seg.range}`"
              type="button"
              class="lp-routine-card"
              :class="{ 'is-active': activeRoutine === idx }"
              :aria-pressed="activeRoutine === idx"
              @click="activeRoutine = idx"
            >
              <p
                class="inline-flex items-center gap-2 mb-3 text-sm font-bold text-amber-300"
              >
                <i class="lp-diamond" :style="{ color: seg.color }"></i
                >{{ seg.range }}
              </p>
              <h3 class="mb-2 text-lg font-bold text-white">{{ seg.title }}</h3>
              <p class="text-sm leading-relaxed text-emerald-100/80">
                {{ seg.desc }}
              </p>
            </button>
          </div>
        </div>
      </div>
      <span class="lp-fringe-bottom" aria-hidden="true"></span>
    </section>

    <!-- ================================================================= -->
    <!-- 8. TENTANG KAMI & STATISTIK                                        -->
    <!-- ================================================================= -->
    <section id="tentang" class="lp-section lp-ivory scroll-mt-28">
      <div class="lp-wrap">
        <SectionHeading title="Dedikasi Dakwah &amp; Pendidikan di Sawotratap">
          TPQ Amanah berdiri di Dusun Tratap, Sawotratap, dengan satu tujuan:
          membantu anak-anak belajar membaca Al-Qur'an dengan benar dan tumbuh
          berakhlak mulia.
        </SectionHeading>

        <div class="grid items-stretch gap-8 mb-14 lg:grid-cols-12 lg:gap-10">
          <!-- History -->
          <div
            class="flex flex-col justify-between p-8 lp-card sm:p-10 lg:col-span-7"
          >
            <div>
              <div class="flex items-center gap-4 mb-7">
                <StarBadge
                  ><svg
                    class="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    /></svg
                ></StarBadge>
                <div>
                  <h3 class="text-xl font-bold lp-ink">
                    Sejarah &amp; Komitmen Pengabdian
                  </h3>
                  <p class="text-xs sm:text-sm lp-body">
                    Perjalanan khidmat dakwah Al-Qur'an di Sawotratap
                  </p>
                </div>
              </div>

              <div
                class="space-y-6 text-sm leading-relaxed lp-body sm:text-base"
              >
                <p>
                  {{ aboutContent.history || defaultAbout }}
                </p>
                <p>
                  Di TPQ Amanah, ketepatan pelafalan huruf (fashahah) dan
                  makhraj dilatih di setiap pertemuan. Di samping itu, santri
                  dikenalkan pada adab, doa harian, dan rasa cinta kepada
                  Al-Qur'an sejak usia dini.
                </p>
              </div>
            </div>

            <div
              class="flex flex-wrap items-center justify-between pt-5 mt-8 text-sm border-t gap-x-4 gap-y-2 border-amber-700/15 lp-body"
            >
              <span
                class="inline-flex items-center gap-2 font-semibold text-emerald-800"
              >
                <i class="lp-diamond text-amber-600"></i>
                10+ Tahun Mengabdi di Sawotratap
              </span>
              <span>Dusun Tratap, Kec. Gedangan, Kab. Sidoarjo</span>
            </div>
          </div>

          <!-- Visi & Misi -->
          <div class="flex flex-col gap-6 lg:col-span-5">
            <div class="p-7 lp-dark-panel sm:p-8">
              <div class="flex items-center gap-4 mb-4">
                <StarBadge gold
                  ><svg
                    class="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    /></svg
                ></StarBadge>
                <div>
                  <h3 class="text-lg font-bold text-white">Visi Lembaga</h3>
                  <p class="text-xs text-amber-300">Cita-Cita Utama</p>
                </div>
              </div>
              <p
                class="text-sm italic leading-relaxed sm:text-base text-emerald-50"
              >
                &ldquo;{{ aboutContent.vision }}&rdquo;
              </p>
            </div>

            <div class="flex-1 p-7 lp-card sm:p-8">
              <div class="flex items-center gap-4 mb-5">
                <StarBadge
                  ><svg
                    class="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    /></svg
                ></StarBadge>
                <div>
                  <h3 class="text-lg font-bold lp-ink">Misi TPQ Amanah</h3>
                  <p class="text-xs lp-body">Misi Pendidikan</p>
                </div>
              </div>

              <ul class="text-sm lp-check lp-body">
                <li v-for="(item, idx) in missionList" :key="idx">
                  <i class="lp-diamond"></i>
                  <span>{{ item }}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Counters -->
        <div ref="statsRef" class="p-5 lp-card sm:p-8 lg:p-10">
          <div
            class="grid grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-amber-700/15"
          >
            <div
              v-for="(stat, idx) in stats"
              :key="stat.label"
              class="px-3 py-5 text-center border-amber-700/15 lg:py-0 lg:border-0"
              :class="[
                idx < 2 ? 'border-b' : '',
                idx % 2 === 0 ? 'border-r' : '',
              ]"
            >
              <div
                class="mb-1 text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl lg:text-5xl lp-ink"
                :data-target="stat.rawValue"
              >
                {{ stat.displayValue }}
              </div>
              <div
                class="flex items-center justify-center gap-2 mb-2 text-amber-600"
                aria-hidden="true"
              >
                <i class="w-6 h-px bg-current"></i
                ><i class="lp-diamond !w-1.5 !h-1.5"></i
                ><i class="w-6 h-px bg-current"></i>
              </div>
              <div class="text-xs font-semibold lp-body sm:text-sm">
                {{ stat.label }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================= -->
    <!-- 8b. LEGALITAS (HIDDEN UNLESS ADMIN ENABLES IT)                    -->
    <!-- ================================================================= -->
    <LegalDocuments />

    <!-- ================================================================= -->
    <!-- 9. JADWAL: afternoon and night as a symmetrical pair               -->
    <!-- ================================================================= -->
    <section id="jadwal" class="lp-section lp-paper scroll-mt-28">
      <div class="lp-wrap">
        <SectionHeading title="Jadwal & Sesi Mengaji Santri">
          Dua pilihan waktu belajar fleksibel setiap hari Senin hingga Jumat,
          dapat disesuaikan dengan ritme sekolah formal putra-putri Anda.
        </SectionHeading>

        <div
          class="relative grid max-w-5xl gap-6 mx-auto md:grid-cols-2 md:gap-14"
        >
          <!-- centre axis between the two sessions -->
          <div
            class="absolute hidden w-px -ml-px inset-y-8 left-1/2 md:block bg-gradient-to-b from-transparent via-amber-700/40 to-transparent"
            aria-hidden="true"
          ></div>
          <div
            class="absolute left-1/2 top-1/2 hidden w-3 h-3 -ml-1.5 -mt-1.5 rotate-45 md:block bg-amber-600 ring-4 ring-white"
            aria-hidden="true"
          ></div>

          <!-- Sore -->
          <div
            class="flex flex-col justify-between p-8 lp-card lp-lift bg-gradient-to-b from-[#fff7e3] to-white"
          >
            <div>
              <div class="flex items-center justify-between gap-4 mb-6">
                <StarBadge
                  ><svg
                    class="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                    /></svg
                ></StarBadge>
                <span
                  class="px-3.5 py-1.5 text-xs font-bold border rounded-full border-amber-700/35 text-amber-900 bg-amber-100/70"
                >
                  Sesi 1 • Ba'da Ashar
                </span>
              </div>

              <h3 class="mb-1.5 text-2xl font-bold lp-ink">Sesi Sore</h3>
              <p class="mb-6 text-sm lp-body">
                Direkomendasikan untuk santri usia dini (PAUD/TK) &amp; siswa SD
                Kelas 1-4
              </p>

              <div class="mb-6 space-y-3.5">
                <div
                  class="flex items-center gap-3 py-3.5 border-y border-amber-700/20 text-amber-800"
                >
                  <svg
                    class="w-6 h-6 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span class="text-xl font-extrabold lp-ink"
                    >15:30 - 17:00 WIB</span
                  >
                </div>
                <div class="flex items-center gap-3 px-1 text-sm lp-body">
                  <svg
                    class="w-5 h-5 shrink-0 text-amber-700"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <span>Senin s/d Jumat (5 Hari Aktif)</span>
                </div>
              </div>
            </div>

            <p
              class="pt-4 text-sm font-medium border-t border-amber-700/15 text-amber-900"
            >
              Suasana ceria, segar, dan bersahabat sebelum waktu maghrib tiba.
            </p>
          </div>

          <!-- Malam -->
          <div class="flex flex-col justify-between p-8 lp-dark-panel">
            <div>
              <div class="flex items-center justify-between gap-4 mb-6">
                <StarBadge gold
                  ><svg
                    class="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                    /></svg
                ></StarBadge>
                <span
                  class="px-3.5 py-1.5 text-xs font-bold border rounded-full border-amber-200/40 text-amber-100 bg-white/5"
                >
                  Sesi 2 • Ba'da Maghrib
                </span>
              </div>

              <h3 class="mb-1.5 text-2xl font-bold text-white">Sesi Malam</h3>
              <p class="mb-6 text-sm text-emerald-100/80">
                Ideal untuk santri yang sekolah full-day, kelas lanjutan &amp;
                tahfidz
              </p>

              <div class="mb-6 space-y-3.5">
                <div
                  class="flex items-center gap-3 py-3.5 border-y border-amber-200/20 text-amber-300"
                >
                  <svg
                    class="w-6 h-6 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span class="text-xl font-extrabold text-white"
                    >18:00 - 19:30 WIB</span
                  >
                </div>
                <div
                  class="flex items-center gap-3 px-1 text-sm text-emerald-100/80"
                >
                  <svg
                    class="w-5 h-5 shrink-0 text-amber-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <span>Senin–Rabu &amp; Jumat: At-Tartil · Kamis Malam: Yasin &amp; Tahlil</span>
                </div>
              </div>
            </div>

            <p
              class="pt-4 text-sm font-medium border-t border-amber-200/20 text-emerald-100"
            >
              Suasana lebih hening, khusyuk, dan fokus untuk pendalaman ayat
              Al-Qur'an.
            </p>
          </div>
        </div>

        <!-- Interactive Session & Cost Helper -->
        <SessionRecommender :wa-link="contactElla.waLink" />

        <!-- Compact Kalender TPQ Preview & CTA -->
        <div
          class="p-6 mt-8 lp-card sm:p-7 bg-gradient-to-br from-white to-[#f4faf7]"
        >
          <div
            class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <h3 class="text-lg font-bold lp-ink">
                Kalender TPQ {{ kalenderPreviewYear }}
              </h3>
              <p class="mt-1 text-sm lp-body">
                Pantau jadwal masuk aktif, pekan ujian kenaikan jilid serentak,
                kegiatan PHBI, pembagian kelas asatidz, dan hari libur resmi TPQ
                Amanah.
              </p>
            </div>
            <router-link
              to="/kalender"
              class="shrink-0 lp-btn-gold !min-h-[42px] !px-5 !text-sm"
            >
              <span>Buka Kalender TPQ</span> &rarr;
            </router-link>
          </div>

          <div
            v-if="upcomingKalenderEvents.length"
            class="grid grid-cols-1 gap-3 pt-4 mt-4 border-t border-emerald-900/10 sm:grid-cols-3"
          >
            <router-link
              v-for="ev in upcomingKalenderEvents"
              :key="ev.id"
              to="/kalender"
              class="flex flex-col gap-1 p-3.5 transition-colors border rounded-xl border-emerald-900/10 bg-white hover:border-emerald-600/40"
            >
              <span
                class="text-xs font-bold text-emerald-800"
              >
                {{ ev.whenLabel }}
              </span>
              <span class="text-sm font-bold leading-snug lp-ink">
                {{ ev.title }}
              </span>
              <span class="text-xs text-slate-500">
                {{ ev.categoryLabel }}
              </span>
            </router-link>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================= -->
    <!-- 10. DEWAN ASATIDZ: portraits in arch frames                        -->
    <!-- ================================================================= -->
    <section
      id="pengajar"
      aria-label="Dewan Pengajar"
      class="lp-section lp-ivory scroll-mt-28"
    >
      <div class="lp-wrap">
        <SectionHeading title="Ustadz &amp; Ustadzah Pembimbing">
          Kenali siapa yang mendampingi anak Anda di kelas. Setiap ustadz dan
          ustadzah memegang peran sesuai tingkat belajar santri.
          <template #after>
            <p class="mt-3 text-sm sm:text-base lp-body">
              Ingin tahu latar belakang atau pengalaman pengajar lebih jauh?
              <a
                :href="contactElla.waLink"
                target="_blank"
                rel="noopener noreferrer"
                class="font-bold underline text-emerald-700 underline-offset-4 decoration-amber-500 hover:text-emerald-900"
                >Tanyakan langsung lewat WhatsApp</a
              >.
            </p>
          </template>
        </SectionHeading>

        <div class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="teacher in teachers"
            :key="teacher.id"
            class="text-center p-7 pt-9 lp-card lp-lift"
          >
            <div class="lp-portrait">
              <img
                v-if="teacher.photoURL"
                :src="teacher.photoURL"
                :alt="teacher.name"
                width="144"
                height="176"
                loading="lazy"
                decoding="async"
                class="object-cover w-full h-full"
              />
              <div
                v-else
                class="flex items-center justify-center w-full h-full text-3xl font-bold text-amber-200"
              >
                {{ getInitials(teacher.name) }}
              </div>
            </div>

            <div class="flex flex-wrap items-center justify-center gap-1.5 mb-3">
              <span
                class="inline-block px-3 py-1 text-[11px] font-bold border rounded-full border-amber-700/30 text-amber-900 bg-amber-50"
              >
                {{ teacher.badge }}
              </span>
              <span
                v-if="teacher.hasSyahadah"
                class="inline-block px-2.5 py-1 text-[11px] font-bold border rounded-full border-emerald-700/30 text-emerald-900 bg-emerald-50"
              >
                Bersyahadah PGPQ
              </span>
            </div>

            <h3 class="text-lg font-bold lp-ink mb-0.5">{{ teacher.name }}</h3>
            <p class="mb-3 text-xs font-semibold text-amber-800">
              {{ teacher.position }}
            </p>
            <p class="text-sm leading-relaxed lp-body">{{ teacher.bio }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================= -->
    <!-- 10b. DOKUMENTASI & GALERI KEGIATAN (HIDDEN WHEN EMPTY)            -->
    <!-- ================================================================= -->
    <GallerySection @ready="onGalleryReady" />

    <!-- ================================================================= -->
    <!-- 11. TESTIMONI WALI SANTRI                                          -->
    <!-- ================================================================= -->
    <section
      aria-labelledby="testimoni-title"
      class="lp-section lp-paper scroll-mt-28"
    >
      <div class="lp-wrap">
        <SectionHeading
          heading-id="testimoni-title"
          title="Pengalaman Wali Santri TPQ Amanah"
        >
          Kesan dan ungkapan tulus orang tua santri yang mempercayakan
          pendidikan Al-Qur'an putra-putrinya di TPQ Amanah.
        </SectionHeading>

        <div
          ref="testiTrackRef"
          class="lp-testi-track md:grid md:gap-8 md:grid-cols-3"
          @scroll.passive="onTestiScroll"
        >
          <figure
            v-for="(testi, idx) in testimonials"
            :key="idx"
            class="flex flex-col justify-between lp-testi-slide p-7 lp-card sm:p-8"
          >
            <div>
              <div class="lp-quote-mark" aria-hidden="true">&ldquo;</div>
              <div
                class="flex items-center gap-1 mb-4 text-amber-500"
                role="img"
                aria-label="Bintang lima"
              >
                <svg
                  v-for="s in 5"
                  :key="s"
                  class="w-4 h-4"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    d="M10 1.5l2.6 5.6 6.1.7-4.5 4.2 1.2 6L10 15l-5.4 3 1.2-6L1.3 7.8l6.1-.7L10 1.5z"
                  />
                </svg>
              </div>
              <blockquote
                class="mb-6 text-sm italic leading-relaxed sm:text-base lp-body"
              >
                {{ testi.comment }}
              </blockquote>
            </div>

            <figcaption
              class="flex items-center gap-3 pt-4 border-t border-amber-700/15"
            >
              <StarBadge class="!w-10 !h-10 text-xs"
                ><span class="text-[11px]">{{
                  getInitials(testi.name)
                }}</span></StarBadge
              >
              <div>
                <p class="text-sm font-bold lp-ink">{{ testi.name }}</p>
                <p class="text-xs lp-body">{{ testi.role }}</p>
              </div>
            </figcaption>
          </figure>
        </div>

        <!-- Mobile swipe indicator dots -->
        <div
          class="flex items-center justify-center gap-2 mt-5 md:hidden"
          role="tablist"
          aria-label="Geser testimoni wali"
        >
          <button
            v-for="(testi, idx) in testimonials"
            :key="`dot-${idx}`"
            type="button"
            role="tab"
            :aria-selected="activeTesti === idx"
            :aria-label="`Testimoni ${idx + 1}: ${testi.name}`"
            class="h-2 transition-all rounded-full"
            :class="
              activeTesti === idx ? 'w-6 bg-emerald-800' : 'w-2 bg-amber-700/30'
            "
            @click="scrollToTesti(idx)"
          ></button>
        </div>
      </div>
    </section>

    <!-- ================================================================= -->
    <!-- 12. FAQ                                                            -->
    <!-- ================================================================= -->
    <section id="faq" class="lp-section lp-ivory scroll-mt-28">
      <div class="max-w-4xl px-4 mx-auto sm:px-6 lg:px-8">
        <SectionHeading title="Pertanyaan yang Sering Diajukan">
          Jawaban jelas dan transparan mengenai sistem belajar dan penerimaan
          santri baru di TPQ Amanah.
        </SectionHeading>

        <div>
          <div v-for="(faq, index) in faqs" :key="index" class="lp-faq-item">
            <button
              type="button"
              class="flex items-center justify-between w-full gap-5 py-5 text-left transition-colors rounded-lg sm:py-6 lp-ink hover:text-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
              :aria-expanded="activeFaq === index"
              :aria-controls="'faq-panel-' + index"
              @click="toggleFaq(index)"
            >
              <span class="text-base font-bold sm:text-lg">{{ faq.q }}</span>
              <StarBadge class="!w-9 !h-9">
                <svg
                  class="w-3.5 h-3.5"
                  viewBox="0 0 14 14"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  aria-hidden="true"
                >
                  <path d="M1.5 7h11" />
                  <path v-show="activeFaq !== index" d="M7 1.5v11" />
                </svg>
              </StarBadge>
            </button>

            <div
              v-show="activeFaq === index"
              :id="'faq-panel-' + index"
              role="region"
              class="pb-6 pr-12 text-[15px] leading-relaxed lp-body"
            >
              {{ faq.a }}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================= -->
    <!-- 12b. SINERGI TPQ AMANAH & YPAY AMANAH SEJAHTERA                   -->
    <!-- ================================================================= -->
    <section
      id="sinergi-ypay"
      aria-labelledby="sinergi-ypay-title"
      class="lp-section lp-ivory scroll-mt-28 !py-14 lg:!py-16"
    >
      <div class="lp-wrap">
        <div
          class="p-6 overflow-hidden border lp-card sm:p-10 border-emerald-900/15 bg-gradient-to-br from-white via-emerald-50/35 to-amber-50/40"
        >
          <div class="grid items-center gap-8 lg:grid-cols-12">
            <!-- Dual Logo Collaboration -->
            <div class="flex flex-col items-center justify-center lg:col-span-4">
              <div
                class="inline-flex items-center gap-4 px-6 py-4 bg-white border shadow-sm rounded-2xl border-emerald-900/10"
              >
                <img
                  src="/logo-sm.png"
                  alt="Logo TPQ Amanah Sawotratap"
                  width="64"
                  height="64"
                  loading="lazy"
                  decoding="async"
                  class="object-contain w-16 h-16"
                />
                <span
                  class="relative inline-flex items-center justify-center w-px h-10 bg-gradient-to-b from-transparent via-amber-700/40 to-transparent select-none"
                  aria-hidden="true"
                >
                  <span class="w-1.5 h-1.5 rotate-45 rounded-[1px] bg-amber-600 ring-2 ring-white"></span>
                </span>
                <img
                  v-if="!ypayLogoError"
                  src="/logo-ypay.png"
                  alt="Logo YPAY Amanah Sejahtera"
                  width="64"
                  height="64"
                  loading="lazy"
                  decoding="async"
                  class="object-contain w-16 h-16"
                  @error="ypayLogoError = true"
                />
                <span
                  v-else
                  class="inline-flex items-center justify-center w-16 h-16 text-sm font-extrabold border rounded-full bg-emerald-900 text-amber-200 border-amber-400/50"
                  role="img"
                  aria-label="YPAY Amanah Sejahtera"
                >
                  YPAY
                </span>
              </div>
              <p class="mt-3 text-xs font-semibold tracking-wide uppercase text-emerald-900/75">
                Satu Naungan · Satu Semangat Pembinaan
              </p>
            </div>

            <!-- Public-Safe Narrative -->
            <div class="text-center lg:col-span-8 lg:text-left">
              <p
                class="mb-2 text-xs font-bold tracking-widest uppercase text-amber-700"
              >
                Kolaborasi Kelembagaan
              </p>
              <h2
                id="sinergi-ypay-title"
                class="mb-3 text-2xl font-extrabold tracking-tight sm:text-3xl lp-ink"
              >
                Sinergi Bersama YPAY Amanah Sejahtera
              </h2>
              <p class="text-sm leading-relaxed sm:text-base lp-body">
                TPQ Amanah Sawotratap berada dalam satu naungan gedung bersama
                <strong class="font-semibold lp-ink"
                  >Yayasan Penyantun Anak Yatim Piatu (YPAY) Amanah Sejahtera</strong
                >. Sinergi ini hadir sebagai wadah pembinaan baca tulis Al-Qur'an
                dan akhlakul karimah yang ramah, tertib, dan berkelanjutan—baik
                bagi putra-putri masyarakat sekitar maupun anak-anak binaan
                yayasan.
              </p>
              <div
                class="flex flex-wrap items-center justify-center gap-4 pt-5 mt-5 border-t lg:justify-between border-emerald-900/10"
              >
                <span class="text-xs font-medium text-stone-600">
                  Didukung pembelajaran At-Tartil terstruktur &amp; komunikasi orang tua melalui notifikasi real-time.
                </span>
                <router-link
                  to="/proker-2027"
                  class="inline-flex items-center gap-1.5 text-xs font-semibold transition-colors text-emerald-800/85 hover:text-emerald-950 underline underline-offset-4 decoration-amber-600/50"
                >
                  <span>Portal Proker 2027 (Internal Pengurus)</span>
                  <span aria-hidden="true">&rarr;</span>
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================= -->
    <!-- 13. KONTAK & LOKASI                                                -->
    <!-- ================================================================= -->
    <section
      id="kontak"
      ref="contactRef"
      class="lp-section lp-paper scroll-mt-28"
    >
      <div class="lp-wrap">
        <SectionHeading title="Lokasi &amp; Kontak Resmi Lembaga">
          Pintu silaturahmi kami selalu terbuka untuk konsultasi pendaftaran
          santri baru atau kunjungan langsung ke lokasi TPQ Amanah.
        </SectionHeading>

        <div class="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          <div class="space-y-5 lg:col-span-6">
            <div class="grid gap-4 sm:grid-cols-2">
              <div class="p-5 text-center lp-card sm:p-6">
                <StarBadge class="mb-3"
                  ><svg
                    class="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"
                    /></svg
                ></StarBadge>
                <h3 class="mb-0.5 text-base font-bold lp-ink">Ustadzah Ella</h3>
                <p class="mb-2 text-xs lp-body">Koordinator Pendaftaran</p>
                <p class="mb-1">
                  <a
                    :href="'tel:' + contactElla.tel"
                    class="inline-flex items-center text-sm font-semibold min-h-11 text-emerald-800 hover:text-emerald-950"
                    >{{ contactElla.phone }}</a
                  >
                </p>
                <a
                  :href="contactElla.waLink"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1.5 min-h-11 text-sm font-bold text-amber-800 hover:text-amber-950"
                >
                  <span>Chat WhatsApp</span> &rarr;
                </a>
              </div>

              <div class="p-5 text-center lp-card sm:p-6">
                <StarBadge class="mb-3"
                  ><svg
                    class="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"
                    /></svg
                ></StarBadge>
                <h3 class="mb-0.5 text-base font-bold lp-ink">Ustadz Riski</h3>
                <p class="mb-2 text-xs lp-body">Kepala Lembaga TPQ</p>
                <p class="mb-1">
                  <a
                    :href="'tel:' + contactRiski.tel"
                    class="inline-flex items-center text-sm font-semibold min-h-11 text-emerald-800 hover:text-emerald-950"
                    >{{ contactRiski.phone }}</a
                  >
                </p>
                <a
                  :href="contactRiski.waLink"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1.5 min-h-11 text-sm font-bold text-amber-800 hover:text-amber-950"
                >
                  <span>Chat WhatsApp</span> &rarr;
                </a>
              </div>
            </div>

            <div
              class="flex flex-col items-center gap-4 p-5 text-center lp-card sm:flex-row sm:items-start sm:text-left sm:p-6"
            >
              <StarBadge
                ><svg
                  class="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  /></svg
              ></StarBadge>
              <div>
                <h3 class="mb-1 text-base font-bold lp-ink">Alamat Lembaga</h3>
                <p class="text-sm leading-relaxed lp-body">
                  Jl. Kertanegara No. 20, Dusun Tratap, Sawotratap, Kec.
                  Gedangan, Kabupaten Sidoarjo, Jawa Timur 61256
                </p>
                <p class="mt-2 text-sm font-medium text-stone-500">
                  Patokan: Dekat perbatasan Waru - Sawotratap, akses mudah dan
                  lingkungan aman untuk anak.
                </p>
                <a
                  href="https://www.google.com/maps/dir/?api=1&amp;destination=-7.3688465,112.7361663"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="w-full mt-4 lp-btn-line sm:w-auto sm:mt-3"
                >
                  <span>Petunjuk Arah di Google Maps ↗</span>
                </a>
              </div>
            </div>

            <div
              class="flex flex-col items-center gap-4 p-6 text-center lp-dark-panel sm:flex-row sm:items-center sm:justify-between sm:text-left"
            >
              <div>
                <h3 class="text-base font-bold text-white">
                  Formulir Pendaftaran Online
                </h3>
                <p class="text-xs text-emerald-100/80 mt-0.5">
                  Daftarkan santri baru kapan saja dari HP, cukup dengan nomor
                  WhatsApp
                </p>
              </div>
              <router-link
                to="/daftar"
                class="w-full px-6 text-sm text-nowrap lp-btn-gold sm:w-auto"
              >
                Daftar Sekarang
              </router-link>
            </div>
          </div>

          <!-- Map (lazy loaded) -->
          <div ref="mapRef" class="flex p-3 lp-card lg:col-span-6 sm:p-4">
            <iframe
              v-if="isMapVisible"
              :src="mapSrc"
              class="flex-1 w-full h-full min-h-[400px] lg:min-h-[460px] rounded-2xl border-0"
              allowfullscreen
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              title="Peta Lokasi TPQ Amanah Sawotratap Sidoarjo"
            ></iframe>
            <div
              v-else
              class="flex items-center justify-center flex-1 w-full h-full min-h-[400px] lg:min-h-[460px] rounded-2xl bg-stone-50 text-stone-500"
            >
              <div class="p-6 text-center">
                <svg
                  class="mx-auto mb-3 w-9 h-9 text-amber-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <p class="text-sm font-medium">
                  Memuat peta lokasi TPQ Amanah...
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================= -->
    <!-- FLOATING REGISTRATION ACTION (MOBILE ONLY)                        -->
    <!-- ================================================================= -->
    <aside
      aria-label="Aksi Cepat Pendaftaran"
      class="fixed z-40 flex flex-row items-center gap-2 transition-all duration-300 bottom-5 right-5 lg:hidden"
      :class="
        showFloatingCta
          ? 'opacity-100 translate-y-0'
          : 'opacity-0 translate-y-4 invisible'
      "
    >
      <!-- Floating registration CTA -->
      <router-link
        to="/daftar"
        class="flex items-center gap-2 px-4 text-sm font-bold transition-all border rounded-full shadow-lg min-h-11 bg-amber-400 hover:bg-amber-300 text-slate-950 hover:scale-105 active:scale-95 border-white/60"
        title="Daftar santri baru online"
      >
        <svg
          class="w-4 h-4 text-slate-950 shrink-0"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <span>Daftar Santri Baru</span>
      </router-link>

      <!-- Floating WhatsApp CTA -->
      <a
        :href="contactElla.waLink"
        target="_blank"
        rel="noopener noreferrer"
        class="flex items-center justify-center text-white transition-all border rounded-full shadow-lg w-11 min-h-11 bg-emerald-700 hover:bg-emerald-800 shadow-emerald-700/30 hover:scale-105 active:scale-95 border-white/30"
        title="Tanya Pendaftaran via WhatsApp"
      >
        <svg
          class="w-5 h-5 shrink-0"
          fill="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"
          />
        </svg>
        <span class="sr-only">Tanya pendaftaran via WhatsApp</span>
      </a>
    </aside>

    <div ref="footerRef">
      <FooterComponent />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import Lenis from "lenis";
import NavbarComponent from "@/components/NavbarComponent.vue";
import FooterComponent from "@/components/FooterComponent.vue";
import LegalDocuments from "@/components/LegalDocuments.vue";
import GallerySection from "@/components/landing/GallerySection.vue";
import SectionHeading from "@/components/landing/SectionHeading.vue";
import StarBadge from "@/components/landing/StarBadge.vue";
import JilidDemoStage from "@/components/landing/JilidDemoStage.vue";
import WaliPortalShowcase from "@/components/landing/WaliPortalShowcase.vue";
import SessionRecommender from "@/components/landing/SessionRecommender.vue";
import {
  defaultKalenderYear,
  pickUpcomingPublicEvents,
} from "@/utils/kalenderHelpers";
import "@/styles/landing.css";
import api from "@/services/api";

// Pendaftaran santri baru: the form on this site (/daftar -> wali portal), replacing the Google Form
const registrationSteps = [
  {
    who: "Bapak/Ibu",
    title: "Masuk dengan nomor WhatsApp",
    text: "Kode masuk dikirim lewat WhatsApp TPQ. Tidak perlu membuat akun atau mengingat kata sandi.",
  },
  {
    who: "Bapak/Ibu",
    title: "Isi formulir pendaftaran",
    text: "Data ananda, orang tua, dan pilihan sesi. Sekitar 5 menit, bisa disimpan lalu dilanjutkan nanti.",
  },
  {
    who: "Ustadz/ustadzah",
    title: "Dihubungi & penempatan jilid",
    text: "Kami menghubungi lewat WhatsApp untuk jadwal bincang santai di TPQ, tanpa tes yang menegangkan.",
  },
  {
    who: "Ananda",
    title: "Diterima & mulai mengaji",
    text: "Kehadiran dan materi ananda bisa dipantau dari HP lewat portal wali santri.",
  },
];
const registrationNeeds = [
  "Nomor WhatsApp yang aktif",
  "Tanggal lahir ananda (akta kelahiran)",
  "Nama lengkap ayah & ibu (sesuai KK)",
  "Alamat rumah",
];
const sessions = [
  {
    name: "Sesi Sore",
    time: "15:30 - 17:00",
    note: "Usia dini, TK, SD kelas 1-4",
  },
  {
    name: "Sesi Malam",
    time: "18:00 - 19:30",
    note: "Sekolah seharian & kelas lanjutan",
  },
];
const fees = [
  { label: "Daftar ulang", note: "sekali", amount: "Rp35.000" },
  { label: "Buku Prestasi", note: "", amount: "Rp5.000" },
  { label: "Buku Tartil", note: "", amount: "Rp13.000" },
  { label: "SPP", note: "per bulan", amount: "Rp20.000" },
];

// Official Asatidz Contacts
const contactElla = {
  name: "Ustadzah Ella",
  phone: "0895-3039-7058",
  tel: "+6289530397058",
  waLink:
    "https://wa.me/6289530397058?text=Assalamu%27alaikum%20Ustadzah%20Ella%2C%20saya%20ingin%20bertanya%20informasi%20pendaftaran%20santri%20baru%20TPQ%20Amanah",
};

const contactRiski = {
  name: "Ustadz Riski",
  phone: "0822-3336-1877",
  tel: "+6282233361877",
  waLink:
    "https://wa.me/6282233361877?text=Assalamu%27alaikum%20Ustadz%20Riski%2C%20saya%20ingin%20bertanya%20informasi%20pendaftaran%20santri%20baru%20TPQ%20Amanah",
};

// Google Maps URL
const mapSrc =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d699.4818002710372!2d112.73616627742456!3d-7.368846491983087!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd7e4957994e827%3A0x930e5eb7e09fb557!2sJl.%20Kertanegara%20No.20%2C%20Dusun%20Tratap%2C%20Sawotratap%2C%20Kec.%20Gedangan%2C%20Kabupaten%20Sidoarjo%2C%20Jawa%20Timur%2061256%2C%20Indonesia!5e0!3m2!1sid!2sus!4v1770188895319!5m2!1sid!2sus";

// Lazy loading for Google Maps
const ypayLogoError = ref(false);
const mapRef = ref(null);

// The floating buttons only appear where the same actions are not already on screen.
const heroRef = ref(null);
const registrationRef = ref(null);
const contactRef = ref(null);
const footerRef = ref(null);
const showFloatingCta = ref(false);
const ctaTargetsInView = new Set();
let ctaObserver = null;
const isMapVisible = ref(false);
let mapObserver = null;

const defaultAbout =
  "TPQ AMANAH didirikan dengan tekad suci untuk membimbing generasi Qur'ani yang tartil membaca, memahami makna dasar kalamullah, dan mengamalkan akhlak mulia dalam kehidupan bermasyarakat di Sawotratap, Gedangan, Sidoarjo.";

const teachers = ref([]);
const aboutContent = ref({
  history: "",
  vision:
    "Menjadi lembaga pendidikan Al-Qur'an terdepan yang menghasilkan generasi Qur'ani berakhlakul karimah, berilmu, mandiri, dan berbakti kepada orang tua.",
  mission: "",
});

const missionList = computed(() => {
  if (aboutContent.value.mission) {
    return aboutContent.value.mission.split("\n").filter((m) => m.trim());
  }
  return [
    "Menyelenggarakan pembelajaran membaca Al-Qur'an metode At-Tartil 6 Jilid yang tartil, sistematis, dan menyenangkan.",
    "Menanamkan nilai akidah, akhlakul karimah, dan pembiasaan ibadah praktis sejak usia dini.",
    "Membangun lingkungan belajar yang islami, ramah anak, berkarakter, dan penuh kasih sayang.",
  ];
});

// Authentic At-Tartil 3D Books Config matching at-tartil.riskiputraalamzah.my.id
const tartilBooks = [
  {
    jilid: 1,
    desc: "Huruf Tunggal Hijaiyah & Fathah",
    coverImage: "/tartil/cover1.webp",
    spineBg: "linear-gradient(to right, #854d0e, #ca8a04)",
  },
  {
    jilid: 2,
    desc: "Huruf Sambung & Kasrah/Dhammah",
    coverImage: "/tartil/cover2.webp",
    spineBg: "linear-gradient(to right, #0369a1, #38bdf8)",
  },
  {
    jilid: 3,
    desc: "Mad Thobi'i & Bacaan Panjang",
    coverImage: "/tartil/cover3.webp",
    spineBg: "linear-gradient(to right, #15803d, #4ade80)",
  },
  {
    jilid: 4,
    desc: "Tanwin, Sukun & Qolqolah",
    coverImage: "/tartil/cover4.webp",
    spineBg: "linear-gradient(to right, #be185d, #f472b6)",
  },
  {
    jilid: 5,
    desc: "Tasydid, Idgham & Ikhfa'",
    coverImage: "/tartil/cover5.webp",
    spineBg: "linear-gradient(to right, #c2410c, #fb923c)",
  },
  {
    jilid: 6,
    desc: "Waqaf, Ayat Gharibah & Tajwid",
    coverImage: "/tartil/cover6.webp",
    spineBg: "linear-gradient(to right, #6b21a8, #c084fc)",
  },
];

// Interactive 90-Minute Routine Bar (default highlights the core 45-min sorogan session)
const activeRoutine = ref(1);
const routineSegments = [
  {
    minutes: 15,
    range: "Menit 00 - 15",
    short: "Pembukaan",
    color: "#6ee7b7",
    title: "Pembukaan & Doa Klasikal",
    desc: "Membuka sesi dengan ikrar santri, membaca Asmaul Husna, membaca surat Al-Fatihah, dan pembacaan bersama surat pendek pilihan.",
  },
  {
    minutes: 45,
    range: "Menit 15 - 60",
    short: "Sorogan",
    color: "#fcd34d",
    title: "Bimbingan Privat (Sorogan)",
    desc: "Setiap santri maju secara individual ke hadapan ustadz/ustadzah untuk membaca jilid atau Al-Qur'an dengan evaluasi tajwid dan makhraj perorangan.",
  },
  {
    minutes: 20,
    range: "Menit 60 - 80",
    short: "Hafalan",
    color: "#34d399",
    title: "Hafalan & Praktik Ibadah",
    desc: "Setoran surat pendek Juz 'Amma, mengulang doa-doa harian, bimbingan gerakan shalat fardhu, dan pembacaan kisah teladan nabi.",
  },
  {
    minutes: 10,
    range: "Menit 80 - 90",
    short: "Penutup",
    color: "#fde68a",
    title: "Buku Prestasi & Penutup",
    desc: "Pencatatan halaman capaian di Buku Prestasi & Portal Wali, pesan motivasi akhlak mulia oleh guru, dan doa kafaratul majlis bersama.",
  },
];

// Mobile testimonial carousel state
const testiTrackRef = ref(null);
const activeTesti = ref(0);
const onTestiScroll = () => {
  const el = testiTrackRef.value;
  if (!el) return;
  const card = el.firstElementChild;
  if (!card) return;
  const step = card.offsetWidth + 16;
  if (step > 0) {
    activeTesti.value = Math.min(
      testimonials.length - 1,
      Math.max(0, Math.round(el.scrollLeft / step)),
    );
  }
};
const scrollToTesti = (idx) => {
  activeTesti.value = idx;
  const el = testiTrackRef.value;
  const card = el?.children?.[idx];
  if (card)
    card.scrollIntoView({
      behavior: "smooth",
      inline: "start",
      block: "nearest",
    });
};

// Stats Section with Counter Animation
const statsRef = ref(null);
const hasAnimated = ref(false);
const counterTimers = [];

const stats = ref([
  { rawValue: 76, suffix: "", displayValue: "76", label: "Santri Aktif" },
  { rawValue: 8, suffix: "", displayValue: "8", label: "Asatidz Pembimbing" },
  { rawValue: 10, suffix: "+", displayValue: "10+", label: "Tahun Pengabdian" },
  {
    rawValue: 100,
    suffix: "+",
    displayValue: "100+",
    label: "Alumni Khatam Al-Qur'an",
  },
]);

// Testimoni Data
const testimonials = [
  {
    name: "Ibu Siti Rahmawati",
    role: "Wali dari Faiz (Santri Jilid 4)",
    comment:
      "Alhamdulillah, perkembangan mengaji Faiz pesat sekali sejak di TPQ Amanah. Sekarang bacaan tajwidnya tertata rapi dan dia selalu bersemangat tiap jam berangkat mengaji. Guru-gurunya sangat sabar.",
  },
  {
    name: "Bapak Ahmad Fauzi",
    role: "Wali dari Aisyah (Santri Al-Qur'an & Tahfidz)",
    comment:
      "Ustadz dan ustadzahnya mendidik dengan hati. Aisyah tidak hanya lancar membaca, tapi juga terbiasa shalat tepat waktu dan hafal doa harian di rumah. Kami sangat bersyukur.",
  },
  {
    name: "Ibu Nurul Hidayati",
    role: "Wali dari Rayhan (Santri Jilid 2)",
    comment:
      "Metode At-Tartil sangat pas untuk anak saya yang awalnya pemalu. Ditambah ada E-Kitab digital di HP, kami di rumah bisa mudah menyimak dan mendampingi belajarnya tanpa bingung.",
  },
];

// FAQ Data & State
const activeFaq = ref(0);
const toggleFaq = (index) => {
  activeFaq.value = activeFaq.value === index ? null : index;
};

const faqs = [
  {
    q: "Berapa usia minimal anak untuk mendaftar di TPQ Amanah?",
    a: "Mulai usia 4 tahun (jenjang PAUD/TK) sampai tingkat SD/MI dan SMP. Santri baru dikelompokkan sesuai usia dan kemampuan membaca awalnya.",
  },
  {
    q: "Anak saya belum mengenal huruf hijaiyah. Apakah bisa mendaftar?",
    a: "Bisa. Anak mulai dari Jilid 1 dan dibimbing pelan-pelan dengan metode At-Tartil, tanpa tekanan.",
  },
  {
    q: "Apakah ada tes seleksi yang menggugurkan calon santri?",
    a: "Tidak ada. Kami hanya melakukan penempatan jilid secara santai dan bersahabat, supaya anak belajar di jilid yang sesuai dengan kesiapan membacanya.",
  },
  {
    q: "Kapan jadwal mengaji, dan sesi mana yang cocok untuk anak saya?",
    a: "Kelas berjalan Senin sampai Jumat dalam dua sesi: Sesi Sore pukul 15:30 - 17:00 WIB (ba'da Ashar) dan Sesi Malam pukul 18:00 - 19:30 WIB (ba'da Maghrib). Sesi Sore direkomendasikan untuk usia dini dan SD kelas 1-4. Sesi Malam cocok untuk anak yang sekolah seharian, kelas lanjutan, dan tahfidz.",
  },
  {
    q: "Bagaimana orang tua memantau perkembangan mengaji anak?",
    a: "Orang tua bisa memantau langsung dari HP lewat Portal Wali Santri (kehadiran harian, halaman bacaan terakhir, rapor, hingga ajukan izin/sakit online) yang terhubung dengan notifikasi WhatsApp otomatis, Buku Prestasi Santri, dan E-Kitab digital.",
  },
  {
    q: "Bagaimana cara mendaftar?",
    a: 'Tekan tombol "Daftar Santri Baru" di halaman ini, masuk dengan nomor WhatsApp, lalu isi formulirnya (sekitar 5 menit). Ustadz/ustadzah akan menghubungi Bapak/Ibu untuk penempatan jilid. Bila ada kendala, hubungi Ustadzah Ella (0895-3039-7058) atau Ustadz Riski (0822-3336-1877) lewat WhatsApp.',
  },
  {
    q: "Bolehkah saya melihat lokasi TPQ dulu sebelum mendaftar?",
    a: "Boleh. Hubungi koordinator lewat WhatsApp untuk mengatur kunjungan. Alamat lengkap dan peta ada di bagian Kontak & Lokasi.",
  },
];

const getInitials = (name) => {
  return name
    ? name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "TP";
};

const formatJilidBadge = (classIds = []) => {
  if (!Array.isArray(classIds) || !classIds.length) return "";
  const sorted = [...new Set(classIds.map(String))].sort(
    (a, b) => Number(a) - Number(b),
  );
  const labels = sorted.map((id) => (id === "7" ? "Marhalah" : `Jilid ${id}`));
  if (labels.length === 1) return `Pengampu ${labels[0]}`;
  if (labels.length === 2 && sorted.every((id) => id !== "7")) {
    return `Pengampu Jilid ${sorted[0]} & ${sorted[1]}`;
  }
  return `Pengampu ${labels.join(", ")}`;
};

const inferSesiFromClasses = (classIds = []) => {
  if (!Array.isArray(classIds) || !classIds.length) return "";
  const hasSore = classIds.some((id) => Number(id) >= 1 && Number(id) <= 4);
  const hasMalam = classIds.some((id) => Number(id) >= 5);
  if (hasSore && hasMalam) return "Sesi Sore & Malam";
  return hasMalam ? "Sesi Malam" : "Sesi Sore";
};

// Curated profile metadata for active asatidz (used to enrich live API teachers and as safe offline fallback)
const FALLBACK_TEACHERS = [
  {
    id: "riski",
    matchKey: "riski",
    name: "Ustadz Riski",
    roleBase: "Kepala Lembaga TPQ",
    position: "Kepala Lembaga TPQ · Sesi Malam",
    bio: "Berpengalaman membina pendidikan Al-Qur'an, transisi ke mushaf, dan tahsin metode At-Tartil secara telaten.",
    photoURL: "/guru/riski.webp",
    badge: "Pengampu Jilid 6",
    hasSyahadah: true,
  },
  {
    id: "aini",
    matchKey: "aini",
    name: "Ustadzah Aini",
    roleBase: "Pembimbing Al-Qur'an & Tahfidz",
    position: "Pembimbing Al-Qur'an & Tahfidz · Sesi Malam",
    bio: "Mendampingi santri kelas Al-Qur'an besar dan Marhalah dengan bimbingan tartil, kelancaran, dan hafalan yang sabar.",
    photoURL: "/guru/aini.webp",
    badge: "Pengampu Marhalah",
    hasSyahadah: true,
  },
  {
    id: "ella",
    matchKey: "ella",
    name: "Ustadzah Ella",
    roleBase: "Koordinator Pendaftaran",
    position: "Koordinator Pendaftaran · Sesi Sore",
    bio: "Membimbing pengenalan huruf hijaiyah dasar hingga ritme mad thabi'i dengan pendekatan ramah dan telaten.",
    photoURL: "/guru/ella.webp",
    badge: "Pengampu Jilid 1 & 3",
    hasSyahadah: true,
  },
  {
    id: "febi",
    matchKey: "febi",
    name: "Ustadzah Febi",
    roleBase: "Pengajar Tajwid & Qolqolah",
    position: "Pengajar Tajwid & Qolqolah · Sesi Sore",
    bio: "Membimbing ketepatan bacaan tanwin, huruf mati (sukun), serta pantulan qolqolah secara jernih dan terarah.",
    photoURL: "/guru/febi.webp",
    badge: "Pengampu Jilid 4",
    hasSyahadah: true,
  },
  {
    id: "nurul",
    matchKey: "nurul",
    name: "Ustadz Nurul",
    roleBase: "Pembina Tajwid & Ibadah",
    position: "Pembina Tajwid & Ibadah · Sesi Malam",
    bio: "Membimbing penerapan tasydid, idgham, dengung (ghunnah), serta pembiasaan adab dan praktik ibadah sehari-hari.",
    photoURL: "/guru/nurul.webp",
    badge: "Pengampu Jilid 5",
    hasSyahadah: false,
  },
  {
    id: "annifa",
    matchKey: "annifa",
    name: "Ustadzah Annifa",
    roleBase: "Pengajar Huruf Sambung",
    position: "Pengajar Huruf Sambung · Sesi Sore",
    bio: "Telaten mendampingi santri merangkai huruf sambung dan pelafalan harakat kasrah serta dhammah dengan tepat.",
    photoURL: "/guru/annifa.webp",
    badge: "Pengampu Jilid 2",
    hasSyahadah: false,
  },
  {
    id: "bilqis",
    matchKey: "bilqis",
    name: "Ustadzah Bilqis",
    roleBase: "Pengajar At-Tartil",
    position: "Pengajar At-Tartil · TPQ Amanah",
    bio: "Mendampingi santri melatih kefasihan makhraj, kelancaran bacaan harian, dan pembiasaan adab mengaji dengan penuh kasih sayang.",
    photoURL: "/guru/bilqis.webp",
    badge: "Pengajar TPQ Amanah",
    hasSyahadah: false,
  },
  {
    id: "aminulloh",
    matchKey: "aminulloh",
    name: "Ustadz Aminulloh",
    roleBase: "Pengajar At-Tartil & Pembinaan Ibadah",
    position: "Pengajar At-Tartil & Pembinaan Ibadah · TPQ Amanah",
    bio: "Membimbing tahsin bacaan Al-Qur'an, pendalaman tajwid, serta penguatan adab dan pembiasaan ibadah santri.",
    photoURL: "/guru/amin.webp",
    badge: "Pengajar TPQ Amanah",
    hasSyahadah: false,
  },
];

const GENERIC_POSITIONS = new Set(["", "pengajar", "guru"]);
const GENERIC_BIOS = new Set(["", "guru tpq amanah"]);

// Render dynamic teacher cards from backend API (/content/guru/list), enriched with curated metadata and safe 8-teacher fallback
const fetchTeachers = async () => {
  teachers.value = FALLBACK_TEACHERS;

  try {
    const { data } = await api.get("/content/guru/list");
    if (!Array.isArray(data) || !data.length) return;

    const findCurated = (guru) => {
      const nameLower = String(guru?.name || "").toLowerCase();
      const idLower = String(guru?.id || "").toLowerCase();
      return FALLBACK_TEACHERS.find(
        (item) => nameLower.includes(item.matchKey) || idLower.includes(item.matchKey),
      );
    };

    const normalizeGuruPhoto = (url) => {
      const s = String(url || "").trim();
      if (!s) return null;
      const m = s.match(/^https?:\/\/(?:www\.)?tpqamanahsawotratap\.com(\/guru\/.+)$/i);
      return m ? m[1] : s;
    };

    const dynamicTeachers = data.map((live, idx) => {
      const curated = findCurated(live);
      const classIds = Array.isArray(live.classIds) ? live.classIds : [];
      const liveBadge = formatJilidBadge(classIds);
      const liveSesi = inferSesiFromClasses(classIds);
      const rawPos = String(live.position || "").trim();
      const rawBio = String(live.bio || "").trim();
      const roleBase = !GENERIC_POSITIONS.has(rawPos.toLowerCase())
        ? rawPos
        : curated?.roleBase || "Pengajar TPQ Amanah";
      const position = liveSesi
        ? (roleBase.includes("Sesi") ? roleBase : `${roleBase} · ${liveSesi}`)
        : (!GENERIC_POSITIONS.has(rawPos.toLowerCase()) ? rawPos : curated?.position || "Pengajar TPQ Amanah");
      const bio = !GENERIC_BIOS.has(rawBio.toLowerCase())
        ? rawBio
        : curated?.bio || "Membimbing santri belajar membaca Al-Qur'an dengan metode At-Tartil secara sabar dan terarah.";

      return {
        id: live.id || curated?.id || `guru-${idx}`,
        name: live.name || curated?.name || "Pengajar TPQ",
        position,
        bio,
        photoURL: normalizeGuruPhoto(live.photoURL) || curated?.photoURL || null,
        badge: liveBadge || curated?.badge || "Pengajar TPQ Amanah",
        hasSyahadah: Boolean(live.hasSyahadah || curated?.hasSyahadah),
        _sortIndex: curated ? FALLBACK_TEACHERS.indexOf(curated) : FALLBACK_TEACHERS.length + idx,
      };
    });

    dynamicTeachers.sort(
      (a, b) => a._sortIndex - b._sortIndex || a.name.localeCompare(b.name, "id"),
    );
    teachers.value = dynamicTeachers;
  } catch {
    // Keep safe 8-asatidz fallback silently
  }
};

const kalenderPreviewYear = defaultKalenderYear();
const upcomingKalenderEvents = ref([]);

const fetchUpcomingKalender = async () => {
  try {
    const { data } = await api.get("/kalender/public", {
      params: { year: kalenderPreviewYear },
    });
    if (Array.isArray(data?.events)) {
      upcomingKalenderEvents.value = pickUpcomingPublicEvents(
        data.events,
        new Date().toISOString().slice(0, 10),
        3,
      );
    }
  } catch {
    // Non-fatal: CTA link to /kalender always remains available
  }
};

const fetchContent = async () => {
  try {
    // One request serves every landing page section, and it does not 404 before the first save.
    const { data } = await api.get("/content");
    if (data?.about) {
      aboutContent.value = { ...aboutContent.value, ...data.about };
    }
  } catch {
    // Fallback to defaultAbout
  }
};

const fetchPublicStats = async () => {
  try {
    const { data } = await api.get("/content/public-stats");
    if (data?.activeSantri > 0 || data?.activeTeachers > 0) {
      if (hasAnimated.value) {
        counterTimers.forEach((t) => clearInterval(t));
        counterTimers.length = 0;
        stats.value.forEach((s) => {
          s.displayValue = `${s.rawValue}${s.suffix || ""}`;
        });
      }
      if (data?.activeSantri > 0) {
        stats.value[0] = {
          ...stats.value[0],
          rawValue: data.activeSantri,
          suffix: "",
          displayValue: String(data.activeSantri),
        };
      }
      if (data?.activeTeachers > 0) {
        stats.value[1] = {
          ...stats.value[1],
          rawValue: data.activeTeachers,
          suffix: "",
          displayValue: String(data.activeTeachers),
        };
      }
    }
  } catch {
    // Keep clean fallback stats silently
  }
};

let lenis = null;
let lenisRafId = null;

const scrollToHash = (hash) => {
  if (!hash || typeof document === "undefined") return;
  const el = document.querySelector(hash);
  if (!el) return;
  if (lenis) {
    lenis.resize?.();
    lenis.scrollTo(el, { offset: -110 });
  } else {
    const top = el.getBoundingClientRect().top + window.scrollY - 110;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }
};

const onGalleryReady = () => {
  if (
    typeof window !== "undefined" &&
    window.location.hash === "#dokumentasi"
  ) {
    requestAnimationFrame(() => scrollToHash("#dokumentasi"));
  }
};

onMounted(() => {
  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Initialize Lenis Smooth Scroll only when user does not prefer reduced motion
  if (!prefersReducedMotion) {
    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    function raf(time) {
      if (lenis) {
        lenis.raf(time);
        lenisRafId = requestAnimationFrame(raf);
      }
    }

    lenisRafId = requestAnimationFrame(raf);
  }

  fetchTeachers();
  fetchContent();
  fetchPublicStats();
  fetchUpcomingKalender();

  if (typeof window !== "undefined" && window.location.hash) {
    requestAnimationFrame(() => scrollToHash(window.location.hash));
  }

  ctaObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) ctaTargetsInView.add(entry.target);
      else ctaTargetsInView.delete(entry.target);
    });
    showFloatingCta.value = ctaTargetsInView.size === 0;
  });
  [heroRef, registrationRef, contactRef, footerRef].forEach((target) => {
    if (target.value) ctaObserver.observe(target.value);
  });

  // Setup IntersectionObserver for lazy loading Google Maps
  if (mapRef.value) {
    mapObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            isMapVisible.value = true;
            mapObserver?.disconnect();
          }
        });
      },
      { rootMargin: "250px" },
    );

    mapObserver.observe(mapRef.value);
  }

  // Setup IntersectionObserver for Stats Counter Animation
  if (statsRef.value && !prefersReducedMotion) {
    const statsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated.value) {
            hasAnimated.value = true;
            animateCounters();
            statsObserver.disconnect();
          }
        });
      },
      { threshold: 0.25 },
    );

    statsObserver.observe(statsRef.value);
  }
});

// Counter Animation Function (starts from 0 only when scrolled into view; safe default values stay visible if JS/IO skipped)
const animateCounters = () => {
  stats.value.forEach((stat, index) => {
    let current = 0;
    const target = stat.rawValue;
    const suffix = stat.suffix || "";
    const duration = 1200;
    const increment = target / (duration / 16);

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        stats.value[index].displayValue = `${target}${suffix}`;
        clearInterval(timer);
      } else {
        stats.value[index].displayValue = `${Math.floor(current)}${suffix}`;
      }
    }, 16);
    counterTimers.push(timer);
  });
};

onUnmounted(() => {
  if (lenisRafId) cancelAnimationFrame(lenisRafId);
  if (lenis) {
    lenis.destroy();
    lenis = null;
  }
  counterTimers.forEach((t) => clearInterval(t));
  counterTimers.length = 0;
  mapObserver?.disconnect();
  ctaObserver?.disconnect();
});
</script>

<style>
html.lenis,
html.lenis body {
  height: auto;
}

.lenis.lenis-smooth {
  scroll-behavior: auto !important;
}

.lenis.lenis-smooth [data-lenis-prevent] {
  overscroll-behavior: contain;
}

.lenis.lenis-stopped {
  overflow: hidden;
}

.lenis.lenis-scrolling iframe {
  pointer-events: none;
}
</style>

<style scoped>
/* At-Tartil 3D Book Styles */
.at-tartil-book {
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 4.2;
  perspective: 600px;
  transform-style: preserve-3d;
  transition: transform 0.35s ease;
  will-change: transform;
}

.at-tartil-book:hover {
  transform: rotateY(-8deg) scale(1.03);
}

.at-tartil-spine {
  position: absolute;
  left: 0;
  top: 0;
  width: 7px;
  height: 100%;
  border-radius: 4px 0 0 4px;
  box-shadow: -2px 0 5px rgba(0, 0, 0, 0.25);
}

.at-tartil-cover {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  border-radius: 0 6px 6px 0;
  overflow: hidden;
  box-shadow: 2px 4px 12px rgba(0, 0, 0, 0.15);
  transition: box-shadow 0.3s ease;
}

.at-tartil-book:hover .at-tartil-cover {
  box-shadow: 4px 8px 20px rgba(0, 0, 0, 0.22);
}

/* Hero: ground light, khatam pattern, mihrab and the one authored entrance */
.hero-ground {
  background:
    linear-gradient(180deg, #03291d 0, rgba(3, 41, 29, 0) 130px), /* starts as the phone's status bar (utils/themeColor.js) */
    radial-gradient(
      60rem 38rem at 50% 6%,
      rgba(251, 191, 36, 0.2),
      transparent 62%
    ),
    radial-gradient(
      48rem 34rem at 50% 64%,
      rgba(16, 185, 129, 0.16),
      transparent 66%
    ),
    linear-gradient(180deg, #03291d 0%, #053d2c 46%, #03261a 100%);
}

.hero-khatam {
  background-image: linear-gradient(180deg, #03291d 0, #03291d 4px, rgba(3, 41, 29, 0) 110px), url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Cg fill='none' stroke='%23fcd34d' stroke-width='1' stroke-opacity='0.9'%3E%3Cpath d='M54.00 32.00 L32.00 54.00 L10.00 32.00 L32.00 10.00 Z'/%3E%3Cpath d='M47.56 47.56 L16.44 47.56 L16.44 16.44 L47.56 16.44 Z'/%3E%3C/g%3E%3Cg fill='%23fcd34d' fill-opacity='0.9'%3E%3Cpath d='M0 0 L4 0 L0 4Z'/%3E%3Cpath d='M64 0 L60 0 L64 4Z'/%3E%3Cpath d='M0 64 L4 64 L0 60Z'/%3E%3Cpath d='M64 64 L60 64 L64 60Z'/%3E%3C/g%3E%3C/svg%3E");
  background-size: 100% 100%, 64px 64px;
  background-position: center top;
  opacity: 0.14;
  -webkit-mask-image: radial-gradient(
    ellipse 60% 52% at 50% 24%,
    #000 0%,
    transparent 76%
  );
  mask-image: radial-gradient(
    ellipse 60% 52% at 50% 24%,
    #000 0%,
    transparent 76%
  );
}

.hero-halo-wrap {
  position: absolute;
  left: 50%;
  top: 52%;
  width: 128%;
  transform: translate(-50%, -50%);
}

.hero-threshold {
  position: absolute;
  left: -6%;
  right: -6%;
  bottom: -1px;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(252, 211, 77, 0.75) 22%,
    rgba(252, 211, 77, 0.75) 78%,
    transparent
  );
  box-shadow: 0 8px 26px 2px rgba(251, 191, 36, 0.28);
}

.hero ::selection {
  background: #fcd34d;
  color: #03291d;
}

@media (prefers-reduced-motion: no-preference) {
  .hero-rise {
    animation: hero-rise 0.95s cubic-bezier(0.16, 1, 0.3, 1) both;
    animation-delay: var(--d, 0ms);
  }

  .hero-draw {
    stroke-dasharray: 1;
    animation: hero-draw 1.9s cubic-bezier(0.33, 1, 0.68, 1) 0.35s both;
  }

  .hero-draw-2 {
    animation-delay: 0.6s;
  }

  .hero-niche-in {
    animation: hero-fade 1.6s ease-out 0.7s both;
  }

  .hero-img-in {
    animation: hero-img 1.3s cubic-bezier(0.16, 1, 0.3, 1) 0.75s both;
  }

  .hero-halo {
    animation: hero-spin 140s linear infinite;
  }
}

@keyframes hero-rise {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes hero-draw {
  from {
    stroke-dashoffset: 1;
  }
  to {
    stroke-dashoffset: 0;
  }
}

@keyframes hero-fade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes hero-img {
  from {
    opacity: 0;
    transform: translateY(26px);
    filter: blur(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
    filter: blur(0);
  }
}

@keyframes hero-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
