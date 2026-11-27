/**
 * Nyambi — Application Logic
 * State management, rendering, modals, flow
 */

'use strict';

/* ============================================================
   STATE
   ============================================================ */
const S = {
  u: null,          // logged-in user
  m: 'P',           // mode: P = pekerja, G = giver (pemberi tugas)
  view: 'home',
  tid: null,
  day: 0,
  cat: '',
  q: '',
  jt: '',           // job type filter: '' | 'D' | 'L'
  nid: 50,
  nf: [],           // notifications
  earn: [],
  rs: 5,            // rating stars
  vi: 0,            // verification step index
  vd: {},           // verification data
  vc: {},           // verification captures
  tasks: buildTasks(),
};

/* ============================================================
   DOM HELPERS
   ============================================================ */
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

/* ============================================================
   TOAST
   ============================================================ */
function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.append(el);
  setTimeout(() => el.remove(), 2800);
}

/* ============================================================
   MODAL
   ============================================================ */
function modal(html) {
  const ov = $('#ov');
  if (!html) { ov.innerHTML = ''; return; }
  ov.innerHTML = `<div class="overlay" onclick="if(event.target===this)modal()"><div class="modal"><button class="btn btn--sm btn--outline" style="float:right;margin:0 0 8px 8px" onclick="modal()">✕ Tutup</button>${html}</div></div>`;
}

/* ============================================================
   NAVIGATION
   ============================================================ */
function go(view, id) {
  S.view = view;
  S.tid = id;
  render();
  scrollTo(0, 0);
}

function nav(x) {
  if (['my','earn','profile'].includes(x) && !S.u) return login(() => nav(x));
  if (x === 'post') return post();
  if (x === 'tasks') { if (S.u) S.m = 'P'; return go('tasks'); }
  if (['my','earn','profile'].includes(x)) return go(x);
  if (S.view !== 'home') go('home');
  setTimeout(() => {
    const el = document.getElementById(x);
    el && el.scrollIntoView({behavior: 'smooth'});
  }, 50);
}

function fcat(c) { S.cat = c; go('tasks'); }
function setDay(i) { S.day = i; render(); }

/* ============================================================
   AUTH
   ============================================================ */
let pend = null;

function gate(fn) {
  if (!S.u) { return login(fn); }
  fn();
}

function login(fn) {
  pend = fn;
  modal(`
    <h2 class="modal__title">Masuk dengan Google</h2>
    <p class="text-muted text-sm">Satu-satunya metode masuk. Nyambi hanya meminta nama, email, dan foto profil.</p>
    <div class="field-wrap">
      <label class="field-label">Akun Google (simulasi)</label>
      <select class="field w-full" id="gacc">
        <option>dimas@gmail.com</option>
        <option>rina@gmail.com</option>
        <option>sinta@gmail.com</option>
      </select>
    </div>
    <div class="field-wrap">
      <label class="field-label" style="display:flex;gap:8px;align-items:flex-start">
        <input type="checkbox" id="ag" style="margin-top:2px;accent-color:var(--navy)">
        <span>Saya setuju <strong>Syarat &amp; Ketentuan</strong> dan <strong>Kebijakan Privasi</strong>, serta berusia minimal 18 tahun</span>
      </label>
    </div>
    <div class="field-wrap">
      <label class="field-label">Peran awal</label>
      <select class="field w-full" id="role">
        <option>Keduanya</option>
        <option>Pekerja</option>
        <option>Pemberi tugas</option>
      </select>
    </div>
    <div class="row" style="margin-top:16px">
      <button class="btn btn--outline" onclick="modal()">Batal</button>
      <button class="btn" onclick="doLogin()">Lanjut dengan Google</button>
    </div>`);
}

function doLogin() {
  if (!$('#ag').checked) return toast('Centang persetujuan dulu');
  const r = $('#role').value;
  const email = $('#gacc').value;
  S.u = {
    email,
    name: email.split('@')[0].replace(/^./, c => c.toUpperCase()),
    role: r,
    plus: false,
    pend: false,
  };
  S.m = r === 'Pemberi tugas' ? 'G' : 'P';
  S.prof = {h:'',b:'',sk:[],ex:[],po:[],ce:[]};
  modal();
  toast('Akun Basic dibuat');
  render();
  addNotif('Selamat datang di Nyambi. Verifikasi akun untuk mulai menawar atau memasang tugas', 'profile');
  if (pend) { const f = pend; pend = null; gate(f); }
}

function logout() {
  S.u = null;
  S.nf = [];
  S.view = 'home';
  render();
}

/* ============================================================
   VERIFICATION
   ============================================================ */
function plus(fn) {
  gate(() => {
    if (!S.u.plus) return verify(fn);
    fn();
  });
}

function verify(fn) {
  window._vf = fn;
  S.vi = 0;
  S.vd = S.vd || {};
  S.vc = {};
  vStep();
}

function vSave() {
  $$('.vf').forEach(el => {
    if (el.dataset.k) S.vd[el.dataset.k] = el.value.trim();
  });
}

function vStep() {
  const i = S.vi, s = VS[i], d = S.vd;
  let body = '';

  if (s.cam) {
    body += `<div class="card" style="text-align:center;margin-bottom:12px">
      ${S.vc[i] ? av(60) + '<p class="text-muted text-sm" style="margin:4px 0">Foto tersimpan</p>' : '<p class="text-muted text-sm">Belum ada foto</p>'}
      <button class="btn btn--sm" onclick="vSave();S.vc[${i}]=1;vStep()" style="margin-top:6px">${ic('cam',14)} ${s.cam}</button>
    </div>`;
  }

  if (s.f) {
    body += s.f.map(([key, label, type, extra]) => {
      const val = esc(d[key] || '');
      let inputHtml;

      if (type === 'select') {
        inputHtml = `<select class="field vf w-full" data-k="${key}" id="vf_${key}">
          <option value="">Pilih salah satu</option>
          ${extra.split(',').map(o => `<option ${d[key]===o?'selected':''}>${o}</option>`).join('')}
        </select>`;
      } else {
        const maxlen = extra ? ` maxlength="${extra}"` : '';
        const imode = type === 'number' ? ' inputmode="numeric"' : '';
        const ph = type === 'number' ? ' placeholder="Hanya angka"' : '';
        inputHtml = `<div style="position:relative">
          <input class="field vf w-full" id="vf_${key}" type="text"${imode} data-k="${key}"
            data-valtype="${type}" data-maxlen="${extra||''}"
            value="${val}"${ph}${maxlen}
            oninput="validateVField(this)" onblur="validateVField(this)">
          <span class="field-hint" id="hint_${key}"></span>
        </div>`;
      }

      return `<div class="field-wrap"><label class="field-label">${label}</label>${inputHtml}</div>`;
    }).join('');
  }

  if (s.sig) {
    body += `<div class="field-wrap"><label class="field-label">Tanda tangan</label>
      <div class="card" style="text-align:center;padding:14px">
        ${S.vc.sig ? '<svg width="160" height="50" viewBox="0 0 160 50"><path d="M5 35c15-30 25 10 35-10s20 20 35-5 20 15 40-5" fill="none" stroke="currentColor" stroke-width="2"/></svg>' : '<p class="text-muted text-sm">Belum ditandatangani</p>'}
        <br><button class="btn btn--sm btn--outline" onclick="S.vc.sig=1;vSave();vStep()" style="margin-top:6px">Mulai tanda tangan</button>
      </div></div>`;
  }

  if (s.agree) {
    body += `<div class="card" style="max-height:140px;overflow:auto;font-size:13px;color:var(--mut);margin-bottom:12px;line-height:1.6">
      Saya menyatakan data yang saya isi benar. Saya menyetujui Syarat dan Ketentuan serta Kebijakan Privasi Nyambi.
      Data diproses sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi. Saya berusia minimal 18 tahun.
    </div>
    <label class="ck-list" style="display:flex;gap:8px;align-items:flex-start">
      <input type="checkbox" id="vag" style="accent-color:var(--navy);flex:none;margin-top:2px">
      <span>Saya telah membaca, memahami, dan menyetujui pernyataan di atas</span>
    </label>`;
  }

  modal(`
    <h2 class="modal__title">Verifikasi Plus</h2>
    <div class="vstep-bar">${VS.map((x,k) => `<div class="vstep ${k<i?'done':k===i?'active':''}">${k+1}</div>`).join('')}</div>
    <p class="text-muted text-sm" style="margin:0 0 12px"><strong>${i+1}/${VS.length} · ${s.t}</strong></p>
    ${s.n ? `<div class="note">${s.n}</div>` : ''}
    ${body}
    <div class="row" style="margin-top:16px">
      <button class="btn btn--outline" onclick="${i ? 'vSave();S.vi--;vStep()' : 'modal()'}">${i ? '← Kembali' : 'Nanti'}</button>
      <button class="btn" onclick="vNext()">${i === VS.length-1 ? 'Kirim verifikasi' : 'Lanjut →'}</button>
    </div>`);
}

/* Real-time validation for verification fields */
function validateVField(el) {
  const type = el.dataset.valtype;
  const maxlen = el.dataset.maxlen ? parseInt(el.dataset.maxlen) : null;
  const hint = document.getElementById('hint_' + el.dataset.k);
  let val = el.value;

  if (type === 'number') {
    // Strip non-numeric characters immediately
    const clean = val.replace(/\D/g, '');
    if (clean !== val) {
      el.value = clean;
      val = clean;
    }
    if (maxlen && val.length > maxlen) {
      el.value = val.slice(0, maxlen);
      val = el.value;
    }
    if (val && maxlen && val.length < maxlen) {
      el.classList.add('error');
      el.classList.remove('success');
      if (hint) { hint.textContent = `Harus ${maxlen} digit`; hint.className = 'field-hint error'; }
    } else if (val) {
      el.classList.remove('error');
      el.classList.add('success');
      if (hint) { hint.textContent = ''; hint.className = 'field-hint'; }
    } else {
      el.classList.remove('error','success');
      if (hint) { hint.textContent = ''; hint.className = 'field-hint'; }
    }
  }
}

function vNext() {
  vSave();
  const i = S.vi, s = VS[i], d = S.vd;

  // Validate required fields
  if (s.f) {
    for (const [key, label, type, extra] of s.f) {
      if (!d[key]) return toast(`Isi kolom "${label}" dulu`);
      if (type === 'number' && extra && d[key].length !== parseInt(extra)) {
        return toast(`${label} harus ${extra} digit`);
      }
    }
  }

  if (i === 0) {
    if (!/^\d{16}$/.test(d['NIK'])) return toast('NIK harus 16 digit angka');
    if (!S.vc[0]) return toast('Foto e-KTP dulu');
    const age = (Date.now() - new Date(d['dob'])) / 31557600000;
    if (age < 18) return toast('Usia minimal 18 tahun');
  }

  if (i === 3 && d['accname'] && d['name']) {
    if (d['accname'].toLowerCase().trim() !== d['name'].toLowerCase().trim())
      return toast('Nama rekening harus sama dengan nama di KTP');
  }

  if (s.cam && i > 0 && !S.vc[i]) return toast('Ambil selfie dulu');
  if (s.sig && !S.vc.sig) return toast('Tanda tangan dulu');
  if (s.agree && !$('#vag')?.checked) return toast('Centang persetujuan');

  if (i < VS.length - 1) {
    S.vi++;
    vStep();
  } else {
    S.u.pend = true;
    render();
    modal(`
      <h2 class="modal__title">Verifikasi dikirim</h2>
      <p class="text-muted">Data Anda sedang diproses (target peninjauan ≤ 24 jam). Cek status di halaman profil.</p>
      <div class="row" style="margin-top:16px">
        <button class="btn btn--outline" onclick="modal()">Tutup</button>
        <button class="btn" onclick="okV()">Simulasi: disetujui</button>
      </div>`);
  }
}

function okV() {
  S.u.plus = true;
  S.u.pend = false;
  modal();
  toast('Disetujui: akun Plus aktif ✓');
  addNotif('Verifikasi disetujui. Akun Plus aktif', 'profile');
  render();
  if (window._vf) { const f = window._vf; window._vf = null; f(); }
}

/* ============================================================
   POSTING A TASK
   ============================================================ */
function post() {
  plus(() => { S.m = 'G'; S.view = 'post'; render(); });
}

function setMode() {
  S.m = S.m === 'G' ? 'P' : 'G';
  if (['tasks','post','my','earn','profile'].includes(S.view)) S.view = 'my';
  render();
}

/* Detect online/offline */
function detJ(cat, text) {
  if (LURING_CATS.includes(cat)) return false;
  if (cat === 'Transkripsi & input data') return true;
  if (cat === 'Kuesioner & riset') return !OFFLINE_RE.test(text);
  return ONLINE_RE.test(text) && !OFFLINE_RE.test(text);
}

function isOn() {
  const j = $('#pj')?.value || '';
  if (j.startsWith('Daring')) return true;
  if (j.startsWith('Luring')) return false;
  return detJ($('#pc')?.value || '', ($('#pt')?.value || '') + ' ' + ($('#pd2')?.value || ''));
}

function updJ() {
  const on = isOn();
  const jh = $('#jh'), pl = $('#pl_wrap'), pcw = $('#pcw');
  if (pl) pl.style.display = on ? 'none' : '';
  if (jh) jh.innerHTML = on
    ? `<strong>Terdeteksi: pekerjaan daring.</strong> Dikerjakan dari mana saja. Tidak ada check-in lokasi. Bukti berupa berkas hasil dan tenggat.`
    : `<strong>Terdeteksi: pekerjaan luring.</strong> Pekerja datang ke lokasi. Ada alamat, check-in dua arah dengan kode, dan bukti foto per butir checklist.`;
  if (pcw) pcw.style.display = $('#pc')?.value === 'Lainnya' ? '' : 'none';

  // Validate budget field live
  const pp = $('#pp');
  if (pp) validateNumericField(pp);
}

function submitPost() {
  const g = id => $('#' + id)?.value || '';
  const on = isOn(), cat = g('pc'), j = g('pj');

  if (!g('pt') || !g('pd2') || (!on && !g('pa')))
    return toast(on ? 'Judul dan deskripsi wajib diisi' : 'Judul, deskripsi, dan lokasi wajib diisi');

  if (j.startsWith('Daring') && LURING_CATS.includes(cat))
    return toast('Kategori ini harus dikerjakan di lokasi (luring)');
  if (j.startsWith('Luring') && cat === 'Transkripsi & input data')
    return toast('Kategori ini dikerjakan daring');

  const forbidden = /joki|skripsi|tugas kuliah|ujian|judi|tagih/i;
  if (forbidden.test(g('pt') + ' ' + g('pd2') + ' ' + g('pk'))) {
    return modal(`
      <h2 class="modal__title">Tugas ditolak</h2>
      <p class="text-muted">Terdeteksi tugas terlarang (mis. joki tugas atau akademik). Perbaiki judul atau deskripsi.</p>
      <div class="row" style="margin-top:14px"><span></span><button class="btn" onclick="modal()">Mengerti</button></div>`);
  }

  const budget = +g('pp') || 100000;
  const qn = +g('qn') || 1;
  const lain = cat === 'Lainnya';
  const sub = lain ? esc($('#pcx')?.value.trim() || '') : '';
  if (lain && !sub) return toast('Tulis jenis tugas untuk kategori Lainnya');

  const task = {
    id: S.nid++, t: esc(g('pt')), desc: esc(g('pd2')),
    rq: {n: qn, k: g('qk') || 'Tidak ada syarat khusus', f: g('qf') || '-', a: g('qa'), r: +g('qr')},
    cl: g('pk').split('\n').map(x => x.trim()).filter(Boolean),
    cat, sub: lain ? sub : '', area: on ? 'Daring' : esc(g('pa')),
    time: g('ph') || 'Fleksibel', d: +g('pd'), mode: g('pm'),
    price: budget, risk: 'Sedang', own: 'me', st: 0, rev: true, on,
    bids: [], pb: [
      {n:'Dimas A.',r:4.9,k:32,p:budget*.95},
      {n:'Sinta P.',r:4.7,k:18,p:budget},
      {n:'Ardi K.',r:4.8,k:25,p:budget*1.1},
    ],
  };

  S.tasks.unshift(task);
  S.m = 'G';
  toast(`Tugas ${on?'daring':'luring'} dikirim, ditinjau dahulu oleh moderator`);
  go('my', task.id);
}

function approve(id) {
  const t = T(id);
  t.rev = false;
  t.bids = t.pb;
  toast('Tugas lolos tinjauan dan tayang');
  addNotif(`Tugas "${t.t}" lolos tinjauan dan sudah tayang`);
  addNotif(`${t.bids.length} penawaran masuk untuk "${t.t}"`);
  render();
}

/* ============================================================
   BIDDING
   ============================================================ */
function bidModal(id) {
  plus(() => {
    const t = T(id);
    if (!t) return;
    const lo = t.price * .8, hi = t.price * 1.2;
    modal(`
      <h2 class="modal__title">${t.mode === HT ? 'Ambil tugas' : 'Ajukan penawaran'}</h2>
      <p class="text-muted text-sm">${esc(t.t)}</p>
      ${t.mode !== HT ? `
        <div class="note">Rentang wajar: <strong>${rp(lo)} – ${rp(hi)}</strong>. Penawaran tertutup bagi pekerja lain.</div>
        <div class="field-wrap">
          <label class="field-label">Harga total (Rp)</label>
          <input class="field w-full" id="bp" type="text" inputmode="numeric"
            value="${t.price}" oninput="validateNumericField(this)" onblur="validateNumericField(this)">
          <span class="field-hint" id="hint_bp"></span>
        </div>
      ` : `<div class="note">Harga tetap: <strong>${rp(t.price)}</strong></div>`}
      <div class="field-wrap">
        <label class="field-label">Termasuk</label>
        <input class="field w-full" value="Transport">
      </div>
      <div class="field-wrap">
        <label class="field-label">Pesan singkat</label>
        <textarea class="field w-full" rows="3" id="bmsg">Siap, saya sudah baca deskripsi dan checklist tugas.</textarea>
      </div>
      <label class="ck-list" style="display:flex;gap:8px;align-items:flex-start;margin:8px 0 14px">
        <input type="checkbox" id="bc" style="accent-color:var(--navy);flex:none;margin-top:2px">
        <span>Saya sudah membaca deskripsi dan checklist tugas, dan sanggup mengerjakannya</span>
      </label>
      <p class="text-muted text-xs">Pemberi tugas dapat melihat profil Anda. <a style="cursor:pointer;text-decoration:underline" onclick="modal();go('profile')">Lengkapi profil</a></p>
      <div class="row" style="margin-top:14px">
        <button class="btn btn--outline" onclick="modal()">Batal</button>
        <button class="btn" onclick="sendBid(${id})">${t.mode === HT ? 'Ambil tugas' : 'Kirim penawaran'}</button>
      </div>`);
  });
}

function validateNumericField(el) {
  const raw = el.value;
  const clean = raw.replace(/\D/g, '');
  if (clean !== raw) el.value = clean;

  const hint = document.getElementById('hint_' + el.id) || document.getElementById('hint_bp');
  if (!clean || isNaN(+clean) || +clean < 1000) {
    el.classList.add('error');
    el.classList.remove('success');
    if (hint) { hint.textContent = 'Masukkan angka (min. Rp1.000)'; hint.className = 'field-hint error'; }
  } else {
    el.classList.remove('error');
    el.classList.add('success');
    if (hint) { hint.textContent = ''; hint.className = 'field-hint'; }
  }
}

function sendBid(id) {
  if (!$('#bc')?.checked) return toast('Centang pernyataan kesanggupan dulu');
  const t = T(id);
  const p = t.mode === HT ? t.price : +($('#bp')?.value || t.price);
  if (!p || p < 1000) return toast('Masukkan harga yang valid');
  if (p < t.price * .8) toast('⚠️ Peringatan: jauh di bawah rentang wajar');
  t.mine = p;
  t.bids.push(0);
  S.m = 'P';
  modal();
  toast('Penawaran terkirim. Pantau di Tugas Saya');
  addNotif(`Penawaran untuk "${t.t}" terkirim. Menunggu pemberi tugas memilih`);
  go('my', id);
}

/* ============================================================
   TASK FLOW
   ============================================================ */
const T = id => S.tasks.find(t => t.id == id);

function pay(id, bi) {
  const t = T(id), b = t.bids[bi];
  t.pick = b; t.agree = b.p; t.st = 1;
  const fee = b.p * .08;
  modal(`
    <h2 class="modal__title">Pembayaran QRIS Dinamis</h2>
    <div class="qr-code"></div>
    <p class="text-muted text-sm" style="text-align:center">Berlaku 1–2 jam (simulasi)</p>
    <table>
      <tr><td>Harga kesepakatan</td><td>${rp(b.p)}</td></tr>
      <tr><td>Biaya layanan (8%)</td><td>${rp(fee)}</td></tr>
      <tr><th>Total</th><th>${rp(b.p+fee)}</th></tr>
    </table>
    <div class="row" style="margin-top:16px">
      <button class="btn btn--outline" onclick="modal();render()">Tutup</button>
      <button class="btn" onclick="paid(${id})">Simulasikan sudah bayar</button>
    </div>`);
  render();
}

function paid(id) {
  const t = T(id);
  t.st = 2;
  t.code  = rc();
  t.code2 = rc();
  modal();
  toast('Dana tertahan di escrow · Terjadwal · Alamat terbuka');
  addNotif(`Pembayaran "${t.t}" berhasil. Dana tertahan di escrow`);
  render();
}

function simPick(id) {
  const t = T(id);
  t.pick = {n: S.u.name, p: t.mine};
  t.agree = t.mine;
  t.st = 1;
  toast('Pemberi tugas memilih Anda · menunggu pembayaran');
  addNotif(`Pemberi tugas memilih kamu untuk "${t.t}". Menunggu pembayaran`);
  render();
}

function simPay(id) {
  const t = T(id);
  t.st = 2;
  t.code  = rc();
  t.code2 = rc();
  toast('Pembayaran terkonfirmasi · Alamat terbuka');
  addNotif(`Pembayaran "${t.t}" diterima, dana tertahan. ${t.on?'Mulai kerjakan, brief ada di chat':'Alamat lengkap sudah terbuka'}`);
  render();
}

function checkin(id) {
  const t = T(id), pn = t.own === 'me' ? t.pick.n : 'Rina P.';
  t.st = 3;
  render();
  modal(`
    <h2 class="modal__title">Check-in: cocokkan wajah</h2>
    <p class="text-muted text-sm">Kedua pihak sudah di lokasi (GPS ≤ 100 m). Bertemu di luar dulu sebelum masuk.</p>
    <div style="text-align:center;margin:16px 0">
      ${av(80)}<br>
      <strong style="display:block;margin:6px 0">${pn}</strong>
      <span class="text-muted text-sm">Foto terverifikasi pihak lawan</span>
    </div>
    <p style="text-align:center">Apakah orang di depan Anda sesuai foto ini?</p>
    <p style="text-align:center;margin-bottom:12px">
      <a style="cursor:pointer;text-decoration:underline;font-size:13px" onclick="chat(${id})">Belum ketemu? Chat ${pn}</a>
    </p>
    <div class="row">
      <button class="btn btn--outline" onclick="face(${id},0)">Tidak sesuai</button>
      <button class="btn" onclick="face(${id},1)">Sesuai</button>
    </div>`);
}

function face(id, ok) {
  const t = T(id);
  if (!ok) { t.st = 2; modal(); render(); return toast('Tugas dibatalkan tanpa penalti; kasus ditinjau moderator'); }
  codeStep(id, 'in');
}

function codeStep(id, k) {
  const t = T(id), pn = t.own === 'me' ? t.pick.n : 'Rina P.';
  t[k+'a'] = t[k+'a'] || rc();
  t[k+'b'] = t[k+'b'] || rc();
  modal(`
    <h2 class="modal__title">${k==='in'?'Check-in':'Check-out'}: saling masukkan kode</h2>
    <p class="text-muted text-sm">Masukkan kode yang tampil di HP ${pn}. Kode berubah berkala, hanya sekali pakai. Maks. 3 percobaan.</p>
    <div class="card" style="text-align:center;margin:12px 0">
      <div class="text-muted text-sm">HP Anda</div>
      <div class="code-display">${t[k+'a']}</div>
    </div>
    <div class="sim-panel">
      <strong>HP ${pn} (simulasi)</strong>
      <div class="code-display" style="font-size:24px">${t[k+'b']}</div>
    </div>
    <div class="field-wrap" style="margin-top:14px">
      <label class="field-label">Kode dari ${pn}</label>
      <input class="field w-full" id="cd" inputmode="numeric" maxlength="4" placeholder="4 digit"
        oninput="this.value=this.value.replace(/\\D/g,'')" style="font-size:24px;text-align:center;letter-spacing:6px">
    </div>
    <div class="row">
      <span></span>
      <button class="btn" onclick="onCode(${id},'${k}')">${k==='in'?'Mulai tugas':'Selesaikan check-out'}</button>
    </div>`);
}

function onCode(id, k) {
  const t = T(id);
  if ($('#cd').value !== t[k+'b']) {
    t.tr = (t.tr||0) + 1;
    return toast(t.tr >= 3 ? '3 kali salah: hubungi moderator (simulasi)' : 'Kode salah, coba lagi');
  }
  t.tr = 0;
  modal();
  if (k === 'in') {
    t.st = 4;
    t.ck = t.cl.map(() => 0);
    t.pf = t.cl.map(() => []);
    toast('Tugas dimulai. SOS dan ping keselamatan aktif');
  } else {
    t.st = 5;
    toast('Check-out berhasil. Menunggu konfirmasi pemberi tugas');
  }
  render();
}

function startOn(id) {
  const t = T(id);
  t.st = 4;
  t.ck = t.cl.map(() => 0);
  t.pf = t.cl.map(() => []);
  toast('Pengerjaan dimulai. SOS tersedia lewat tombol di halaman Tugas Saya');
  render();
}

function finish(id) {
  const t = T(id);
  if (t.ck.includes(0)) return toast(`Lengkapi ${t.on?'berkas':'foto'} untuk semua butir checklist`);
  const nEv = (t.pf||[]).reduce((a,b)=>a+b.length,0);
  modal(`
    <h2 class="modal__title">${t.on?'Kirim hasil pekerjaan':'Tugas selesai'}</h2>
    <p class="text-muted">${t.cl.length} butir checklist dengan ${nEv} ${t.on?'berkas':'foto'} bukti akan dilihat pemberi tugas.${t.on?'':' Lanjutkan dengan check-out memakai kode.'}</p>
    <div class="row" style="margin-top:14px">
      <button class="btn btn--outline" onclick="modal()">Kembali</button>
      <button class="btn" onclick="${t.on?`finishOn(${id})`:`codeStep(${id},'out')`}">${t.on?'Kirim hasil':'Lanjut check-out'}</button>
    </div>`);
}

function finishOn(id) {
  const t = T(id);
  t.st = 5;
  modal();
  toast('Hasil terkirim. Menunggu konfirmasi pemberi tugas');
  render();
}

function confirmT(id) {
  const t = T(id);
  t.st = 6;
  if (t.own !== 'me') S.earn.unshift({t: t.t, amt: t.agree, s: 'Dicairkan'});
  toast('Dana dicairkan ke rekening terverifikasi pekerja');
  addNotif(t.own==='me'?`Tugas "${t.t}" selesai. Beri rating untuk pekerja`:`Dana ${rp(t.agree)} dari "${t.t}" dicairkan ke rekening`);
  render();
}

function tip(id, k) {
  if (k === 'c') {
    const v = +($('#tc')?.value||0);
    if (!(v >= 1000)) return toast('Masukkan nominal minimal Rp1.000');
    return payTip(id, v);
  }
  if (k) return payTip(id, k);
  modal(`
    <h2 class="modal__title">Beri tip</h2>
    <p class="text-muted text-sm">Tip diterima penuh oleh pekerja. Pilih nominal atau isi sendiri.</p>
    <div class="flex gap-2" style="flex-wrap:wrap;margin-bottom:14px">
      ${[5000,10000,20000,50000].map(v => `<button class="btn btn--sm btn--outline" onclick="tip(${id},${v})">${rp(v)}</button>`).join('')}
    </div>
    <div class="field-wrap">
      <label class="field-label">Nominal lain (Rp)</label>
      <input class="field w-full" id="tc" type="text" inputmode="numeric" placeholder="mis. 15000"
        oninput="validateNumericField(this)">
    </div>
    <div class="row">
      <button class="btn btn--outline" onclick="modal()">Batal</button>
      <button class="btn" onclick="tip(${id},'c')">Bayar tip lewat QRIS</button>
    </div>`);
}

function payTip(id, v) {
  T(id).tip = v;
  modal();
  toast('Tip ' + rp(v) + ' dibayar via QRIS');
  render();
}

function simTip(id) {
  const t = T(id);
  t.tip = 10000;
  const e = S.earn.find(x => x.t === t.t);
  if (e) e.tip = 10000;
  toast('Pemberi tugas memberi tip ' + rp(10000));
  addNotif('Kamu menerima tip ' + rp(10000), 'earn');
  render();
}

/* ── Evidence per checklist item ───────────────────────── */
function evid(t, editable) {
  t.pf = t.pf || t.cl.map(() => []);
  return t.cl.map((c, i) => {
    const f = t.pf[i] || [];
    return `<div style="padding:9px 0;border-bottom:1px solid var(--bd)">
      <div class="row" style="margin:0">
        <span>${f.length ? ic('check',14)+' ' : ''}${esc(c)}</span>
        ${editable ? `<button class="btn btn--sm ${f.length?'btn--outline':''}" onclick="addEv(${t.id},${i})">
          ${f.length ? 'Tambah' : (t.on ? 'Unggah berkas' : 'Ambil foto')}
        </button>` : ''}
      </div>
      ${f.length ? `<div class="flex gap-2" style="flex-wrap:wrap;margin-top:6px">
        ${f.map(x=>`<div style="text-align:center;font-size:10px;color:var(--mut)">
          <div style="width:60px;height:44px;background:#F3F4F6;border-radius:6px;display:grid;place-items:center;color:var(--tx)">${ic(t.on?'clip':'cam',16)}</div>
          <span>${x}</span>
        </div>`).join('')}
      </div>` : `<span class="text-muted text-xs">Belum ada ${t.on?'berkas':'foto'}</span>`}
    </div>`;
  }).join('');
}

function addEv(id, i) {
  const t = T(id);
  t.pf = t.pf || t.cl.map(() => []);
  t.pf[i].push(t.on ? 'berkas-'+(t.pf[i].length+1) : nowT());
  t.ck[i] = 1;
  render();
}

function simDone(id) {
  const t = T(id);
  t.ck = t.cl.map(() => 1);
  t.pf = t.cl.map(() => t.on ? ['berkas-1'] : [nowT(), nowT()]);
  render();
}

function simDoneOn(id) {
  simDone(id);
  T(id).st = 5;
  toast('Pekerja mengirim hasil');
  addNotif(`${pnOf(T(id))} mengirim hasil "${T(id).t}". Silakan periksa`);
  render();
}

/* ── SOS ───────────────────────────────────────────────── */
function sosOpen(id) {
  modal(`
    <h2 class="modal__title" style="color:var(--red)">SOS Terkirim</h2>
    <p class="text-muted">Lokasi Anda dikirim ke moderator dan tim keamanan Nyambi.</p>
    <div class="steps">
      <div class="step step--done">Terkirim</div>
      <div class="step step--active">Moderator menghubungi</div>
      <div class="step">Tindak lanjut</div>
    </div>
    <p class="text-muted text-sm" style="margin:12px 0 8px">Pilih kondisi Anda saat ini:</p>
    <div style="display:grid;gap:8px">
      <button class="btn" onclick="sosRes(${id},'aman')">Saya sudah aman, lanjutkan tugas</button>
      <button class="btn btn--outline" onclick="sosRes(${id},'bantuan')">Saya butuh bantuan</button>
      <button class="btn btn--outline" onclick="sosRes(${id},'keluar')">Akhiri tugas dan keluar dari lokasi</button>
    </div>`);
}

function sosRes(id, r) {
  if (r === 'aman') { modal(); return toast('Dicatat: Anda aman. Moderator tetap memantau tugas ini'); }
  if (r === 'bantuan') {
    return modal(`
      <h2 class="modal__title" style="color:var(--red)">Segera ke tempat aman</h2>
      <p class="text-muted">Moderator menyimpan lokasi dan riwayat chat sebagai bukti. Jika dalam bahaya, hubungi layanan darurat.</p>
      <div class="row" style="margin-top:14px">
        <a class="btn btn--outline" href="tel:112">Telepon 112</a>
        <button class="btn btn--danger" onclick="stopDo(${id},'Keselamatan (SOS)')">Akhiri tugas dan keluar</button>
      </div>`);
  }
  stopDo(id, 'Keselamatan (SOS)');
}

const STOP_REASONS_L = ['Permintaan di luar kewajaran atau tidak aman','Tugas berbeda dari deskripsi','Lokasi atau suasana tidak aman','Keadaan darurat pribadi'];
const STOP_REASONS_D = ['Permintaan di luar kewajaran atau terlarang','Tugas berbeda dari deskripsi','Berkas atau data tidak bisa diakses','Keadaan darurat pribadi'];

function stopOpen(id) {
  const t = T(id);
  const reasons = t.on ? STOP_REASONS_D : STOP_REASONS_L;
  modal(`
    <h2 class="modal__title">Hentikan tugas</h2>
    <p class="text-muted text-sm">Tanpa penalti. Upah dibayar proporsional sesuai butir checklist selesai, sisa dikembalikan ke pemberi tugas.</p>
    <div class="field-wrap">
      <label class="field-label">Alasan</label>
      <select class="field w-full" id="sr">
        ${reasons.map(x=>`<option>${x}</option>`).join('')}
      </select>
    </div>
    <div class="field-wrap">
      <label class="field-label">Keterangan (opsional)</label>
      <textarea class="field w-full" rows="2" placeholder="Tambahan penjelasan"></textarea>
    </div>
    <div class="row" style="margin-top:14px">
      <button class="btn btn--outline" onclick="modal()">Batal</button>
      <button class="btn btn--danger" onclick="stopDo(${id},$('#sr').value)">Hentikan tugas</button>
    </div>`);
}

function stopDo(id, why) {
  const t = T(id), done = (t.ck||[]).filter(Boolean).length, tot = (t.cl||[]).length||1;
  const min = /Keselamatan|berbeda|tidak aman|luar kewajaran/.test(why) ? .3 : 0;
  const pct = Math.max(done/tot, min);
  const pay = Math.round(t.agree * pct / 1000) * 1000;
  t.stop = {why, pay, pct: Math.round(pct*100)};
  if (t.own !== 'me') S.earn.unshift({t: t.t, amt: pay, s: 'Dicairkan (proporsional)'});
  modal();
  toast('Tugas dihentikan. Laporan tercatat otomatis');
  render();
}

/* ── Revision ──────────────────────────────────────────── */
function revModal(id) {
  const t = T(id);
  modal(`
    <h2 class="modal__title">Minta revisi</h2>
    <p class="text-muted text-sm">Pilih butir yang perlu diperbaiki. Pekerja mengunggah perbaikan langsung di aplikasi.</p>
    <div class="ck-list" style="margin:10px 0">
      ${t.cl.map((c,i)=>`<label><input type="checkbox" class="rvi" value="${i}" style="accent-color:var(--navy)"> ${esc(c)}</label>`).join('')}
    </div>
    <div class="field-wrap">
      <label class="field-label">Catatan untuk pekerja</label>
      <textarea class="field w-full" id="rvn" rows="3" placeholder="mis. Foto kurang jelas, mohon ulang dengan pencahayaan lebih terang"></textarea>
    </div>
    <div class="row" style="margin-top:14px">
      <button class="btn btn--outline" onclick="modal()">Batal</button>
      <button class="btn" onclick="sendRev(${id})">Kirim permintaan</button>
    </div>`);
}

function sendRev(id) {
  const t = T(id);
  const items = [...$$('.rvi:checked')].map(x => +x.value);
  const note = $('#rvn')?.value.trim();
  if (!items.length) return toast('Pilih minimal satu butir');
  if (!note) return toast('Tulis catatan revisi');
  t.rvn = {n:(t.rvn?t.rvn.n:0)+1, note, items, sent:false, up:{}};
  modal();
  toast('Permintaan revisi dikirim ke pekerja');
  addNotif(`Pemberi tugas meminta revisi untuk "${t.t}". Unggah perbaikan di Tugas Saya`);
  render();
}

function addRevEv(id, i) {
  const t = T(id), r = t.rvn;
  if ($('#rvr')) r.msg = $('#rvr').value;
  r.up[i] = (r.up[i]||0) + 1;
  t.pf = t.pf || t.cl.map(()=>[]);
  t.pf[i].push((t.on?'revisi ':'foto revisi ')+nowT());
  render();
}

function sendRevision(id) {
  const t = T(id), r = t.rvn;
  if (!r.items.every(i=>r.up[i])) return toast('Unggah '+(t.on?'berkas':'foto')+' untuk semua butir revisi');
  r.sent = true;
  toast('Revisi terkirim. Pemberi tugas diberi tahu');
  addNotif(`${pnOf(t)} mengunggah revisi untuk "${t.t}". Silakan periksa`);
  render();
}

function simRev(id) {
  const t = T(id), r = t.rvn;
  t.pf = t.pf || t.cl.map(()=>[]);
  r.items.forEach(i => { r.up[i]=1; t.pf[i].push('revisi '+nowT()); });
  r.sent = true;
  render();
  addNotif(`${pnOf(t)} mengunggah revisi untuk "${t.t}". Silakan periksa`);
}

function simReq(id) {
  const t = T(id);
  t.rvn = {n:(t.rvn?t.rvn.n:0)+1, note:'Bukti pada butir pertama kurang jelas. Mohon diunggah ulang.', items:[0], sent:false, up:{}};
  render();
  addNotif(`Pemberi tugas meminta revisi untuk "${t.t}". Unggah perbaikan di Tugas Saya`);
}

/* ── Rating ────────────────────────────────────────────── */
function rateModal(id, k) {
  if (k) S.rs = k;
  S.rs = S.rs || 5;
  const c = $('#rc') ? $('#rc').value : '';
  modal(`
    <h2 class="modal__title">Beri penilaian</h2>
    <div class="flex gap-2" style="margin:12px 0">
      ${[1,2,3,4,5].map(i=>`<button class="star-btn ${i<=S.rs?'active':''}" onclick="rateModal(${id},${i})">${ic('star',20)}</button>`).join('')}
    </div>
    <div class="field-wrap">
      <label class="field-label">Ulasan singkat (ketepatan waktu, kesesuaian tugas, komunikasi, keamanan)</label>
      <textarea class="field w-full" id="rc" rows="3">${c}</textarea>
    </div>
    <p class="text-muted text-xs">Penilaian tayang serentak setelah kedua pihak menilai.</p>
    <div class="row" style="margin-top:14px">
      <button class="btn btn--outline" onclick="modal()">Batal</button>
      <button class="btn" onclick="rateSend(${id})">Kirim penilaian</button>
    </div>`);
}

function rateSend(id) {
  const t = T(id);
  t.rt = {s: S.rs||5, c: ($('#rc')?.value.trim()||'Tanpa ulasan').replace(/</g,'&lt;')};
  S.rs = 0;
  modal();
  toast('Penilaian terkirim');
  render();
  setTimeout(() => {
    t.rv = {s:5, c:'Terima kasih, semuanya berjalan lancar.'};
    render();
    toast('Penilaian pihak lain sudah tayang');
  }, 1500);
}

/* ── Chat ──────────────────────────────────────────────── */
const pnOf = t => t.own === 'me' ? (t.pick && t.pick.n) : 'Rina P.';

function chat(id) {
  const t = T(id), pn = pnOf(t), addr = 'Jl. Contoh No. 12, ' + t.area;
  t.msgs = t.msgs || [{me:0, x: t.on
    ? `Halo, saya ${pn}. Brief dan berkas saya kirim lewat chat ini ya.`
    : `Halo, saya ${pn}. Alamat lengkap: ${addr}. Kabari ya kalau sudah dekat.`}];

  const chips = t.on
    ? ['Brief kurang jelas','Berkas belum bisa dibuka','Saya sudah mulai mengerjakan']
    : ['Alamat tepatnya di mana?','Saya sudah dekat','Kirim titik lokasi','Saya terlambat 10 menit'];

  modal(`
    <h2 class="modal__title">Chat dengan ${pn}</h2>
    <p class="text-muted text-xs" style="margin:0 0 8px">${esc(t.t)}. Chat tersedia sampai 7 hari setelah tugas selesai. Nomor HP tidak dibagikan.</p>
    <div class="chat-box" id="cm">${t.msgs.map(m=>`<div class="bubble ${m.me?'mine':''}">${m.x}</div>`).join('')}</div>
    <div class="flex gap-2" style="flex-wrap:wrap;margin-bottom:8px">
      ${chips.map(c=>`<button class="day-btn" style="padding:4px 10px;font-size:12px" onclick="chatSend(${id},'${c}')">${c}</button>`).join('')}
    </div>
    <div class="row">
      <input class="field" id="ci" placeholder="Tulis pesan" style="flex:1" onkeydown="if(event.key==='Enter'){event.preventDefault();chatSend(${id})}">
      <button class="btn btn--sm" onclick="chatSend(${id})">Kirim</button>
    </div>`);
  const c = $('#cm');
  if (c) c.scrollTop = c.scrollHeight;
}

function chatSend(id, pre) {
  const t = T(id), addr = 'Jl. Contoh No. 12, ' + t.area;
  const v = (pre || $('#ci')?.value || '').trim();
  if (!v) return;
  if (/\d{8,}|transfer|rekening|\bwa\b|whatsapp/i.test(v))
    toast('⚠️ Jangan bertukar nomor atau bayar di luar aplikasi');
  t.msgs.push({me:1, x: v.replace(/</g,'&lt;')});
  chat(id);
  const r = /alamat/i.test(v) ? `Alamatnya ${addr}, pagar hijau.`
    : /lokasi/i.test(v) ? `Titik: ${addr}.`
    : /dekat|terlambat/i.test(v) ? 'Oke, saya tunggu ya.'
    : /berkas|brief/i.test(v) ? 'Saya kirim ulang berkasnya sekarang.'
    : 'Baik, siap!';
  setTimeout(() => { t.msgs.push({me:0, x:r}); if ($('#cm')) chat(id); }, 1200);
}

function chatTasks() {
  return S.tasks.filter(t => t.pick && t.st >= 1 && (t.own==='me'||t.mine) && !t.stop);
}

function chatList() {
  if (!S.u) return login();
  const l = chatTasks();
  if (!l.length) return modal(`
    <h2 class="modal__title">Chat</h2>
    <p class="text-muted">Belum ada percakapan. Chat dibuka setelah penawaran dipilih. Nomor HP tidak dibagikan.</p>
    <div class="row" style="margin-top:14px"><span></span><button class="btn" onclick="modal()">Mengerti</button></div>`);
  if (l.length === 1) return chat(l[0].id);
  modal(`
    <h2 class="modal__title">Chat tugas</h2>
    ${l.map(t=>`<div class="bid-row"><span><strong>${pnOf(t)}</strong><br><span class="text-muted text-xs">${esc(t.t)}</span></span><button class="btn btn--sm" onclick="chat(${t.id})">Buka</button></div>`).join('')}
    <div class="row" style="margin-top:14px"><span></span><button class="btn btn--outline" onclick="modal()">Tutup</button></div>`);
}

/* ── Notifications ─────────────────────────────────────── */
function addNotif(x, v) {
  if (!S.u) return;
  S.nf.unshift({x, v: v||'my', t: nowT(), r: 0});
  renderNav();
}

function nfKind(x) {
  if (/revisi/i.test(x))               return ['Revisi','clip'];
  if (/penawaran|memilih/i.test(x))    return ['Penawaran','star'];
  if (/pembayaran|dana|tip/i.test(x))  return ['Pembayaran','lock'];
  if (/verifikasi|selamat/i.test(x))   return ['Akun','id'];
  return ['Tugas','check'];
}

function notifOpen() {
  if (!S.u) return;
  const n0 = S.nf.filter(n=>!n.r).length;
  modal(`
    <div class="row" style="margin-bottom:12px">
      <h2 class="modal__title" style="margin:0">Notifikasi</h2>
      ${n0 ? `<span class="tag tag--yel">${n0} baru</span>` : ''}
    </div>
    ${S.nf.length ? `<div>${S.nf.map(n=>{const k=nfKind(n.x);return `
      <div class="notif-item ${n.r?'':'unread'}" onclick="modal();nav('${n.v}')">
        <div class="notif-icon">${ic(k[1],18)}</div>
        <div style="flex:1">
          <div class="row" style="margin:0"><strong style="font-size:13px">${k[0]}</strong><small class="text-muted">${n.t}</small></div>
          <div class="text-muted text-sm" style="margin-top:2px">${n.x}</div>
        </div>
        ${n.r ? '' : '<div class="notif-dot"></div>'}
      </div>`}).join('')}</div>` : `<div style="text-align:center;padding:32px 0;color:var(--mut)">${ic('bell',36)}<br><strong>Belum ada notifikasi</strong><br><span class="text-sm">Kabar penawaran dan pembayaran akan muncul di sini.</span></div>`}
    <div class="row" style="margin-top:14px"><span></span><button class="btn" onclick="modal()">Tutup</button></div>`);
  S.nf.forEach(n => n.r = 1);
  renderNav();
}

/* ── Info modals ───────────────────────────────────────── */
function info(k) {
  modal(`
    <h2 class="modal__title">${k}</h2>
    <p class="text-muted">${INFO[k] || ''}</p>
    <div class="row" style="margin-top:14px"><span></span><button class="btn" onclick="modal()">Tutup</button></div>`);
}

/* ── Profile modal (view other worker) ─────────────────── */
function profModal(n, id, i) {
  const p = PR[n], b = T(id).bids[i];
  if (!p) return;
  modal(`
    ${profHead(n, p.h, b.r, b.k, true)}
    <p style="font-size:14px;margin:10px 0">${p.b}</p>
    ${profSecs(p, p.hist, false)}
    <div class="row" style="margin-top:14px">
      <button class="btn btn--outline" onclick="modal()">Tutup</button>
      <button class="btn" onclick="modal();pay(${id},${i})">Pilih penawaran ini</button>
    </div>`);
}

/* ============================================================
   PROFILE PAGE HELPERS
   ============================================================ */
function profHead(n, h, rt, k, plus) {
  return `<div class="profile-head" style="margin-bottom:12px">
    ${av(64)}
    <div>
      <h3 style="margin:0">${esc(n)} ${plus ? `<span class="tag tag--yel">${ic('check',12)} Terverifikasi</span>` : ''}</h3>
      <p class="text-muted text-sm" style="margin:2px 0">${esc(h||'Belum ada ringkasan')}</p>
      <p class="text-muted text-sm" style="margin:0">${rt?ic('star',12)+' '+rt+' · ':''}${k} tugas selesai</p>
    </div>
  </div>`;
}

function profSecs(p, hist, editable) {
  const sec = (title, body, addFn) => `
    <div class="card" style="margin-top:14px">
      <div class="row" style="margin:0 0 8px">
        <strong>${title}</strong>
        ${editable && addFn ? `<button class="btn btn--sm btn--outline" onclick="${addFn}">Tambah</button>` : ''}
      </div>
      ${body}
    </div>`;

  const rm = (k, i) => editable ? ` <a style="cursor:pointer;font-size:12px;text-decoration:underline;color:var(--red)" onclick="rmItem('${k}',${i})">hapus</a>` : '';

  const skills = p.sk.length
    ? (editable
        ? p.sk.map((x,i)=>`<span class="tag">${esc(x)} ${rm('sk',i)}</span>`).join('')
          + `<div class="flex gap-2" style="margin-top:8px"><input class="field" id="ns" placeholder="mis. Fotografi produk" style="flex:1"><button class="btn btn--sm" onclick="addSkill()">Tambah</button></div>`
        : p.sk.map(x=>`<span class="tag">${esc(x)}</span>`).join(''))
    : '<span class="text-muted text-sm">Belum ada.</span>';

  const exps = p.ex.length
    ? p.ex.map((e,i)=>`<div style="padding:8px 0;border-bottom:1px solid var(--bd)"><strong>${esc(e.r)}</strong>${rm('ex',i)}<div class="text-muted text-sm">${esc(e.o)} · ${esc(e.p)}</div><div style="font-size:14px">${esc(e.d)}</div></div>`).join('')
    : '<span class="text-muted text-sm">Belum ada.</span>';

  const porto = p.po.length
    ? `<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(160px,1fr))">${p.po.map((x,i)=>`<div class="card" style="padding:10px"><div style="height:60px;background:#F3F4F6;border-radius:8px;display:grid;place-items:center;color:var(--tx);margin-bottom:6px">${ic('cam',22)}</div><strong style="font-size:13px">${esc(x.t)}</strong>${rm('po',i)}<div class="text-muted text-xs">${esc(x.d)}</div></div>`).join('')}</div>`
    : '<span class="text-muted text-sm">Belum ada.</span>';

  const certs = p.ce.length
    ? p.ce.map((c,i)=>`<div style="padding:4px 0">${esc(c)}${rm('ce',i)}</div>`).join('')
    : '<span class="text-muted text-sm">Belum ada.</span>';

  const history = hist && hist.length
    ? hist.map(h=>`<div style="padding:7px 0;border-bottom:1px solid var(--bd)"><strong>${esc(h.t)}</strong> <span class="tag">${h.cat}</span> ${h.r ? stars(h.r) : '<span class="text-muted text-sm">menunggu penilaian</span>'}</div>`).join('')
    : '<span class="text-muted text-sm">Belum ada.</span>';

  return sec('Keahlian', skills)
    + sec('Pengalaman', exps, editable && "addItem('ex')")
    + sec('Portofolio', porto, editable && "addItem('po')")
    + sec('Sertifikat & pelatihan', certs, editable && "addItem('ce')")
    + sec('Riwayat tugas di Nyambi', history);
}

function addSkill() {
  const v = esc($('#ns')?.value.trim()||'');
  if (!v) return;
  if (!S.prof.sk.includes(v)) S.prof.sk.push(v);
  render();
}

function rmItem(k, i) {
  S.prof[k].splice(i, 1);
  render();
}

const IF = {
  ex:[['r','Posisi / peran'],['o','Tempat / proyek'],['p','Periode (mis. 2024–2025)'],['d','Deskripsi singkat']],
  po:[['t','Judul hasil kerja'],['d','Deskripsi']],
  ce:[['t','Nama sertifikat / pelatihan']],
};

function addItem(k) {
  S.upl = 0;
  modal(`
    <h2 class="modal__title">Tambah ${{ex:'pengalaman',po:'portofolio',ce:'sertifikat'}[k]}</h2>
    ${IF[k].map(f=>`<div class="field-wrap"><label class="field-label">${f[1]}</label><input class="field w-full" id="if_${f[0]}"></div>`).join('')}
    ${k==='po'?`<div class="field-wrap"><label class="field-label">Foto atau berkas hasil (simulasi)</label><button class="btn btn--sm btn--outline" onclick="S.upl=1;this.textContent='Berkas terunggah'">Unggah berkas</button></div>`:''}
    <div class="row" style="margin-top:14px">
      <button class="btn btn--outline" onclick="modal()">Batal</button>
      <button class="btn" onclick="saveItem('${k}')">Simpan</button>
    </div>`);
}

function saveItem(k) {
  const o = {};
  IF[k].forEach(f => o[f[0]] = esc($('#if_'+f[0])?.value.trim()||''));
  if (!o[IF[k][0][0]]) return toast('Isi kolom pertama dulu');
  if (k === 'ce') S.prof.ce.push(o.t);
  else S.prof[k].push(o);
  modal();
  toast('Tersimpan di profil');
  render();
}

/* ============================================================
   RENDERING FUNCTIONS
   ============================================================ */

/* ── Task card (list view) ─────────────────────────────── */
function taskCards() {
  const g = S.u && S.m === 'G';
  let list = S.tasks.filter(t =>
    t.own !== 'me' &&
    t.d === S.day &&
    (!S.jt || (S.jt === 'D') === !!t.on) &&
    (!S.cat || t.cat === S.cat) &&
    (!S.q || (t.t + t.area + t.cat).toLowerCase().includes(S.q.toLowerCase()))
  );

  if (!list.length)
    return '<div class="card" style="text-align:center;padding:28px">Belum ada tugas untuk filter ini. Coba hari atau kategori lain.</div>';

  return list.map(t => `
    <div class="card card--task">
      <div class="flex gap-2" style="flex-wrap:wrap;margin-bottom:6px">
        <span class="tag ${t.on?'tag--green':''}">${t.on?'Daring':'Luring'}</span>
        <span class="tag">${catL(t)}</span>
      </div>
      <h3 style="margin:4px 0 2px;font-size:16px">${esc(t.t)}</h3>
      <p class="desc-clamp">${esc(t.desc)}</p>
      <p class="text-muted text-sm" style="margin:4px 0">
        ${t.on ? ic('clip',14)+' Dari mana saja' : ic('pin',14)+' '+esc(t.area)+(S.u?'':' (area umum)')}
        · ${ic('clock',14)} ${t.time}
      </p>
      <p class="text-muted text-sm" style="margin:3px 0">${t.bids.length} penawaran · ${t.mode}</p>
      <p class="text-muted text-sm" style="margin:3px 0">${rqTag(t)}</p>
      <div class="row" style="margin-top:12px">
        <span class="price">${rp(t.price)}</span>
        <span>
          <button class="btn btn--sm btn--outline" onclick="detail(${t.id})">Detail</button>
          ${g ? '' : `<button class="btn btn--sm" onclick="${t.mine?`go('my')`:`bidModal(${t.id})`}" style="margin-left:6px">${t.mine ? 'Lihat penawaran' : t.mode===HT ? 'Ambil tugas' : 'Tawar'}</button>`}
        </span>
      </div>
    </div>`).join('');
}

/* ── Task detail modal ─────────────────────────────────── */
function detail(id) {
  const t = T(id), r = t.rq, on = t.on, g = S.u && S.m === 'G';
  modal(`
    <div class="flex gap-2" style="flex-wrap:wrap;margin-bottom:8px">
      <span class="tag ${on?'tag--green':''}">${on?'Daring':'Luring'}</span>
      <span class="tag">${catL(t)}</span>
      <span class="tag">${t.mode}</span>
    </div>
    <h2 class="modal__title" style="font-size:18px">${esc(t.t)}</h2>
    <div class="kv-grid" style="margin-bottom:10px">
      <div class="kv">${ic('clock',16)}<div><small>Jadwal</small><b>${DN[t.d]} · ${t.time}</b></div></div>
      <div class="kv">${ic(on?'clip':'pin',16)}<div><small>Lokasi</small><b>${on?'Dari mana saja':esc(t.area)}</b></div></div>
    </div>
    <p class="text-muted text-xs" style="margin:0 0 10px">${on?'Tidak ada check-in lokasi. Bukti berupa berkas hasil.':'Alamat lengkap terbuka setelah penawaran diterima dan dibayar.'}</p>
    <div class="price-row"><span>${t.mode===HT?'Harga tetap':'Anggaran pemberi tugas'}</span><b>${rp(t.price)}</b></div>
    <h4 style="font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--mut);margin:14px 0 6px">Deskripsi tugas</h4>
    <p style="font-size:14px;margin:0 0 10px;line-height:1.6">${esc(t.desc)}</p>
    <h4 style="font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--mut);margin:0 0 6px">Yang akan dikerjakan</h4>
    <ul class="cl-list" style="margin-bottom:10px">${t.cl.map(c=>`<li>${ic('check',16)}<span>${esc(c)}</span></li>`).join('')}</ul>
    <h4 style="font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--mut);margin:0 0 6px">Klasifikasi pekerja</h4>
    ${rqHtml(t)}
    <h4 style="font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--mut);margin:0 0 6px">Pemberi tugas</h4>
    ${S.u
      ? `<div class="owner-row">${av(40)}<div><strong>Rina P.</strong><small>${ic('star',12)} 4.8 · 12 tugas · bayar tepat waktu 100%</small></div></div>`
      : '<p class="text-muted text-sm" style="margin:0">Masuk untuk melihat profil pemberi tugas.</p>'}
    <div class="row" style="margin-top:18px">
      <button class="btn btn--outline" onclick="modal()">Tutup</button>
      ${g ? '' : `<button class="btn" onclick="modal();bidModal(${id})">${t.mode===HT?'Ambil tugas':'Ajukan penawaran'}</button>`}
    </div>`);
}

/* ── Task flow card (my tasks) ─────────────────────────── */
function flowCard(t) {
  const own = t.own === 'me', id = t.id, on = !!t.on, pn = pnOf(t)||'—', ck = t.ck||[];

  // Status steps
  let L, idx;
  if (t.stop) {
    L = ['Ditinjau', ...(on ? FLOW_D.slice(1,4) : FLOW_L.slice(1,5)), 'Dihentikan'];
    idx = L.length - 1;
  } else {
    L = ['Ditinjau', ...(on ? FLOW_D.slice(1) : FLOW_L.slice(1))];
    idx = t.rev ? 0 : (on ? {0:1,1:2,2:3,3:3,4:4,5:5,6:6}[t.st] : t.st + 1);
  }

  const stepHtml = L.map((s, i) =>
    `<div class="step ${i < idx ? 'step--done' : i === idx ? 'step--active' : ''}">${s}</div>`
  ).join('');

  const nEv = (t.pf||[]).reduce((a,b)=>a+b.length, 0);
  const evd = nEv ? `<details style="margin-top:8px"><summary>${on?'Berkas hasil':'Bukti foto'} per butir (${nEv})</summary>${evid(t,false)}</details>` : '';

  let act = '';

  if (t.stop) {
    act = `<div style="margin-top:10px">
      <p><strong>Tugas dihentikan</strong> · ${esc(t.stop.why)}</p>
      <ul class="text-muted text-sm" style="padding-left:20px;line-height:1.8">
        <li>Upah proporsional ${t.stop.pct}% (${rp(t.stop.pay)}) dibayar ke pekerja.</li>
        <li>Sisa ${rp(t.agree-t.stop.pay)} dikembalikan ke pemberi tugas.</li>
        <li>Laporan otomatis masuk ke moderator, peninjauan ≤ 24 jam.</li>
      </ul>
      ${evd}
      <button class="btn btn--sm" onclick="${own?"post()":"go('tasks')"}">${own?'Pasang tugas lain':'Cari tugas lain'}</button>
    </div>`;
  } else if (own) {
    if (t.rev)
      act = `<p class="text-muted text-sm">${ic('lock',14)} Tugas ditinjau dahulu oleh moderator (estimasi ≤ 24 jam).</p>
        <div class="sim-panel"><strong>Simulasi sisi moderator</strong><br><button class="btn btn--sm btn--outline" style="margin-top:6px" onclick="approve(${id})">Moderator meloloskan tugas</button></div>`;
    else if (t.st === 0)
      act = `<strong>Penawaran masuk (${t.bids.length})</strong>
        <p class="text-muted text-sm" style="margin:4px 0">Harga tertutup bagi pekerja lain. Lihat profil lalu pilih yang paling sesuai.</p>
        ${t.bids.map((b,i)=>`<div class="bid-row"><span><strong>${b.n}</strong> ${ic('star',12)} ${b.r} · ${b.k} tugas<br>${rp(b.p)}<br>${(PR[b.n]?PR[b.n].sk:[]).slice(0,3).map(x=>`<span class="tag">${x}</span>`).join('')}</span><div class="flex gap-2"><button class="btn btn--sm btn--outline" onclick="profModal('${b.n}',${id},${i})">Lihat profil</button><button class="btn btn--sm" onclick="pay(${id},${i})">Pilih</button></div></div>`).join('')}`;
    else if (t.st === 1)
      act = `<button class="btn" onclick="pay(${id},${t.bids.indexOf(t.pick)})">Tampilkan QRIS</button>`;
    else if (t.st === 2)
      act = `<p class="text-muted text-sm">Dana tertahan. ${on?'Pekerjaan daring: tidak perlu bertemu.':'Alamat lengkap terbuka untuk '+pn+'.'}</p>
        ${on
          ? simPanelHtml('Pekerja mulai mengerjakan', `startOn(${id})`)
          : (t.go ? `<p class="text-muted text-sm">${pn} dalam perjalanan, ETA 12 menit.</p><button class="btn" onclick="checkin(${id})">Pekerja tiba: mulai check-in</button>` : simPanelHtml('Pekerja menekan Saya berangkat', `T(${id}).go=1;render()`))}`;
    else if (t.st === 3)
      act = `<button class="btn" onclick="checkin(${id})">Lanjut check-in</button>`;
    else if (t.st === 4) {
      const done = ck.filter(Boolean).length;
      act = `<p class="text-muted text-sm">Checklist ${done}/${t.cl.length} selesai oleh ${pn}.</p>
        ${evid(t,false)}
        ${sosHtml(id)}
        ${on ? simPanelHtml('Pekerja menyelesaikan dan mengirim hasil', `simDoneOn(${id})`)
          : ck.includes(0) ? simPanelHtml('Pekerja menyelesaikan checklist dan foto bukti', `simDone(${id})`)
          : `<button class="btn" onclick="codeStep(${id},'out')">Periksa hasil dan check-out</button>`}`;
    }
    else if (t.st === 5)
      act = ownRevHtml(t, evd);
    else
      act = `<p>${ic('check',16)} Dana ${rp(t.agree)} dicairkan ke ${pn}.</p>
        ${t.tip ? `<p class="text-muted text-sm">Tip ${rp(t.tip)} diberikan.</p>` : `<button class="btn btn--sm btn--outline" onclick="tip(${id})">Beri tip</button>`}
        ${evd}${rateHtml(t, pn)}`;
  } else {
    if (t.st === 0)
      act = `<p class="text-muted text-sm">Penawaran Anda ${rp(t.mine)} (tertutup). Bisa ditarik kapan saja sebelum diterima.</p>
        <button class="btn btn--sm btn--outline" onclick="T(${id}).mine=0;T(${id}).bids.pop();render()">Tarik penawaran</button>
        ${simPanelHtml('Pemberi tugas memilih penawaran Anda', `simPick(${id})`)}`;
    else if (t.st === 1)
      act = `<p class="text-muted text-sm">Menunggu pembayaran pemberi tugas (QRIS).</p>${simPanelHtml('Pemberi tugas membayar', `simPay(${id})`)}`;
    else if (t.st === 2)
      act = on
        ? `<p class="text-muted text-sm">Upah ${rp(t.agree)} tertahan di escrow. Pekerjaan daring: tidak perlu datang. Brief ada di chat.</p><button class="btn" onclick="startOn(${id})">Mulai mengerjakan</button>`
        : `<p class="text-muted text-sm">Upah ${rp(t.agree)} tertahan di escrow. Alamat: Jl. Contoh No. 12, ${esc(t.area)}.</p>
           ${t.go ? `<p class="text-muted text-sm">Dalam perjalanan. ETA 12 menit terlihat pemberi tugas.</p><button class="btn" onclick="checkin(${id})">Saya sudah di lokasi</button>`
            : `<button class="btn" onclick="T(${id}).go=1;render()">Saya berangkat</button>`}`;
    else if (t.st === 3)
      act = `<button class="btn" onclick="checkin(${id})">Lanjut check-in</button>`;
    else if (t.st === 4)
      act = `<p class="text-muted text-sm">${on?'Unggah berkas hasil':'Ambil foto bukti'} untuk setiap butir checklist.</p>
        ${evid(t,true)}
        ${sosHtml(id)}
        <button class="btn" style="margin-top:10px" onclick="finish(${id})">${on?'Kirim hasil':'Tugas selesai'}</button>`;
    else if (t.st === 5)
      act = wrkRevHtml(t, evd);
    else
      act = `<p>${ic('check',16)} ${rp(t.agree)} dicairkan ke rekening Anda. Tugas masuk portofolio.</p>
        ${t.tip ? `<p class="text-muted text-sm">Tip ${rp(t.tip)} dari pemberi tugas.</p>` : simPanelHtml('Pemberi tugas memberi tip', `simTip(${id})`)}
        ${evd}${rateHtml(t, pn)}`;
  }

  return `<div class="card" style="margin-bottom:16px">
    <div class="flex gap-2" style="flex-wrap:wrap;margin-bottom:8px">
      <span class="tag tag--yel">${own?'Saya pemberi tugas':'Saya pekerja'}</span>
      <span class="tag ${on?'tag--green':''}">${on?'Daring':'Luring'}</span>
      <span class="tag">${catL(t)}</span>
    </div>
    <h3 style="margin:4px 0 2px;font-size:16px">${esc(t.t)}</h3>
    <p class="text-muted text-sm" style="margin:0 0 8px">${DN[t.d]} · ${t.time} · ${esc(t.area)}</p>
    <details style="margin-bottom:10px"><summary>Kriteria, deskripsi, dan checklist</summary>
      ${rqHtml(t)}
      <p class="text-muted text-sm" style="margin:6px 0;line-height:1.6">${esc(t.desc)}</p>
      <ul style="padding-left:20px;margin:0 0 6px;font-size:13px;color:var(--mut)">${(t.cl||[]).map(c=>`<li>${esc(c)}</li>`).join('')}</ul>
    </details>
    <div class="steps">${stepHtml}</div>
    ${t.pick && t.st >= 1 && !t.stop ? `<button class="btn btn--sm btn--outline" style="margin-bottom:10px" onclick="chat(${id})">Chat dengan ${pn}</button>` : ''}
    ${act}
  </div>`;
}

function simPanelHtml(label, fn) {
  return `<div class="sim-panel"><strong>Simulasi sisi lawan</strong><br><button class="btn btn--sm btn--outline" style="margin-top:6px" onclick="${fn}">${label}</button></div>`;
}

function sosHtml(id) {
  const t = T(id);
  return `<div class="row" style="margin-top:8px">
    ${t.on ? '<span></span>' : `<button class="btn btn--sm btn--outline" onclick="sosOpen(${id})" style="color:var(--red);border-color:var(--red)">🆘 SOS</button>`}
    <button class="btn btn--sm btn--outline" onclick="stopOpen(${id})">Hentikan tugas</button>
  </div>`;
}

function rateHtml(t, pn) {
  if (t.rt) {
    return `<div class="sim-panel" style="margin-top:8px">
      Penilaian Anda: ${stars(t.rt.s)}<br><em>${esc(t.rt.c)}</em>
      ${t.rv ? `<br><br>Penilaian dari ${pn}: ${stars(t.rv.s)}<br><em>${esc(t.rv.c)}</em>` : '<br><br><span class="text-muted text-sm">Menunggu penilaian pihak lain (tayang serentak).</span>'}
    </div>`;
  }
  return `<div style="margin-top:10px"><button class="btn" onclick="rateModal(${t.id})">Beri rating dan ulasan</button></div>`;
}

function ownRevHtml(t, evd) {
  const id = t.id, r = t.rvn, pn = pnOf(t), n = r ? r.n : 0;
  if (!t.on)
    return evd + `<p class="text-muted text-sm">Pekerjaan luring diperiksa langsung di lokasi saat check-out.</p><button class="btn" onclick="confirmT(${id})">Konfirmasi selesai</button>`;
  if (r && !r.sent)
    return `<div class="review-box"><strong>Revisi ke-${r.n} diminta.</strong> ${esc(r.note)}</div><p class="text-muted text-sm">${pn} akan mengunggah perbaikan.</p>${evd}${simPanelHtml('Pekerja mengunggah revisi', `simRev(${id})`)}`;
  return (r ? `<div class="review-box">Revisi ke-${r.n} sudah diunggah ${pn}. Periksa kembali hasilnya.</div>` : '')
    + evd
    + `<button class="btn" onclick="confirmT(${id})">Konfirmasi selesai</button> `
    + (n < 2
      ? `<button class="btn btn--outline" onclick="revModal(${id})" style="margin-left:6px">Minta revisi</button><p class="text-muted text-xs" style="margin-top:6px">Maks. 2 kali revisi. Dana tetap tertahan.</p>`
      : `<button class="btn btn--outline" onclick="toast('Tinjauan moderator diminta (simulasi)')">Hubungi moderator</button>`);
}

function wrkRevHtml(t, evd) {
  const id = t.id, r = t.rvn, on = t.on, w = on?'berkas':'foto';
  if (r && !r.sent) {
    const done = r.items.every(i => r.up[i]);
    return `<div class="review-box"><strong>Pemberi tugas meminta revisi ke-${r.n}</strong><br>${esc(r.note)}</div>
      <p class="text-muted text-sm">Unggah ${w} perbaikan untuk butir di bawah.</p>
      ${r.items.map(i=>`<div style="padding:9px 0;border-bottom:1px solid var(--bd)"><div class="row" style="margin:0"><span>${r.up[i]?ic('check',14)+' ':''}${esc(t.cl[i])}</span><button class="btn btn--sm ${r.up[i]?'btn--outline':''}" onclick="addRevEv(${id},${i})">${r.up[i]?'Tambah '+w:on?'Unggah berkas revisi':'Ambil foto ulang'}</button></div><span class="text-muted text-xs">${r.up[i]?r.up[i]+' '+w+' revisi terunggah':'Belum ada '+w+' revisi'}</span></div>`).join('')}
      <div class="field-wrap" style="margin-top:10px">
        <label class="field-label">Pesan balasan (opsional)</label>
        <textarea class="field w-full" id="rvr" rows="2">${esc(r.msg||'')}</textarea>
      </div>
      <div class="row">
        <button class="btn btn--sm btn--outline" onclick="chat(${id})">Tanya lewat chat</button>
        <button class="btn ${done?'':'btn--outline'}" onclick="sendRevision(${id})">Kirim revisi</button>
      </div>`;
  }
  return `<p class="text-muted text-sm">${r?'Revisi ke-'+r.n+' terkirim. ':on?'Hasil terkirim. ':'Check-out selesai. '}Menunggu konfirmasi (otomatis cair 24 jam).</p>
    ${evd}${simPanelHtml('Pemberi tugas mengonfirmasi', `confirmT(${id})`)}
    ${on && (r?r.n:0) < 2 ? simPanelHtml('Pemberi tugas meminta revisi', `simReq(${id})`) : ''}`;
}

/* ============================================================
   PAGE VIEWS
   ============================================================ */

function dayStrip() {
  return `<div class="day-tabs">${DN.map((d,i) => `<button class="day-btn ${S.day===i?'active':''}" onclick="setDay(${i})">${d}</button>`).join('')}</div>`;
}

function homeView() {
  return `
    <section class="hero">
      <div class="container">
        <div class="hero__inner">
          <span class="hero__label">Fleksibel · Aman · Terverifikasi</span>
          <h1 class="hero__title">Waktu luang jadi <b>peluang</b> cari cuan</h1>
          <p class="hero__sub">Kerja harian di sekitarmu, dari jaga hewan sampai input data. Pasang tugas dan pilih penawaran terbaik. Dana ditahan aman sampai tugas selesai.</p>
          <div class="search-bar">
            <input id="hq" placeholder="Kata kunci, mis. jaga anjing" style="min-width:160px">
            <select id="hc" style="min-width:160px">
              <option value="">Semua kategori</option>
              ${CATS.map(c=>`<option>${c[1]}</option>`).join('')}
            </select>
            <button class="btn" onclick="S.q=$('#hq').value;S.cat=$('#hc').value;go('tasks')">Cari tugas</button>
          </div>
          <div class="hero__cta">
            <button class="btn" onclick="go('tasks')">Saya cari pekerjaan</button>
            <button class="btn btn--outline" onclick="post()">Saya cari pekerja</button>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <h2 class="section__heading">Kategori populer</h2>
        <p class="section__sub">Daring maupun langsung di lokasi.</p>
        <div class="grid">
          ${CATS.map(c=>`<div class="card card--cat" onclick="S.cat='${c[1]}';go('tasks')">
            <div class="cat-icon">${ic(c[0],32)}</div>
            <strong style="font-size:14px">${c[1]}</strong>
          </div>`).join('')}
        </div>
      </div>
    </section>

    <section class="section section--alt" id="cara">
      <div class="container">
        <h2 class="section__heading">Cara kerja</h2>
        <p class="section__sub">Empat langkah untuk masing-masing jalur.</p>
        <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">
          <div class="card">
            <h3 style="margin-top:0">Jalur pekerja</h3>
            ${['Masuk dengan Google & verifikasi','Pilih tugas & ajukan penawaran','Check-in dua arah & bekerja','Dibayar otomatis & dinilai'].map((s,i)=>`<div class="how-step"><div class="how-step__num">${i+1}</div><span>${s}</span></div>`).join('')}
          </div>
          <div class="card">
            <h3 style="margin-top:0">Jalur pemberi tugas</h3>
            ${['Pasang tugas (gratis)','Bandingkan & pilih penawaran','Bayar via QRIS (escrow)','Konfirmasi hasil & beri rating'].map((s,i)=>`<div class="how-step"><div class="how-step__num">${i+1}</div><span>${s}</span></div>`).join('')}
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <h2 class="section__heading">Tugas hari ini</h2>
        <p class="section__sub">Pekerjaan tersedia setiap hari.</p>
        ${dayStrip()}
        <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(290px,1fr))">${taskCards()}</div>
      </div>
    </section>

    <section class="section section--alt" id="aman">
      <div class="container">
        <h2 class="section__heading">Keamanan berlapis</h2>
        <p class="section__sub">Identitas terbukti, dana terlindungi, keselamatan dipantau.</p>
        <div class="grid">
          ${[['id','Verifikasi KTP dua arah','KTP, selfie liveness, rekening atas nama sama.'],['key','Check-in kode dua arah','Cocokkan wajah & saling pindai kode sebelum kerja.'],['lock','Escrow QRIS','Dibayar saat penawaran diterima; cair setelah selesai.'],['alert','SOS & ping keselamatan','Lokasi ke moderator dan layanan darurat dengan satu ketukan.']].map(c=>`
            <div class="card"><div class="sec-card-icon">${ic(c[0],28)}</div><strong>${c[1]}</strong><p class="text-muted text-sm" style="margin:4px 0 0;line-height:1.6">${c[2]}</p></div>`).join('')}
        </div>
      </div>
    </section>

    <section class="section" id="faq">
      <div class="container" style="max-width:760px">
        <h2 class="section__heading">Pertanyaan Umum (FAQ)</h2>
        ${[
          ['Siapa yang boleh mendaftar?','Usia minimal 18 tahun, masuk dengan akun Google, dan lolos verifikasi Plus untuk menawar atau memasang tugas.'],
          ['Berapa biaya?','Contoh simulasi: biaya layanan 8% dibebankan ke pemberi tugas; pekerja menerima harga kesepakatan penuh.'],
          ['Bagaimana pembayaran?','Hanya lewat QRIS di aplikasi. Tidak ada tunai di lapangan. Dana cair otomatis setelah konfirmasi atau 24 jam.'],
          ['Tugas apa yang dilarang?','Joki akademik, penagihan paksa, judi, tugas ilegal/berbahaya, dan permintaan uang kepada pekerja.'],
          ['Apa beda pekerjaan daring dan luring?','Daring dikerjakan dari mana saja: tanpa alamat, tanpa check-in lokasi, bukti berupa berkas hasil. Luring dikerjakan di lokasi: ada alamat, check-in dua arah dengan kode, dan bukti foto per butir checklist.'],
          ['Bagaimana jika ada masalah di lokasi?','Tekan SOS untuk menghubungi moderator dan layanan darurat, atau Hentikan Tugas. Upah dibayar proporsional.'],
          ['Apakah boleh memberi tip?','Boleh. Setelah tugas selesai, pemberi tugas dapat memilih nominal tip, dan tip diterima penuh oleh pekerja.'],
        ].map(f=>`<details><summary>${f[0]}</summary><p class="text-muted text-sm" style="margin:8px 0 4px;line-height:1.65">${f[1]}</p></details>`).join('')}
      </div>
    </section>`;
}

function tasksView() {
  return `<div class="container section">
    <h2 class="section__heading">Cari tugas</h2>
    <p class="section__sub">Tugas tersedia per hari.</p>
    <div class="flex gap-2" style="flex-wrap:wrap;margin-bottom:16px">
      <input class="field" placeholder="Kata kunci / lokasi" value="${esc(S.q)}"
        oninput="S.q=this.value;document.getElementById('tl').innerHTML=taskCards()"
        style="flex:1;min-width:180px">
      <select class="field" onchange="S.cat=this.value;render()" style="min-width:160px">
        <option value="">Semua kategori</option>
        ${CATS.map(c=>`<option ${S.cat===c[1]?'selected':''}>${c[1]}</option>`).join('')}
      </select>
    </div>
    <div class="day-tabs">
      <button class="day-btn ${!S.jt?'active':''}" onclick="S.jt='';render()">Semua</button>
      <button class="day-btn ${S.jt==='D'?'active':''}" onclick="S.jt='D';render()">Daring</button>
      <button class="day-btn ${S.jt==='L'?'active':''}" onclick="S.jt='L';render()">Luring</button>
    </div>
    ${dayStrip()}
    <div class="grid" id="tl" style="grid-template-columns:repeat(auto-fill,minmax(290px,1fr))">${taskCards()}</div>
  </div>`;
}

function postForm() {
  return `<div class="container section">
    <h2 class="section__heading">Pasang tugas</h2>
    <p class="section__sub">Tidak ada pembayaran pada tahap ini. Pembayaran (escrow) hanya setelah Anda memilih penawaran.</p>
    <div class="note"><strong>Ditinjau dahulu.</strong> Setiap tugas diperiksa moderator sebelum tayang untuk menghindari joki tugas dan tugas terlarang.</div>
    <div class="card" style="max-width:680px">
      <div class="field-wrap">
        <label class="field-label">Kategori & templat</label>
        <select class="field w-full" id="pc" onchange="updJ()">
          ${CATS.map(c=>`<option>${c[1]}</option>`).join('')}
        </select>
      </div>
      <div id="pcw" style="display:none">
        <div class="field-wrap">
          <label class="field-label">Tulis jenis tugasnya sendiri</label>
          <input class="field w-full" id="pcx" placeholder="mis. Antar jemput, les privat">
          <span class="field-hint">Kategori Lainnya ditinjau moderator.</span>
        </div>
      </div>
      <div class="field-wrap">
        <label class="field-label">Judul tugas *</label>
        <input class="field w-full" id="pt" oninput="updJ()" placeholder="mis. Jaga kucing 2 hari">
      </div>
      <div class="field-wrap">
        <label class="field-label">Deskripsi tugas *</label>
        <textarea class="field w-full" id="pd2" rows="3" oninput="updJ()" placeholder="Jelaskan apa yang perlu dikerjakan secara detail"></textarea>
      </div>
      <div class="field-wrap">
        <label class="field-label">Checklist pekerjaan (satu butir per baris)</label>
        <textarea class="field w-full" id="pk" rows="3" placeholder="Beri makan pagi dan sore&#10;Bersihkan tempat pasir&#10;Kirim foto berkala"></textarea>
      </div>
      <div class="field-wrap">
        <label class="field-label">Jenis pekerjaan</label>
        <select class="field w-full" id="pj" onchange="updJ()">
          <option>Otomatis (disarankan)</option>
          <option>Daring (dari mana saja)</option>
          <option>Luring (datang ke lokasi)</option>
        </select>
      </div>
      <div class="note" id="jh" style="margin:0 0 14px"></div>
      <div id="pl_wrap">
        <div class="field-wrap">
          <label class="field-label">Area / lokasi (alamat lengkap tetap privat) *</label>
          <input class="field w-full" id="pa" placeholder="mis. Lowokwaru">
        </div>
      </div>
      <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px">
        <div class="field-wrap">
          <label class="field-label">Tanggal</label>
          <select class="field w-full" id="pd">
            ${DN.map((d,i)=>`<option value="${i}">${d}</option>`).join('')}
          </select>
        </div>
        <div class="field-wrap">
          <label class="field-label">Jam</label>
          <input class="field w-full" id="ph" value="08.00–12.00" placeholder="mis. 08.00–12.00">
        </div>
        <div class="field-wrap">
          <label class="field-label">Mode harga</label>
          <select class="field w-full" id="pm">
            <option>Terima penawaran</option>
            <option>Harga tetap</option>
          </select>
        </div>
        <div class="field-wrap">
          <label class="field-label">Anggaran (Rp) *</label>
          <input class="field w-full" id="pp" type="text" inputmode="numeric" value="200000"
            oninput="validateNumericField(this)" onblur="validateNumericField(this)">
          <span class="field-hint" id="hint_pp"></span>
        </div>
      </div>
      <strong style="display:block;margin-top:4px 0">Klasifikasi pekerja yang dibutuhkan</strong>
      <p class="text-muted text-sm" style="margin:2px 0 12px">Syarat dibatasi pada kebutuhan pekerjaan; syarat diskriminatif ditolak.</p>
      <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px">
        <div class="field-wrap">
          <label class="field-label">Jumlah pekerja</label>
          <input class="field w-full" id="qn" type="text" inputmode="numeric" value="1"
            oninput="this.value=this.value.replace(/\\D/g,'')">
        </div>
        <div class="field-wrap">
          <label class="field-label">Rating minimal</label>
          <select class="field w-full" id="qr">
            <option value="0">Tanpa batas</option>
            <option>4</option>
            <option>4.5</option>
          </select>
        </div>
      </div>
      <div class="field-wrap">
        <label class="field-label">Keahlian / pengalaman</label>
        <input class="field w-full" id="qk" placeholder="mis. Pengalaman jaga hewan">
      </div>
      <div class="field-wrap">
        <label class="field-label">Kondisi fisik (jika perlu)</label>
        <input class="field w-full" id="qf" placeholder="mis. Kuat angkat beban berat">
      </div>
      <div class="field-wrap">
        <label class="field-label">Perlengkapan</label>
        <select class="field w-full" id="qa">
          <option>Disediakan pemberi tugas</option>
          <option>Dibawa pekerja</option>
        </select>
      </div>
      <div class="row" style="margin-top:16px">
        <button class="btn btn--outline" onclick="go('home')">Batal</button>
        <button class="btn" onclick="submitPost()">Kirim tugas</button>
      </div>
    </div>
  </div>`;
}

function myView() {
  const g = S.m === 'G';
  const list = S.tasks.filter(t => g ? t.own === 'me' : t.mine);
  return `<div class="container section">
    <h2 class="section__heading">Tugas Saya</h2>
    <p class="section__sub">${g?'Tugas yang Anda pasang. Pilih dari penawaran yang masuk.':'Tugas yang Anda tawar atau ambil.'}</p>
    ${list.length
      ? list.map(t => flowCard(t)).join('')
      : `<div class="card" style="text-align:center;padding:28px">Belum ada tugas. ${g?`<a class="tag tag--yel" style="cursor:pointer" onclick="post()">Pasang tugas</a>`:`<a class="tag tag--yel" style="cursor:pointer" onclick="go('tasks')">Cari tugas</a>`}</div>`}
  </div>`;
}

function earnView() {
  const tot = S.earn.reduce((a,e) => a+e.amt+(e.tip||0), 0);
  return `<div class="container section">
    <h2 class="section__heading">Penghasilan</h2>
    <p class="section__sub">Catatan status, bukan dompet. Dana dikirim ke rekening terverifikasi.</p>
    <div class="card">
      <table>
        <tr><th>Tugas</th><th>Status</th><th>Jumlah</th></tr>
        ${S.earn.map(e=>`<tr><td>${esc(e.t)}</td><td>${e.s}</td><td>${rp(e.amt+(e.tip||0))}</td></tr>`).join('') || '<tr><td colspan="3" style="text-align:center;color:var(--mut)">Belum ada pencairan.</td></tr>'}
        ${S.earn.length ? `<tr><td colspan="2"><strong>Total</strong></td><td><strong>${rp(tot)}</strong></td></tr>` : ''}
      </table>
    </div>
  </div>`;
}

function profilePage() {
  if (!S.u) return '';
  const p = S.prof || (S.prof = {h:'',b:'',sk:[],ex:[],po:[],ce:[]});
  const done = S.tasks.filter(t => t.mine && t.st === 6);
  const rs = done.filter(t=>t.rv).map(t=>t.rv.s);
  const rt = rs.length ? (rs.reduce((a,b)=>a+b)/rs.length).toFixed(1) : '';
  const pct = Math.round([p.h,p.b,p.sk.length,p.ex.length,p.po.length,p.ce.length].filter(Boolean).length/6*100);

  return `<div class="container section">
    <h2 class="section__heading">Profil saya</h2>
    <p class="section__sub">Lengkapi profil seperti CV online agar pemberi tugas tahu keahlian Anda.</p>
    <div class="card" style="max-width:720px">
      ${profHead(S.u.name, p.h, rt, done.length, S.u.plus)}
      <div class="progress-wrap"><div class="progress-bar" style="width:${pct}%"></div></div>
      <p class="text-muted text-xs">Kelengkapan profil ${pct}%</p>
      <div class="field-wrap">
        <label class="field-label">Ringkasan singkat</label>
        <input class="field w-full" value="${esc(p.h)}" oninput="S.prof.h=this.value" placeholder="mis. Mahasiswa, terbiasa jaga hewan dan angkat barang">
      </div>
      <div class="field-wrap">
        <label class="field-label">Tentang saya</label>
        <textarea class="field w-full" rows="3" oninput="S.prof.b=this.value">${esc(p.b)}</textarea>
      </div>
      <div class="row">
        <span></span>
        <button class="btn btn--outline" onclick="profPreview()">Lihat tampilan untuk pemberi tugas</button>
      </div>
    </div>
    ${profSecs(p, done.map(t=>({t:t.t,cat:t.cat,r:t.rv?t.rv.s:0})), true)}
    <div class="card" style="margin-top:14px;max-width:720px">
      <strong>Akun</strong>
      <div class="flex gap-2" style="flex-wrap:wrap;margin-top:10px">
        <button class="btn btn--sm btn--outline" onclick="nav('earn')">Penghasilan</button>
        <button class="btn btn--sm btn--outline" onclick="setMode()">Ganti ke mode ${S.m==='G'?'Pekerja':'Pemberi tugas'}</button>
        ${!S.u.plus ? `<button class="btn btn--sm" onclick="verify()">Verifikasi Plus</button>` : ''}
        <button class="btn btn--sm btn--outline" style="color:var(--red);border-color:var(--red)" onclick="logout()">Keluar</button>
      </div>
    </div>
  </div>`;
}

function profPreview() {
  const p = S.prof, done = S.tasks.filter(t=>t.mine&&t.st===6);
  modal(profHead(S.u.name,p.h,'',done.length,S.u.plus)
    + `<p style="font-size:14px">${esc(p.b)}</p>`
    + profSecs(p, done.map(t=>({t:t.t,cat:t.cat,r:t.rv?t.rv.s:0})), false)
    + `<div class="row" style="margin-top:14px"><span></span><button class="btn" onclick="modal()">Tutup</button></div>`);
}

/* ============================================================
   MAIN RENDER
   ============================================================ */
function renderNav() {
  const u = S.u, v = S.view, g = u && S.m === 'G';
  const un = S.nf.filter(n=>!n.r).length;
  const cn = chatTasks().length;

  // Desktop nav links
  const baseLinks = u
    ? (g
        ? [['post','Pasang Tugas'],['my','Tugas Saya']]
        : [['tasks','Cari Tugas'],['my','Tugas Saya'],['earn','Penghasilan']])
    : [['tasks','Cari Tugas'],['post','Pasang Tugas']];

  const extraLinks = [['cara','Cara Kerja'],['aman','Keamanan'],['faq','Bantuan']];

  $('#nav').innerHTML = [...baseLinks, ...extraLinks]
    .map(n => `<a class="nav__link ${v===n[0]?'active':''}" onclick="nav('${n[0]}')">${n[1]}</a>`)
    .join('');

  // Header auth
  const authEl = $('#header-auth');
  if (authEl) {
    authEl.innerHTML = u
      ? `<button class="chip" onclick="setMode()" title="Ganti mode">${g?'Pemberi tugas':'Pekerja'} ⇄</button>
         <button class="ibtn" onclick="notifOpen()" aria-label="Notifikasi">${ic('bell',20)}${un?`<i class="badge">${un}</i>`:''}</button>
         <button class="ibtn header__desktop" onclick="chatList()" aria-label="Chat">${ic('chat',20)}${cn?`<i class="badge">${cn}</i>`:''}</button>
         <button class="avb header__desktop" onclick="menuToggle(event)" aria-label="Akun">${av(32)}</button>
         <button class="btn btn--sm header__desktop" onclick="nav('${g?'post':'tasks'}')">${ic(g?'plus':'search',14)} ${g?'Pasang Tugas':'Cari Tugas'}</button>`
      : `<button class="btn btn--sm" onclick="login()">Masuk dengan Google</button>`;
  }

  // Tab bar
  const tb = $('#tb');
  if (tb) {
    const tab = (l, i, active, fn, bdg) =>
      `<button class="tabbar__item ${active?'active':''}" onclick="${fn}">${ic(i,22)}<span>${l}</span>${bdg?`<i class="badge">${bdg}</i>`:''}</button>`;
    const plus = (active, fn, i, l) =>
      `<button class="tabbar__item ${active?'active':''}" onclick="${fn}"><i class="tabbar__plus">${ic(i,22)}</i><span>${l}</span></button>`;

    tb.innerHTML = u
      ? tab('Beranda','home',v==='home',"go('home')")
        + tab('Chat','chat',false,'chatList()',cn||'')
        + (g ? plus(v==='post',"nav('post')",'plus','Pasang') : plus(v==='tasks',"nav('tasks')",'search','Cari'))
        + tab('Tugas Saya','brief',v==='my'||v==='earn',"nav('my')")
        + tab('Profil','user',v==='profile',"nav('profile')")
      : tab('Beranda','home',v==='home',"go('home')")
        + tab('Cari Tugas','search',v==='tasks',"nav('tasks')")
        + plus(v==='post',"nav('post')",'plus','Pasang')
        + tab('Cara Kerja','clip',false,"nav('cara')")
        + tab('Masuk','user',false,'login()');
  }

  // FAB (chat)
  const fab = $('#fab');
  if (fab) {
    fab.innerHTML = u && chatTasks().length
      ? `<button class="fab" onclick="chatList()">Chat <span class="tag tag--yel" style="margin:0">${chatTasks().length}</span></button>`
      : '';
  }

  // User menu content (always refresh)
  const um = $('#um');
  if (um && u) {
    um.innerHTML = `
      <div class="user-menu__header">
        <strong>${esc(u.name)}</strong><br>
        <span class="text-muted text-xs">${u.email}</span><br>
        ${u.plus ? `<span class="tag tag--yel">${ic('check',10)} Plus terverifikasi</span>` : '<span class="tag">Basic</span>'}
      </div>
      <a onclick="nav('profile')">Profil saya</a>
      <a onclick="nav('earn')">Penghasilan</a>
      <a onclick="setMode()">Ganti ke mode ${g?'Pekerja':'Pemberi tugas'}</a>
      <a onclick="logout()" style="color:var(--red)">Keluar</a>`;
  }

  // Verification banner
  const app = $('#app');
  if (app && u && !u.plus && ['tasks','my','earn'].includes(v)) {
    const bannerEl = app.querySelector('.vbanner');
    if (!bannerEl) {
      app.insertAdjacentHTML('afterbegin', `
        <div class="banner vbanner">
          <div class="container">
            ${u.pend
              ? `Verifikasi sedang diproses. <a class="tag tag--yel" style="cursor:pointer" onclick="okV()">Simulasi: disetujui</a>`
              : `Verifikasi identitas untuk mulai menawar atau memasang tugas. <a class="tag tag--yel" style="cursor:pointer" onclick="verify()">Verifikasi sekarang</a>`}
          </div>
        </div>`);
    }
  }
}

function render() {
  const v = S.view;
  const app = $('#app');
  if (!app) return;

  const views = {
    home: homeView,
    tasks: tasksView,
    post: postForm,
    my: myView,
    earn: earnView,
    profile: profilePage,
  };

  app.innerHTML = (views[v] || homeView)();
  renderNav();

  if (v === 'post') {
    updJ();
    // Set up real-time validation
    const pp = $('#pp');
    if (pp && pp.value) validateNumericField(pp);
  }
}

/* ============================================================
   USER MENU TOGGLE
   ============================================================ */
function menuToggle(e) {
  e.stopPropagation();
  const m = $('#um');
  if (m) m.classList.toggle('open');
}

document.addEventListener('click', e => {
  const m = $('#um');
  if (m && (!e.target.closest('#um') || e.target.closest('#um a'))) m.classList.remove('open');
});

/* ============================================================
   BOOT
   ============================================================ */
render();

// Auto-detect job type after render (post form)
if (S.view === 'post') updJ();
