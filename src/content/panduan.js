// Panduan (user guide) per role: what each menu is for, the main tasks step by step with phone screenshots, and
// "Yang baru" (release notes) at the top. One place to edit: add a release here when a feature ships.
//
// Screenshots: public/panduan/<file>.jpg, taken from the emulator with made-up names (390px phone; `wide` = laptop),
// numbered marks drawn on the buttons the caption talks about (scratchpad e2e/shots-panduan.cjs).
// `flow` draws who does what, in order. A test checks every menu of the dashboard is described here.
//
// What a person sees of it (user decision 2026-12-02):
//   - "Yang baru" is promoted (the line on the wali's Beranda, the badges) for NEWS_DAYS only and until seen; a release
//     listed in `quiet` for a role is a small change: in the list of "Yang baru", never promoted
//   - a release that concerns the wali has its OWN title for them (titles.wali): a parent never reads the teachers' words
//   - when: { wali: tag } = only for a parent it concerns (backend wali_service panduanTags: munaqosyah, susulan, rapor)
//   - the guide is a help centre: groups of topics, one topic per screen (?topik=<id>)

export const ROLE_LABEL = { admin: 'Admin', guru: 'Guru', operator_ypay: 'Operator YPAY', wali: 'Wali santri' }

// newest first. topics: the guide topic of each role that explains it
export const RELEASES = [
  {
    id: '2026-12-kalender',
    date: '2026-12-28',
    title: 'Kalender TPQ: agenda tahunan bersama, pembagian kelas & pengingat H-3',
    titles: { wali: 'Kalender TPQ hadir di portal' },
    roles: ['admin', 'guru', 'wali'],
    topics: { admin: 'kalender-tpq', guru: 'kalender-tpq', wali: 'kalender-wali' },
    points: {
      admin: [
        'Kelola agenda tahunan, tinjau & tetapkan usulan guru (kabar WA otomatis), plus kartu "Kalender Berjalan" di Beranda',
        'Sinkronkan agenda libur ke Absensi & LPJ, aktifkan pengingat H-3 & ringkasan WA otomatis tiap tanggal 1',
        'Tombol "Salin Info WA", "Simpan ke Kalender HP (.ics)", lompat cepat "Hari Ini", & Cetak 1 Halaman A4 Landscape bertanda tangan Kepala TPQ',
      ],
      guru: [
        'Pantau minggu berjalan & agenda terdekat langsung dari kartu "Kalender Berjalan" di Beranda Guru (lengkap dengan titik izin santri)',
        'Usulkan agenda kegiatan lewat "+ Usulkan Agenda" & tulis "Catatan Persiapan" internal sesama asatidz (kabar penetapan masuk ke WA Antum)',
        'Tombol "Salin Info WA" untuk grup, "Simpan ke Kalender HP (.ics)", "Hari Ini", Cetak A4 Landscape, serta ringkasan WA otomatis tiap tanggal 1',
      ],
      wali: [
        'Lihat jadwal masuk aktif, pekan ujian, rapor, PHBI, hari libur, serta kehadiran & izin ananda (termasuk kakak-beradik) dalam satu tempat',
        'Tampilan ramah HP (daftar & kalender bulanan mulai hari Minggu + tombol cepat "Hari Ini")',
        'Bisa "Simpan ke Kalender HP (.ics)" untuk pengingat di Google/Apple Calendar, salin info WA, atau "Cetak A4" 1 lembar landscape',
      ],
    },
  },
  {
    id: '2026-12-sinergi-ypay',
    date: '2026-12-25',
    title: 'Panduan lengkap Sinergi YPAY, pengajuan santri baru & rekap SPP Excel',
    roles: ['operator_ypay'],
    topics: { operator_ypay: 'ypay-ringkasan' },
    points: {
      operator_ypay: [
        'Atur nomor WA di tombol "Profil & WA" untuk menerima kabar otomatis saat pengajuan santri disetujui Admin TPQ',
        'Nomor WA wali yang sudah tertaut di TPQ otomatis dipakai — cukup lengkapi kolom yang kosong saja',
        'Ajukan anak binaan baru ke TPQ langsung dari tab Daftar (notifikasi real-time dikirim ke Admin TPQ)',
        'Unduh Rekap SPP Kolektif dalam format Excel (.xlsx) rapi atau cetak A4 berkop surat & tanda tangan Kepala TPQ',
      ],
    },
  },
  {
    id: '2026-12-data-wali',
    date: '2026-12-03',
    title: 'Data Wali Santri baru: satu tombol per santri dan riwayatnya',
    roles: ['admin', 'guru'],
    topics: { admin: 'data-wali', guru: 'data-wali' },
    points: {
      admin: ['Tab "Perlu tindakan" berisi yang harus dikerjakan, satu tombol per santri', 'Ketuk nama santri: wali tertaut dan "Riwayat proses" dari terdaftar sampai terverifikasi', 'Cetak slip, Export Excel, dan Kabar alfa ada di tombol ⋯ (HP) atau di kanan atas (laptop)', 'Beranda memberi tahu guru yang belum ditetapkan jilidnya'],
      guru: ['Tab "Perlu tindakan" berisi yang harus Antum kerjakan, satu tombol per santri', 'Ketuk nama santri: wali tertaut dan "Riwayat proses" dari terdaftar sampai terverifikasi', 'Cetak slip kode ada di tombol ⋯; "Lepas tautan" ada setelah nama santri diketuk', 'Akses "Semua jilid": yang tertunda di jilid lain ikut terlihat, beserta gurunya'],
    },
  },
  {
    id: '2026-12-statistik-jilid',
    date: '2026-12-03',
    title: 'Statistik per jilid dan santri yang perlu perhatian di Beranda',
    roles: ['admin', 'guru'],
    topics: { admin: 'statistik-jilid', guru: 'statistik-jilid' },
    points: {
      admin: ['Wali tertaut dan kehadiran bulan ini untuk setiap jilid', 'Santri alfa lebih dari 3× sebulan, dengan tombol "Hubungi wali"', '"Lama tidak masuk": santri yang 14 hari tidak pernah hadir'],
      guru: ['Wali tertaut dan kehadiran bulan ini untuk jilid Antum', 'Santri alfa lebih dari 3× sebulan, dengan tombol "Hubungi wali"', '"Lama tidak masuk": santri yang 14 hari tidak pernah hadir'],
    },
  },
  {
    id: '2026-12-tombol-pj',
    date: '2026-12-03',
    title: 'Tombol PJ Absen lebih besar dan selalu terlihat',
    quiet: ['admin'],
    roles: ['admin', 'guru'],
    topics: { admin: 'absen-admin', guru: 'absen-santri' },
    points: {
      admin: ['Guru menahan tombol emas di bawah layar Absen Santri untuk menjadi PJ, ikut membantu, atau mengambil alih'],
      guru: ['Tombol emas di bawah layar Absen Santri: tahan untuk menjadi PJ, ikut membantu, atau mengambil alih', 'Mengetuk nama santri sebelum absen dibuka menunjukkan tombolnya'],
    },
  },
  {
    id: '2026-12-nonaktif',
    date: '2026-12-03',
    title: 'Guru bisa menonaktifkan santri yang tidak mengaji lagi',
    roles: ['admin', 'guru'],
    topics: { admin: 'nonaktif-santri', guru: 'nonaktif-santri' },
    points: {
      admin: ['Guru menonaktifkan santri jilidnya dengan alasan; admin dikabari WA. Hapus permanen tetap hanya admin', 'Riwayat absen, nilai, dan tabungan tetap tersimpan; kabar otomatis ke wali berhenti'],
      guru: ['Data Santri: tekan "Nonaktifkan", pilih alasannya. Langsung berlaku, admin dikabari', 'Keliru? Tekan "Aktifkan lagi" dalam 7 hari'],
    },
  },
  {
    id: '2026-12-tautan-aman',
    date: '2026-12-03',
    title: 'Salah tautan wali lebih mudah dicegah dan dibetulkan',
    titles: { wali: 'Tertaut ke anak yang salah? Beri tahu dari portal' },
    quiet: ['wali'],
    roles: ['admin', 'guru', 'wali'],
    topics: { admin: 'tautkan-wali', guru: 'tautkan-wali', wali: 'bukan-anak' },
    points: {
      admin: ['Menyetujui tautan kini memperlihatkan nama yang ditulis wali dan nama santri; bila berbeda ada peringatan', 'Melepas tautan karena salah orang bisa sekaligus mengosongkan atau memindahkan formulirnya', 'Penanda "Cek tautan" untuk formulir yang diisi atas nama anak lain'],
      guru: ['Nama wali dan santri yang berbeda kini diberi peringatan sebelum ditautkan', 'Tinjau > "Salah orang": kosongkan formulir yang diisi keluarga lain, bisa dikembalikan 30 hari', 'Wali yang menekan "Bukan anak Bapak/Ibu?" muncul di "Cek tautan"'],
      wali: ['"Bukan anak Bapak/Ibu?" di kartu ananda menghentikan kabar yang salah alamat'],
    },
  },
  {
    id: '2026-12-pj-ingatkan',
    date: '2026-12-03',
    title: 'Ingatkan guru lewat WA bila sesi belum punya PJ Absen',
    roles: ['admin', 'guru'],
    topics: { admin: 'absen-admin', guru: 'absen-santri' },
    points: {
      admin: ['Kartu di Beranda: "Ingatkan guru lewat WA", nama penerima diperlihatkan sebelum dikirim', 'Pengingat otomatis satu kali, 15 menit setelah sesi dimulai'],
      guru: ['Guru yang tercatat izin / sakit hanya bisa melihat absen; ternyata datang? Ubah dulu di Absensi Saya', 'PJ yang ternyata tidak hadir bertanda "PJ perlu diganti"; guru yang hadir mengambil alih', 'Koordinator: "Jadi PJ" dan "Ingatkan guru lewat WA" ada di Beranda'],
    },
  },
  {
    id: '2026-12-panduan-baru',
    date: '2026-12-02',
    title: 'Panduan lebih rapi: cari, pilih topik, langsung ke fiturnya',
    titles: { wali: 'Panduan portal lebih rapi dan mudah dicari' },
    quiet: ['wali'],
    roles: ['admin', 'guru', 'wali'],
    topics: { admin: 'beranda-admin', guru: 'absensi-guru', wali: 'beranda-wali' },
    points: {
      admin: ['Topik dikelompokkan; satu topik satu layar, dengan tombol "Buka fitur ini"', 'Wali hanya melihat pembaruan untuk wali, sesuai keadaan anandanya'],
      guru: ['Topik dikelompokkan; satu topik satu layar, dengan tombol "Buka fitur ini"', 'Wali hanya melihat pembaruan untuk wali, sesuai keadaan anandanya'],
      wali: ['Topik dikelompokkan dan bisa dicari; yang baru hanya yang berhubungan dengan ananda'],
    },
  },
  {
    id: '2026-12-pj-kbm',
    date: '2026-12-02',
    title: 'Isi KBM sekarang menanyakan PJ Absen',
    roles: ['admin', 'guru'],
    topics: { admin: 'absen-admin', guru: 'kbm' },
    points: {
      admin: ['Guru yang langsung mengisi KBM diminta memilih: menjadi PJ sesi, atau hanya isi jilidnya', 'Sesi yang belum punya PJ 15 menit setelah mulai tampil di Beranda admin dan guru koordinator'],
      guru: ['Sesi belum punya PJ? Tahan tombolnya di form KBM untuk menjadi PJ, atau pilih "Hanya isi Jilid …"', 'Absen Santri menampilkan jilid mana yang sudah dicatat lewat KBM'],
    },
  },
  {
    id: '2026-12-wa-latar',
    date: '2026-12-02',
    title: 'Kirim WA tanpa menunggu, pop-up tidak tertutup di tengah proses',
    roles: ['admin'],
    topics: { admin: 'wa-admin' },
    points: {
      admin: ['"Kirim pengingat WA" di Monitor KBM langsung masuk antrean; jendelanya boleh ditutup, hasilnya dikabarkan lewat notifikasi', 'Antrean di Pusat WhatsApp kini juga menampilkan pengingat guru, pesan tes, broadcast, dan pengumuman guru', 'Selama menyimpan atau mengirim, pop-up tidak tertutup karena tersenggol'],
    },
  },
  {
    id: '2026-12-susulan-balas',
    date: '2026-12-01',
    title: 'Membalas pertanyaan wali soal ujian susulan',
    titles: { wali: 'Balasan soal ujian susulan' },
    when: { wali: 'susulan' },
    roles: ['admin', 'guru', 'wali'],
    topics: { admin: 'susulan', guru: 'susulan', wali: 'susulan-wali' },
    points: {
      admin: ['Wali yang bertanya di konfirmasi susulan bisa langsung dibalas dengan tombol "Balas"; WA bot yang mengirim'],
      guru: ['Tekan "Balas" pada wali yang bertanya; balasan dikirim WA bot beserta link tanda tangan, dan tersimpan di kartunya'],
      wali: ['Jawaban ustadz/ustadzah atas pertanyaan Bapak/Ibu masuk ke WA dan tampil di halaman ujian susulan'],
    },
  },
  {
    id: '2026-12-izin-tab',
    date: '2026-12-01',
    title: 'Daftar Izin Santri lebih rapi',
    roles: ['admin', 'guru'],
    topics: { admin: 'izin-guru', guru: 'izin-guru' },
    points: {
      admin: ['Tab "Hari ini" hanya berisi yang izin / sakit hari ini; izin lama ada di "Semua"'],
      guru: ['Tab "Hari ini" hanya berisi yang izin / sakit hari ini; "Mendatang" untuk siapa saja yang izin besok dan sesudahnya', 'Izin hari-hari lalu ada di tab "Semua"', 'Santri izin yang ternyata datang dan dicatat Hadir di Absen Santri diberi tanda "Datang · dicatat …" dan tidak dihitung izin'],
    },
  },
  {
    id: '2026-12-absen-kunci',
    date: '2026-12-01',
    title: 'Absen Santri: tidak berubah karena tersenggol',
    roles: ['admin', 'guru'],
    topics: { admin: 'absen-admin', guru: 'absen-santri' },
    points: {
      admin: ['Status yang sudah tercatat terkunci; perubahan tercatat siapa dan jamnya, dan bisa dikembalikan'],
      guru: ['Tekan "Ubah" untuk mengganti status; menjadikan alfa ditanya dulu', 'Salah ketuk? "Urungkan" di bawah layar, atau "Kembalikan" pada nama santri', 'Santri telat datang: satu ketukan "Sudah datang"'],
    },
  },
  {
    id: '2026-12-kabar-ringkas',
    date: '2026-12-01',
    title: 'Kabar mengaji lebih ringkas',
    titles: { wali: 'Satu bacaan cukup satu paraf di Kartu Prestasi' },
    quiet: ['wali'],
    roles: ['admin', 'guru', 'wali'],
    topics: { admin: 'kps-admin', guru: 'kps-guru', wali: 'kps-wali' },
    points: {
      admin: ['Drill dan tes pribadi untuk halaman yang sama digabung menjadi satu di pesan WA, kartu portal, dan cetakan'],
      guru: ['Wali menerima satu keterangan per ananda, tanpa "Lancar" yang berulang'],
      wali: ['Drill bersama dan bacaan ananda pada halaman yang sama tampil sebagai satu catatan, cukup satu paraf'],
    },
  },
  {
    id: '2026-12-drill-lanjut',
    date: '2026-12-01',
    title: 'Drill: "Lanjut" untuk semua sekaligus',
    roles: ['admin', 'guru'],
    topics: { admin: 'drill', guru: 'drill' },
    points: {
      admin: ['Guru bisa memajukan halaman semua santri yang dicentang bersamaan dengan menyimpan drill'],
      guru: ['Centang "Lanjut semua yang dicentang": tidak perlu menekan Lanjut satu per satu', 'Nama santri di Isi KBM tampil utuh di HP, dan pengingat absen awal berupa daftar'],
    },
  },
  {
    id: '2026-12-pj',
    date: '2026-12-01',
    title: 'Buka Absen jadi lebih seru',
    quiet: ['guru'],
    roles: ['guru'],
    topics: { guru: 'absen-santri' },
    points: {
      guru: ['Saat tombol PJ ditahan, layar menyala: lingkaran emas dan sinar dari kitab terisi pelan', 'Berhasil menjadi PJ: cap "PJ Absen" muncul dengan nama dan jam; ketuk untuk menutup'],
    },
  },
  {
    id: '2026-12-izin',
    date: '2026-12-01',
    title: 'Izin / sakit santri bisa dicatat semua guru',
    roles: ['admin', 'guru'],
    topics: { admin: 'izin-guru', guru: 'izin-guru' },
    points: {
      admin: ['Wali sering mengabari guru mana saja: sekarang guru itu bisa langsung mencatat, juga sebelum Absen Santri dibuka', 'Guru jilid santri tetap dikabari lewat WA, dan nama pencatat tersimpan'],
      guru: ['Santri jilid lain bisa Antum catatkan izin / sakit, mulai hari ini sampai 14 hari ke depan', 'Salah input? Catatan buatan Antum bisa dibatalkan sendiri'],
    },
  },
  {
    id: '2026-12-lpj',
    date: '2026-12-01',
    title: 'LPJ Insentif: cover baru dan tanda tangan digital',
    roles: ['admin', 'guru'],
    topics: { admin: 'lpj-admin', guru: 'lpj-guru' },
    points: {
      admin: ['Cover berdesain untuk LPJ, daftar hadir santri, daftar hadir guru, dan jurnal', 'Tanda tangan guru dan Kepala TPQ tercetak otomatis; SPTJM tetap tanda tangan basah', 'Sebelum cetak sistem memeriksa tanda tangan dan bisa mengirim pengingat WA'],
      guru: ['Isi "Nama lengkap sesuai KTP" di Profil Saya', 'Gambar tanda tangan sekali; dipakai di daftar hadir dan jurnal LPJ'],
    },
  },
  {
    id: '2026-11-drill',
    date: '2026-11-30',
    title: 'Drill bersama: satu jilid membaca halaman yang sama',
    titles: { wali: 'Tes bersama berlabel Drill di Kartu Prestasi' },
    quiet: ['wali'],
    roles: ['admin', 'guru', 'wali'],
    topics: { admin: 'drill', guru: 'drill', wali: 'kps-wali' },
    points: {
      admin: ['Guru bisa mengetes satu jilid sekaligus: atur halaman dan nilai sekali, ubah yang berbeda saja, simpan sekali'],
      guru: ['Pilih "Drill bersama" saat mengisi KBM, di halaman Tes mengaji, atau di Absen Santri', 'Halaman pribadi dan rata-rata nilai santri tidak berubah'],
      wali: ['Tes bersama tampil di Kartu Prestasi dengan label "Drill", dalam pesan WA harian yang sama'],
    },
  },
  {
    id: '2026-11-tes-kbm',
    date: '2026-11-30',
    title: 'Tes mengaji langsung saat mengisi KBM',
    titles: { wali: 'Kartu Prestasi bisa dicetak lebih rapi' },
    quiet: ['wali'],
    roles: ['admin', 'guru', 'wali'],
    topics: { admin: 'kps-admin', guru: 'kps-guru', wali: 'kps-wali' },
    points: {
      admin: ['Guru mengetes santri dari layar KBM; Absen Santri tetap bisa dipakai'],
      guru: ['Lanjut / Ulang ada di bawah tiap santri yang hadir saat mengisi KBM', 'Tombol "Isi dari tes" menuliskan hasilnya ke jurnal', 'KBM yang sudah tersimpan: tombol "Tes mengaji" di kalender KBM'],
      wali: ['Cetak Kartu Prestasi lebih rapi: berkop TPQ, paraf berupa tanda tangan, diketahui Kepala TPQ'],
    },
  },
  {
    id: '2026-11-susulan',
    date: '2026-11-30',
    title: 'Ujian susulan: konfirmasi wali dan surat pernyataan bertanda tangan',
    titles: { wali: 'Jawab ujian susulan dari HP' },
    when: { wali: 'susulan' },
    roles: ['admin', 'guru', 'wali'],
    topics: { admin: 'susulan', guru: 'susulan', wali: 'susulan-wali' },
    points: {
      admin: ['Tanyakan dulu ke wali santri yang belum lulus sebelum mengikutkan ulang', 'Hanya yang sudah tanda tangan yang bisa diikutkan'],
      guru: ['Buka konfirmasi dari panel Munaqosyah, beri saran per santri', 'Jawaban wali dikirim ke WA Antum'],
      wali: ['Jawab ikut / belum / bertanya dari portal', 'Bila ikut: baca surat pernyataan lalu tanda tangan dari HP'],
    },
  },
  {
    id: '2026-11-tautkan',
    date: '2026-11-30',
    title: 'Pengurus bisa menautkan nomor WA wali',
    roles: ['admin', 'guru'],
    topics: { admin: 'tautkan-wali', guru: 'tautkan-wali' },
    points: {
      admin: ['Ketik nomor wali, periksa, tautkan; kabar TPQ langsung masuk ke WA beliau'],
      guru: ['Untuk santri jilid Antum: tombol "Tautkan nomor" di Data Wali Santri dan panel Munaqosyah'],
    },
  },
  {
    id: '2026-11-nyaman',
    date: '2026-11-30',
    title: 'Isian tidak mudah hilang, angka Kegiatan lebih tepat',
    titles: { wali: 'Arti angka oranye kegiatan' },
    roles: ['admin', 'guru', 'wali'],
    topics: { admin: 'isian-aman', guru: 'isian-aman', wali: 'kegiatan-wali' },
    points: {
      admin: ['Pop-up berisi tulisan tidak tertutup karena tersenggol; membatalkan selalu ditanya dulu'],
      guru: ['Pop-up berisi tulisan tidak tertutup karena tersenggol; membatalkan selalu ditanya dulu'],
      wali: ['Angka di "Kegiatan & tabungan" hanya untuk yang perlu Ayah/Bunda lakukan atau hasil baru', 'Tulisan yang belum dikirim tidak hilang karena tersenggol'],
    },
  },
  {
    id: '2026-11-munaqosyah',
    date: '2026-11-29',
    title: 'Munaqosyah: dari nomor peserta sampai PDF hasil dan naik Marhalah',
    titles: { wali: 'Hasil munaqosyah ananda' },
    when: { wali: 'munaqosyah' },
    roles: ['admin', 'guru', 'wali'],
    topics: { admin: 'munaqosyah-admin', guru: 'munaqosyah-guru', wali: 'munaqosyah-wali' },
    points: {
      admin: ['Menu Munaqosyah dengan tahapan dari persiapan sampai umumkan hasil', 'Link grup WA (hanya yang lulus) dan link pribadi rincian nilai per santri, tanpa login', 'Akses khusus baru "Munaqosyah" untuk guru pengurus'],
      guru: ['Bagi yang diberi akses Munaqosyah: nomor peserta otomatis dan input nilai + / − di HP setelah tes', 'Umumkan hasil: WA otomatis ke wali tertaut + link grup untuk dibagikan', 'Wali bisa menyukai dan berkomentar di halaman hasil; balas dari tab Munaqosyah (komentar wali juga dikirim lewat WA)', 'Unggah foto SK, PDF hasil, naikkan ke Marhalah'],
      wali: ['Hasil munaqosyah ananda lewat link pribadi di WA dan di portal', 'Unduh PDF Laporan Hasil Munaqosyah, suka dan beri komentar'],
    },
  },
  {
    id: '2026-11-rapor',
    date: '2026-11-28',
    title: 'Rapor digital (Laporan Perkembangan Santri)',
    titles: { wali: 'Rapor ananda di portal' },
    when: { wali: 'rapor' },
    roles: ['admin', 'guru', 'wali'],
    topics: { admin: 'rapor-admin', guru: 'rapor-guru', wali: 'rapor-wali' },
    points: {
      admin: ['Buka satu periode untuk semua jilid, terbitkan per jilid', 'Pilih Kepala TPQ; tanda tangannya tercetak di setiap rapor', 'Kenaikan jilid langsung dari hasil rapor'],
      guru: ['Isi rapor di HP: nilai A/B/C otomatis, kehadiran otomatis dari Absen Santri', 'Tersimpan otomatis, tekan "Selesai & paraf" bila lengkap'],
      wali: ['Rapor ananda muncul di portal setelah diterbitkan', 'Tulis catatan untuk ustadz/ustadzah lalu tanda tangan', 'Unduh PDF seperti rapor kertas'],
    },
  },
  {
    id: '2026-11-kps',
    date: '2026-11-28',
    title: 'Kartu Prestasi Santri (nilai harian mengaji)',
    titles: { wali: 'Paraf Kartu Prestasi dari HP' },
    roles: ['admin', 'guru', 'wali'],
    topics: { admin: 'kps-admin', guru: 'kps-guru', wali: 'kps-wali' },
    points: {
      admin: ['Guru mengisi tes mengaji dari Absen Santri (mode "Tes mengaji")', 'Wali menerima kabar WA dan memaraf di portal'],
      guru: ['Satu ketukan Lanjut / Ulang per santri, halaman otomatis', 'Nilai & catatan boleh dikosongkan; lupa saat KBM boleh diisi malamnya'],
      wali: ['Lihat halaman dan nilai ananda setiap kali dites', 'Paraf langsung dari HP, cetak kartu A4', 'Pilih kabar WA: harian, mingguan, atau tidak usah'],
    },
  },
  {
    id: '2026-11-ttd',
    date: '2026-11-28',
    title: 'Tanda tangan digital',
    titles: { wali: 'Tanda tangan digital' },
    roles: ['admin', 'guru', 'wali'],
    topics: { admin: 'ttd', guru: 'ttd', wali: 'ttd-wali' },
    points: {
      admin: ['Gambar sekali di Profil, dipakai untuk setiap paraf'],
      guru: ['Gambar sekali di Profil Saya; paraf di kartu prestasi & rapor otomatis'],
      wali: ['Gambar sekali di menu Akun, setiap paraf cukup satu ketukan'],
    },
  },
]

const shot = (file, caption) => ({ src: `/panduan/${file}.jpg`, caption })
const svgShot = (file, caption) => ({ src: `/panduan/${file}.svg`, caption })
const wideShot = (file, caption) => ({ ...shot(file, caption), wide: true }) // a laptop screen
const by = (who, text) => ({ who, text }) // one step of a `flow`

/* ------------------------------------------------------------------ admin + guru */
const DRILL = {
  id: 'drill',
  title: 'Drill bersama (tes satu jilid sekaligus)',
  summary: 'Satu jilid membaca halaman yang sama. Atur sekali untuk semua, ubah hanya santri yang berbeda, simpan sekali.',
  flow: [
    by('Guru', 'Atur halaman dari–sampai'),
    by('Guru', 'Beri nilai dan catatan untuk semua'),
    by('Guru', 'Ubah yang berbeda saja, lalu "Simpan drill"'),
    by('Wali', 'Melihat di Kartu Prestasi berlabel Drill'),
  ],
  steps: [
    'Pilih "Drill bersama" (di sebelah "Tes satu-satu") saat mengisi KBM atau di halaman Tes mengaji. Di Absen Santri, mode "Tes mengaji", tombolnya ada di tiap kelompok jilid.',
    'Di bagian "Yang dibaca": pilih jilid dan halaman dari–sampai. Untuk Marhalah: surat serta ayatnya.',
    'Di bagian "Nilai untuk semua": ketuk nilai dan catatan cepat (boleh dikosongkan).',
    'Di bagian "Santri": hilangkan centang yang tidak ikut. Untuk yang berbeda, tekan "Ubah" (di layar yang lebar nilainya langsung ada di baris) lalu pilih nilai, "Perlu ulang", atau catatan.',
    'Ingin halaman pribadi mereka ikut maju? Centang "Lanjut semua yang dicentang". Di bawah tiap nama tertulis halaman yang akan di-Lanjut-kan, lalu tombol simpannya menyebut jumlah santri.',
    'Tekan "Simpan drill". Di KBM, "Isi dari tes" menuliskannya ke jurnal.',
  ],
  tips: [
    'Drill tidak disimpan otomatis: belum ada yang tercatat sebelum "Simpan drill" ditekan.',
    'Santri yang tidak diubah dianggap lancar dengan nilai bersama. Mengganti nilai bersama tidak menimpa santri yang sudah dibedakan.',
    'Tanpa "Lanjut semua", halaman pribadi santri tidak bergeser. Nilai drill tidak pernah masuk rata-rata tes pribadi.',
    '"Lanjut semua" memajukan halaman masing-masing santri (bukan halaman drill). Yang "Perlu ulang", sudah dites hari itu, atau belum punya halaman tidak dimajukan.',
    'Batal untuk satu santri: di "Tes satu-satu" tekan tombol "Lanjut"-nya sekali lagi.',
    'Santri titipan dari jilid lain tidak dicentang otomatis.',
    'Drill berikutnya dimulai dari halaman setelah drill terakhir. Waktu pengisian sama dengan tes biasa.',
  ],
  shots: [
    shot('guru-drill-atur', '① pilih Drill bersama ② halaman dari–sampai ③ nilai untuk semua'),
    shot('guru-drill-santri', '① hilangkan centang yang tidak ikut ② "Ubah" yang berbeda ③ simpan'),
    shot('guru-drill-lanjut', '① Lanjut semua yang dicentang ② simpan drill sekaligus Lanjut'),
    wideShot('guru-drill-laptop', 'Di laptop (halaman Tes mengaji): pengaturan di kiri, santri di kanan'),
  ],
}

const SUSULAN = {
  id: 'susulan',
  title: 'Ujian susulan: konfirmasi wali & tanda tangan',
  summary: 'Sebelum santri yang belum lulus diikutkan ulang, walinya ditanya dulu dan menandatangani surat pernyataan.',
  flow: [
    by('Guru', 'Buka konfirmasi dan beri saran'),
    by('Wali', 'Menjawab: ikut, belum, atau bertanya'),
    by('Wali', 'Bila ikut: tanda tangan surat di portal'),
    by('Guru', 'Setelah jadwal keluar: ikutkan yang sudah tanda tangan'),
  ],
  steps: [
    'Setelah hasil diumumkan, buka kegiatan di menu Munaqosyah lalu cari "Konfirmasi susulan".',
    'Tekan "Buka konfirmasi susulan": tulis catatan untuk wali, periksa poin surat pernyataan (satu baris = satu poin), beri saran per santri bila perlu.',
    'Wali tertaut dikirimi WA. Untuk yang belum tertaut: "Tautkan nomor", atau "Salin pesan" lalu kirim sendiri (jangan ke grup).',
    'Pantau kotak rekap: Sudah TTD, Belum TTD, Menunggu, dan yang bertanya. "Ingatkan yang belum menjawab" mengirim WA pengingat.',
    'Wali menjawab lewat telepon atau langsung: "Catat jawaban". Jawaban ikut tetap perlu tanda tangan wali.',
    'Wali bertanya (atau menulis pesan): tekan "Balas". WA bot mengirimnya ke nomor wali tertaut beserta link tanda tangan; balasan tersimpan di kartu dan tampil di halaman wali. Wali belum tertaut: balasan disalin untuk dikirim sendiri.',
    '"Tutup konfirmasi" bila sudah selesai. Setelah jadwal dari pusat keluar, pilih kegiatan susulannya lalu "Ikutkan yang sudah tanda tangan".',
  ],
  tips: [
    '"Lihat surat" membuka surat berkop TPQ yang sudah ditandatangani wali dan Kepala TPQ; bisa dicetak.',
    'Mengubah poin tidak mengubah surat yang sudah ditandatangani. Bila wali berganti jawaban, suratnya batal.',
    'Kepala TPQ dipilih admin di menu Rapor, dan beliau menyimpan tanda tangannya di Profil Saya.',
  ],
  shots: [
    shot('guru-susulan-buka', '① catatan ② poin surat ③ saran per santri'),
    shot('guru-susulan', '① rekap jawaban ② tindakan per santri'),
  ],
}

const DATA_WALI = {
  id: 'data-wali',
  title: 'Data Wali Santri',
  summary: 'Menautkan wali ke ananda, mengingatkan yang belum mengisi, dan memeriksa data yang dikirim.',
  flow: [by('Guru', 'Tautkan wali'), by('Wali', 'Mengisi data ananda'), by('Guru', 'Periksa'), by('Guru', 'Verifikasi atau minta perbaikan')],
  steps: [
    'Tab "Perlu tindakan": tiap santri punya satu tombol. "Tautkan wali", "Ingatkan", "Periksa", atau "Putuskan", sesuai tahapnya.',
    '"Periksa": cocokkan isian, lalu tekan "Verifikasi". Ada yang kurang? Tekan "Minta perbaikan", tulis apa yang kurang, lalu "Kirim ke wali".',
    'Tab "Semua": seluruh santri. Tanda centang berarti sudah terverifikasi. Tombol saring di samping pencarian untuk status dan urutan.',
    'Ketuk nama santri untuk melihat wali tertaut dan "Riwayat proses": terdaftar, tertaut, mengisi, dikirim, diperbaiki, sampai terverifikasi.',
    'Tombol ⋯ di kanan atas: cetak slip kode. Admin juga Export Excel dan Kabar alfa; di laptop tombolnya langsung terlihat.',
  ],
  tips: [
    'Wali yang baru dikabari ada di lipatan "Menunggu wali". Setelah 3 hari pindah ke "Perlu diingatkan".',
    'Melepas wali: ketuk nama santri, lalu "Lepas tautan" di bagian Wali tertaut. Hanya guru jilidnya dan admin.',
    'Diberi akses "Semua jilid"? Yang masih tertunda di jilid lain ada di "Jilid lain", beserta gurunya. Hanya untuk dipantau.',
    'Jilid belum ditetapkan admin? Data yang dikirim wali ada di "Menunggu admin", karena verifikasinya masih oleh admin.',
    'Data terverifikasi tetapi ada yang kurang: buka santrinya, tab "Data ananda", lalu kirim pesan di "Ada yang perlu dibenahi?". Statusnya tetap terverifikasi, dan bila 3 hari belum diperbarui muncul tombol "Ingatkan".',
    'Santri lama: riwayat sebelum pembaruan ini diambil dari catatan yang ada, jadi bisa lebih ringkas.',
  ],
  shots: [
    shot('guru-data-wali', '① yang perlu tindakan ② semua santri ③ satu tombol per santri'),
    shot('guru-data-wali-periksa', '① minta perbaikan ② verifikasi'),
    shot('guru-data-wali-riwayat', 'Riwayat proses sampai terverifikasi'),
    shot('guru-data-wali-pantau', 'Tugas beres; yang menunggu dan jilid lain tetap terlihat'),
  ],
}

const STATISTIK = {
  id: 'statistik-jilid',
  title: 'Statistik per jilid & santri perlu perhatian',
  summary: 'Di Beranda. Admin melihat semua jilid, guru melihat jilid yang diampu.',
  steps: [
    'Tab "Wali tertaut": berapa santri yang walinya sudah tertaut. Ketuk jilid untuk melihat yang belum.',
    'Tab "Kehadiran": hadir, izin, sakit, alfa bulan ini. Ketuk jilid untuk angka tiap santri.',
    'Santri alfa lebih dari 3× bulan ini tampil dengan tombol "Hubungi wali": membuka WhatsApp dari HP Antum, pesannya sudah tertulis dan bisa diubah.',
    '"Lama tidak masuk": tekan "Periksa" untuk mencari santri yang 14 hari tidak pernah hadir. Bila memang berhenti, tekan "Nonaktifkan".',
  ],
  tips: ['Persen dihitung dari kehadiran yang tercatat. "Belum dicatat" ditampilkan terpisah.', 'Pastikan dulu ke walinya sebelum menonaktifkan santri.'],
  shots: [shot('admin-statistik-jilid', '① pilih statistik ② ketuk jilid'), shot('admin-perlu-perhatian', '① hubungi wali ② cari yang lama tidak masuk')],
}

const TAUTKAN = {
  id: 'tautkan-wali',
  title: 'Menautkan nomor WA wali',
  summary: 'Admin atau guru jilidnya bisa menautkan nomor wali, agar kabar TPQ masuk ke WA beliau tanpa menunggu wali memasukkan kode.',
  flow: [
    by('Guru', 'Ketik nomor WA wali'),
    by('Guru', 'Periksa, lalu tautkan'),
    by('Wali', 'Menerima WA sekitar 2 menit kemudian'),
    by('Wali', 'Masuk portal dengan nomor itu'),
  ],
  steps: [
    'Buka Data Wali Santri, tekan "Tautkan wali" pada santrinya, lalu pilih "Saya tahu nomor WA walinya" (di panel Munaqosyah dan Konfirmasi susulan: tombol Tautkan).',
    'Ketik nomor WhatsApp, pilih Ibu / Ayah / Wali, isi nama bila tahu.',
    'Tekan "Periksa & tautkan", cocokkan nomornya dan anak lain yang sudah memakai nomor itu, lalu setujui.',
  ],
  tips: [
    'Pemilik nomor bisa melihat data ananda, jadi pastikan nomornya benar. Paling banyak 2 nomor wali per santri.',
    'Salah nomor? Tekan "Lepas". Bila dilepas sebelum WA terkirim, pesannya ikut batal.',
    'Nama yang ditulis wali berbeda dengan nama santri? Muncul peringatan "Namanya berbeda!". Tanyakan dulu ke wali sebelum menautkan.',
    'Salah orang: pilih "Salah orang" saat melepas, lalu kosongkan atau pindahkan formulirnya. Isian bisa dikembalikan 30 hari; foto KK tidak.',
    'Ganti nomor: pilih "Ganti nomor", data ananda tetap tersimpan.',
    '"Cek tautan" di tab "Perlu tindakan" berisi formulir atas nama anak lain dan wali yang menyatakan bukan anaknya.',
  ],
  shots: [shot('guru-lepas-tautan', '① alasan ② isi formulir ③ lepas tautan'), shot('guru-tautkan', '① nomor ② hubungan ③ periksa & tautkan')],
}

const NONAKTIF = {
  id: 'nonaktif-santri',
  title: 'Menonaktifkan santri yang tidak mengaji lagi',
  summary: 'Untuk santri yang berhenti, pindah, cuti, atau datanya ganda. Guru untuk jilid yang diampu, admin untuk semua. Tidak ada yang dihapus.',
  flow: [
    by('Guru', 'Nonaktifkan dan pilih alasan'),
    by('Admin', 'Dikabari WA'),
    by('Wali', 'Kabar otomatis berhenti, portal hanya bisa dilihat'),
  ],
  steps: [
    'Buka Data Santri, tekan "Nonaktifkan" pada nama santri.',
    'Baca yang perlu diketahui (sisa tabungan, kegiatan, izin), lalu pilih alasannya.',
    'Centang "Kabari wali" hanya bila wali perlu diberi tahu lewat WA. Dikirim 2 menit kemudian.',
    'Mengaktifkan lagi: pilih status "Nonaktif" di daftar, lalu tekan "Aktifkan lagi".',
  ],
  tips: [
    'Guru bisa mengaktifkan lagi dalam 7 hari. Setelah itu, atau bila admin yang menonaktifkan, minta admin.',
    'Diaktifkan lagi sebelum 2 menit: WA ke wali ikut batal. Bila sudah terkirim, wali dikabari aktif lagi.',
    'Absen, nilai, rapor, dan tabungan tetap tersimpan. Hapus permanen hanya admin, untuk salah input.',
  ],
  shots: [shot('guru-nonaktif', '① alasan ② kabari wali (opsional) ③ nonaktifkan')],
}

const ISIAN_AMAN = {
  id: 'isian-aman',
  title: 'Isian yang belum disimpan aman',
  summary: 'Tulisan Antum tidak hilang karena tersenggol di luar pop-up.',
  steps: [
    'Mengetuk area gelap di luar pop-up yang sudah diisi tidak menutupnya; pop-up hanya bergoyang.',
    'Untuk membatalkan, tekan × atau Batal. Muncul pertanyaan "Buang isian ini?": pilih "Lanjut mengisi" bila tidak sengaja.',
    'Pindah halaman, tombol kembali, atau menutup tab saat masih ada isian juga ditanya dulu.',
  ],
  tips: ['Ini bukan simpan otomatis: tetap tekan tombol Simpan / Kirim.'],
  shots: [shot('guru-isian-aman', 'Pertanyaan sebelum isian dibuang')],
}

const IZIN_GURU = {
  id: 'izin-guru',
  title: 'Mencatat izin / sakit santri',
  summary: 'Santri tidak masuk karena izin atau sakit? Catat di Izin Santri, kapan saja, juga sebelum Absen Santri dibuka. Semua guru bisa, untuk santri jilid mana pun.',
  flow: [
    by('Wali', 'Mengabari salah satu guru'),
    by('Guru', 'Mencatat di Izin Santri'),
    by('Guru', 'Guru jilid santri dikabari WA'),
    by('Guru', 'Di Absen Santri sudah tertulis izin / sakit'),
  ],
  steps: [
    'Buka Izin Santri. Bila halaman Absen Santri masih tertutup, tekan "Catat izin / sakit santri" di sana.',
    'Tekan "Catat Izin / Sakit", ketik nama santri, lalu ketuk namanya. Santri jilid Antum tampil paling atas.',
    'Pilih Izin atau Sakit, sesi, dan tanggalnya: hari ini, 2 / 3 / 5 hari, "Pilih hari", atau "Rentang".',
    'Pilih atau tulis alasannya, lalu tekan Simpan. WA ke guru jilid santri dikirim 2 menit kemudian.',
    'Salah santri atau tanggal? Tekan "Batalkan" pada catatan itu. Bila dibatalkan sebelum 2 menit, WA-nya tidak jadi terkirim.',
    'Daftar di bawah kalender: "Hari ini", "Mendatang" (izin besok dan sesudahnya, termasuk yang sudah mulai hari ini), "Semua" (termasuk hari-hari lalu), dan "Dibatalkan".',
    'Santri izin yang ternyata datang lalu dicatat Hadir di Absen Santri tetap tampil dengan tanda "Datang · dicatat …", tetapi tidak dihitung sebagai izin di kalender maupun tab.',
  ],
  tips: [
    'Guru jilid santri dan admin: bisa mencatat dari 7 hari lalu sampai 14 hari ke depan, serta membatalkan atau mengganti izin siapa pun.',
    'Guru jilid lain: mulai hari ini sampai 14 hari ke depan, dan hanya membatalkan atau mengganti catatan buatannya sendiri.',
    'Santri yang sudah dicatat guru (misalnya hadir) tidak ditimpa oleh guru jilid lain. Catatan alfa bisa berubah menjadi sakit atau izin.',
    'Akses khusus "Semua jilid" hanya menambah yang bisa dilihat; untuk mencatat izin tidak diperlukan.',
  ],
  shots: [shot('guru-izin-pilih', '① cari nama ② ketuk santrinya (jilid mana pun)'), shot('guru-izin-simpan', '① tanggal ② alasan ③ simpan')],
}

const LPJ_GURU = {
  id: 'lpj-guru',
  title: 'LPJ Insentif: yang perlu Antum lengkapi',
  summary: 'Bila Antum masuk daftar LPJ, Beranda menampilkan kartu "Kelengkapan LPJ" berisi yang masih kurang.',
  flow: [
    by('Admin', 'Menyiapkan LPJ'),
    by('Guru', 'Nama sesuai KTP dan tanda tangan'),
    by('Guru', 'Absensi dan KBM yang kurang'),
    by('Admin', 'Mencetak LPJ'),
    by('Guru', 'Tanda tangan basah di SPTJM'),
  ],
  steps: [
    'Di Beranda, lihat kartu "Kelengkapan LPJ". Setiap tombolnya langsung membuka halaman yang perlu diisi.',
    'Profil Saya: isi "Nama lengkap sesuai KTP" (beserta gelar) dan data diri lain, lalu "Simpan Perubahan". Nama ini yang dicetak di dokumen.',
    'Di Profil Saya, bagian "Tanda tangan saya": coret dengan jari, lalu "Simpan tanda tangan". Cukup sekali.',
    'Lengkapi absensi dan KBM pada bulan yang ditandai di kartu.',
    'Setelah LPJ dicetak, tanda tangani SPTJM dengan pena di atas materai.',
  ],
  tips: [
    'Tanda tangan digital tercetak di daftar hadir santri, daftar hadir guru, dan jurnal mengajar. SPTJM sengaja dikosongkan.',
    'Admin bisa mengirim pengingat lewat WA bot; tautan di pesannya langsung menuju kotak yang perlu diisi.',
    'Kepala TPQ punya kotak kedua di Profil Saya, "Tanda tangan Kepala TPQ", untuk bagian "Mengetahui". Bila beliau juga penerima insentif, kedua kotak diisi.',
  ],
  shots: [
    shot('guru-lpj-kartu', '① buat tanda tangan ② lengkapi profil'),
    shot('guru-lpj-nama', '① nama lengkap sesuai KTP'),
    shot('guru-ttd', '① coret di kotak ② simpan'),
  ],
}

const LPJ_ADMIN = {
  id: 'lpj-admin',
  title: 'LPJ Insentif Guru: dari memeriksa sampai mencetak',
  summary: 'LPJ disusun otomatis dari absensi, KBM, jurnal, dan profil guru. Admin memeriksa kelengkapan lalu export PDF.',
  flow: [
    by('Admin', 'Pilih periode dan guru'),
    by('Admin', 'Periksa kelengkapan, kirim pengingat'),
    by('Guru', 'Melengkapi data dan tanda tangan'),
    by('Admin', 'Export PDF dan cetak'),
    by('Guru', 'Tanda tangan basah SPTJM di materai'),
  ],
  steps: [
    'Sekali di awal: isi Profil TPQ (alamat dan nama Kepala TPQ dicetak persis seperti yang diketik), pilih Kepala TPQ di menu Rapor, lalu minta beliau menyimpan "Tanda tangan Kepala TPQ" di Profil Saya.',
    'Buka LPJ Insentif Guru: pilih bulan, tanggal dokumen, dan guru, lalu "Buat LPJ & cek kelengkapan".',
    'Kotak "Tanda tangan digital" menunjukkan siapa yang belum tanda tangan atau belum mengisi nama sesuai KTP. Tekan "Kirim pengingat tanda tangan".',
    'Untuk absensi dan KBM yang kurang, tekan "Kirim pengingat WA".',
    'Tekan "Export PDF LPJ lembaga" (atau "Export PDF" pada satu guru). Bila tanda tangan belum lengkap, pilih "Kirim pengingat", "Tetap cetak", atau "Batal".',
    'Cetak, tempel materai, lalu minta setiap guru menandatangani SPTJM-nya dengan pena.',
  ],
  tips: [
    'Urutan isi PDF lembaga: cover, SPTJM, daftar hadir santri, daftar hadir guru, jurnal mengajar. Setiap bagian setelah SPTJM punya cover.',
    '"Tetap cetak" membiarkan tempat tanda tangan yang belum ada kosong.',
    'Pengingat butuh nomor WA guru di Pusat WhatsApp > Pengingat Guru, dan bisa diulang setelah 10 menit.',
  ],
  shots: [
    wideShot('admin-lpj', '① ingatkan yang belum tanda tangan ② export PDF'),
    wideShot('admin-lpj-cetak', 'Saat belum lengkap: ① kirim pengingat ② tetap cetak'),
    shot('lpj-cover', 'Contoh cover LPJ'),
    wideShot('lpj-jurnal', 'Contoh jurnal bertanda tangan'),
  ],
}

const KALENDER_GURU = {
  id: 'kalender-tpq',
  title: 'Kalender TPQ (usulan agenda, catatan persiapan & pengingat WA)',
  summary: 'Pantau jadwal tahunan KBM, ujian, PHBI, pembagian pengampu kelas, usulkan agenda ke Admin, dan diskusikan persiapan antar-asatidz.',
  flow: [
    by('Guru', 'Usulkan agenda atau tulis catatan persiapan'),
    by('Admin', 'Tinjau & tetapkan (resmi atau tentatif)'),
    by('Sistem', 'Kabar penetapan ke WA Antum, pengingat H-3 & ringkasan tgl 1'),
  ],
  steps: [
    'Di Beranda Dashboard Guru, kartu "Kalender Berjalan" langsung menampilkan strip 7 hari minggu ini (Minggu–Sabtu) lengkap dengan titik agenda TPQ, hari libur, serta hari yang ada izin santri — plus 3–4 agenda terdekat.',
    'Buka menu Kalender TPQ untuk tampilan tahunan lengkap (2026–2028), filter Semester 1/2, kategori, tampilan Daftar / Bulanan (dengan sorotan & tombol cepat "Hari Ini"), serta tabel "Pembagian Kelas & Pengampu Jilid" yang otomatis mengikuti data pengajar.',
    'Ingin mengusulkan tanggal kegiatan (mis. PHBI, rapat, lomba)? Tekan "+ Usulkan Agenda", isi judul, pilih Tanggal Pasti atau Tanggal Menyusul (per bulan), lalu kirim. Admin/Koordinator langsung dikabari lewat WhatsApp. Selama statusnya masih "Usulan Guru", Antum masih bisa mengubah atau membatalkan usulan sendiri.',
    'Ketuk agenda mana saja untuk membuka rincian serta menulis "Catatan Persiapan & Diskusi Asatidz" — catatan ini bersifat internal (hanya terlihat Admin & Guru, tidak tampil di website publik maupun Portal Wali).',
    'Gunakan tombol "Salin Info WA" untuk menyalin ringkasan jadwal yang siap ditempel ke grup WA (otomatis menyaring agenda internal agar aman), atau ketuk agenda bertanggal lalu pilih "Simpan ke Kalender HP (.ics)" agar otomatis masuk kalender HP dengan pengingat H-1.',
    'Gunakan tombol "Cetak A4" untuk mencetak versi 1 halaman A4 landscape (matriks 12 bulan + hitungan hari efektif KBM).',
  ],
  tips: [
    'Setiap tanggal 1 pukul 07.00 WIB, Antum otomatis menerima ringkasan WA agenda TPQ bulan berjalan (ditambah pengingat H-3 untuk agenda resmi yang diaktifkan pengingatnya).',
    'Agenda kategori "Internal Asatidz" otomatis terkunci untuk internal sehingga tidak pernah muncul di halaman publik atau Portal Wali.',
    'Hari libur nasional, libur khusus TPQ, serta kegiatan / munaqosyah bertanggal tampil otomatis tanpa perlu input ulang.',
  ],
}

const KALENDER_ADMIN = {
  id: 'kalender-tpq',
  title: 'Kalender TPQ (kelola agenda, tetapkan usulan & sinkron libur)',
  summary: 'Susun jadwal tahunan TPQ, tetapkan usulan agenda guru, sinkronkan hari libur ke Absensi/LPJ, atur pengingat WA otomatis, dan cetak 1 lembar A4 landscape.',
  flow: [
    by('Admin / Guru', 'Tambah agenda atau guru mengirim usulan'),
    by('Admin', 'Tetapkan resmi/tentatif, atur visibilitas & sinkron libur'),
    by('Sistem', 'Kabar WA ke guru pengusul, pengingat H-3 & ringkasan tgl 1'),
    by('Wali & Publik', 'Jadwal resmi langsung tayang di /kalender & Portal Wali'),
  ],
  steps: [
    'Di Beranda Admin, kartu "Kalender Berjalan" menampilkan strip 7 hari minggu ini, agenda terdekat, serta penanda kuning bila ada usulan agenda guru yang menunggu penetapan.',
    'Buka menu Kalender TPQ. Untuk mengisi draf awal 2027 sekali klik tanpa duplikasi, gunakan tombol "Muat Draf 2027" (hanya muncul bila draf 2027 belum pernah dimuat).',
    'Tekan "+ Tambah Agenda" untuk menambahkan jadwal baru (Tanggal Pasti, rentang tanggal, atau Tanggal Menyusul per bulan) serta memilih visibilitas: Publik, Khusus Wali Santri, atau Internal Asatidz.',
    'Untuk meninjau usulan guru, ketuk kotak peringatan "Usulan Guru", pilih agendanya, lalu tekan "Tetapkan Resmi", "Terima (Tentatif)", atau "Tolak Usulan". Guru pengusul otomatis menerima kabar lewat WhatsApp.',
    'Bila agenda meliburkan mengaji, centang "Sinkronkan ke Hari Libur TPQ" agar tanggal tersebut otomatis tercatat di libur operasional (Absensi, KBM, & LPJ). Centang "Pengingat H-3" bila ingin asatidz diingatkan otomatis lewat WA 3 hari sebelumnya.',
    'Gunakan "Salin Info WA" untuk menyalin teks rapi ke grup wali/asatidz (agenda internal & usulan otomatis tidak ikut tersalin), "Simpan ke Kalender HP (.ics)" di detail agenda, tombol cepat "Hari Ini" di grid bulanan, atau "Cetak A4" untuk mencetak 1 lembar A4 landscape lengkap dengan tanda tangan digital Kepala TPQ.',
  ],
  tips: [
    'Tiap tanggal 1 pukul 07.00 WIB, sistem otomatis mengirim ringkasan agenda bulan berjalan ke seluruh guru/koordinator via WhatsApp (idempoten, maksimal 1 kali per bulan).',
    'Agenda kategori "Internal Asatidz" dan "Catatan Persiapan" terkunci ketat untuk Admin & Guru saja — tidak pernah bocor ke publik atau Portal Wali.',
    'Hari libur nasional SKB 3 Menteri, libur khusus TPQ, kegiatan/munaqosyah, dan tabel pengampu jilid sinkron otomatis dari sistem.',
  ],
}

/* ------------------------------------------------------------------ wali */
const WALI = {
  intro:
    'Cara memantau ananda dari HP: kehadiran, kartu prestasi, rapor, izin, dan kegiatan.',
  popular: [
    { topic: 'izin-wali', label: 'Izin / sakit', icon: 'calendar' },
    { topic: 'kps-wali', label: 'Kartu prestasi & paraf', icon: 'book' },
    { topic: 'rapor-wali', label: 'Membaca rapor', icon: 'star' },
    { topic: 'absen-keliru', label: 'Absen keliru', icon: 'info' },
  ],
  groups: [
    { title: 'Mengaji & nilai', icon: 'book', topics: ['kps-wali', 'kabar-wa', 'rapor-wali'] },
    { title: 'Kehadiran & jadwal', icon: 'calendar', topics: ['izin-wali', 'absen-keliru', 'kalender-wali'] },
    { title: 'Kegiatan & munaqosyah', icon: 'star', topics: ['kegiatan-wali', 'munaqosyah-wali', 'susulan-wali'] },
    { title: 'Akun & data', icon: 'users', topics: ['masuk', 'beranda-wali', 'data-ananda', 'bukan-anak', 'ttd-wali', 'lainnya-wali'] },
  ],
  // "Buka fitur ini". child: a page of the child (straight there when the parent has one child, else Beranda)
  links: {
    'kps-wali': { child: 'prestasi' },
    'kabar-wa': { to: '/wali/akun' },
    'rapor-wali': { child: 'rapor' },
    'izin-wali': { child: 'izin', to: '/wali/izin' },
    'absen-keliru': { child: 'progres' },
    'kalender-wali': { to: '/wali/kalender' },
    'kegiatan-wali': { child: 'kegiatan' },
    'munaqosyah-wali': { child: 'kegiatan' },
    'susulan-wali': { child: 'kegiatan' },
    'beranda-wali': { to: '/wali' },
    'data-ananda': { to: '/wali/akun' },
    'bukan-anak': { to: '/wali' },
    'ttd-wali': { to: '/wali/tanda-tangan' },
    'lainnya-wali': { to: '/wali/pengumuman' },
  },
  menus: [
    {
      title: 'Menu bawah',
      items: [
        { label: 'Beranda', to: '/wali', desc: 'Kartu setiap ananda: kehadiran bulan ini, Kartu prestasi, Izin, Rapor & jilid, Kegiatan & tabungan.' },
        { label: 'Izin', to: '/wali/izin', desc: 'Kabarkan ananda izin atau sakit ke ustadz/ustadzah.' },
        { label: 'Pengumuman', to: '/wali/pengumuman', desc: 'Pengumuman dari TPQ (libur, kegiatan, dll).' },
        { label: 'Akun', to: '/wali/akun', desc: 'Nama Ayah/Bunda, data ananda, kabar WA kartu prestasi, tanda tangan, panduan, keluar.' },
      ],
    },
    {
      title: 'Pintasan di Beranda',
      items: [
        { label: 'Kalender TPQ', to: '/wali/kalender', desc: 'Jadwal masuk aktif, pekan ujian kenaikan jilid, rapor, PHBI, pembagian pengampu kelas, dan hari libur TPQ.' },
      ],
    },
    {
      title: 'Di kartu ananda (Beranda)',
      items: [
        { label: 'Kartu prestasi', desc: 'Catatan tes mengaji harian, posisi halaman, dan paraf.' },
        { label: 'Izin / sakit', desc: 'Ajukan atau batalkan izin ananda.' },
        { label: 'Rapor & jilid', desc: 'Rapor yang sudah terbit dan riwayat jilid.' },
        { label: 'Kegiatan & tabungan', desc: 'Kegiatan yang diikuti (munaqosyah, dll) dan tabungannya. Angka oranye = ada yang perlu dilihat.' },
        { label: 'Riwayat & materi', desc: 'Kehadiran per bulan dan materi yang diajarkan.' },
      ],
    },
  ],
  topics: [
    {
      id: 'masuk',
      title: 'Masuk ke portal wali',
      summary: 'Masuk dengan nomor WhatsApp yang terdaftar. Kode masuk dikirim lewat WhatsApp TPQ.',
      steps: ['Buka halaman Masuk, pilih "Wali santri".', 'Ketik nomor WhatsApp Ayah/Bunda, tekan kirim kode.', 'Masukkan 6 angka kode dari WhatsApp. Selesai, Ayah/Bunda tetap masuk sampai 30 hari.'],
      tips: ['Belum melihat ananda? Tautkan dengan kode dari slip kertas (menu Akun > Tambah anak lain), atau minta ustadz/ustadzah menautkan nomor WhatsApp Bapak/Ibu.'],
    },
    {
      id: 'beranda-wali',
      title: 'Beranda: semua tentang ananda',
      summary: 'Setiap ananda punya satu kartu: kehadiran bulan ini dan empat tombol cepat.',
      steps: ['Lihat jumlah hadir, izin, sakit, dan alfa bulan ini.', 'Tombol Kartu prestasi menampilkan angka bila ada tes yang belum diparaf.', 'Ketuk "Riwayat & materi" untuk melihat materi yang diajarkan.'],
      shots: [shot('wali-beranda', '① kartu prestasi ② izin ③ rapor ④ kegiatan & tabungan')],
    },
    {
      id: 'kps-wali',
      title: 'Kartu prestasi & paraf',
      summary: 'Pengganti buku kartu prestasi. Setiap kali ananda dites mengaji, catatannya muncul di sini.',
      steps: [
        'Dari Beranda, ketuk "Kartu prestasi".',
        'Lihat posisi ananda sekarang (misalnya Jilid 3 halaman 16 dari 36) dan riwayat tes.',
        'Setiap tes berisi halaman, Lanjut / Ulang, nilai (bila diisi), catatan, dan paraf ustadz/ustadzah.',
        'Berlabel "Drill" artinya ananda membaca bersama teman sejilidnya pada halaman yang sama. Posisi halaman ananda sendiri tidak berubah.',
        'Tekan "Paraf" pada satu tes, atau "Paraf semua" untuk semua yang belum.',
        'Butuh versi kertas? Tekan "Cetak / PDF" lalu pilih "Simpan sebagai PDF".',
      ],
      tips: ['Kriteria nilai: A 8,6–10, B 7,6–8,5, C 7,5 ke bawah. Nilai boleh tidak diisi ustadz/ustadzah.', 'Nilai drill dihitung terpisah dari tes pribadi.', 'Paraf tercatat atas akun dan waktunya.'],
      shots: [shot('wali-kartu', 'Kartu prestasi, termasuk tes berlabel Drill'), shot('wali-kartu-cetak', 'Kartu prestasi versi cetak (A4)')],
    },
    {
      id: 'kabar-wa',
      title: 'Kabar WhatsApp kartu prestasi',
      summary: 'Ayah/Bunda bisa memilih seberapa sering dikabari lewat WhatsApp.',
      steps: ['Buka menu Akun.', 'Di bagian "Kartu prestasi", pilih: Setiap hari ananda dites, Rekap mingguan (Ahad pagi), atau Tidak usah.'],
      tips: ['Pesan harian dikirim sekitar 45 menit setelah ngaji selesai; kakak-adik digabung dalam satu pesan.', 'Malam (21.00–06.30) tidak ada pesan; yang tertunda dikirim pagi.'],
      shots: [shot('wali-akun', 'Pilihan kabar prestasi di menu Akun')],
    },
    {
      id: 'rapor-wali',
      title: 'Rapor: membaca, memberi catatan, tanda tangan',
      summary: 'Rapor muncul setelah diterbitkan TPQ. Ayah/Bunda dikabari lewat WhatsApp.',
      steps: [
        'Dari Beranda, ketuk "Rapor & jilid", lalu pilih rapornya.',
        'Bagian atas: rata-rata, kriteria, ranking di jilidnya, dan keterangan naik jilid.',
        'Gulir untuk melihat nilai per mata pelajaran, kehadiran, ragam perkembangan, dan catatan ustadzah.',
        'Tulis catatan (masukan, terima kasih, atau pertanyaan) lalu tekan "Kirim & tanda tangan".',
        'Tekan "Unduh PDF" untuk menyimpan rapor seperti versi kertas.',
      ],
      tips: ['Catatan masih bisa diperbarui setelah dikirim; ustadz/ustadzah jilidnya diberi kabar.'],
      shots: [shot('wali-rapor', 'Ringkasan rapor'), shot('wali-rapor-catatan', 'Catatan dari Ayah/Bunda dan tanda tangan')],
    },
    {
      id: 'ttd-wali',
      title: 'Tanda tangan saya',
      summary: 'Gambar tanda tangan sekali; setiap paraf memakai gambar itu. Tidak wajib.',
      steps: ['Buka Akun > Tanda tangan saya.', 'Coret tanda tangan di kotak dengan jari, lalu tekan "Simpan tanda tangan".'],
      tips: ['Tanpa gambar, paraf tetap tercatat sebagai nama + centang.'],
      shots: [shot('wali-ttd', 'Menggambar tanda tangan')],
    },
    {
      id: 'izin-wali',
      title: 'Izin atau sakit',
      summary: 'Kabarkan ustadz/ustadzah bila ananda tidak bisa datang.',
      steps: ['Ketuk menu Izin (atau tombol Izin / sakit di kartu ananda).', 'Pilih hari, izin atau sakit, dan tulis alasannya.', 'Kirim. Ustadz/ustadzah jilidnya langsung tahu; izin bisa dibatalkan selama hari itu belum lewat.'],
      tips: ['Izin bisa untuk hari ini (sejak 07.00 sampai sesi selesai) atau sampai 7 hari ke depan.'],
      shots: [shot('wali-izin', 'Mengajukan izin')],
    },
    {
      id: 'absen-keliru',
      title: 'Absen ananda keliru?',
      summary: 'Bila tercatat alfa padahal hadir/izin, laporkan dari halaman Riwayat & materi.',
      steps: ['Buka Riwayat & materi ananda.', 'Pada hari yang tercatat alfa (7 hari terakhir), tekan "Laporkan absen keliru".', 'Ustadz/ustadzah jilidnya memeriksa dan membetulkan.'],
    },
    {
      id: 'kalender-wali',
      title: 'Kalender TPQ: jadwal & hari libur',
      summary: 'Lihat jadwal masuk aktif, pekan ujian kenaikan jilid, pembagian rapor, kegiatan PHBI, pengampu kelas, dan hari libur TPQ sepanjang tahun.',
      steps: [
        'Dari Beranda Portal Wali, ketuk kartu "Kalender TPQ & Kehadiran" di bagian atas (agenda terdekat & izin terjadwal juga langsung tampil sekilas di kartu tersebut).',
        'Di bagian "Kehadiran & Izin Ananda", catatan Izin, Sakit, dan Alfa otomatis tampil menyatu dengan jadwal TPQ — termasuk izin mendatang yang sudah Ayah/Bunda ajukan. Bila memiliki lebih dari satu anak, pilih nama ananda atau "Semua Ananda", dan centang "Tampilkan Hadir" bila ingin melihat juga hari hadirnya.',
        'Pilih tahun (2026–2028), filter Semester 1/2, kategori (KBM, Ujian, Rapor, PHBI, Libur, Kehadiran Ananda), atau ketik di kotak pencarian.',
        'Pilih tampilan "Daftar" atau "Bulanan" (dimulai dari hari Minggu, lengkap dengan sorotan & tombol cepat "Hari Ini"). Di HP, ketuk tanggal yang bertitik warna untuk melihat agenda TPQ sekaligus status kehadiran/izin ananda di hari itu.',
        'Ketuk agenda TPQ bertanggal untuk memilih "Simpan ke Kalender HP (.ics)" (otomatis masuk Google Calendar / kalender HP dengan pengingat H-1) atau "Salin Info WA" untuk dibagikan ke keluarga.',
        'Ketuk "Pembagian Kelas & Pengampu Jilid" untuk melihat daftar ustadz/ustadzah pengampu Jilid 1–6 dan Marhalah yang aktif saat ini, atau ketuk "Cetak A4" untuk mencetak / menyimpan PDF 1 halaman A4 landscape.',
      ],
      tips: [
        'Pekan ujian serentak adalah evaluasi berkala; kenaikan jilid individu ananda tetap fleksibel menyesuaikan kesiapan bacaannya bersama ustadz/ustadzah.',
        'Agenda berlabel "Tentatif" menandakan bulannya sudah direncanakan dan tanggal pastinya akan diumumkan menyusul.',
      ],
    },
    {
      id: 'data-ananda',
      title: 'Data ananda & tautkan anak',
      summary: 'Lengkapi data ananda untuk administrasi TPQ, dan tautkan saudara ananda.',
      steps: ['Akun > pilih nama ananda untuk melihat / mengubah data.', 'Akun > Tambah anak lain: ketik kode dari slip kertas, atau minta kodenya ke ustadz/ustadzah.'],
    },
    {
      id: 'bukan-anak',
      title: 'Nomor tertaut ke anak yang salah?',
      summary: 'Bila di Beranda muncul anak yang bukan anak Bapak/Ibu, beri tahu agar kabarnya tidak salah alamat.',
      steps: [
        'Di kartu anak itu, ketuk "Bukan anak Bapak/Ibu?".',
        'Boleh menulis nama anak Bapak/Ibu yang sebenarnya, lalu tekan "Ya, ... bukan anak saya".',
        'Kabar anak itu langsung berhenti. Ustadz/ustadzah mengecek dan menautkan ke ananda yang benar.',
      ],
      tips: ['Salah tekan? Ketuk "Batalkan" di Beranda.', 'Ananda bertanda "Tidak aktif": data hanya bisa dilihat dan kabar otomatis berhenti. Bila keliru, beri tahu ustadz/ustadzah.'],
      shots: [shot('wali-bukan-anak', 'Memberi tahu bahwa ini bukan anak Bapak/Ibu')],
    },
    {
      id: 'kegiatan-wali',
      title: 'Kegiatan: arti angka oranye',
      summary: 'Angka di "Kegiatan & tabungan" menunjukkan hal yang menunggu Ayah/Bunda.',
      steps: [
        'Angka muncul bila ada konfirmasi ujian susulan atau surat yang belum ditandatangani, biaya yang belum lunas, atau hasil yang baru diumumkan.',
        'Ketuk baris di bawah tombol untuk langsung ke halamannya.',
        'Angka "hasil baru" hilang setelah halaman Kegiatan dibuka; yang lain hilang setelah urusannya selesai.',
      ],
      tips: ['Kegiatan yang sudah selesai tanpa tanggungan tidak tampil lagi di Beranda setelah 14 hari.'],
      shots: [shot('wali-kegiatan', '① angka yang perlu dilihat ② ketuk barisnya')],
    },
    {
      id: 'munaqosyah-wali',
      when: 'munaqosyah',
      title: 'Hasil munaqosyah ananda',
      summary: 'Hasil ujian bisa dibuka dari link pribadi di WhatsApp atau dari portal.',
      steps: [
        'Sebelum jam pengumuman, halaman hasil menampilkan hitung mundur.',
        'Setelah diumumkan, buka link pribadi dari WA, atau di portal: Kegiatan & tabungan > "Lihat rincian hasil".',
        'Tekan "Unduh Hasil Munaqosyah (PDF)" lalu pilih "Simpan sebagai PDF".',
        'Gulir untuk melihat nilai tiap formulir beserta keterangan penguji.',
        'Boleh disukai. Komentar ditulis lewat link pribadi ananda; balasan pengurus juga dikirim ke WA.',
      ],
      tips: ['Link pribadi memuat nilai ananda, jadi jangan diteruskan ke grup. Halaman untuk grup hanya menampilkan santri yang lulus.'],
      shots: [shot('wali-hasil', 'Halaman hasil pribadi dan tombol unduh PDF')],
    },
    {
      id: 'susulan-wali',
      when: 'susulan',
      title: 'Ujian susulan: menjawab & tanda tangan',
      summary: 'Bila ananda belum lulus, ustadz/ustadzah menanyakan apakah ananda ikut ujian susulan.',
      flow: [by('Guru', 'Bertanya lewat WA dan portal'), by('Wali', 'Pilih: ikut, belum, atau bertanya'), by('Wali', 'Bila ikut: tanda tangan surat'), by('Guru', 'Mendaftarkan saat jadwal keluar')],
      steps: [
        'Buka link di WA, atau di Beranda ketuk "Konfirmasi susulan" pada kartu ananda.',
        'Baca saran ustadz/ustadzah, lalu pilih jawaban.',
        'Memilih ikut: masuk portal dengan nomor WhatsApp, baca surat pernyataan, centang setuju, tulis nama lengkap, tanda tangan, lalu "Tanda tangani & kirim".',
        'Surat bisa dibuka dan diunduh kapan saja lewat "Lihat / unduh surat".',
        'Memilih "Ingin bertanya dulu": jawaban ustadz/ustadzah masuk ke WA dan tampil di halaman ini. Setelah jelas, pilih jawaban lewat "Ubah jawaban".',
      ],
      tips: ['Belum punya tanda tangan digital? Gambar langsung di halaman itu.', 'Jawaban masih bisa diubah selama konfirmasi dibuka. Mengubah dari ikut membuat surat batal.', 'Nomor belum tertaut? Minta ustadz/ustadzah menautkannya.'],
      shots: [shot('wali-susulan', '① saran ② pilih jawaban'), shot('wali-susulan-ttd', '① centang setuju ② nama ③ tanda tangan, lalu kirim'), shot('wali-susulan-surat', 'Surat yang sudah ditandatangani')],
    },
    {
      id: 'lainnya-wali',
      title: 'Pengumuman, kegiatan, tabungan, saran',
      summary: 'Info lain dari TPQ dalam satu portal.',
      steps: ['Pengumuman: menu bawah.', 'Kegiatan & tabungan: tombol di kartu ananda (biaya, persyaratan, info terbaru).', 'Saran & kritik: menu Akun > Bantuan & masukan.'],
    },
  ],
}

/* ------------------------------------------------------------------ guru */
const GURU = {
  intro:
    'Cara memakai dashboard ustadz/ustadzah, semuanya bisa dari HP.',
  popular: [
    { topic: 'absen-santri', label: 'Absen & PJ', icon: 'users' },
    { topic: 'kbm', label: 'Isi KBM', icon: 'book' },
    { topic: 'kps-guru', label: 'Tes mengaji', icon: 'star' },
    { topic: 'izin-guru', label: 'Catat izin', icon: 'calendar' },
  ],
  groups: [
    { title: 'Absen & izin', icon: 'calendar', topics: ['absensi-guru', 'absen-santri', 'izin-guru', 'kalender-tpq'] },
    { title: 'Mengajar & nilai', icon: 'book', topics: ['kbm', 'kps-guru', 'drill', 'rapor-guru'] },
    { title: 'Santri & wali', icon: 'users', topics: ['data-santri-guru', 'nonaktif-santri', 'data-wali', 'tautkan-wali', 'wali-guru', 'statistik-jilid'] },
    { title: 'Munaqosyah', icon: 'star', topics: ['munaqosyah-guru', 'susulan'] },
    { title: 'Akun & LPJ', icon: 'file', topics: ['ttd', 'lpj-guru', 'isian-aman'] },
  ],
  links: {
    'absensi-guru': { to: '/dashboard/attendance' },
    'absen-santri': { to: '/dashboard/absen-santri' },
    'izin-guru': { to: '/dashboard/izin-santri' },
    'kalender-tpq': { to: '/dashboard/kalender' },
    kbm: { to: '/dashboard/kbm' },
    'kps-guru': { to: '/dashboard/kbm' },
    drill: { to: '/dashboard/kbm' },
    'rapor-guru': { to: '/dashboard/rapor' },
    'data-santri-guru': { to: '/dashboard/santri' },
    'nonaktif-santri': { to: '/dashboard/santri' },
    'data-wali': { to: '/dashboard/wali-santri' },
    'wali-guru': { to: '/dashboard/hubungi-wali' },
    'statistik-jilid': { to: '/dashboard' },
    'tautkan-wali': { to: '/dashboard/wali-santri' },
    ttd: { to: '/dashboard/profile' },
    'lpj-guru': { to: '/dashboard/profile' },
  },
  menus: [
    {
      title: 'Mengajar',
      items: [
        { label: 'Absensi Saya', to: '/dashboard/attendance', desc: 'Tandai hadir / izin / sakit Antum. Hadir dibuka saat sesi Antum dimulai.' },
        { label: 'KBM / Mengajar', to: '/dashboard/kbm', desc: 'Kalender KBM; isi KBM: absen santri, tes mengaji / drill, dan jurnal (materi, catatan untuk wali).' },
        { label: 'Absen Santri', to: '/dashboard/absen-santri', desc: 'Absen santri per sesi (PJ Absen), titip santri, dan mode "Tes mengaji" (satu-satu atau drill).' },
        { label: 'Izin Santri', to: '/dashboard/izin-santri', desc: 'Izin/sakit dari wali dan guru. Semua guru bisa mencatatkan santri mana pun, juga sebelum sesi dibuka.' },
        { label: 'Rapor', to: '/dashboard/rapor', desc: 'Isi rapor santri jilid Antum saat periode dibuka admin.' },
        { label: 'Kalender TPQ', to: '/dashboard/kalender', desc: 'Lihat jadwal tahunan & pengampu jilid, usulkan agenda kegiatan ke admin, dan tulis catatan persiapan.' },
      ],
    },
    {
      title: 'Santri & Wali',
      items: [
        { label: 'Data Santri', to: '/dashboard/santri', desc: 'Santri jilid Antum: naik jilid, nonaktifkan, usulan santri baru, ubah nama panggilan.' },
        { label: 'Data Wali Santri', to: '/dashboard/wali-santri', desc: 'Periksa data ananda dari wali, kode tautan, tautkan nomor wali.' },
        { label: 'Hubungi Wali', to: '/dashboard/hubungi-wali', desc: 'Chat / telepon wali santri dari HP Antum.' },
        { label: 'Tabungan', to: '/dashboard/savings', desc: 'Buku tabungan yang Antum kelola.' },
      ],
    },
    {
      title: 'Akses Khusus & Akun',
      items: [
        { label: 'Akses Khusus', desc: 'Muncul bila admin memberi akses tambahan (Monitor KBM, Pendaftaran, Riwayat WA Bot, Kegiatan, Dokumentasi, dll).' },
        { label: 'Profil Saya', to: '/dashboard/profile', desc: 'Data diri, nama sesuai KTP, dan tanda tangan (paraf, rapor, LPJ).' },
        { label: 'Proker 2027', to: '/dashboard/proker-2027', desc: 'Dokumen Program Kerja & Rencana Pengembangan TPQ Amanah 2027 serta ruang masukan.' },
        { label: 'Panduan', to: '/dashboard/panduan', desc: 'Halaman ini.' },
      ],
    },
  ],
  topics: [
    {
      id: 'absensi-guru',
      title: 'Absensi Saya',
      summary: 'Tandai kehadiran Antum setiap hari mengajar.',
      steps: ['Buka Absensi Saya (atau tombol tengah di menu bawah).', 'Tekan Hadir saat sesi Antum sudah dimulai; izin/sakit bisa dikabarkan lebih awal.'],
      tips: ['Absen santri dan tes mengaji hanya bisa diisi guru yang sudah hadir hari itu.'],
    },
    {
      id: 'absen-santri',
      title: 'Absen Santri & PJ Absen',
      summary: 'Satu daftar untuk semua santri sesi itu. Guru pertama yang membuka absen menjadi PJ Absen sesi.',
      steps: [
        'Buka Absen Santri, pilih sesi Sore / Malam.',
        'Tahan tombol emas di bawah layar sekitar 2 detik, sampai lingkaran dan cahayanya penuh. Cap "PJ Absen" menandakan Antum PJ sesi itu (guru berikutnya ikut membantu).',
        'Ketuk Hadir / Izin / Sakit / Alfa di setiap santri. Tersimpan otomatis, lalu statusnya terkunci agar tidak berubah karena tersenggol.',
        'Mau mengganti: tekan "Ubah", lalu pilih status baru ("Kosongkan" untuk menghapus). Menjadikan alfa ditanya dulu. Santri yang telat: tekan "Sudah datang".',
        'Salah ketuk: tekan "Urungkan" di bawah layar. Setelah itu pun bisa: "Kembalikan" di bawah nama santri, atau buka "perubahan di sesi ini" di atas daftar.',
        'Santri jilid lain yang ikut sesi ini: tampilkan jilid lain atau pakai "Titip santri".',
      ],
      tips: ['Langsung mengisi KBM tanpa membuka Absen Santri? Form KBM menanyakan PJ dulu (topik "KBM & jurnal").', 'Bisa diubah sampai 24.00, besok paginya sampai 12.00 dengan konfirmasi.', 'Izin dari wali terkunci; pakai "Ubah status" bila perlu.', 'Sesi belum dibuka tetapi santri izin / sakit? Catat lewat Izin Santri (topik "Mencatat izin / sakit santri").', 'Jari terlepas sebelum penuh tidak menyimpan apa pun; tahan lagi.', 'Antum tercatat izin / sakit? Absen santri hanya bisa dilihat. Ternyata datang: ubah dulu di Absensi Saya.', '"PJ perlu diganti" berarti PJ tercatat tidak hadir: salah satu guru yang hadir menekan "Ambil alih PJ".', 'Koordinator bisa mengingatkan guru lewat WA dari kartu di Beranda.'],
      shots: [
        shot('guru-pj-buka', '① tahan sampai penuh'),
        shot('guru-pj-cap', 'Antum menjadi PJ Absen sesi ini'),
        shot('guru-absen-kunci', '① Ubah untuk mengganti ② Urungkan bila salah'),
        shot('guru-absen-jejak', '① daftar yang berubah ② kembalikan'),
      ],
    },
    IZIN_GURU,
    {
      id: 'kps-guru',
      title: 'Tes mengaji (Kartu Prestasi)',
      summary: 'Pengganti kartu prestasi kertas. Isi yang dites saja, tidak wajib semua santri.',
      flow: [by('Guru', 'Absen santri'), by('Guru', 'Ketuk Lanjut / Ulang (tersimpan)'), by('Guru', '"Isi dari tes" ke jurnal, simpan KBM'), by('Wali', 'Dikabari sekitar 45 menit setelah sesi')],
      steps: [
        'Paling mudah saat mengisi KBM: di Daily Workspace, di bawah tiap santri yang Hadir ada baris "Tes mengaji". Tersimpan saat diketuk, lalu tekan "Isi dari tes" untuk menuliskannya ke jurnal.',
        'KBM yang sudah tersimpan: buka tanggalnya di kalender KBM, tekan "Tes mengaji".',
        'Bisa juga di Absen Santri, mode "Tes mengaji" (untuk guru pengganti atau yang membantu). Yang tampil hanya santri yang sudah ditandai hadir.',
        'Ketuk Lanjut (lanjut halaman berikutnya) atau Ulang (mengulang halaman yang sama). Halaman terisi otomatis dari tes terakhir.',
        'Santri yang belum pernah dites: ketuk "Atur hal." sekali untuk memilih jilid & halamannya.',
        'Ikon pensil: isi nilai (boleh kosong, kriteria A/B/C otomatis), catatan cepat, atau tes Al-Qur\'an / hafalan (surat & ayat).',
        'Ketuk pilihan yang sama lagi untuk membatalkan tes.',
      ],
      tips: ['Satu jilid membaca halaman yang sama? Pakai "Drill bersama" (topik di bawah).', 'Paraf ustadz/ustadzah otomatis atas nama Antum.', 'Lupa saat KBM? Bisa diisi sampai 24.00, atau besok sampai 12.00 dengan memilih tanggal kemarin.', 'Wali dikabari lewat WA sekitar 45 menit setelah sesi; masih bisa dibetulkan sebelum itu.', 'Sinyal putus? Ketukan disimpan dan dikirim ulang otomatis.'],
      shots: [shot('guru-tes-kbm', 'Saat mengisi KBM: ① cara tes ② halaman ③ Lanjut / Ulang'), shot('guru-tes', 'Di Absen Santri: ① Tes mengaji ② Drill per jilid'), shot('guru-tes-sheet', 'Nilai, catatan, dan jenis tes')],
    },
    DRILL,
    {
      id: 'kbm',
      title: 'KBM & jurnal',
      summary: 'Catat KBM Antum: absen santri dan jurnal materi.',
      flow: [by('Guru', 'Pilih sesi dan jilid'), by('Guru', 'Sesi belum punya PJ? Pilih dulu'), by('Guru', 'Absen santri, tes, dan jurnal'), by('Guru', 'Simpan KBM')],
      steps: [
        'Buka KBM / Mengajar, pilih tanggal di kalender lalu isi KBM.',
        'Bila sesi hari ini belum punya PJ Absen, pilih salah satu: tahan tombolnya untuk menjadi PJ semua jilid sesi itu, atau "Hanya isi Jilid …" untuk bertanggung jawab atas jilid Antum saja.',
        'Periksa absen santri. Yang sudah dicatat di Absen Santri terisi sendiri.',
        'Isi materi utama, materi penunjang, dan catatan guru. Materi penunjang dan catatan tampil di portal wali.',
        'Tekan "Simpan KBM".',
      ],
      tips: ['Sudah memilih "Hanya isi Jilid …" lalu berubah pikiran? Tekan "Jadi PJ" di atas daftar santri.', 'Pertanyaan PJ hanya muncul selama sesi hari ini berlangsung. KBM hari lalu atau setelah sesi selesai langsung bisa diisi.', 'Bila PJ sudah ada, namanya tertulis di form; Antum tinggal mengisi jilid Antum.'],
      shots: [shot('guru-kbm-pj', '① tahan menjadi PJ ② hanya isi jilid Antum')],
    },
    {
      id: 'munaqosyah-guru',
      title: 'Munaqosyah (akses khusus)',
      summary: 'Guru yang diberi akses Munaqosyah mengurus seluruh kegiatan munaqosyah dari HP.',
      flow: [by('Guru', 'Peserta & data tes'), by('Guru', 'Nomor peserta'), by('Guru', 'Input nilai setelah tes'), by('Guru', 'Pratinjau, lalu umumkan'), by('Wali', 'Melihat hasil'), by('Guru', 'SK, PDF, naik Marhalah / susulan')],
      steps: [
        'Buka Munaqosyah, tekan "+ Munaqosyah baru", isi biaya dan buku tabungan bila ada, lalu tambah peserta.',
        'Tab Munaqosyah: isi Data tes (tanggal, tempat, penyelenggara, nomor SK).',
        'Saat panitia memberi nomor: tekan "Atur nomor", isi nomor pertama (mis. 290) dan urutannya; nomor berikutnya terisi sendiri. Tekan "Umumkan ke wali" bila sudah waktunya.',
        'Setelah tes: tekan nama santri, lalu isi tiap formulir dengan tombol + / − untuk salah Jali (×3) dan Khofi (×1). Nilai dan Lulus / Belum lulus (Program Inti ≥ 70) terhitung sendiri.',
        'Bila semua nilai lengkap: tekan "Pratinjau tampilan wali" untuk melihat halaman yang nanti dibuka wali, lalu "Jadwalkan pengumuman" (pilih jam tayang; Antum langsung menerima WA pratinjau, wali menunggu jamnya) atau "Umumkan sekarang".',
        'Saat diumumkan, wali tertaut menerima WA berisi hasil dan link rincian nilai. Salin "pesan grup" untuk grup WA wali (hanya menampilkan yang lulus), dan "Salin" per santri untuk wali yang belum tertaut.',
        'Sesudahnya: unggah foto SK, naikkan yang lulus ke Marhalah, dan tanyakan susulan untuk yang belum lulus (topik di bawah).',
      ],
      tips: ['Input nilai terkunci sampai tanggal tes; bila tes sudah lewat tapi tanggal belum diisi, tekan "Tes sudah selesai".', 'Nilai tersimpan otomatis dan belum terlihat wali sampai hasil diumumkan.', 'Formulir tanpa salah: tekan "Tandai sudah dinilai".'],
      shots: [shot('guru-munaq', 'Tahapan munaqosyah di satu halaman'), shot('guru-munaq-nilai', 'Mengisi nilai dengan tombol + / −')],
    },
    SUSULAN,
    {
      id: 'rapor-guru',
      title: 'Mengisi rapor',
      summary: 'Saat admin membuka periode rapor, isi rapor santri jilid Antum dari HP.',
      steps: [
        'Buka Rapor, pilih periode, lalu pilih santri.',
        'Isi nilai A. Inti (wajib) dan B. Penunjang (boleh kosong). Tekan Enter di keyboard untuk pindah ke nilai berikutnya.',
        'Kehadiran terisi otomatis dari Absen Santri; tekan "Ubah" bila perlu.',
        'Pilih sikap & sifat, Naik / Belum naik, lalu tulis catatan untuk wali.',
        'Tekan "Selesai & paraf". Lanjut ke santri berikutnya dengan tombol ›.',
      ],
      tips: ['Semua tersimpan otomatis. Mengubah rapor yang sudah selesai membuatnya draf lagi.', 'Rapor yang diminta revisi admin bertanda merah beserta catatannya.', 'Wali melihat rapor setelah admin menerbitkannya.'],
      shots: [shot('guru-rapor-list', 'Daftar santri dan statusnya'), shot('guru-rapor-isi', 'Mengisi nilai rapor di HP')],
    },
    {
      id: 'data-santri-guru',
      title: 'Data santri, naik jilid, usulan santri baru',
      summary: 'Kelola santri jilid Antum.',
      steps: ['Data Santri: ubah nama panggilan, naikkan jilid santri (bisa dibatalkan 24 jam).', 'Usulkan santri baru; admin yang menyetujui.'],
    },
    NONAKTIF,
    {
      id: 'wali-guru',
      title: 'Menghubungi wali',
      summary: 'Chat atau telepon wali santri dari HP Antum.',
      steps: ['Buka Hubungi Wali, cari santrinya, lalu tekan chat WhatsApp atau telepon.'],
    },
    DATA_WALI,
    STATISTIK,
    TAUTKAN,
    {
      id: 'ttd',
      title: 'Tanda tangan saya',
      summary: 'Gambar sekali di Profil Saya. Dipakai di kartu prestasi, rapor, daftar hadir dan jurnal LPJ, serta hasil cetak.',
      steps: ['Buka Profil Saya, gulir ke "Tanda tangan saya".', 'Coret dengan jari atau mouse, lalu tekan "Simpan tanda tangan".'],
      tips: ['Kepala TPQ yang dipilih admin punya kotak kedua: tanda tangan resmi untuk rapor dan LPJ.'],
      shots: [shot('guru-ttd', 'Tanda tangan di Profil Saya')],
    },
    LPJ_GURU,
    KALENDER_GURU,
    ISIAN_AMAN,
  ],
}

/* ------------------------------------------------------------------ admin */
const ADMIN = {
  intro: 'Cara memakai dashboard admin. Panduan guru dan wali juga bisa dibaca di sini.',
  popular: [
    { topic: 'absen-admin', label: 'Absen & libur sesi', icon: 'calendar' },
    { topic: 'rapor-admin', label: 'Rapor', icon: 'book' },
    { topic: 'wa-admin', label: 'Pusat WhatsApp', icon: 'bolt' },
    { topic: 'lpj-admin', label: 'LPJ Insentif', icon: 'file' },
  ],
  groups: [
    { title: 'Sehari-hari', icon: 'calendar', topics: ['beranda-admin', 'absen-admin', 'izin-guru', 'kalender-tpq'] },
    { title: 'Nilai & rapor', icon: 'book', topics: ['kps-admin', 'drill', 'rapor-admin'] },
    { title: 'Santri & wali', icon: 'users', topics: ['pendaftaran-admin', 'nonaktif-santri', 'data-wali', 'tautkan-wali', 'statistik-jilid'] },
    { title: 'Munaqosyah', icon: 'star', topics: ['munaqosyah-admin', 'susulan'] },
    { title: 'Guru & LPJ', icon: 'file', topics: ['pengajar-admin', 'lpj-admin'] },
    { title: 'WhatsApp & akun', icon: 'bolt', topics: ['wa-admin', 'ttd', 'isian-aman'] },
  ],
  links: {
    'beranda-admin': { to: '/dashboard' },
    'absen-admin': { to: '/dashboard/absen-santri' },
    'izin-guru': { to: '/dashboard/izin-santri' },
    'kalender-tpq': { to: '/dashboard/kalender' },
    'kps-admin': { to: '/dashboard/absen-santri' },
    drill: { to: '/dashboard/absen-santri' },
    'rapor-admin': { to: '/dashboard/rapor' },
    'pendaftaran-admin': { to: '/dashboard/pendaftaran' },
    'nonaktif-santri': { to: '/dashboard/santri' },
    'data-wali': { to: '/dashboard/wali-santri' },
    'tautkan-wali': { to: '/dashboard/wali-santri' },
    'statistik-jilid': { to: '/dashboard' },
    'munaqosyah-admin': { to: '/dashboard/munaqosyah' },
    susulan: { to: '/dashboard/munaqosyah' },
    'pengajar-admin': { to: '/dashboard/teachers' },
    'lpj-admin': { to: '/dashboard/lpj-insentif' },
    'wa-admin': { to: '/dashboard/whatsapp' },
    ttd: { to: '/dashboard/profile' },
  },
  menus: [
    {
      title: 'Santri & Wali',
      items: [
        { label: 'Kelola Santri', to: '/dashboard/santri', desc: 'Tambah, ubah jilid/status, nonaktifkan santri; riwayat naik jilid.' },
        { label: 'Pendaftaran', to: '/dashboard/pendaftaran', desc: 'Pendaftar online, jadwal, terima santri; "Daftarkan langsung" untuk yang datang ke TPQ.' },
        { label: 'Data Wali Santri', to: '/dashboard/wali-santri', desc: 'Verifikasi data ananda, kode tautan, tautkan nomor wali, wali tertaut.' },
        { label: 'Hubungi Wali', to: '/dashboard/hubungi-wali', desc: 'Nomor wali tertaut, chat atau telepon.' },
        { label: 'Saran & Kritik Wali', to: '/dashboard/masukan-wali', desc: 'Masukan dari wali dan tanggapannya.' },
      ],
    },
    {
      title: 'Belajar Mengajar',
      items: [
        { label: 'Absen Santri', to: '/dashboard/absen-santri', desc: 'Absen semua sesi, audit, liburkan sesi, mode Tes mengaji (satu-satu atau drill).' },
        { label: 'Izin Santri', to: '/dashboard/izin-santri', desc: 'Semua izin/sakit santri, dari wali maupun yang dicatat guru.' },
        { label: 'Monitor KBM', to: '/dashboard/kbm-monitor', desc: 'Kelengkapan KBM setiap guru.' },
        { label: 'Rekap Absensi Guru', to: '/dashboard/admin-attendance', desc: 'Absensi guru per bulan, unduh PDF/Excel.' },
        { label: 'Rapor', to: '/dashboard/rapor', desc: 'Periode rapor, Kepala TPQ, terbitkan per jilid, kenaikan jilid.' },
      ],
    },
    {
      title: 'Kegiatan & Ujian',
      items: [
        { label: 'Kalender TPQ', to: '/dashboard/kalender', desc: 'Kalender pendidikan & agenda tahunan TPQ: tetapkan usulan guru, sinkronkan hari libur, catatan persiapan, dan pengingat H-3.' },
        { label: 'Kegiatan', to: '/dashboard/kegiatan', desc: 'Munaqosyah dan kegiatan lain: peserta, biaya, persyaratan, info ke wali.' },
        { label: 'Munaqosyah', to: '/dashboard/munaqosyah', desc: 'Ujian munaqosyah: tahapan, nomor peserta, nilai setelah tes.' },
      ],
    },
    {
      title: 'Yayasan & Proker',
      items: [
        { label: 'Sinergi YPAY', to: '/dashboard/ypay', desc: 'Sinkronisasi anak binaan YPAY (yatim & dhuafa), kelengkapan biodata, daftar belum terhubung, dan rekap SPP kolektif bulanan.' },
        { label: 'Proker 2027', to: '/dashboard/proker-2027', desc: 'Portal Program Kerja TPQ Amanah 2027: progres tindak lanjut pengurus YPAY & ruang tanggapan.' },
      ],
    },
    {
      title: 'Keuangan',
      items: [
        { label: 'Tabungan Santri', to: '/dashboard/admin-savings', desc: 'Buku tabungan dan transaksi.' },
        { label: 'LPJ Insentif Guru', to: '/dashboard/lpj-insentif', desc: 'LPJ insentif: kelengkapan, tanda tangan, dan export PDF.' },
      ],
    },
    {
      title: 'Komunikasi',
      items: [
        { label: 'Pusat WhatsApp', to: '/dashboard/whatsapp', desc: 'Status bot, riwayat & antrean pesan, broadcast, pengingat guru.' },
        { label: 'Pengumuman Wali', to: '/dashboard/pengumuman-wali', desc: 'Pengumuman di portal wali (opsional WA).' },
        { label: 'Pengumuman Guru & Web', to: '/dashboard/announcements', desc: 'Pengumuman untuk guru dan halaman depan website.' },
      ],
    },
    {
      title: 'Pengaturan',
      items: [
        { label: 'Profil TPQ', to: '/dashboard/tpq-profile', desc: 'Data lembaga.' },
        { label: 'Kelola Pengajar', to: '/dashboard/teachers', desc: 'Jilid yang diampu, akses khusus, koordinator.' },
        { label: 'Akun Pengguna', to: '/dashboard/users', desc: 'Akun admin & guru, password.' },
        { label: 'Dokumentasi', to: '/dashboard/dokumentasi', desc: 'Foto/video kegiatan di website, komentar wali.' },
        { label: 'Konten Website', to: '/dashboard/content', desc: 'Isi halaman depan website.' },
        { label: 'Panduan', to: '/dashboard/panduan', desc: 'Halaman ini (panduan admin, guru, dan wali).' },
      ],
    },
  ],
  topics: [
    {
      id: 'beranda-admin',
      title: 'Beranda admin',
      summary: 'Semua yang perlu ditindaklanjuti ada di bagian atas Beranda.',
      steps: ['"Perlu ditindaklanjuti" hanya menampilkan yang ada isinya; ketuk untuk langsung ke halamannya.', 'Hari ini: absen per sesi, guru, KBM, dan WhatsApp.'],
    },
    {
      id: 'munaqosyah-admin',
      title: 'Munaqosyah',
      summary: 'Kegiatan munaqosyah punya tahapan sendiri, dari persiapan sampai pengumuman dan tindak lanjut.',
      flow: [by('Admin', 'Peserta & data tes'), by('Guru', 'Nomor peserta'), by('Guru', 'Input nilai setelah tes'), by('Guru', 'Pratinjau, lalu umumkan'), by('Wali', 'Melihat hasil'), by('Admin', 'SK, PDF, naik Marhalah / susulan')],
      steps: [
        'Menu Munaqosyah: buat munaqosyah, peserta, dan biaya (tersambung ke buku tabungan) seperti kegiatan biasa.',
        'Tab Munaqosyah menampilkan tahapan. Nomor peserta disembunyikan dari wali sampai ditekan "Umumkan ke wali".',
        'Nilai baru bisa diisi setelah tes; hasilnya belum terlihat wali.',
        'Umumkan sekarang atau jadwalkan. Status Lulus / Belum lulus tampil di portal, wali tertaut menerima WA, grup mendapat link berisi yang lulus saja. Pengumuman bisa ditarik kembali.',
        'Dokumen & tindak lanjut: unggah foto SK per santri (terlampir di PDF), naikkan yang lulus ke Marhalah, dan tanyakan susulan (topik di bawah).',
        'Beri guru akses khusus "Munaqosyah" di Akun Pengguna agar bisa mengurus semua munaqosyah.',
      ],
      tips: ['Lulus bila Program Inti ≥ 70.', 'Jadwal pengumuman: yang menjadwalkan dan pembuat kegiatan menerima WA pratinjau; wali melihat hasil tepat pada jamnya.', 'Halaman hasil bisa disukai dan dikomentari wali. Balas atau hapus di bagian Komentar & suka; "Yang menyukai" hanya untuk pengurus.', 'PDF Laporan Hasil Munaqosyah ditandatangani Kepala TPQ seperti rapor.'],
      shots: [shot('guru-munaq', 'Tahapan munaqosyah di satu halaman'), shot('guru-munaq-nilai', 'Mengisi nilai dengan tombol + / −')],
    },
    SUSULAN,
    {
      id: 'rapor-admin',
      title: 'Rapor: dari membuka periode sampai kenaikan jilid',
      summary: 'Satu periode untuk semua jilid, diterbitkan per jilid.',
      steps: [
        'Buka Rapor, pilih Kepala TPQ (guru yang tanda tangannya tercetak di rapor). Minta beliau menyimpan tanda tangan di Profil Saya.',
        'Tekan "+ Buka periode": nama, tahun ajaran, rentang kehadiran, batas pengisian, tanggal rapor, dan nama Penunjang no. 6–7 bila ada.',
        'Pantau papan per jilid: belum diisi, draf, perlu revisi, selesai, terbit.',
        'Tekan "Terbitkan Jilid X" bila rapor sudah selesai. Ranking dihitung, wali dikabari lewat WA.',
        'Menu ⋯ di setiap santri: lihat/cetak, minta revisi (guru dikabari), tarik kembali, buka susulan, terbitkan satu saja.',
        'Setelah terbit, tekan "Terapkan kenaikan" untuk memindahkan santri yang dinyatakan naik.',
      ],
      tips: ['Setelah "Tutup pengisian", hanya santri yang dibuka susulan yang masih bisa diisi guru.', 'Rapor yang belum terbit tercetak dengan tanda DRAF.'],
      shots: [shot('admin-rapor-home', 'Kepala TPQ dan periode rapor'), shot('admin-rapor-board', 'Papan rapor per jilid')],
    },
    {
      id: 'kps-admin',
      title: 'Kartu Prestasi (tes mengaji harian)',
      summary: 'Diisi guru saat KBM atau di Absen Santri > Tes mengaji; wali melihat dan memaraf di portal.',
      flow: [by('Guru', 'Mengetes saat KBM'), by('Wali', 'Dikabari WA sekitar 45 menit setelah sesi'), by('Wali', 'Melihat dan memaraf di portal')],
      steps: ['Admin bisa mengisi atau membetulkan tes kapan saja dari Absen Santri (pilih tanggal & sesi, mode Tes mengaji).', 'Pesan WA ke wali tampil di Pusat WhatsApp > Riwayat & Antrean (kategori Info wali).'],
      tips: ['Wali memilih sendiri kabar harian / mingguan / tidak usah di portal.', 'Cetak Kartu Prestasi memuat tanda tangan guru (tanpa nama) dan Mengetahui Kepala TPQ.'],
      shots: [shot('guru-tes', '① mode Tes mengaji ② Drill per jilid')],
    },
    DRILL,
    {
      id: 'pendaftaran-admin',
      title: 'Pendaftaran santri baru',
      summary: 'Dari pendaftar online sampai menjadi santri dengan nomor induk.',
      steps: ['Pendaftaran: hubungi, beri jadwal, lalu "Terima" (nomor induk, wali tertaut otomatis).', '"Daftarkan langsung" untuk pendaftar yang datang ke TPQ.'],
    },
    NONAKTIF,
    DATA_WALI,
    STATISTIK,
    TAUTKAN,
    {
      id: 'absen-admin',
      title: 'Absen Santri, izin, dan libur sesi',
      summary: 'Admin melihat semua sesi dan bisa mengubah hari-hari lalu.',
      steps: ['Absen Santri: pilih tanggal & sesi; "Liburkan sesi" untuk hujan/kegiatan.', 'Sesi yang belum punya PJ Absen 15 menit setelah mulai tampil di "Perlu ditindaklanjuti" (juga di Beranda guru koordinator): tekan "Ingatkan guru lewat WA" (nama penerima diperlihatkan dulu, bisa diulang setelah 10 menit). Pengingat otomatis dikirim satu kali.', 'PJ yang kemudian tercatat izin / sakit bertanda "PJ perlu diganti"; guru yang hadir mengambil alih.', 'Guru yang langsung mengisi KBM memilih: menjadi PJ sesi, atau hanya isi jilidnya. KBM tetap tersimpan walau sesi belum punya PJ.', 'Status yang sudah tercatat diganti lewat "Ubah". "Perubahan di sesi ini" menunjukkan siapa mengubah apa, dengan tombol "Kembalikan".', 'Izin Santri: semua izin dari wali dan guru. Semua guru bisa mencatatkan (topik "Mencatat izin / sakit santri").', 'Kabar alfa ke wali otomatis setelah sesi, bisa dinyalakan/dimatikan.'],
    },
    IZIN_GURU,
    LPJ_ADMIN,
    {
      id: 'wa-admin',
      title: 'Pusat WhatsApp',
      summary: 'Pantau bot dan semua pesan otomatis.',
      steps: ['Ringkasan: status bot dan pesan hari ini.', 'Riwayat & Antrean: pesan terkirim, gagal, yang menunggu (pendaftaran, wali, pengingat guru, broadcast), dan yang ditahan sampai 06.30.', 'Broadcast dan Pengingat Guru.'],
    },
    {
      id: 'pengajar-admin',
      title: 'Kelola pengajar & akses khusus',
      summary: 'Atur jilid yang diampu guru dan akses tambahan.',
      steps: ['Kelola Pengajar: jilid tiap guru, "Jadikan koordinator", akses khusus.', 'Akun Pengguna: buat akun guru/admin dan atur password.'],
    },
    {
      id: 'ttd',
      title: 'Tanda tangan',
      summary: 'Admin juga bisa menyimpan tanda tangan di Profil (ketuk foto di pojok kanan atas). Tanda tangan Kepala TPQ dipakai di rapor dan LPJ.',
      steps: ['Buka Profil, gulir ke "Tanda tangan saya", coret lalu simpan.'],
    },
    ISIAN_AMAN,
    KALENDER_ADMIN,
  ],
}

const OPERATOR_YPAY = {
  intro: 'Panduan lengkap Operator YPAY Amanah Sejahtera: sinkronisasi anak binaan (Yatim & Dhuafa\'), aturan nomor WA wali & kakak-beradik, alur pengajuan santri baru ke Admin TPQ, aturan hapus/relasi data & status berhenti, rekap SPP kolektif Excel/A4, hingga Proker 2027.',
  popular: [
    { label: 'Lengkapi biodata & WA', icon: 'pencil', topic: 'ypay-lengkapi-data' },
    { label: 'Ajukan / hubungkan anak', icon: 'plus', topic: 'ypay-daftar-baru' },
    { label: 'Hapus, keluar & relasi data', icon: 'info', topic: 'ypay-hapus-relasi' },
    { label: 'Rekap & Excel SPP', icon: 'coin', topic: 'ypay-rekap-spp' },
  ],
  groups: [
    { title: 'Memulai & Ringkasan', icon: 'users', topics: ['ypay-ringkasan', 'ypay-profil-wa'] },
    { title: 'Sinkronisasi, Biodata & WA Wali', icon: 'link', topics: ['ypay-lengkapi-data', 'ypay-wa-saudara', 'ypay-daftar-baru'] },
    { title: 'Aturan Hapus, Relasi & Status Berhenti', icon: 'info', topics: ['ypay-hapus-relasi'] },
    { title: 'Rekap SPP & Proker 2027', icon: 'file', topics: ['ypay-rekap-spp', 'ypay-proker-2027'] },
  ],
  links: {
    'ypay-ringkasan': { to: '/dashboard/ypay' },
    'ypay-profil-wa': { to: '/dashboard/ypay' },
    'ypay-lengkapi-data': { to: '/dashboard/ypay' },
    'ypay-wa-saudara': { to: '/dashboard/ypay' },
    'ypay-daftar-baru': { to: '/dashboard/ypay' },
    'ypay-hapus-relasi': { to: '/dashboard/ypay' },
    'ypay-rekap-spp': { to: '/dashboard/ypay' },
    'ypay-proker-2027': { to: '/dashboard/proker-2027' },
  },
  menus: [
    {
      title: 'Sinergi YPAY',
      items: [
        { label: 'Sinergi YPAY', to: '/dashboard/ypay', desc: 'Dashboard utama: kelola status binaan santri TPQ, lengkapi biodata & WA wali, kelola daftar anak belum terhubung, ajukan masuk TPQ, dan unduh Rekap SPP Excel (.xlsx).' },
        { label: 'Proker 2027', to: '/dashboard/proker-2027', desc: 'Program Kerja TPQ Amanah 2027, jadwal KBM (termasuk Kamis Malam Yasin & Tahlil), progres 8 poin tindak lanjut, unduh PDF resmi, dan ruang kirim masukan.' },
        { label: 'Panduan', to: '/dashboard/panduan', desc: 'Halaman panduan ini — berisi langkah visual, alur koordinasi, dan aturan relasi data yang selalu bisa dibuka kapan saja.' },
      ],
    },
  ],
  topics: [
    {
      id: 'ypay-ringkasan',
      title: 'Mengenal Dashboard Sinergi YPAY',
      summary: 'Semua pekerjaan harian Operator YPAY diringkas dalam 4 kartu angka real-time dan 3 tab utama yang ringan dibuka di HP maupun laptop.',
      steps: [
        'Buka menu Sinergi YPAY. Di kanan atas terdapat tombol "Profil & WA" (untuk mengatur nomor WA penerima notifikasi real-time) dan tombol "Muat Ulang" untuk menyegarkan data kapan saja.',
        'Perhatikan 4 kartu angka real-time: (1) Binaan YPAY Aktif di TPQ (pecahan Yatim & Dhuafa\' dari total santri aktif), (2) Biodata Belum Lengkap (ketuk langsung untuk menyaring santri yang datanya masih kurang), (3) Anak YPAY Belum Terhubung (hanya menghitung yang aktif menunggu/belum mengaji — Alumni & Keluar YPAY otomatis tidak ikut terhitung), dan (4) Estimasi SPP Kolektif bulan berjalan.',
        'Gunakan 3 tab ikon di bawah kartu: "Santri" (seluruh santri TPQ untuk menandai binaan & melengkapi biodata), "Rekap SPP" (absensi bulanan, Excel & Cetak A4), dan "Daftar" (daftar anak YPAY yang belum terhubung ke data santri TPQ).',
        'Gunakan kotak pencarian dan dropdown filter di setiap tab agar layar HP tetap lapang dan mudah dicari.',
      ],
      tips: [
        'Pindah antar menu Sinergi YPAY, Proker 2027, dan Panduan langsung tampil instan tanpa loading ulang — data tetap diperbarui secara senyap di latar belakang (ditandai badge kecil "Memperbarui…" bila koneksi sedang lambat).',
        'Akun Operator YPAY difokuskan khusus pada Sinergi YPAY, Proker 2027, dan Panduan, sehingga aman tidak sengaja mengubah absensi harian, rapor akademik, atau tabungan santri TPQ.',
      ],
      shots: [
        svgShot('ypay-beranda', '① Tombol Profil & WA ② 4 Kartu ringkasan real-time ③ 3 Tab kerja utama ④ Pencarian & dropdown filter'),
      ],
    },
    {
      id: 'ypay-profil-wa',
      title: 'Mengatur Profil & Nomor WA Notifikasi',
      summary: 'Simpan nomor WhatsApp Anda sekali saja agar otomatis menerima kabar real-time setiap kali Admin TPQ menyetujui atau mengembalikan pengajuan santri baru.',
      steps: [
        'Ketuk tombol "Profil & WA" (atau "Atur No. WA" bila muncul titik merah pengingat) di bagian kanan atas halaman Sinergi YPAY.',
        'Periksa Nama Tampilan lalu masukkan Nomor WhatsApp aktif Anda (boleh diawali 08 atau 628 — sistem merapikannya otomatis).',
        'Ketuk "Simpan Profil & WA".',
      ],
      tips: [
        'Nomor WA ini hanya dipakai untuk notifikasi koordinasi resmi TPQ Amanah ↔ Operator YPAY (misalnya kabar ACC jilid & No. Induk santri baru).',
        'Anda dapat mengganti nomor WA kapan saja dari tombol yang sama, atau meminta Admin TPQ mengisikannya melalui menu Akun Pengguna.',
      ],
      shots: [
        svgShot('ypay-profil-wa', '① Tombol Atur No. WA di kanan atas ② Isi nomor WA aktif ③ Simpan untuk mengaktifkan notifikasi real-time'),
      ],
    },
    {
      id: 'ypay-lengkapi-data',
      title: 'Melengkapi Biodata & Menandai Binaan YPAY',
      summary: 'Cara menandai santri aktif TPQ sebagai Yatim/Dhuafa\' YPAY dan melengkapi biodata yang masih kosong secara non-destruktif (aman, tidak menimpa data resmi TPQ).',
      steps: [
        'Buka tab "Santri", lalu ketuk kartu "Biodata Belum Lengkap" (atau centang filter "Belum Lengkap") untuk melihat prioritas santri binaan yang datanya belum lengkap.',
        'Ketuk tombol "Lengkapi" atau "Edit" pada baris/kartu santri.',
        'Pilih Status Binaan: "Yatim YPAY", "Dhuafa\' YPAY", atau "Reguler". Pembayar SPP akan otomatis mengikuti menjadi "Yayasan (YPAY)" atau "Mandiri" (tetap bisa diubah manual bila ada kebijakan khusus).',
        'Periksa label status di samping tiap kolom: kolom berlabel hijau "✓ Terisi" menandakan data sudah ada di TPQ, sedangkan label kuning "Belum diisi" menandakan data masih kosong dan perlu dilengkapi (Tempat Lahir, Tanggal Lahir, atau Nama Orang Tua).',
        'Ketuk "Simpan Perubahan". Begitu No. WA Wali, TTL, dan Nama Orang Tua ketiganya terisi, status kelengkapan otomatis berubah menjadi "Lengkap".',
      ],
      tips: [
        'Pengisian bersifat non-destruktif: biodata yang sudah terisi lengkap di TPQ tidak akan terhapus atau tertimpa.',
        'Jika ada santri Reguler yang ternyata sudah masuk tanggungan binaan YPAY, cukup cari namanya di tab "Santri" → klik "Edit" → ubah Status Binaan ke Yatim/Dhuafa\' YPAY (tidak perlu membuat data baru di tab Daftar).',
        'Operator YPAY hanya mengubah status binaan, pembayar SPP, catatan YPAY, dan biodata dasar — jilid, absensi, dan rapor akademik tetap dikelola penuh oleh guru & Admin TPQ.',
      ],
      shots: [
        svgShot('ypay-lengkapi-data', '① Status Binaan & SPP otomatis ② Kolom bertanda Belum diisi ③ WA wali TPQ otomatis dipakai ④ Simpan'),
      ],
    },
    {
      id: 'ypay-wa-saudara',
      title: 'Aturan Nomor WA Wali & Relasi Kakak-Beradik',
      summary: 'Sistem Sinergi YPAY otomatis memanfaatkan nomor WA wali yang sudah tercatat di Portal Wali TPQ, mendukung hingga 2 nomor wali per santri, dan menautkan kakak-beradik secara otomatis.',
      steps: [
        'Saat membuka modal "Edit / Lengkapi Data" pada santri di tab "Santri", lihat bagian "No. WA Wali".',
        'Jika santri sudah punya nomor WA di TPQ, nomor tersebut langsung tampil dengan lencana centang hijau (✓ 08xx-****-xxxx) dan OTOMATIS dihitung sebagai nomor WA lengkap — Anda tidak perlu mengetik ulang nomor yang sama.',
        'Jika baru ada 1 nomor WA di TPQ dan Anda ingin menambahkan nomor wali ke-2 (misalnya nomor Ibu + nomor Ayah/Nenek), cukup ketik nomor tambahan pada kolom "Tambah No. WA Wali Tambahan (Opsional)" lalu simpan. Nomor lama dari TPQ tetap aman dan tidak terhapus.',
        'Jika santri sudah memiliki 2 nomor WA tertaut (batas maksimal Portal Wali TPQ), kolom tambah WA otomatis terkunci agar tidak terjadi bentrok akun wali.',
        'Untuk anak binaan kakak-beradik: cukup gunakan nomor WA orang tua/wali yang sama persis. Sistem otomatis mengenali relasi keluarga mereka dan menampilkan lencana seperti "2 bersaudara" atau "3 bersaudara".',
      ],
      tips: [
        'Untuk anak di tab "Daftar" yang sudah terhubung ke TPQ, nomor WA terbaru dari TPQ juga ikut ditampilkan otomatis.',
        'Nomor HP di tabel selalu disamarkan sebagian (mis. 0812-****-3456) demi menjaga privasi wali santri saat layar dibuka di tempat umum.',
      ],
      shots: [
        svgShot('ypay-lengkapi-data', 'Lihat area ③: nomor WA yang sudah ada di TPQ otomatis dipakai; kolom tambah WA opsional mendukung hingga maksimal 2 nomor wali'),
      ],
    },
    {
      id: 'ypay-daftar-baru',
      title: 'Menambah Anak Binaan, Hubungkan vs Ajukan Masuk TPQ',
      summary: 'Pahami 3 jalur penanganan anak binaan di tab "Daftar" agar tidak pernah terjadi input ganda antara Operator YPAY dan Admin TPQ.',
      flow: [
        by('Operator', 'Tambah anak di tab Daftar (atau pilih data yang sudah ada), lalu ketuk "Ajukan ke TPQ" beserta catatan singkat (misal rencana mulai mengaji).'),
        by('Admin', 'Menerima notifikasi WhatsApp real-time, mengecek kesiapan santri, lalu menekan "ACC & Pilih Jilid".'),
        by('Sistem', 'Otomatis menerbitkan No. Induk santri, menandai Yatim/Dhuafa\' YPAY (SPP Yayasan), menyalin biodata yang tersedia, dan memindahkan anak ke daftar santri aktif TPQ.'),
        by('Operator', 'Langsung menerima kabar WhatsApp real-time bahwa anak sudah resmi aktif beserta No. Induk dan penempatan jilidnya.'),
      ],
      steps: [
        'Buka tab "Daftar" (Anak YPAY Belum Terhubung). Kenali dulu kondisinya sebelum memilih tombol:',
        'JALUR 1 — Anak binaan BARU yang akan mulai mengaji di TPQ (belum pernah tercatat di TPQ): ketuk "+ Tambah", isi nama & biodata, lalu centang "Langsung ajukan masuk mengaji ke Admin TPQ" (atau ketuk tombol "Ajukan ke TPQ" pada kartu anak yang sudah ada). Status berubah menjadi "Menunggu ACC Admin" dan Admin langsung dikabari lewat WhatsApp.',
        'JALUR 2 — Anak SUDAH mengaji di TPQ (namanya sudah ada di tab Santri TPQ, tapi masih tertulis di tab Daftar): JANGAN ajukan baru! Cukup ketuk tombol "Hubungkan", cari dan pilih nama santri TPQ yang cocok, lalu simpan. Status otomatis berubah menjadi "Sudah Terhubung", biodata kosong di TPQ dilengkapi otomatis, dan tidak terjadi data ganda.',
        'JALUR 3 — Anak binaan YPAY yang BELUM mengaji di TPQ (sekadar arsip data yayasan): simpan dengan status "Belum Mengaji". Data ini aman tersimpan di tab Daftar tanpa mengotori jumlah santri aktif TPQ maupun tagihan SPP.',
        'Jika Admin mengembalikan pengajuan (misalnya anak belum jadi mulai mengaji), status akan kembali ke "Belum Mengaji" disertai alasan Admin dan notifikasi WA ke Anda, sehingga bisa diajukan ulang kapan saja saat sudah siap.',
      ],
      tips: [
        'Penempatan Jilid dan penerbitan Nomor Induk resmi TPQ selalu dilakukan oleh Admin TPQ saat ACC agar penomoran dan kelas tetap rapi.',
        'Sebelum menekan "Ajukan ke TPQ", biasakan cek sebentar di tab "Santri" memakai kotak pencarian untuk memastikan anak tersebut belum pernah terdaftar di TPQ dengan nama panggilan berbeda.',
      ],
      shots: [
        svgShot('ypay-pengajuan', '① Tambah anak baru ② Status Menunggu ACC Admin + notif WA ③ Pilih Ajukan ke TPQ (anak baru) atau Hubungkan (sudah ada di TPQ) ④ Hapus aman'),
      ],
    },
    {
      id: 'ypay-hapus-relasi',
      title: 'Aturan Hapus Data, Putus Tautan & Anak Berhenti / Keluar YPAY',
      summary: 'Panduan penting menjaga keutuhan relasi data: kapan tombol Hapus boleh dipakai, kenapa data terhubung dikunci, dan langkah tepat saat anak lulus, berhenti mengaji, atau keluar dari binaan YPAY.',
      flow: [
        by('Operator', 'Cek dulu posisi data: apakah masih di tab Daftar (belum terhubung) atau sudah aktif terhubung ke santri TPQ?'),
        by('Sistem', 'Data belum terhubung boleh dihapus langsung oleh Operator; data yang sudah terhubung otomatis dikunci agar riwayat absen, rapor & SPP TPQ tidak rusak.'),
        by('Admin', 'Jika salah menautkan anak atau santri berhenti mengaji di TPQ, Admin menindaklanjuti lewat "Putus Tautan" atau menonaktifkan status santri di TPQ.'),
      ],
      steps: [
        'KASUS 1 — Salah input nama atau data dobel di tab "Daftar" (BELUM terhubung ke TPQ): ketuk ikon tempat sampah (Hapus) di kartu anak → muncul kotak konfirmasi bergaya web → pilih "Ya, Hapus". Tindakan ini aman dan sama sekali tidak menyentuh data santri aktif TPQ.',
        'KASUS 2 — Data sudah berstatus "Sudah Terhubung" (salah menghubungkan ke santri TPQ lain): tombol Hapus sengaja dikunci (sistem menolak penghapusan langsung) agar riwayat absensi, rapor, dan tabungan santri TPQ tetap utuh. Hubungi Admin TPQ untuk menekan tombol "Putus Tautan" — data di tab Daftar akan kembali ke "Belum Terhubung" dan santri TPQ kembali menjadi Reguler (SPP Mandiri) tanpa kehilangan riwayat belajarnya.',
        'KASUS 3 — Anak masih mengaji di TPQ, tetapi SUDAH KELUAR / tidak lagi ditanggung YPAY: JANGAN dihapus! Buka tab "Santri" → ketuk "Edit" pada nama anak → ubah Status Binaan menjadi "Reguler" (Pembayar SPP otomatis menjadi "Mandiri") → Simpan. Mulai bulan berjalan, anak otomatis tidak lagi masuk tagihan kolektif Rp20.000 YPAY, sementara ia tetap aktif mengaji di TPQ.',
        'KASUS 4 — Anak di tab "Daftar" (belum mengaji di TPQ) sudah LULUS atau KELUAR dari YPAY: JANGAN dihapus jika masih ingin menyimpan arsip! Ketuk "Edit" → ubah status menjadi "Alumni" atau "Keluar YPAY" → Simpan. Status tersebut otomatis dikeluarkan dari hitungan kartu "Belum Terhubung" maupun tagihan SPP.',
        'KASUS 5 — Anak binaan yang aktif di TPQ BERHENTI MENGAJI atau LULUS dari TPQ: infokan ke Admin TPQ / Guru jilid untuk menonaktifkan status santri di TPQ. Begitu status santri dinonaktifkan di TPQ, sistem otomatis menghentikan perhitungannya dari kartu "Binaan YPAY Aktif" dan dari tagihan SPP kolektif bulan berikutnya, sedangkan arsip laporan bulan-bulan sebelumnya tetap tersimpan rapi.',
      ],
      tips: [
        'Prinsip utama relasi data: "Hapus" hanya untuk kesalahan input yang belum terhubung; untuk perubahan kondisi anak (keluar YPAY, lulus, berhenti mengaji), selalu gunakan "Ubah Status" agar jejak administrasi & keuangan yayasan tetap bisa diaudit kapan saja.',
        'Jika suatu saat anak yang pernah berstatus Alumni / Keluar YPAY kembali aktif, datanya tinggal diedit statusnya tanpa perlu mengetik biodata dari awal.',
      ],
      shots: [
        svgShot('ypay-hapus-status', '① Boleh Hapus jika belum terhubung ② Terkunci jika sudah terhubung (Putus Tautan oleh Admin) ③ Keluar YPAY tapi masih mengaji → ubah ke Reguler ④ Lulus / berhenti → Alumni, Keluar YPAY, atau Nonaktif TPQ'),
      ],
    },
    {
      id: 'ypay-rekap-spp',
      title: 'Rekap Kehadiran, Unduh Excel (.xlsx) & Cetak SPP',
      summary: 'Cara membaca aturan perhitungan tagihan SPP kolektif YPAY (Rp20.000/santri aktif), mengunduh file Excel siap serah terima ke Bendahara Yayasan, dan mencetak versi A4 resmi.',
      steps: [
        'Buka tab "Rekap SPP" lalu pilih bulan laporan pada pemilih bulan.',
        'Pahami syarat anak masuk hitungan tagihan Rp20.000: santri wajib berstatus AKTIF di TPQ dan memiliki Pembayar SPP = "Yayasan (YPAY)". Santri nonaktif, santri Reguler (SPP Mandiri), serta anak di tab Daftar (Belum Mengaji / Menunggu ACC / Alumni / Keluar YPAY) otomatis TIDAK ikut ditagihkan.',
        'Periksa ringkasan kehadiran tiap anak (Hadir, Izin, Sakit, Alfa) yang ditarik real-time dari absensi guru TPQ pada bulan tersebut, beserta kartu Grand Total Tagihan Kolektif.',
        'Ketuk "Excel (.xlsx)" untuk mengunduh file spreadsheet berformat rapi (termasuk format Rupiah, baris Grand Total, dan blok tanda tangan Bendahara YPAY & Kepala TPQ) — siap langsung dibuka di Microsoft Excel atau Google Sheets.',
        'Ketuk "Cetak" untuk mencetak dokumen A4 Portrait berkop surat resmi TPQ Amanah & YPAY Amanah Sejahtera yang sudah dilengkapi tanda tangan digital Kepala TPQ langsung dari sistem (di dialog cetak juga bisa pilih "Simpan sebagai PDF").',
      ],
      tips: [
        'Pastikan status binaan dan biodata sudah diperbarui sebelum mengunduh rekap akhir bulan agar jumlah santri aktif dan Grand Total tagihan 100% cocok.',
        'Anda juga bisa membuka bulan-bulan sebelumnya melalui pemilih bulan untuk keperluan arsip atau audit Bendahara Yayasan.',
      ],
      shots: [
        svgShot('ypay-rekap-spp', '① Pilih bulan laporan ② Unduh Excel (.xlsx) atau Cetak A4 ③ Grand Total tagihan kolektif otomatis'),
      ],
    },
    {
      id: 'ypay-proker-2027',
      title: 'Membaca Proker 2027 & Mengirim Masukan',
      summary: 'Akses langsung dokumen Program Kerja TPQ Amanah 2027 dari dalam dashboard, unduh PDF resmi (Hal. 1–5), pantau progres 8 poin tindak lanjut, dan kirim masukan real-time.',
      steps: [
        'Pilih menu "Proker 2027" di sidebar (laptop) atau menu bawah (HP). Karena Anda sudah login sebagai Operator YPAY, dokumen langsung terbuka di dalam dashboard tanpa perlu memasukkan PIN.',
        'Jelajahi 4 tab navigasi: "Pilar & KBM" (jadwal Senin–Jumat termasuk Kamis Malam: Yasin & Tahlil 18:00–19:30 WIB), "Kalender" (agenda 2027 & estimasi indikatif PHBI), "Tindak Lanjut" (progres live 8 poin kesepakatan TPQ–YPAY), dan "Masukan".',
        'Ketuk "Unduh Dokumen PDF Resmi" untuk menyimpan ringkasan Proker (Hal. 1–5) atau ketuk ikon "Cetak" untuk mencetak versi A4 Portrait live lengkap dengan kop surat dan progres terbaru.',
        'Di tab "Masukan", tuliskan saran, catatan, atau arahan pengurus lalu kirim — Admin TPQ langsung menerima notifikasi real-time dan dapat menuliskan balasan resmi di bawah masukan tersebut.',
      ],
      tips: [
        'Pengurus YPAY yang belum memiliki akun dashboard tetap bisa membuka /proker-2027 dari halaman Beranda website dengan memasukkan PIN Akses Pengurus.',
        'Daftar rinci nama & kontak anak binaan tidak ditaruh di PDF publik — seluruh data biodata binaan tetap terlindungi di dalam menu Sinergi YPAY yang wajib login.',
      ],
      shots: [
        svgShot('ypay-proker', '① Unduh PDF resmi & tombol Cetak A4 ② 4 Tab navigasi rapi ③ Form kirim masukan langsung ke Admin TPQ'),
      ],
    },
  ],
}

export const GUIDES = { admin: ADMIN, guru: GURU, operator_ypay: OPERATOR_YPAY, wali: WALI }

// the roles a person may read: admin all, guru guru + wali, operator_ypay only operator_ypay, wali / guest only wali
export const rolesFor = (role) =>
  role === 'admin'
    ? ['admin', 'guru', 'operator_ypay', 'wali']
    : role === 'guru'
      ? ['guru', 'wali']
      : role === 'operator_ypay'
        ? ['operator_ypay']
        : ['wali']

/* ------------------------------------------------------------------ what a person sees */
export const NEWS_DAYS = 14
const wibToday = () => new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10)
const addDays = (iso, n) => new Date(new Date(`${iso}T12:00:00Z`).getTime() + n * 86400000).toISOString().slice(0, 10)

export const releaseTitle = (release, role) => release.titles?.[role] || release.title
export const isQuiet = (release, role) => !!release.quiet?.includes(role)
// tags: what concerns this parent's children; null = everything (staff reading the guide of the wali)
const concerns = (tag, tags) => !tag || !Array.isArray(tags) || tags.includes(tag)

// "Yang baru" of a role, newest first
export const releasesFor = (role, { tags = null } = {}) => RELEASES.filter((r) => r.roles.includes(role) && concerns(r.when?.[role], tags))
// the ones worth telling: recent, not a small change, not seen yet
export function newsFor(role, { tags = null, seen = [], today = wibToday() } = {}) {
  const since = addDays(today, -NEWS_DAYS)
  const known = new Set(seen)
  return releasesFor(role, { tags }).filter((r) => r.date >= since && r.date <= today && !isQuiet(r, role) && !known.has(r.id))
}
// the groups of a role's guide with their topics (a topic that does not concern this parent is left out)
export function groupsFor(role, { tags = null } = {}) {
  const byId = new Map(GUIDES[role].topics.map((t) => [t.id, t]))
  return GUIDES[role].groups
    .map((g) => ({ ...g, topics: g.topics.map((id) => byId.get(id)).filter((t) => t && concerns(t.when, tags)) }))
    .filter((g) => g.topics.length)
}
// where "Buka fitur ini" goes; children: the parent's santriIds
export function topicLink(role, topicId, children = []) {
  const link = GUIDES[role].links?.[topicId]
  if (!link) return ''
  if (link.child && children.length === 1) return `/wali/santri/${children[0]}/${link.child}`
  return link.to || (link.child ? '/wali' : '')
}

// Seen: by id (two releases of one day both count), on this device; a parent's also on their account (useWaliPanduan)
const SEEN_KEY = (role) => `tpq.panduan.seen.${role}`
const localStore = () => {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null
  } catch {
    return null
  }
}
export function readSeen(role, storage = localStore()) {
  try {
    const v = JSON.parse(storage?.getItem(SEEN_KEY(role)) || '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}
export const unseenReleases = (role, storage = localStore(), options = {}) => newsFor(role, { ...options, seen: readSeen(role, storage) })
// ids: what was shown to this person (a release that did not concern them yet stays new)
export function markReleasesSeen(role, ids, storage = localStore()) {
  try {
    const seen = new Set([...readSeen(role, storage), ...ids])
    storage?.setItem(SEEN_KEY(role), JSON.stringify(RELEASES.filter((r) => seen.has(r.id)).map((r) => r.id)))
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('panduan-seen'))
  } catch {
    /* private mode */
  }
}
