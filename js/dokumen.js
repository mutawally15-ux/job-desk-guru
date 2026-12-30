/* Dokumen.gs — pembuat QR dan PDF murni JavaScript.
 * Berkas ini SAMA PERSIS dengan frontend/js/dokumen.js: peramban membuat PDF seketika, server mengarsipkannya ke Drive. */
var DOK = (function () {
  /* ===================== QR (mode byte, koreksi M, versi 1–10) ===================== */
  function qr(teks) {
    var data = [], i, j, k; teks = unescape(encodeURIComponent(teks)); for (i = 0; i < teks.length; i++) data.push(teks.charCodeAt(i));
    var EC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BL = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5], ver, kap, mentah;
    for (ver = 1; ver <= 10; ver++) {
      mentah = (16 * ver + 128) * ver + 64; if (ver > 1) { var na = Math.floor(ver / 7) + 2; mentah -= (25 * na - 10) * na - 55; if (ver > 6) mentah -= 36; }
      kap = (mentah >> 3) - EC[ver] * BL[ver]; if (4 + (ver > 9 ? 16 : 8) + data.length * 8 <= kap * 8) break;
    }
    if (ver > 10) throw new Error('Teks QR terlalu panjang.');
    var bit = [], dorong = function (v, n) { for (var x = n - 1; x >= 0; x--) bit.push((v >>> x) & 1); };
    dorong(4, 4); dorong(data.length, ver > 9 ? 16 : 8); data.forEach(function (b) { dorong(b, 8); }); dorong(0, Math.min(4, kap * 8 - bit.length)); while (bit.length % 8) bit.push(0);
    var cw = []; for (i = 0; i < bit.length; i += 8) cw.push(parseInt(bit.slice(i, i + 8).join(''), 2)); for (i = 0; cw.length < kap; i++) cw.push(i % 2 ? 0x11 : 0xEC);
    var kali = function (x, y) { var z = 0; for (var q = 7; q >= 0; q--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> q) & 1) * x; } return z; };
    var nb = BL[ver], ne = EC[ver], total = mentah >> 3, pendek = nb - total % nb, lp = Math.floor(total / nb), gen = [], akar = 1;
    for (i = 0; i < ne; i++) gen.push(i === ne - 1 ? 1 : 0); for (i = 0; i < ne; i++) { for (j = 0; j < ne; j++) { gen[j] = kali(gen[j], akar); if (j + 1 < ne) gen[j] ^= gen[j + 1]; } akar = kali(akar, 2); }
    var blok = [], pos = 0; for (i = 0; i < nb; i++) { var d = cw.slice(pos, pos + lp - ne + (i < pendek ? 0 : 1)); pos += d.length; var sisa = gen.map(function () { return 0; }); d.forEach(function (b) { var f = b ^ sisa.shift(); sisa.push(0); for (var z = 0; z < ne; z++) sisa[z] ^= kali(gen[z], f); }); if (i < pendek) d.push(-1); blok.push(d.concat(sisa)); }
    var akhir = []; for (i = 0; i < blok[0].length; i++) for (j = 0; j < nb; j++) if (blok[j][i] !== -1) akhir.push(blok[j][i]);
    var n = ver * 4 + 17, m = [], fungsi = []; for (i = 0; i < n; i++) { m.push(new Array(n).fill(0)); fungsi.push(new Array(n).fill(0)); }
    var set = function (x, y, v) { m[y][x] = v ? 1 : 0; fungsi[y][x] = 1; };
    for (i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    var cari = function (cx, cy) { for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var ds = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy; if (x >= 0 && x < n && y >= 0 && y < n) set(x, y, ds !== 2 && ds !== 4); } };
    cari(3, 3); cari(n - 4, 3); cari(3, n - 4);
    var al = []; if (ver > 1) { var q = Math.floor(ver / 7) + 2, st = Math.ceil((ver * 4 + 4) / (q * 2 - 2)) * 2; al = [6]; for (var pp = n - 7; al.length < q; pp -= st) al.splice(1, 0, pp); }
    for (i = 0; i < al.length; i++) for (j = 0; j < al.length; j++) { if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) continue; for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) set(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }
    var format = function (mask) {
      var r = mask, z; for (z = 0; z < 10; z++) r = (r << 1) ^ ((r >>> 9) * 0x537); var b = (mask << 10 | r) ^ 0x5412, g = function (x) { return (b >>> x) & 1; };
      for (z = 0; z <= 5; z++) set(8, z, g(z)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8)); for (z = 9; z < 15; z++) set(14 - z, 8, g(z));
      for (z = 0; z < 8; z++) set(n - 1 - z, 8, g(z)); for (z = 8; z < 15; z++) set(8, n - 15 + z, g(z)); set(8, n - 8, 1);
    }; format(0);
    if (ver >= 7) { var rv = ver; for (i = 0; i < 12; i++) rv = (rv << 1) ^ ((rv >>> 11) * 0x1F25); var bv = ver << 12 | rv; for (i = 0; i < 18; i++) { var a = n - 11 + i % 3, bb = Math.floor(i / 3); set(a, bb, (bv >>> i) & 1); set(bb, a, (bv >>> i) & 1); } }
    var bi = 0; for (var kn = n - 1; kn >= 1; kn -= 2) { if (kn === 6) kn = 5; for (var vt = 0; vt < n; vt++) for (j = 0; j < 2; j++) { var x = kn - j, y = ((kn + 1) & 2) === 0 ? n - 1 - vt : vt; if (!fungsi[y][x] && bi < akhir.length * 8) { m[y][x] = (akhir[bi >>> 3] >>> (7 - (bi & 7))) & 1; bi++; } } }
    var F = [function (x, y) { return (x + y) % 2; }, function (x, y) { return y % 2; }, function (x) { return x % 3; }, function (x, y) { return (x + y) % 3; }, function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2; }, function (x, y) { return x * y % 2 + x * y % 3; }, function (x, y) { return (x * y % 2 + x * y % 3) % 2; }, function (x, y) { return ((x + y) % 2 + x * y % 3) % 2; }];
    var topeng = function (f) { for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (!fungsi[y][x] && f(x, y) === 0) m[y][x] ^= 1; };
    var nilai = function () { var t = 0, gelap = 0; for (var y = 0; y < n; y++) { var a1 = 1, a2 = 1; for (var x = 0; x < n; x++) { gelap += m[y][x]; if (x) { if (m[y][x] === m[y][x - 1]) { a1++; if (a1 === 5) t += 3; else if (a1 > 5) t++; } else a1 = 1; if (m[x][y] === m[x - 1][y]) { a2++; if (a2 === 5) t += 3; else if (a2 > 5) t++; } else a2 = 1; if (y && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x] && m[y][x] === m[y - 1][x - 1]) t += 3; } } } return t + Math.floor(Math.abs(gelap * 20 - n * n * 10) / (n * n)) * 10; };
    var terbaik = 0, min = 1e9; for (k = 0; k < 8; k++) { topeng(F[k]); format(k); var v = nilai(); if (v < min) { min = v; terbaik = k; } topeng(F[k]); }
    topeng(F[terbaik]); format(terbaik); return m;
  }
  function qrSvg(teks, px) { var m = qr(teks), n = m.length, d = ''; for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (m[y][x]) d += 'M' + (x + 2) + ' ' + (y + 2) + 'h1v1h-1z'; return '<svg viewBox="0 0 ' + (n + 4) + ' ' + (n + 4) + '" width="' + px + '" height="' + px + '" shape-rendering="crispEdges" role="img" aria-label="Kode QR verifikasi"><path fill="#fff" d="M0 0h' + (n + 4) + 'v' + (n + 4) + 'H0z"/><path fill="#031D53" d="' + d + '"/></svg>'; }

  /* ===================== PDF ===================== */
  var L0 = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
  var L1 = [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584];
  var WIN = { '–': 150, '—': 151, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '…': 133, '≥': 0, '×': 215 };
  function lebar(s, u, t) { var w = 0, T = t ? L1 : L0; for (var i = 0; i < s.length; i++) w += T[s.charCodeAt(i) - 32] || 556; return w * u / 1000; }
  function lolos(s) { var o = ''; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i), h = s[i]; if (WIN[h] !== undefined) { o += WIN[h] ? '\\' + WIN[h].toString(8) : '>='; continue; } if (c > 255) { o += '?'; continue; } if (c > 126) { o += '\\' + c.toString(8); continue; } if (c < 32) { o += ' '; continue; } o += h === '(' || h === ')' || h === '\\' ? '\\' + h : h; } return o; }
  function warna(h) { return [1, 3, 5].map(function (i) { return (parseInt(h.substr(i, 2), 16) / 255).toFixed(3); }).join(' '); }
  function Pdf(l, t) { this.l = l; this.t = t; this.hal = []; this.baru(); }
  Pdf.prototype = {
    baru: function () { this.b = []; this.hal.push(this.b); return this; },
    teks: function (x, y, s, o) { o = o || {}; s = String(s === null || s === undefined ? '' : s); var u = o.u || 10, w = lebar(s, u, o.t); if (o.maks) while (s.length > 1 && w > o.maks) { s = s.replace(/.…?$/, '') + '…'; w = lebar(s, u, o.t); } if (o.r === 'kanan') x -= w; else if (o.r === 'tengah') x -= w / 2; this.b.push('BT /F' + (o.t ? 2 : 1) + ' ' + u + ' Tf ' + warna(o.w || '#031D53') + ' rg ' + x.toFixed(2) + ' ' + (this.t - y).toFixed(2) + ' Td (' + lolos(s) + ') Tj ET'); return this; },
    paragraf: function (x, y, s, l, o) { o = o || {}; var u = o.u || 10, k = String(s).split(/\s+/), br = '', self = this; k.forEach(function (w) { var c = br ? br + ' ' + w : w; if (br && lebar(c, u, o.t) > l) { self.teks(x, y, br, o); y += u * 1.4; br = w; } else br = c; }); this.teks(x, y, br, o); return y + u * 1.4; },
    kotak: function (x, y, l, t, w, r, garis) {
      var Y = this.t - y - t, f = function (n) { return n.toFixed(2); }, p; r = Math.min(r || 0, l / 2, t / 2);
      if (!r) p = f(x) + ' ' + f(Y) + ' ' + f(l) + ' ' + f(t) + ' re';
      else { var k = r * 0.5523; p = f(x + r) + ' ' + f(Y) + ' m ' + f(x + l - r) + ' ' + f(Y) + ' l ' + [x + l - r + k, Y, x + l, Y + r - k, x + l, Y + r].map(f).join(' ') + ' c ' + f(x + l) + ' ' + f(Y + t - r) + ' l ' + [x + l, Y + t - r + k, x + l - r + k, Y + t, x + l - r, Y + t].map(f).join(' ') + ' c ' + f(x + r) + ' ' + f(Y + t) + ' l ' + [x + r - k, Y + t, x, Y + t - r + k, x, Y + t - r].map(f).join(' ') + ' c ' + f(x) + ' ' + f(Y + r) + ' l ' + [x, Y + r - k, x + r - k, Y, x + r, Y].map(f).join(' ') + ' c h'; }
      this.b.push((w ? warna(w) + ' rg ' : '') + (garis ? warna(garis) + ' RG 0.8 w ' : '') + p + (w && garis ? ' B' : garis ? ' S' : ' f')); return this;
    },
    garis: function (x1, y1, x2, y2, w, tebal) { this.b.push(warna(w || '#C5E1F5') + ' RG ' + (tebal || 0.7) + ' w ' + x1.toFixed(2) + ' ' + (this.t - y1).toFixed(2) + ' m ' + x2.toFixed(2) + ' ' + (this.t - y2).toFixed(2) + ' l S'); return this; },
    qr: function (x, y, sisi, teks) { var m = qr(teks), n = m.length, s = sisi / n, d = ''; for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) if (m[i][j]) { var k = j; while (k + 1 < n && m[i][k + 1]) k++; d += (x + j * s).toFixed(3) + ' ' + (this.t - y - (i + 1) * s).toFixed(3) + ' ' + ((k - j + 1) * s).toFixed(3) + ' ' + s.toFixed(3) + ' re '; j = k; } this.b.push('0 0 0 rg ' + d + 'f'); return this; },
    simpan: function (judul) {
      var o = [], tambah = function (s) { o.push(s); return o.length; }, H = this.hal, self = this; tambah(''); tambah('');
      tambah('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'); tambah('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
      var ids = H.map(function (b) { var s = b.join('\n'), c = tambah('<< /Length ' + s.length + ' >>\nstream\n' + s + '\nendstream'); return tambah('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + self.l + ' ' + self.t + '] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + c + ' 0 R >>'); });
      o[0] = '<< /Type /Catalog /Pages 2 0 R /Lang (id-ID) >>'; o[1] = '<< /Type /Pages /Kids [' + ids.map(function (i) { return i + ' 0 R'; }).join(' ') + '] /Count ' + ids.length + ' >>'; var info = tambah('<< /Title (' + lolos(judul || 'Dokumen') + ') /Producer (Manajemen Job Desk Guru) >>');
      var out = '%PDF-1.4\n', off = []; o.forEach(function (s, i) { off.push(out.length); out += (i + 1) + ' 0 obj\n' + s + '\nendobj\n'; }); var x = out.length;
      return out + 'xref\n0 ' + (o.length + 1) + '\n0000000000 65535 f \n' + off.map(function (n) { return ('000000000' + n).slice(-10) + ' 00000 n \n'; }).join('') + 'trailer\n<< /Size ' + (o.length + 1) + ' /Root 1 0 R /Info ' + info + ' 0 R >>\nstartxref\n' + x + '\n%%EOF';
    }
  };

  /* ---------- pembantu ---------- */
  var BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var ASP = { ADM: 'Administrasi', PBL: 'Pembelajaran', PNL: 'Penilaian', HDR: 'Kehadiran', PDP: 'Perwalian/pendampingan' };
  function angka(n) { var p = String(Math.round((+n || 0) * 10) / 10).split('.'); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (p[1] ? ',' + p[1] : ''); }
  function rupiah(n) { return 'Rp' + angka(Math.round(+n || 0)); }
  function tgl(s) { if (!s) return '-'; var p = String(s).slice(0, 10).split('-'); return +p[2] + ' ' + BLN[+p[1] - 1] + ' ' + p[0]; }
  function kepala(d, judul, sub, kanan) {
    d.kotak(0, 0, d.l, 82, '#0468CF').kotak(0, 82, d.l, 4, '#FEC521');
    d.teks(40, 36, judul, { u: 18, t: 1, w: '#FFFFFF', maks: d.l - 260 }).teks(40, 56, sub, { u: 10.5, w: '#FFFFFF', maks: d.l - 260 });
    if (kanan) kanan.forEach(function (s, i) { d.teks(d.l - 40, 34 + i * 15, s, { u: 10, w: '#FFFFFF', r: 'kanan', t: i === 0, maks: 210 }); });
  }

  /* ===================== RAPOR ===================== */
  /* o = data aksi rapor.detail; url = alamat verifikasi (kosong bila semester belum dikunci) */
  function rapor(o, url) {
    var d = new Pdf(595, 842), r = o.r, waka = o.jenis === 'WAKA', X = 40, W = 515, y = 112;
    kepala(d, waka ? 'Rapor Kinerja Waka' : 'Rapor Kinerja Guru', 'Semester ' + o.namaSemester, [o.sekolah || 'Sekolah', o.yayasan || '', url ? '' : 'SEMENTARA, belum final']);
    d.teks(X, y, r.nama, { u: 16, t: 1, maks: 330 });
    var ket = waka ? ['Waka ' + (o.namaBidang || '')] : [r.mapel || '', r.wali ? 'Wali kelas ' + r.wali : '', r.tetap ? 'Guru tetap yayasan' : 'Bukan guru tetap'].filter(Boolean);
    d.teks(X, y + 17, ket.join('  •  '), { u: 10, w: '#40557F', maks: W });
    y += 36;
    var kotak = waka ? [['Total skor', angka(r.total), 'dari ' + angka(r.maksN)], ['Tugas dinilai', angka(r.n), 'tugas'], ['Capaian', r.maksN ? angka(r.total / r.maksN * 100) + '%' : '-', 'dari skor maksimal']]
      : [['Total poin', angka(r.total), 'job desk + tambahan'], ['Poin job desk', angka(r.job), 'batas ' + angka(o.batas)], ['Pekerjaan tambahan', angka(r.tambah), 'poin disetujui'], ['Peringkat', r.rank + ' dari ' + o.dari, 'guru']];
    var lk = (W - 10 * (kotak.length - 1)) / kotak.length;
    kotak.forEach(function (k, i) { var x = X + i * (lk + 10); d.kotak(x, y, lk, 62, i ? '#E5F4FD' : '#0468CF', 10); d.teks(x + 12, y + 18, k[0], { u: 9, w: i ? '#40557F' : '#FFFFFF' }).teks(x + 12, y + 40, k[1], { u: 18, t: 1, w: i ? '#031D53' : '#FFFFFF', maks: lk - 20 }).teks(x + 12, y + 54, k[2], { u: 8, w: i ? '#40557F' : '#FFFFFF' }); });
    y += 86;
    d.teks(X, y, 'Nilai per bulan', { u: 12, t: 1 }); y += 10;
    var kol = waka ? [['Bulan', X + 10], ['Tugas dinilai', 300], ['Skor', 420], ['Maksimal', 545]] : [['Bulan', X + 10], ['Tugas dinilai', 230], ['Tepat waktu masuk kelas', 370], ['Poin', 450], ['Maksimal', 545]];
    d.kotak(X, y, W, 20, '#D7E9F8', 4); kol.forEach(function (k, i) { d.teks(k[1], y + 13.5, k[0], { u: 9, t: 1, r: i ? 'kanan' : '' }); }); y += 20;
    o.bulan.forEach(function (b, i) {
      var v = r.bln[b] || { p: 0, n: 0, m: 0 }, h = o.hadir && o.hadir[i], sel = [BLN[+b.slice(5) - 1] + ' ' + b.slice(0, 4), v.m ? v.n + ' dari ' + v.m / 4 : '-']; if (!waka) sel.push(h ? angka(h.p) + '%' : '-'); sel.push(v.n ? angka(v.p) : '-', v.m ? angka(v.m) : '-');
      sel.forEach(function (s, j) { d.teks(kol[j][1], y + 14, s, { u: 10, r: j ? 'kanan' : '', t: j === sel.length - 2 }); }); y += 20; d.garis(X, y, X + W, y);
    });
    y += 22;
    if (!waka) {
      d.teks(X, y, 'Aspek kinerja', { u: 12, t: 1 }).teks(310, y, 'Komposisi nilai tugas', { u: 12, t: 1 }); y += 14; var y0 = y;
      Object.keys(ASP).forEach(function (a) { var v = (r.aspek || {})[a] || [0, 0], p = v[1] ? v[0] / v[1] : 0; d.teks(X, y + 8, ASP[a], { u: 9.5 }).kotak(160, y + 1, 90, 8, '#D7E9F8', 4); if (p) d.kotak(160, y + 1, Math.max(8, 90 * p), 8, '#1488F4', 4); d.teks(290, y + 8, v[1] ? Math.round(p * 100) + '%' : '-', { u: 9.5, t: 1, r: 'kanan' }); y += 17; });
      [['4 poin', '#19D197'], ['2 poin', '#FEC521'], ['0 poin', '#FD6377']].forEach(function (k, i) { var p = r.n ? r.k[i] / r.n : 0, yy = y0 + i * 17; d.teks(310, yy + 8, k[0], { u: 9.5 }).kotak(360, yy + 1, 130, 8, '#D7E9F8', 4); if (p) d.kotak(360, yy + 1, Math.max(8, 130 * p), 8, k[1], 4); d.teks(555, yy + 8, r.k[i] + ' tugas', { u: 9.5, t: 1, r: 'kanan' }); });
      y += 14; d.teks(X, y, 'Pekerjaan tambahan yang disetujui', { u: 12, t: 1 }); y += 8;
      var tb = o.tambahan || [], tampil = tb.slice(0, 7); if (!tb.length) { d.teks(X, y + 12, 'Tidak ada pekerjaan tambahan yang disetujui di semester ini.', { u: 9.5, w: '#40557F' }); y += 18; }
      tampil.forEach(function (t) { d.teks(X, y + 13, tgl(t.tgl), { u: 9.5, w: '#40557F' }).teks(150, y + 13, t.judul, { u: 9.5, maks: 330 }).teks(555, y + 13, '+' + t.poin, { u: 9.5, t: 1, r: 'kanan' }); y += 18; d.garis(X, y, X + W, y); });
      if (tb.length > 7) { d.teks(X, y + 12, 'dan ' + (tb.length - 7) + ' pekerjaan lain.', { u: 9, w: '#40557F' }); y += 16; }
      y += 12; d.kotak(X, y, W, 42, r.layak ? '#DCFCE7' : '#FFE8A5', 10);
      var st = r.layak ? 'Memenuhi syarat insentif' : !r.tetap ? 'Insentif hanya untuk guru tetap yayasan' : 'Poin job desk belum mencapai batas ' + o.batas;
      d.teks(X + 14, y + 18, st, { u: 11, t: 1 }).teks(X + 14, y + 32, r.layak && o.tarif !== null ? angka(r.total) + ' poin × ' + rupiah(o.tarif) : 'Poin tambahan tidak menutupi job desk yang kurang.', { u: 9 }).teks(X + W - 14, y + 27, rupiah(r.insentif), { u: 16, t: 1, r: 'kanan' }); y += 42;
    }
    var yb = 742; if (url) { d.kotak(X, yb - 8, 84, 84, '#FFFFFF', 6, '#C5E1F5').qr(X + 8, yb, 68, url); d.teks(X + 96, yb + 8, 'Pindai untuk memeriksa keaslian', { u: 9.5, t: 1 }).teks(X + 96, yb + 22, 'Kode: ' + r.kode, { u: 8, w: '#40557F' }).teks(X + 96, yb + 35, 'Terbit: ' + tgl(r.terbit), { u: 8.5, w: '#40557F' }); }
    else d.teks(X, yb + 20, 'Rapor sementara. Kode QR muncul setelah semester dikunci.', { u: 9, w: '#40557F' });
    d.teks(480, yb, url ? (o.kota ? o.kota + ', ' : '') + tgl(r.terbit) : '', { u: 9.5, r: 'tengah' }).teks(480, yb + 13, 'Kepala Sekolah', { u: 9.5, r: 'tengah' }).garis(405, yb + 60, 555, yb + 60, '#031D53').teks(480, yb + 73, o.kepsek || '', { u: 10, t: 1, r: 'tengah', maks: 150 });
    return d.simpan((waka ? 'Rapor Waka ' : 'Rapor Guru ') + r.nama);
  }

  /* ===================== TABEL ===================== */
  /* o = { judul, sub, sekolah, ringkas:[[label,nilai]], kolom:[{n,l,r}], baris:[[...]], ttd } */
  function tabel(o) {
    var d = new Pdf(842, 595), X = 40, W = 762, y, hal = 0, tl = o.kolom.reduce(function (a, k) { return a + k.l; }, 0), kx = [], x = X;
    o.kolom.forEach(function (k) { var l = k.l / tl * W; kx.push([x, l]); x += l; });
    var mulai = function () { if (hal++) d.baru(); kepala(d, o.judul, o.sub, [o.sekolah || '', 'Dicetak ' + tgl(o.cetak)]); y = 104; if (hal === 1 && o.ringkas) { var lr = (W - 10 * (o.ringkas.length - 1)) / o.ringkas.length; o.ringkas.forEach(function (r, i) { d.kotak(X + i * (lr + 10), y, lr, 40, '#E5F4FD', 8).teks(X + i * (lr + 10) + 10, y + 14, r[0], { u: 8.5, w: '#40557F' }).teks(X + i * (lr + 10) + 10, y + 31, r[1], { u: 13, t: 1, maks: lr - 16 }); }); y += 54; } d.kotak(X, y, W, 20, '#D7E9F8', 4); o.kolom.forEach(function (k, i) { d.teks(k.r ? kx[i][0] + kx[i][1] - 6 : kx[i][0] + 6, y + 13.5, k.n, { u: 9, t: 1, r: k.r ? 'kanan' : '', maks: kx[i][1] - 10 }); }); y += 20; };
    mulai();
    o.baris.forEach(function (b) { if (y > 545) mulai(); b.forEach(function (s, i) { var k = o.kolom[i]; d.teks(k.r ? kx[i][0] + kx[i][1] - 6 : kx[i][0] + 6, y + 13, s, { u: 9.5, r: k.r ? 'kanan' : '', t: k.t, maks: kx[i][1] - 10 }); }); y += 18; d.garis(X, y, X + W, y); });
    if (o.ttd) { if (y > 470) mulai(); y += 26; d.teks(700, y, 'Kepala Sekolah', { u: 9.5, r: 'tengah' }).garis(620, y + 50, 780, y + 50, '#031D53').teks(700, y + 63, o.ttd, { u: 10, t: 1, r: 'tengah', maks: 170 }); }
    d.hal.forEach(function (b, i) { d.b = b; d.teks(802, 578, 'Halaman ' + (i + 1) + ' dari ' + d.hal.length, { u: 8, w: '#40557F', r: 'kanan' }); });
    return d.simpan(o.judul);
  }
  return { qr: qr, qrSvg: qrSvg, Pdf: Pdf, rapor: rapor, tabel: tabel, angka: angka, rupiah: rupiah, tgl: tgl };
})();
