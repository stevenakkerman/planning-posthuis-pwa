/*
 * Planning Posthuis lokale app 0.3.1 — AFAS-hulp: optimistisch afvinken en afgevinkte regels verbergen. ALLEEN in de app-build en alleen als html.pp-native.
 *  - Een vinkje "gedaan" werkt de weergave meteen bij: de regel verdwijnt direct (of komt terug bij uitvinken), zonder op de server te wachten.
 *    Het voortgangsbalkje bovenin loopt niet voor deze actie, want het verzoek gaat rechtstreeks via PP_TRANSPORT (niet via API/rawCall).
 *  - Opslaan gebeurt op de achtergrond, één verzoek per regel tegelijk en in volgorde; het transport geeft elke schrijfactie een opId
 *    (idempotent), dus opnieuw proberen maakt geen dubbele rijen.
 *  - Offline (of tijdelijke netwerkfout): de wijziging gaat in de bestaande offline-wachtrij (Q) en blijft verborgen tot hij verstuurd is.
 *  - Definitieve fout: de regel komt terug en er komt een korte melding.
 *  - Zolang een wijziging nog niet bevestigd is, wordt hij over elke nieuwe weergave (refresh, prefetch, herlaad) heen gelegd.
 *  - Afgevinkte regels die de webapp laat staan (feestdagen-item "TvT bijschrijven") worden in de app verborgen, ook na een herlaad.
 * De webapp (Apps Script) blijft ongewijzigd: dit bestand zit alleen in de app-bundel.
 */
(function () {
  'use strict';
  var KEY = 'pp_afas_opt';
  var MAX_POGINGEN = 5;
  var bezig = {};      // sleutel -> true zolang een verzoek loopt
  var wens = {};       // sleutel -> gewenste stand die nog verstuurd moet worden
  var gestart = false;

  function native() { return document.documentElement.classList.contains('pp-native'); }
  function X() { return window.PP_X || null; }
  function lees() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function schrijf(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* vol */ } }
  function toast(m) { var x = X(); if (x && x.toast) x.toast(m); }
  function tijdelijk(e) { return /network|netwerk|timeout|time-out|failed to fetch|NetworkError|bezig met een andere opslag|probeer het over|503|502|500/i.test(String((e && e.message) || e || '')); }

  function uid() { var x = X(); try { return x && x.storeId ? x.storeId() : (localStorage.getItem('pp_uid') || ''); } catch (e) { return ''; } }
  function inWachtrij(k) {
    var x = X(); if (!x || !x.Q) return false;
    return x.Q.some(function (it) { return it && it.ppOpt && it.payload && it.payload.sleutel === k; });
  }
  function inFout(k) {
    var x = X(); if (!x || !x.QF) return null;
    for (var i = 0; i < x.QF.length; i++) { var it = x.QF[i]; if (it && it.ppOpt && it.payload && it.payload.sleutel === k) return it; }
    return null;
  }
  function uitWachtrij(k) {
    var x = X(); if (!x || !x.Q) return;
    x.Q = x.Q.filter(function (it) { return !(it && it.ppOpt && it.payload && it.payload.sleutel === k); });
    x.bewaarQ();
  }
  function naarWachtrij(k, p) {
    var x = X(); if (!x || !x.Q) return false;
    uitWachtrij(k);
    x.Q.push({ action: 'markAfas', payload: p.payload, t: Date.now(), uid: uid(), tries: 0, ppOpt: 1 });
    x.bewaarQ();
    return true;
  }

  // ---------- weergave ----------
  function historie(c) { var s = c.closest('.verr-stap'); return !!(s && /Verrekend/.test(s.textContent || '')); }
  function houder(c) { return c.closest('tr') || c.closest('.afas-regel') || c.closest('.verr-stap') || c.parentNode; }
  function zetWeg(el, weg) { if (el) el.classList.toggle('pp-afas-weg', !!weg); }

  var bezigMetToepassen = false;
  function toepassen() {
    if (!native() || bezigMetToepassen) return;
    var ac = document.getElementById('ac'); if (!ac) return;
    bezigMetToepassen = true;
    try {
      var p = lees(), gewijzigd = false;
      // Mislukte offline-wijzigingen (na Q_MAX pogingen in de foutenlijst): terugzetten.
      Object.keys(p).forEach(function (k) {
        if (inFout(k)) { delete p[k]; gewijzigd = true; zetTerugVink(k); toast('Een AFAS-vinkje is niet opgeslagen. De regel is teruggezet.'); }
      });
      [].forEach.call(ac.querySelectorAll('input[data-k]'), function (c) {
        var k = c.dataset.k, server = c.defaultChecked, e = p[k];
        if (e && e.bevestigd && server === !!e.ingevoerd && !bezig[k] && !inWachtrij(k)) { delete p[k]; gewijzigd = true; e = null; }
        var stand = e ? !!e.ingevoerd : c.checked;
        if (e && c.checked !== stand) c.checked = stand;
        if (historie(c)) return; // geschiedenis "✓ Verrekend": blijft staan (uitvinken maakt het ongedaan)
        zetWeg(houder(c), stand && !c.closest('.afas-klaar-lijst')); // uitgeklapt 'Klaar ✓'-formulier: bewust zichtbaar om na te kijken of terug te zetten
      });
      // feestdagen: lege tabel verbergen als alle regels weg zijn
      [].forEach.call(ac.querySelectorAll('#afas-feestdagen table.afas-lijn'), function (t) {
        var rijen = t.querySelectorAll('tbody tr'), zichtbaar = 0;
        [].forEach.call(rijen, function (tr) { if (!tr.classList.contains('pp-afas-weg')) zichtbaar++; });
        zetWeg(t.closest('.table-wrap') || t, rijen.length > 0 && zichtbaar === 0);
      });
      if (gewijzigd) schrijf(p);
    } finally { bezigMetToepassen = false; }
  }
  var gepland = false;
  function plan() { if (gepland) return; gepland = true; requestAnimationFrame(function () { gepland = false; toepassen(); }); }

  // ---------- opslaan ----------
  function payloadVoor(c, stand) {
    var x = X(), S = x && x.S;
    return { sleutel: c.dataset.k, waardeHash: c.dataset.h || '', ingevoerd: stand, periode: S ? S.afasMaand : '', persoonId: S ? S.afasPersoon : '' };
  }
  function bevestig(k, r) {
    var p = lees(); if (!p[k]) return;
    p[k].bevestigd = true; schrijf(p);
    var x = X(), S = x && x.S;
    if (r && r.afas && S) {
      var b = S.boot, me = b && b.gebruiker && b.gebruiker.id, pid = p[k].payload.persoonId || S.afasPersoon || me;
      try { x.memWis(['wu|', 'la|', 'jaar|'], pid); x.memWis(['afasTeam']); } catch (e) { /* extra */ }
      S.mem = S.mem || {};
      S.mem['afas|' + pid + '|' + (r.afas.periode || S.afasMaand)] = { d: r.afas, j: JSON.stringify(r.afas), vers: Date.now() };
      if (b && pid === me && r.afas.achterstand && typeof r.afas.achterstand.totaal === 'number') { b.afasOpen = r.afas.achterstand.totaal; b._afasVuil = true; }
      if (S.view === 'afas' && !document.querySelector('#mb,.modal-back,.modal')) { try { x.render(); } catch (e2) { /* extra */ } }
    }
    toepassen();
  }
  function zetTerugVink(k) { [].forEach.call(document.querySelectorAll('#ac input[data-k]'), function (c) { if (c.dataset.k === k) c.checked = c.defaultChecked; }); }
  function terugzetten(k, melding) {
    var p = lees(); delete p[k]; schrijf(p); delete wens[k];
    // het vinkje terug naar de stand van de server (het attribuut in de laatst getekende weergave)
    [].forEach.call(document.querySelectorAll('#ac input[data-k]'), function (c) { if (c.dataset.k === k) c.checked = c.defaultChecked; });
    toepassen();
    toast(melding);
  }
  function verstuur(k) {
    if (bezig[k]) return;
    var p = lees(), e = p[k]; if (!e) return;
    if (!navigator.onLine) { naarWachtrij(k, e); return; }
    bezig[k] = true;
    var stand = !!e.ingevoerd, poging = e.poging || 0;
    var x = X();
    window.PP_TRANSPORT.call((x && x.S && x.S.token) || '', 'markAfas', e.payload).then(function (r) {
      bezig[k] = false;
      var nu = lees()[k];
      if (nu && !!nu.ingevoerd !== stand) { verstuur(k); return; } // intussen weer omgezet
      if (r && r.vraagtReden) { terugzetten(k, 'Niet opgeslagen: er is een reden nodig.'); return; }
      bevestig(k, r);
    }, function (err) {
      bezig[k] = false;
      var nu = lees()[k]; if (!nu) return;
      if (!!nu.ingevoerd !== stand) { verstuur(k); return; }
      if (tijdelijk(err) || !navigator.onLine) {
        poging++;
        if (!navigator.onLine) { naarWachtrij(k, nu); toast('Offline: het vinkje wordt verstuurd zodra je weer online bent.'); return; }
        if (poging < MAX_POGINGEN) { nu.poging = poging; var pp = lees(); if (pp[k]) { pp[k].poging = poging; schrijf(pp); } setTimeout(function () { verstuur(k); }, 1500 * poging); return; }
        // blijft mislukken: in de wachtrij, later opnieuw
        naarWachtrij(k, nu); toast('Nog niet opgeslagen: het vinkje wordt later opnieuw verstuurd.'); return;
      }
      terugzetten(k, 'Niet opgeslagen: ' + String((err && err.message) || err).replace(/^[A-Z_]+:\s*/, '') + ' De regel is teruggezet.');
    });
  }

  function opChange(ev) {
    if (!native()) return;
    var c = ev.target;
    if (!c || !c.matches || !c.matches('#ac input[type=checkbox][data-k]')) return;
    if (!X() || !window.PP_TRANSPORT) return;
    ev.stopImmediatePropagation(); // de bestaande afhandeling (wachten op de server, voortgangsbalkje) niet uitvoeren
    var k = c.dataset.k, stand = c.checked;
    var p = lees();
    p[k] = { ingevoerd: stand, payload: payloadVoor(c, stand), bevestigd: false, poging: 0, t: Date.now() };
    schrijf(p);
    uitWachtrij(k);
    toepassen();
    verstuur(k);
  }

  // Wachtrij: als een offline-wijziging later is verstuurd, markeren we hem als bevestigd zodra hij niet meer in Q of QF staat.
  function controleerWachtrij() {
    if (!native()) return;
    var p = lees(), gewijzigd = false;
    Object.keys(p).forEach(function (k) {
      var e = p[k];
      if (!e.bevestigd && e.inQ && !inWachtrij(k) && !inFout(k)) { e.bevestigd = true; gewijzigd = true; }
      if (!e.bevestigd && inWachtrij(k) && !e.inQ) { e.inQ = true; gewijzigd = true; }
      if (inFout(k)) { delete p[k]; gewijzigd = true; zetTerugVink(k); toast('Een AFAS-vinkje is niet opgeslagen. De regel is teruggezet.'); }
    });
    if (gewijzigd) { schrijf(p); toepassen(); }
  }

  // Na een herstart: een niet-bevestigde wijziging die niet (meer) in de wachtrij staat, is niet onderweg; de server is dan de waarheid.
  function opruimenNaStart() {
    var x = X(); if (!x || !x.Q) return false;
    var p = lees(), gewijzigd = false;
    Object.keys(p).forEach(function (k) {
      var e = p[k];
      if (inFout(k)) { delete p[k]; gewijzigd = true; return; }
      if (!e.bevestigd && !inWachtrij(k)) { delete p[k]; gewijzigd = true; }
      else if (!e.bevestigd && inWachtrij(k)) { e.inQ = true; gewijzigd = true; }
    });
    if (gewijzigd) schrijf(p);
    return true;
  }
  function start() {
    if (gestart || !native()) return;
    gestart = true;
    var poging = 0, tw = setInterval(function () { poging++; if (opruimenNaStart() || poging > 100) { clearInterval(tw); toepassen(); } }, 100);
    document.addEventListener('change', opChange, true);
    new MutationObserver(plan).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('online', function () { setTimeout(controleerWachtrij, 500); });
    setInterval(controleerWachtrij, 2000);
    toepassen();
  }
  function wachtOpNative() {
    if (native()) return start();
    // platform.js zet pp-native al vroeg; voor de zekerheid even blijven kijken
    var n = 0, t = setInterval(function () { n++; if (native()) { clearInterval(t); start(); } else if (n > 40) clearInterval(t); }, 100);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wachtOpNative); else wachtOpNative();
  window.PP_AFAS_OPT = { toepassen: toepassen, lees: lees };
})();
