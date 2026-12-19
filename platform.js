/*
 * Planning Posthuis lokaal — platformlaag: herkenning van het platform, testbalk (mock) en melding "update nodig".
 * Opruimen van voorgeladen gegevens en het wissen bij blokkeren gebeuren in start.js.
 */
(function () {
  'use strict';
  var CFG = window.PP_CONFIG || {};
  var cap = window.Capacitor;
  var platform = cap && cap.getPlatform ? cap.getPlatform() : 'web';
  window.PP_PLATFORM = { naam: platform, native: !!(cap && cap.isNativePlatform && cap.isNativePlatform()), pwa: !!window.PP_IS_PWA };
  // Klasse op <html> zodat app-stijl.css alleen in de native app (Android) geldt, bijv. AFAS-kopieerknoppen verbergen.
  if (window.PP_PLATFORM.native) document.documentElement.classList.add('pp-native');
  // Desktop (Tauri): ook pp-desktop, zodat de app op een breed scherm de kopieerknoppen houdt (AFAS draait daar in de browser).
  if (platform === 'desktop') document.documentElement.classList.add('pp-desktop');
  // iOS (iPhone en iPad): pp-ios voor de veilige randen (notch, thuisbalk). iPad = scherm vanaf 700 pt aan de korte kant (iPad mini is 744 pt):
  // daar geldt de brede weergave van de webapp (zijmenu vanaf 768 px) en blijven de AFAS-kopieerknoppen staan als het klembord werkt,
  // want met Split View staat AFAS in Safari ernaast. Op de iPhone verandert er niets t.o.v. Android.
  if (platform === 'ios') {
    var h = document.documentElement;
    h.classList.add('pp-ios');
    var kort = Math.min(window.screen ? screen.width : 0, window.screen ? screen.height : 0);
    if (kort >= 700) {
      h.classList.add('pp-ipad');
      if (navigator.clipboard && navigator.clipboard.writeText) h.classList.add('pp-klembord');
    }
    window.PP_PLATFORM.ipad = h.classList.contains('pp-ipad');
  }

  function balk(html, kleur) {
    var b = document.createElement('div');
    b.setAttribute('role', 'status');
    b.style.cssText = 'position:sticky;top:0;z-index:9999;padding:6px 10px;font:13px Verdana,sans-serif;color:#fff;background:' + (kleur || '#70706F');
    b.innerHTML = html;
    document.body.insertBefore(b, document.body.firstChild);
    return b;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  document.addEventListener('DOMContentLoaded', function () {
    if (CFG.modus === 'mock') {
      var acc = (window.PP_MOCK && window.PP_MOCK.accounts()) || [];
      var b = balk('<b>Testversie</b> met fictieve gegevens, zonder server. Inloggen met een van deze adressen (wachtwoord maakt niet uit): ' +
        acc.slice(0, 6).map(function (a) { return '<code>' + esc(a.email) + '</code>'; }).join(', ') +
        ' <button id="pp-mock-reset" style="margin-left:6px">Testgegevens herstellen</button>');
      var r = b.querySelector('#pp-mock-reset');
      if (r) r.onclick = function () { if (confirm('Testgegevens terugzetten?')) window.PP_MOCK.reset(); };
    }
  });
  window.addEventListener('pp-update-nodig', function () {
    if (document.getElementById('pp-update')) return;
    // iOS: de app wordt niet vanzelf vervangen; de nieuwe versie komt via TestFlight of de App Store (richtlijn 2.5.2: geen gedownloade code).
    var tekst = window.PP_PLATFORM && window.PP_PLATFORM.naam === 'ios'
      ? 'Er is een nieuwe versie van de app nodig. Werk Planning Posthuis bij in TestFlight of de App Store.'
      : 'Er is een nieuwe versie nodig. De app wordt bijgewerkt zodra dat kan.';
    balk(tekst, '#A31A23').id = 'pp-update';
  });
})();
