/*
 * Planning Posthuis lokaal — schermen rond toestellen:
 *  - "Mijn toestellen" (menu-item en view): eigen toestellen, blokkeren; Hoofd techniek en planner zien ook de toestellen van collega's;
 *  - "Ander toestel koppelen" (QR scannen) voor een ingelogd toestel;
 *  - "Inloggen met QR-code" op het inlogscherm van een nieuw toestel.
 * Gebruikt de bestaande app via window.PP_X (S, esc, $, toast) en window.PP_VIEWS/PP_NAV_EXTRA (build-time haakjes, zie tools/build-www.js).
 */
(function () {
  'use strict';
  var NAV_EXTRA = [['toestellen', 'Mijn toestellen', '📱']];
  window.PP_NAV_EXTRA = NAV_EXTRA;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function X() { return window.PP_X || {}; }
  function token() { return (X().S && X().S.token) || ''; }
  function toast(m) { if (X().toast) X().toast(m); else alert(m); }
  function datumTijd(iso) { if (!iso) return '–'; var d = new Date(iso); if (isNaN(d)) return esc(iso); return d.toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
  var PLATFORMEN = { android: 'Android', ios: 'iPhone/iPad', web: 'Webbrowser', windows: 'Windows', linux: 'Linux', macos: 'Mac' };

  // ── QR tekenen ──
  function qrSvg(tekst) {
    var q = window.qrcode(0, 'M'); q.addData(tekst); q.make();
    return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  }

  // ── QR scannen ──
  function scanNative() {
    // Android: ML Kit-plugin 'BarcodeScanner'. iOS: eigen Swift-plugin 'PPScanner' (AVFoundation) met dezelfde uitvoer.
    var PL = window.Capacitor && window.Capacitor.Plugins;
    var P = PL && (PL.BarcodeScanner || PL.PPScanner);
    if (!P) return Promise.reject(new Error('geen scanner'));
    return P.scan({ formats: ['QR_CODE'] }).then(function (r) { var b = r && r.barcodes && r.barcodes[0]; return b ? (b.rawValue || b.displayValue || '') : ''; });
  }
  function scanWeb() {
    if (!window.BarcodeDetector || !(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) return Promise.reject(new Error('geen camera'));
    return new Promise(function (res, rej) {
      var det = new window.BarcodeDetector({ formats: ['qr_code'] });
      var ov = document.createElement('div');
      ov.style.cssText = 'position:fixed;inset:0;z-index:10000;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px';
      ov.innerHTML = '<video playsinline muted style="max-width:100%;max-height:70vh"></video><button class="btn ghost" id="pp-scan-stop">Annuleren</button>';
      document.body.appendChild(ov);
      var v = ov.querySelector('video'), stream = null, klaar = false;
      function stop(val, err) { if (klaar) return; klaar = true; if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); ov.remove(); if (err) rej(err); else res(val); }
      ov.querySelector('#pp-scan-stop').onclick = function () { stop('', null); };
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (s) {
        stream = s; v.srcObject = s; v.play();
        (function lus() { if (klaar) return; det.detect(v).then(function (c) { if (c && c[0] && c[0].rawValue) stop(c[0].rawValue); else setTimeout(lus, 250); }, function () { setTimeout(lus, 400); }); })();
      }, function (e) { stop('', e); });
    });
  }
  function scan() {
    return scanNative().catch(function () { return scanWeb(); }).catch(function () {
      var t = window.prompt('Scannen lukt niet op dit toestel. Plak hier de koppelcode die het andere toestel toont (begint met pp-koppel:):', '');
      return t || '';
    });
  }
  window.PP_SCAN = { scan: scan };

  // ── Ander toestel koppelen (ingelogd toestel) ──
  function koppelScan(nadien) {
    return window.PP_SCAN.scan().then(function (tekst) {
      if (!tekst) return;
      var k = window.PP_TOESTEL.leesQr(tekst);
      if (!k) { toast('Dit is geen koppelcode van Planning Posthuis.'); return; }
      return window.PP_TOESTEL.koppelInfo(k, token()).then(function (info) {
        var wat = (PLATFORMEN[info.platform] || info.platform || 'toestel') + ' – ' + (info.naam || 'toestel');
        if (!window.confirm('Dit toestel koppelen aan jouw account?\n\n' + wat + '\n\nKoppel alleen een toestel dat je zelf in handen hebt.')) return;
        return window.PP_TOESTEL.koppelGoedkeuren(k, token()).then(function () { toast('Toestel gekoppeld.'); if (nadien) nadien(); });
      });
    }).catch(function (e) { toast(String((e && e.message) || e)); });
  }

  // ── Scherm "Mijn toestellen" ──
  function rij(t, opties) {
    var dit = String(t.id) === String(window.PP_TOESTEL.id());
    var actief = t.status === 'actief';
    return '<div class="card" style="margin:8px 0;display:flex;justify-content:space-between;gap:10px;align-items:center"><div>' +
      '<b>' + esc(t.naam || 'Toestel') + '</b>' + (dit ? ' <span class="pill">dit toestel</span>' : '') +
      (opties.persoon && t.persoonNaam ? '<div class="tiny">' + esc(t.persoonNaam) + '</div>' : '') +
      '<div class="tiny">' + esc(PLATFORMEN[t.platform] || t.platform || '') + ' · gekoppeld ' + datumTijd(t.aangemaakt) + ' · laatst gezien ' + datumTijd(t.laatsteContact) +
      (t.status !== 'actief' ? ' · <b>' + esc(t.status === 'geblokkeerd' ? 'geblokkeerd' : t.status) + '</b>' : '') + '</div></div>' +
      (actief ? '<button class="btn ghost small" data-blok="' + esc(t.id) + '" data-dit="' + (dit ? '1' : '') + '">' + (dit ? 'Uitloggen en wissen' : 'Blokkeren') + '</button>' : '') + '</div>';
  }
  function bedraad(el, opnieuw) {
    [].forEach.call(el.querySelectorAll('[data-blok]'), function (b) {
      b.onclick = function () {
        var dit = !!b.getAttribute('data-dit');
        var vraag = dit ? 'Dit toestel blokkeren? Je wordt uitgelogd en alle gegevens op dit toestel worden gewist.' : 'Dit toestel blokkeren? Het wordt direct uitgelogd en wist zijn gegevens bij het volgende contact.';
        if (!window.confirm(vraag)) return;
        b.disabled = true;
        window.PP_TOESTEL.intrekken(b.getAttribute('data-blok'), token()).then(function () {
          if (dit) return window.PP_TOESTEL.wisLokaal().then(function () { location.reload(); });
          toast('Toestel geblokkeerd.'); opnieuw();
        }).catch(function (e) { b.disabled = false; toast(String((e && e.message) || e)); });
      };
    });
  }
  function view(pg) {
    var rechten = (X().S && X().S.boot && X().S.boot.rechten) || {};
    var magBeheren = !!(rechten.hoofd || rechten.planner);
    pg.innerHTML = '<h1>Mijn toestellen</h1><p class="lede">Je blijft op een toestel ingelogd tot je zelf uitlogt. Is een toestel kwijt of gestolen? Blokkeer het hier: het wordt direct uitgelogd en wist zijn gegevens zodra het weer verbinding heeft.</p>' +
      '<div id="tst-eigen" class="muted">Laden…</div><p><button class="btn" id="tst-koppel">Ander toestel koppelen (QR scannen)</button></p>' +
      (magBeheren ? '<h2 style="margin-top:22px">Toestellen van collega\'s</h2><p class="tiny">Als Hoofd techniek of planner kun je een toestel van een collega blokkeren.</p><div id="tst-anderen" class="muted">Laden…</div>' : '');
    function laad() {
      window.PP_TOESTEL.mijnToestellen(token()).then(function (r) {
        var el = pg.querySelector('#tst-eigen'); if (!el) return;
        var items = r.items.filter(function (t) { return t.status !== 'afgemeld'; });
        el.className = ''; el.innerHTML = items.length ? items.map(function (t) { return rij(t, {}); }).join('') : '<p class="tiny">Er zijn nog geen toestellen gekoppeld.</p>';
        bedraad(el, laad);
      }).catch(function (e) { var el = pg.querySelector('#tst-eigen'); if (el) el.textContent = e.message; });
      if (magBeheren) window.PP_TOESTEL.toestellenVan('', token()).then(function (r) {
        var el = pg.querySelector('#tst-anderen'); if (!el) return;
        var me = (X().S.boot.gebruiker || {}).id;
        var items = r.items.filter(function (t) { return t.persoonId !== me && t.status !== 'afgemeld'; });
        el.className = ''; el.innerHTML = items.length ? items.map(function (t) { return rij(t, { persoon: true }); }).join('') : '<p class="tiny">Geen toestellen van collega\'s.</p>';
        bedraad(el, laad);
      }).catch(function (e) { var el = pg.querySelector('#tst-anderen'); if (el) el.textContent = e.message; });
    }
    pg.querySelector('#tst-koppel').onclick = function () { koppelScan(laad); };
    laad();
  }

  // ── Inlogscherm: "Inloggen met QR-code" ──
  function qrVenster() {
    var T = window.PP_TOESTEL, ov = document.createElement('div'), stop = false;
    ov.id = 'pp-qr-venster';
    ov.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px';
    ov.innerHTML = '<div class="card" style="max-width:360px;background:#fff;padding:16px;text-align:center"><h2>Inloggen met QR-code</h2>' +
      '<p class="tiny">Open Planning Posthuis op een toestel waar je al bent ingelogd: Mijn toestellen, Ander toestel koppelen, en scan deze code.</p>' +
      '<div id="pp-qr-plaat" style="width:240px;margin:8px auto">Laden…</div><p class="tiny" id="pp-qr-status">Code aanvragen…</p>' +
      '<p class="tiny" style="word-break:break-all;display:none" id="pp-qr-tekst"></p><button class="btn ghost" id="pp-qr-annuleer">Annuleren</button></div>';
    document.body.appendChild(ov);
    function sluit() { stop = true; ov.remove(); }
    ov.querySelector('#pp-qr-annuleer').onclick = sluit;
    function aanvragen() {
      T.koppelAanvragen().then(function (k) {
        if (stop) return;
        ov.querySelector('#pp-qr-plaat').innerHTML = qrSvg(k.qr);
        var tk = ov.querySelector('#pp-qr-tekst'); tk.textContent = k.qr; tk.style.display = 'block';
        var eind = Date.now() + (k.geldigSec || 120) * 1000;
        ov.querySelector('#pp-qr-status').textContent = 'Wachten op goedkeuring…';
        (function poll() {
          if (stop) return;
          if (Date.now() > eind) { ov.querySelector('#pp-qr-status').textContent = 'De code is verlopen.'; setTimeout(function () { if (!stop) aanvragen(); }, 600); return; }
          T.koppelInwisselen(k).then(function (r) {
            if (stop) return;
            if (r.wacht) return setTimeout(poll, 2000);
            ov.querySelector('#pp-qr-status').textContent = 'Gekoppeld. Even laden…';
            location.reload();
          }).catch(function (e) { if (stop) return; ov.querySelector('#pp-qr-status').textContent = e.message; setTimeout(function () { if (!stop) aanvragen(); }, 1500); });
        })();
      }).catch(function (e) { if (!stop) ov.querySelector('#pp-qr-status').textContent = e.message; });
    }
    aanvragen();
    return { sluit: sluit };
  }
  function loginKnop() {
    if (!window.PP_TOESTEL || !window.PP_TOESTEL.beschikbaar()) return;
    var f = document.getElementById('lf');
    if (!f || document.getElementById('pp-qr-knop')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'pp-qr-knop'; b.className = 'btn ghost'; b.style.cssText = 'width:100%;margin-top:10px';
    b.textContent = 'Inloggen met QR-code (vanaf een ander toestel)';
    b.onclick = function () { qrVenster(); };
    f.parentNode.insertBefore(b, f.nextSibling);
  }
  document.addEventListener('DOMContentLoaded', function () {
    new MutationObserver(loginKnop).observe(document.body, { childList: true, subtree: true });
    loginKnop();
  });

  window.PP_TOESTELLEN_UI = { view: view, registreer: function () { if (window.PP_VIEWS) window.PP_VIEWS.toestellen = view; }, koppelScan: koppelScan, qrSvg: qrSvg, qrVenster: qrVenster };
})();
