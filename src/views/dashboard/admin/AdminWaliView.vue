<template>
  <div class="wv" :class="{ 'is-guru': !isAdmin }">
    <header class="wv-head">
      <div>
        <h1>Data Wali Santri</h1>
        <p>Tautkan wali, lalu cek data ananda yang mereka isi.</p>
      </div>
      <!-- laptop: the buttons themselves; phone: behind ⋯ -->
      <div v-if="menuItems.length" class="wv-menu" @keydown.esc="menuOpen = false">
        <button type="button" class="wv-menu-btn" aria-haspopup="true" :aria-expanded="menuOpen" aria-label="Menu lain" @click="menuOpen = !menuOpen">
          <span aria-hidden="true">⋯</span>
        </button>
        <div v-if="menuOpen" class="wv-menu-back" @click="menuOpen = false"></div>
        <div class="wv-menu-list" :class="{ 'is-open': menuOpen }">
          <button v-for="m in menuItems" :key="m.key" type="button" class="wv-btn wv-btn-ghost" :disabled="m.disabled" @click="runMenu(m)">
            <LineIcon :name="m.icon" :size="17" /> {{ m.label }}
          </button>
        </div>
      </div>
    </header>

    <!-- a guru works with the jilid they look after; say which and where that comes from -->
    <p v-if="scope && !isAdmin && scope.source === 'none'" class="wv-note is-warn wv-scope" role="status">
      Jilid yang Antum ampu belum diatur admin dan belum ada riwayat KBM. Minta admin mengaturnya di menu Kelola Pengajar.
    </p>
    <p v-else-if="scope && !isAdmin && scope.source === 'feature'" class="wv-note wv-scope">
      <template v-if="actIds.length">Tugas Antum: <strong>{{ actLabel }}</strong>. Jilid lain hanya dilihat, kecuali mengirim pesan pembenahan untuk data terverifikasi.</template>
      <template v-else>Antum melihat <strong>semua jilid</strong>, tetapi belum mengampu jilid. Yang bisa dilakukan: mengirim pesan pembenahan untuk data terverifikasi.</template>
      <template v-if="actIds.length && !decideIds.length"> Verifikasi menunggu admin menetapkan jilid Antum.</template>
    </p>
    <p v-else-if="scope && !isAdmin" class="wv-note wv-scope">
      Jilid Antum: <strong>{{ scopeLabel }}</strong>.
      <template v-if="scope.source === 'kbm'"> Diambil dari riwayat KBM 60 hari terakhir. Verifikasi menunggu admin menetapkan jilid Antum.</template>
    </p>

    <template v-if="tab !== 'alfa'">
      <p v-if="!loading && !loadError && rows.length" class="wv-sum">
        <strong>{{ stats.linked }}</strong> dari {{ filteredByClass.length }} santri tertaut · <strong>{{ stats.verified }}</strong> terverifikasi
      </p>

      <div class="wv-tabs" role="tablist" aria-label="Tampilan">
        <button type="button" role="tab" :aria-selected="tab === 'todo'" :class="{ active: tab === 'todo' }" @click="tab = 'todo'">
          Perlu tindakan <span v-if="todoTotal" class="wv-count">{{ todoTotal }}</span>
        </button>
        <button type="button" role="tab" :aria-selected="tab === 'all'" :class="{ active: tab === 'all' }" @click="tab = 'all'">Semua</button>
      </div>
    </template>
    <button v-else type="button" class="wv-back" @click="tab = 'todo'"><LineIcon name="chevron-left" :size="18" /> Data Wali Santri</button>

    <PageSkeleton v-if="loading" :rows="6" label="Memuat data wali santri" />
    <div v-else-if="loadError" class="wv-note is-danger wv-stack" role="alert">
      <span>{{ loadError }}</span>
      <button type="button" class="wv-btn wv-btn-ghost" @click="load()">Coba lagi</button>
    </div>

    <template v-else-if="tab !== 'alfa'">
      <div class="wv-toolbar">
        <div class="wv-search-row">
          <div class="wv-search-box">
            <span class="wv-search-ico" aria-hidden="true"><LineIcon name="search" :size="16" /></span>
            <label class="sr-only" for="wv-search">Cari nama</label>
            <input id="wv-search" v-model="search" type="search" class="wv-input wv-search-input" placeholder="Cari nama…" />
          </div>
          <label v-if="classOptions.length > 1" class="wv-class" for="wv-class">
            <span class="sr-only">Jilid</span>
            <select id="wv-class" v-model="classFilter" class="wv-select">
              <option value="">{{ seesAll ? 'Semua jilid' : 'Jilid saya' }}</option>
              <option v-for="c in classOptions" :key="c.value" :value="c.value">{{ c.label }}</option>
            </select>
          </label>
          <button
            v-if="tab === 'all'"
            type="button"
            class="wv-filter-toggle"
            :aria-expanded="controlsOpen"
            aria-label="Saring dan urutkan"
            :class="{ 'has-active': activeControlCount > 0 }"
            @click="controlsOpen = !controlsOpen"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <line x1="4" y1="7" x2="20" y2="7" /><line x1="7" y1="12" x2="17" y2="12" /><line x1="10" y1="17" x2="14" y2="17" />
            </svg>
            <span v-if="activeControlCount" class="wv-filter-badge">{{ activeControlCount }}</span>
          </button>
        </div>

        <div v-if="tab === 'all'" class="wv-controls-panel" :class="{ 'is-open': controlsOpen }">
          <label class="wv-ctrl-field" for="wv-status">
            <span>Status</span>
            <select id="wv-status" v-model="statusFilter" class="wv-select">
              <option v-for="f in STATUS_FILTERS" :key="f.value" :value="f.value">{{ f.label }} ({{ countFor(f.value) }})</option>
            </select>
          </label>
          <label class="wv-ctrl-field" for="wv-sort">
            <span>Urutkan</span>
            <select id="wv-sort" v-model="sortBy" class="wv-select">
              <option v-for="s in SORTS" :key="s.value" :value="s.value">{{ s.label }}</option>
            </select>
          </label>
          <label class="wv-ctrl-field" for="wv-group">
            <span>Kelompokkan</span>
            <select id="wv-group" :value="groupBy" class="wv-select" @change="setGroupBy($event.target.value)">
              <option v-for="o in GROUPINGS" :key="o.value" :value="o.value">{{ o.label }}</option>
            </select>
          </label>
          <label v-if="groupBy === 'phone'" class="wv-check wv-groupby-only">
            <input v-model="onlyShared" type="checkbox" /> Hanya nomor dengan lebih dari 1 santri
          </label>
          <label v-if="groupBy === 'santri'" class="wv-check wv-groupby-only">
            <input v-model="onlyMultiWali" type="checkbox" /> Hanya santri dengan lebih dari 1 wali
          </label>
        </div>

        <div v-if="tab === 'all' && !controlsOpen && activeControlCount" class="wv-active-tags">
          <button v-if="statusFilter !== 'all'" type="button" class="wv-tag-clear" @click="statusFilter = 'all'">
            {{ STATUS_FILTERS.find((f) => f.value === statusFilter)?.label }} ×
          </button>
          <button v-if="sortBy !== 'newest'" type="button" class="wv-tag-clear" @click="sortBy = 'newest'">
            Urut: {{ SORTS.find((s) => s.value === sortBy)?.label }} ×
          </button>
          <button v-if="groupBy !== 'none'" type="button" class="wv-tag-clear" @click="setGroupBy('none')">
            {{ GROUPINGS.find((g) => g.value === groupBy)?.label }} ×
          </button>
        </div>
      </div>

      <!-- ===== what waits for this person: one button each ===== -->
      <template v-if="tab === 'todo'">
        <div v-if="!todoGroups.length" class="wv-done" :class="{ 'is-slim': waitGroups.length || others.length }">
          <span class="wv-done-ico" aria-hidden="true"><LineIcon name="check" :size="waitGroups.length || others.length ? 16 : 22" :stroke="3" /></span>
          <p>{{ doneText }}</p>
        </div>
        <h2 v-if="todoGroups.length && others.length" class="wv-zone">Tugas Antum · {{ actLabel }}</h2>
        <section v-for="g in todoGroups" :key="g.key" class="wv-block" :aria-labelledby="`wv-g-${g.key}`">
          <h2 :id="`wv-g-${g.key}`" class="wv-block-title">{{ g.title }} <span class="wv-block-n">{{ g.items.length }}</span></h2>
          <p v-if="g.hint" class="wv-block-hint">{{ g.hint }}</p>
          <ul class="wv-list">
            <li v-for="x in g.shown" :key="x.id" class="wv-row">
              <button type="button" class="wv-row-open" @click="x.row ? openDetail(x.row) : openRequest(x.request)">
                <strong>{{ x.name }}</strong>
                <span class="wv-sub">{{ x.sub }}</span>
              </button>
              <button type="button" class="wv-btn wv-row-act" :class="g.key === 'remind' ? 'wv-btn-ghost' : 'wv-btn-primary'" :aria-label="`${x.label}: ${x.name}`" :disabled="busy" @click="x.row ? act(x.row) : openRequest(x.request)">
                {{ x.label }}
              </button>
            </li>
          </ul>
          <button v-if="g.more" type="button" class="wv-more" @click="openGroups[g.key] = true">Tampilkan {{ g.more }} lainnya</button>
        </section>

        <!-- nothing to press here: what this person's santri wait for, by name -->
        <details v-for="w in waitGroups" :key="w.key" class="wv-fold" :open="!!search.trim()">
          <summary>
            <span class="wv-fold-title">{{ w.title }} <span class="wv-block-n">{{ w.items.length }}</span></span>
            <span class="wv-sub wv-fold-names">{{ w.preview }}</span>
          </summary>
          <p class="wv-block-hint">{{ w.hint }}</p>
          <ul class="wv-list">
            <li v-for="x in w.items" :key="x.r.santriId" class="wv-row">
              <button type="button" class="wv-row-open" @click="openDetail(x.r)">
                <strong>{{ x.r.name }}</strong>
                <span class="wv-sub">{{ x.sub }}</span>
              </button>
              <span class="wv-line-go" aria-hidden="true">›</span>
            </li>
          </ul>
        </details>

        <!-- "Semua jilid": the other jilid, to look at; their teacher or the admin acts -->
        <section v-if="others.length" class="wv-block wv-others" aria-labelledby="wv-others-title">
          <h2 id="wv-others-title" class="wv-zone">Jilid lain · hanya dipantau</h2>
          <details v-for="o in others" :key="o.classId" class="wv-fold" :open="!!search.trim()">
            <summary>
              <span class="wv-fold-title">{{ levelName(o.classId) }} <span class="wv-block-n">{{ o.total }}</span></span>
              <span class="wv-sub">{{ o.summary }}</span>
              <span class="wv-sub">{{ o.who }}</span>
            </summary>
            <ul class="wv-list">
              <li v-for="x in o.items" :key="x.r.santriId" class="wv-row">
                <button type="button" class="wv-row-open" @click="openDetail(x.r)">
                  <strong>{{ x.r.name }}</strong>
                  <span class="wv-sub">{{ x.label }}</span>
                </button>
                <span class="wv-line-go" aria-hidden="true">›</span>
              </li>
            </ul>
          </details>
        </section>
      </template>

      <!-- ===== every santri: one line each, tap for the whole story ===== -->
      <template v-else>
        <p v-if="!groupedRows.length" class="wv-empty">Tidak ada santri yang cocok.</p>
        <section v-for="grp in groupedRows" v-else :key="grp.key" class="wv-block" :aria-label="grp.title || 'Daftar santri'">
          <h2 v-if="grp.title" class="wv-block-title">{{ grp.title }} <span class="wv-block-n">{{ grp.note }}</span></h2>
          <ul class="wv-list">
            <li v-for="r in grp.rows" :key="`${grp.key}-${r.santriId}`" class="wv-row is-line">
              <button type="button" class="wv-line" @click="openDetail(r)">
                <span class="wv-line-name"><strong>{{ r.name }}</strong> <span class="wv-sub">· {{ levelName(r.classId) }}</span></span>
                <span class="wv-line-wali wv-sub">
                  <span v-if="groupBy === 'santri'" class="wv-wali-count" :class="{ 'is-multi': r.guardians.length > 1, 'is-zero': !r.guardians.length }">
                    {{ r.guardians.length ? `${r.guardians.length} wali` : '0 wali' }}
                  </span>
                  {{ waliText(r) }}
                </span>
                <span class="wv-line-time wv-sub"><template v-if="rowTime(r)">{{ rowTime(r).label }} {{ timeAgo(rowTime(r).at, now) }}</template></span>
                <span class="wv-line-state">
                  <span v-if="rowState(r).ok" class="wv-tick" role="img" aria-label="Terverifikasi"><LineIcon name="check" :size="15" :stroke="3" /></span>
                  <span v-else class="wv-pill" :class="`is-${rowState(r).tone}`">{{ rowState(r).label }}</span>
                </span>
                <span class="wv-line-go" aria-hidden="true">›</span>
              </button>
              <button v-if="need(r) && !need(r).waiting" type="button" class="wv-btn wv-btn-ghost wv-line-act" :aria-label="`${need(r).label}: ${r.name}`" :disabled="busy" @click="act(r)">{{ need(r).label }}</button>
            </li>
          </ul>
        </section>
      </template>
    </template>

    <!-- kabar alfa: the bot tells the wali when their child was alfa (admin) -->
    <template v-else>
      <PageSkeleton v-if="!alfa" :rows="3" label="Memuat kabar alfa" />
      <template v-else>
        <section class="wv-card wv-alfa-switch" aria-labelledby="alfa-title">
          <div class="wv-alfa-head">
            <div>
              <h2 id="alfa-title">Kabar alfa ke wali</h2>
              <span class="wv-pill" :class="alfa.enabled ? 'is-ok' : 'is-idle'">{{ alfa.enabled ? 'Aktif' : 'Dijeda' }}</span>
            </div>
            <button type="button" class="wv-btn" :class="alfa.enabled ? 'wv-btn-ghost' : 'wv-btn-primary'" :disabled="alfaBusy" @click="toggleAlfa">
              {{ alfa.enabled ? 'Jeda pengiriman' : 'Aktifkan' }}
            </button>
          </div>
          <p class="wv-sub">
            Bot TPQ mengirim WhatsApp ke wali yang tertaut bila ananda tercatat <strong>alfa</strong> di KBM:
            {{ alfa.rules.graceMinutes }} menit setelah guru terakhir menyimpan KBM (koreksi status membatalkan),
            tidak di jam {{ alfa.rules.quietFrom }}–{{ alfa.rules.quietUntil }}, untuk KBM paling lama {{ alfa.rules.lookbackDays }} hari lalu,
            maksimal {{ alfa.today.cap }} pesan sehari.
          </p>
          <p class="wv-alfa-today"><strong>{{ alfa.today.used }}/{{ alfa.today.cap }}</strong> pesan hari ini</p>
          <!-- a sent kabar whose record is no longer alfa: the apology goes at once when it is changed; this is the sweep -->
          <button type="button" class="wv-btn wv-btn-ghost" :disabled="alfaBusy" @click="sendCorrections">Kirim permintaan maaf yang tertunda</button>
        </section>

        <h2 class="wv-section">7 hari terakhir</h2>
        <p v-if="!alfa.notices.length" class="wv-empty">Belum ada kabar alfa.</p>
        <ul v-else class="wv-list">
          <li v-for="n in alfa.notices" :key="n.id" class="wv-row wv-alfa-row">
            <div class="wv-row-main">
              <strong>{{ n.santriName }}</strong>
              <span class="wv-sub">KBM {{ dateText(`${n.sessionDate}T12:00:00`) }}<template v-if="n.classId"> · {{ levelName(n.classId) }}</template><template v-if="n.guruName"> · {{ n.guruName }}</template></span>
              <span class="wv-sub">
                <template v-for="(rc, i) in n.recipients" :key="rc.phone">{{ i ? ', ' : '' }}{{ relationLabel(rc.relation) }} {{ displayPhone(rc.phone) }}<template v-if="rc.status === 'failed'"> (gagal)</template></template>
              </span>
            </div>
            <div class="wv-row-side">
              <span class="wv-pill" :class="`is-${(ALFA_STATUS[n.status] || ALFA_STATUS.queued).tone}`">{{ (ALFA_STATUS[n.status] || ALFA_STATUS.queued).label }}</span>
              <span v-if="n.correctedAt" class="wv-sub">{{ n.correctedBy === 'report' ? 'Dibetulkan dari laporan wali' : `Dikoreksi${n.correctedTo ? ` jadi ${n.correctedTo}` : ' (dikosongkan)'}, permintaan maaf dikirim` }}</span>
              <!-- not sent by the bot: the admin can send the same message by hand -->
              <div v-if="['skipped_cap', 'failed', 'partial'].includes(n.status)" class="wv-actions">
                <a v-for="rc in n.recipients.filter((x) => x.status !== 'sent')" :key="rc.phone" class="wv-btn wv-btn-ghost"
                  :href="waTo(rc.phone, n.text)" target="_blank" rel="noopener">Kirim manual ke {{ relationLabel(rc.relation) }}</a>
              </div>
            </div>
          </li>
        </ul>
      </template>
    </template>

    <!-- ===== one santri: who the wali is, the story so far, everything that can be done; and the data itself ===== -->
    <Teleport to="body">
      <div v-if="detail" class="wv-overlay" @click.self="closeDetail()" @keydown.esc="closeDetail()">
        <section ref="sheetEl" class="wv-sheet wv-sheet-wide" role="dialog" aria-modal="true" aria-labelledby="detail-title">
          <header class="wv-sheet-head is-sticky">
            <div>
              <h3 id="detail-title">{{ detailRow?.name || review?.santri.name }}</h3>
              <span class="wv-sub">{{ levelName(detailRow?.classId || review?.santri.classId) }}<template v-if="detailRow?.nomorInduk"> · No. induk {{ detailRow.nomorInduk }}</template></span>
              <div class="wv-head-pills">
                <span class="wv-pill" :class="`is-${(STATUS[detailStatus] || STATUS.empty).tone}`">{{ (STATUS[detailStatus] || STATUS.empty).label }}</span>
                <span v-if="review?.profile.verifiedNote" class="wv-pill is-warn">Perlu dibenahi</span>
                <span v-if="review?.profile.pendingIdentity" class="wv-pill is-warn">Ubah identitas</span>
              </div>
            </div>
            <button type="button" class="wv-close" aria-label="Tutup" :disabled="busy" @click="closeDetail()"><LineIcon name="x" :size="18" /></button>
          </header>
          <div v-if="detailStatus !== 'empty'" class="wv-parts" role="tablist" aria-label="Bagian">
            <button type="button" role="tab" :aria-selected="detail.part === 'ringkas'" :class="{ active: detail.part === 'ringkas' }" @click="showPart('ringkas')">Ringkasan &amp; riwayat</button>
            <button type="button" role="tab" :aria-selected="detail.part === 'data'" :class="{ active: detail.part === 'data' }" @click="showPart('data')">Data ananda</button>
          </div>

          <!-- ringkasan -->
          <div v-if="detail.part === 'ringkas' || detailStatus === 'empty'" class="wv-sheet-body">
            <div v-if="detailStatus === 'verified'" class="wv-hero">
              <span class="wv-hero-ico" aria-hidden="true"><LineIcon name="check" :size="20" :stroke="3" /></span>
              <p>
                <strong>Data ananda sudah terverifikasi</strong>
                <span v-if="review?.profile.verifiedAt">{{ dateTimeText(review.profile.verifiedAt) }}<template v-if="review.profile.verifiedByName"> · oleh {{ review.profile.verifiedByName }}</template></span>
              </p>
            </div>
            <button v-if="detailNeed && BIG_LABEL[detailNeed.key]" type="button" class="wv-btn wv-btn-big" :class="detailNeed.waiting ? 'wv-btn-ghost' : 'wv-btn-primary'" :disabled="busy" @click="act(detailRow)">
              {{ BIG_LABEL[detailNeed.key] }}
            </button>
            <p v-if="detailRow && routingText(detailRow)" class="wv-sub wv-routing" :class="{ 'is-admin': detailRow.routing.status === 'escalated' }">{{ routingText(detailRow) }}</p>

            <!-- the wali says "bukan anak saya": messages to them stopped, a teacher decides -->
            <div v-for="d in detailRow?.disputes || []" :key="d.waliId" class="wv-dispute">
              <p>
                <strong>{{ relationLabel(d.relation) }} {{ displayPhone(d.phone) }}</strong> menyatakan ini bukan anaknya<template v-if="d.at"> · {{ timeAgo(d.at, now) }}</template>. Kabar ke nomor ini sudah berhenti.
                <template v-if="d.note"><br />Nama anaknya menurut wali: "{{ d.note }}"</template>
              </p>
              <div v-if="canAct(detailRow.classId)" class="wv-actions">
                <button type="button" class="wv-btn wv-btn-ghost" :disabled="busy" @click="restoreDispute(detailRow, d)">Tautkan lagi</button>
                <button type="button" class="wv-btn wv-btn-ghost" :disabled="busy" @click="openUnlink('dispute', detailRow, d)">Lepas tautan</button>
              </div>
            </div>
            <div v-if="review?.nameCheck" class="wv-note is-warn wv-stack" role="note">
              <span>Formulir ini diisi atas nama <strong>{{ review.nameCheck }}</strong>, sedangkan santrinya <strong>{{ review.santri.name }}</strong>. Mohon dipastikan.</span>
              <div v-if="review.canUnlink" class="wv-request-actions">
                <button v-if="review.canVerify" type="button" class="wv-btn wv-btn-ghost" :disabled="busy" @click="openUnlink('clear', review)">Salah orang</button>
                <button type="button" class="wv-btn wv-btn-primary" :disabled="busy" @click="acceptName">Sudah dicek, benar</button>
              </div>
            </div>

            <section class="wv-part" aria-labelledby="d-wali">
              <h4 id="d-wali">Wali tertaut</h4>
              <ul v-if="detailGuardians.length" class="wv-guardian-list">
                <li v-for="g in detailGuardians" :key="g.waliId" class="wv-guardian-item">
                  <div class="wv-guardian-meta">
                    <strong>{{ relationLabel(g.relation) }} · {{ displayPhone(g.phone) }}</strong>
                    <span class="wv-sub">{{ g.via === 'staff' ? 'Ditautkan pengurus' : `Tertaut lewat ${g.via === 'code' ? 'kode' : 'pengajuan'}` }}</span>
                  </div>
                  <div class="wv-actions">
                    <a class="wv-btn wv-btn-ghost" :href="`https://wa.me/${digits(g.phone)}`" target="_blank" rel="noopener">Chat WA</a>
                    <button v-if="canAct(detailClass)" type="button" class="wv-btn wv-btn-ghost" :disabled="busy" @click="openUnlink('unlink', { santriId: detail.santriId }, g)">Lepas tautan</button>
                  </div>
                </li>
              </ul>
              <p v-else class="wv-sub">Belum ada wali tertaut.</p>
              <p v-if="!canAct(detailClass)" class="wv-sub wv-lookonly">Menautkan, melepas tautan, dan verifikasi dilakukan {{ handledBy(detailClass) }}.</p>
              <p v-if="detailRow?.lastReminder" class="wv-sub wv-reminded">{{ reminderText(detailRow.lastReminder) }}</p>
              <p v-if="detailRow?.canRestoreForm" class="wv-sub">Formulirnya pernah dikosongkan dan masih bisa dikembalikan.</p>
              <div v-if="detailRow && canAct(detailRow.classId)" class="wv-more-actions">
                <button v-if="canAct(detailRow.classId) && detailRow.guardians.length < 2 && detailNeed?.key !== 'link'" type="button" class="wv-btn wv-btn-ghost" @click="pickFor = detailRow">
                  {{ detailRow.guardians.length ? 'Tautkan wali kedua' : 'Tautkan wali' }}
                </button>
                <button v-if="needsReminder(detailRow) && detailNeed?.key !== 'remind'" type="button" class="wv-btn wv-btn-ghost" @click="openRemind(detailRow)">Ingatkan</button>
                <button v-if="detailRow.canRestoreForm && canDecide(detailRow.classId)" type="button" class="wv-btn wv-btn-ghost" :disabled="busy" @click="restoreForm(detailRow)">Kembalikan formulir</button>
              </div>
            </section>

            <section class="wv-part" aria-labelledby="d-history">
              <h4 id="d-history">Riwayat proses</h4>
              <PageSkeleton v-if="!review && !reviewLoadError" :rows="3" label="Memuat riwayat" />
              <div v-else-if="!review" class="wv-note is-warn wv-stack" role="alert">
                <span>{{ reviewLoadError }}</span>
                <button type="button" class="wv-btn wv-btn-ghost" @click="openReview({ santriId: detail.santriId })">Coba lagi</button>
              </div>
              <ProfileTimeline v-else :steps="review.timeline || []" :next="nextStep" :now="now" />
            </section>

            <button v-if="review?.canVerify && !review.nameCheck && review.profile.status !== 'empty'" type="button" class="wv-link" :disabled="busy" @click="openUnlink('clear', review)">
              Formulir ini milik santri lain? Kosongkan atau pindahkan
            </button>
          </div>

          <!-- data ananda -->
          <div v-else class="wv-sheet-body">
            <PageSkeleton v-if="!review && !reviewLoadError" :rows="5" label="Memuat data ananda" />
            <p v-else-if="!review" class="wv-note is-warn" role="alert">{{ reviewLoadError }}</p>
            <template v-else>
              <div v-if="review.profile.pendingIdentity" class="wv-note is-warn">
                <strong>Wali mengajukan perubahan identitas:</strong>
                <ul class="wv-diff">
                  <li v-for="(v, path) in review.profile.pendingIdentity" :key="path">
                    {{ labelOf(path) }}: <s>{{ valueAt(review.profile.data, path) || '-' }}</s> → <strong>{{ v || '-' }}</strong>
                  </li>
                </ul>
                <div v-if="review.canVerify" class="wv-request-actions">
                  <button type="button" class="wv-btn wv-btn-ghost" :disabled="busy" @click="decideIdentity(false)">Tolak</button>
                  <button type="button" class="wv-btn wv-btn-primary" :disabled="busy" @click="decideIdentity(true)">Setujui</button>
                </div>
              </div>
              <p v-if="review.profile.status === 'needs_fix' && review.profile.adminNote" class="wv-note is-warn">Yang diminta diperbaiki: "{{ review.profile.adminNote }}"</p>
              <p v-if="review.nameCheck" class="wv-note is-warn">
                Formulir ini diisi atas nama <strong>{{ review.nameCheck }}</strong>, sedangkan santrinya <strong>{{ review.santri.name }}</strong>. Pastikan dulu di Ringkasan.
              </p>

              <div v-for="s in STEPS" :key="s.key" class="wv-group">
                <strong>{{ s.title }}</strong>
                <dl>
                  <div v-for="f in s.fields" :key="f.path" class="wv-dl-row">
                    <dt>{{ f.label }}</dt>
                    <dd>{{ shownValue(f, valueAt(review.profile.data, f.path)) }}</dd>
                  </div>
                </dl>
              </div>
              <div class="wv-group">
                <strong>Foto KK</strong>
                <button v-if="review.canVerify && review.profile.hasKkPhoto" type="button" class="wv-btn wv-btn-ghost wv-kk-btn" @click="openKk">Lihat foto KK</button>
                <p v-else class="wv-sub">{{ review.profile.hasKkPhoto ? 'Sudah diunggah (dilihat guru jilidnya atau admin).' : 'Tidak diunggah.' }}</p>
              </div>

              <!-- advisory note for already-verified data: keeps status "verified" -->
              <section v-if="review.profile.status === 'verified' && review.canSendVerifiedNote" class="wv-verified-card" aria-label="Pesan pembenahan data">
                <div class="wv-verified-head">
                  <strong>Ada yang perlu dibenahi?</strong>
                  <span class="wv-sub">Kirim pesan ke wali. Statusnya tetap Terverifikasi; pesan tampil di portal wali dan dikirim WA bot TPQ.</span>
                </div>
                <div v-if="review.profile.verifiedNote" class="wv-note is-warn wv-verified-active">
                  <div>
                    <strong>Catatan aktif:</strong> {{ review.profile.verifiedNote }}
                    <span class="wv-sub wv-block-sub">
                      Dikirim<template v-if="review.profile.verifiedNoteByName"> oleh {{ review.profile.verifiedNoteByName }}</template><template v-if="review.profile.verifiedNoteAt"> · {{ timeAgo(review.profile.verifiedNoteAt, now) }}</template>
                    </span>
                  </div>
                  <button type="button" class="wv-btn wv-btn-ghost" :disabled="verifiedNoteBusy" @click="clearVerifiedNote">
                    Tandai selesai
                  </button>
                </div>
                <template v-if="review.guardians.length">
                  <label class="wv-label" for="verified-note">{{ review.profile.verifiedNote ? 'Perbarui atau kirim ulang pesan' : 'Pesan untuk wali' }}</label>
                  <textarea
                    id="verified-note"
                    v-model="verifiedNoteInput"
                    class="wv-input"
                    rows="2"
                    maxlength="500"
                    placeholder="Contoh: Mohon lengkapi RT/RW alamat atau unggah ulang foto KK yang lebih jelas"
                  ></textarea>
                  <p v-if="verifiedNoteError" class="wv-note is-danger" role="alert">{{ verifiedNoteError }}</p>
                  <div class="wv-request-actions">
                    <button type="button" class="wv-btn wv-btn-wa" :disabled="verifiedNoteBusy || !verifiedNoteInput.trim()" @click="sendVerifiedNote">
                      {{ verifiedNoteBusy ? 'Mengirim…' : 'Kirim pesan ke WA wali' }}
                    </button>
                  </div>
                </template>
                <p v-else class="wv-sub">Belum ada wali tertaut untuk dikirimi pesan.</p>
              </section>

              <template v-if="review.canVerify && ['submitted', 'needs_fix', 'verified'].includes(review.profile.status)">
                <button v-if="review.profile.status === 'verified' && !reopen" type="button" class="wv-btn wv-btn-ghost" @click="reopen = true">Ubah status atau samakan nama</button>
                <template v-else>
                  <div class="wv-group">
                    <label v-if="nameDiffers" class="wv-check">
                      <input v-model="syncName" type="checkbox" /> Pakai nama "{{ valueAt(review.profile.data, 'santri.namaLengkap') }}" sebagai nama santri di sistem
                      (ikut berubah di absensi, nilai, dan tabungan)
                    </label>
                    <p v-if="syncName && review.nameCheck" class="wv-note is-warn" role="alert">
                      Dua nama ini sangat berbeda. Kalau formulirnya milik anak lain, nama santri akan tertukar.
                    </p>
                    <p v-if="review.profile.status === 'verified'" class="wv-sub">
                      Data ini sudah terverifikasi. Pakai "Minta perbaikan" hanya bila wali harus mengirim ulang datanya.
                    </p>
                    <p v-else class="wv-sub">
                      Saat diverifikasi, jenis kelamin, tempat dan tanggal lahir<template v-if="nameDiffers && syncName">, serta nama</template>
                      ikut tersimpan di data santri (Kelola Santri). NIK, KK, alamat, dan data orang tua tetap di sini, hanya admin dan guru jilidnya yang bisa melihat.
                    </p>
                  </div>
                  <div v-if="askFix" class="wv-fix">
                    <label class="wv-label" for="fix-note">Apa yang perlu diperbaiki wali?</label>
                    <textarea id="fix-note" v-model="fixNote" class="wv-input" rows="3" maxlength="500" placeholder="Contoh: NIK belum sesuai KK"></textarea>
                    <p class="wv-sub">Dikirim ke WA wali oleh bot TPQ.</p>
                  </div>
                  <p v-if="reviewError" class="wv-note is-danger" role="alert">{{ reviewError }}</p>
                  <div class="wv-decide is-sticky">
                    <template v-if="askFix">
                      <button type="button" class="wv-btn wv-btn-ghost" :disabled="busy" @click="askFix = false">Kembali</button>
                      <button type="button" class="wv-btn wv-btn-gold" :disabled="busy || !fixNote.trim()" @click="decideReview('needs_fix')">{{ busy ? 'Mengirim…' : 'Kirim ke wali' }}</button>
                    </template>
                    <template v-else>
                      <button type="button" class="wv-btn wv-btn-ghost" :disabled="busy" @click="openFix">Minta perbaikan</button>
                      <button v-if="review.profile.status !== 'verified' || (nameDiffers && syncName)" type="button" class="wv-btn wv-btn-primary" :disabled="busy" @click="decideReview('verified')">
                        {{ busy ? 'Menyimpan…' : review.profile.status === 'verified' ? 'Simpan nama' : 'Verifikasi' }}
                      </button>
                    </template>
                  </div>
                </template>
              </template>
              <p v-else-if="!review.canVerify" class="wv-sub">
                {{ canAct(detailClass) ? 'Jilid Antum belum ditetapkan admin, jadi verifikasi, NIK, KK, dan foto KK diproses admin.' : `NIK, KK, foto KK, dan verifikasi diproses ${handledBy(detailClass)}.` }}
              </p>
            </template>
          </div>
        </section>
      </div>
    </Teleport>

    <!-- a parent who lost the code: which santri is meant -->
    <Teleport to="body">
      <div v-if="reqFor" class="wv-overlay" @click.self="closeRequest" @keydown.esc="closeRequest">
        <section class="wv-sheet" role="dialog" aria-modal="true" aria-labelledby="req-title">
          <header class="wv-sheet-head">
            <div>
              <h3 id="req-title">Pengajuan tautan</h3>
              <span class="wv-sub"><time :title="fullDateTime(reqFor.createdAt)">{{ timeAgo(reqFor.createdAt, now) }}</time></span>
            </div>
            <button type="button" class="wv-close" aria-label="Tutup" :disabled="busy" @click="closeRequest"><LineIcon name="x" :size="18" /></button>
          </header>
          <div class="wv-sheet-body">
            <div class="wv-request-head">
              <span class="wv-sub">Ditulis wali</span>
              <strong>{{ reqFor.childName }}</strong>
              <span class="wv-sub">{{ reqFor.classId ? levelName(reqFor.classId) : 'Jilid tidak diisi' }} · {{ relationLabel(reqFor.relation) }} {{ reqFor.waliName || '' }}</span>
              <span class="wv-sub">WA {{ displayPhone(reqFor.phone) }}</span>
              <p v-if="reqFor.note" class="wv-quote">"{{ reqFor.note }}"</p>
            </div>
            <label class="wv-label" for="req-santri">Santri yang dimaksud</label>
            <select id="req-santri" v-model="choice[reqFor.id]" class="wv-input">
              <option value="">Pilih santri…</option>
              <option v-for="s in candidatesFor(reqFor)" :key="s.santriId" :value="s.santriId">
                {{ s.name }} · {{ levelName(s.classId) }}{{ s.guardians.length >= 2 ? ' (sudah 2 wali)' : '' }}
              </option>
            </select>
            <div v-if="canAct(reqFor.classId)" class="wv-decide">
              <button type="button" class="wv-btn wv-btn-ghost" :disabled="busy" @click="decide(reqFor, false)">Tolak</button>
              <button type="button" class="wv-btn wv-btn-primary" :disabled="busy || !choice[reqFor.id]" @click="decide(reqFor, true)">Tautkan</button>
            </div>
            <p v-else class="wv-sub">Diproses oleh guru jilidnya atau admin.</p>
          </div>
        </section>
      </div>
    </Teleport>

    <!-- "Tautkan wali": one question, three ways -->
    <Teleport to="body">
      <div v-if="pickFor" class="wv-overlay" @click.self="pickFor = null" @keydown.esc="pickFor = null">
        <section class="wv-sheet" role="dialog" aria-modal="true" aria-labelledby="pick-title">
          <header class="wv-sheet-head">
            <div>
              <h3 id="pick-title">Tautkan wali</h3>
              <span class="wv-sub">{{ pickFor.name }} · {{ levelName(pickFor.classId) }}</span>
            </div>
            <button type="button" class="wv-close" aria-label="Tutup" :disabled="busy" @click="pickFor = null"><LineIcon name="x" :size="18" /></button>
          </header>
          <div class="wv-sheet-body">
            <button type="button" class="wv-choice" :disabled="busy" @click="pickNumber">
              <span class="wv-choice-ico" aria-hidden="true"><LineIcon name="users" :size="20" /></span>
              <span><strong>Saya tahu nomor WA walinya</strong><small>Langsung tertaut, wali dikabari lewat WA.</small></span>
            </button>
            <button type="button" class="wv-choice" :disabled="busy" @click="pickCode">
              <span class="wv-choice-ico" aria-hidden="true"><LineIcon name="link" :size="20" /></span>
              <span><strong>{{ busy ? 'Membuat kode…' : 'Kirim kode ke wali' }}</strong><small>Wali memasukkan kodenya sendiri di portal.</small></span>
            </button>
            <button v-if="pickFor.classId" type="button" class="wv-choice" :disabled="busy" @click="pickSlip">
              <span class="wv-choice-ico" aria-hidden="true"><LineIcon name="file" :size="20" /></span>
              <span><strong>Cetak slip {{ levelName(pickFor.classId) }}</strong><small>Kertas kode untuk semua yang belum tertaut.</small></span>
            </button>
          </div>
        </section>
      </div>
    </Teleport>

    <!-- the KK photo (private): shown here, never as a public link -->
    <Teleport to="body">
      <div v-if="kkView" class="wv-overlay wv-overlay-top" @click.self="kkView = null" @keydown.esc="kkView = null">
        <section class="wv-sheet wv-kk" role="dialog" aria-modal="true" aria-labelledby="kk-title">
          <header class="wv-sheet-head">
            <h3 id="kk-title">Foto KK · {{ kkView.name }}</h3>
            <button type="button" class="wv-close" aria-label="Tutup" @click="kkView = null"><LineIcon name="x" :size="18" /></button>
          </header>
          <div class="wv-sheet-body">
            <img :src="kkView.url" :alt="`Foto Kartu Keluarga ${kkView.name}`" class="wv-kk-img" />
            <a class="wv-btn wv-btn-ghost" :href="kkView.url" :download="`KK-${kkView.name}.jpg`">Unduh foto</a>
          </div>
        </section>
      </div>
    </Teleport>

    <!-- reminder to the linked wali, sent by the TPQ bot (POST /wali/admin/reminders/send) -->
    <Teleport to="body">
      <div v-if="remind" class="wv-overlay" @click.self="remind = null">
        <section class="wv-sheet" role="dialog" aria-modal="true" aria-labelledby="remind-title">
          <header class="wv-sheet-head">
            <div>
              <h3 id="remind-title">Ingatkan wali {{ remind.name }}</h3>
              <span class="wv-pill" :class="`is-${remindState(remind).tone}`">{{ remindState(remind).label }}</span>
            </div>
            <button type="button" class="wv-close" aria-label="Tutup" @click="remind = null"><LineIcon name="x" :size="18" /></button>
          </header>
          <div class="wv-sheet-body">
            <p v-if="remind.lastReminder" class="wv-note is-warn">{{ reminderText(remind.lastReminder) }}. Beri jeda beberapa hari sebelum mengingatkan lagi.</p>
            <p class="wv-label">Dikirim ke</p>
            <ul class="wv-remind-to">
              <li v-for="g in remind.guardians" :key="g.waliId">{{ relationLabel(g.relation) }} · {{ displayPhone(g.phone) }}</li>
            </ul>
            <p class="wv-label">Pesan</p>
            <p class="wv-message">{{ remindMessage }}</p>
            <p v-if="remindError" class="wv-note is-danger" role="alert">{{ remindError }}</p>
            <button type="button" class="wv-btn wv-btn-wa" :disabled="busy" @click="sendReminder(remind)">
              {{ busy ? 'Mengirim…' : 'Kirim lewat WA bot TPQ' }}
            </button>
            <p class="wv-sub wv-center">Dikirim otomatis oleh nomor WA TPQ. Malam hari (21.00–06.30) dikirim besok pagi. Cek di Pusat WhatsApp.</p>
          </div>
        </section>
      </div>
    </Teleport>

    <UnlinkWaliSheet v-if="unlinkFor" v-bind="unlinkFor" @close="unlinkFor = null" @done="afterUnlink" />
    <LinkWaliSheet v-if="linkFor" :santri="linkFor" @close="linkFor = null" @linked="afterAction(linkFor.santriId)" />

    <!-- code for one santri -->
    <Teleport to="body">
      <div v-if="codeSheet" class="wv-overlay" @click.self="codeSheet = null">
        <section class="wv-sheet" role="dialog" aria-modal="true" aria-labelledby="code-title">
          <header class="wv-sheet-head">
            <h3 id="code-title">Kode untuk {{ codeSheet.santriName }}</h3>
            <button type="button" class="wv-close" aria-label="Tutup" @click="codeSheet = null"><LineIcon name="x" :size="18" /></button>
          </header>
          <div class="wv-sheet-body">
            <p class="wv-code">{{ codeSheet.code }}</p>
            <p class="wv-sub wv-center">Berlaku sampai {{ dateTimeText(codeSheet.expiresAt) }}. Kode lama santri ini tidak berlaku lagi.</p>
            <!-- sent by the TPQ bot to the number typed here (POST /wali/admin/codes/send) -->
            <form class="wv-code-send" @submit.prevent="sendCode">
              <label for="code-phone" class="wv-label">Nomor WhatsApp wali</label>
              <div v-if="codeSheet.guardians?.length" class="wv-code-known">
                <button v-for="g in codeSheet.guardians" :key="g.waliId" type="button" class="wv-chip" :class="{ 'is-active': samePhone(codePhone, g.phone) }"
                  @click="codePhone = displayPhone(g.phone)">
                  {{ relationLabel(g.relation) }} · {{ displayPhone(g.phone) }}
                </button>
              </div>
              <input id="code-phone" v-model="codePhone" class="wv-input" type="tel" inputmode="tel" autocomplete="off" placeholder="Contoh: 0812 3456 7890" />
              <p v-if="codeError" class="wv-note is-danger" role="alert">{{ codeError }}</p>
              <p v-if="codeSentTo.length" class="wv-note is-ok" role="status">Masuk antrean WA bot: {{ codeSentTo.join(', ') }}</p>
              <button type="submit" class="wv-btn wv-btn-wa" :disabled="busy || !codePhone.trim()">
                {{ busy ? 'Mengirim…' : 'Kirim lewat WA bot TPQ' }}
              </button>
            </form>
            <p class="wv-sub wv-center">Dikirim japri oleh nomor WA TPQ. Malam hari (21.00–06.30) dikirim besok pagi.</p>
            <button type="button" class="wv-btn wv-btn-ghost" @click="copyMessage(codeSheet)">{{ copied ? 'Pesan tersalin ✓' : 'Salin pesan' }}</button>
          </div>
        </section>
      </div>
    </Teleport>

    <!-- slips for a jilid -->
    <Teleport to="body">
      <div v-if="slipOpen" class="wv-overlay" @click.self="slipOpen = false">
        <section class="wv-sheet" role="dialog" aria-modal="true" aria-labelledby="slip-title">
          <header class="wv-sheet-head">
            <h3 id="slip-title">Cetak slip kode</h3>
            <button type="button" class="wv-close" aria-label="Tutup" @click="slipOpen = false"><LineIcon name="x" :size="18" /></button>
          </header>
          <div class="wv-sheet-body">
            <label class="wv-label" for="slip-class">Jilid</label>
            <select id="slip-class" v-model="slipClass" class="wv-input" @change="loadSlipActive">
              <option v-for="c in slipClassOptions" :key="c.value" :value="c.value">{{ c.label }}</option>
            </select>
            <label class="wv-check"><input v-model="slipOnlyUnlinked" type="checkbox" /> Hanya santri yang belum tertaut wali</label>
            <!-- codes already made (maybe handed out): kept unless the person asks for new ones -->
            <div v-if="slipActive.length" class="wv-note is-warn wv-slip-active" role="status">
              <strong>{{ slipActive.length }} santri sudah punya kode yang masih berlaku:</strong>
              <ul>
                <li v-for="c in slipActive.slice(0, 6)" :key="c.santriId">{{ c.santriName }} · dibuat {{ c.createdByName || 'seseorang' }}, {{ timeAgo(c.createdAt, now) }}</li>
                <li v-if="slipActive.length > 6">dan {{ slipActive.length - 6 }} lainnya</li>
              </ul>
              <span>Mereka dilewati, jadi slip yang sudah dibagikan tetap berlaku.</span>
              <label class="wv-check"><input v-model="slipRegen" type="checkbox" /> Buat kode baru juga untuk mereka (kode lama tidak berlaku lagi)</label>
            </div>
            <!-- only when a code still valid is really replaced (by default those santri are skipped) -->
            <p v-if="slipRegen" class="wv-note is-warn">Slip berisi kode baru. Kode lama santri tersebut tidak berlaku lagi.</p>
            <p v-if="slipError" class="wv-note is-danger" role="alert">{{ slipError }}</p>
            <button type="button" class="wv-btn wv-btn-primary" :disabled="busy" @click="printSlips">
              {{ busy ? 'Membuat slip…' : 'Buat & unduh PDF' }}
            </button>
          </div>
        </section>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'
import LinkWaliSheet from '@/components/santri/LinkWaliSheet.vue'
import UnlinkWaliSheet from '@/components/santri/UnlinkWaliSheet.vue'
import { sameName } from '@/utils/nameMatch'
import { useDialog } from '@/composables/useDialog'
import { useWaliBadge } from '@/composables/useWaliBadge'
import PageSkeleton from '@/components/PageSkeleton.vue'
import LineIcon from '@/components/LineIcon.vue'
import ProfileTimeline from '@/components/wali-data/ProfileTimeline.vue'
import { STATUS, STEPS, RELATIONS, REMIND_STATUSES, getPath, displayPhone, linkCodeMessage, reminderMessage } from '@/utils/santriProfile'
import { timeAgo, dateTimeText, fullDateTime, timeOf } from '@/utils/timeAgo'
import { loadPdfLibs } from '@/utils/pdf'
import { renderSlips } from '@/utils/waliSlips'
import { loadExcelLib, downloadWorkbook } from '@/utils/excel'
import { buildSantriDataWorkbook, santriDataFilename } from '@/utils/excelExports'

const CLASS_OPTIONS = [...[1, 2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: `Jilid ${n}` })), { value: '7', label: 'Marhalah' }]
const STATUS_FILTERS = [
  { value: 'all', label: 'Semua' },
  { value: 'unlinked', label: 'Belum tertaut' },
  { value: 'remind', label: 'Perlu diingatkan' },
  { value: 'tocheck', label: 'Menunggu dicek' },
  { value: 'linkcheck', label: 'Cek tautan' },
  { value: 'needs_fix', label: 'Perlu diperbaiki' },
  { value: 'note', label: 'Perlu dibenahi' },
  { value: 'verified', label: 'Terverifikasi' },
]

const authStore = useAuthStore()
const { ask } = useDialog()
const route = useRoute()
const isAdmin = computed(() => authStore.user?.role === 'admin')
// the badge on this menu: what waits for this person's decision (refreshed after each decision here)
const { refresh: refreshWaliBadge } = useWaliBadge()
const { success: showSuccess, error: showError, warning: showWarning } = useToast()
const siteUrl = window.location.origin

const loading = ref(true)
const loadError = ref('')
const kkView = ref(null) // { url, name }: the KK photo being looked at
const rows = ref([])
const requests = ref([])
const tab = ref('todo') // todo | all | alfa
const classFilter = ref('')
const search = ref('')
const statusFilter = ref('all')
const controlsOpen = ref(false)
const busy = ref(false)
const linkFor = ref(null) // "Tautkan nomor": the santri whose parent's number is being typed
const choice = ref({})
const codeSheet = ref(null)
const copied = ref(false)
const slipOpen = ref(false)
const slipClass = ref('1')
const slipOnlyUnlinked = ref(true)
const slipError = ref('')
const review = ref(null)
const detail = ref(null) // the open santri: { santriId, part: 'ringkas' | 'data' }
const reviewLoadError = ref('')
const reopen = ref(false) // verified data: the status / name part was asked for
const askFix = ref(false) // "Minta perbaikan" was pressed: the note is asked for
const reqFor = ref(null) // the link request being looked at
const pickFor = ref(null) // "Tautkan wali": the row whose way is being chosen
const menuOpen = ref(false)
const openGroups = reactive({})
const fixNote = ref('')
const syncName = ref(false) // off: the santri's name changes only when someone asks for it
const unlinkFor = ref(null) // props of UnlinkWaliSheet
const reviewError = ref('')
const verifiedNoteInput = ref('')
const verifiedNoteError = ref('')
const verifiedNoteBusy = ref(false)
const scope = ref(null)
const remind = ref(null)
const alfa = ref(null)
const alfaBusy = ref(false)
const ALFA_STATUS = {
  queued: { label: 'Menunggu dikirim', tone: 'info' },
  sent: { label: 'Terkirim', tone: 'ok' },
  partial: { label: 'Sebagian gagal', tone: 'warn' },
  failed: { label: 'Gagal terkirim', tone: 'danger' },
  cancelled: { label: 'Dibatalkan (status dikoreksi)', tone: 'idle' },
  skipped_cap: { label: 'Melewati batas harian', tone: 'warn' },
}
const exporting = ref(false)

// Admin: every jilid. Guru: the jilid they look after (from the server, which enforces the same rule).
const classOptions = computed(() => {
  if (isAdmin.value || scope.value?.classIds === null) return CLASS_OPTIONS // admin, or a guru given "Semua jilid"
  if (!scope.value) return []
  return CLASS_OPTIONS.filter((c) => (scope.value.classIds || []).includes(c.value))
})
const seesAll = computed(() => isAdmin.value || scope.value?.classIds === null)
const scopeLabel = computed(() => classOptions.value.map((c) => c.label).join(', '))
// Where this person acts (codes, slips, reminders, link requests): the admin everywhere, a guru the jilid they teach.
// "Semua jilid" only shows more (the server says which: actClassIds).
const actIds = computed(() => (isAdmin.value ? null : scope.value?.actClassIds ?? scope.value?.classIds ?? []))
const canAct = (classId) => actIds.value === null || actIds.value.includes(String(classId || ''))
// Where this person decides on the data (the admin, and the jilid's own teacher)
const decideIds = computed(() => (isAdmin.value ? null : scope.value?.taughtClassIds ?? actIds.value))
const canDecide = (classId) => decideIds.value === null || decideIds.value.includes(String(classId || ''))
const actLabel = computed(() => CLASS_OPTIONS.filter((c) => canAct(c.value)).map((c) => c.label).join(', '))
// who handles a jilid this person only looks at
const teachersOf = (classId) => scope.value?.teachers?.[String(classId || '')] || []
const handledBy = (classId) => {
  const names = teachersOf(classId)
  return names.length ? `${names.join(', ')} (guru ${levelName(classId)}) atau admin` : 'admin'
}
const slipClassOptions = computed(() => CLASS_OPTIONS.filter((c) => canAct(c.value)))
const slipActive = ref([])
const slipRegen = ref(false)
async function loadSlipActive() {
  slipActive.value = []
  slipRegen.value = false
  if (!slipClass.value) return
  try {
    const { data } = await api.get('/wali/admin/codes/active', { params: { classId: slipClass.value }, cache: false })
    slipActive.value = Array.isArray(data) ? data : []
  } catch {
    slipActive.value = []
  }
}
function openSlips(classId = '') {
  if (classId && slipClassOptions.value.some((c) => c.value === classId)) slipClass.value = classId
  if (!slipClassOptions.value.some((c) => c.value === slipClass.value)) slipClass.value = slipClassOptions.value[0]?.value || ''
  slipError.value = ''
  slipOpen.value = true
  loadSlipActive()
}

const levelName = (id) => (String(id) === '7' ? 'Marhalah' : id ? `Jilid ${id}` : 'Tanpa jilid')
const relationLabel = (r) => RELATIONS.find((x) => x.value === r)?.label || r
const dateText = (v) => {
  const d = v?._seconds ? new Date(v._seconds * 1000) : v ? new Date(v) : null
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : ''
}
const valueAt = (data, path) => getPath(data || {}, path) ?? ''
const labelOf = (path) => STEPS.flatMap((s) => s.fields).find((f) => f.path === path)?.label || path
const shownValue = (f, v) => {
  if (!v) return '-'
  if (f.type === 'gender') return v === 'L' ? 'Laki-laki' : 'Perempuan'
  if (f.type === 'phone') return displayPhone(v)
  if (f.type === 'date') return new Date(`${v}T12:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
  return v
}

const matchStatus = (r, f) => {
  if (f === 'all') return true
  if (f === 'unlinked') return r.guardians.length === 0
  if (f === 'remind') return needsReminder(r)
  // the wali says it is not their child, or the form carries another name
  if (f === 'linkcheck') return !!(r.disputes?.length || r.nameCheck)
  if (f === 'note') return noteOpen(r)
  if (f === 'tocheck') return r.profileStatus === 'submitted' || r.hasPendingIdentity
  return r.profileStatus === f
}
const filteredByClass = computed(() => rows.value.filter((r) => !classFilter.value || r.classId === classFilter.value))

/* ---- when the row's data came in, newest first by default ("barusan", "2 menit lalu", then the date and hour) */
// the moment that matters for the row: the form sent, else last filled in, else the wali linked, else the santri added
function rowTime(r) {
  if (timeOf(r.submittedAt)) return { at: r.submittedAt, label: r.profileStatus === 'verified' ? 'Dikirim wali' : 'Dikirim' }
  if (timeOf(r.updatedAt)) return { at: r.updatedAt, label: 'Diisi wali' }
  if (timeOf(r.linkedAt)) return { at: r.linkedAt, label: 'Wali tertaut' }
  if (timeOf(r.createdAt)) return { at: r.createdAt, label: 'Santri ditambahkan' }
  return null
}
const SORTS = [
  { value: 'newest', label: 'Terbaru' },
  { value: 'oldest', label: 'Terlama' },
  { value: 'name', label: 'Nama A-Z' },
]
const sortBy = ref('newest')
const byName = (a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'id', { sensitivity: 'base', numeric: true })
function sortRows(list) {
  if (sortBy.value === 'name') return [...list].sort(byName)
  const dir = sortBy.value === 'oldest' ? 1 : -1
  return list
    .map((r) => ({ r, t: timeOf(rowTime(r)?.at) }))
    // no time known (old data): always at the end, A-Z
    .sort((a, b) => (!a.t || !b.t ? (a.t ? -1 : b.t ? 1 : byName(a.r, b.r)) : dir * (a.t - b.t) || byName(a.r, b.r)))
    .map((x) => x.r)
}
// "2 menit lalu" moves on by itself while the page is open
const now = ref(new Date())
let clockTimer = null
const visibleRows = computed(() => {
  const q = search.value.trim().toLowerCase()
  return sortRows(filteredByClass.value.filter((r) => matchStatus(r, statusFilter.value) && (!q || r.name.toLowerCase().includes(q))))
})

/* ---- laying out the list: one list, by jilid, by wali number, or by santri (linked wali count) */
const GROUPINGS = [
  { value: 'none', label: 'Tanpa' },
  { value: 'jilid', label: 'Per jilid' },
  { value: 'phone', label: 'Per nomor wali' },
  { value: 'santri', label: 'Per santri (jumlah wali)' },
]
const GROUP_KEY = 'wv-group-by'
const readGroupBy = () => {
  try {
    const v = localStorage.getItem(GROUP_KEY)
    return GROUPINGS.some((o) => o.value === v) ? v : 'none'
  } catch {
    return 'none'
  }
}
const groupBy = ref(readGroupBy())
const onlyShared = ref(false)
const onlyMultiWali = ref(false)
const activeControlCount = computed(() =>
  (statusFilter.value !== 'all' ? 1 : 0) + (sortBy.value !== 'newest' ? 1 : 0) + (groupBy.value !== 'none' ? 1 : 0),
)
function setGroupBy(v) {
  groupBy.value = v
  try {
    localStorage.setItem(GROUP_KEY, v)
  } catch {
    /* private mode: for this visit only */
  }
}
const groupedRows = computed(() => {
  const list = visibleRows.value
  if (!list.length) return []
  if (groupBy.value === 'jilid') {
    const by = new Map()
    for (const r of list) {
      const k = r.classId || ''
      if (!by.has(k)) by.set(k, [])
      by.get(k).push(r)
    }
    return [...by.entries()]
      .sort(([a], [b]) => (a || '99').localeCompare(b || '99', undefined, { numeric: true }))
      .map(([k, rows]) => ({ key: `j${k}`, title: levelName(k), note: `${rows.length} santri`, rows }))
  }
  if (groupBy.value === 'phone') {
    // a child with two wali shows under both numbers; a child with none at the end
    const by = new Map()
    const none = []
    for (const r of list) {
      if (!r.guardians.length) none.push(r)
      for (const g of r.guardians) {
        if (!by.has(g.phone)) by.set(g.phone, { relation: g.relation, rows: [] })
        by.get(g.phone).rows.push(r)
      }
    }
    const groups = [...by.entries()]
      .filter(([, g]) => !onlyShared.value || g.rows.length > 1)
      .sort(([pa, a], [pb, b]) => b.rows.length - a.rows.length || pa.localeCompare(pb))
      .map(([phone, g]) => ({ key: `p${phone}`, title: `${relationLabel(g.relation)} · ${displayPhone(phone)}`, note: `${g.rows.length} santri`, rows: g.rows }))
    if (none.length && !onlyShared.value) groups.push({ key: 'pnone', title: 'Belum ada wali tertaut', note: `${none.length} santri`, rows: none })
    return groups
  }
  if (groupBy.value === 'santri') {
    // group santri by how many linked wali accounts they have (most wali first)
    const byCount = new Map()
    for (const r of list) {
      const n = r.guardians.length
      if (onlyMultiWali.value && n <= 1) continue
      if (!byCount.has(n)) byCount.set(n, [])
      byCount.get(n).push(r)
    }
    return [...byCount.entries()]
      .sort(([a], [b]) => b - a)
      .map(([n, rows]) => ({
        key: `sw${n}`,
        title: n === 0 ? 'Belum ada wali tertaut' : `${n} wali tertaut`,
        note: `${rows.length} santri`,
        rows,
      }))
  }
  return [{ key: 'all', title: '', note: '', rows: list }]
})

// who was told that it waits: the jilid's teacher (until a time), or the admin already
const clock = (v) => {
  const d = v?._seconds ? new Date(v._seconds * 1000) : v ? new Date(v) : null
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }) : ''
}
function routingText(r) {
  const w = r.routing
  if (!w || !(r.profileStatus === 'submitted' || r.hasPendingIdentity)) return ''
  if (w.status === 'waiting') return `Dikabarkan ke ${w.teacherNames || 'guru jilidnya'} · diteruskan ke admin pukul ${clock(w.dueAt)} bila belum diproses`
  if (w.reason === 'no-teacher') return 'Langsung ke admin: guru jilid ini belum mengaktifkan WA di Notifikasi WA'
  return `Belum diproses ${w.teacherNames || 'guru jilidnya'} dalam 30 menit, sudah diteruskan ke admin`
}
const countFor = (f) => filteredByClass.value.filter((r) => matchStatus(r, f)).length
const stats = computed(() => ({
  linked: filteredByClass.value.filter((r) => r.guardians.length).length,
  verified: filteredByClass.value.filter((r) => r.profileStatus === 'verified').length,
}))
const menuItems = computed(() => [
  ...(slipClassOptions.value.length ? [{ key: 'slip', label: 'Cetak slip kode', icon: 'file' }] : []),
  // the full data (NIK / KK in full): admin only
  ...(isAdmin.value ? [{ key: 'excel', label: exporting.value ? 'Menyiapkan…' : 'Export Excel', icon: 'table', disabled: exporting.value || !visibleRows.value.length }] : []),
  ...(isAdmin.value ? [{ key: 'alfa', label: 'Kabar alfa', icon: 'info' }] : []),
])
function runMenu(m) {
  menuOpen.value = false
  if (m.key === 'slip') openSlips()
  else if (m.key === 'excel') exportExcel()
  else openAlfa()
}

/* ---- what one santri needs from this person: one thing at a time, in this order */
const REMIND_REST_DAYS = 3 // reminded, just linked or just asked to correct (the bot told them): nothing to do but wait
const toldAt = (r) => Math.max(timeOf(r.lastReminder?.at), timeOf(r.linkedAt), timeOf(r.reviewedAt), noteOpen(r) ? timeOf(r.verifiedNoteAt) : 0)
const NEED_LABEL = { decide: 'Putuskan', check: 'Periksa', link: 'Tautkan wali', remind: 'Ingatkan' }
const BIG_LABEL = { check: 'Periksa data ananda', link: 'Tautkan wali', remind: 'Ingatkan wali lewat WA bot' }
function need(r) {
  if (!r) return null
  const as = (key, waiting = false) => ({ key, label: NEED_LABEL[key], waiting })
  if (canAct(r.classId) && (r.disputes?.length || r.nameCheck)) return as('decide')
  if (canDecide(r.classId) && (r.profileStatus === 'submitted' || r.hasPendingIdentity)) return as('check')
  if (!canAct(r.classId)) return null
  // sent, but this teacher's jilid is not set by the admin: the admin verifies
  if (r.profileStatus === 'submitted' || r.hasPendingIdentity) return as('admin', true)
  if (!r.guardians.length) return as('link')
  if (needsReminder(r)) return as('remind', now.value.getTime() - toldAt(r) < REMIND_REST_DAYS * 86400000)
  return null
}
// the same question for a jilid this person only looks at: what its teacher has to do
function pendingOf(r) {
  if (r.disputes?.length || r.nameCheck) return 'decide'
  if (r.profileStatus === 'submitted' || r.hasPendingIdentity) return 'check'
  if (!r.guardians.length) return 'link'
  return needsReminder(r) ? 'remind' : ''
}
function act(r) {
  const key = need(r)?.key
  if (key === 'check') openDetail(r, 'data')
  else if (key === 'link') pickFor.value = r
  else if (key === 'remind') openRemind(r)
  else openDetail(r)
}
function rowState(r) {
  if (r.disputes?.length) return { label: 'Bukan anaknya', tone: 'warn' }
  if (r.nameCheck) return { label: 'Cek nama', tone: 'warn' }
  if (r.hasPendingIdentity) return { label: 'Ubah identitas', tone: 'warn' }
  // no wali: nobody to ask, whatever the form says (but a form sent is checked first, as in need())
  if (!r.guardians.length && r.profileStatus !== 'submitted') return { label: 'Belum tertaut', tone: 'idle' }
  if (noteOpen(r)) return { label: 'Perlu dibenahi', tone: 'warn' }
  if (r.profileStatus === 'verified') return { ok: true }
  return STATUS[r.profileStatus] || STATUS.empty
}
const waliText = (r) => (r.guardians.length ? r.guardians.map((g) => `${relationLabel(g.relation)} ${displayPhone(g.phone)}`).join(', ') : 'Belum ada wali')
function needSub(r, key) {
  const at = levelName(r.classId)
  if (key === 'decide') return `${at} · ${r.disputes?.length ? 'Wali menyatakan bukan anaknya' : `Formulir atas nama ${r.nameCheck}`}`
  if (key === 'check') return `${at} · ${r.profileStatus === 'submitted' ? `Dikirim ${timeAgo(r.submittedAt, now.value)}` : 'Minta ubah identitas'}`
  if (key === 'remind') return `${at} · ${remindState(r).label}`
  return at
}
const GROUP_LIMIT = 8
const GROUPS = [
  { key: 'check', title: 'Menunggu dicek' },
  { key: 'requests', title: 'Pengajuan tautan' },
  { key: 'decide', title: 'Cek tautan' },
  { key: 'link', title: 'Belum tertaut' },
  { key: 'remind', title: 'Perlu diingatkan', hint: 'Wali sudah tertaut, datanya belum selesai atau perlu dibenahi. WA bot TPQ yang mengirim pengingatnya.' },
]
const needs = computed(() => filteredByClass.value.map((r) => ({ r, n: need(r) })).filter((x) => x.n))
const openRequests = computed(() => requests.value.filter((q) => canAct(q.classId) && (!classFilter.value || !q.classId || q.classId === classFilter.value)))
const todoTotal = computed(() => needs.value.filter((x) => !x.n.waiting).length + openRequests.value.length)
const todoGroups = computed(() => {
  const q = search.value.trim().toLowerCase()
  const has = (name) => !q || String(name || '').toLowerCase().includes(q)
  return GROUPS.map((g) => {
    const items = g.key === 'requests'
      ? openRequests.value.filter((x) => has(x.childName)).map((x) => ({
          id: `q${x.id}`,
          request: x,
          name: x.childName,
          sub: `${x.classId ? levelName(x.classId) : 'Jilid tidak diisi'} · ${relationLabel(x.relation)} ${x.waliName || ''} · ${timeAgo(x.createdAt, now.value)}`.replace(/\s+/g, ' '),
          label: 'Periksa',
        }))
      : needs.value
          .filter((x) => x.n.key === g.key && !x.n.waiting && has(x.r.name))
          // the longest wait first; the others by jilid, then name
          .sort((a, b) => (g.key === 'check' ? timeOf(a.r.submittedAt) - timeOf(b.r.submittedAt) : 0) || String(a.r.classId).localeCompare(String(b.r.classId)) || byName(a.r, b.r))
          .map(({ r, n }) => ({ id: r.santriId, row: r, name: r.name, sub: needSub(r, g.key), label: n.label }))
    const all = openGroups[g.key] || items.length <= GROUP_LIMIT + 2
    return { ...g, items, shown: all ? items : items.slice(0, GROUP_LIMIT), more: all ? 0 : items.length - GROUP_LIMIT }
  }).filter((g) => g.items.length)
})
const found = (r) => {
  const q = search.value.trim().toLowerCase()
  return !q || String(r.name || '').toLowerCase().includes(q)
}
// folded under the tasks: nothing to press, but never hidden
const WAITS = [
  { key: 'remind', title: 'Menunggu wali', hint: `Sudah dikabari. Setelah ${REMIND_REST_DAYS} hari muncul di Perlu diingatkan bila belum selesai.` },
  { key: 'admin', title: 'Menunggu admin', hint: 'Jilid Antum belum ditetapkan admin, jadi data ini diperiksa admin.' },
]
const waitGroups = computed(() => WAITS.map((w) => {
  const items = needs.value
    .filter((x) => x.n.waiting && x.n.key === w.key && found(x.r))
    .sort((a, b) => toldAt(b.r) - toldAt(a.r) || byName(a.r, b.r))
    .map(({ r }) => ({ r, sub: w.key === 'admin' ? needSub(r, 'check') : `${needSub(r, 'remind')} · dikabari ${timeAgo(toldAt(r), now.value)}` }))
  const names = items.slice(0, 3).map((x) => x.r.name).join(', ')
  return { ...w, items, preview: items.length > 3 ? `${names}, +${items.length - 3} lagi` : names }
}).filter((w) => w.items.length))

// "Semua jilid": what still waits in the jilid this person only looks at, by jilid
const OTHER_LABEL = { check: 'menunggu dicek', decide: 'cek tautan', link: 'belum tertaut', remind: 'belum selesai diisi' }
const others = computed(() => {
  if (isAdmin.value || !seesAll.value || !scope.value) return []
  const by = new Map()
  const at = (id) => {
    const k = String(id || '')
    if (!by.has(k)) by.set(k, { classId: k, items: [], requests: 0 })
    return by.get(k)
  }
  for (const r of filteredByClass.value) {
    const key = canAct(r.classId) ? '' : pendingOf(r)
    if (key && found(r)) at(r.classId).items.push({ r, key, label: key === 'remind' ? remindState(r).label : rowState(r).label })
  }
  if (!search.value.trim()) {
    for (const q of requests.value) if (!canAct(q.classId) && (!classFilter.value || q.classId === classFilter.value)) at(q.classId).requests += 1
  }
  return [...by.values()]
    .sort((a, b) => (a.classId || '99').localeCompare(b.classId || '99', undefined, { numeric: true }))
    .map((o) => {
      const order = Object.keys(OTHER_LABEL)
      const parts = order.map((k) => [o.items.filter((x) => x.key === k).length, OTHER_LABEL[k]])
      parts.splice(1, 0, [o.requests, 'pengajuan tautan'])
      return {
        ...o,
        items: o.items.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key) || byName(a.r, b.r)),
        total: o.items.length + o.requests,
        summary: parts.filter(([n]) => n).map(([n, t]) => `${n} ${t}`).join(' · '),
        who: teachersOf(o.classId).length ? `Guru: ${teachersOf(o.classId).join(', ')}` : 'Belum ada guru yang ditetapkan, ditangani admin',
      }
    })
})
// "Semua beres" only when nothing waits anywhere this person sees
const doneText = computed(() => {
  if (search.value.trim()) return waitGroups.value.length || others.value.length ? 'Tidak ada tugas Antum yang cocok.' : 'Tidak ada yang cocok di sini. Coba tab Semua.'
  const waits = waitGroups.value.reduce((n, w) => n + w.items.length, 0)
  const away = others.value.reduce((n, o) => n + o.total, 0)
  if (!waits && !away) return 'Semua beres. Tidak ada yang perlu ditindak.'
  const rest = [waits && `${waits} menunggu`, away && `${away} di jilid lain`].filter(Boolean).join(', ')
  return `${actIds.value?.length === 0 ? 'Tidak ada tugas untuk Antum' : 'Tugas Antum beres'}. Masih ada ${rest}.`
})
const nameDiffers = computed(() => {
  const formName = valueAt(review.value?.profile?.data, 'santri.namaLengkap')
  return !!formName && formName !== review.value?.santri?.name
})

// quiet: refresh after an action without the skeleton, so the list keeps its scroll position
async function load({ quiet = false } = {}) {
  if (!quiet) loading.value = true
  loadError.value = ''
  try {
    const [p, q, sc] = await Promise.all([
      api.get('/wali/admin/progress', { cache: false }),
      api.get('/wali/admin/link-requests', { cache: false }),
      api.get('/wali/admin/scope', { cache: false }),
    ])
    rows.value = p.data || []
    requests.value = q.data || []
    scope.value = sc.data || null
    refreshWaliBadge()
  } catch (err) {
    loadError.value = err.response?.data?.error || 'Data belum bisa dimuat.'
  } finally {
    loading.value = false
  }
}

// after an action: that row alone is asked again, never the whole list
async function refreshRow(santriId) {
  if (!santriId) return
  try {
    const { data } = await api.get('/wali/admin/progress', { params: { santriId }, cache: false })
    const fresh = (data || []).find((r) => r.santriId === santriId)
    const at = rows.value.findIndex((r) => r.santriId === santriId)
    if (fresh && at >= 0) rows.value.splice(at, 1, fresh)
    else if (fresh) rows.value.push(fresh)
    else if (at >= 0) rows.value.splice(at, 1)
    refreshWaliBadge({ force: true, fresh: true })
  } catch {
    await load({ quiet: true })
  }
}
// the row, and the open sheet of that santri
async function afterAction(santriId) {
  await refreshRow(santriId)
  if (detail.value?.santriId === santriId) await openReview({ santriId }, { quiet: true })
}

/* ---- Excel: the rows on screen (jilid, status and search applied), with everything the wali filled in */
async function exportExcel() {
  if (exporting.value || !visibleRows.value.length) return
  exporting.value = true
  try {
    const exportedAt = new Date()
    const [{ data }, ExcelJS] = await Promise.all([
      api.get('/wali/admin/export', { params: { classId: classFilter.value || undefined }, cache: false }),
      loadExcelLib(),
    ])
    const order = new Map(visibleRows.value.map((r, i) => [r.santriId, i]))
    const rows = (data || []).filter((r) => order.has(r.santriId)).sort((a, b) => order.get(a.santriId) - order.get(b.santriId))
    const parts = [
      classFilter.value && levelName(classFilter.value),
      statusFilter.value !== 'all' && STATUS_FILTERS.find((f) => f.value === statusFilter.value)?.label,
      search.value.trim() && `cari "${search.value.trim()}"`,
    ].filter(Boolean)
    const workbook = buildSantriDataWorkbook(ExcelJS, {
      rows, steps: STEPS, status: STATUS, relations: RELATIONS, exportedAt,
      filterLabel: parts.length ? `Filter: ${parts.join(', ')}` : 'Semua santri aktif',
    })
    const filename = santriDataFilename({ filtered: parts.length > 0, date: exportedAt })
    await downloadWorkbook(workbook, filename)
    showSuccess(`${rows.length} santri diekspor ke ${filename}`)
  } catch (err) {
    showError(err.response?.data?.error || 'Gagal mengekspor Excel. Coba lagi.')
  } finally {
    exporting.value = false
  }
}

/* ---- kabar alfa (admin) */
async function loadAlfa() {
  try {
    const { data } = await api.get('/wali/admin/alfa', { cache: false })
    alfa.value = data
  } catch (err) {
    showError(err.response?.data?.error || 'Kabar alfa belum bisa dimuat')
  }
}
function openAlfa() {
  tab.value = 'alfa'
  loadAlfa()
}
async function sendCorrections() {
  alfaBusy.value = true
  try {
    const { data } = await api.post('/wali/admin/alfa/corrections')
    showSuccess(data.queued ? `${data.queued} permintaan maaf masuk antrean WhatsApp bot` : 'Tidak ada permintaan maaf yang tertunda')
    await loadAlfa()
  } catch (err) {
    showError(err.response?.data?.error || 'Belum bisa dikirim')
  } finally {
    alfaBusy.value = false
  }
}
async function toggleAlfa() {
  alfaBusy.value = true
  try {
    const { data } = await api.put('/wali/admin/alfa', { enabled: !alfa.value.enabled })
    alfa.value = { ...alfa.value, enabled: data.enabled }
    showSuccess(data.enabled ? 'Kabar alfa aktif' : 'Kabar alfa dijeda')
  } catch (err) {
    showError(err.response?.data?.error || 'Belum bisa diubah')
  } finally {
    alfaBusy.value = false
  }
}

/* ---- reminders: the teacher japri's the wali from their own WhatsApp; the page only records that it happened */
function needsReminder(r) {
  return r.guardians.length > 0 && (REMIND_STATUSES.includes(r.profileStatus) || noteOpen(r))
}
// verified, with a correction still asked of the wali ("Perlu dibenahi")
function noteOpen(r) {
  return r.profileStatus === 'verified' && !!r.verifiedNote
}
function remindState(r) {
  return noteOpen(r) ? { label: 'Perlu dibenahi', tone: 'warn' } : STATUS[r.profileStatus] || STATUS.empty
}
function reminderText(rem) {
  const when = timeAgo(rem?.at, now.value)
  if (!when) return ''
  return `Diingatkan ${when}${rem.byName ? ` oleh ${rem.byName}` : ''}${rem.count > 1 ? ` (${rem.count}x)` : ''}`
}
const remindMessage = computed(() => remind.value
  ? reminderMessage({
    santriName: remind.value.name,
    status: noteOpen(remind.value) ? 'verified_note' : remind.value.profileStatus,
    note: noteOpen(remind.value) ? remind.value.verifiedNote : remind.value.adminNote,
    siteUrl,
    senderName: authStore.user?.displayName || '',
  })
  : '')
const waTo = (phone, text) => `https://wa.me/${String(phone || '').replace(/\D/g, '')}?text=${encodeURIComponent(text)}`
const remindError = ref('')
function openRemind(r) {
  remindError.value = ''
  remind.value = r
}
// the TPQ bot sends it (to every wali of this santri); the backend refuses a second one the same day
async function sendReminder(r) {
  busy.value = true
  remindError.value = ''
  try {
    const { data } = await api.post('/wali/admin/reminders/send', { santriId: r.santriId })
    const row = rows.value.find((x) => x.santriId === r.santriId)
    if (row) row.lastReminder = data.lastReminder
    remind.value = null
    if (detail.value?.santriId === r.santriId) openReview({ santriId: r.santriId }, { quiet: true })
    showSuccess(`Pengingat masuk antrean WA bot (${data.queued} wali)`)
  } catch (err) {
    remindError.value = err.response?.data?.error || 'Pengingat belum terkirim. Coba lagi.'
  } finally {
    busy.value = false
  }
}

/* ---- codes */
// A code still valid (made by someone, maybe already handed out) is not replaced without asking
async function makeCode(r, { replace = false } = {}) {
  busy.value = true
  try {
    const { data } = await api.post('/wali/admin/codes', { santriId: r.santriId, replace })
    copied.value = false
    codePhone.value = ''
    codeError.value = ''
    codeSentTo.value = []
    codeSheet.value = { ...data, santriId: data.santriId || r.santriId, guardians: r.guardians || [] }
  } catch (err) {
    const active = err.response?.status === 409 ? err.response?.data?.activeCode : null
    if (!active) return showError(err.response?.data?.error || 'Kode belum bisa dibuat')
    busy.value = false
    const ok = await ask({
      title: `${r.name} sudah punya kode`,
      message: `Kode yang masih berlaku dibuat oleh ${active.createdByName || 'seseorang'} (${timeAgo(active.createdAt, now.value)}), mungkin sudah dibagikan ke wali. Bila dibuat kode baru, kode itu tidak berlaku lagi.`,
      tone: 'danger',
      confirmText: 'Buat kode baru',
      cancelText: 'Batal',
    })
    if (ok) await makeCode(r, { replace: true })
  } finally {
    busy.value = false
  }
}
/* ---- "Tautkan wali": the number is known, or a code goes to the parent */
function pickNumber() {
  linkFor.value = { santriId: pickFor.value.santriId, name: pickFor.value.name }
  pickFor.value = null
}
async function pickCode() {
  const r = pickFor.value
  await makeCode(r)
  if (codeSheet.value) pickFor.value = null
}
function pickSlip() {
  const { classId } = pickFor.value
  pickFor.value = null
  openSlips(classId)
}
const messageFor = (c) => linkCodeMessage({ santriName: c.santriName, code: c.code, expiresAt: c.expiresAt, siteUrl })
// wa.me without a number: the teacher picks the parent's chat (a private message, not the group)
const codePhone = ref('')
const codeError = ref('')
const codeSentTo = ref([])
const digits = (p) => String(p || '').replace(/\D/g, '').replace(/^0/, '62')
const samePhone = (a, b) => !!a && digits(a) === digits(b)
// the TPQ bot sends the code to the number typed (or tapped); the sheet stays open for the other parent
async function sendCode() {
  busy.value = true
  codeError.value = ''
  try {
    const { data } = await api.post('/wali/admin/codes/send', { santriId: codeSheet.value.santriId, code: codeSheet.value.code, phone: codePhone.value })
    const shown = displayPhone(data.phone)
    if (!codeSentTo.value.includes(shown)) codeSentTo.value.push(shown)
    codePhone.value = ''
    showSuccess(`Kode masuk antrean WA bot ke ${shown}`)
  } catch (err) {
    codeError.value = err.response?.data?.error || 'Kode belum terkirim. Coba lagi.'
  } finally {
    busy.value = false
  }
}
async function copyMessage(c) {
  try {
    await navigator.clipboard.writeText(messageFor(c))
    copied.value = true
  } catch {
    showError('Tidak bisa menyalin otomatis. Tekan lama pada kode untuk menyalin.')
  }
}

async function printSlips() {
  busy.value = true
  slipError.value = ''
  try {
    const { data } = await api.post('/wali/admin/codes/class', { classId: slipClass.value, onlyUnlinked: slipOnlyUnlinked.value, skipActive: !slipRegen.value })
    if (!data.length) {
      slipError.value = slipActive.value.length && !slipRegen.value
        ? 'Santri yang tersisa sudah punya kode yang masih berlaku. Centang "Buat kode baru juga" bila slipnya hilang.'
        : slipOnlyUnlinked.value ? 'Semua santri di jilid ini sudah tertaut wali.' : 'Tidak ada santri aktif di jilid ini.'
      return
    }
    const { jsPDF } = await loadPdfLibs()
    const doc = renderSlips({
      jsPDF,
      siteUrl,
      slips: data.map((c) => ({ santriName: c.santriName, classLabel: levelName(c.classId), code: c.code, expiresAt: c.expiresAt })),
    })
    doc.save(`Slip-Kode-Wali-${levelName(slipClass.value).replace(' ', '-')}.pdf`)
    showSuccess(`${data.length} slip kode dibuat`)
    slipOpen.value = false
  } catch (err) {
    slipError.value = err.response?.data?.error || 'Slip belum bisa dibuat.'
  } finally {
    busy.value = false
  }
}

/* ---- requests */
function openRequest(q) {
  if (choice.value[q.id] === undefined) choice.value[q.id] = ''
  reqFor.value = q
}
function closeRequest() {
  if (!busy.value) reqFor.value = null
}
function candidatesFor(q) {
  const list = rows.value.filter((r) => !q.classId || r.classId === q.classId)
  const words = String(q.childName || '').toLowerCase().split(/\s+/).filter(Boolean)
  const score = (r) => words.filter((w) => r.name.toLowerCase().includes(w)).length
  return [...list].sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name))
}
async function confirmLink(q) {
  const s = rows.value.find((r) => r.santriId === choice.value[q.id])
  if (!s) return false
  const differs = !sameName(q.childName, s.name)
  const otherClass = q.classId && s.classId && q.classId !== s.classId
  return ask({
    title: differs ? 'Namanya berbeda!' : 'Sudah orang yang benar?',
    message: differs
      ? `Wali menulis "${q.childName}", tapi yang dipilih ${s.name}. Kalau salah, wali ini menerima kabar anak orang lain.`
      : 'Wali ini akan bisa melihat data ananda dan menerima kabarnya.',
    tone: differs ? 'danger' : 'default',
    groups: [
      { label: 'Ditulis wali', tone: differs ? 'danger' : '', items: [q.childName, q.classId ? levelName(q.classId) : 'Jilid tidak diisi', `${relationLabel(q.relation)} ${q.waliName || ''} ${displayPhone(q.phone)}`.replace(/\s+/g, ' ')] },
      { label: 'Ditautkan ke', tone: differs ? 'danger' : '', items: [s.name, `${levelName(s.classId)}${otherClass ? ' (beda jilid)' : ''}`, s.guardians.length ? `Wali saat ini: ${s.guardians.map((g) => `${relationLabel(g.relation)} ${displayPhone(g.phone)}`).join(', ')}` : 'Belum ada wali'] },
    ],
    confirmText: differs ? 'Sudah dicek, tautkan' : 'Ya, tautkan',
    cancelText: 'Periksa lagi',
  })
}
async function decide(q, approve) {
  let reason = ''
  if (!approve) {
    reason = await ask({
      title: 'Tolak pengajuan?',
      message: `Pengajuan tautan untuk ${q.childName}. Alasan ini akan dilihat oleh wali.`,
      tone: 'danger',
      confirmText: 'Tolak pengajuan',
      input: { label: 'Alasan', value: 'Nama santri tidak ditemukan', required: true, maxlength: 300, multiline: true },
    })
    if (reason === null) return
  }
  // who is linked to whom, side by side, before anything is saved (a parent was once linked to another child this way)
  if (approve && !(await confirmLink(q))) return
  busy.value = true
  try {
    await api.post(`/wali/admin/link-requests/${q.id}/decide`, { approve, santriId: choice.value[q.id], reason, confirmName: approve })
    showSuccess(approve ? 'Wali sudah ditautkan, dikabari lewat WA' : 'Pengajuan ditolak, wali dikabari lewat WA')
    requests.value = requests.value.filter((x) => x.id !== q.id)
    reqFor.value = null
    if (approve) await refreshRow(choice.value[q.id])
    else refreshWaliBadge({ force: true, fresh: true })
  } catch (err) {
    showError(err.response?.data?.error || 'Gagal memproses pengajuan')
  } finally {
    busy.value = false
  }
}

/* ---- one santri: the sheet opens at once with what the list knows, the rest follows */
const detailRow = computed(() => (detail.value ? rows.value.find((r) => r.santriId === detail.value.santriId) || null : null))
const detailStatus = computed(() => review.value?.profile.status || detailRow.value?.profileStatus || 'empty')
const detailClass = computed(() => detailRow.value?.classId || review.value?.santri.classId || '')
const detailGuardians = computed(() => review.value?.guardians || detailRow.value?.guardians || [])
const detailNeed = computed(() => need(detailRow.value))
// the last line of the story: what is being waited for
const nextStep = computed(() => {
  const st = detailStatus.value
  if (review.value?.profile.pendingIdentity) return 'Menunggu keputusan perubahan identitas'
  if (st === 'verified') return ''
  if (st === 'submitted') return 'Menunggu dicek guru jilidnya atau admin'
  if (st === 'needs_fix') return 'Menunggu perbaikan dari wali'
  if (!detailGuardians.value.length) return 'Menunggu wali ditautkan'
  return st === 'draft' ? 'Menunggu wali menyelesaikan isian' : 'Menunggu wali mengisi data'
})
const sheetEl = ref(null)
function showPart(part) {
  detail.value.part = part
  if (sheetEl.value) sheetEl.value.scrollTop = 0
}
function openDetail(r, part = 'ringkas') {
  review.value = null
  detail.value = { santriId: r.santriId, part }
  openReview(r)
}
// busy: an action is on its way, the sheet waits for it
function closeDetail({ force = false } = {}) {
  if (!force && (busy.value || verifiedNoteBusy.value)) return
  detail.value = null
  review.value = null
}
async function openReview(r, { quiet = false } = {}) {
  reviewLoadError.value = ''
  if (!quiet) {
    reviewError.value = ''
    fixNote.value = ''
    verifiedNoteInput.value = ''
    verifiedNoteError.value = ''
    syncName.value = false
    reopen.value = false
    askFix.value = false
  }
  try {
    const { data } = await api.get(`/wali/admin/santri/${r.santriId}`, { cache: false })
    // a late answer for a sheet that is closed, or about another santri, is dropped
    if (detail.value?.santriId === r.santriId) review.value = data
  } catch (err) {
    if (detail.value?.santriId !== r.santriId) return
    reviewLoadError.value = err.response?.data?.error || 'Data belum bisa dibuka'
    if (review.value) showError(reviewLoadError.value)
  }
}
function openFix() {
  askFix.value = true
  setTimeout(() => document.getElementById('fix-note')?.focus(), 60)
}
async function sendVerifiedNote() {
  if (!review.value || !verifiedNoteInput.value.trim()) return
  verifiedNoteBusy.value = true
  verifiedNoteError.value = ''
  try {
    const { data } = await api.post(`/wali/admin/santri/${review.value.santri.id}/verified-note`, { note: verifiedNoteInput.value })
    review.value = data
    verifiedNoteInput.value = ''
    showSuccess('Pesan pembenahan dikirim ke WA wali, status tetap terverifikasi')
    refreshRow(data.santri.id)
  } catch (err) {
    verifiedNoteError.value = err.response?.data?.error || 'Pesan pembenahan belum bisa dikirim'
  } finally {
    verifiedNoteBusy.value = false
  }
}
async function clearVerifiedNote() {
  if (!review.value) return
  verifiedNoteBusy.value = true
  verifiedNoteError.value = ''
  try {
    const { data } = await api.delete(`/wali/admin/santri/${review.value.santri.id}/verified-note`)
    review.value = data
    showSuccess('Catatan pembenahan ditandai selesai')
    refreshRow(data.santri.id)
  } catch (err) {
    verifiedNoteError.value = err.response?.data?.error || 'Gagal menandai selesai'
  } finally {
    verifiedNoteBusy.value = false
  }
}
async function decideReview(decision) {
  const rename = decision === 'verified' && nameDiffers.value && syncName.value
  const veryDifferent = rename && !!review.value.nameCheck
  if (veryDifferent && !(await ask({
    title: 'Ganti nama santri?',
    message: `${review.value.santri.name} akan bernama "${valueAt(review.value.profile.data, 'santri.namaLengkap')}" di absensi, nilai, dan tabungan. Dua nama ini sangat berbeda: pastikan formulirnya memang milik anak ini.`,
    tone: 'danger',
    confirmText: 'Ya, ganti nama',
    cancelText: 'Periksa lagi',
  }))) return
  busy.value = true
  reviewError.value = ''
  const id = review.value.santri.id
  try {
    const { data } = await api.post(`/wali/admin/santri/${id}/review`, { decision, note: fixNote.value, syncName: rename, confirmName: veryDifferent })
    closeDetail({ force: true })
    showSuccess(decision === 'verified'
      ? (data?.sync?.name ? `Data terverifikasi, wali dikabari lewat WA. Nama santri sekarang "${data.sync.name}".` : 'Data terverifikasi, wali dikabari lewat WA')
      : 'Permintaan perbaikan dikirim ke WA wali')
    if (data?.sync?.nameSkipped) showWarning(data.sync.nameSkipped)
    refreshRow(id)
  } catch (err) {
    reviewError.value = err.response?.data?.error || 'Gagal menyimpan'
  } finally {
    busy.value = false
  }
}
async function decideIdentity(approve) {
  const newName = approve ? review.value.profile.pendingIdentity?.['santri.namaLengkap'] : ''
  if (newName && !sameName(newName, review.value.santri.name) && !(await ask({
    title: 'Nama baru sangat berbeda',
    message: `${review.value.santri.name} akan bernama "${newName}" di absensi, nilai, dan tabungan. Pastikan perubahan ini memang untuk anak ini.`,
    tone: 'danger',
    confirmText: 'Ya, setujui',
    cancelText: 'Periksa lagi',
  }))) return
  busy.value = true
  const id = review.value.santri.id
  try {
    const { data } = await api.post(`/wali/admin/santri/${id}/identity`, { approve, syncName: !!newName })
    closeDetail({ force: true })
    showSuccess(approve ? 'Perubahan identitas disetujui, wali dikabari lewat WA' : 'Perubahan identitas ditolak, wali dikabari lewat WA')
    if (data?.sync?.nameSkipped) showWarning(data.sync.nameSkipped)
    refreshRow(id)
  } catch (err) {
    showError(err.response?.data?.error || 'Gagal menyimpan')
  } finally {
    busy.value = false
  }
}
async function openKk() {
  try {
    const { data } = await api.get(`/wali/admin/santri/${review.value.santri.id}/kk`, { cache: false })
    kkView.value = { url: data.url, name: review.value.santri.name || 'santri' }
  } catch (err) {
    showError(err.response?.data?.error || 'Foto KK tidak bisa dibuka')
  }
}
// Letting a wali go / emptying a form of the wrong family: the sheet asks why, and what happens to the form.
// The detail is read first: only the server knows whether a form is there, who filled it in, and who may empty it.
async function openUnlink(mode, target, g = null) {
  const santriId = target.santriId || target.santri?.id
  if (!santriId || busy.value) return
  busy.value = true
  try {
    const { data } = await api.get(`/wali/admin/santri/${santriId}`, { cache: false })
    const others = (data.guardians || []).some((x) => x.waliId !== g?.waliId)
    unlinkFor.value = {
      mode,
      santri: { santriId, name: data.santri.name },
      guardian: g,
      hasForm: data.profile.status !== 'empty',
      formName: valueAt(data.profile.data, 'santri.namaLengkap'),
      filledByThis: !!g && (!data.filledBy || data.filledBy === g.waliId),
      others: mode !== 'clear' && others,
      canDecide: !!data.canVerify,
      candidates: rows.value.filter((r) => r.profileStatus === 'empty' && canAct(r.classId)).map((r) => ({ santriId: r.santriId, name: r.name, classId: r.classId })),
    }
  } catch (err) {
    showError(err.response?.data?.error || 'Data belum bisa dibuka')
  } finally {
    busy.value = false
  }
}
async function afterUnlink() {
  const { mode, santri, hasForm } = unlinkFor.value || {}
  // a form may have moved to another santri: both rows change
  if (hasForm || mode === 'clear') await load({ quiet: true })
  await afterAction(santri?.santriId)
  if (detail.value && detailStatus.value === 'empty') detail.value.part = 'ringkas'
}
async function run(fn, done, fail, santriId) {
  if (busy.value) return false
  busy.value = true
  try {
    await fn()
    showSuccess(done)
    await afterAction(santriId)
    return true
  } catch (err) {
    showError(err.response?.data?.error || fail)
    return false
  } finally {
    busy.value = false
  }
}
async function restoreDispute(r, d) {
  const ok = await ask({
    title: 'Tautkan lagi?',
    message: `${relationLabel(d.relation)} ${displayPhone(d.phone)} menyatakan ${r.name} bukan anaknya. Tautkan lagi hanya bila sudah dipastikan ke walinya. Nomor ini dikabari lewat WA.`,
    confirmText: 'Tautkan lagi',
  })
  if (ok) await run(() => api.post(`/wali/admin/disputes/${r.santriId}/${d.waliId}/decide`, { action: 'restore' }), 'Wali tertaut lagi, dikabari lewat WA', 'Belum bisa ditautkan lagi', r.santriId)
}
async function restoreForm(r) {
  const ok = await ask({
    title: 'Kembalikan formulir?',
    message: `Isian ${r.name} yang dikosongkan akan kembali dan perlu dicek lagi. Foto KK tidak ikut kembali.`,
    confirmText: 'Kembalikan',
  })
  if (ok) await run(() => api.post(`/wali/admin/santri/${r.santriId}/profile/restore`), 'Formulir dikembalikan', 'Formulir belum bisa dikembalikan', r.santriId)
}
async function acceptName() {
  const id = review.value.santri.id
  await run(() => api.post(`/wali/admin/santri/${id}/name-ok`), 'Ditandai sudah dicek', 'Belum tersimpan', id)
}

// /dashboard/wali-santri?santri=ID (Kelola Santri, Beranda): that santri right away
// ?jilid=1&tampil=unlinked (the statistics on Beranda): the list of that jilid, that status
onMounted(async () => {
  clockTimer = setInterval(() => {
    now.value = new Date()
  }, 30000)
  const q = route.query
  await load()
  if (classOptions.value.some((c) => c.value === q.jilid)) classFilter.value = q.jilid
  if (STATUS_FILTERS.some((f) => f.value === q.tampil)) {
    tab.value = 'all'
    statusFilter.value = q.tampil
    sortBy.value = 'name'
  }
  const row = typeof q.santri === 'string' && q.santri && rows.value.find((r) => r.santriId === q.santri)
  if (row) openDetail(row, need(row)?.key === 'check' ? 'data' : 'ringkas')
})
onBeforeUnmount(() => {
  if (clockTimer) clearInterval(clockTimer)
})
</script>

<style scoped>

.wv-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.wv-head h1 {
  margin: 0 0 4px;
  font-size: 1.75rem;
  font-weight: 800;
  color: var(--lp-ink, #0b3b2a);
}

.wv-head p {
  margin: 0;
  color: var(--lp-body, #475a50);
}

.wv-menu {
  position: relative;
  flex: none;
}

.wv-menu-btn {
  width: 46px;
  height: 46px;
  border: 1px solid rgba(11, 59, 42, 0.18);
  border-radius: 13px;
  background: #fff;
  font: inherit;
  font-size: 1.4rem;
  line-height: 1;
  color: #0b3b2a;
  cursor: pointer;
}

.wv-menu-back {
  position: fixed;
  inset: 0;
  z-index: 60;
}

.wv-menu-list {
  display: none;
  position: absolute;
  right: 0;
  top: 52px;
  z-index: 61;
  gap: 2px;
  width: max-content;
  min-width: 210px;
  padding: 6px;
  border-radius: 16px;
  background: #fff;
  border: 1px solid rgba(11, 59, 42, 0.12);
  box-shadow: 0 18px 40px -18px rgba(3, 41, 29, 0.5);
}

.wv-menu-list.is-open {
  display: grid;
}

.wv-menu-list .wv-btn {
  justify-content: flex-start;
  min-height: 48px;
  border: 0;
}

@media (min-width: 900px) {
  .wv-menu-btn,
  .wv-menu-back {
    display: none;
  }

  .wv-menu-list,
  .wv-menu-list.is-open {
    position: static;
    display: flex;
    gap: 8px;
    min-width: 0;
    padding: 0;
    border: 0;
    background: none;
    box-shadow: none;
  }

  .wv-menu-list .wv-btn {
    min-height: 42px;
    border: 1px solid rgba(11, 59, 42, 0.22);
  }
}

.wv-sum {
  margin: 0 0 12px;
  color: #475a50;
  font-variant-numeric: tabular-nums;
}

.wv-sum strong {
  color: #0b3b2a;
}

.wv-back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  margin-bottom: 8px;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  font-weight: 700;
  color: #0a5c40;
  cursor: pointer;
}

.wv-tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 12px;
  padding: 4px;
  border-radius: 12px;
  background: rgba(11, 59, 42, 0.06);
  width: fit-content;
  max-width: 100%;
}

.wv-tabs button {
  flex: none;
  white-space: nowrap;
  min-height: 42px;
  padding: 0 14px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 700;
  color: #3b4a42;
  cursor: pointer;
}

.wv-tabs button.active {
  background: #fff;
  color: var(--lp-ink, #0b3b2a);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.wv-count {
  display: inline-grid;
  place-items: center;
  min-width: 20px;
  height: 20px;
  margin-left: 4px;
  border-radius: 999px;
  background: #b45309;
  color: #fff;
  font-size: 0.72rem;
}

/* Streamlined Toolbar: search + filter trigger, single-line status strip, compact dropdown controls */
.wv-toolbar {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.wv-search-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.wv-search-box {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.wv-search-ico {
  position: absolute;
  left: 12px;
  display: grid;
  color: #5b6b62;
  pointer-events: none;
}

.wv-input.wv-search-input {
  padding-left: 38px;
}

.wv-filter-toggle {
  position: relative;
  flex: none;
  min-width: 46px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 11px;
  border: 1px solid rgba(11, 59, 42, 0.22);
  background: #fff;
  color: #0b3b2a;
  font: inherit;
  font-size: 0.86rem;
  font-weight: 700;
  cursor: pointer;
}

.wv-filter-toggle.has-active,
.wv-filter-toggle[aria-expanded="true"] {
  border-color: #0a5c40;
  background: #edf7f2;
  color: #0a5c40;
}

.wv-filter-badge {
  display: inline-grid;
  place-items: center;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: 999px;
  background: #0a5c40;
  color: #fff;
  font-size: 0.72rem;
  font-variant-numeric: tabular-nums;
}

.wv-class {
  flex: none;
  width: 128px;
}

.wv-class .wv-select {
  min-height: 44px;
}

.wv-input {
  width: 100%;
  min-height: 44px;
  padding: 0 12px;
  border-radius: 11px;
  border: 1px solid rgba(11, 59, 42, 0.22);
  background: #fff;
  font: inherit;
  box-sizing: border-box;
}

textarea.wv-input {
  padding: 10px 12px;
  min-height: 70px;
}

.wv-chips {
  display: flex;
  flex-wrap: nowrap;
  overflow-x: auto;
  gap: 6px;
  padding-bottom: 2px;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}

.wv-chips::-webkit-scrollbar {
  display: none;
}

@media (min-width: 960px) {
  .wv-chips {
    flex-wrap: wrap;
    overflow-x: visible;
  }
}

.wv-chip {
  flex: none;
  min-height: 36px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid rgba(11, 59, 42, 0.16);
  background: #fff;
  font: inherit;
  font-size: 0.83rem;
  font-weight: 600;
  color: #2f4339;
  white-space: nowrap;
  cursor: pointer;
}

.wv-chip span {
  margin-left: 4px;
  color: #5b6b62;
  font-variant-numeric: tabular-nums;
}

.wv-chip[aria-pressed="true"] {
  border-color: #0a5c40;
  background: #0a5c40;
  color: #fff;
}

.wv-chip[aria-pressed="true"] span {
  color: #d9efe4;
}

.wv-controls-panel {
  display: none;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 8px;
  padding: 10px 12px;
  border-radius: 14px;
  background: #f5f9f6;
  border: 1px solid rgba(11, 59, 42, 0.1);
}

.wv-controls-panel.is-open {
  display: grid;
}

.wv-ctrl-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.76rem;
  font-weight: 700;
  color: #5b6b62;
}

.wv-select {
  width: 100%;
  min-height: 40px;
  padding: 0 10px;
  border-radius: 10px;
  border: 1px solid rgba(11, 59, 42, 0.2);
  background: #fff;
  color: #0b3b2a;
  font: inherit;
  font-size: 0.86rem;
  font-weight: 600;
  box-sizing: border-box;
}

.wv-active-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.wv-tag-clear {
  min-height: 36px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid rgba(10, 92, 64, 0.25);
  background: #e9f5ef;
  color: #0a5c40;
  font: inherit;
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
}

.wv-list {
  list-style: none;
  margin: 0;
  padding: 0;
  border-radius: 16px;
  background: #fff;
  border: 1px solid rgba(11, 59, 42, 0.1);
}

.wv-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
}

.wv-row + .wv-row {
  border-top: 1px solid rgba(11, 59, 42, 0.07);
}

/* Perlu tindakan: the name opens the whole story, the button does the one thing it needs */
.wv-row-open {
  display: grid;
  gap: 2px;
  flex: 1;
  min-width: 0;
  min-height: 48px;
  align-content: center;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  text-align: left;
  color: inherit;
  cursor: pointer;
}

.wv-row-open strong {
  color: #0b3b2a;
  overflow-wrap: anywhere;
}

.wv-row-act {
  flex: none;
  min-height: 44px;
  min-width: 96px;
}

.wv-block-n {
  display: inline-grid;
  place-items: center;
  min-width: 24px;
  padding: 1px 8px;
  border-radius: 999px;
  background: #e6eeea;
}

.wv-block-hint {
  margin: -2px 0 8px;
  font-size: 0.88rem;
  color: #475a50;
}

/* what waits for someone else, folded */
.wv-zone {
  margin: 4px 0 10px;
  font-size: 0.88rem;
  font-weight: 700;
  color: #7c3a0d;
}

.wv-fold {
  margin-top: 12px;
  border: 1px solid rgba(11, 59, 42, 0.12);
  border-radius: 16px;
  background: #fff;
}

.wv-fold summary {
  position: relative;
  display: grid;
  gap: 2px;
  min-height: 52px;
  padding: 12px 40px 12px 14px;
  border-radius: 16px;
  list-style: none;
  cursor: pointer;
}

.wv-fold summary::-webkit-details-marker {
  display: none;
}

.wv-fold summary::after {
  content: '';
  position: absolute;
  top: 20px;
  right: 18px;
  width: 8px;
  height: 8px;
  border: solid #0a5c40;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.wv-fold[open] summary::after {
  top: 24px;
  transform: rotate(-135deg);
}

.wv-fold-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  color: #0b3b2a;
}

.wv-fold-title .wv-block-n {
  font-size: 0.82rem;
  font-weight: 600;
  color: #475a50;
}

.wv-fold .wv-block-hint {
  margin: 0 14px 8px;
}

.wv-fold .wv-list {
  border: 0;
  border-top: 1px solid rgba(11, 59, 42, 0.1);
  border-radius: 0 0 16px 16px;
  box-shadow: none;
}

.wv-others {
  margin-top: 24px;
}

.wv-lookonly {
  margin: 10px 0 0;
}

.wv-more {
  width: 100%;
  min-height: 46px;
  margin-top: 8px;
  border: 1px dashed rgba(10, 92, 64, 0.35);
  border-radius: 14px;
  background: transparent;
  font: inherit;
  font-weight: 700;
  color: #0a5c40;
  cursor: pointer;
}

.wv-done {
  display: grid;
  justify-items: center;
  gap: 10px;
  padding: 36px 16px;
  text-align: center;
  color: #31463c;
}

.wv-done p {
  margin: 0;
}

.wv-done-ico {
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background: #0a5c40;
  color: #fcd34d;
}

/* more follows below: one line, not a full stop */
.wv-done.is-slim {
  grid-template-columns: auto 1fr;
  justify-items: start;
  align-items: center;
  padding: 12px 14px;
  border-radius: 16px;
  background: #e3f1ea;
  text-align: left;
}

.wv-done.is-slim .wv-done-ico {
  width: 34px;
  height: 34px;
}

/* Semua: one line each on the phone, a row of a table on a laptop */
.wv-row.is-line {
  padding: 0;
}

.wv-line {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 10px;
  min-width: 0;
  min-height: 54px;
  padding: 8px 14px;
  border: 0;
  border-radius: 12px;
  background: none;
  font: inherit;
  text-align: left;
  color: inherit;
  cursor: pointer;
}

.wv-line-name {
  flex: 1;
  min-width: 0;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.wv-line-name strong {
  color: #0b3b2a;
}

.wv-wali-count {
  display: inline-block;
  margin-right: 6px;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  background: #e6f4ee;
  color: #065f46;
  vertical-align: 1px;
}

.wv-wali-count.is-multi {
  background: #dbeafe;
  color: #1e40af;
}

.wv-wali-count.is-zero {
  background: #f1f5f9;
  color: #64748b;
}

.wv-line-wali,
.wv-line-time,
.wv-btn.wv-line-act {
  display: none;
}

.wv-line-state {
  flex: none;
}

.wv-line-go {
  flex: none;
  font-size: 1.2rem;
  color: #0a5c40;
}

.wv-tick {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #e3f1ea;
  color: #0a5c40;
}

@media (min-width: 1000px) {
  /* the button column stays even without a button, so every column lines up */
  .wv-row.is-line {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 136px;
  }

  .wv-line {
    display: grid;
    grid-template-columns: minmax(0, 1.5fr) minmax(0, 1.3fr) minmax(0, 1.2fr) 132px 14px;
    min-height: 48px;
  }

  .wv-line-wali,
  .wv-line-time {
    display: block;
    min-width: 0;
  }

  .wv-btn.wv-line-act {
    display: inline-flex;
    flex: none;
    width: 124px;
    min-height: 38px;
    margin-right: 12px;
  }

  .wv-row.is-line:hover {
    background: #f6faf8;
  }
}

.wv-row-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.wv-row-main strong {
  color: var(--lp-ink, #0b3b2a);
}

.wv-sub {
  margin: 0;
  font-size: 0.86rem;
  color: #5b6b62;
}

.wv-row-side {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.wv-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.wv-pill {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 700;
  white-space: nowrap;
}

.wv-pill.is-idle { background: #eef0ef; color: #4b5a52; }
.wv-pill.is-warn { background: #fef3c7; color: #7c3a0d; }
.wv-pill.is-info { background: #e6f0fb; color: #1d4f8a; }
.wv-pill.is-danger { background: #fdecea; color: #8e1b12; }
.wv-pill.is-ok { background: #e3f1ea; color: #0a5c40; }

.wv-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 42px;
  padding: 0 14px;
  border-radius: 11px;
  border: 0;
  font: inherit;
  font-size: 0.88rem;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
}

.wv-btn-primary {
  color: #fff;
  background: linear-gradient(135deg, #0a5c40, #053d2c);
}

.wv-btn-ghost {
  color: var(--lp-ink, #0b3b2a);
  background: #fff;
  border: 1px solid rgba(11, 59, 42, 0.22);
}

.wv-btn-gold {
  color: #fff;
  background: #b45309;
}

.wv-btn-big {
  min-height: 52px;
  border-radius: 14px;
  font-size: 1rem;
}

.wv-btn-wa {
  color: #fff;
  background: #128c4b;
}

.wv-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.wv-btn:focus-visible,
.wv-chip:focus-visible,
.wv-close:focus-visible,
.wv-row-open:focus-visible,
.wv-line:focus-visible,
.wv-menu-btn:focus-visible,
.wv-choice:focus-visible,
.wv-more:focus-visible,
.wv-tabs button:focus-visible,
.wv-parts button:focus-visible {
  outline: 3px solid #b45309;
  outline-offset: 2px;
}

.wv-empty {
  padding: 24px;
  text-align: center;
  color: #5b6b62;
}

.wv-card {
  padding: 14px;
  border-radius: 16px;
  background: #fff;
  border: 1px solid rgba(11, 59, 42, 0.1);
}

.wv-card + .wv-card {
  margin-top: 10px;
}

.wv-request-head {
  display: flex;
  flex-direction: column;
  margin-bottom: 10px;
}

.wv-request-head strong {
  color: var(--lp-ink, #0b3b2a);
  font-size: 1rem;
}

.wv-alfa-switch {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 8px;
}

.wv-alfa-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.wv-alfa-head h2 {
  margin: 0 0 4px;
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--lp-ink, #0b3b2a);
}

.wv-alfa-switch .wv-sub {
  margin: 0;
  line-height: 1.5;
}

.wv-alfa-today {
  margin: 0;
  color: var(--lp-body, #475a50);
}

.wv-section {
  margin: 18px 0 8px;
  font-size: 0.95rem;
  font-weight: 800;
  color: var(--lp-ink, #0b3b2a);
}

.wv-message {
  margin: 0 0 12px;
  padding: 12px 14px;
  border-radius: 12px;
  background: #f4f8f5;
  border: 1px solid rgba(11, 59, 42, 0.12);
  color: var(--lp-ink, #0b3b2a);
  font-size: 0.88rem;
  line-height: 1.5;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.wv-code-send {
  display: grid;
  gap: 8px;
  margin-bottom: 8px;
}

.wv-code-known {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.wv-code-known .wv-chip.is-active {
  border-color: #0a5c40;
  background: #e3f1ea;
}

.wv-note.is-ok {
  background: #e3f1ea;
  color: #0a5c40;
}

.wv-remind-to {
  margin: 0 0 12px;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 4px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.wv-reminded {
  color: #92400e;
}

.wv-head-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.wv-verified-card {
  margin-top: 6px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  border-radius: 14px;
  background: #fffdf7;
  border: 1px solid #f3d58b;
}

.wv-verified-head {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.wv-verified-head strong {
  color: #5b3a06;
  font-size: 0.94rem;
}

.wv-verified-active {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 2px;
}

.wv-block-sub {
  display: block;
  margin-top: 2px;
}

.wv-guardian-list {
  list-style: none;
  margin: 6px 0 8px;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wv-guardian-item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  padding: 10px 12px;
  border-radius: 12px;
  background: #fff;
  border: 1px solid rgba(11, 59, 42, 0.12);
  font-size: 0.88rem;
}

.wv-guardian-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.wv-guardian-meta strong,
.wv-guardian-meta > span:first-child {
  color: var(--lp-ink, #0b3b2a);
  font-weight: 700;
}

.wv-slip-active ul {
  margin: 6px 0;
  padding-left: 18px;
}

/* who was told that it waits */
.wv-routing {
  color: #1d4f8a;
}

.wv-routing.is-admin {
  color: #92400e;
  font-weight: 600;
}

.wv-groupby-only {
  grid-column: 1 / -1;
  margin: 2px 0 0;
}

.wv-block + .wv-block {
  margin-top: 16px;
}

.wv-block-title {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
  margin: 0 0 8px;
  font-size: 1rem;
  font-weight: 800;
  color: #0b3b2a;
  font-variant-numeric: tabular-nums;
}

.wv-block-title span {
  font-size: 0.82rem;
  font-weight: 600;
  color: #5b6b62;
}

.wv-sheet-body .wv-btn-wa + .wv-btn-wa {
  margin-top: 8px;
}

.wv-quote {
  margin: 6px 0 0;
  font-size: 0.88rem;
  color: #2f4339;
}

.wv-label {
  display: block;
  margin: 8px 0 6px;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--lp-ink, #0b3b2a);
}

.wv-request-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 10px;
}

.wv-note {
  margin: 0 0 10px;
  padding: 10px 12px;
  border-radius: 12px;
  background: #eef6f1;
  color: #0a4a34;
  font-size: 0.88rem;
}

.wv-note.is-warn {
  background: #fffbeb;
  color: #5b3a06;
  border: 1px solid #f3d58b;
}

.wv-scope {
  margin-bottom: 14px;
}

.wv-dispute {
  display: grid;
  gap: 8px;
  padding: 12px;
  border-radius: 14px;
  border: 1px solid #f3d58b;
  background: #fffbeb;
  color: #5b3a06;
  font-size: 0.9rem;
  line-height: 1.45;
}
.wv-dispute p { margin: 0; }
.wv-stack { display: grid; gap: 10px; }
.wv-note.is-danger {
  background: #fdecea;
  color: #7a1810;
}

.wv-check {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 10px 0;
  font-size: 0.88rem;
  color: #0b3b2a;
}

.wv-check input {
  width: 18px;
  height: 18px;
  accent-color: #0a5c40;
}

/* sheets */
.wv-kk {
  max-width: 760px;
}

/* the KK photo opens from inside the review sheet: it goes over it, not behind it */
.wv-overlay.wv-overlay-top {
  z-index: 9995;
}

.wv-kk-img {
  display: block;
  width: 100%;
  max-height: 70dvh;
  object-fit: contain;
  margin-bottom: 10px;
  border-radius: 12px;
  background: #fff;
  border: 1px solid rgba(11, 59, 42, 0.12);
}

.wv-overlay {
  position: fixed;
  inset: 0;
  z-index: 9990;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgba(3, 41, 29, 0.45);
}

.wv-sheet {
  width: 100%;
  max-height: 88dvh;
  overflow-y: auto;
  background: #fbf9f3;
  border-radius: 20px 20px 0 0;
  padding-bottom: env(safe-area-inset-bottom);
}

@media (min-width: 640px) {
  .wv-overlay {
    align-items: center;
    padding: 24px;
  }

  .wv-sheet {
    max-width: 460px;
    border-radius: 20px;
  }

  .wv-sheet-wide {
    max-width: 640px;
  }
}

.wv-sheet-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px 12px;
  border-bottom: 1px solid rgba(11, 59, 42, 0.08);
}

/* a long sheet: the name and × stay */
.wv-sheet-head.is-sticky {
  position: sticky;
  top: 0;
  z-index: 3;
  background: #fbf9f3;
}

.wv-head-pills:not(:empty) {
  margin-top: 6px;
}

.wv-parts {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  margin: 12px 18px 0;
  padding: 4px;
  border-radius: 12px;
  background: rgba(11, 59, 42, 0.06);
}

.wv-parts button {
  min-height: 44px;
  padding: 0 8px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 700;
  color: #3b4a42;
  cursor: pointer;
}

.wv-parts button.active {
  background: #fff;
  color: #0b3b2a;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.wv-hero {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  border-radius: 16px;
  background: #e3f1ea;
  color: #053d2c;
}

.wv-hero p {
  display: grid;
  gap: 1px;
  margin: 0;
}

.wv-hero span {
  font-size: 0.88rem;
}

.wv-hero .wv-hero-ico {
  flex: none;
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: #0a5c40;
  color: #fcd34d;
}

.wv-part {
  margin-top: 6px;
  padding: 14px;
  border-radius: 16px;
  background: #fff;
  border: 1px solid rgba(11, 59, 42, 0.1);
}

.wv-part h4 {
  margin: 0 0 10px;
  font-size: 1rem;
  font-weight: 800;
  color: #0b3b2a;
}

.wv-more-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.wv-choice {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  min-height: 68px;
  padding: 12px 14px;
  border: 1.5px solid rgba(11, 59, 42, 0.16);
  border-radius: 16px;
  background: #fff;
  font: inherit;
  text-align: left;
  color: #0b3b2a;
  cursor: pointer;
}

.wv-choice strong,
.wv-choice small {
  display: block;
}

.wv-choice small {
  font-size: 0.86rem;
  color: #475a50;
}

.wv-choice-ico {
  flex: none;
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 13px;
  background: #e3f1ea;
  color: #0a5c40;
}

.wv-decide {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 8px;
}

.wv-decide .wv-btn {
  min-height: 50px;
}

.wv-decide .wv-btn:only-child {
  grid-column: 1 / -1;
}

/* a long form: the decision stays at hand */
.wv-decide.is-sticky {
  position: sticky;
  bottom: 0;
  margin: 8px -18px -20px;
  padding: 12px 18px calc(12px + env(safe-area-inset-bottom));
  background: #fbf9f3;
  border-top: 1px solid rgba(11, 59, 42, 0.1);
}

.wv-fix .wv-label {
  margin-top: 0;
}

.wv-kk-btn {
  display: flex;
  width: 100%;
  margin-top: 8px;
}

.wv-sheet-head h3 {
  margin: 0 0 4px;
  font-size: 1.1rem;
  font-weight: 800;
  color: var(--lp-ink, #0b3b2a);
}

.wv-close {
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  border: 1px solid rgba(11, 59, 42, 0.15);
  background: #fff;
  display: grid;
  place-items: center;
  cursor: pointer;
}

.wv-sheet-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px 18px 20px;
}

.wv-code {
  margin: 4px 0 0;
  text-align: center;
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  color: var(--lp-ink, #0b3b2a);
  font-variant-numeric: tabular-nums;
  user-select: all;
}

.wv-center {
  text-align: center;
}

.wv-group {
  padding-top: 10px;
  border-top: 1px solid rgba(11, 59, 42, 0.08);
}

.wv-group > strong {
  color: var(--lp-ink, #0b3b2a);
}

.wv-group dl {
  margin: 6px 0 0;
}

.wv-dl-row {
  display: grid;
  grid-template-columns: minmax(0, 42%) minmax(0, 1fr);
  gap: 10px;
  padding: 3px 0;
  font-size: 0.88rem;
}

.wv-dl-row dt {
  color: #5b6b62;
}

.wv-dl-row dd {
  margin: 0;
  font-weight: 600;
  color: #0b3b2a;
  overflow-wrap: anywhere;
}

.wv-diff {
  margin: 6px 0 0;
  padding-left: 18px;
}

.wv-plain {
  list-style: none;
  margin: 6px 0 8px;
  padding: 0;
  font-size: 0.88rem;
}

.wv-link {
  min-height: 44px;
  padding: 0;
  border: 0;
  color: #475a50;
  font-size: 0.88rem;
  text-align: left;
  background: none;
  font: inherit;
  font-weight: 700;
  text-decoration: underline;
  cursor: pointer;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

@media (max-width: 720px) {
  .wv-tabs {
    width: 100%;
    box-sizing: border-box;
  }

  .wv-tabs button {
    flex: 1 1 0;
    padding: 0 8px;
  }

  .wv-alfa-row {
    flex-direction: column;
    align-items: stretch;
  }

  .wv-row-side {
    justify-content: flex-start;
  }

  .wv-head h1 {
    font-size: 1.5rem;
  }
}
</style>
