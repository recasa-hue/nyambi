/**
 * Nyambi — Data & Constants
 * Semua data statis dan konstanta aplikasi
 */

'use strict';

/* ── Kategori ─────────────────────────────────────────── */
const CATS = [
  ['paw',   'Jaga hewan'],
  ['box',   'Pindahan & angkat barang'],
  ['spark', 'Bebersih'],
  ['stand', 'Jaga stan & acara'],
  ['cam',   'Dokumentasi'],
  ['clip',  'Kuesioner & riset'],
  ['kbd',   'Transkripsi & input data'],
  ['store', 'Bantuan UMKM'],
  ['dots',  'Lainnya'],
];

/* ── Status flow ───────────────────────────────────────── */
const FLOW_L = ['Ditinjau','Tayang','Menunggu pembayaran','Terjadwal','Check-in','Berlangsung','Menunggu konfirmasi','Selesai'];
const FLOW_D = ['Ditinjau','Tayang','Menunggu pembayaran','Dikerjakan','Menunggu konfirmasi','Selesai'];

/* ── Hari ──────────────────────────────────────────────── */
const DN = ['Hari ini','Besok','Lusa','+3 hari','+4 hari'];

/* ── Kategori luring ───────────────────────────────────── */
const LURING_CATS = ['Jaga hewan','Pindahan & angkat barang','Bebersih','Jaga stan & acara'];
const ONLINE_RE = /daring|online|input data|transkrip|ketik|terjemah|desain|spreadsheet|rekap|dari rumah|remote/i;
const OFFLINE_RE = /lapangan|datang|di lokasi|angkat|pindah|wawancara|warga|keliling|antar/i;

/* ── SVG icon paths ─────────────────────────────────────── */
const IC = {
  paw:    '<circle cx="6" cy="10" r="2"/><circle cx="10" cy="6" r="2"/><circle cx="14" cy="6" r="2"/><circle cx="18" cy="10" r="2"/><path d="M12 12c-3 0-5 3-5 5.5C7 19 8.5 20 10 20c1 0 1.5-.5 2-.5s1 .5 2 .5c1.5 0 3-1 3-2.5C17 15 15 12 12 12z"/>',
  box:    '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  spark:  '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17v4M17 19h4"/>',
  stand:  '<path d="M3 9l2-5h14l2 5v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 21v-8M19 21v-8M3 21h18"/>',
  cam:    '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  clip:   '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h6"/>',
  kbd:    '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
  store:  '<path d="M4 10v10h16V10M2 10l2-6h16l2 6zM10 20v-5h4v5"/>',
  dots:   '<circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/>',
  id:     '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="12" r="2"/><path d="M14 10h4M14 14h4M6 17c.5-2 5.5-2 6 0"/>',
  key:    '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
  lock:   '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  alert:  '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
  pin:    '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  clock:  '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check:  '<path d="M5 12l5 5 9-10"/>',
  star:   '<path d="M12 3l2.8 6 6.2.8-4.6 4.3 1.2 6.4L12 17.5 6.4 20.5l1.2-6.4L3 9.8 9.2 9z"/>',
  home:   '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/>',
  chat:   '<path d="M4 5h16v11H9l-5 4z"/>',
  user:   '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>',
  bell:   '<path d="M6 17v-6a6 6 0 0 1 12 0v6l2 2H4z"/><path d="M10 21h4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  plus:   '<path d="M12 5v14M5 12h14"/>',
  brief:  '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 13h18"/>',
  mail:   '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  phone:  '<path d="M4 5h16v11H9l-5 4z"/>',
  map:    '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  shield: '<path d="M12 2l8 4v6c0 5-8 10-8 10S4 17 4 12V6z"/>',
  money:  '<circle cx="12" cy="12" r="10"/><path d="M12 7v2.5a2.5 2.5 0 0 1 0 5V17M9.5 10.5a2.5 2.5 0 0 1 2.5-3"/><path d="M14.5 13.5a2.5 2.5 0 0 1-2.5 3"/>',
};

/* ── Icon renderer ─────────────────────────────────────── */
function ic(name, size = 20) {
  const path = IC[name] || '';
  const fill = name === 'star' ? 'currentColor' : 'none';
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

/* ── Avatar (SVG) ──────────────────────────────────────── */
function av(size = 44) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="22" fill="#E5E7EB"/><circle cx="22" cy="17" r="7" fill="#374151"/><path d="M8 40c2-9 26-9 28 0" fill="#374151"/></svg>`;
}

/* ── Stars ─────────────────────────────────────────────── */
function stars(n) {
  return [1,2,3,4,5].map(i =>
    `<span style="color:${i<=n?'#1D4ED8':'#D1D5DB'}">${ic('star',14)}</span>`
  ).join('');
}

/* ── Format rupiah ─────────────────────────────────────── */
const rp = n => 'Rp' + Math.round(n).toLocaleString('id-ID');

/* ── Random 4-digit code ───────────────────────────────── */
const rc = () => String(1000 + Math.random() * 8999 | 0);

/* ── Current time string ───────────────────────────────── */
const nowT = () => new Date().toLocaleTimeString('id-ID', {hour:'2-digit',minute:'2-digit'}).replace(':','.');

/* ── Escape HTML ───────────────────────────────────────── */
const esc = s => String(s)
  .replace(/&/g,'&amp;')
  .replace(/</g,'&lt;')
  .replace(/>/g,'&gt;')
  .replace(/"/g,'&quot;');

/* ── Category label ────────────────────────────────────── */
const catL = t => t.sub ? 'Lainnya: ' + t.sub : t.cat;

/* ── Requirement tag ───────────────────────────────────── */
const rqTag = t => `Dibutuhkan ${t.rq.n} orang · ${t.rq.r ? 'Rating min. ' + t.rq.r : 'Tanpa batas rating'}`;

/* ── Requirement HTML table ────────────────────────────── */
const rqHtml = t => {
  const r = t.rq;
  return `<table style="font-size:13px;margin:4px 0 10px"><tr><td>Jumlah pekerja</td><td>${r.n} orang</td></tr><tr><td>Keahlian / pengalaman</td><td>${r.k}</td></tr><tr><td>Kondisi fisik</td><td>${r.f}</td></tr><tr><td>Perlengkapan</td><td>${r.a}</td></tr><tr><td>Rating minimal</td><td>${r.r || 'Tanpa batas'}</td></tr></table>`;
};

/* ── Requirement constructor ───────────────────────────── */
const q = (n, k, f, a, r) => ({n, k, f, a, r});

/* ── Task constructor ──────────────────────────────────── */
const NT = (id, t, cat, area, time, d, mode, price, n, desc, cl) => ({
  id, t, cat, area, time, d, mode, price, risk: 'Sedang',
  own: 'x', st: 0, bids: Array(n).fill(1), desc, cl,
});

const TR = 'Terima penawaran', HT = 'Harga tetap';

/* ── Sample worker profiles ────────────────────────────── */
const PR = {
  'Dimas A.': {
    h: 'Mahasiswa Teknik Mesin, berpengalaman jaga hewan dan angkat barang',
    b: 'Suka hewan dan kerja lapangan. Tepat waktu dan rutin kirim foto selama bekerja.',
    sk: ['Jaga hewan','Angkat barang','Fotografi dasar','P3K dasar'],
    ex: [
      {r:'Relawan shelter hewan',o:'Shelter Hewan Malang',p:'2024–2025',d:'Merawat sekitar 30 anjing dan kucing: memberi makan, memandikan, membersihkan kandang.'},
      {r:'Kru bongkar muat paruh waktu',o:'Toko Bangunan Sukun',p:'2023–2024',d:'Mengangkat dan menata barang pesanan pelanggan.'},
    ],
    po: [
      {t:'Jaga 2 anjing selama liburan 3 hari',d:'Foto dan laporan harian ke pemilik, rating 5.0'},
      {t:'Pindahan kos lantai 3',d:'Bersama 1 rekan, selesai 4 jam tanpa barang rusak'},
    ],
    ce: ['Pelatihan P3K dasar PMI'],
    hist: [{t:'Jaga anjing 1 hari',cat:'Jaga hewan',r:5},{t:'Angkat kasur dan lemari',cat:'Pindahan & angkat barang',r:5},{t:'Jaga kucing 2 hari',cat:'Jaga hewan',r:4}],
  },
  'Sinta P.': {
    h: 'Mahasiswi Desain Komunikasi Visual, fokus dokumentasi dan UMKM',
    b: 'Terbiasa memotret produk dan acara kampus. Rapi, komunikatif, dan cepat mengirim hasil.',
    sk: ['Fotografi produk','Editing foto','Dokumentasi acara','Spreadsheet'],
    ex: [
      {r:'Fotografer lepas',o:'Beberapa UMKM kuliner',p:'2024–sekarang',d:'Memotret katalog produk dan menu untuk toko online.'},
      {r:'Tim dokumentasi himpunan',o:'Kampus',p:'2023–2025',d:'Mendokumentasikan seminar dan bazar kampus.'},
    ],
    po: [
      {t:'Katalog 30 produk camilan',d:'Latar putih, 3 sudut tiap produk, diedit dasar'},
      {t:'Dokumentasi seminar nasional',d:'400 foto, 60 foto terbaik terkurasi'},
    ],
    ce: ['Pelatihan fotografi produk'],
    hist: [{t:'Foto produk 15 item',cat:'Dokumentasi',r:5},{t:'Jaga stan bazar',cat:'Jaga stan & acara',r:5},{t:'Input data kuesioner',cat:'Transkripsi & input data',r:4}],
  },
  'Ardi K.': {
    h: 'Pekerja lapangan paruh waktu: pindahan, bebersih, dan event',
    b: 'Kuat, cekatan, dan terbiasa bekerja dalam tim. Siap tugas akhir pekan.',
    sk: ['Angkat barang','Bebersih','Penerima tamu','Kerja tim'],
    ex: [
      {r:'Kru pindahan',o:'Jasa angkut lokal',p:'2023–2025',d:'Pindahan rumah dan kos, termasuk lantai atas tanpa lift.'},
      {r:'Petugas kebersihan acara',o:'Event organizer kampus',p:'2024',d:'Menjaga kebersihan area acara sepanjang hari.'},
    ],
    po: [
      {t:'Pindahan kos 2 pekerja',d:'Selesai 3 jam, barang pecah belah aman'},
      {t:'Bersih rumah 3 kamar',d:'Rating 4.8 dari pemilik'},
    ],
    ce: [],
    hist: [{t:'Pindahan kos',cat:'Pindahan & angkat barang',r:5},{t:'Bersih rumah 2 kamar',cat:'Bebersih',r:5},{t:'Penerima tamu seminar',cat:'Jaga stan & acara',r:4}],
  },
};

/* ── Task descriptions ─────────────────────────────────── */
const TD = {
  1: ['Menjaga satu ekor golden retriever (3 tahun, jinak, sudah vaksin) di rumah pemilik selama sehari penuh.',['Beri makan pagi dan sore','Ajak jalan pagi 30 menit','Beri obat cacing sesuai jadwal','Kirim foto atau video tiap 2 jam']],
  2: ['Membantu pindahan kos di lantai 3 tanpa lift, butuh 2 pekerja. Barang berupa kardus, kasur, dan lemari kecil.',['Angkat dus dan perabot ke mobil pick-up','Bungkus barang pecah belah','Foto kondisi barang berharga sebelum dan sesudah','Tata barang di kos baru']],
  3: ['Menjaga stan bazar kampus: menyapa pengunjung dan membantu transaksi sederhana.',['Datang 30 menit sebelum buka','Rapikan produk di meja','Layani pembeli dan catat penjualan','Tutup stan dan serahkan catatan']],
  4: ['Memindahkan isi 200 lembar kuesioner kertas ke spreadsheet (format disediakan). Dikerjakan dari rumah.',['Input jawaban sesuai format','Periksa ulang 10 persen data','Kirim file hasil sebelum tenggat']],
  5: ['Membersihkan rumah dengan 2 kamar tidur, 1 kamar mandi, dan ruang tamu. Alat dan bahan disediakan pemilik.',['Sapu dan pel seluruh ruangan','Bersihkan kamar mandi','Rapikan tempat tidur dan lap debu','Buang sampah']],
  6: ['Mendokumentasikan seminar kampus (sekitar 4 jam) dengan kamera milik sendiri.',['Foto pembicara dan peserta','Rekam sesi tanya jawab','Foto bersama panitia','Kirim 50 foto terbaik di hari yang sama']],
  7: ['Mengisi wawancara singkat sekitar 20 menit untuk penelitian mahasiswa.',['Isi data singkat','Jawab pertanyaan dengan jujur','Konfirmasi selesai ke peneliti']],
};

/* ── Worker requirements ───────────────────────────────── */
const RQ = {
  1:q(1,'Pengalaman jaga hewan, tidak takut anjing besar','Mampu jalan kaki 30 menit','Tidak perlu',4),
  2:q(2,'Pengalaman angkat barang pindahan','Kuat angkat beban berat, naik turun tangga','Sarung tangan (dibawa pekerja)',4),
  3:q(1,'Ramah dan komunikatif','Mampu berdiri 6 jam','Seragam disediakan',0),
  4:q(1,'Teliti, mahir spreadsheet','-','Laptop milik sendiri',0),
  5:q(1,'Pengalaman bebersih rumah','Mampu bekerja 4 jam','Alat dan bahan disediakan pemilik',4),
  6:q(1,'Fotografi atau videografi acara','Mampu berdiri dan bergerak 4 jam','Kamera milik sendiri',4.5),
  7:q(1,'Tidak ada syarat khusus','-','HP',0),
  8:q(1,'Menyukai kucing, tidak alergi bulu','-','Tidak perlu',4),
  9:q(1,'Terbiasa menangani anjing kecil','Mampu jalan 45 menit','Tidak perlu',0),
  10:q(2,'Pengalaman angkat barang','Kuat angkat beban berat','Sarung tangan (dibawa pekerja)',4),
  11:q(3,'Pengalaman angkat barang atau bongkar muat','Kuat angkat beban berat','Sarung tangan',4),
  12:q(1,'Pengalaman bebersih','-','Alat disediakan',0),
  13:q(1,'Pengalaman membersihkan kaca','Nyaman memakai tangga pendek','Alat disediakan',4),
  14:q(1,'Ramah dan komunikatif','Mampu berjalan dan berdiri 4 jam','Brosur disediakan',0),
  15:q(2,'Rapi, ramah, komunikatif','Mampu berdiri 4 jam','Berpakaian rapi',4),
  16:q(1,'Fotografi produk','-','Kamera dan lampu milik sendiri',4),
  17:q(1,'Videografi dan editing dasar','-','Kamera dan laptop milik sendiri',4.5),
  18:q(2,'Komunikasi baik, terbiasa wawancara','Mampu berjalan keliling 4 jam','Alat tulis',0),
  19:q(1,'Mengetik cepat dan teliti','-','Laptop milik sendiri',0),
  20:q(1,'Mahir spreadsheet','-','Laptop milik sendiri',0),
  22:q(2,'Teliti dan cekatan','Mampu berdiri 3 jam','Bahan kemasan disediakan',0),
  23:q(1,'Rapi dan punya selera tata letak','Mampu angkat beban ringan','Tidak perlu',0),
};

/* ── Static task list ──────────────────────────────────── */
function buildTasks() {
  const tasks = [
    {id:1,t:'Jaga anjing golden 1 hari',cat:'Jaga hewan',area:'Lowokwaru',time:'08.00–17.00',d:0,mode:TR,price:220000,risk:'Sedang',own:'x',st:0,bids:[1,2,3,4]},
    {id:2,t:'Pindahan kos lantai 3 (2 pekerja)',cat:'Pindahan & angkat barang',area:'Klojen',time:'09.00–13.00',d:0,mode:TR,price:300000,risk:'Tinggi',own:'x',st:0,bids:[1,2]},
    {id:3,t:'Jaga stan bazar kampus',cat:'Jaga stan & acara',area:'Sukun',time:'10.00–16.00',d:1,mode:HT,price:150000,risk:'Sedang',own:'x',st:0,bids:[1]},
    {id:4,t:'Input data 200 kuesioner',cat:'Transkripsi & input data',area:'Daring',time:'Fleksibel',d:1,mode:HT,price:120000,risk:'Rendah',own:'x',st:0,bids:[]},
    {id:5,t:'Bersih rumah 2 kamar',cat:'Bebersih',area:'Blimbing',time:'13.00–17.00',d:2,mode:TR,price:180000,risk:'Tinggi',own:'x',st:0,bids:[1,2,3]},
    {id:6,t:'Dokumentasi seminar',cat:'Dokumentasi',area:'Lowokwaru',time:'08.00–12.00',d:3,mode:TR,price:250000,risk:'Sedang',own:'x',st:0,bids:[]},
    {id:7,t:'Responden riset 20 menit',cat:'Kuesioner & riset',area:'Daring',time:'Fleksibel',d:0,mode:HT,price:25000,risk:'Rendah',own:'x',st:0,bids:[]},
  ];

  // Add descriptions
  tasks.forEach(t => { if (TD[t.id]) [t.desc, t.cl] = TD[t.id]; });

  // Extra tasks
  const extra = [
    NT(8,'Jaga kucing 2 hari','Jaga hewan','Dinoyo','Sore, 2 hari',1,TR,150000,2,'Mengunjungi rumah pemilik dua kali sehari untuk merawat dua ekor kucing yang ditinggal bepergian.',['Isi makanan dan air minum','Bersihkan tempat pasir','Bermain 15 menit','Kirim foto kondisi kucing']),
    NT(9,'Jalan sore anjing kecil','Jaga hewan','Klojen','16.00–17.00',2,HT,60000,0,'Mengajak anjing ras kecil jalan sore di sekitar kompleks selama satu jam.',['Jemput anjing di rumah pemilik','Jalan 45 menit','Beri minum','Antar pulang dan foto']),
    NT(10,'Angkat lemari dan kasur ke mobil','Pindahan & angkat barang','Sukun','09.00–11.00',3,TR,200000,1,'Membantu memindahkan lemari 2 pintu dan kasur dari lantai 1 ke mobil bak.',['Angkat lemari dan kasur','Susun di mobil bak','Ikat barang agar aman','Bantu turunkan di tujuan']),
    NT(11,'Pindahan toko kecil','Pindahan & angkat barang','Blimbing','08.00–14.00',4,TR,350000,0,'Memindahkan stok dan rak toko kelontong ke ruko baru sekitar 2 km.',['Kemas stok ke dus','Bongkar dan angkat rak','Tata ulang di lokasi baru']),
    NT(12,'Bersih kamar kos sebelum serah terima','Bebersih','Lowokwaru','10.00–12.00',1,HT,100000,0,'Membersihkan satu kamar kos ukuran 3×4 m beserta kamar mandi dalam.',['Sapu dan pel lantai','Sikat kamar mandi','Lap jendela dan lemari','Buang sampah']),
    NT(13,'Bersih kaca dan teras ruko','Bebersih','Klojen','07.00–10.00',3,TR,130000,1,'Membersihkan kaca depan, teras, dan etalase ruko dua lantai.',['Lap kaca depan','Sapu dan pel teras','Bersihkan etalase','Rapikan area depan']),
    NT(14,'Bagi brosur pameran UMKM','Jaga stan & acara','Klojen','10.00–14.00',2,HT,120000,0,'Membagikan brosur pameran UMKM di area alun-alun.',['Ambil brosur dari penyelenggara','Bagikan dengan sopan','Arahkan pengunjung','Laporkan sisa brosur']),
    NT(15,'Penerima tamu seminar','Jaga stan & acara','Lowokwaru','07.30–12.00',4,TR,160000,1,'Menerima peserta seminar, mengecek daftar hadir, dan membagikan seminar kit.',['Siapkan meja registrasi','Cek nama peserta','Bagikan seminar kit','Bantu arahkan ke ruangan']),
    NT(16,'Foto produk 20 item UMKM','Dokumentasi','Blimbing','13.00–16.00',1,TR,200000,2,'Memotret 20 produk makanan ringan dengan latar putih.',['Foto tiap produk dari 3 sudut','Edit dasar (cerah dan potong)','Kirim file resolusi tinggi']),
    NT(17,'Video singkat wisuda','Dokumentasi','Lowokwaru','08.00–12.00',4,TR,300000,0,'Merekam momen wisuda keluarga dan membuat video highlight 1 menit.',['Rekam prosesi dan foto bersama','Edit video highlight','Kirim hasil dalam 2 hari']),
    NT(18,'Pewawancara survei warga','Kuesioner & riset','Sukun','09.00–13.00',2,TR,150000,1,'Mewawancarai 15 warga tentang kepuasan layanan kelurahan.',['Ikuti daftar pertanyaan','Catat jawaban dengan rapi','Minta persetujuan responden','Serahkan lembar jawaban']),
    NT(19,'Transkrip wawancara 60 menit','Transkripsi & input data','Daring','Fleksibel',0,TR,180000,3,'Mengetik transkrip rekaman wawancara berbahasa Indonesia berdurasi 60 menit.',['Dengarkan dan ketik lengkap','Beri tanda waktu tiap 5 menit','Periksa ejaan','Kirim file dokumen']),
    NT(20,'Rekap nota ke spreadsheet','Transkripsi & input data','Daring','Fleksibel',2,HT,90000,0,'Memindahkan data dari foto nota belanja bulanan ke spreadsheet.',['Input tanggal, item, dan jumlah','Hitung total per minggu','Kirim file hasil']),
    NT(22,'Kemas 50 paket pesanan online','Bantuan UMKM','Sukun','14.00–17.00',1,HT,100000,0,'Mengemas 50 paket pesanan toko online, menempel label, dan merapikan untuk kurir.',['Cek isi pesanan','Kemas dan lakban','Tempel label alamat','Susun untuk kurir']),
    NT(23,'Tata display dan stok toko baju','Bantuan UMKM','Dinoyo','10.00–14.00',0,TR,110000,1,'Membantu merapikan display baju, menghitung stok, dan menata ulang rak.',['Rapikan dan lipat baju','Hitung stok per jenis','Tata ulang rak display','Catat stok di lembar yang disediakan']),
    NT(24,'Bantu belanja kebutuhan lansia','Lainnya','Lowokwaru','09.00–11.00',1,HT,70000,0,'Membelikan kebutuhan harian (sembako dan obat bebas) untuk lansia tetangga.',['Terima daftar dan uang belanja lewat chat','Belanja sesuai daftar','Simpan struk','Antar ke rumah']),
  ];

  extra[extra.length-1].sub = 'Belanja untuk lansia';

  // Set online/offline
  tasks.forEach(t => { t.on = t.area === 'Daring'; });
  extra.forEach(t => { t.on = t.area === 'Daring'; });

  // Set requirements
  [...tasks, ...extra].forEach(t => {
    t.rq = t.rq || RQ[t.id] || q(1,'Tidak ada syarat khusus','-','-',0);
    t.desc = t.desc || '';
    t.cl = t.cl || [];
  });

  return [...tasks, ...extra];
}

/* ── Static content ────────────────────────────────────── */
const INFO = {
  'Tentang Nyambi': 'Nyambi mempertemukan orang yang punya waktu luang dengan orang yang butuh bantuan harian, daring maupun langsung di lokasi, dengan identitas terverifikasi dan pembayaran yang aman.',
  'Syarat dan Ketentuan': 'Halaman contoh. Syarat dan ketentuan lengkap disusun setelah konsultasi hukum (status pekerja, pembayaran, dan pelindungan data).',
  'Kebijakan Privasi': 'Halaman contoh. Pemrosesan data pribadi mengikuti UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.',
  'Pedoman Komunitas': 'Bersikap sopan, tidak meminta di luar lingkup tugas, tidak bertransaksi di luar aplikasi, dan segera laporkan bila merasa tidak aman.',
  'Daftar Tugas Terlarang': 'Joki akademik, penagihan paksa, judi, tugas ilegal atau berbahaya, serta permintaan uang kepada pekerja.',
  'Verifikasi Plus': 'Akun Plus diperlukan untuk menawar dan memasang tugas. Proses: foto e-KTP, data diri, alamat, rekening atas nama sama, serta selfie dan tanda tangan.',
  'Pembayaran dan Escrow': 'Pemberi tugas membayar lewat QRIS dinamis setelah memilih penawaran. Dana ditahan dan dicairkan ke pekerja setelah tugas dikonfirmasi atau otomatis setelah 24 jam.',
};

/* ── Verification steps ────────────────────────────────── */
const VS = [
  {t:'Foto e-KTP', n:'Siapkan e-KTP asli milik pribadi dalam kondisi baik. Foto dengan posisi HP landscape. Email diambil dari akun Google.', cam:'Foto e-KTP',
    f:[['NIK','NIK (16 digit, hanya angka)','number','16'],['name','Nama lengkap sesuai KTP','text'],['pob','Tempat lahir','text'],['dob','Tanggal lahir','date']]},
  {t:'Data diri', f:[['sex','Jenis kelamin','select','Laki-laki,Perempuan']]},
  {t:'Alamat identitas', f:[['zip','Kode pos (5 digit)','number','5'],['prov','Provinsi','text'],['city','Kota/Kabupaten','text'],['kec','Kecamatan','text'],['kel','Kelurahan','text'],['rt','RT (2 digit)','number','2'],['rw','RW (2 digit)','number','2'],['addr','Alamat sesuai KTP','text'],['sameas','Alamat tempat tinggal','select','Sama dengan KTP,Berbeda dengan KTP'],['own_stat','Status tempat tinggal','select','Milik sendiri,Orang tua,Kos/sewa']]},
  {t:'Rekening pencairan', n:'Nama pemilik rekening harus sama dengan nama di KTP.', f:[['bank','Bank / e-wallet','select','BCA,Mandiri,BNI,BRI,CIMB Niaga,GoPay,OVO,DANA'],['accno','Nomor rekening (hanya angka)','number'],['accname','Nama pemilik rekening','text']]},
  {t:'Selfie dan tanda tangan', n:'Swafoto tanpa memegang KTP dan tanpa aksesori seperti kacamata. Ikuti perintah gerakan acak (liveness). Tanda tangan harus sama dengan di KTP.', cam:'Ambil selfie liveness', sig: true},
  {t:'Persetujuan', agree: true},
];
