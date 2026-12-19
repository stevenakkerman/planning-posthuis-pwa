/*
 * Planning Posthuis lokaal — versleutelde plaatselijke opslag voor de bestaande app-code.
 * De web-app bewaart de sessie, de laatste gegevens (rooster, uren, AFAS) en de offline wachtrij in localStorage, in leesbare tekst.
 * In de lokale app staan die sleutels niet meer leesbaar op schijf: ze leven in het geheugen en worden versleuteld
 * (AES-GCM, sleutel uit Android Keystore) weggeschreven via opslag.js. App.html hoeft niet te veranderen: window.localStorage
 * wordt vervangen door een Proxy die gevoelige sleutels afhandelt en de rest doorgeeft.
 *
 * Zonder opslag (sessiemodus, bijv. toestel zonder schermvergrendeling): alles blijft in het geheugen en verdwijnt bij sluiten.
 */
(function (root, factory) {
  var m = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = m; else root.PP_VEILIG = m;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var GEVOELIG = /^pp_(token|store_|queue|queue_fout|cache|opids|apparaat|q_verlopen)/;

  function maak(echt, opslag, opties) {
    opties = opties || {};
    var gevoelig = opties.gevoelig || GEVOELIG;
    var mem = {}, vuil = false, timer = null, bezig = Promise.resolve();
    var setT = opties.setTimeout || setTimeout, clrT = opties.clearTimeout || clearTimeout;

    function plan() {
      if (!opslag) return;
      vuil = true; clrT(timer);
      timer = setT(function () { flush(); }, opties.vertragingMs == null ? 400 : opties.vertragingMs);
    }
    function flush() {
      clrT(timer);
      if (!opslag || !vuil) return bezig;
      vuil = false;
      var kopie = JSON.parse(JSON.stringify(mem));
      bezig = bezig.then(function () { return opslag.zet('ls', kopie, { datum: '' }); }).catch(function () { vuil = true; });
      return bezig;
    }
    function start() {
      // 1. versleutelde inhoud laden; 2. oude leesbare gevoelige sleutels (van een eerdere versie) overzetten en wissen.
      var laden = opslag ? opslag.haal('ls').then(function (o) { mem = (o && typeof o === 'object') ? o : {}; }) : Promise.resolve();
      return laden.then(function () {
        var weg = [];
        for (var i = 0; i < echt.length; i++) { var k = echt.key(i); if (gevoelig.test(k)) weg.push(k); }
        weg.forEach(function (k) { if (!(k in mem)) mem[k] = echt.getItem(k); echt.removeItem(k); });
        if (weg.length) plan();
      });
    }
    function sleutels() {
      var uit = [];
      for (var i = 0; i < echt.length; i++) { var k = echt.key(i); if (!gevoelig.test(k)) uit.push(k); }
      Object.keys(mem).forEach(function (k) { uit.push(k); });
      return uit;
    }
    var api = {
      getItem: function (k) { k = String(k); if (gevoelig.test(k)) return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; return echt.getItem(k); },
      setItem: function (k, v) { k = String(k); if (gevoelig.test(k)) { mem[k] = String(v); plan(); } else echt.setItem(k, v); },
      removeItem: function (k) { k = String(k); if (gevoelig.test(k)) { if (k in mem) { delete mem[k]; plan(); } } else echt.removeItem(k); },
      key: function (i) { var s = sleutels(); return i >= 0 && i < s.length ? s[i] : null; },
      clear: function () { mem = {}; plan(); echt.clear(); }
    };
    var proxy = new Proxy({}, {
      get: function (t, p) {
        if (p === 'length') return sleutels().length;
        if (typeof p === 'symbol') return undefined;
        if (Object.prototype.hasOwnProperty.call(api, p)) return api[p];
        return api.getItem(p);
      },
      set: function (t, p, v) { api.setItem(p, v); return true; },
      deleteProperty: function (t, p) { api.removeItem(p); return true; },
      has: function (t, p) { return api.getItem(p) !== null || Object.prototype.hasOwnProperty.call(api, p); },
      ownKeys: function () { return sleutels(); },
      getOwnPropertyDescriptor: function (t, p) { var v = typeof p === 'string' ? api.getItem(p) : null; return v === null ? undefined : { value: v, writable: true, enumerable: true, configurable: true }; }
    });
    return {
      start: start, flush: flush, storage: proxy,
      /** Voor tests en diagnose. */
      _mem: function () { return mem; },
      /** Wist het geheugen en de versleutelde kopie volledig. */
      wis: function () { mem = {}; vuil = false; clrT(timer); return opslag ? bezig.then(function () { return opslag.wisAlles(); }) : Promise.resolve(); }
    };
  }
  return { GEVOELIG: GEVOELIG, maak: maak };
});
