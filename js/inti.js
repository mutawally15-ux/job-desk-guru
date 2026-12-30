/* inti.js — alat bantu, klien API, cache data, antrean simpan, sesi, dan router. */
(function (W) {
  'use strict';
  var CFG = W.CONFIG || {}, VERSI = '1.0.0';
  var BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

  /* ===================== ALAT BANTU ===================== */
  function dua(n) { return (n < 10 ? '0' : '') + n; }
  var U = {
    qs: function (s, r) { return (r || document).querySelector(s); },
    qsa: function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); },
    esc: function (s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); },
    ikon: function (n, k) { return '<svg class="ik' + (k ? ' ' + k : '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; },
    angka: function (n) { var p = String(Math.round((+n || 0) * 10) / 10).split('.'); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (p[1] ? ',' + p[1] : ''); },
    rp: function (n) { return 'Rp' + U.angka(Math.round(+n || 0)); },
    persen: function (a, b) { return b ? Math.round(a / b * 100) : 0; },
    tgl: function (s) { if (!s) return '-'; var p = String(s).slice(0, 10).split('-'); return +p[2] + ' ' + BLN[+p[1] - 1] + ' ' + p[0]; },
    tglPendek: function (s) { if (!s) return '-'; var p = String(s).slice(0, 10).split('-'); return +p[2] + ' ' + BLN[+p[1] - 1].slice(0, 3); },
    waktu: function (s) { return s ? U.tglPendek(s) + ', ' + String(s).slice(11, 16).replace(':', '.') : '-'; },
    hari: function (s) { var p = s.split('-'); return HARI[new Date(+p[0], +p[1] - 1, +p[2]).getDay()]; },
    bulan: function (b) { return BLN[+b.slice(5) - 1]; }, bln: function (b) { return BLN[+b.slice(5) - 1].slice(0, 3); },
    hariIni: function () { var d = new Date(); return d.getFullYear() + '-' + dua(d.getMonth() + 1) + '-' + dua(d.getDate()); },
    selisih: function (a, b) { var f = function (s) { var p = s.slice(0, 10).split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }; return Math.round((f(b) - f(a)) / 864e5); },
    lalu: function (s) { var p = String(s).split(/[- :]/), n = (Date.now() - new Date(+p[0], +p[1] - 1, +p[2], +p[3] || 0, +p[4] || 0)) / 60000; return n < 1 ? 'Baru saja' : n < 60 ? Math.floor(n) + ' menit lalu' : n < 1440 ? Math.floor(n / 60) + ' jam lalu' : n < 2880 ? 'Kemarin' : n < 43200 ? Math.floor(n / 1440) + ' hari lalu' : U.tgl(s); },
    inisial: function (n) { var k = String(n || '?').replace(/,.*/, '').split(/\s+/).filter(function (x) { return !/^(drs?|dra|h|hj|prof|ust)\.?$/i.test(x); }); return ((k[0] || '?')[0] + ((k[1] || '')[0] || '')).toUpperCase(); },
    id: function () { var a = new Uint8Array(12); (W.crypto || W.msCrypto).getRandomValues(a); return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); },
    tunda: function (fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; },
    unduh: function (isi, nama, mime) {
      var b = isi instanceof Blob ? isi : new Blob([typeof isi === 'string' ? Uint8Array.from(isi, function (c) { return c.charCodeAt(0); }) : isi], { type: mime }), u = URL.createObjectURL(b), a = document.createElement('a');
      a.href = u; a.download = nama.replace(/[\\/:*?"<>|]+/g, '-'); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 20000); Toast.tampil(nama + ' diunduh', 'oke');
    },
    salin: function (t, ket) { var ok = function () { Toast.tampil((ket || 'Teks') + ' disalin', 'oke'); }; try { navigator.clipboard.writeText(t).then(ok, function () { cad(); }); } catch (e) { cad(); } function cad() { var x = document.createElement('textarea'); x.value = t; (U.qs('dialog[open]') || document.body).appendChild(x); x.select(); try { document.execCommand('copy'); ok(); } catch (e) { } x.remove(); } }
  };
  function simpanan(ingat) { try { return ingat ? W.localStorage : W.sessionStorage; } catch (e) { return { getItem: function () { return null; }, setItem: function () { }, removeItem: function () { } }; } }
  function baca(s, k) { try { return s.getItem(k); } catch (e) { return null; } }
  function tulis(s, k, v) { try { s.setItem(k, v); } catch (e) { } }
  function buang(s, k) { try { s.removeItem(k); } catch (e) { } }

  /* ===================== PESAN SINGKAT & BILAH PROGRES ===================== */
  var Toast = {
    tampil: function (pesan, jenis, o) {
      o = o || {}; var w = U.qs('#toast'), t = document.createElement('div'); t.className = 'toast ' + (jenis || ''); t.setAttribute('role', jenis === 'gagal' ? 'alert' : 'status');
      t.innerHTML = U.ikon(jenis === 'gagal' ? 'peringatan' : jenis === 'info' ? 'info' : 'oke') + '<span>' + U.esc(pesan) + '</span>';
      if (o.tombol) { var b = document.createElement('button'); b.type = 'button'; b.textContent = o.tombol; b.onclick = function () { t.remove(); o.aksi(); }; t.appendChild(b); }
      var d = U.qs('dialog[open]'); (d && d !== w.parentNode ? d : document.body).appendChild(w); w.appendChild(t); while (w.children.length > 3) w.firstChild.remove(); setTimeout(function () { t.classList.add('hilang'); setTimeout(function () { t.remove(); }, 220); }, o.lama || (jenis === 'gagal' ? 7000 : 2600));
    }
  };
  var Muat = { n: 0, mulai: function () { this.n++; document.documentElement.classList.add('sibuk'); }, selesai: function () { this.n = Math.max(0, this.n - 1); if (!this.n) document.documentElement.classList.remove('sibuk'); } };

  /* ===================== KLIEN API ===================== */
  function Galat(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; } Galat.prototype = Object.create(Error.prototype);
  function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  var API = {
    token: '', putus: false, jejak: [],
    siap: function () { return /^https?:\/\/.+/.test(CFG.GAS_URL || ''); },
    /* Aksi tulis selalu membawa _rid: server hanya memprosesnya sekali, jadi aman diulang saat jaringan putus. */
    panggil: function (action, payload, o) {
      o = o || {}; var self = this, p = Object.assign({}, payload || {}); if (o.sesudah && o.sesudah.length) p._sesudah = o.sesudah;
      var req = { action: action, token: this.token, payload: p }; if (!o.diam) Muat.mulai(); var t0 = Date.now();
      return this.kirim(req, 0).then(function (r) {
        if (!o.diam) Muat.selesai(); self.jejak.push([action, Date.now() - t0, r.ms]); if (self.jejak.length > 60) self.jejak.shift(); self.status(false);
        if (r.tokenBaru) Sesi.gantiToken(r.tokenBaru);
        if (!r.ok) { var e = r.error || {}; if (e.code === 'AUTH_REQUIRED') Sesi.berakhir(e.message); if (e.code === 'GANTI_SANDI') W.location.hash = '#/sandi'; throw new Galat(e.code, e.message, e.fields); }
        return r;
      }, function (e) { if (!o.diam) Muat.selesai(); self.status(true); throw e instanceof Galat ? e : new Galat('JARINGAN', 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.'); });
    },
    kirim: function (req, coba) {
      var self = this, c = W.AbortController ? new AbortController() : null, b = setTimeout(function () { if (c) c.abort(); }, 60000);
      return fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: c ? c.signal : undefined })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }).then(function (t) { clearTimeout(b); try { return JSON.parse(t); } catch (e) { throw new Error('Balasan server bukan JSON.'); } })
        .then(function (r) { if (!r.ok && r.error && r.error.code === 'SERVER_BUSY' && coba < 4) return jeda(600 * (coba + 1) + Math.random() * 500).then(function () { return self.kirim(req, coba + 1); }); return r; },
          function (e) { clearTimeout(b); if (coba < 2 && (req.action !== 'auth.login')) return jeda(700 * (coba + 1)).then(function () { return self.kirim(req, coba + 1); }); throw e; });
    },
    status: function (p) { if (p === this.putus) return; this.putus = p; document.documentElement.classList.toggle('putus', p); },
    hangatkan: function () { return fetch(CFG.GAS_URL + '?w=1', { redirect: 'follow' }).then(function (r) { return r.json(); }).then(function (r) { return r.data || {}; }, function () { return {}; }); }
  };

  /* ===================== CACHE DATA (tampilkan dulu, segarkan di latar) ===================== */
  function sidik(d) { var s = JSON.stringify(d), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h + ':' + s.length; }
  var Data = {
    c: {}, jalan: {}, epoch: 0, antre: null, SEGAR: 45000,
    k: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
    intip: function (a, p) { var e = this.c[this.k(a, p)]; return e ? e.d : undefined; },
    /* Data tersimpan langsung dipakai. Bila sudah lama, versi baru diambil di latar lalu layar diperbarui tanpa kedip. */
    ambil: function (a, p, o) {
      o = o || {}; var k = this.k(a, p), e = this.c[k]; if (e) e.pakai = Date.now();
      if (e && !o.paksa) { if (e.basi || Date.now() - e.t > (o.umur || this.SEGAR)) this.jaring(a, p, k, true).catch(function () { }); return Promise.resolve(e.d); }
      return this.jaring(a, p, k, !!o.diam, o.paksa);
    },
    jaring: function (a, p, k, latar, segar) {
      var self = this, ep = this.epoch; if (this.jalan[k] && !segar) return this.jalan[k];
      var pr = new Promise(function (ok, gagal) {
        if (!self.antre) { self.antre = []; setTimeout(function () { self.lepas(); }, 0); }
        self.antre.push({ a: a, p: segar ? Object.assign({ _segar: 1 }, p) : p || {}, ok: ok, gagal: gagal, diam: latar });
      }).then(function (d) { delete self.jalan[k]; if (ep !== self.epoch) { if (!self.c[k]) self.isi(k, d); else self.c[k].basi = true; return self.c[k].d; } self.isi(k, d); return d; }, function (e) { delete self.jalan[k]; throw e; });
      return (this.jalan[k] = pr);
    },
    isi: function (k, d) { var lama = this.c[k], h = sidik(d); this.c[k] = { d: d, t: Date.now(), h: h, pakai: lama ? lama.pakai : Date.now() }; this.simpan(); if (lama && lama.h !== h) Router.berubah(k); },
    /* Semua permintaan baca pada saat yang sama digabung menjadi satu panggilan server. */
    lepas: function () {
      var q = this.antre; this.antre = null;
      while (q && q.length) (function (b) {
        var diam = b.every(function (j) { return j.diam; });
        if (b.length === 1) { API.panggil(b[0].a, b[0].p, { diam: diam }).then(function (r) { b[0].ok(r.data); }, b[0].gagal); return; }
        API.panggil('batch', { calls: b.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: diam }).then(function (r) {
          b.forEach(function (j, i) { var x = r.data[i] || {}; if (x.tokenBaru) Sesi.gantiToken(x.tokenBaru); if (x.ok) j.ok(x.data); else { var e = x.error || {}; if (e.code === 'AUTH_REQUIRED') Sesi.berakhir(e.message); j.gagal(new Galat(e.code, e.message)); } });
        }, function (e) { b.forEach(function (j) { j.gagal(e); }); });
      })(q.splice(0, 8));
    },
    /* Ambil lebih dulu data menu yang kemungkinan dibuka. */
    dulu: function (d, segera) { var self = this, f = function () { d.forEach(function (x) { var k = self.k(x[0], x[1]); if ((!self.c[k] || self.c[k].basi) && !self.jalan[k]) self.jaring(x[0], x[1], k, true).catch(function () { }); }); }; if (segera) f(); else if (W.requestIdleCallback) W.requestIdleCallback(f, { timeout: 1500 }); else setTimeout(f, 400); },
    ubah: function (a, p, fn) { var k = this.k(a, p), e = this.c[k]; if (!e) return; var d = JSON.parse(JSON.stringify(e.d)); fn(d); e.d = d; e.h = sidik(d); },
    basikan: function () { var c = this.c; Object.keys(c).forEach(function (k) { c[k].basi = true; }); },
    /* Setelah menyimpan, data yang baru saja dipakai disegarkan di latar dalam satu panggilan. */
    segarkanTerpakai: U.tunda(function () { if (Antre.d.length || !Sesi.saya) return; var c = Data.c, k = Object.keys(c).filter(function (k) { return c[k].basi && Date.now() - c[k].pakai < 900000 && !/^(periksa\.berkas|impor)/.test(k); }).sort(function (a, b) { return c[b].pakai - c[a].pakai; }).slice(0, 8); Data.dulu(k.map(function (k) { var i = k.indexOf('|'); return [k.slice(0, i), JSON.parse(k.slice(i + 1))]; }), true); }, 250),
    simpan: U.tunda(function () { if (!Sesi.saya) return; try { var o = {}, c = Data.c; Object.keys(c).filter(function (k) { return !/^(periksa\.berkas|impor|log)/.test(k); }).sort(function (a, b) { return c[b].t - c[a].t; }).slice(0, 20).forEach(function (k) { o[k] = c[k]; }); sessionStorage.setItem('jdg_data_' + Sesi.saya.id, JSON.stringify(o)); } catch (e) { } }, 900),
    pulihkan: function (id) { try { var o = JSON.parse(sessionStorage.getItem('jdg_data_' + id) || '{}'); Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; }); } catch (e) { } },
    kosongkan: function () { this.c = {}; this.jalan = {}; this.epoch++; try { Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf('jdg_data_') === 0) sessionStorage.removeItem(k); }); } catch (e) { } }
  };

  /* ===================== ANTREAN SIMPAN (layar berubah seketika, server menyusul) ===================== */
  /* o: { optimis: fn, sentuh: [[aksi,payload]], sesudah: [[aksi,payload]], sukses: 'pesan', gagal: fn(e) } */
  var Antre = {
    d: [], jalan: false,
    simpan: function (aksi, payload, o) {
      o = o || {}; var self = this; return new Promise(function (ok, no) {
        var j = { aksi: aksi, p: Object.assign({ _rid: U.id() }, payload), o: o, ok: ok, no: no, foto: {} };
        (o.sentuh || []).forEach(function (x) { var k = Data.k(x[0], x[1]); if (Data.c[k]) j.foto[k] = Data.c[k].d; });
        if (o.optimis) { Data.epoch++; o.optimis(); Router.gambarUlang(); }
        self.d.push(j); self.tanda(); self.putar();
      });
    },
    tanda: function () { document.documentElement.classList.toggle('menyimpan', this.d.length > 0); },
    putar: function () {
      var self = this, j = this.d[0]; if (!j || this.jalan) return; this.jalan = true;
      var akhir = this.d.length === 1, s = akhir ? (j.o.sesudah || []) : [];
      API.panggil(j.aksi, j.p, { sesudah: s, diam: !!j.o.optimis }).then(function (r) {
        self.jalan = false; self.d.shift(); self.tanda(); Data.epoch++; Data.basikan();
        if (!self.d.length) s.forEach(function (q, i) { var x = r.sesudah && r.sesudah[i]; if (x && x.ok) { if (q[0] === 'auth.boot') Sesi.pakaiBoot(x.data); else Data.isi(Data.k(q[0], q[1]), x.data); } });
        if (j.o.sukses) Toast.tampil(typeof j.o.sukses === 'function' ? j.o.sukses(r.data) : j.o.sukses, 'oke');
        j.ok(r.data); self.putar(); Data.segarkanTerpakai();
      }, function (e) {
        self.jalan = false; self.d.shift(); self.tanda();
        Object.keys(j.foto).forEach(function (k) { if (Data.c[k]) { Data.c[k].d = j.foto[k]; Data.c[k].h = ''; Data.c[k].basi = true; } });   // kembalikan tampilan semula
        self.d.forEach(function (x) { if (x.o.optimis) x.o.optimis(); }); Router.gambarUlang();
        if (j.o.gagal) j.o.gagal(e); else Toast.tampil(e.message, 'gagal', e.code === 'JARINGAN' || e.code === 'SERVER' || e.code === 'SERVER_BUSY' ? { tombol: 'Coba Lagi', lama: 15000, aksi: function () { self.simpan(j.aksi, j.p, j.o).then(j.ok, j.no); } } : {});
        j.no(e); self.putar(); Data.segarkanTerpakai();
      });
    }
  };
  W.addEventListener('beforeunload', function (e) { if (Antre.d.length) { e.preventDefault(); e.returnValue = ''; } });

  /* ===================== SESI ===================== */
  var Sesi = {
    saya: null, boot: null, ingat: false, sem: '',
    simpanan: function () { return simpanan(this.ingat); },
    muat: function () { var t = baca(simpanan(true), 'jdg_token'); this.ingat = !!t; t = t || baca(simpanan(false), 'jdg_token'); API.token = t || ''; if (!t) return false; try { var b = JSON.parse(baca(this.simpanan(), 'jdg_boot') || 'null'); if (b) { this.boot = b; this.saya = b.saya; Data.pulihkan(b.saya.id); } } catch (e) { } return true; },
    gantiToken: function (t) { API.token = t; tulis(this.simpanan(), 'jdg_token', t); },
    pakaiBoot: function (b) { var lama = this.boot ? sidik(this.boot) : ''; this.boot = b; this.saya = b.saya; tulis(this.simpanan(), 'jdg_boot', JSON.stringify(b)); tulis(simpanan(true), 'jdg_sekolah', b.sekolah); if (sidik(b) !== lama) { App.cangkang(); if (Router.id === 'akun') Router.gambarUlang(); } },
    hapus: function () { [true, false].forEach(function (x) { buang(simpanan(x), 'jdg_token'); buang(simpanan(x), 'jdg_boot'); }); API.token = ''; this.saya = null; this.boot = null; this.sem = ''; Antre.d = []; Antre.jalan = false; Antre.tanda(); Data.kosongkan(); App.H = {}; },
    berakhir: function (p) { if (!API.token) return; this.hapus(); App.tutupModal(); App.cangkang(); W.location.hash = '#/masuk'; Toast.tampil(p || 'Sesi berakhir. Silakan masuk kembali.', 'info'); },
    /* Semester yang sedang dilihat; kosong berarti semester aktif */
    S: function (x) { return Object.assign(this.sem && this.boot && this.sem !== this.boot.semester.aktif ? { semester: this.sem } : {}, x || {}); },
    semester: function () { var b = this.boot.semester, id = this.sem || b.aktif; return b.daftar.filter(function (s) { return s.id === id; })[0] || b.daftar[0]; },
    segarkanBoot: function () { if (!API.token) return Promise.resolve(); return API.panggil('auth.boot', {}, { diam: true }).then(function (r) { Sesi.pakaiBoot(r.data); }, function () { }); },
    punya: function (p) { return !!this.saya && this.saya.peran.indexOf(p) > -1; }
  };

  /* ===================== ROUTER ===================== */
  /* Halaman: { judul, publik, kerangka, muat(q) → [[aksi,payload]], gambar(data, q) → html, pasang(el, data, q) } */
  var Hal = {}, Router = {
    id: '', q: {}, seq: 0, siap: false,
    urai: function () { var h = W.location.hash.replace(/^#\/?/, ''), p = h.split('?'), s = p[0].split('/'), q = {}; (p[1] || '').split('&').forEach(function (x) { if (x) { var k = x.split('='); q[k[0]] = decodeURIComponent(k[1] || ''); } }); if (s[1]) q._ = s[1]; return { id: s[0], q: q }; },
    buka: function (h, ganti) { if (ganti) W.location.replace('#/' + h); else W.location.hash = '#/' + h; },
    tampil: function () {
      var r = this.urai(), h = Hal[r.id], self = this;
      if (!h || (!h.publik && !API.token)) return this.buka(API.token ? 'beranda' : 'masuk', true);
      if (r.id === 'masuk' && API.token) return this.buka('beranda', true);
      if (!h.publik && Sesi.boot && Sesi.boot.wajibGanti && r.id !== 'sandi') return this.buka('sandi', true);
      if (!h.publik && Sesi.boot && !h.bebas && Sesi.boot.menu.indexOf(h.menu || r.id) < 0) return this.buka('beranda', true);
      var pindah = r.id !== this.id; this.id = r.id; this.q = r.q; var seq = ++this.seq; this.siap = false; App.tutupModal(); App.tandaiMenu(h.menu || r.id); document.title = h.judul + ' · Job Desk Guru';
      var isi = U.qs('#isi'), butuh = h.muat ? h.muat(r.q) : [];
      if (butuh.every(function (x) { return Data.intip(x[0], x[1]) !== undefined; })) { butuh.forEach(function (x) { Data.ambil(x[0], x[1]); }); return this.pasang(h, pindah); }
      var t = setTimeout(function () { if (seq === self.seq && !self.siap) isi.innerHTML = App.kerangka(h.kerangka); }, 90); if (pindah) W.scrollTo(0, 0);
      Promise.all(butuh.map(function (x) { return Data.ambil(x[0], x[1]); })).then(function () { clearTimeout(t); if (seq === self.seq) self.pasang(h, pindah); }, function (e) {
        clearTimeout(t); if (seq !== self.seq || e.code === 'AUTH_REQUIRED') return; self.siap = false;
        isi.innerHTML = '<div class="hal"><div class="kartu kosong">' + U.ikon(e.code === 'JARINGAN' ? 'luring' : 'peringatan', 'besar') + '<h2>Data belum bisa dimuat</h2><p>' + U.esc(e.message) + '</p><button class="tbl utama" data-a="ulangi">' + U.ikon('segar') + 'Coba Lagi</button></div></div>';
      });
    },
    pasang: function (h, atas) {
      var isi = U.qs('#isi'), q = this.q, d = (h.muat ? h.muat(q) : []).map(function (x) { return Data.intip(x[0], x[1]); });
      var a = document.activeElement, id = a && a.id && isi.contains(a) ? a.id : '', nilai = id && 'value' in a ? a.value : null, s = null, gulir = {}; try { s = id ? [a.selectionStart, a.selectionEnd] : null; } catch (e) { }
      U.qsa('[data-gulir]', isi).forEach(function (x) { gulir[x.dataset.gulir] = [x.scrollTop, x.scrollLeft]; });
      isi.innerHTML = '<div class="hal' + (atas ? ' masuk' : '') + '">' + h.gambar(d, q) + '</div>'; this.siap = true; if (atas) W.scrollTo(0, 0);
      U.qsa('[data-gulir]', isi).forEach(function (x) { var g = gulir[x.dataset.gulir]; if (g) { x.scrollTop = g[0]; x.scrollLeft = g[1]; } });
      if (id) { var b = document.getElementById(id); if (b) { if (nilai !== null && b.value !== nilai && b.tagName !== 'SELECT') b.value = nilai; b.focus({ preventScroll: true }); try { if (s && s[0] !== null) b.setSelectionRange(s[0], s[1]); } catch (e) { } } }
      if (h.pasang) h.pasang(isi, d, q);
    },
    /* Gambar ulang halaman yang sama dari data tersimpan: tanpa jaringan, tanpa kedip, posisi gulir tetap. */
    gambarUlang: function () { var h = Hal[this.id]; if (!h || !this.siap) return; if ((h.muat ? h.muat(this.q) : []).some(function (x) { return Data.intip(x[0], x[1]) === undefined; })) return this.tampil(); this.pasang(h, false); },
    berubah: function (k) { var h = Hal[this.id]; if (h && this.siap && h.muat && h.muat(this.q).some(function (x) { return Data.k(x[0], x[1]) === k; })) { if (!this._t) { var self = this; this._t = setTimeout(function () { self._t = null; self.gambarUlang(); }, 30); } } }
  };
  W.addEventListener('hashchange', function () { Router.tampil(); });

  /* ===================== PENDENGAR TUNGGAL ===================== */
  var Aksi = { ulangi: function () { Router.tampil(); } }, Ketik = {};
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return; var f = Aksi[b.dataset.a]; if (f) { if (b.tagName !== 'A' || !b.getAttribute('href')) e.preventDefault(); f(b, e); } });
  document.addEventListener('submit', function (e) { var f = Aksi[e.target.dataset.kirim]; if (f) { e.preventDefault(); f(e.target, e); } });
  document.addEventListener('input', function (e) { var f = e.target.dataset && Ketik[e.target.dataset.i]; if (f) f(e.target, e); });
  document.addEventListener('change', function (e) { var f = e.target.dataset && Aksi[e.target.dataset.c]; if (f) f(e.target, e); });
  /* Data diambil saat kursor atau jari menyentuh menu, sebelum klik selesai. */
  var niat = {}; ['pointerover', 'pointerdown', 'focusin'].forEach(function (n) { document.addEventListener(n, function (e) { var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a || !Sesi.boot) return; var id = a.getAttribute('href').slice(2).split(/[?/]/)[0], h = Hal[id]; if (!h || !h.muat || Date.now() - (niat[id] || 0) < 20000) return; niat[id] = Date.now(); Data.dulu(h.muat({}), true); }, { passive: true }); });

  W.JDG = { CFG: CFG, VERSI: VERSI, U: U, API: API, Data: Data, Antre: Antre, Sesi: Sesi, Router: Router, Hal: Hal, Aksi: Aksi, Ketik: Ketik, Toast: Toast, Galat: Galat, BLN: BLN, HARI: HARI, baca: baca, tulis: tulis, simpanan: simpanan };
  var App = W.JDG.App = { H: {} };
})(window);
