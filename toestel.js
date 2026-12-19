/*
 * Planning Posthuis lokaal — dit toestel: toestel-token, stille sessie, QR-koppeling.
 * Het toestel-token (lang geldig, op de server alleen als hash) staat in de Android Keystore (plugin PPKeystore.bewaar/haal).
 * Zonder Keystore-plugin (PWA, browser, test) staat het versleuteld in de opslag (opslag.js, AES-GCM).
 * Modus 'toestel' = ingelogd blijven tot zelf uitloggen. Modus 'sessie' = geen schermvergrendeling of geen opslag: alleen sessie in het geheugen.
 */
(function () {
  'use strict';
  var st = { id: '', token: '', modus: 'sessie', plugin: null, opslag: null, veilig: null, info: null };
  var NAAM = 'toestel';

  function opslagKey() { return NAAM; }
  function laadToken() {
    if (st.plugin) return st.plugin.haal({ naam: NAAM }).then(function (r) { return r && r.waarde ? JSON.parse(r.waarde) : null; });
    if (st.opslag) return st.opslag.haal(opslagKey());
    return Promise.resolve(null);
  }
  function bewaarToken(o) {
    var tekst = JSON.stringify(o);
    if (st.plugin) return st.plugin.bewaar({ naam: NAAM, waarde: tekst });
    if (st.opslag) return st.opslag.zet(opslagKey(), o, { datum: '' });
    return Promise.resolve();
  }
  function wisToken() {
    if (st.plugin) return st.plugin.wis({ naam: NAAM });
    if (st.opslag) return st.opslag.weg(opslagKey());
    return Promise.resolve();
  }
  function tr() { return window.PP_TRANSPORT; }

  var API = {
    /** opties: { plugin, opslag, veilig, modus:'toestel'|'sessie', info:{model,merk} } */
    init: function (o) {
      st.plugin = o.plugin || null; st.opslag = o.opslag || null; st.veilig = o.veilig || null; st.info = o.info || null;
      st.modus = o.modus === 'toestel' ? 'toestel' : 'sessie';
      st.id = ''; st.token = '';
      if (st.modus !== 'toestel') return Promise.resolve();
      return laadToken().then(function (t) { if (t && t.id && t.token) { st.id = t.id; st.token = t.token; } });
    },
    beschikbaar: function () { return st.modus === 'toestel'; },
    heeft: function () { return st.modus === 'toestel' && !!st.token; },
    id: function () { return st.id; },
    modus: function () { return st.modus; },
    platform: function () { return (window.PP_PLATFORM && window.PP_PLATFORM.naam) || 'web'; },
    naam: function () {
      var p = API.platform();
      if (st.info && st.info.model) return String((st.info.merk ? st.info.merk + ' ' : '') + st.info.model).slice(0, 60);
      return p === 'android' ? 'Android-app' : (p === 'ios' ? (window.PP_PLATFORM && window.PP_PLATFORM.ipad ? 'iPad-app' : 'iPhone-app') : (p === 'desktop' ? (navigator.userAgent.indexOf('Windows') >= 0 ? 'Windows-desktop' : 'Linux-desktop') : 'Webbrowser'));
    },
    bewaar: function (id, token) { st.id = id; st.token = token; return bewaarToken({ id: id, token: token }); },
    /** Stille sessievernieuwing: toestel-token inwisselen voor een nieuwe sessie. */
    stilleSessie: function () {
      if (!st.token) return Promise.reject(Object.assign(new Error('Geen toestel gekoppeld.'), { code: 'GEEN_TOESTEL' }));
      return tr().eigen('toestelSessie', { toestelId: st.id, toestelToken: st.token }, '').then(function (r) {
        try { localStorage.setItem('pp_token', r.token); } catch (e) { /* geheugen vol */ }
        return r;
      });
    },
    /** Uitloggen op dit toestel: alleen het token weg (de gegevens wist de app zelf via wisStores; zie ook wisLokaal). */
    wisToestel: function () { st.id = ''; st.token = ''; return Promise.resolve(wisToken()).then(function () { return st.veilig ? st.veilig.wis() : null; }); },
    /** Volledig lokaal wissen (geblokkeerd): token, Keystore-sleutel, versleutelde opslag, localStorage, sessionStorage. */
    wisLokaal: function () {
      st.id = ''; st.token = '';
      var p = [];
      try { if (st.plugin) p.push(st.plugin.wisAlles()); } catch (e) { /* plugin weg */ }
      try { if (st.veilig) p.push(st.veilig.wis()); else if (st.opslag) p.push(st.opslag.wisAlles()); } catch (e) { /* opslag weg */ }
      return Promise.all(p.map(function (x) { return Promise.resolve(x).catch(function () { }); })).then(function () {
        try { localStorage.clear(); sessionStorage.clear(); } catch (e) { /* niets */ }
      });
    },
    // ── QR-koppeling ──
    /** Nieuw toestel: vraagt een koppelcode aan. Geeft { koppelId, code, qr, geldigSec }. */
    koppelAanvragen: function () { return tr().eigen('koppelAanvragen', { naam: API.naam(), platform: API.platform() }, ''); },
    /** Nieuw toestel: wacht tot een ingelogd toestel heeft goedgekeurd; daarna bewaren we het toestel-token en geven { token, gebruiker }. */
    koppelInwisselen: function (k) {
      return tr().eigen('koppelInwisselen', { koppelId: k.koppelId, code: k.code }, '').then(function (r) {
        if (r && r.wacht) return { wacht: true };
        return Promise.resolve(API.bewaar(r.toestelId, r.toestelToken)).then(function () {
          try { localStorage.setItem('pp_token', r.token); } catch (e) { /* geheugen vol */ }
          return { wacht: false, token: r.token, gebruiker: r.gebruiker };
        });
      });
    },
    /** Ingelogd toestel: inhoud van een gescande QR → { koppelId, code } of null. */
    leesQr: function (tekst) {
      var m = /^pp-koppel:1:([A-Za-z0-9_\-]{4,64})\.([A-Fa-f0-9]{16,64})$/.exec(String(tekst || '').trim());
      return m ? { koppelId: m[1], code: m[2] } : null;
    },
    koppelInfo: function (k, token) { return tr().call(token, 'koppelInfo', k); },
    koppelGoedkeuren: function (k, token) { return tr().call(token, 'koppelGoedkeuren', k); },
    // ── toestellen beheren ──
    mijnToestellen: function (token) { return tr().call(token, 'mijnToestellen', {}); },
    toestellenVan: function (persoonId, token) { return tr().call(token, 'toestellenVan', { persoonId: persoonId || '' }); },
    intrekken: function (toestelId, token) { return tr().call(token, 'toestelIntrekken', { toestelId: toestelId }); }
  };
  window.PP_TOESTEL = API;
})();
