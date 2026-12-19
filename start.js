/*
 * Planning Posthuis lokaal — opstartvolgorde. Draait vóór app.js.
 *  1. Platform en sleutelbron kiezen (Android: Keystore-plugin; anders WebCrypto).
 *  2. Geen schermvergrendeling (Android) of geen opslag: sessiemodus (niets blijvend bewaard).
 *  3. Versleutelde opslag openen; localStorage-proxy voor gevoelige sleutels; toestel-token laden.
 *  4. Stil een nieuwe sessie ophalen met het toestel-token (geblokkeerd of afgemeld: alles wissen).
 *  5. app.js laden en het scherm "Mijn toestellen" aanmelden.
 */
(function () {
  'use strict';
  if (window.PP_PWA_WACHT_OP_KOPPELING) return;
  var echt = window.localStorage;
  function laadScript(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { rej(new Error('Kon ' + src + ' niet laden')); }; document.head.appendChild(s); }); }
  function melding(tekst, kleur) {
    var b = document.createElement('div'); b.setAttribute('role', 'status');
    b.style.cssText = 'padding:6px 10px;font:13px Verdana,sans-serif;color:#fff;background:' + (kleur || '#70706F');
    b.textContent = tekst; document.body.insertBefore(b, document.body.firstChild);
  }
  function zetStorage(proxy) { Object.defineProperty(window, 'localStorage', { value: proxy, configurable: true }); }

  var cap = window.Capacitor, native = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  var plugin = native && cap.Plugins && cap.Plugins.PPKeystore ? cap.Plugins.PPKeystore : null;
  var ctx = { opslag: null, veilig: null, plugin: plugin, modus: 'sessie', reden: '' };
  window.PP_START_CTX = ctx;

  function start() {
    var pre = Promise.resolve({ beveiligd: true, info: null });
    if (plugin) pre = Promise.all([plugin.isBeveiligd(), plugin.toestelInfo().catch(function () { return null; })]).then(function (r) { return { beveiligd: !!r[0].beveiligd, info: r[1] }; });
    return pre.then(function (p) {
      var heeftOpslag = !!(window.indexedDB && window.crypto && crypto.subtle);
      var opslag = null;
      if (!p.beveiligd) ctx.reden = (cap && cap.getPlatform && cap.getPlatform() === 'desktop') ? (navigator.userAgent.indexOf('Windows') >= 0 ? 'Geen Windows-referentiebeheer beschikbaar.' : 'Geen sleutelbos gevonden (GNOME Keyring / Secret Service).') + ' Je blijft daarom niet ingelogd: bij elke start opnieuw inloggen, en er worden geen gegevens bewaard.' : 'Stel een schermvergrendeling (pincode) in om ingelogd te blijven. Tot dan moet je bij elke start opnieuw inloggen en worden er geen gegevens bewaard.';
      else if (!heeftOpslag) ctx.reden = 'Veilige opslag is niet beschikbaar op dit toestel.';
      else {
        opslag = window.PP_OPSLAG.versleuteldeOpslag('v1', { sleutelBron: plugin ? window.PP_OPSLAG.sleutelBronKeystore(plugin) : window.PP_OPSLAG.sleutelBronWebCrypto() });
        ctx.modus = 'toestel';
      }
      ctx.opslag = opslag;
      var veilig = window.PP_VEILIG.maak(echt, opslag);
      ctx.veilig = veilig;
      return veilig.start().catch(function () {
        // Eén tweede poging na een korte pauze (tijdelijke fout, bijv. net ontgrendeld); pas daarna schoon beginnen.
        return new Promise(function (r) { setTimeout(r, 1200); }).then(function () { return veilig.start(); });
      }).catch(function () {
        // Sleutel of gegevens onbruikbaar (bijv. na een fabrieksreset van de sleutelopslag): schoon beginnen, opnieuw inloggen.
        return (opslag ? opslag.wisAlles() : Promise.resolve()).then(function () { return veilig.start(); });
      }).then(function () {
        zetStorage(veilig.storage);
        return window.PP_TOESTEL.init({ plugin: plugin, opslag: opslag, veilig: veilig, modus: ctx.modus, info: p.info }).catch(function () { return window.PP_TOESTEL.init({ plugin: plugin, opslag: opslag, veilig: veilig, modus: 'sessie', info: p.info }); });
      });
    }).then(function () {
      if (!window.PP_TOESTEL.heeft()) return;
      return window.PP_TOESTEL.stilleSessie().catch(function (e) {
        if (e && (e.code === 'GEBLOKKEERD' || e.code === 'SESSIE_VERLOPEN')) return window.PP_TOESTEL.wisLokaal().then(function () { location.reload(); return new Promise(function () { }); });
        // Netwerkfout: met de bewaarde (versleutelde) gegevens verder werken; de app gaat zelf offline om.
      });
    });
  }

  window.PP_STARTKLAAR = start().catch(function (e) { ctx.fout = e; }).then(function () {
    if (ctx.reden) melding(ctx.reden, '#A31A23');
    if (window.PP_OPSLAG && ctx.opslag) {
      var d = new Date(), v = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
      ctx.opslag.ruimOp(v).catch(function () { });
    }
    return laadScript('app.js');
  }).then(function () {
    if (window.PP_TOESTELLEN_UI) window.PP_TOESTELLEN_UI.registreer();
  });

  // Gegevens veiligstellen als de app naar de achtergrond gaat.
  function flush() { if (ctx.veilig) ctx.veilig.flush(); }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
  window.addEventListener('pagehide', flush);
  window.addEventListener('pp-geblokkeerd', function () {
    if (window.PP_TOESTEL) window.PP_TOESTEL.wisLokaal().then(function () { location.reload(); });
  });
})();
