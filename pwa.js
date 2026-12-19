/*
 * Planning Posthuis PWA — serverkoppeling (#api=...), Service Worker registratie en installatie-ondersteuning.
 * Er staat GEEN productie-URL hardcoded in de openbare PWA-bestanden.
 * De server-URL wordt eenmalig doorgegeven via de URL-hash (#api=...) vanuit "App installeren",
 * opgeslagen in localStorage ('pp_pwa_api_url') en direct uit de adresbalk gewist via history.replaceState.
 */
(function () {
  'use strict';
  var OPSLAG_SLEUTEL = 'pp_pwa_api_url';
  var URL_RE = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/;
  var CFG = window.PP_CONFIG || (window.PP_CONFIG = { modus: 'http', apiUrl: '' });

  function geldigApiUrl(u) {
    return typeof u === 'string' && URL_RE.test(u.trim()) ? u.trim() : '';
  }

  function leesHashApi() {
    var h = String(window.location.hash || '').replace(/^#/, '');
    if (!h) return '';
    var delen = h.split('&');
    for (var i = 0; i < delen.length; i++) {
      var kv = delen[i].split('=');
      if (kv[0] === 'api' && kv.length >= 2) {
        try {
          var dec = decodeURIComponent(kv.slice(1).join('='));
          return geldigApiUrl(dec);
        } catch (e) { return ''; }
      }
    }
    return '';
  }

  function wisHash() {
    try {
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    } catch (e) { /* geen history-rechten */ }
  }

  // 1. Eenmalige koppeling vanuit URL-hash (#api=...)
  var uitHash = leesHashApi();
  if (uitHash) {
    try { window.localStorage.setItem(OPSLAG_SLEUTEL, uitHash); } catch (e) { /* storage vol */ }
    wisHash();
  }

  // 2. Opgeslagen server-URL laden
  var opgeslagen = '';
  try { opgeslagen = geldigApiUrl(window.localStorage.getItem(OPSLAG_SLEUTEL) || ''); } catch (e) { opgeslagen = ''; }
  if (opgeslagen) {
    CFG.apiUrl = opgeslagen;
  }

  // 3. Standalone PWA-herkenning (voor banner in App installeren)
  var isStandalone = false;
  try {
    isStandalone = !!(
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true
    );
  } catch (e) { /* geen matchMedia */ }
  window.PP_IS_PWA = isStandalone;

  window.PP_PWA = {
    isStandalone: function () { return isStandalone; },
    heeftServer: function () { return !!CFG.apiUrl; },
    ontkoppelServer: function () {
      try { window.localStorage.removeItem(OPSLAG_SLEUTEL); } catch (e) { /* niets */ }
      CFG.apiUrl = '';
    }
  };

  // 4. Service Worker registreren voor snelle lokale start + automatische updates
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).then(function (reg) {
        // Controleer bij terugkeren in de app of er een nieuwe versie klaarstaat
        document.addEventListener('visibilitychange', function () {
          if (document.visibilityState === 'visible') reg.update().catch(function () { });
        });
      }).catch(function () { /* SW niet beschikbaar */ });
    });
  }

  // 5. Fallback-koppelscherm als iemand de kale PWA-URL opent zonder #api=...
  if (!CFG.apiUrl) {
    window.PP_PWA_WACHT_OP_KOPPELING = true;
    document.addEventListener('DOMContentLoaded', function () {
      var root = document.getElementById('app') || document.body;
      root.innerHTML =
        '<div style="max-width:480px;margin:48px auto;padding:24px;background:#fff;border-radius:10px;box-shadow:0 8px 28px rgba(22,22,22,.12);font:14px/1.5 Verdana,sans-serif;color:#3E4047">' +
          '<h1 style="margin:0 0 10px;font-size:20px;color:#161616">Planning Posthuis koppelen</h1>' +
          '<p style="margin:0 0 12px">Deze web-app is nog niet gekoppeld aan de server van het Posthuis Theater.</p>' +
          '<p style="margin:0 0 14px">Open bij voorkeur eerst de gewone Planning Posthuis in je browser en kies <strong>App installeren → Web-app (Edge / Chrome)</strong>. Dan wordt de koppeling automatisch ingesteld.</p>' +
          '<form id="pp-pwa-koppel-form">' +
            '<label for="pp-pwa-url" style="display:block;font-weight:bold;margin-bottom:6px">Of plak handmatig de server-link:</label>' +
            '<input id="pp-pwa-url" type="url" required placeholder="https://script.google.com/macros/s/.../exec" style="width:100%;box-sizing:border-box;padding:10px;border:1px solid #B2B2B2;border-radius:6px;font:13px Verdana,sans-serif;margin-bottom:10px">' +
            '<div id="pp-pwa-fout" style="color:#E42314;font-size:12px;margin-bottom:10px;display:none"></div>' +
            '<button type="submit" style="background:#E42314;color:#fff;border:0;border-radius:6px;padding:10px 16px;font:bold 13px Verdana,sans-serif;cursor:pointer">Koppelen</button>' +
          '</form>' +
        '</div>';
      var form = document.getElementById('pp-pwa-koppel-form');
      var inp = document.getElementById('pp-pwa-url');
      var fout = document.getElementById('pp-pwa-fout');
      if (form) form.onsubmit = function (e) {
        e.preventDefault();
        var v = geldigApiUrl(inp ? inp.value : '');
        if (!v) {
          if (fout) { fout.textContent = 'Vul een geldige Planning Posthuis server-link in (begint met https://script.google.com/macros/s/ en eindigt op /exec).'; fout.style.display = 'block'; }
          return;
        }
        try { window.localStorage.setItem(OPSLAG_SLEUTEL, v); } catch (err) { /* vol */ }
        window.location.reload();
      };
    });
  }
})();
