/*
 * Planning Posthuis lokale app — link naar de privacyverklaring (App Store-richtlijn 5.1.1 (i): de link moet ook IN de app staan).
 * Alleen actief als de bouw een privacy-URL meekreeg (PP_CONFIG.privacyUrl, bouwoptie --privacy-url=...); anders gebeurt er niets.
 * Staat op het inlogscherm (onder het formulier) en op "Jij → Mijn toestellen". Opent in de browser van het toestel, niet in de app.
 */
(function () {
  'use strict';
  var url = (window.PP_CONFIG && window.PP_CONFIG.privacyUrl) || '';
  if (!/^https:\/\/[^\s"'<>]+$/.test(url)) return;
  function maak() { var p = document.createElement('p'); p.className = 'tiny pp-privacy'; p.style.textAlign = 'center'; var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Privacyverklaring'; p.appendChild(a); return p; }
  function zorg() {
    var lf = document.getElementById('lf');
    if (lf && lf.parentNode && !lf.parentNode.querySelector('.pp-privacy')) lf.parentNode.appendChild(maak());
    var t = document.getElementById('tst-koppel');
    if (t && t.parentNode && t.parentNode.parentNode && !t.parentNode.parentNode.querySelector('.pp-privacy')) t.parentNode.parentNode.appendChild(maak());
  }
  function start() { zorg(); new MutationObserver(zorg).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
