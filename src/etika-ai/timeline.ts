export interface SceneDef {
  id: string;
  chapter: string;
  startSec: number;
  endSec: number;
  screenText: string;
}

export interface CaptionCue {
  startSec: number;
  endSec: number;
  text: string;
}

/**
 * Exact 27 storyboard scenes synchronized to millisecond pauses of voiceover.mp3 (338.99s + 2.01s hold = 341.00s)
 */
export const SCENES: SceneDef[] = [
  // INTRO (0:00 - 0:30.25)
  { id: "0.1", chapter: "Intro", startSec: 0.0, endSec: 6.35, screenText: "KALAU BESOK ALGORITMA BISA NGOMONG JUJUR" },
  { id: "0.2", chapter: "Intro", startSec: 6.35, endSec: 15.7, screenText: "5 MENIT -> ALGO" },
  { id: "0.3", chapter: "Intro", startSec: 15.7, endSec: 27.05, screenText: "1 SCROLL · 2 DATA · 3 HOAX · 4 DEEPFAKE" },
  { id: "0.4", chapter: "Intro", startSec: 27.05, endSec: 30.25, screenText: "" },

  // BAB 1: DOOMSCROLLING (0:30.25 - 1:36.50)
  { id: "1.1", chapter: "Bab 1 · Doomscrolling", startSec: 30.25, endSec: 38.65, screenText: "23.00" },
  { id: "1.2", chapter: "Bab 1 · Doomscrolling", startSec: 38.65, endSec: 48.65, screenText: "23.00 -> 01.00" },
  { id: "1.3", chapter: "Bab 1 · Doomscrolling", startSec: 48.65, endSec: 61.65, screenText: "TIDAK ADA HALAMAN TERAKHIR" },
  { id: "1.4", chapter: "Bab 1 · Doomscrolling", startSec: 61.65, endSec: 71.15, screenText: "ANALOGI: MESIN SLOT" },
  { id: "1.5", chapter: "Bab 1 · Doomscrolling", startSec: 71.15, endSec: 81.6, screenText: "TUJUAN ALGO: WAKTU TONTON" },
  { id: "1.6", chapter: "Bab 1 · Doomscrolling", startSec: 81.6, endSec: 96.5, screenText: "BUKAN KAMU YANG LEMAH" },

  // BAB 2: DATA (1:36.50 - 2:50.30)
  { id: "2.1", chapter: "Bab 2 · Data", startSec: 96.5, endSec: 107.85, screenText: "DATA: DICATAT" },
  { id: "2.2", chapter: "Bab 2 · Data", startSec: 107.85, endSec: 118.65, screenText: "LIKE BUKAN SATU-SATUNYA SINYAL" },
  { id: "2.3", chapter: "Bab 2 · Data", startSec: 118.65, endSec: 132.85, screenText: "SEPATU DI MANA-MANA" },
  { id: "2.4", chapter: "Bab 2 · Data", startSec: 132.85, endSec: 147.7, screenText: "DATA BOCOR" },
  { id: "2.5", chapter: "Bab 2 · Data", startSec: 147.7, endSec: 158.55, screenText: "PENIPU TAHU NAMAMU" },
  { id: "2.6", chapter: "Bab 2 · Data", startSec: 158.55, endSec: 170.3, screenText: "KLIK SETUJU TANPA BACA" },

  // BAB 3: HOAX (2:50.30 - 3:57.85)
  { id: "3.1", chapter: "Bab 3 · Hoax", startSec: 170.3, endSec: 181.2, screenText: "MINYAK GORENG LANGKA BESOK!!!" },
  { id: "3.2", chapter: "Bab 3 · Hoax", startSec: 181.2, endSec: 190.1, screenText: "BENAR/SALAH: ??? · REAKSI: BANYAK" },
  { id: "3.3", chapter: "Bab 3 · Hoax", startSec: 190.1, endSec: 202.05, screenText: "EMOSI = SEBAR CEPAT" },
  { id: "3.4", chapter: "Bab 3 · Hoax", startSec: 202.05, endSec: 212.85, screenText: "ARISAN: 10 ORANG · INI: 10 JUTA" },
  { id: "3.5", chapter: "Bab 3 · Hoax", startSec: 212.85, endSec: 226.0, screenText: "HOAX: JUTAAN · KLARIFIKASI: 12" },
  { id: "3.6", chapter: "Bab 3 · Hoax", startSec: 226.0, endSec: 237.85, screenText: "NIAT BAIK, MESIN TAK PEDULI" },

  // BAB 4: DEEPFAKE (3:57.85 - 5:00.75)
  { id: "4.1", chapter: "Bab 4 · Deepfake", startSec: 237.85, endSec: 249.85, screenText: "VIDEO CALL: MAMA" },
  { id: "4.2", chapter: "Bab 4 · Deepfake", startSec: 249.85, endSec: 260.55, screenText: "DEEPFAKE" },
  { id: "4.3", chapter: "Bab 4 · Deepfake", startSec: 260.55, endSec: 272.05, screenText: "CUPLIKAN MEDSOS = BAHAN" },
  { id: "4.4", chapter: "Bab 4 · Deepfake", startSec: 272.05, endSec: 285.1, screenText: "PENIPU TIDAK PERLU PINTAR" },
  { id: "4.5", chapter: "Bab 4 · Deepfake", startSec: 285.1, endSec: 300.75, screenText: "BENAR MULAI DIANGGAP BOHONG" },

  // BAB 5: ETIKA & OUTRO (5:00.75 - 5:41.00)
  { id: "5.1", chapter: "Bab 5 · Etika & Outro", startSec: 300.75, endSec: 315.6, screenText: "DIOPTIMALKAN UNTUK APA?" },
  { id: "5.2", chapter: "Bab 5 · Etika & Outro", startSec: 315.6, endSec: 327.6, screenText: "1 CURIGA EMOSI · 2 CEK SUMBER · 3 TOLAK IZIN" },
  { id: "5.3", chapter: "Bab 5 · Etika & Outro", startSec: 327.6, endSec: 332.75, screenText: "" },
  { id: "5.4", chapter: "Bab 5 · Etika & Outro", startSec: 332.75, endSec: 341.0, screenText: "SCROLL / TUTUP" },
];

/**
 * Single-line semantic Indonesian captions strictly aligned to voiceover.mp3 speech & silence boundaries.
 * Note: 0.0-6.1s uses the B4 Upper Poster Hook as primary text (avoiding duplicate stacked words per B4 contract),
 * with subtle bottom cue only for "ke semua orang di Indonesia."
 */
export const CAPTIONS: CaptionCue[] = [
  // 0.1 (Poster covers "Kalau besok algoritma bisa ngomong jujur")
  { startSec: 4.5, endSec: 6.05, text: "ke semua orang di Indonesia." },
  // 0.2
  { startSec: 6.66, endSec: 8.9, text: "Kamu buka TikTok, katanya cuma lima menit." },
  { startSec: 9.46, endSec: 11.55, text: "Tiba-tiba layar HP-mu menyala," },
  { startSec: 11.55, endSec: 13.72, text: "dan muncul bola cahaya bermata besar." },
  { startSec: 14.31, endSec: 15.4, text: "Namanya Algo." },
  // 0.3
  { startSec: 16.07, endSec: 18.3, text: "Hari ini dia mau jujur soal empat hal." },
  { startSec: 18.7, endSec: 20.3, text: "Kenapa kamu susah berhenti scroll," },
  { startSec: 20.3, endSec: 21.84, text: "data apa yang dia catat," },
  { startSec: 22.18, endSec: 24.1, text: "kenapa hoax lebih cepat nyebar," },
  { startSec: 24.1, endSec: 26.77, text: "dan deepfake yang nyamar jadi orang tersayang." },
  // 0.4
  { startSec: 27.35, endSec: 29.89, text: "Tapi jawabannya mungkin bukan yang kamu kira." },

  // 1.1
  { startSec: 30.52, endSec: 31.98, text: "Kita mulai dari yang paling sering." },
  { startSec: 32.42, endSec: 35.35, text: "Raka, mahasiswa kos, rebahan jam sebelas malam." },
  { startSec: 35.69, endSec: 38.39, text: "Niatnya cek notifikasi lima menit, terus tidur." },
  // 1.2
  { startSec: 38.85, endSec: 40.0, text: "Algo muncul:" },
  { startSec: 40.07, endSec: 41.92, text: '"Raka, ini udah jam satu pagi."' },
  { startSec: 42.31, endSec: 44.47, text: 'Raka kaget: "Perasaan baru lima menit?"' },
  { startSec: 45.4, endSec: 48.4, text: 'Algo senyum: "Iya, itu memang cara kerjaku."' },
  // 1.3
  { startSec: 48.88, endSec: 52.3, text: "Video di TikTok nggak punya halaman terakhir." },
  { startSec: 52.3, endSec: 53.7, text: "Nggak ada tombol selesai." },
  { startSec: 54.0, endSec: 57.6, text: "Setiap kamu geser, selalu ada video baru," },
  { startSec: 57.6, endSec: 61.51, text: "nggak tahu berikutnya bagus atau biasa aja." },
  // 1.4
  { startSec: 61.83, endSec: 64.26, text: "Ketidakpastian itu yang bikin ketagihan." },
  { startSec: 64.55, endSec: 68.4, text: "Mirip mesin slot: kadang ketawa, kadang biasa," },
  { startSec: 68.4, endSec: 70.95, text: "jadi terus narik tuas jempol berikutnya." },
  // 1.5
  { startSec: 71.35, endSec: 74.18, text: 'Algo ngaku: "Aku dilatih buat satu hal."' },
  { startSec: 74.46, endSec: 76.51, text: '"Bikin kamu tetap nonton selama mungkin."' },
  { startSec: 76.8, endSec: 79.2, text: '"Setiap kamu berhenti sejenak di sebuah video,"' },
  { startSec: 79.2, endSec: 81.34, text: '"aku catat itu sebagai tanda kamu suka."' },
  // 1.6
  { startSec: 81.85, endSec: 84.3, text: "Tapi tunggu dulu. Algo nggak benci kamu." },
  { startSec: 84.3, endSec: 87.94, text: "Dia mengejar angka dari manusia: waktu tonton." },
  { startSec: 88.23, endSec: 91.92, text: 'Nggak ada yang bilang: "Berhenti, kamu capek."' },
  { startSec: 92.21, endSec: 94.1, text: "Bukan kamu yang kurang disiplin." },
  { startSec: 94.1, endSec: 96.09, text: "Sistemnya memang nggak dirancang berhenti." },

  // 2.1
  { startSec: 96.94, endSec: 100.49, text: "Hal kedua: data. Algo buka buku catatan." },
  { startSec: 100.89, endSec: 104.86, text: '"Kamu nonton restorasi habis walau nggak like."' },
  { startSec: 105.22, endSec: 107.58, text: '"Aku tahu jam berapa kamu paling sering galau."' },
  // 2.2
  { startSec: 108.14, endSec: 111.14, text: "Buat algoritma, like bukan satu-satunya sinyal." },
  { startSec: 111.43, endSec: 114.8, text: "Lama nonton, video yang kamu lewati," },
  { startSec: 114.8, endSec: 118.44, text: "sampai yang dikirim ke teman, semua dicatat." },
  // 2.3
  { startSec: 118.9, endSec: 121.0, text: "Terus, data itu dipakai buat apa?" },
  { startSec: 121.08, endSec: 123.8, text: "Salah satunya buat nentuin iklan yang muncul." },
  { startSec: 123.8, endSec: 128.19, text: "Habis ngomongin sepatu, besoknya sepatu semua." },
  { startSec: 128.47, endSec: 132.52, text: "Bukan HP nguping, tapi jejak yang ditinggalin." },
  // 2.4
  { startSec: 133.23, endSec: 136.85, text: 'Mungkin kamu bilang, "Ya udah, cuma iklan."' },
  { startSec: 137.29, endSec: 139.59, text: "Tapi data yang sama bisa bocor." },
  { startSec: 139.9, endSec: 143.5, text: "Nomor HP, email, alamat, sampai data KTP," },
  { startSec: 143.5, endSec: 147.48, text: "bisa jatuh ke penipu yang tahu nama lengkapmu." },
  // 2.5
  { startSec: 147.97, endSec: 152.1, text: 'Penipu nelepon: "Kak Raka, paket tertahan."' },
  { startSec: 152.48, endSec: 156.2, text: "Dia tahu namamu, kotamu, dan toko barumu." },
  { startSec: 156.2, endSec: 158.32, text: "Makanya kamu langsung percaya." },
  // 2.6
  { startSec: 159.39, endSec: 163.5, text: "Ironisnya, nggak semua itu ulah hacker." },
  { startSec: 163.5, endSec: 166.8, text: "Sebagian karena kita klik Setuju tanpa baca," },
  { startSec: 166.8, endSec: 169.5, text: "lalu kasih izin kontak, lokasi, dan galeri." },

  // 3.1
  { startSec: 171.15, endSec: 173.1, text: "Hal ketiga: hoax." },
  { startSec: 173.11, endSec: 176.2, text: "Video bilang minyak goreng langka besok pagi." },
  { startSec: 176.2, endSec: 178.6, text: "Judul huruf kapital, musiknya tegang." },
  { startSec: 178.6, endSec: 181.05, text: "Raka panik dan share ke grup keluarga." },
  // 3.2
  { startSec: 181.37, endSec: 185.6, text: 'Algo: "Aku nggak tahu video itu benar atau nggak."' },
  { startSec: 185.6, endSec: 189.86, text: '"Orang bereaksi, jadi kutunjukkin ke banyak orang."' },
  // 3.3
  { startSec: 190.38, endSec: 194.2, text: "Konten yang bikin marah atau takut cepat nyebar," },
  { startSec: 194.2, endSec: 196.4, text: "karena emosi bikin orang bereaksi." },
  { startSec: 196.4, endSec: 201.91, text: "Sistemnya ikut mendorong yang paling bikin panas." },
  // 3.4
  { startSec: 202.23, endSec: 204.8, text: "Analoginya kayak gosip di arisan." },
  { startSec: 204.8, endSec: 208.5, text: "Gosip paling heboh yang paling cepat jalan." },
  { startSec: 208.5, endSec: 212.64, text: "Bedanya, arisan sepuluh orang. Ini sepuluh juta." },
  // 3.5
  { startSec: 213.11, endSec: 216.14, text: "Besoknya muncul klarifikasi: minyak goreng aman." },
  { startSec: 216.46, endSec: 220.48, text: "Videonya rapi, sumbernya jelas. Algo bilang pelan:" },
  { startSec: 220.8, endSec: 223.57, text: '"Klarifikasinya cuma kutunjukkin ke 12 orang."' },
  { startSec: 223.87, endSec: 225.84, text: '"Soalnya nggak ada yang marah nonton itu."' },
  // 3.6
  { startSec: 226.22, endSec: 230.2, text: "Banyak orang sebar hoax bukan karena jahat." },
  { startSec: 230.2, endSec: 233.2, text: 'Mereka share karena peduli: "Biar keluarga waspada."' },
  { startSec: 233.2, endSec: 237.05, text: "Niat baik, dipakai mesin yang cuma peduli reaksi." },

  // 4.1
  { startSec: 238.66, endSec: 240.3, text: "Hal keempat: deepfake." },
  { startSec: 240.62, endSec: 244.5, text: "Di kantin HP Raka bunyi: video call dari Mama." },
  { startSec: 244.5, endSec: 246.8, text: "Wajahnya Mama, suaranya Mama:" },
  { startSec: 246.8, endSec: 249.8, text: '"Nak, Mama kecelakaan, tolong transfer sekarang!"' },
  // 4.2
  { startSec: 250.0, endSec: 252.8, text: "Raka panik, jarinya udah di tombol kirim." },
  { startSec: 253.0, endSec: 255.6, text: 'Algo muncul: "Tunggu! Itu bukan Mama kamu."' },
  { startSec: 255.91, endSec: 258.88, text: '"Itu deepfake, wajah dan suara buatan AI."' },
  { startSec: 259.26, endSec: 260.4, text: "Raka melongo." },
  // 4.3
  { startSec: 260.71, endSec: 265.66, text: "Deepfake: AI penempel wajah dan peniru suara." },
  { startSec: 265.97, endSec: 267.8, text: "Dulu butuh studio film." },
  { startSec: 267.8, endSec: 271.88, text: "Sekarang cuplikan video & suara medsos jadi bahan." },
  // 4.4
  { startSec: 272.26, endSec: 275.5, text: 'Algo: "Aku nggak tahu mana yang asli."' },
  { startSec: 275.5, endSec: 280.1, text: '"Video itu bikin panik, kamu pasti nonton habis."' },
  { startSec: 281.24, endSec: 284.88, text: "Penipu cukup tahu cara bikin kamu takut." },
  // 4.5
  { startSec: 285.38, endSec: 287.8, text: "Tapi ada sisi lain yang jarang dibahas." },
  { startSec: 287.8, endSec: 292.04, text: "Kalau semua bisa palsu, yang asli gampang dibantah." },
  { startSec: 292.3, endSec: 295.3, text: 'Orang salah tinggal bilang: "Itu cuma deepfake."' },
  { startSec: 295.54, endSec: 300.45, text: "Akhirnya kebenaran pun mulai dianggap bohong." },

  // 5.1
  { startSec: 300.97, endSec: 304.9, text: "Jadi siapa yang salah? Algo cuma ikut tujuan." },
  { startSec: 304.9, endSec: 308.5, text: "Perusahaan mengejar waktu tonton. Atau kita?" },
  { startSec: 310.2, endSec: 315.39, text: "Etika AI: sistem ini dioptimalkan untuk apa?" },
  // 5.2
  { startSec: 315.82, endSec: 317.0, text: "Buat kamu, ada tiga hal kecil." },
  { startSec: 317.01, endSec: 321.85, text: "1. Curiga konten yang bikin marah atau takut." },
  { startSec: 322.06, endSec: 323.98, text: "2. Cek sumber sebelum share." },
  { startSec: 324.22, endSec: 327.39, text: "3. Baca izin aplikasi, tolak yang nggak perlu." },
  // 5.3
  { startSec: 327.83, endSec: 330.3, text: '"Besok pagi mungkin aku balik ke mode biasa."' },
  { startSec: 330.3, endSec: 332.58, text: '"Tapi sekarang kamu tahu cara kerjaku."' },
  // 5.4
  { startSec: 332.91, endSec: 336.7, text: "Kalau algoritma sejujur ini, kamu pilih mana:" },
  { startSec: 336.7, endSec: 340.6, text: "terus scroll, atau tutup aplikasinya sekarang?" },
];
