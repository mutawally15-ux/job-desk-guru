/* app.js — kerangka aplikasi: menu, jendela, halaman masuk, ganti sandi, akun & notifikasi, verifikasi rapor. */
(function (W) {
  'use strict';
  var J = W.JDG, U = J.U, e = U.esc, ik = U.ikon, S = J.Sesi, A = J.Aksi, K = J.Ketik, D = J.Data, App = J.App;
  var M = App.menu = { beranda: ['Beranda', 'beranda'], tugas: ['Tugas', 'tugas'], periksa: ['Pemeriksaan', 'periksa', 'Periksa'], persetujuan: ['Persetujuan', 'setuju', 'Setujui'], tambahan: ['Tambahan', 'tambahan'], hadir: ['Kehadiran', 'hadir', 'Hadir'], rapor: ['Rapor', 'rapor'], insentif: ['Insentif', 'insentif'], atur: ['Pengaturan', 'atur'], log: ['Log', 'log'], akun: ['Akun', 'akun'] };
  App.WARNA = { 'Dinilai': 'hijau', 'Menunggu Pemeriksaan': 'kuning', 'Perlu Perbaikan': 'oranye', 'Tidak Dikerjakan': 'merah', 'Belum Dikirim': 'abu', 'Disetujui': 'hijau', 'Ditolak': 'merah', 'Menunggu Kepsek': 'kuning', 'Menunggu Yayasan': 'kuning' };
  App.pil = function (t, w, i) { return '<span class="pil ' + (w || App.WARNA[t] || 'abu') + '">' + (i ? ik(i) : '') + e(t) + '</span>'; };
  App.IKON = { ADM: 'buku', PBL: 'catatan', PNL: 'nilai', HDR: 'jam', PDP: 'orang', '': 'tugas' };
  App.kosong = function (i, j, p, t) { return '<div class="kartu kosong">' + ik(i, 'besar') + '<h2>' + e(j) + '</h2><p>' + e(p) + '</p>' + (t || '') + '</div>'; };
  App.kepala = function (j, sub, kanan, pil) { return '<div class="kepala"><div><h1>' + e(j) + (pil || '') + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (kanan ? '<div class="kanan">' + kanan + '</div>' : '') + '</div>'; };
  App.chipBulan = function (b, pilih, aksi, titik) { return '<div class="chips" role="group" aria-label="Pilih bulan" data-gulir="bulan">' + b.map(function (x) { return '<button type="button" class="chip' + (x === pilih ? ' on' : '') + '" data-a="' + aksi + '" data-v="' + x + '" aria-pressed="' + (x === pilih) + '">' + U.bln(x) + (titik && titik[x] ? '<i class="titik"></i>' : '') + '</button>'; }).join('') + '</div>'; };
  App.segmen = function (d, pilih, aksi) { return '<div class="segmen" role="group">' + d.map(function (x) { return '<button type="button" class="' + (x[0] === pilih ? 'on' : '') + '" data-a="' + aksi + '" data-v="' + x[0] + '" aria-pressed="' + (x[0] === pilih) + '">' + e(x[1]) + (x[2] ? ' <span class="n">' + x[2] + '</span>' : '') + '</button>'; }).join('') + '</div>'; };
  App.kerangka = function (j) { var k = function (n, c) { var s = ''; for (var i = 0; i < n; i++) s += '<div class="kartu rangka ' + (c || '') + '"><i></i><i></i><i></i></div>'; return s; }; return '<div class="hal" aria-busy="true" aria-label="Memuat"><div class="rangka-h"></div>' + (j === 'kisi' ? '<div class="g3">' + k(6, 't') + '</div>' : j === 'dua' ? '<div class="g2">' + k(6) + '</div>' : '<div class="g3">' + k(3) + '</div>' + k(1, 'tt')) + '</div>'; };

  /* ===================== KERANGKA ===================== */
  App.cangkang = function () {
    var a = U.qs('#atas'), b = U.qs('#bawah'), B = S.boot; document.body.classList.toggle('dalam', !!B && !B.wajibGanti);
    if (!B || B.wajibGanti) { a.innerHTML = b.innerHTML = ''; return; }
    var baru = App.notifBaru(), le = B.lencana || {}, s = S.semester(), m = B.menu.filter(function (x) { return x !== 'akun'; });
    var utama = ['beranda', 'tugas', 'periksa', 'persetujuan', 'rapor', 'insentif', 'hadir', 'tambahan', 'log', 'atur'].filter(function (x) { return m.indexOf(x) > -1; }).slice(0, 4), bw = m.filter(function (x) { return utama.indexOf(x) > -1; }).concat('akun');
    var n = function (x) { return le[x] ? '<span class="n">' + (le[x] > 99 ? '99+' : le[x]) + '</span>' : ''; };
    a.innerHTML = '<a class="merek" href="#/beranda" aria-label="Beranda"><span class="logo">' + ik('sekolah') + '</span><b>Manajemen Job Desk Guru</b></a><nav class="tab" aria-label="Menu utama">' + m.map(function (x) { return '<a href="#/' + x + '" data-m="' + x + '">' + M[x][0] + n(x) + '</a>'; }).join('') + '</nav><div class="alat"><label class="sem"><span class="sr">Semester</span><select data-c="gantiSemester" id="pilih-semester">' + B.semester.daftar.map(function (x) { return '<option value="' + x.id + '"' + (x.id === s.id ? ' selected' : '') + '>' + e(x.nama) + (x.terkunci ? ' 🔒' : '') + '</option>'; }).join('') + '</select>' + ik('bawah') + '</label><button type="button" class="bulat" data-a="lonceng" aria-label="Notifikasi' + (baru ? ', ' + baru + ' baru' : '') + '">' + ik('lonceng') + (baru ? '<i class="titik"></i>' : '') + '</button><a class="avatar" href="#/akun" data-m="akun" aria-label="Akun ' + e(S.saya.nama) + '">' + e(U.inisial(S.saya.nama)) + '</a></div>';
    b.innerHTML = bw.map(function (x) { return '<a href="#/' + x + '" data-m="' + x + '">' + ik(M[x][1]) + '<span>' + (M[x][2] || M[x][0]) + '</span>' + n(x) + '</a>'; }).join('');
    App.tandaiMenu(J.Hal[J.Router.id] && J.Hal[J.Router.id].menu || J.Router.id);
  };
  App.tandaiMenu = function (id) { U.qsa('[data-m]').forEach(function (a) { var on = a.dataset.m === id; a.classList.toggle('on', on); if (on) { a.setAttribute('aria-current', 'page'); if (a.parentNode.classList.contains('tab')) { var p = a.parentNode; p.scrollLeft = a.offsetLeft - p.clientWidth / 2 + a.offsetWidth / 2; } } else a.removeAttribute('aria-current'); }); };
  A.gantiSemester = function (x) { S.sem = x.value === S.boot.semester.aktif ? '' : x.value; App.H = {}; J.Router.tampil(); };

  /* ===================== JENDELA ===================== */
  App.modal = function (judul, isi, o) {
    o = o || {}; App.tutupModal(true); var d = document.createElement('dialog'); d.className = 'modal ' + (o.kelas || ''); d.setAttribute('aria-labelledby', 'mj');
    d.innerHTML = '<div class="m-atas"><div><h2 id="mj">' + e(judul) + '</h2>' + (o.sub ? '<p>' + o.sub + '</p>' : '') + '</div><button type="button" class="bulat" data-a="tutupModal" aria-label="Tutup">' + ik('tutup') + '</button></div><div class="m-isi">' + isi + '</div>';
    document.body.appendChild(d); d.addEventListener('close', function () { var t = U.qs('#toast'); if (d.contains(t)) document.body.appendChild(t); d.remove(); if (o.tutup) o.tutup(); }); d.addEventListener('pointerdown', function (ev) { if (ev.target === d) d.close(); });
    if (d.showModal) d.showModal(); else d.setAttribute('open', ''); var f = U.qs('[autofocus]', d); if (f && W.matchMedia('(min-width:700px)').matches) f.focus(); return d;
  };
  App.tutupModal = function (diam) { U.qsa('dialog.modal').forEach(function (d) { if (d.close) d.close(); else d.remove(); }); };
  A.tutupModal = function () { App.tutupModal(); };
  /* Konfirmasi, bisa meminta alasan tertulis */
  App.tanya = function (o) { return new Promise(function (ok) { var jadi = false; App._ya = function (f) { var v = o.alasan ? U.qs('textarea', f).value.trim() : true; if (o.alasan && v.length < (o.min || 1)) { App.salah(f, { alasan: o.min > 1 ? 'Tulis minimal ' + o.min + ' karakter.' : 'Alasan wajib diisi.' }); return; } jadi = true; App.tutupModal(); ok(v); };
    App.modal(o.judul, '<form data-kirim="ya"><p>' + (o.html || e(o.pesan)) + '</p>' + (o.alasan ? '<div class="f"><label for="ta">' + e(o.alasan) + '</label><textarea id="ta" name="alasan" rows="3" maxlength="500" autofocus></textarea></div>' : '') + '<div class="m-bawah"><button type="button" class="tbl" data-a="tutupModal">Batal</button><button class="tbl ' + (o.bahaya ? 'bahaya' : 'utama') + '">' + e(o.tombol || 'Lanjutkan') + '</button></div></form>', { kelas: 'kecil', tutup: function () { if (!jadi) ok(false); } }); }); };
  A.ya = function (f) { App._ya(f); };
  App.salah = function (f, m, umum) { U.qsa('.f.salah', f).forEach(function (x) { x.classList.remove('salah'); U.qs('.er', x).remove(); }); var p; Object.keys(m || {}).forEach(function (k) { var i = f.elements[k]; if (!i) { umum = umum || m[k]; return; } var w = i.closest('.f'); w.classList.add('salah'); w.insertAdjacentHTML('beforeend', '<span class="er" role="alert">' + e(m[k]) + '</span>'); if (!p) p = i; }); var g = U.qs('.galat', f); if (g) { g.hidden = !umum; g.innerHTML = umum ? ik('peringatan') + '<span>' + e(umum) + '</span>' : ''; } if (p) p.focus(); };
  App.sibuk = function (b, t) { if (!b) return function () { }; var a = b.innerHTML; b.disabled = true; b.innerHTML = '<i class="putar"></i>' + e(t || 'Memproses…'); return function () { b.disabled = false; b.innerHTML = a; }; };
  App.f = function (n, l, v, o) { o = o || {}; var id = 'f-' + n, at = ' id="' + id + '" name="' + n + '"' + (o.a || ''); return '<div class="f' + (o.k ? ' ' + o.k : '') + '"><label for="' + id + '">' + e(l) + '</label>' + (o.pilih ? '<select' + at + '>' + o.pilih.map(function (x) { return '<option value="' + e(x[0]) + '"' + (String(x[0]) === String(v) ? ' selected' : '') + '>' + e(x[1]) + '</option>'; }).join('') + '</select>' : o.baris ? '<textarea' + at + ' rows="' + o.baris + '" maxlength="' + (o.maks || 500) + '" placeholder="' + e(o.ph || '') + '">' + e(v) + '</textarea>' : '<input' + at + ' type="' + (o.t || 'text') + '" value="' + e(v) + '" placeholder="' + e(o.ph || '') + '"' + (o.maks ? ' maxlength="' + o.maks + '"' : '') + '>') + (o.ket ? '<small>' + o.ket + '</small>' : '') + '</div>'; };
  App.saklar = function (n, l, v) { return '<label class="saklar"><input type="checkbox" name="' + n + '"' + (v ? ' checked' : '') + '><i></i><span>' + e(l) + '</span></label>'; };

  /* ===================== MASUK ===================== */
  var kartuDepan = function (isi, sub) { return '<div class="depan"><div class="kartu masuk-k"><span class="logo besar">' + ik('sekolah') + '</span><h1>Manajemen Job Desk Guru</h1><p class="sekolah" id="nm-sekolah">' + e(sub === undefined ? J.baca(J.simpanan(true), 'jdg_sekolah') || ' ' : sub) + '</p>' + isi + '</div></div>'; };
  var mata = '<button type="button" class="mata" data-a="mata" aria-label="Tampilkan sandi">' + ik('lihat') + '</button>';
  A.mata = function (b) { var i = U.qs('input', b.parentNode), t = i.type === 'password'; i.type = t ? 'text' : 'password'; b.innerHTML = ik(t ? 'sembunyi' : 'lihat'); b.setAttribute('aria-label', t ? 'Sembunyikan sandi' : 'Tampilkan sandi'); };
  J.Hal.masuk = {
    judul: 'Masuk', publik: true,
    gambar: function () {
      if (!J.API.siap() && !J.demo) return kartuDepan('<div class="galat">' + ik('peringatan') + '<span>Konfigurasi belum lengkap. Isi <b>GAS_URL</b> di berkas <code>js/config.js</code> dengan URL Aplikasi Web Apps Script, lalu kirim ulang ke GitHub.</span></div>', 'Belum terhubung ke server');
      return kartuDepan('<form data-kirim="masuk" novalidate><div class="f"><label for="u">Username</label><div class="kotak">' + ik('akun') + '<input id="u" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="Masukkan username Anda"></div></div><div class="f"><label for="p">Kata Sandi</label><div class="kotak">' + ik('kunci') + '<input id="p" name="sandi" type="password" autocomplete="current-password" placeholder="Masukkan kata sandi">' + mata + '</div></div><label class="cek"><input type="checkbox" name="ingat"><span>Tetap masuk di perangkat ini</span></label><button class="tbl utama lebar">Masuk</button><div class="galat" role="alert" hidden></div></form>' + (App.chipDemo ? App.chipDemo() : '<p class="redup">Lupa kata sandi? Hubungi admin sekolah.</p>'));
    },
    pasang: function () { if (J.API.siap() && !this._h) { this._h = 1; J.API.hangatkan().then(function (d) { if (d.sekolah) { J.tulis(J.simpanan(true), 'jdg_sekolah', d.sekolah); var n = U.qs('#nm-sekolah'); if (n) n.textContent = d.sekolah; } }); } var u = U.qs('#u'); if (u && W.matchMedia('(min-width:700px)').matches) u.focus(); }
  };
  /* Masuk, data awal, dan dashboard diambil dalam SATU panggilan. */
  A.masuk = function (f) {
    var u = f.username.value.trim(), p = f.sandi.value; if (!u || !p) return App.salah(f, {}, 'Isi username dan kata sandi.');
    var ingat = f.ingat.checked, lepas = App.sibuk(U.qs('.utama', f), 'Masuk…'); App.salah(f, {});
    J.API.panggil('auth.login', { username: u, sandi: p, ingat: ingat }, { sesudah: [['auth.boot', {}], ['dash.data', {}]] }).then(function (r) {
      S.hapus(); S.ingat = ingat; S.gantiToken(r.data.token); var x = r.sesudah || [];
      if (x[1] && x[1].ok) D.isi(D.k('dash.data', {}), x[1].data); if (!x[0] || !x[0].ok) throw new J.Galat('SERVER', 'Data awal gagal dimuat. Coba lagi.');
      S.pakaiBoot(x[0].data); J.Router.buka(r.data.wajibGanti ? 'sandi' : 'beranda'); App.siapkan();
    }).catch(function (er) { lepas(); App.salah(f, {}, er.message); f.sandi.select(); });
  };
  J.Hal.sandi = {
    judul: 'Ganti sandi', bebas: true, gambar: function () { return kartuDepan('<p class="tengah">Ini login pertama Anda. Buat kata sandi baru untuk melanjutkan.</p>' + formSandi(true)); }
  };
  function formSandi(w) { var i = function (n, l, a, ph) { return '<div class="f"><label for="s-' + n + '">' + l + '</label><div class="kotak">' + ik('kunci') + '<input id="s-' + n + '" name="' + n + '" type="password" autocomplete="' + a + '" placeholder="' + ph + '">' + mata + '</div></div>'; }; return '<form data-kirim="gantiSandi" novalidate class="' + (w ? '' : 'baris3') + '">' + i('lama', w ? 'Sandi dari admin' : 'Sandi lama', 'current-password', 'Sandi saat ini') + i('baru', 'Sandi baru', 'new-password', 'Minimal 8 karakter, huruf dan angka') + i('ulang', 'Ulangi sandi baru', 'new-password', 'Ketik sekali lagi') + '<button class="tbl utama' + (w ? ' lebar' : '') + '">' + ik('simpan') + 'Simpan Kata Sandi</button><div class="galat" role="alert" hidden></div>' + (w ? '<button type="button" class="tbl polos lebar" data-a="keluar">Keluar</button>' : '') + '</form>'; }
  A.gantiSandi = function (f) {
    var m = {}, b = f.baru.value; if (!f.lama.value) m.lama = 'Wajib diisi.'; if (b.length < 8 || !/\d/.test(b) || !/[a-z]/i.test(b)) m.baru = 'Minimal 8 karakter, memuat huruf dan angka.'; else if (b !== f.ulang.value) m.ulang = 'Tidak sama dengan sandi baru.'; if (Object.keys(m).length) return App.salah(f, m);
    App.salah(f, {}); var lepas = App.sibuk(U.qs('.utama', f), 'Menyimpan…');
    J.Antre.simpan('auth.gantiSandi', { lama: f.lama.value, baru: b, ingat: S.ingat }, { sesudah: [], gagal: function (er) { lepas(); App.salah(f, er.fields || {}, er.fields ? '' : er.message); } }).then(function (d) { if (!d.token) return S.berakhir('Kata sandi sudah diganti. Silakan masuk dengan sandi baru.'); S.gantiToken(d.token); J.Toast.tampil('Kata sandi berhasil diganti'); D.kosongkan(); return S.segarkanBoot().then(function () { if (J.Router.id === 'sandi') J.Router.buka('beranda'); else f.reset(); lepas(); App.siapkan(); }); }, function () { });
  };
  A.keluar = function () { if (J.Antre.d.length) return J.Toast.tampil('Tunggu, perubahan sedang disimpan.', 'info'); S.hapus(); App.cangkang(); J.Router.buka('masuk'); };

  /* ===================== AKUN & NOTIFIKASI ===================== */
  function dibaca() { return J.baca(J.simpanan(true), 'jdg_notif_' + S.saya.id) || ''; }
  App.notifBaru = function () { var d = dibaca(); return (S.boot && S.boot.notif || []).filter(function (n) { return n.w > d; }).length; };
  var JN = { tenggat: ['jam', 'kuning'], perbaiki: ['catatan', 'oranye'], nilai: ['sah', 'hijau'] };
  App.daftarNotif = function () { var d = dibaca(), n = S.boot.notif || []; return n.length ? '<ul class="notif">' + n.map(function (x) { var j = JN[x.j] || JN.nilai; return '<li><a href="' + e(x.l) + '"><span class="bulat-i ' + j[1] + '">' + ik(j[0]) + '</span><span><b>' + e(x.t) + '</b><span>' + e(x.k) + '</span><small>' + U.lalu(x.w) + '</small></span>' + (x.w > d ? '<i class="titik"></i>' : '') + '</a></li>'; }).join('') + '</ul>' : '<p class="redup">Belum ada notifikasi. Pengingat tenggat, permintaan perbaikan, dan hasil penilaian akan muncul di sini.</p>'; };
  A.lonceng = function () { App.modal('Notifikasi', App.daftarNotif() + (App.notifBaru() ? '<div class="m-bawah"><button type="button" class="tbl" data-a="bacaSemua">' + ik('semua') + 'Tandai semua dibaca</button></div>' : ''), { kelas: 'samping' }); };
  A.bacaSemua = function () { J.tulis(J.simpanan(true), 'jdg_notif_' + S.saya.id, U.hariIni() + ' ' + new Date().toTimeString().slice(0, 8)); App.tutupModal(); App.cangkang(); if (J.Router.id === 'akun') J.Router.gambarUlang(); };
  App.namaPeran = function (u) { return u.peran.map(function (p) { return p === 'KEPSEK' ? 'Kepala Sekolah' : p === 'WAKA' ? 'Waka ' + (u.namaBidang || u.bidang) : p === 'YAYASAN' ? 'Wakil Yayasan' : p === 'PIKET' ? 'Petugas Piket' : 'Guru'; }).concat(u.wali ? ['Wali Kelas ' + u.wali] : []); };
  J.Hal.akun = {
    judul: 'Akun', gambar: function () {
      var s = S.saya, n = App.notifBaru(), lain = S.boot.menu.filter(function (x) { return x !== 'akun' && !U.qs('#bawah [data-m="' + x + '"]'); });
      return App.kepala('Akun & Notifikasi', 'Kelola pemberitahuan dan keamanan akun Anda.') + (lain.length ? '<div class="menu-lain">' + lain.map(function (x) { return '<a class="kartu" href="#/' + x + '">' + ik(M[x][1]) + '<b>' + M[x][0] + '</b>' + ik('kanan') + '</a>'; }).join('') + '</div>' : '') +
        '<div class="g2"><section class="kartu"><div class="k-atas"><h2>' + ik('lonceng') + 'Notifikasi' + (n ? '<span class="n">' + n + '</span>' : '') + '</h2>' + (n ? '<button type="button" class="tbl kecil" data-a="bacaSemua">' + ik('semua') + 'Tandai dibaca</button>' : '') + '</div>' + App.daftarNotif() + '</section><section class="kartu"><div class="profil"><span class="avatar besar">' + e(U.inisial(s.nama)) + '</span><div><h2>' + e(s.nama) + '</h2><p class="redup">' + e(s.username) + (s.email ? ' · ' + e(s.email) : '') + (s.mapel ? ' · ' + e(s.mapel) : '') + '</p><p>' + App.namaPeran(s).map(function (x) { return App.pil(x, 'biru'); }).join(' ') + '</p></div></div><h3>' + ik('sandi') + 'Ganti Kata Sandi</h3>' + formSandi(false) + '<hr><button type="button" class="tbl bahaya" data-a="keluar">' + ik('keluar') + 'Keluar</button><p class="redup kaki">Versi ' + e(J.VERSI) + (S.boot.versi !== J.VERSI ? ' · server ' + e(S.boot.versi) : '') + '</p></section></div>';
    }
  };

  /* ===================== VERIFIKASI QR (publik) ===================== */
  J.Hal.v = {
    judul: 'Verifikasi Rapor', publik: true, muat: function (q) { return [['verifikasi.cek', { kode: q._ || '' }]]; },
    gambar: function (d) {
      var r = d[0], X = { ASLI: ['oke', 'hijau', 'Rapor Asli', 'Dokumen rapor ini terverifikasi sah dan tercatat dalam sistem.'], DICABUT: ['peringatan', 'kuning', 'Rapor Tidak Berlaku', 'Rapor ini pernah terbit, tetapi sudah dicabut dan diganti versi baru. Minta rapor terbaru kepada pemiliknya.'], TIDAK_ADA: ['batal', 'merah', 'Rapor Tidak Ditemukan', 'Kode ini tidak tercatat dalam sistem. Periksa kembali kode QR pada dokumen.'] }[r.status];
      return '<div class="depan"><div class="kartu masuk-k verif">' + App.pil('Manajemen Job Desk Guru', 'biru', 'perisai') + '<span class="cap ' + X[1] + '">' + ik(X[0]) + '</span><h1>' + X[2] + '</h1><p>' + X[3] + '</p>' + (r.nama ? '<dl><div><dt>Nama</dt><dd>' + e(r.nama) + '</dd></div><div><dt>Semester</dt><dd>' + e(r.semester) + '</dd></div><div><dt>Tanggal terbit</dt><dd>' + U.tgl(r.terbit) + '</dd></div><div><dt>Sekolah</dt><dd>' + e(r.sekolah) + '</dd></div></dl><p class="catat">' + ik('kunci') + 'Poin dan insentif tidak ditampilkan di halaman ini.</p>' : '') + '</div></div>';
    }
  };

  /* ===================== MULAI ===================== */
  /* Setelah masuk: data semua menu milik pengguna diambil di latar, sehingga menu pertama kali dibuka pun langsung tampil. */
  App.siapkan = function () { if (!S.boot || S.boot.wajibGanti) return; var a = []; S.boot.menu.forEach(function (m) { var h = J.Hal[m]; if (h && h.muat) a = a.concat(h.muat({})); }); D.dulu(a); };
  App.mulai = function () {
    var ada = S.muat(); App.cangkang();
    if (ada && S.boot) { J.Router.tampil(); S.segarkanBoot().then(App.siapkan); }           // muat ulang halaman: layar langsung tampil, server menyusul
    else if (ada) { U.qs('#isi').innerHTML = App.kerangka('kisi'); Promise.all([J.API.panggil('auth.boot', {}), D.ambil('dash.data', {})]).then(function (r) { S.pakaiBoot(r[0].data); J.Router.tampil(); App.siapkan(); }, function (x) { if (x.code !== 'AUTH_REQUIRED') { J.Toast.tampil(x.message, 'gagal'); J.Router.tampil(); } }); }
    else J.Router.tampil();
    if ('serviceWorker' in navigator && J.API.siap() && !J.demo && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () { });
  };
  /* Penyegaran hemat: hanya saat tab terlihat dan pengguna aktif. */
  var gerak = Date.now(), cekT = Date.now(); ['pointerdown', 'keydown', 'scroll'].forEach(function (n) { W.addEventListener(n, function () { gerak = Date.now(); }, { passive: true }); });
  function segarkan() { cekT = Date.now(); if (!S.boot || S.boot.wajibGanti || J.Antre.d.length) return; S.segarkanBoot(); var h = J.Hal[J.Router.id]; if (h && h.muat && !h.diam) D.dulu(h.muat(J.Router.q).map(function (x) { var c = D.c[D.k(x[0], x[1])]; if (c) c.basi = true; return x; }), true); }
  setInterval(function () { if (document.visibilityState === 'visible' && Date.now() - cekT > 180000 && Date.now() - gerak < 180000) segarkan(); }, 15000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && Date.now() - cekT > 60000) segarkan(); });
  W.addEventListener('online', function () { J.API.status(false); segarkan(); }); W.addEventListener('offline', function () { J.API.status(true); });
})(window);
