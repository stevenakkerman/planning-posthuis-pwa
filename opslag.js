/*
 * Planning Posthuis lokaal — opslagbeleid voor voorgeladen gegevens (eis: 4 weken vooruit, versleuteld, en ALTIJD opruimen).
 *
 * Regels (instelbaar, standaard volgens Steven):
 *   - niets bewaren van vóór vandaag - 7 dagen;
 *   - niets bewaren van na vandaag + 28 dagen;
 *   - totale omvang begrensd (standaard 150 MB); bij overschrijding eerst de items die het verst van vandaag liggen
 *     (verleden eerst, dan verste toekomst), en bij gelijke afstand het minst recent gebruikte item.
 * Items zonder datum (bijv. hulpteksten) vallen buiten de datumregels maar wel onder de omvanggrens.
 *
 * Dit bestand bevat alleen de beslisregels (puur, getest in Node) en een versleutelde sleutel-waarde-opslag
 * met WebCrypto (AES-GCM). In de Android-app wordt de gegevenssleutel omwikkeld met een sleutel uit de Android Keystore
 * (plugin PPKeystore, sleutelBronKeystore); in een gewone browser is het een niet-exporteerbare WebCrypto-sleutel in IndexedDB.
 */
(function (root, factory) {
  var m = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = m; else root.PP_OPSLAG = m;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var DAG = 86400000;
  var STANDAARD = { dagenTerug: 7, dagenVooruit: 28, maxBytes: 150 * 1024 * 1024 };

  function ymdNaarDag(ymd) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(ymd || ''));
    if (!m) return null;
    return Date.UTC(+m[1], +m[2] - 1, +m[3]) / DAG;
  }

  /**
   * items: [{ sleutel, datum:'YYYY-MM-DD'|'' , bytes:Number, gebruikt:Number(ms) }]
   * vandaag: 'YYYY-MM-DD'
   * geeft { houden:[sleutels], weg:[{sleutel, reden}] }
   */
  function opruimPlan(items, vandaag, opties) {
    var o = {}; Object.keys(STANDAARD).forEach(function (k) { o[k] = (opties && opties[k] != null) ? opties[k] : STANDAARD[k]; });
    var nu = ymdNaarDag(vandaag);
    if (nu == null) throw new Error('vandaag ontbreekt of is ongeldig');
    var weg = [], blijft = [];
    (items || []).forEach(function (it) {
      var d = ymdNaarDag(it.datum);
      if (d != null && d < nu - o.dagenTerug) weg.push({ sleutel: it.sleutel, reden: 'te oud' });
      else if (d != null && d > nu + o.dagenVooruit) weg.push({ sleutel: it.sleutel, reden: 'te ver vooruit' });
      else blijft.push({ it: it, d: d });
    });
    var totaal = blijft.reduce(function (s, x) { return s + (Number(x.it.bytes) || 0); }, 0);
    if (totaal > o.maxBytes) {
      // Volgorde van weggooien: verleden (verst eerst), dan verste toekomst, dan items zonder datum; bij gelijkheid oudst gebruikt.
      var kand = blijft.slice().sort(function (a, b) {
        function prio(x) { if (x.d == null) return [2, 0]; if (x.d < nu) return [0, -(nu - x.d)]; return [1, -(x.d - nu)]; }
        var pa = prio(a), pb = prio(b);
        if (pa[0] !== pb[0]) return pa[0] - pb[0];
        if (pa[1] !== pb[1]) return pa[1] - pb[1];
        return (Number(a.it.gebruikt) || 0) - (Number(b.it.gebruikt) || 0);
      });
      var wegSet = {};
      for (var i = 0; i < kand.length && totaal > o.maxBytes; i++) {
        totaal -= Number(kand[i].it.bytes) || 0;
        wegSet[kand[i].it.sleutel] = true;
        weg.push({ sleutel: kand[i].it.sleutel, reden: 'opslaggrens' });
      }
      blijft = blijft.filter(function (x) { return !wegSet[x.it.sleutel]; });
    }
    return { houden: blijft.map(function (x) { return x.it.sleutel; }), weg: weg, bytes: totaal };
  }

  /** Welke datums moeten worden voorgeladen: vandaag t/m vandaag + dagenVooruit. */
  function voorlaadVenster(vandaag, opties) {
    var vooruit = (opties && opties.dagenVooruit != null) ? opties.dagenVooruit : STANDAARD.dagenVooruit;
    var d = ymdNaarDag(vandaag);
    function ymd(n) { var x = new Date(n * DAG); return x.toISOString().slice(0, 10); }
    return { van: ymd(d), tot: ymd(d + vooruit) };
  }

  // ── Sleutelbronnen: waar de AES-sleutel van de versleutelde opslag vandaan komt ──
  function b64enc(u8) { var s = ''; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); }
  function b64dec(t) { var s = atob(t), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function importeer(raw) { return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']); }

  /** Standaard (PWA, browser, test): niet-exporteerbare WebCrypto-sleutel in IndexedDB. */
  function sleutelBronWebCrypto() {
    return function (ss) {
      return ss.get('k').then(function (k) {
        if (k) return k;
        return crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']).then(function (nk) { return ss.put('k', nk).then(function () { return nk; }); });
      });
    };
  }
  /**
   * Android: de gegevenssleutel (32 willekeurige bytes) wordt met de Android Keystore-sleutel omwikkeld (plugin PPKeystore)
   * en alleen in omwikkelde vorm in IndexedDB bewaard. Bij het starten wordt hij ontwikkeld en als niet-exporteerbare
   * CryptoKey geïmporteerd; de ruwe bytes worden direct gewist.
   */
  function sleutelBronKeystore(plugin) {
    return function (ss) {
      return ss.get('wrap').then(function (w) {
        if (w) {
          return plugin.ontsleutel({ iv: w.iv, ct: w.ct }).then(function (r) { var raw = b64dec(r.data); return importeer(raw).then(function (k) { raw.fill(0); return k; }); });
        }
        var raw = crypto.getRandomValues(new Uint8Array(32));
        return plugin.versleutel({ data: b64enc(raw) }).then(function (r) { return ss.put('wrap', { iv: r.iv, ct: r.ct }); })
          .then(function () { return importeer(raw); }).then(function (k) { raw.fill(0); return k; });
      });
    };
  }

  // ── Versleutelde opslag (alleen in de browser/WebView; IndexedDB + AES-GCM) ──
  function versleuteldeOpslag(naam, opties) {
    opties = opties || {};
    var bron = opties.sleutelBron || sleutelBronWebCrypto();
    var DBN = 'pp_lokaal_' + (naam || 'v1');
    var idb = opties.indexedDB || (typeof indexedDB !== 'undefined' ? indexedDB : null);
    var subtle = (opties.crypto || crypto).subtle, rnd = (opties.crypto || crypto);
    function db() {
      return new Promise(function (res, rej) {
        var r = idb.open(DBN, 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('sleutel'); r.result.createObjectStore('data'); };
        r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); };
      });
    }
    function tx(store, modus, fn) {
      return db().then(function (d) {
        return new Promise(function (res, rej) {
          var t = d.transaction(store, modus), s = t.objectStore(store), out = fn(s);
          t.oncomplete = function () { d.close(); res(out && typeof out === 'object' && 'result' in out ? out.result : out); };
          t.onerror = function () { d.close(); rej(t.error); };
        });
      });
    }
    var ss = { get: function (k) { return tx('sleutel', 'readonly', function (s) { return s.get(k); }); }, put: function (k, v) { return tx('sleutel', 'readwrite', function (s) { s.put(v, k); }); } };
    var sleutelP = null;
    function sleutel() { if (!sleutelP) { sleutelP = bron(ss); sleutelP.catch(function () { sleutelP = null; }); } return sleutelP; }
    var enc = new TextEncoder(), dec = new TextDecoder();
    return {
      zet: function (k, waarde, meta) {
        return sleutel().then(function (key) {
          var iv = rnd.getRandomValues(new Uint8Array(12));
          var platte = enc.encode(JSON.stringify(waarde));
          return subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, platte).then(function (ct) {
            var rec = { iv: iv, ct: ct, datum: (meta && meta.datum) || '', bytes: ct.byteLength, gebruikt: Date.now() };
            return tx('data', 'readwrite', function (s) { s.put(rec, k); });
          });
        });
      },
      haal: function (k) {
        return tx('data', 'readonly', function (s) { return s.get(k); }).then(function (rec) {
          if (!rec) return null;
          return sleutel().then(function (key) { return subtle.decrypt({ name: 'AES-GCM', iv: rec.iv }, key, rec.ct); })
            .then(function (p) { return JSON.parse(dec.decode(p)); });
        });
      },
      lijst: function () {
        return db().then(function (d) {
          return new Promise(function (res, rej) {
            var uit = [], t = d.transaction('data', 'readonly'), c = t.objectStore('data').openCursor();
            c.onsuccess = function () { var cur = c.result; if (!cur) return; uit.push({ sleutel: cur.key, datum: cur.value.datum, bytes: cur.value.bytes, gebruikt: cur.value.gebruikt }); cur.continue(); };
            t.oncomplete = function () { d.close(); res(uit); }; t.onerror = function () { d.close(); rej(t.error); };
          });
        });
      },
      weg: function (k) { return tx('data', 'readwrite', function (s) { s.delete(k); }); },
      /** Past het opruimplan toe. Aan te roepen bij elke start en na elk voorladen. 'ls' (de versleutelde plaatselijke opslag) valt erbuiten. */
      ruimOp: function (vandaag, opties2) {
        var self = this;
        return self.lijst().then(function (items) {
          var plan = opruimPlan(items.filter(function (i) { return i.sleutel !== 'ls' && i.sleutel !== 'toestel'; }), vandaag, opties2);
          return Promise.all(plan.weg.map(function (w) { return self.weg(w.sleutel); })).then(function () { return plan; });
        });
      },
      /** Wist alle gegevens en de (omwikkelde) sleutel. Bij een nieuwe zet() wordt een nieuwe sleutel gemaakt. */
      wisAlles: function () {
        sleutelP = null;
        return new Promise(function (res) { var r = idb.deleteDatabase(DBN); r.onsuccess = r.onerror = r.onblocked = function () { res(); }; });
      }
    };
  }

  return { STANDAARD: STANDAARD, opruimPlan: opruimPlan, voorlaadVenster: voorlaadVenster, versleuteldeOpslag: versleuteldeOpslag, sleutelBronWebCrypto: sleutelBronWebCrypto, sleutelBronKeystore: sleutelBronKeystore };
});
