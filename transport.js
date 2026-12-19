/*
 * Planning Posthuis lokaal — transport-laag.
 * Vervangt google.script.run in de lokale app, zodat App.html ONGEWIJZIGD kan blijven.
 * App.html roept alleen google.script.run.withSuccessHandler(..).withFailureHandler(..).api(token, actie, payload) aan.
 *
 * Modi (window.PP_CONFIG.modus):
 *   'mock' : ingebouwde testserver (ApiHttp + ApiCore met fictieve gegevens, zie mock/server.js), geen netwerk.
 *   'http' : POST naar Apps Script doPost (actie 'api'), JSON als text/plain (geen CORS-preflight).
 * Beide modi gebruiken dezelfde verzoek- en antwoordvorm (zie server-concept/ApiHttp.gs).
 *
 * Toestelkoppeling (PP_TOESTEL):
 *   - 'login' van het inlogscherm wordt 'toestelKoppelen': de server geeft een toestel-token; dat gaat in de Keystore-opslag.
 *   - Een verlopen sessie wordt stil vernieuwd met het toestel-token (één keer opnieuw proberen).
 *   - 'logout' meldt het toestel af en wist het lokaal.
 * Vaste paginadelen (getDeel) komen altijd uit de bundel zelf (delen/<naam>.js), nooit als code via de API.
 */
(function () {
  'use strict';
  var CFG = window.PP_CONFIG || {};
  var API_VERSIE = 1;
  var T = function () { return window.PP_TOESTEL || null; };

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var a = new Uint8Array(16); crypto.getRandomValues(a);
    a[6] = (a[6] & 15) | 64; a[8] = (a[8] & 63) | 128;
    var h = Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }
  function isLees(actie) { return /^(get|bootstrap$|ping$|dagstart$|mijnToestellen$|toestellenVan$|koppelInfo$|previewUren$|inviteInfo$|resetInfo$|lateWijzigingen$|vervoerVoorstel$|berekenRit$|bijlageOpenen$)/.test(actie); }

  // opId per schrijfactie. Mislukt een verzoek door het netwerk, dan krijgt een nieuwe poging met dezelfde actie en payload
  // dezelfde opId (tot 14 dagen, gelijk aan de bestaande wachtrij). Na elk serverantwoord wordt de opId vergeten.
  var OP_KEY = 'pp_opids', OP_MAX_MS = 14 * 86400000;
  function opLees() { try { return JSON.parse(localStorage.getItem(OP_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function opSchrijf(m) { try { localStorage.setItem(OP_KEY, JSON.stringify(m)); } catch (e) { /* vol */ } }
  function opSleutel(actie, payload) { var j = ''; try { j = JSON.stringify(payload || {}); } catch (e) { j = String(Math.random()); } return actie + '|' + j; }
  function opIdVoor(sleutel) {
    var m = opLees(), nu = Date.now();
    Object.keys(m).forEach(function (k) { if (!m[k] || nu - m[k].t > OP_MAX_MS) delete m[k]; });
    if (!m[sleutel]) m[sleutel] = { id: uuid(), t: nu };
    opSchrijf(m);
    return m[sleutel].id;
  }
  function opKlaar(sleutel) { var m = opLees(); if (m[sleutel]) { delete m[sleutel]; opSchrijf(m); } }

  var deelCache = {};
  function laadDeelLokaal(naam) {
    if (!/^[a-z]+$/.test(naam)) return Promise.reject(new Error('Dit onderdeel is niet beschikbaar.'));
    if (deelCache[naam]) return Promise.resolve(deelCache[naam]);
    return fetch('delen/' + naam + '.js', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('Dit onderdeel is niet beschikbaar.');
      return r.text();
    }).then(function (js) { deelCache[naam] = { ok: true, naam: naam, js: js }; return deelCache[naam]; });
  }

  function foutVan(j) {
    var e = new Error((j && j.fout) || 'Onbekende fout.');
    e.code = (j && j.code) || 'FOUT';
    return e;
  }
  function signaleer(j) {
    if (!j) return;
    if (typeof j.minClient === 'number' && j.minClient > API_VERSIE) window.dispatchEvent(new CustomEvent('pp-update-nodig', { detail: j }));
    if (j.code === 'UPDATE_NODIG') window.dispatchEvent(new CustomEvent('pp-update-nodig', { detail: j }));
    if (j.code === 'GEBLOKKEERD') window.dispatchEvent(new CustomEvent('pp-geblokkeerd', { detail: j }));
  }

  /** Verstuurt één verzoek en geeft het ruwe JSON-antwoord terug (of gooit bij een netwerkfout). */
  function verstuur(body) {
    if (CFG.modus === 'mock') {
      if (!window.PP_MOCK) return Promise.reject(new Error('Testserver niet geladen.'));
      var kopie = JSON.parse(JSON.stringify(body));
      return new Promise(function (res, rej) {
        setTimeout(function () { try { res(JSON.parse(JSON.stringify(window.PP_MOCK.handle(kopie)))); } catch (e) { rej(e); } }, CFG.mockVertragingMs || 40);
      });
    }
    if (!CFG.apiUrl) return Promise.reject(new Error('Geen server ingesteld.'));
    return fetch(CFG.apiUrl, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .then(function (r) {
        return r.text().then(function (t) {
          try { return JSON.parse(t); } catch (e) { throw new Error('Netwerkfout: de server gaf geen geldig antwoord. Probeer het opnieuw.'); }
        });
      }, function (netwerkFout) {
        throw new Error('Netwerkfout: ' + ((netwerkFout && netwerkFout.message) || 'geen verbinding') + '. Probeer het opnieuw.');
      });
  }
  function bouwBody(token, actie, payload) {
    var t = T();
    return { actie: 'api', v: API_VERSIE, app: window.PP_VERSION || '', toestel: (t && t.id && t.id()) || '', token: token || '', a: actie, p: payload || {} };
  }

  /** Eigen toestel-acties (koppelen, sessie vernieuwen, toestellen beheren): geeft d terug of gooit een Error met .code. */
  function eigen(actie, p, token) {
    return verstuur(bouwBody(token, actie, p)).then(function (j) {
      signaleer(j);
      if (j && j.ok) return j.d;
      throw foutVan(j);
    });
  }

  var vervang = {}; // oude sessietoken → vernieuwde sessietoken (na stille sessievernieuwing)
  function doCall(token, actie, payload) {
    var body = bouwBody(vervang[token] || token, actie, payload), sleutel = null;
    if (!isLees(actie)) { sleutel = opSleutel(actie, payload); body.opId = opIdVoor(sleutel); }
    return verstuur(body).then(function (j) {
      if (sleutel) opKlaar(sleutel); // de server heeft geantwoord (goed of fout): volgende keer een nieuwe opId
      signaleer(j);
      if (j && j.ok) {
        var d = j.d;
        if (d && typeof d === 'object' && !Array.isArray(d) && typeof j.ms === 'number') d._ms = j.ms;
        return d;
      }
      throw foutVan(j);
    });
  }

  var vernieuwBezig = null;
  function stilVernieuwen() {
    if (!vernieuwBezig) vernieuwBezig = T().stilleSessie().then(function (r) { vernieuwBezig = null; return r; }, function (e) { vernieuwBezig = null; throw e; });
    return vernieuwBezig;
  }

  function call(token, actie, payload) {
    var t = T();
    if (actie === 'getDeel') return laadDeelLokaal(String((payload && payload.naam) || ''));
    if (actie === 'login' && t && t.beschikbaar()) {
      var p = payload || {};
      return eigen('toestelKoppelen', { email: p.email, wachtwoord: p.wachtwoord, apparaat: p.apparaat, naam: t.naam(), platform: t.platform() }).then(function (d) {
        return Promise.resolve(t.bewaar(d.toestelId, d.toestelToken)).then(function () { return { token: d.token, gebruiker: d.gebruiker, apparaat: d.apparaat }; });
      });
    }
    if (actie === 'logout' && t && t.heeft()) {
      return eigen('toestelAfmelden', {}, vervang[token] || token).catch(function () { /* offline of al afgemeld: toch lokaal uitloggen */ })
        .then(function () { return t.wisToestel(); }).then(function () { return { ok: true }; });
    }
    return doCall(token, actie, payload).catch(function (e) {
      if (e && e.code === 'SESSIE_VERLOPEN' && t && t.heeft() && !/^toestel|^koppel/.test(actie)) {
        // Sessie verlopen (bijv. na 14 dagen in de achtergrond): stil vernieuwen met het toestel-token en één keer opnieuw proberen.
        return stilVernieuwen().then(function (r) {
          vervang[token] = r.token;
          try { localStorage.setItem('pp_token', r.token); } catch (x) { /* geheugen vol */ }
          return doCall(token, actie, payload);
        });
      }
      throw e;
    });
  }

  // Zelfde vorm als google.script.run, zodat App.html niets merkt.
  function runner() {
    var ok = null, err = null;
    var r = {
      withSuccessHandler: function (fn) { ok = fn; return r; },
      withFailureHandler: function (fn) { err = fn; return r; },
      withUserObject: function () { return r; },
      api: function (token, actie, payload) {
        call(token, actie, payload).then(function (d) {
          var x = d === undefined ? null : JSON.parse(JSON.stringify(d)); // zelfde JSON-ronde als Code.gs api()
          if (ok) ok(x);
        }, function (e) { if (err) err(e instanceof Error ? e : new Error(String(e))); });
        return r;
      }
    };
    return r;
  }

  window.google = window.google || {};
  window.google.script = window.google.script || {};
  Object.defineProperty(window.google.script, 'run', { get: runner, configurable: true });
  window.PP_TRANSPORT = { call: call, eigen: eigen, verstuur: verstuur, isLees: isLees, API_VERSIE: API_VERSIE, _op: { opIdVoor: opIdVoor, opKlaar: opKlaar, opSleutel: opSleutel } };
})();
