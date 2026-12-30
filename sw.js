/* sw.js — hanya menyimpan aset tampilan. Data dari Apps Script tidak pernah disimpan di sini. Naikkan VERSI setiap rilis. */
var VERSI = '1.0.0', NAMA = 'jdg-' + VERSI;
var ASET = ['./', 'css/style.css', 'js/config.js', 'js/ikon.js', 'js/dokumen.js', 'js/inti.js', 'js/excel.js', 'js/grafik.js', 'js/app.js', 'js/hal-guru.js', 'js/hal-admin.js', 'js/hal-atur.js', 'js/mulai.js'].map(function (a) { return a === './' ? a : a + '?v=' + VERSI; }).concat(['manifest.json', 'img/favicon.png', 'img/ikon-192.png', 'font/fira-sans-latin-400-normal.woff2', 'font/fira-sans-latin-500-normal.woff2', 'font/fira-sans-latin-600-normal.woff2', 'font/fira-sans-latin-700-normal.woff2']);
self.addEventListener('install', function (e) { e.waitUntil(caches.open(NAMA).then(function (c) { return c.addAll(ASET); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n.indexOf('jdg-') === 0 && n !== NAMA; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  var ambil = function () { return fetch(r).then(function (x) { if (x.ok) { var s = x.clone(); caches.open(NAMA).then(function (c) { c.put(r.mode === 'navigate' ? './' : r, s); }); } return x; }); };
  if (r.mode === 'navigate') { e.respondWith(Promise.race([ambil(), new Promise(function (_, no) { setTimeout(no, 1500); })]).catch(function () { return caches.match('./').then(function (x) { return x || fetch(r); }); })); return; }
  e.respondWith(caches.match(r).then(function (x) { var b = ambil(); if (x) { b.catch(function () { }); return x; } return b; }));   // tampil dari cache, segarkan di latar
});
