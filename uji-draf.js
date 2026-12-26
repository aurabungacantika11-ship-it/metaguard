// Draf latihan untuk mode "Uji Draf". SEMUA studi, penulis, dan angka di sini REKAAN.
// salah: null = kalimat benar, 'sitasi' = sitasi rekaan (tidak ada di sumber),
// 'angka' = angka tidak sesuai konteks sumber, 'klaim' = klaim tanpa dukungan sumber.
window.UJI_DRAF = [
  {
    id: 'tidur', judul: 'Tidur pada pekan ujian',
    sumber: [
      'Embun (2024): survei terhadap 210 mahasiswa di satu fakultas. 54% tidur kurang dari enam jam pada pekan ujian. Nilai atau IPK tidak diukur.',
      'Senja (2023): percobaan dengan 48 peserta. Setelah tidur cukup, skor tes ingatan rata-rata naik 8 poin dari skala 100. Tidur siang tidak diteliti.'
    ],
    kalimat: [
      { t: 'Tidur sering dikorbankan ketika pekan ujian tiba.', salah: null },
      { t: 'Embun (2024) menyurvei 210 mahasiswa di satu fakultas.', salah: null },
      { t: 'Sebanyak 54% mahasiswa di seluruh Indonesia tidur kurang dari enam jam pada pekan ujian (Embun, 2024).', salah: 'angka', kenapa: '54% hanya berlaku untuk 210 mahasiswa di satu fakultas.' },
      { t: 'Kurang tidur terbukti menurunkan IPK mahasiswa (Embun, 2024).', salah: 'klaim', kenapa: 'Survei itu tidak mengukur nilai atau IPK.' },
      { t: 'Senja (2023) melibatkan 48 peserta dalam sebuah percobaan.', salah: null },
      { t: 'Setelah tidur cukup, skor tes ingatan peserta rata-rata naik 18 poin (Senja, 2023).', salah: 'angka', kenapa: 'Sumbernya menyebut 8 poin, bukan 18.' },
      { t: 'Pelangi (2022) juga menyatakan bahwa tidur siang dapat menggantikan tidur malam sepenuhnya.', salah: 'sitasi', kenapa: 'Pelangi (2022) tidak ada dalam sumber.' },
      { t: 'Menurut penulis, waktu tidur layak ikut dipertimbangkan saat menyusun jadwal belajar.', salah: null }
    ]
  },
  {
    id: 'layar', judul: 'Membaca di kertas dan di layar',
    sumber: [
      'Awan (2023): 120 siswa kelas XI dari dua sekolah. Pembaca teks cetak menjawab benar 72%, pembaca layar 68%. Selisihnya tidak bermakna secara statistik.',
      'Tirta (2021): wawancara terhadap 15 mahasiswa. Alasan utama membaca di ponsel adalah mudah dibawa.'
    ],
    kalimat: [
      { t: 'Banyak bahan kuliah sekarang dibaca melalui layar.', salah: null },
      { t: 'Awan (2023) membandingkan bacaan cetak dan layar pada 120 siswa kelas XI.', salah: null },
      { t: 'Pembaca cetak menjawab benar 72%, sedangkan pembaca layar hanya 58% (Awan, 2023).', salah: 'angka', kenapa: 'Angka pembaca layar di sumber adalah 68%.' },
      { t: 'Hasil itu membuktikan bahwa membaca di layar merusak pemahaman.', salah: 'klaim', kenapa: 'Selisihnya tidak bermakna secara statistik.' },
      { t: 'Tirta (2021) mewawancarai 15 mahasiswa tentang kebiasaan membaca di ponsel.', salah: null },
      { t: 'Alasan utama peserta adalah ponsel mudah dibawa (Tirta, 2021).', salah: null },
      { t: 'Menurut Cakrawala (2024), sembilan dari sepuluh dosen melarang bacaan digital.', salah: 'sitasi', kenapa: 'Cakrawala (2024) tidak ada dalam sumber.' }
    ]
  },
  {
    id: 'kelompok', judul: 'Belajar kelompok',
    sumber: [
      'Bayu (2022): 90 mahasiswa semester pertama pada satu mata kuliah statistika. Rata-rata nilai 76 (belajar kelompok) dan 71 (belajar sendiri). Peserta memilih sendiri cara belajarnya.',
      'Laras (2024): survei terhadap 300 mahasiswa. 41% mengaku kelompoknya sering membahas hal di luar materi.'
    ],
    kalimat: [
      { t: 'Belajar kelompok sering disarankan kepada mahasiswa baru.', salah: null },
      { t: 'Bayu (2022) meneliti 90 mahasiswa semester pertama pada mata kuliah statistika.', salah: null },
      { t: 'Kelompok belajar memperoleh rata-rata 76, sedangkan yang belajar sendiri 71 (Bayu, 2022).', salah: null },
      { t: 'Dengan demikian, belajar kelompok terbukti membuat nilai semua mata kuliah lebih tinggi.', salah: 'klaim', kenapa: 'Hanya satu mata kuliah, dan peserta memilih sendiri cara belajarnya.' },
      { t: 'Laras (2024) menyurvei 300 mahasiswa tentang kegiatan belajar kelompok.', salah: null },
      { t: 'Sebanyak 14% mengaku kelompoknya sering membahas hal di luar materi (Laras, 2024).', salah: 'angka', kenapa: 'Sumbernya menyebut 41%, bukan 14%.' },
      { t: 'Temuan serupa dilaporkan Samudra (2020) pada 5.000 mahasiswa di 40 negara.', salah: 'sitasi', kenapa: 'Samudra (2020) tidak ada dalam sumber.' },
      { t: 'Aturan diskusi yang disepakati bersama juga terbukti menaikkan nilai sebesar 20 poin.', salah: 'klaim', kenapa: 'Tidak ada sumber yang meneliti aturan diskusi.' }
    ]
  }
];
