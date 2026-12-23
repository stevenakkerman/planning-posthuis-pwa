
(function(){
'use strict';
var MAX_BYTES = 5 * 1024 * 1024;
function fmtU(n){if(n==null||!isFinite(Number(n)))return '—';return Number(n).toFixed(2).replace('.',',')+' u'}
function fmtV(n){if(n==null||!isFinite(Number(n)))return '—';var x=Math.round(Number(n)*100)/100;return (x>0.004?'+':(x<-0.004?'−':''))+Math.abs(x).toFixed(2).replace('.',',')+' u'}
function fmtD(s){var m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?m[3]+'-'+m[2]+'-'+m[1]:String(s||'')}
function fmtDt(iso){
  var s = String(iso||'').trim();
  if (!s) return '';
  var m = s.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (m) return m[3]+'-'+m[2]+'-'+m[1]+' '+m[4]+':'+m[5];
  return s;
}
function statusKleur(st){
  return st === 'klopt' ? 'var(--ok)' : (st === 'verklaard' ? '#2563eb' : 'var(--warn)');
}

function resultaatHtml(res, esc, opts){
  opts = opts || {};
  var v = res.vergelijking || {};
  var af = res.afas || {};
  var st = v.status || res.uitkomstStatus || 'klopt';
  var kleur = statusKleur(st);
  var badge = '<span class="pill" style="background:'+kleur+';color:#fff;border:0;font-weight:700">'+esc(v.statusLabel||res.statusLabel||'Gecontroleerd')+'</span>';

  var meta = [];
  if (res.voornaam) meta.push('Medewerker: <b>'+esc(res.voornaam)+'</b>');
  if (res.boekjaar) meta.push('Boekjaar: <b>'+esc(res.boekjaar)+'</b>');
  if (af.verstrektOp || res.verstrektOp) meta.push('Verlofkaart verstrekt: '+esc(af.verstrektOp || res.verstrektOp));
  if (res.ontvangenOp) meta.push('Gecontroleerd: '+esc(fmtDt(res.ontvangenOp)));
  if (res.bestandsnaam) meta.push('Bestand: '+esc(res.bestandsnaam));
  if (af.urenPerWeek != null) meta.push('Contract op kaart: '+esc(String(af.urenPerWeek).replace('.',','))+' u/week');

  var h = opts.geenCard ? '<div style="padding-top:10px">' : '<div class="card" style="margin-top:14px">';
  if (!opts.geenCard) {
    h += '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px"><h2 style="margin:0">Uitkomst controle</h2>'+badge+'</div>';
  }
  if (meta.length) h += '<p class="tiny" style="margin:0 0 12px">'+meta.join(' · ')+'</p>';
  if (res.samenvatting) h += '<div class="banner info" style="margin:0 0 12px">'+esc(res.samenvatting)+'</div>';

  h += '<div class="table-wrap"><table class="data"><thead><tr><th>Onderdeel</th><th style="text-align:right">AFAS</th><th style="text-align:right">App</th><th style="text-align:right">Verschil (app − AFAS)</th></tr></thead><tbody>';
  var tvt = v.tvt || {};
  h += '<tr><td><b>Tijd voor tijd (TvT)</b>'+(v.laatsteAfasTvtDatum?'<div class="tiny">Laatste AFAS-boeking: '+esc(fmtD(v.laatsteAfasTvtDatum))+'</div>':'')+'</td>'+
    '<td style="text-align:right">'+esc(fmtU(tvt.afas))+'</td>'+
    '<td style="text-align:right">'+esc(fmtU(tvt.app))+'</td>'+
    '<td style="text-align:right;font-weight:700">'+esc(fmtV(tvt.verschil))+'</td></tr>';

  var vak = v.vakantie || {};
  var vakSub = '';
  if (vak.afasWettelijk != null || vak.afasBovenwettelijk != null) {
    vakSub = '<div class="tiny">AFAS: wettelijk '+esc(fmtU(vak.afasWettelijk))+' + bovenwettelijk '+esc(fmtU(vak.afasBovenwettelijk))+'</div>';
  }
  h += '<tr><td><b>Vakantieverlof (totaal)</b>'+vakSub+'</td>'+
    '<td style="text-align:right">'+esc(fmtU(vak.afas))+'</td>'+
    '<td style="text-align:right">'+esc(fmtU(vak.app))+'</td>'+
    '<td style="text-align:right;font-weight:700">'+esc(fmtV(vak.verschil))+'</td></tr>';
  h += '</tbody></table></div>';

  // Driedeling: Wat klopt (groen), Mogelijke verschillen (oranje/blauw), Advies
  var kloptLijst = Array.isArray(v.klopt) ? v.klopt : [];
  var verschLijst = Array.isArray(v.verschillen) ? v.verschillen : [];
  if (!kloptLijst.length && !verschLijst.length && Array.isArray(v.bevindingen) && v.bevindingen.length) {
    kloptLijst = v.bevindingen.filter(function(b){ return b && b.soort === 'ok'; });
    verschLijst = v.bevindingen.filter(function(b){ return !b || b.soort !== 'ok'; });
  }

  if (kloptLijst.length) {
    h += '<h3 style="margin:14px 0 6px;font-size:14px;color:var(--ok)">Wat klopt</h3><div style="display:flex;flex-direction:column;gap:6px">';
    kloptLijst.forEach(function(b){
      var txt = typeof b === 'string' ? b : (b && b.tekst || '');
      if (txt) h += '<div class="banner" style="margin:0;background:var(--ok-soft);border-left:4px solid var(--ok);color:var(--ink)">'+esc(txt)+'</div>';
    });
    h += '</div>';
  }

  if (verschLijst.length) {
    h += '<h3 style="margin:14px 0 6px;font-size:14px;color:var(--warn)">Mogelijke verschillen</h3><div style="display:flex;flex-direction:column;gap:6px">';
    verschLijst.forEach(function(b){
      var txt = typeof b === 'string' ? b : (b && b.tekst || '');
      if (!txt) return;
      var isWarn = b && b.soort === 'warn';
      var stB = isWarn
        ? 'margin:0;border-left:4px solid var(--warn)'
        : 'margin:0;border-left:4px solid #2563eb';
      h += '<div class="banner '+(isWarn?'warn':'info')+'" style="'+stB+'">'+esc(txt)+'</div>';
    });
    h += '</div>';
  }

  if (v.aanbevelingen && v.aanbevelingen.length) {
    h += '<h3 style="margin:14px 0 6px;font-size:14px">Advies</h3><ul style="margin:0 0 4px 18px;padding:0;font-size:13.5px">';
    v.aanbevelingen.forEach(function(a){ h += '<li style="margin:4px 0">'+esc(a)+'</li>'; });
    h += '</ul>';
  }

  h += '<p class="tiny" style="margin:12px 0 0">De app heeft niets automatisch aangepast. De geüploade pdf wordt niet opgeslagen in Drive of de Sheet.</p>';

  var corrs = (af.tvt && af.tvt.correcties) || [];
  var boek = (af.tvt && af.tvt.boekingen) || [];
  var openR = (res.app && res.app.openTvtRegels) || [];
  if (corrs.length || boek.length || openR.length) {
    h += '<details style="margin-top:12px"><summary class="tiny" style="cursor:pointer;font-weight:600">Details bekijken (uitgelezen AFAS-regels en openstaande app-regels)</summary>';
    if (corrs.length) {
      h += '<p class="tiny" style="margin:8px 0 4px"><b>TvT-correcties op AFAS-verlofkaart ('+corrs.length+')</b></p><ul class="tiny" style="margin:0 0 8px 18px">';
      corrs.forEach(function(c){ h += '<li>'+esc(fmtD(c.datum))+' · '+esc(fmtV(c.uren))+(c.reden?' · '+esc(c.reden):'')+'</li>'; });
      h += '</ul>';
    }
    if (boek.length) {
      h += '<p class="tiny" style="margin:8px 0 4px"><b>TvT-opnames op AFAS-verlofkaart ('+boek.length+')</b></p><ul class="tiny" style="margin:0 0 8px 18px">';
      boek.forEach(function(c){ h += '<li>'+esc(fmtD(c.datum))+' · '+esc(fmtU(c.uren))+(c.reden?' · '+esc(c.reden):'')+'</li>'; });
      h += '</ul>';
    }
    if (openR.length) {
      h += '<p class="tiny" style="margin:8px 0 4px"><b>Openstaande TvT-/overwerkregels in Planning Posthuis ('+openR.length+')</b></p><ul class="tiny" style="margin:0 0 4px 18px">';
      openR.forEach(function(r){
        var u = (r.teken === -1 ? -Math.abs(Number(r.uren)||0) : Math.abs(Number(r.uren)||0));
        h += '<li>'+esc(fmtD(r.datum))+' · '+esc(r.label||r.formulier||r.type)+' ('+esc(fmtV(u))+')</li>';
      });
      h += '</ul>';
    }
    h += '</details>';
  }
  h += '</div>';
  return h;
}

function geschiedenisHtml(items, esc){
  if (!items || !items.length) {
    return '<p class="tiny" style="margin:6px 0 0">Nog geen gecontroleerde verlofkaartrapporten opgeslagen voor deze selectie.</p>';
  }
  var h = '<div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">';
  items.forEach(function(it){
    var v = it.vergelijking || {};
    var st = v.status || it.uitkomstStatus || 'klopt';
    var kleur = statusKleur(st);
    var tvt = v.tvt || {};
    var vak = v.vakantie || {};
    var tijdLbl = it.verstrektOp || fmtDt(it.ontvangenOp) || fmtDt(it.aangevraagdOp) || 'Onbekende datum';
    var diffDeel = [];
    if (tvt.verschil != null) diffDeel.push('TvT ' + fmtV(tvt.verschil));
    if (vak.verschil != null) diffDeel.push('Vak ' + fmtV(vak.verschil));

    h += '<details style="border:1px solid var(--line);border-radius:8px;padding:10px 12px;background:var(--sunk)">';
    h += '<summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">';
    h += '<div style="min-width:0;flex:1 1 200px">';
    h += '<div style="font-size:13.5px;font-weight:700;word-break:break-word">'+esc(tijdLbl)+' <span class="tiny" style="font-weight:400">· '+esc(it.boekjaar || '')+'</span></div>';
    h += '<div class="tiny" style="margin-top:2px;word-break:break-word">'+esc(it.bestandsnaam || 'verlofkaart.pdf')+(diffDeel.length ? ' · '+esc(diffDeel.join(' · ')) : '')+'</div>';
    h += '</div>';
    h += '<span class="pill" style="background:'+kleur+';color:#fff;border:0;font-weight:700;white-space:nowrap">'+esc(v.statusLabel||it.statusLabel||'Gecontroleerd')+'</span>';
    h += '</summary>';
    h += '<div style="border-top:1px solid var(--line);margin-top:10px">'+resultaatHtml(it, esc, { geenCard: true })+'</div>';
    h += '</details>';
  });
  h += '</div>';
  return h;
}

window.PP_VERLOFKAART = function(pg, boot){
  var X = window.PP_X || {};
  var esc = X.esc || function(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]}); };
  var API = X.API;
  var me = boot && boot.gebruiker;
  var isHoofd = !!(boot && boot.rechten && boot.rechten.hoofd);
  var personen = (boot && boot.personen || []).filter(function(p){ return p.status !== 'verwijderd' && !p.lezer; });
  var nuJaar = Number(String((boot && boot.vandaag) || new Date().toISOString()).slice(0, 4)) || 2026;

  var persoonVeld = '';
  if (isHoofd && personen.length) {
    persoonVeld = '<div class="field"><label for="vk-persoon">Medewerker</label><select id="vk-persoon">' +
      personen.map(function(p){
        var nm = (p.voornaam||'') + (p.achternaam ? ' ' + p.achternaam : '');
        return '<option value="'+esc(p.id)+'"'+(me && p.id===me.id?' selected':'')+'>'+esc(nm.trim()||p.id)+'</option>';
      }).join('') + '</select></div>';
  }

  var jaarOpties = [nuJaar - 1, nuJaar, nuJaar + 1].map(function(j){
    return '<option value="'+j+'"'+(j===nuJaar?' selected':'')+'>'+j+'</option>';
  }).join('');

  pg.innerHTML =
    '<h1>AFAS-verlofkaart controleren</h1>' +
    '<p class="lede">Controleer met één pdf-upload of je TvT- en vakantiesaldo in AFAS en Planning Posthuis gelijk lopen. De app past niets automatisch aan.</p>' +
    '<div class="card" style="margin-bottom:14px">' +
      '<h2 style="margin-top:0">Zo haal je de verlofkaart uit AFAS</h2>' +
      '<ol style="margin:6px 0 0 20px;padding:0;font-size:13.5px;line-height:1.6">' +
        '<li>Open in AFAS InSite het <b>Verlofportaal</b> → <a href="https://34883.afasinsite.nl/rapporten-prs/overzicht" target="_blank" rel="noopener"><b>Verlofkaart met saldo</b></a>.</li>' +
        '<li>Klik op <b>Verlofkaart Insite HV</b>.</li>' +
        '<li>Vul bij <b>Boekjaar</b> het gewenste jaar in en klik op <b>Uitvoeren</b>.</li>' +
        '<li>Sla de geopende pdf op en upload hem hieronder.</li>' +
      '</ol>' +
    '</div>' +
    '<div class="card">' +
      '<h2 style="margin-top:0">Verlofkaart (pdf) uploaden</h2>' +
      '<div class="row">' +
        persoonVeld +
        '<div class="field"><label for="vk-jaar">Boekjaar</label><select id="vk-jaar">'+jaarOpties+'</select></div>' +
      '</div>' +
      '<div class="field"><label for="vk-file">AFAS Verlofkaart (alleen .pdf, max. 5 MB)</label><input type="file" id="vk-file" accept=".pdf,application/pdf"></div>' +
      '<p class="tiny" style="margin:0 0 12px">Privacy: de pdf wordt <b>niet</b> opgeslagen in Drive, de Sheet of logs. De AI-assistent leest alleen de uren en boekingen uit; personeelsnummers worden niet bewaard of getoond.</p>' +
      '<div class="actions" style="margin-top:0"><button type="button" class="btn" id="vk-go">Verlofkaart controleren</button></div>' +
      '<div id="vk-msg" style="margin-top:10px"></div>' +
    '</div>' +
    '<div id="vk-res"></div>' +
    '<div class="card" style="margin-top:14px" id="vk-hist-card">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:4px">' +
        '<h2 style="margin:0" id="vk-hist-titel">Ingediende rapporten</h2>' +
        '<label class="tiny" style="display:flex;align-items:center;gap:6px;cursor:pointer;margin:0"><input type="checkbox" id="vk-alle-jaren"> Alle boekjaren</label>' +
      '</div>' +
      '<p class="tiny" style="margin:0 0 6px">Alleen compacte verslagen worden bewaard (zonder pdf en zonder personeelsnummers). Tik op een rapport om het volledige verslag te openen.</p>' +
      '<div id="vk-hist"><p class="tiny" style="margin:6px 0 0">Laden…</p></div>' +
    '</div>';

  var btn = pg.querySelector('#vk-go');
  var inp = pg.querySelector('#vk-file');
  var msg = pg.querySelector('#vk-msg');
  var resBox = pg.querySelector('#vk-res');
  var histBox = pg.querySelector('#vk-hist');
  var histTitel = pg.querySelector('#vk-hist-titel');
  var selPers = pg.querySelector('#vk-persoon');
  var selJaar = pg.querySelector('#vk-jaar');
  var chkAlle = pg.querySelector('#vk-alle-jaren');
  var pollTimer = null;
  var actiefVerzoek = '';
  var histSeq = 0;

  function stopPoll(){ if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; } }

  function laadGeschiedenis(){
    if (!pg.isConnected || !histBox) return;
    var persoonId = selPers ? selPers.value : (me && me.id || '');
    var alleJaren = !!(chkAlle && chkAlle.checked);
    var boekjaar = (!alleJaren && selJaar) ? Number(selJaar.value) : 0;
    if (histTitel) histTitel.textContent = 'Ingediende rapporten' + (boekjaar ? ' (' + boekjaar + ')' : '');
    var seq = ++histSeq;
    histBox.innerHTML = '<p class="tiny" style="margin:6px 0 0">Rapporten laden…</p>';
    API('verlofkaartRapporten', { persoonId: persoonId, boekjaar: boekjaar }).then(function(r){
      if (!pg.isConnected || seq !== histSeq) return;
      histBox.innerHTML = geschiedenisHtml(r && r.items || [], esc);
    }, function(err){
      if (!pg.isConnected || seq !== histSeq) return;
      histBox.innerHTML = '<div class="banner bad" style="margin:6px 0 0">'+esc((err && err.message) || 'Rapportengeschiedenis laden mislukt.')+'</div>';
    });
  }

  if (selPers) selPers.onchange = laadGeschiedenis;
  if (selJaar) selJaar.onchange = laadGeschiedenis;
  if (chkAlle) chkAlle.onchange = laadGeschiedenis;
  laadGeschiedenis();

  function checkStatus(verzoekId, poging){
    if (!pg.isConnected || actiefVerzoek !== verzoekId) return;
    API('verlofkaartControleStatus', { verzoekId: verzoekId }).then(function(r){
      if (!pg.isConnected || actiefVerzoek !== verzoekId) return;
      if (r.status === 'klaar') {
        stopPoll();
        btn.disabled = false;
        btn.textContent = 'Verlofkaart controleren';
        msg.innerHTML = '';
        resBox.innerHTML = resultaatHtml(r, esc);
        laadGeschiedenis();
        return;
      }
      if (r.status === 'fout') {
        stopPoll();
        btn.disabled = false;
        btn.textContent = 'Verlofkaart controleren';
        msg.innerHTML = '<div class="banner bad">'+esc(r.fout || 'De controle is mislukt.')+'</div>';
        return;
      }
      if (poging < 30) {
        pollTimer = setTimeout(function(){ checkStatus(verzoekId, poging + 1); }, 4000);
      } else {
        btn.disabled = false;
        btn.textContent = 'Verlofkaart controleren';
        msg.innerHTML = '<div class="banner info">De AI-assistent is nog bezig. Klik op <b>Vernieuwen</b> om de uitkomst op te halen. <button type="button" class="btn small ghost" id="vk-refresh" style="margin-left:8px">Vernieuwen</button></div>';
        var rf = pg.querySelector('#vk-refresh');
        if (rf) rf.onclick = function(){ checkStatus(verzoekId, 25); };
      }
    }, function(err){
      if (!pg.isConnected || actiefVerzoek !== verzoekId) return;
      stopPoll();
      btn.disabled = false;
      btn.textContent = 'Verlofkaart controleren';
      msg.innerHTML = '<div class="banner bad">'+esc((err && err.message) || 'Status ophalen mislukt.')+'</div>';
    });
  }

  btn.onclick = function(){
    stopPoll();
    msg.innerHTML = '';
    var f = inp.files && inp.files[0];
    if (!f) {
      msg.innerHTML = '<div class="banner warn">Kies eerst een AFAS Verlofkaart (.pdf).</div>';
      return;
    }
    if (!/\.pdf$/i.test(f.name || '') && f.type && !/pdf/i.test(f.type)) {
      msg.innerHTML = '<div class="banner bad">Alleen PDF-bestanden (.pdf) zijn toegestaan.</div>';
      return;
    }
    if (f.size > MAX_BYTES) {
      msg.innerHTML = '<div class="banner bad">Dit bestand is groter dan 5 MB.</div>';
      return;
    }
    var persoonId = selPers ? selPers.value : (me && me.id || '');
    var boekjaar = selJaar ? Number(selJaar.value) : nuJaar;
    btn.disabled = true;
    btn.textContent = 'Versturen naar AI-assistent…';
    resBox.innerHTML = '';

    var reader = new FileReader();
    reader.onerror = function(){
      btn.disabled = false;
      btn.textContent = 'Verlofkaart controleren';
      msg.innerHTML = '<div class="banner bad">Het bestand kon niet worden gelezen.</div>';
    };
    reader.onload = function(){
      var dataUrl = String(reader.result || '');
      var idx = dataUrl.indexOf(',');
      var b64 = idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl;
      API('verlofkaartControleStart', {
        persoonId: persoonId,
        boekjaar: boekjaar,
        bestandsnaam: f.name || 'verlofkaart.pdf',
        pdfBase64: b64
      }).then(function(r){
        actiefVerzoek = r.verzoekId || '';
        if (r.status === 'fout') {
          btn.disabled = false;
          btn.textContent = 'Verlofkaart controleren';
          msg.innerHTML = '<div class="banner bad">'+esc(r.fout || 'Versturen naar de AI-assistent is mislukt.')+'</div>';
          return;
        }
        btn.textContent = 'Wachten op AI-assistent…';
        msg.innerHTML = '<div class="banner info">Verstuurd naar de AI-assistent — even geduld… <button type="button" class="btn small ghost" id="vk-refresh" style="margin-left:8px">Vernieuwen</button></div>';
        var rf = pg.querySelector('#vk-refresh');
        if (rf) rf.onclick = function(){ checkStatus(actiefVerzoek, 0); };
        pollTimer = setTimeout(function(){ checkStatus(actiefVerzoek, 0); }, 3500);
      }, function(err){
        btn.disabled = false;
        btn.textContent = 'Verlofkaart controleren';
        msg.innerHTML = '<div class="banner bad">'+esc((err && err.message) || String(err) || 'Controle starten mislukt.')+'</div>';
      });
    };
    reader.readAsDataURL(f);
  };
};
})();
