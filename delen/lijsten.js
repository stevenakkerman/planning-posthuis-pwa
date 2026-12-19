
/* v1.48.15: datum met jaar, bijv. "za 12 dec 2026", en "datum · titel". Onbekende voorstelling: alleen de titel. */
function datumJaar(s){if(!s)return'';var d=pd(String(s).slice(0,10));return isNaN(d)?'':DAG[d.getDay()]+' '+d.getDate()+' '+MND[d.getMonth()]+' '+d.getFullYear()}
function vDatumTitel(datum,titel){var d=datumJaar(datum);return (d?d+' · ':'')+(titel||'Voorstelling')}
/* Een voorstelling is voorbij als de datum vóór vandaag ligt (Amsterdam). Onbekende datum: niet als voorbij behandelen. */
function vVoorbij(datum){return !!datum&&String(datum).slice(0,10)<today()}
/* v1.48.13: Beheer → Technische lijsten & actiepunten en Inventaris, pas geladen als je die tab opent (getDeel "lijsten").
   Draait in de scope van App.html (eval in laadDeel), zodat alle hulpfuncties gewoon beschikbaar zijn. */
/* v1.48.15: "Alle technische lijsten en documenten" staat onderaan, weggeklapt. De gegevens worden pas bij de server opgehaald
   als je hem voor het eerst openklapt (lui), zodat het tabblad sneller opent. */
var BJ_LUI={geladen:false,bezig:false,lijst:null,fout:''};
function bijlagenBeheerKaart(L){
  return '<details class="card bj-beheer" id="bj-beheer" style="grid-column:1/-1"><summary style="cursor:pointer"><b style="font-size:1.15em">Alle technische lijsten en documenten'+(BJ_LUI.geladen?' ('+BJ_LUI.lijst.length+')':'')+'</b></summary><div id="bj-beheer-inhoud">'+(BJ_LUI.geladen?bijlagenTabelHtml(BJ_LUI.lijst):'<p class="muted bj-laden">Klap open om de lijst te laden.</p>')+'</div></details>';
}
function bijlagenTabelHtml(lijst){
  var bj=(lijst||[]).filter(function(b){return b.soort!=='apparatuur'});
  var vs=(S.boot.rooster&&S.boot.rooster.voorstellingen)||[];
  function vtitel(id){var v=vs.filter(function(x){return x.id===id})[0];return v?(shortDate(v.datum)+' · '+v.titel):(id||'—')}
  var lab={rider:'Technische lijst',kaplijst:'Kaplijst',document:'Document'};
  return '<p class="tiny">Bestanden staan in Drive (Techniek/Riders). Iedereen kan ze openen. Jij kunt een link aanpassen of een notitie zetten.</p>'+(bj.length?'<div class="table-wrap"><table class="data"><thead><tr><th>Voorstelling</th><th>Soort</th><th>Bestand</th><th></th></tr></thead><tbody>'+bj.map(function(b){return '<tr><td>'+esc(vtitel(b.voorstellingId))+'</td><td>'+esc(lab[b.soort]||b.soort)+(b.duplicaatVan?' <span class="pill">duplicaat</span>':'')+'</td><td>'+(b.driveUrl?'<a target="_blank" rel="noopener" href="'+esc(b.driveUrl)+'">'+esc(b.naam)+'</a>':esc(b.naam))+(b.notitie?'<div class="tiny">'+esc(b.notitie)+'</div>':'')+'</td><td>'+(b.voorstellingId?ontkoppelKnop(b):'')+'</td></tr>'}).join('')+'</tbody></table></div>':'<p class="muted">Nog geen documenten gekoppeld.</p>');
}
function bjLuiStart(el){
  var d=$('#bj-beheer',el);if(!d)return;
  function laad(opnieuw){
    if(BJ_LUI.bezig||(BJ_LUI.geladen&&!opnieuw))return;
    var inh=$('#bj-beheer-inhoud',d);if(!inh)return;
    BJ_LUI.bezig=true;inh.innerHTML='<p class="muted bj-laden">Laden…</p>';
    API('getBijlagenBeheer',{}).then(function(r){
      BJ_LUI.bezig=false;BJ_LUI.geladen=true;BJ_LUI.lijst=(r&&r.bijlagen)||[];
      if(!d.isConnected)return;
      inh.innerHTML=bijlagenTabelHtml(BJ_LUI.lijst);
      var sm=d.querySelector('summary b');if(sm)sm.textContent='Alle technische lijsten en documenten ('+BJ_LUI.lijst.length+')';
      abSlot(d);
    }).catch(function(e){BJ_LUI.bezig=false;if(d.isConnected)inh.innerHTML='<p class="muted">Niet geladen: '+esc(e&&e.message||'')+'</p>'});
  }
  d.addEventListener('toggle',function(){if(d.open)laad()});
  if(d.open)laad();
}

function riderContactenHtml(){var c=S.riderContacten;if(!c)return'';var v=((S.boot.rooster||{}).voorstellingen||[]).filter(function(x){return x.id===c.voorstellingId})[0]||{};
  return '<div class="card" id="rider-contacten"><h2>Contacten'+(v.titel?' · '+esc(v.titel):'')+'</h2><p class="tiny">Lokaal uit de tekst van de technische lijst gehaald (zonder AI)'+(c.bron==='ai'?'':'')+'. Niet opgeslagen: alleen zichtbaar tot je dit scherm verlaat.</p>'+
    (c.contacten.length?'<ul class="rider-contacten">'+c.contacten.map(function(x){var w=esc(x.waarde);var link=x.soort==='e-mail'?'<a href="mailto:'+w+'">'+w+'</a>':'<a href="tel:'+esc(String(x.waarde).replace(/[^\d+]/g,''))+'">'+w+'</a>';
      return '<li><b>'+(x.soort==='e-mail'?'E-mail':'Telefoon')+':</b> '+link+(x.context?' <span class="muted">('+esc(x.context)+')</span>':'')+'</li>'}).join('')+'</ul>':'<p class="muted">Geen telefoonnummer of e-mailadres gevonden in deze tekst.</p>')+'</div>'}
var TC_PILL={rood:'bad',oranje:'warn',groen:'ok'},TC_NAAM={rood:'Ontbreekt of te weinig',oranje:'Niet zeker',groen:'Aanwezig'};
var TC_STATUS={bevestigd:'bevestigd',onzeker:'onzeker',niet_aanwezig:'niet aanwezig',onbekend:'onbekend',verouderd:'verouderd'};
function tcItemHtml(it){
  var inv=(it.inventaris||[]).slice(0,4).map(function(r){return '<a href="#" class="tc-inv" data-goinv="'+esc(r.id)+'" title="Open in Inventaris">'+esc(r.naam)+'</a> <span class="pill '+(r.status==='onzeker'||r.status==='onbekend'?'warn':r.status==='niet_aanwezig'?'bad':'')+'">'+esc(TC_STATUS[r.status]||r.status)+'</span>'}).join(' · ');
  return '<div class="tc-item tc-'+esc(it.niveau)+'"><div class="tc-kop"><span class="pill '+(TC_PILL[it.niveau]||'')+'">'+esc(TC_NAAM[it.niveau]||it.niveau)+'</span> <b>'+esc(it.label||it.item)+'</b>'+(it.gevraagd?' <span class="tiny muted">gevraagd: '+esc(it.gevraagd)+'</span>':'')+'</div>'+
    '<div class="tc-tekst">'+esc(it.tekst)+'</div>'+(it.citaat?'<blockquote class="tc-citaat" title="Zo staat het in de technische lijst">'+esc(it.citaat)+'</blockquote>':'')+
    (it.opties&&it.opties.length?'<details class="tc-opties"'+(it.categorie==='stroom'?' open':'')+'><summary>Opties en toelichting ('+it.opties.length+')</summary><ul>'+it.opties.map(function(o){return'<li>'+esc(o)+'</li>'}).join('')+'</ul></details>':'')+
    (inv?'<div class="tiny tc-ref">Inventaris: '+inv+'</div>':'')+'</div>'}
function techniekCheckHtml(){var c=S.riderCheck;if(!c||!c.check)return'';var k=c.check,v=((S.boot.rooster||{}).voorstellingen||[]).filter(function(x){return x.id===c.voorstellingId})[0]||{};
  var rood=k.items.filter(function(i){return i.niveau==='rood'}),oranje=k.items.filter(function(i){return i.niveau==='oranje'}),groen=k.items.filter(function(i){return i.niveau==='groen'});
  var sg=k.signalen||{};
  return '<div class="card" id="techniek-check" style="grid-column:1/-1"><h2>Techniek-check'+(v.titel?' · '+esc(v.titel):'')+'</h2>'+
    '<p class="tiny">Lokaal gelezen (zonder AI, ook als de AI aan staat) en vergeleken met de <a href="#" id="tc-naar-inv">Inventaris</a>. Rood: ontbreekt of te weinig. Oranje: onbekend, onzeker, ander model of gedeelde capaciteit. Groen: aanwezig.</p>'+
    '<div class="row" style="gap:8px;margin-bottom:8px"><span class="pill bad">'+rood.length+' rood</span><span class="pill warn">'+oranje.length+' oranje</span><span class="pill ok">'+groen.length+' groen</span>'+(sg.nieuw||sg.ververst?'<span class="tiny muted">'+(sg.nieuw?sg.nieuw+' nieuw signaal voor Mark':'')+(sg.nieuw&&sg.ververst?', ':'')+(sg.ververst?sg.ververst+' signaal ververst':'')+'</span>':'')+'</div>'+
    (rood.concat(oranje).length?rood.concat(oranje).map(tcItemHtml).join(''):'<p class="muted">Niets bijzonders gevonden dat we niet (zeker) hebben.</p>')+
    (groen.length?'<details class="tc-groen-lijst" open><summary><b>Aanwezig ('+groen.length+')</b></summary>'+groen.map(tcItemHtml).join('')+'</details>':'')+
    (k.eigen&&k.eigen.length?'<details class="tc-eigen"><summary>Door het gezelschap zelf meegebracht ('+k.eigen.length+')</summary><ul>'+k.eigen.map(function(e){return'<li><b>'+esc(e.label)+'</b> <span class="tiny muted">'+esc(e.citaat)+'</span></li>'}).join('')+'</ul></details>':'')+'</div>'}
function riderSignalenHtml(L){var rs=(L&&L.riderSignalen)||[],ab=isAB();var open=rs.filter(function(r){return r.status!=='besproken'}),klaar=rs.filter(function(r){return r.status==='besproken'});
  open.sort(function(a,b){return (a.niveau==='rood'?0:1)-(b.niveau==='rood'?0:1)||String(b.aangemaaktOp).localeCompare(String(a.aangemaaktOp))});
  var alleVs=((S.boot.rooster&&S.boot.rooster.voorstellingen)||[]);
  function vDatum(r){if(r.voorstellingDatum)return r.voorstellingDatum;var v=alleVs.filter(function(x){return x.id===r.voorstellingId})[0];return v?v.datum:''}
  // v1.48.15: signalen van voorstellingen die al geweest zijn, niet meer als open tonen (alleen filteren).
  var verleden=open.filter(function(r){return vVoorbij(vDatum(r))});open=open.filter(function(r){return !vVoorbij(vDatum(r))});
  var perV={};open.forEach(function(r){(perV[r.voorstellingId]=perV[r.voorstellingId]||{titel:r.voorstellingTitel,datum:vDatum(r),rijen:[]}).rijen.push(r)});
  function rij(r){return '<div class="tc-item tc-'+esc(r.niveau)+'"><div class="tc-kop"><span class="pill '+(TC_PILL[r.niveau]||'')+'">'+esc(r.niveau)+'</span> <b>'+esc(r.item)+'</b>'+(r.status==='besproken'?' <span class="pill ok">besproken</span>':'')+'</div><div class="tc-tekst">'+esc(r.tekst)+'</div>'+(r.citaat?'<blockquote class="tc-citaat">'+esc(r.citaat)+'</blockquote>':'')+
    '<div class="row" style="gap:8px;margin-top:4px"><button class="btn small '+(r.status==='besproken'?'ghost':'ok')+'" data-rs="'+esc(r.id)+'" data-rsst="'+(r.status==='besproken'?'open':'besproken')+'">'+(r.status==='besproken'?'Weer openen':'Zet op besproken')+'</button>'+(r.inventarisIds?'<a href="#" class="tiny" data-goinv="'+esc(String(r.inventarisIds).split(',')[0])+'">Inventaris</a>':'')+'</div></div>'}
  return '<div class="card" id="rider-signalen" style="grid-column:1/-1"><h2>Signalen uit technische lijsten voor Mark'+(open.length?' <span class="pill warn">'+open.length+' open</span>':'')+'</h2><p class="tiny">Een technische lijst vraagt iets wat we niet (zeker) hebben, te weinig hebben of in een ander model hebben. Een signaal blijft staan tot het op besproken staat.</p>'+
    (open.length?Object.keys(perV).map(function(id){return '<h3 style="margin:10px 0 4px">'+esc(vDatumTitel(perV[id].datum,perV[id].titel))+'</h3>'+perV[id].rijen.map(rij).join('')}).join(''):'<p class="muted">Geen open signalen.</p>')+
    (verleden.length?'<details class="rs-verleden"><summary>Afgelopen voorstellingen ('+verleden.length+' open signaal'+(verleden.length===1?'':'en')+')</summary>'+Object.keys(verleden.reduce(function(o,r){(o[r.voorstellingId]=o[r.voorstellingId]||[]).push(r);return o},{})).map(function(id){var g=verleden.filter(function(r){return r.voorstellingId===id});return '<h3 class="tiny muted" style="margin:10px 0 4px">'+esc(vDatumTitel(vDatum(g[0]),g[0].voorstellingTitel))+'</h3>'+g.map(rij).join('')}).join('')+'</details>':'')+
    (klaar.length?'<details><summary>Besproken ('+klaar.length+')</summary>'+klaar.map(rij).join('')+'</details>':'')+'</div>'}
function wireRiderCheck(el){
  el.querySelectorAll('[data-rs]').forEach(function(x){x.onclick=function(){behOpt('riderSignalen',x.dataset.rs,{status:x.dataset.rsst},'setRiderSignaalStatus',{id:x.dataset.rs,status:x.dataset.rsst},x.dataset.rsst==='besproken'?'Op besproken gezet.':'Weer open gezet.')}});
  el.querySelectorAll('[data-goinv]').forEach(function(x){x.onclick=function(e){e.preventDefault();S.invFocus=x.dataset.goinv;S.btab='inventaris';render()}});
  var n=el.querySelector('#tc-naar-inv');if(n)n.onclick=function(e){e.preventDefault();S.btab='inventaris';render()};
}
function ntkStart(el){
  if(!uploadMag())return;
  function ga(){if(!window.PP_NTK)return;var slot=$('#ntk-slot',el);if(slot&&!slot.querySelector('#ntk'))slot.innerHTML=PP_NTK.sectieHtml();PP_NTK.open(el)}
  if(window.PP_NTK)ga();else laadDeel('ntk').then(ga).catch(function(){});
}

BEH.riders=function(el,L){
  OV_L=L; // v1.48.31: voor het overzicht per voorstelling (wordt getekend als de analyses binnen zijn)
  var vs=S.boot.rooster.voorstellingen.filter(function(v){return v.datum>=today()});
  var alleV=(S.boot.rooster&&S.boot.rooster.voorstellingen)||[];
  function bzDatum(b){if(b.voorstellingDatum)return b.voorstellingDatum;var v=alleV.filter(function(x){return x.id===b.voorstellingId})[0];return v?v.datum:''}
  // v1.48.15: voorstellen voor voorstellingen die al geweest zijn niet meer tonen (alleen filteren).
  var vo=L.bijzonderheden.filter(function(b){return b.status==='voorstel'&&!vVoorbij(bzDatum(b))});
  el.innerHTML='<div class="grid grid-2">'+(uploadMag()?'<div class="card" style="grid-column:1/-1"><h2>Technische lijst uploaden</h2>'+uploadZoneHtml('',{kies:true,titel:'Technische lijsten uploaden'})+'</div>':'')+'<div class="card"><h2>Technische lijst laten lezen</h2><p class="tiny">De AI (Gemini, alleen met een zakelijke sleutel en als Mark AI-analyse aanzet) stelt voor wat erbij moet staan. Jij kiest per punt. Zonder AI zoekt de app op vaste woorden. Contacten (telefoon, e-mail) worden altijd lokaal gevonden. De Techniek-check hieronder draait altijd, met of zonder AI. Iedereen kan altijd alle documenten openen via de Drive-link.</p><form id="rf"><div class="field"><label>Voorstelling</label><select name="voorstellingId">'+vs.map(function(v){return'<option value="'+esc(v.id)+'">'+shortDate(v.datum)+' · '+esc(v.titel)+'</option>'}).join('')+'</select></div><div class="field"><label>Tekst van de technische lijst (plakken)</label><p class="tiny" style="margin:0 0 6px">Gekoppelde lijsten in Drive (PDF, Word, Excel, TXT en scans) leest de app zelf: zie <b>Automatische analyse</b> hieronder. Plakken is alleen nodig voor tekst die niet als bestand in de app staat.</p><textarea name="tekst" placeholder="Bijv. Balletvloer zwart, vleugel gestemd op 442 Hz, haze tijdens deel 2, 2 kleedkamers…"></textarea></div><button class="btn">Analyseren</button></form></div>'+
  riderContactenHtml()+techniekCheckHtml()+'<div id="ov-slot" style="grid-column:1/-1"><div class="card ov" id="ov"><h2>Overzicht per voorstelling</h2><p class="muted">'+laadSkelet()+'</p></div></div>'+
  '<div class="card" style="grid-column:1/-1"><h2>Actiepunten voor Mark</h2>'+(L.actiepunten.length?L.actiepunten.map(function(a){return'<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><div>'+(a.status==='klaar'?'<s>':'')+'<b>'+esc(a.titel)+'</b>'+(a.status==='klaar'?'</s>':'')+' <span class="pill '+(a.status==='klaar'?'ok':'warn')+'">deadline '+esc(String(a.deadline).split('-').reverse().join('-'))+'</span><div class="tiny">'+esc(a.omschrijving)+'</div></div>'+(a.status!=='klaar'?'<button class="btn ghost small" data-ad="'+esc(a.id)+'">Afgerond</button>':'')+'</div>'}).join(''):'<p class="muted">Geen actiepunten.</p>')+'</div>'+
  '<div id="la-slot" style="grid-column:1/-1"></div><div id="ntk-slot" style="grid-column:1/-1"></div>'+bijlagenBeheerKaart(L)+'</div>';
  $('#rf').onsubmit=function(e){e.preventDefault();var o=formObj(e.target);API('riderAnalyse',o).then(function(r){S.riderContacten={voorstellingId:o.voorstellingId,bron:r.bron,contacten:r.contacten||[]};S.riderCheck={voorstellingId:o.voorstellingId,check:r.check||null};var nc=(r.contacten||[]).length;var rc=r.check&&r.check.samenvatting?r.check.samenvatting:null;toast((rc?'Techniek-check: '+rc.rood+' rood, '+rc.oranje+' oranje, '+rc.groen+' groen · ':'')+r.items.length+' punt(en) gevonden via '+(r.bron==='ai'?'AI':'trefwoorden')+(nc?' · '+nc+' contact(en) lokaal gevonden':'')+(r.fout?' — '+r.fout:''));render()}).catch(fail)};
  wireRiderCheck(el);
  wireUpload(el,function(items,mislukt){if(!mislukt)render()});
  ntkStart(el);
  bjLuiStart(el);
  laStart(el);
  el.querySelectorAll('[data-ba],[data-bn]').forEach(function(x){x.onclick=function(){behOpt('bijzonderheden',x.dataset.ba||x.dataset.bn,{status:x.dataset.ba?'goedgekeurd':'afgewezen'},'keurBijzonderheid',{id:x.dataset.ba||x.dataset.bn,goedgekeurd:!!x.dataset.ba})}});
  el.querySelectorAll('[data-ad]').forEach(function(x){x.onclick=function(){behOpt('actiepunten',x.dataset.ad,{status:'klaar'},'saveActiepunt',{id:x.dataset.ad,status:'klaar'})}});
};
BEH.inventaris=function(el,L){
  el.innerHTML='<div class="card"><h2>Inventaris</h2><p class="muted">'+laadSkelet()+'</p></div>';
  viaMem('inventaris','getInventaris',{},function(d){
    var edit=!!d.magBewerken&&!isAB();S.invF=S.invF||{ruimte:'theaterzaal',q:'',st:''};
    function teken(){
      var f=S.invF,q=f.q.toLowerCase();
      var rows=d.items.filter(function(r){return (!f.ruimte||r.ruimte===f.ruimte)&&(!f.st||r.status===f.st)&&(!q||(r.naam+' '+r.aantal+' '+r.categorie+' '+r.opmerking+' '+r.id).toLowerCase().indexOf(q)!==-1)});
      var tel={};d.items.forEach(function(r){if(!f.ruimte||r.ruimte===f.ruimte)tel[r.status]=(tel[r.status]||0)+1});
      el.innerHTML='<div class="card" style="grid-column:1/-1"><h2>Inventaris van het Posthuis</h2><p class="tiny">Dit tabblad is de lijst waarmee de Techniek-check een technische lijst vergelijkt. Gestart vanuit de Technische lijst 2025 en de gegevens van Steven (8-12-2026). '+(edit?'Mark houdt dit bij: pas een regel aan en de signalen bij de volgende analyse van technische lijsten volgen.':'Alleen Mark kan regels aanpassen.')+' <b>Onzeker</b> en <b>onbekend</b> betekenen dat we het niet zeker weten: de check geeft dan oranje.</p>'+
        '<div class="row" style="gap:8px;margin-bottom:8px;flex-wrap:wrap"><select id="if-ruimte">'+d.ruimtes.map(function(x){return'<option value="'+x+'"'+(f.ruimte===x?' selected':'')+'>'+({theaterzaal:'Theaterzaal',jachtweide:'Jachtweide',societeitszaal:'Sociëteitszaal'}[x])+'</option>'}).join('')+'</select>'+
        '<select id="if-st"><option value="">Alle statussen</option>'+d.statussen.map(function(x){return'<option value="'+x+'"'+(f.st===x?' selected':'')+'>'+esc(TC_STATUS[x]||x)+'</option>'}).join('')+'</select><input id="if-q" placeholder="Zoeken" value="'+esc(f.q)+'">'+(edit?'<button class="btn small" id="if-nieuw">Regel toevoegen</button>':'')+
        '<span class="tiny muted">'+rows.length+' regel(s) · '+Object.keys(tel).map(function(k){return tel[k]+' '+(TC_STATUS[k]||k)}).join(', ')+'</span></div>'+
        '<div class="table-wrap"><table class="data inv-tabel"><thead><tr><th>Naam</th><th>Aantal / omschrijving</th><th>Getal</th><th>Status</th><th>Opmerking</th><th></th></tr></thead><tbody>'+
        rows.map(function(r){var cl=r.status==='onzeker'||r.status==='onbekend'?'warn':r.status==='niet_aanwezig'?'bad':r.status==='verouderd'?'':'ok';
          return '<tr id="inv-'+esc(r.id)+'"'+(S.invFocus===r.id?' class="inv-focus"':'')+'><td><b>'+esc(r.naam)+'</b><div class="tiny muted">'+esc(r.categorie)+' · '+esc(r.id)+'</div></td><td class="tiny">'+esc(r.aantal)+(r.model?'<div class="muted">Model: '+esc(r.model)+'</div>':'')+'</td><td>'+esc(r.aantalGetal===''||r.aantalGetal==null?'':String(r.aantalGetal).replace('.',','))+'</td><td><span class="pill '+cl+'">'+esc(TC_STATUS[r.status]||r.status)+'</span></td><td class="tiny">'+esc(r.opmerking||'')+(r.gewijzigdOp?'<div class="muted">gewijzigd '+esc(String(r.gewijzigdOp).slice(0,10))+'</div>':'')+'</td><td>'+(edit?'<button class="btn ghost small" data-ie="'+esc(r.id)+'">Aanpassen</button>':'')+'</td></tr>'}).join('')+'</tbody></table></div></div>';
      $('#if-ruimte').onchange=function(){f.ruimte=this.value;teken()};$('#if-st').onchange=function(){f.st=this.value;teken()};
      var qi=$('#if-q');qi.oninput=function(){f.q=this.value;var pos=this.selectionStart;teken();var n=$('#if-q');n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}};
      if(edit){var nb=$('#if-nieuw');if(nb)nb.onclick=function(){formulier({ruimte:f.ruimte,status:'onbekend'})};el.querySelectorAll('[data-ie]').forEach(function(x){x.onclick=function(){formulier(d.items.filter(function(r){return r.id===x.dataset.ie})[0])}})}
      var fo=S.invFocus&&$('#inv-'+S.invFocus);if(fo){var r0=d.items.filter(function(r){return r.id===S.invFocus})[0];if(r0&&r0.ruimte!==f.ruimte){f.ruimte=r0.ruimte;S.invFocus=S.invFocus;teken();return}fo.scrollIntoView({block:'center'});S.invFocus=''}
      abSlot(el);
    }
    function formulier(r){r=r||{};modal('<h2>'+(r.id?'Inventaris-regel aanpassen':'Regel toevoegen')+'</h2><form id="invf"><input type="hidden" name="id" value="'+esc(r.id||'')+'"><div class="field"><label>Naam</label><input name="naam" required value="'+esc(r.naam||'')+'"></div>'+
      '<div class="row"><div class="field"><label>Ruimte</label><select name="ruimte">'+d.ruimtes.map(function(x){return'<option value="'+x+'"'+(r.ruimte===x?' selected':'')+'>'+x+'</option>'}).join('')+'</select></div><div class="field"><label>Status</label><select name="status">'+d.statussen.map(function(x){return'<option value="'+x+'"'+((r.status||'onbekend')===x?' selected':'')+'>'+esc(TC_STATUS[x]||x)+'</option>'}).join('')+'</select></div></div>'+
      '<div class="field"><label>Categorie</label><input name="categorie" value="'+esc(r.categorie||'')+'"></div><div class="field"><label>Aantal / omschrijving</label><textarea name="aantal" rows="2">'+esc(r.aantal||'')+'</textarea></div>'+
      '<div class="row"><div class="field"><label>Aantal als getal (voor "te weinig"; leeg als niet van toepassing)</label><input name="aantalGetal" inputmode="decimal" value="'+esc(r.aantalGetal==null?'':String(r.aantalGetal))+'"></div><div class="field"><label>Model</label><input name="model" value="'+esc(r.model||'')+'"></div></div>'+
      '<div class="field"><label>Opmerking</label><textarea name="opmerking" rows="3">'+esc(r.opmerking||'')+'</textarea></div><button class="btn">Opslaan</button></form>');
      $('#invf').onsubmit=function(e){e.preventDefault();var o=formObj(e.target);if(!o.id)delete o.id;act('saveInventarisItem',o,'Inventaris opgeslagen.').then(function(){closeModal();render()}).catch(fail)}}
    teken();
  },function(e){el.innerHTML='<div class="card"><h2>Inventaris</h2><p class="muted">'+esc(e.message||String(e))+'</p></div>'});
};

/* v1.48.13: automatische analyse, personeelsinfo en pianomeldingen (Beheer → Technische lijsten & actiepunten). */
var LA_ST={ok:['ok','gelezen'],leeg:['warn','geen tekst'],fout:['bad','niet gelukt'],'nog niet':['','nog niet gelezen']};
var LA_PI={nodig:['warn','piano/vleugel: stemmer regelen'],controleren:['warn','piano/vleugel: even controleren']};
/* v1.48.20: status van de AI-analyse via de bot, per lijst. */
function laAiPil(a){if(!a)return '';var t=a.status==='ontvangen'?'<span class="pill ok">AI</span> resultaat binnen'+(a.punten?' · '+a.punten+' punt'+(a.punten===1?'':'en'):'')+(a.piano&&a.piano!=='geen'?' · piano: '+esc(a.piano):'')
  :a.status==='verzonden'?'<span class="pill warn">AI</span> verzonden, wacht op de bot':a.status==='leeg'?'<span class="pill">AI</span> geen leesbare tekst':a.status==='fout'?'<span class="pill bad">AI</span> '+esc(a.fout||'AI: verzenden mislukt')
  :a.punten?'<span class="pill ok">AI</span> '+a.punten+' punt'+(a.punten===1?'':'en'):'';return t}
var LA_AI=false;
// v1.48.31: AI-status van één bestand: Wacht op AI / Geanalyseerd / Mislukt (+ knop om opnieuw te sturen)
function aiBestandPil(x){var a=x.ai,min=a&&a.wachtMinuten?' ('+a.wachtMinuten+' min)':'';
  if(!a)return vVoorbij(x.datum)?'<span class="pill">Niet gescand (voorstelling geweest)</span>':'<span class="pill warn">Nog niet naar de AI gestuurd</span>';
  if(a.status==='verzonden')return a.vast?'<span class="pill bad">Wacht op AI, vastgelopen'+esc(min)+'</span>':'<span class="pill warn">Wacht op AI'+esc(min)+'</span>';
  if(a.status==='fout')return '<span class="pill bad">Mislukt</span> <span class="muted">'+esc(String(a.fout||'').replace(/^AI: /,''))+'</span>';
  if(a.status==='leeg')return '<span class="pill">Geen leesbare tekst</span>';
  return '<span class="pill ok">Geanalyseerd</span>'+(a.punten?' '+a.punten+' punt'+(a.punten===1?'':'en'):'')+(a.piano&&a.piano!=='geen'?' · piano: '+esc(a.piano):'')}
function aiBestandKnop(x,mag){var a=x.ai;if(!mag||vVoorbij(x.datum))return '';
  if(a&&!(a.status==='fout'||(a.status==='verzonden'&&a.vast)))return '';
  return '<button class="btn ghost small" data-ai-opn="'+esc(x.bijlageId)+'">'+(a?'Opnieuw naar de AI sturen':'Naar de AI sturen')+'</button>'}
function laRij(x,mag){if(LA_AI)return laRijAi(x,mag);var st=LA_ST[x.status]||['',x.status],pi=LA_PI[x.piano],sg=x.signalen;
  return '<div class="la-rij"><div class="la-info"><b>'+esc(vDatumTitel(x.datum,x.titel))+'</b><div class="tiny">'+(x.url?'<a target="_blank" rel="noopener" href="'+esc(x.url)+'">'+esc(x.naam)+'</a>':esc(x.naam))+'</div>'+
  '<div class="tiny"><span class="pill '+st[0]+'">'+esc(st[1])+'</span>'+(pi?' <span class="pill '+pi[0]+'">'+esc(pi[1])+'</span>':'')+(sg&&(sg.rood||sg.oranje)?' <span class="pill '+(sg.rood?'bad':'warn')+'">check: '+(sg.rood||0)+' rood, '+(sg.oranje||0)+' oranje</span>':'')+
  (x.punten&&x.punten.length?' '+esc(x.punten.slice(0,6).join(', ')):'')+(x.contacten?' · '+x.contacten+' contact(en)':'')+(x.analyseOp?' <span class="muted">· '+esc(String(x.analyseOp).slice(0,16).replace('T',' '))+'</span>':'')+'</div>'+
  (x.ai?'<div class="tiny">'+laAiPil(x.ai)+'</div>':'')+(x.fout?'<div class="tiny muted">'+esc(x.fout)+'</div>':'')+'</div>'+
  (mag?'<div class="row" style="gap:6px"><button class="btn ghost small" data-la-opnieuw="'+esc(x.bijlageId)+'">Opnieuw analyseren</button>'+ontkoppelKnop({id:x.bijlageId,voorstellingId:x.voorstellingId})+'</div>':'')+'</div>'}
function behOpt(lijst,id,velden,actie,payload,msg){var L=S.L||{},it=(L[lijst]||[]).filter(function(x){return x.id===id})[0],oud={};
  return optimistisch({actie:actie,payload:payload,lokaal:function(){if(it){Object.keys(velden).forEach(function(k){oud[k]=it[k];it[k]=velden[k]});render()}},terug:function(){if(it){Object.keys(oud).forEach(function(k){it[k]=oud[k]});render()}},klaar:function(){if(msg)toast(msg);memWis(MEM_ROOSTER,'');planRefresh(1500);if(!it||S.view==='beheer')render()}})}
function laRijAi(x,mag){
  return '<div class="la-rij"><div class="la-info"><b>'+esc(vDatumTitel(x.datum,x.titel))+'</b><div class="tiny">'+(x.url?'<a target="_blank" rel="noopener" href="'+esc(x.url)+'">'+esc(x.naam)+'</a>':esc(x.naam))+'</div>'+
  '<div class="tiny">'+aiBestandPil(x)+(x.ai&&x.ai.op?' <span class="muted">· '+esc(String(x.ai.op).slice(0,16).replace('T',' '))+'</span>':'')+'</div></div>'+
  (mag?'<div class="row" style="gap:6px">'+aiBestandKnop(x,mag)+ontkoppelKnop({id:x.bijlageId,voorstellingId:x.voorstellingId})+'</div>':'')+'</div>'}
function laPersoneel(o){var v=o.voorstel,g=o.goedgekeurd,r=v||g;
  return '<div class="la-pi" data-la-pi="'+esc(r.id)+'"><b>'+esc(vDatumTitel(o.datum,o.titel))+'</b> '+(v?'<span class="pill warn">voorstel</span>':'<span class="pill ok">getoond aan de ploeg</span>')+
  (g&&v?'<div class="tiny muted">Nu getoond (goedgekeurd door '+esc(g.beoordeeldNaam||'')+'):<div style="white-space:pre-line">'+esc(g.tekst)+'</div></div>':'')+
  (g&&!v?'<div class="tiny muted">Goedgekeurd door '+esc(g.beoordeeldNaam||'')+' op '+esc(String(g.beoordeeldOp).slice(0,10).split('-').reverse().join('-'))+'</div>':'')+
  '<textarea data-uv-af rows="'+Math.min(10,Math.max(3,String(r.tekst||'').split('\n').length+1))+'">'+esc(r.tekst||'')+'</textarea>'+
  '<div class="actions"><button class="btn ok small" data-uv-af data-la-keur="'+esc(r.id)+'">'+(v?'Goedkeuren en tonen aan de ploeg':'Aanpassing opslaan')+'</button>'+(v?'<button class="btn ghost small" data-uv-af data-la-af="'+esc(r.id)+'">Afwijzen</button>':'')+'</div></div>'}
function laStart(el,opnieuw){
  var slot=$('#la-slot',el);if(!slot)return;
  var hit=(S.mem||{}).laAnalyses,j0=hit&&hit.j;
  if(hit)laTeken(hit.d);else slot.innerHTML='<div class="card"><h2>Automatische analyse</h2><p class="muted">'+laadSkelet()+'</p></div>';
  laVoorlaad(opnieuw).then(function(d){if(!slot.isConnected||(j0&&S.mem.laAnalyses&&S.mem.laAnalyses.j===j0))return;laTeken(d)}).catch(function(e){if(!hit&&slot.isConnected)slot.innerHTML='<div class="card"><h2>Automatische analyse</h2><p class="muted">Niet geladen: '+esc(e&&e.message||'')+'</p></div>'});
  function laTeken(d){
    var sy=window.scrollY,laOud=$('details.la-oud',slot),oudOpen=laOud&&laOud.open;
    var mag=!!d.magBewerken,vd=today();LA_AI=!!(d.ai&&d.ai.modus==='ai');
    var kom=d.lijsten.filter(function(x){return x.datum>=vd}),oud=d.lijsten.filter(function(x){return x.datum<vd});
    var tel={};d.lijsten.forEach(function(x){tel[x.status]=(tel[x.status]||0)+1});
    var atel={binnen:0,wacht:0,fout:0,geen:0};d.lijsten.forEach(function(x){var a=x.ai;if(!a)atel.geen++;else if(a.status==='verzonden')atel.wacht++;else if(a.status==='fout')atel.fout++;else if(a.status==='ontvangen'||a.binnen)atel.binnen++});
    var pv=d.personeel.filter(function(o){return o.voorstel}).length;
    slot.innerHTML='<div class="card la" id="la"><h2>Automatische analyse van technische lijsten</h2>'+ovModusHtml(d)+'<p class="tiny">De app leest elke gekoppelde technische lijst zelf (PDF, Word, Excel, TXT; scans via tekstherkenning), binnen Google. Is de AI-analyse aan (Beheer → Instellingen), dan gaat de tekst van nieuwe lijsten ook naar de bot “Technische lijsten”; de voorstellen van de AI komen hier met het label AI en niets is zichtbaar voor de ploeg vóór goedkeuring. Elke versie van een bestand wordt één keer gelezen: direct na uploaden of koppelen, de rest automatisch elke 30 minuten (ongeveer 20 per keer). De originele bestanden blijven ongewijzigd. Gevonden punten komen bij <b>Voorstellen ter goedkeuring</b>, rode en oranje punten bij de Techniek-check.</p>'+
      (d.ai&&d.ai.aan?'<div class="tiny"><span class="pill ok">AI aan</span> '+(d.ai.geheimenOk?'':'<b>De geheimen voor de bot ontbreken in de Scripteigenschappen: er wordt nog niets verstuurd.</b> ')+(d.ai.openstaand?d.ai.openstaand+' lijst(en) wachten nog op verzenden naar de bot (vanzelf elke 30 minuten, ongeveer 20 per keer). ':'')+(mag?'<button class="btn ghost small" id="la-ai-alles"'+(d.ai.openstaand?' disabled':'')+'>Alles opnieuw met AI analyseren</button>':'')+'</div>':'<div class="tiny"><span class="pill">AI uit</span> Alleen de lokale analyse (zonder AI).</div>')+
      (LA_AI?'<p class="tiny">AI: '+atel.binnen+' geanalyseerd · '+atel.wacht+' wacht op AI · '+atel.fout+' mislukt · '+atel.geen+' nog niet verstuurd</p>':'<p class="tiny">'+(tel.ok||0)+' gelezen · '+(tel['nog niet']||0)+' nog niet · '+(tel.leeg||0)+' zonder tekst · '+(tel.fout||0)+' niet gelukt</p>')+
      (kom.length?kom.map(function(x){return laRij(x,mag)}).join(''):'<p class="muted">Geen technische lijsten bij komende voorstellingen.</p>')+
      (oud.length?'<details class="la-oud"><summary>Eerdere voorstellingen ('+oud.length+')</summary>'+oud.slice(0,80).map(function(x){return laRij(x,mag)}).join('')+'</details>':'')+'</div>'+
      '<div class="card la" id="la-pers"><h2>Belangrijkste info voor het personeel'+(pv?' <span class="pill warn">'+pv+' voorstel'+(pv===1?'':'len')+'</span>':'')+'</h2><p class="tiny">Voorstel van de app uit de gelezen lijsten (aankomst, opbouw, licht, geluid, decor, haze/rook/vuur, vleugel, kleedkamers, bijzonderheden, contact). Pas aan waar nodig. Pas na goedkeuring ziet de ploeg het bij de voorstelling en op het dagstartscherm.</p>'+
      (d.personeel.length?d.personeel.map(laPersoneel).join(''):'<p class="muted">Nog geen voorstellen.</p>')+'</div>';
    try{ovTeken(el,OV_L||{},d)}catch(eOv){var os=$('#ov-slot',el);if(os)os.innerHTML='<div class="card"><h2>Overzicht per voorstelling</h2><p class="muted">Niet getekend: '+esc(eOv&&eOv.message||'')+'</p></div>'}
    var aab=$('#la-ai-alles',slot);if(aab)aab.onclick=function(){
      if(!confirm('Alles opnieuw met AI analyseren?\n\nAlle gekoppelde technische lijsten van komende voorstellingen gaan opnieuw naar de bot (ongeveer 20 per keer, de rest volgt vanzelf). De open voorstellen van de lokale analyse (nog niet goedgekeurd) vervallen en worden vervangen door de voorstellen van de AI. Goedgekeurde voorstellen blijven staan. Er wordt niets verwijderd.'))return;
      aab.disabled=true;aab.textContent='Bezig met versturen…';
      API('aiAllesOpnieuw',{bevestigd:true}).then(function(r){toast(r.verzonden+' lijst(en) naar de bot gestuurd'+(r.rest?', nog '+r.rest+' volgen vanzelf':'')+(r.fouten?' · '+r.fouten+' niet gelukt':'')+' · '+(r.vervangen.voorstellen+r.vervangen.personeel+r.vervangen.piano)+' oude voorstellen vervangen');memWis(['beheer','rooster|']);refresh({achtergrond:true});laStart(el,1)}).catch(function(e){aab.disabled=false;aab.textContent='Alles opnieuw met AI analyseren';fail(e)})};
    slot.querySelectorAll('[data-ai-opn]').forEach(function(b){b.onclick=function(){b.disabled=true;b.textContent='Bezig met versturen…';
      API('aiOpnieuwSturen',{bijlageId:b.dataset.aiOpn}).then(function(r){toast(r.ok?'Opnieuw naar de AI gestuurd. De uitkomst komt vanzelf binnen.':'Niet verstuurd: '+(r.fout||''));memWis(['beheer']);laStart(el,1)}).catch(function(e){b.disabled=false;b.textContent='Opnieuw naar de AI sturen';fail(e)})}});
    slot.querySelectorAll('[data-la-opnieuw]').forEach(function(b){b.onclick=function(){b.disabled=true;b.textContent='Bezig met lezen…';
      API('analyseerLijst',{bijlageId:b.dataset.laOpnieuw,opnieuw:true}).then(function(r){toast(laToast(r));memWis(['beheer']);if(r.piano&&r.piano!=='geen')refresh({achtergrond:true});laStart(el,1)}).catch(function(e){b.disabled=false;b.textContent='Opnieuw analyseren';fail(e)})}});
    slot.querySelectorAll('[data-la-keur],[data-la-af]').forEach(function(b){b.onclick=function(){var w=b.closest('[data-la-pi]'),af=!!b.dataset.laAf;
      API('keurPersoneelInfo',{id:af?b.dataset.laAf:b.dataset.laKeur,actie:af?'afwijzen':'goedkeuren',tekst:$('textarea',w).value}).then(function(){toast(af?'Voorstel afgewezen':'Getoond aan de ploeg');memWis(['rooster|','beheer']);refresh({achtergrond:true});laStart(el,1)}).catch(fail)}});
    var lo=$('details.la-oud',slot);if(lo&&oudOpen)lo.open=true;
    abSlot(slot);if(sy)window.scrollTo(0,sy);
  }
}

/* v1.48.31: één rustig overzicht per voorstelling: Te doen (rood/oranje + piano), Voorstellen (lokaal + AI samen) en Documenten.
   Alleen weergave: dezelfde acties als eerder (besproken zetten, tonen aan ploeg/weglaten, piano geregeld), plus oude versie terugzetten. */
var OV_L=null;
/* v1.48.31: opmaak van het overzicht; staat hier (lui geladen) zodat de eerste pagina klein blijft */
function ovCss(){if(document.getElementById('ov-css'))return;var st=document.createElement('style');st.id='ov-css';st.textContent='.ov-som{margin:4px 0 10px;color:var(--muted,#555)}.ov-v{border:1px solid var(--line,#ddd);border-radius:10px;margin:8px 0;padding:0 10px;background:var(--card,#fff)}.ov-v>summary{cursor:pointer;padding:10px 0;list-style-position:inside}.ov-v .ov-pills .pill{margin-left:2px}.ov-deel{border-top:1px solid var(--line,#eee);padding:8px 0}.ov-deel h4{margin:0 0 6px;font-size:.95em}.ov-rij{padding:6px 0 6px 10px;border-left:3px solid var(--line,#ddd);margin:6px 0}.ov-rij.ov-rood{border-left-color:#c62828}.ov-rij.ov-oranje{border-left-color:#ef8f00}.ov-rij.ov-botsing{border-left-color:#1565c0}.ov-rij details summary{cursor:pointer}.ov-docs{margin:0;padding-left:18px}';document.head.appendChild(st)}
/* v1.48.31: keuze bij uploaden als de naam lijkt op een document dat al bij de voorstelling staat. Belooft {keuze:'vervang',id}, {keuze:'extra'} of null. */
window.uplVersieKeuze=function(n,k){return uplVersieKeuze(n,k)};
function uplVersieKeuze(naam,kand){return new Promise(function(klaar){var gedaan=false;function af(x){if(gedaan)return;gedaan=true;closeModal();klaar(x)}
  modal('<h2>Nieuwe versie?</h2><p>“'+esc(naam)+'” lijkt op wat er al bij deze voorstelling staat:</p>'+(kand||[]).map(function(b,i){return '<label class="row" style="gap:8px;align-items:center"><input type="radio" name="uvk" value="'+esc(b.id)+'"'+(i===0?' checked':'')+'> '+esc(b.naam)+'</label>'}).join('')+
    '<p class="tiny">Kies <b>Vervangt de oude</b> als dit een nieuwe versie is: de oude gaat naar het archief (niet meer zichtbaar voor medewerkers, wel voor Beheer, en terug te zetten). Er wordt niets verwijderd.</p>'+
    '<div class="actions"><button class="btn ok" id="uvk-v">Vervangt de oude</button> <button class="btn" id="uvk-e">Extra document</button> <button class="btn ghost" id="uvk-a">Annuleren</button></div>');
  var mb=$('#mb');$('#uvk-v').onclick=function(){var c=mb.querySelector('input[name=uvk]:checked');af({keuze:'vervang',id:c?c.value:''})};$('#uvk-e').onclick=function(){af({keuze:'extra'})};$('#uvk-a').onclick=function(){af(null)};
  var mc=$('#mclose');if(mc)mc.addEventListener('click',function(){af(null)});mb.addEventListener('click',function(e){if(e.target===mb)af(null)});
})}
var OV_PI={nodig:['warn','stemmer regelen'],controleren:['warn','even controleren']};
function ovNorm(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function ovZelfde(a,b){a=ovNorm(a);b=ovNorm(b);if(!a||!b)return false;if(a===b)return true;var pa=/piano|vleugel|stem/.test(a),pb=/piano|vleugel|stem/.test(b);if(pa||pb)return pa&&pb;return a.length>=5&&b.length>=5&&(a.indexOf(b)>=0||b.indexOf(a)>=0)}
function ovIsAi(b){return /AI/.test(String(b.bron||''))}
function ovKnopKeur(b){return '<button class="btn ok small" data-ba="'+esc(b.id)+'">Tonen aan ploeg</button> <button class="btn ghost small" data-bn="'+esc(b.id)+'">Weglaten</button>'}
function ovCitaat(c){return c?'<details class="ov-cit"><summary class="tiny">Zo staat het in de lijst</summary><blockquote class="tc-citaat">'+esc(c)+'</blockquote></details>':''}
function ovSignaal(r){return '<div class="ov-rij ov-'+esc(r.niveau)+'"><div class="ov-kop"><span class="pill '+(TC_PILL[r.niveau]||'')+'">'+esc(r.niveau)+'</span> <b>'+esc(r.item)+'</b>'+(r.status==='besproken'?' <span class="pill ok">besproken</span>':'')+'</div>'+
  '<details class="ov-uitleg"><summary class="tiny">'+esc((String(r.tekst||'').match(/^[^.]*\.?/)||[''])[0].slice(0,140))+'</summary><div class="tiny">'+esc(r.tekst)+'</div>'+(r.citaat?'<blockquote class="tc-citaat">'+esc(r.citaat)+'</blockquote>':'')+'</details>'+
  '<div class="row" style="gap:8px"><button class="btn small '+(r.status==='besproken'?'ghost':'ok')+'" data-rs="'+esc(r.id)+'" data-rsst="'+(r.status==='besproken'?'open':'besproken')+'">'+(r.status==='besproken'?'Weer openen':'Zet op besproken')+'</button>'+(r.inventarisIds?'<a href="#" class="tiny" data-goinv="'+esc(String(r.inventarisIds).split(',')[0])+'">Inventaris</a>':'')+'</div></div>'}
function ovGroepen(L,d){
  var alleV=(S.boot.rooster&&S.boot.rooster.voorstellingen)||[],g={};
  function vInfo(id,datum,titel){var v=alleV.filter(function(x){return x.id===id})[0]||{};return g[id]||(g[id]={id:id,datum:datum||v.datum||'',titel:titel||v.titel||'',signalen:[],voorstellen:[],piano:[],lijsten:[],docs:[],oud:[],dubbel:[]})}
  (L.riderSignalen||[]).forEach(function(r){vInfo(r.voorstellingId,r.voorstellingDatum,r.voorstellingTitel).signalen.push(r)});
  (L.bijzonderheden||[]).filter(function(b){return b.status==='voorstel'}).forEach(function(b){vInfo(b.voorstellingId,b.voorstellingDatum,b.voorstellingTitel).voorstellen.push(b)});
  (d.piano||[]).forEach(function(p){vInfo(p.voorstellingId,p.datum,p.titel).piano.push(p)});
  (d.lijsten||[]).forEach(function(x){vInfo(x.voorstellingId,x.datum,x.titel).lijsten.push(x)});
  (d.documenten||[]).forEach(function(b){var o=vInfo(b.voorstellingId);(b.gearchiveerd?o.oud:o.docs).push(b)});
  (d.opruim||[]).forEach(function(x){vInfo(x.voorstellingId,x.datum,x.titel).dubbel.push(x)});
  return Object.keys(g).map(function(k){return g[k]}).filter(function(o){return o.id}).sort(function(a,b){return String(a.datum).localeCompare(String(b.datum))});
}
var OV_AI=false;
function ovModusHtml(d){var a=d&&d.ai||{};return a.modus==='ai'?'<p class="ov-modus tiny"><span class="pill ok">AI-controle actief</span> De AI is de enige scanner; de lokale controle draait niet mee.</p>':'<p class="ov-modus tiny"><span class="pill warn">Lokale controle actief (terugvaloptie)</span> '+esc(a.modusReden||'')+'. De app gebruikt de eigen controle tot de AI weer aanstaat.</p>'}
function ovAiBestandenHtml(o,mag){if(!o.lijsten.length)return '';
  return '<ul class="ov-docs ov-aibest">'+o.lijsten.map(function(x){return '<li class="tiny">'+(x.url?'<a target="_blank" rel="noopener" href="'+esc(x.url)+'">'+esc(x.naam)+'</a>':esc(x.naam))+' '+(OV_AI?aiBestandPil(x)+' '+aiBestandKnop(x,mag):(x.status==='ok'?'<span class="pill">lokaal gelezen</span>':'<span class="pill warn">nog niet gelezen</span>'))+'</li>'}).join('')+'</ul>'}
function ovRestenHtml(o){
  var open=o.signalen.filter(function(r){return r.status==='open'}),lok=o.voorstellen.filter(function(b){return !ovIsAi(b)});
  if(!open.length&&!lok.length)return '';
  return '<details class="ov-resten"><summary class="tiny"><span class="pill">oude lokale scan</span> '+(open.length+lok.length)+' open punt'+(open.length+lok.length===1?'':'en')+' uit de tijd dat de lokale controle meedraaide</summary>'+
    '<p class="tiny muted">De AI scant nu alles. Deze punten zijn niet nodig en kunnen met de knop “Lokale scan-resten opruimen” (omkeerbaar) vervallen.</p>'+open.map(ovSignaal).join('')+lok.map(function(b){return '<div class="tiny"><span class="pill">lokaal</span> '+esc(b.titel)+' — '+esc(b.tekst)+'</div>'}).join('')+'</details>'}
function ovOpruimHtml(d){
  var r=d.lokaleResten||{},ac=d.opruimActies||[],mag=isPlannerUi()&&!isAB();
  if(!OV_AI||(!r.totaal&&!ac.length))return '';
  var teruggezetKlaar=ac.filter(function(a){return a.teruggezet<a.aantal});
  return '<details class="ov-opruim"><summary class="tiny">Lokale scan-resten: '+(r.totaal||0)+' open'+(r.opruimbaar?' · '+r.opruimbaar+' kunnen nu weg (AI is binnen)':'')+(r.wachtOpAi?' · '+r.wachtOpAi+' blijven tot de AI antwoordt':'')+'</summary>'+
    '<p class="tiny">Alleen <b>open</b> lokale items van komende voorstellingen: lokale pianomeldingen, lokale voorstellen, lokale personeelsvoorstellen en open Techniek-check-signalen. Goedgekeurd, geregeld, besproken en alles van de AI blijft staan. Er wordt niets verwijderd: de items krijgen de status “vervallen (vervangen door AI)” en zijn terug te zetten.</p>'+
    (mag?'<div class="row" style="gap:6px"><button class="btn ghost small" id="lo-proef">Laat zien wat er zou vervallen</button>'+(r.opruimbaar?'<button class="btn small" id="lo-doe">Lokale scan-resten opruimen ('+r.opruimbaar+')</button>':'')+'</div><div id="lo-lijst"></div>':'')+
    (ac.length?'<div class="tiny" style="margin-top:6px">Eerdere opruimingen: '+ac.map(function(a){return esc(String(a.op||'').slice(0,16).replace('T',' '))+' · '+a.aantal+' items'+(a.teruggezet>=a.aantal?' (teruggezet)':(mag?' <button class="btn ghost small" data-lo-terug="'+esc(a.opdracht)+'">Terugzetten</button>':''))}).join('<br>')+'</div>':'')+'</details>'}
var PN_SOORT={vervalt:['verdwijnt','bad'],nieuw:['komt erbij','ok'],aangepast:['wordt aangepast','warn'],blijft:['blijft staan',''],geregeld:['geregeld: blijft staan',''],wacht:['wacht op AI: blijft staan','warn']};
function ovPianoHtml(d){
  var ac=d.pianoActies||[];
  if(!OV_AI||!isPlannerUi()||isAB())return '';
  return '<details class="ov-opruim" id="pn-blok"><summary class="tiny">Piano opnieuw bepalen uit AI-antwoorden</summary>'+
    '<p class="tiny">Bepaalt per komende voorstelling de pianomelding opnieuw uit <b>alle</b> technische lijsten met een AI-antwoord: minstens één “nodig” → de melding blijft of komt (met de korte AI-reden); anders minstens één “even controleren” → controleren; zeggen alle lijsten “geen”, dan vervalt de open melding. Geregelde meldingen blijven altijd staan. Eerst zie je precies wat er verandert; niets wordt verwijderd en alles is terug te zetten.</p>'+
    '<div class="row" style="gap:6px"><button class="btn ghost small" id="pn-proef">Laat zien wat er verandert</button></div><div id="pn-lijst"></div>'+
    (ac.length?'<div class="tiny" style="margin-top:6px">Eerdere keren: '+ac.map(function(a){return esc(String(a.op||'').slice(0,16).replace('T',' '))+' · '+a.aantal+' wijzigingen'+(a.teruggezet>=a.aantal?' (teruggezet)':' <button class="btn ghost small" data-lo-terug="'+esc(a.opdracht)+'">Terugzetten</button>')}).join('<br>')+'</div>':'')+'</details>'}
function ovPianoProef(slot,el){
  var pb=$('#pn-proef',slot);if(!pb)return;
  pb.onclick=function(){pb.disabled=true;API('pianoOpnieuwBepalen',{}).then(function(r){pb.disabled=false;var t=r.telling,n=t.vervalt+t.aangepast+t.nieuw;
    $('#pn-lijst',slot).innerHTML=(r.rijen.length?r.rijen.map(function(o){var s=PN_SOORT[o.soort]||['',''];return '<div class="tiny"><b>'+esc(vDatumTitel(o.datum,o.titel))+'</b> <span class="pill '+s[1]+'">'+s[0]+'</span>'+(o.huidig?' nu: '+esc(o.huidig)+' ('+esc(o.huidigBron==='ai'?'AI':'lokaal')+')':'')+(o.straks&&o.soort!=='blijft'&&o.soort!=='geregeld'&&o.soort!=='wacht'?' → '+esc(o.straks):'')+(o.toelichting?' · '+esc(o.toelichting):'')+'</div>'}).join(''):'<p class="tiny muted">Geen pianomeldingen of AI-antwoorden voor komende voorstellingen.</p>')+
      '<p class="tiny"><b>'+t.vervalt+'</b> verdwijnen · <b>'+t.aangepast+'</b> aangepast · <b>'+t.nieuw+'</b> nieuw · <b>'+t.blijft+'</b> blijven · <b>'+t.geregeld+'</b> geregeld · <b>'+t.wacht+'</b> wachten op de AI</p>'+(n?'<button class="btn small" id="pn-doe">Uitvoeren ('+n+')</button>':'');
    var pd=$('#pn-doe',slot);if(pd)pd.onclick=function(){if(!confirm('Piano opnieuw bepalen?\n\nZoals in het overzicht: '+t.vervalt+' melding(en) verdwijnen, '+t.aangepast+' worden aangepast, '+t.nieuw+' nieuw. Geregelde meldingen blijven staan. Niets wordt verwijderd en je kunt het terugzetten.'))return;pd.disabled=true;API('pianoOpnieuwBepalen',{bevestigd:true}).then(function(x){toast(x.gewijzigd+' pianomelding(en) bijgewerkt. Terugzetten kan in dit blok.');memWis(['beheer','rooster|']);refresh({achtergrond:true});render()}).catch(function(e){pd.disabled=false;fail(e)})}}).catch(function(e){pb.disabled=false;fail(e)})}}
function ovAiStatus(o){var n={ontvangen:0,verzonden:0,fout:0,leeg:0};o.lijsten.forEach(function(x){if(x.ai&&n[x.ai.status]!==undefined)n[x.ai.status]++});return n}
function ovVoorstellenHtml(o,d){
  var lok=OV_AI?[]:o.voorstellen.filter(function(b){return !ovIsAi(b)}),ai=o.voorstellen.filter(ovIsAi),rijen=[],gebruikt={};
  ai.forEach(function(a){var l=lok.filter(function(b){return !gebruikt[b.id]&&(ovZelfde(b.titel,a.titel)||ovZelfde(b.soort,a.titel))});l.forEach(function(b){gebruikt[b.id]=true});rijen.push({ai:a,lok:l})});
  lok.forEach(function(b){if(!gebruikt[b.id])rijen.push({ai:null,lok:[b]})});
  var h=rijen.map(function(r){
    if(r.ai){var a=r.ai;return '<div class="ov-rij"><div class="ov-kop"><span class="pill ok">AI</span> <b>'+esc(a.titel)+'</b>'+(r.lok.length?' <span class="pill">ook lokaal gevonden</span>':'')+'</div><div class="tiny">'+esc(a.tekst)+'</div>'+
      (r.lok.length?'<details class="ov-lok"><summary class="tiny">Lokaal gevonden ('+r.lok.length+')</summary>'+r.lok.map(function(b){return '<div class="tiny"><span class="pill">lokaal</span> '+esc(b.titel)+' — '+esc(b.tekst)+' '+ovKnopKeur(b)+'</div>'}).join('')+'</details>':'')+
      '<div class="row" style="gap:6px;margin-top:4px">'+ovKnopKeur(a)+'</div></div>'}
    var b=r.lok[0];return '<div class="ov-rij"><div class="ov-kop"><span class="pill">lokaal</span> <b>'+esc(b.titel)+'</b></div><div class="tiny">'+esc(b.tekst)+'</div><div class="row" style="gap:6px;margin-top:4px">'+ovKnopKeur(b)+'</div></div>'}).join('');
  // tegenstrijdig over piano/vleugel: op één regel, met de AI als voorstel
  var lokPiano=o.lijsten.map(function(x){return x.piano}).filter(function(p){return p==='nodig'||p==='controleren'})[0]||'';
  var aiP=(d.aiPiano||{})[o.id],aiNodig=o.lijsten.some(function(x){return x.ai&&x.ai.status==='ontvangen'&&(x.ai.piano==='nodig'||x.ai.piano==='controleren')});
  if(aiP&&aiP.oordeel==='geen'&&lokPiano)h='<div class="ov-rij ov-botsing"><b>Piano / vleugel</b> · lokaal: '+esc(OV_PI[lokPiano][1])+' · AI: niet nodig <span class="pill ok">voorstel: AI</span><div class="tiny muted">De open lokale pianomelding en het lokale pianovoorstel zijn daarom vervallen. Klopt dat niet? Zet ze terug.</div>'+(aiP.opdrachten.length&&isPlannerUi()&&!isAB()?'<button class="btn ghost small" data-ov-terug="'+esc(aiP.opdrachten.join(','))+'">Lokale pianomelding terugzetten</button>':'')+'</div>'+h;
  else if(aiNodig&&!lokPiano)h='<div class="ov-rij ov-botsing"><b>Piano / vleugel</b> · lokaal: niets gevonden · AI: nodig <span class="pill ok">voorstel: AI</span></div>'+h;
  return h||'<p class="tiny muted">Geen open voorstellen.</p>';
}
function ovDocsHtml(o){
  var h=o.docs.length?'<ul class="ov-docs">'+o.docs.map(function(b){return '<li>'+bijlageLink(b)+(b.duplicaatVan?' <span class="pill">zelfde bestand als andere speeldag</span>':'')+ontkoppelKnop(b)+'</li>'}).join('')+'</ul>':'<p class="tiny muted">Geen documenten.</p>';
  if(o.oud.length)h+='<details class="ov-oud"><summary class="tiny">Oude versies ('+o.oud.length+') · niet zichtbaar voor medewerkers</summary><ul>'+o.oud.map(function(b){return '<li class="tiny">'+bijlageLink(b)+' <span class="muted">vervangen '+esc(String(b.vervangenOp||'').slice(0,10).split('-').reverse().join('-'))+'</span>'+(isPlannerUi()&&!isAB()?' <button class="btn ghost small" data-bj-herstel="'+esc(b.id)+'">Terugzetten</button>':'')+'</li>'}).join('')+'</ul></details>';
  if(o.dubbel.length)h+='<details class="ov-dubbel"><summary class="tiny"><span class="pill warn">mogelijk dubbel</span> '+o.dubbel.length+' groep(en)</summary>'+o.dubbel.map(function(x){return '<div class="tiny">'+esc(x.reden)+': '+x.bestanden.map(function(b){return esc(b.naam)}).join(' · ')+'</div>'}).join('')+'<p class="tiny muted">Alleen ter info: er wordt niets opgeruimd zonder akkoord.</p></details>';
  return h;
}
function ovVoorstelling(o,d){
  var open=OV_AI?[]:o.signalen.filter(function(r){return r.status==='open'}),klaar=o.signalen.filter(function(r){return r.status==='besproken'});
  open.sort(function(a,b){return (a.niveau==='rood'?0:1)-(b.niveau==='rood'?0:1)});
  var rood=open.filter(function(r){return r.niveau==='rood'}).length,oranje=open.length-rood;
  var pOpen=o.piano.filter(function(p){return p.status!=='geregeld'}),ai=ovAiStatus(o);
  var pills=(rood?'<span class="pill bad">'+rood+' rood</span> ':'')+(oranje?'<span class="pill warn">'+oranje+' oranje</span> ':'')+(o.voorstellen.length&&(!OV_AI||o.voorstellen.some(ovIsAi))?'<span class="pill">'+(OV_AI?o.voorstellen.filter(ovIsAi).length:o.voorstellen.length)+' voorstel'+((OV_AI?o.voorstellen.filter(ovIsAi).length:o.voorstellen.length)===1?'':'len')+'</span> ':'')+
    (pOpen.length?'<span class="pill warn">piano: '+esc((OV_PI[pOpen[0].niveau]||['',pOpen[0].niveau])[1])+'</span> ':'')+(o.oud.length?'<span class="pill">'+o.oud.length+' oude versie'+(o.oud.length===1?'':'s')+'</span> ':'')+(o.dubbel.length?'<span class="pill warn">mogelijk dubbel</span> ':'')+
    (ai.ontvangen?'<span class="pill ok">AI ✓</span> ':'')+(ai.verzonden?'<span class="pill warn">AI wacht</span> ':'')+(OV_AI&&o.lijsten.some(function(x){return !x.ai&&!vVoorbij(x.datum)})?'<span class="pill warn">AI nog niet gestuurd</span> ':'')+(ai.fout?'<span class="pill bad">AI mislukt</span> ':'')+(!rood&&!oranje&&!(OV_AI?o.voorstellen.filter(ovIsAi).length:o.voorstellen.length)&&!pOpen.length?'<span class="pill ok">niets te doen</span>':'');
  var tedoen=open.map(ovSignaal).join('')+pOpen.map(function(p){return '<div class="ov-rij ov-oranje"><label class="piano-rij"><input type="checkbox" data-piano="'+esc(p.id)+'"> <span><b>Pianostemmer regelen</b>'+(p.niveau==='controleren'?' <span class="pill warn">even controleren</span>':'')+'</span></label>'+(p.toelichting?'<div class="tiny muted">'+esc(p.toelichting)+'</div>':'')+ovCitaat(p.citaat)+'</div>'}).join('');
  return '<details class="ov-v" data-ov-v="'+esc(o.id)+'"'+(OV_OPEN[o.id]?' open':'')+'><summary><b>'+esc(vDatumTitel(o.datum,o.titel))+'</b> <span class="ov-pills">'+pills+'</span></summary>'+
    '<div class="ov-deel"><h4>Te doen</h4>'+(tedoen||'<p class="tiny muted">Niets open.</p>')+(klaar.length?'<details><summary class="tiny">Besproken ('+klaar.length+')</summary>'+klaar.map(ovSignaal).join('')+'</details>':'')+'</div>'+
    '<div class="ov-deel"><h4>Voorstellen</h4>'+ovVoorstellenHtml(o,d)+'</div>'+
    '<div class="ov-deel"><h4>Documenten</h4>'+ovDocsHtml(o)+(o.lijsten.length?'<div class="tiny" style="margin-top:6px"><b>'+(OV_AI?'AI-status per technische lijst':'Lokale controle per technische lijst')+'</b></div>'+ovAiBestandenHtml(o,isPlannerUi()&&!isAB()):'')+'</div>'+(OV_AI?ovRestenHtml(o):'')+'</details>';
}
var OV_OPEN={};
function ovTeken(el,L,d){
  var slot=$('#ov-slot',el);if(!slot)return;ovCss();
  OV_AI=!!(d.ai&&d.ai.modus==='ai');
  var alle=ovGroepen(L,d),kom=alle.filter(function(o){return !vVoorbij(o.datum)}),oud=alle.filter(function(o){return vVoorbij(o.datum)&&!OV_AI&&o.signalen.some(function(r){return r.status==='open'})});
  var t={rood:0,oranje:0,vs:0,piano:0,ai:0,wacht:0,fout:0};
  kom.forEach(function(o){if(!OV_AI)o.signalen.forEach(function(r){if(r.status==='open'){if(r.niveau==='rood')t.rood++;else t.oranje++}});t.vs+=o.voorstellen.length;t.piano+=o.piano.filter(function(p){return p.status!=='geregeld'}).length;var a=ovAiStatus(o);t.ai+=a.ontvangen;t.wacht+=a.verzonden;t.fout+=a.fout});
  slot.innerHTML='<div class="card ov" id="ov"><h2>Overzicht per voorstelling</h2>'+ovModusHtml(d)+
    '<p class="ov-som">'+kom.length+' komende voorstelling'+(kom.length===1?'':'en')+' · <b>'+t.rood+'</b> rood · <b>'+t.oranje+'</b> oranje · <b>'+t.vs+'</b> voorstel'+(t.vs===1?'':'len')+' · <b>'+t.piano+'</b> piano · AI: '+t.ai+' binnen'+(t.wacht?', '+t.wacht+' wacht':'')+(t.fout?', '+t.fout+' mislukt':'')+'</p>'+
    (OV_AI&&d.magBewerken&&d.ai.misluktVast?'<p class="ov-mislukt"><button class="btn small" id="ov-ai-mislukt">Alle mislukte en vastgelopen opnieuw sturen ('+d.ai.misluktVast+')</button></p>':'')+
    '<details class="ov-uitleg-kaart"><summary class="tiny">Hoe werkt dit?</summary><p class="tiny">Per voorstelling: <b>Te doen</b> (wat we niet of niet zeker hebben, en de pianostemmer), <b>Voorstellen</b> (wat de app lokaal en de AI in de lijst vonden; de ploeg ziet een punt pas na “Tonen aan ploeg”) en <b>Documenten</b> (de huidige versies; oude versies zie alleen jij). Spreken de lokale scan en de AI elkaar tegen, dan staat dat op één regel en geldt de AI als voorstel.</p></details>'+
    ovOpruimHtml(d)+ovPianoHtml(d)+(kom.length?kom.map(function(o){return ovVoorstelling(o,d)}).join(''):'<p class="muted">Geen komende voorstellingen met technische lijsten.</p>')+
    (oud.length?'<details class="ov-verleden"><summary class="tiny">Afgelopen voorstellingen met open signalen ('+oud.length+')</summary>'+oud.map(function(o){return ovVoorstelling(o,d)}).join('')+'</details>':'')+'</div>';
  var mb=$('#ov-ai-mislukt',slot);if(mb)mb.onclick=function(){mb.disabled=true;mb.textContent='Bezig met versturen…';API('aiMisluktOpnieuw',{}).then(function(r){toast(r.verzonden+' lijst(en) opnieuw naar de AI gestuurd'+(r.fouten?' · '+r.fouten+' niet gelukt':'')+(r.rest?' · nog '+r.rest+' over, klik nogmaals':'')+'. De uitkomst komt vanzelf binnen.');memWis(['beheer']);laStart(el,1)}).catch(function(e){mb.disabled=false;fail(e)})};
  slot.querySelectorAll('details.ov-v').forEach(function(x){x.addEventListener('toggle',function(){OV_OPEN[x.dataset.ovV]=x.open})});
  slot.querySelectorAll('[data-ai-opn]').forEach(function(b){b.onclick=function(){b.disabled=true;b.textContent='Bezig met versturen…';API('aiOpnieuwSturen',{bijlageId:b.dataset.aiOpn}).then(function(r){toast(r.ok?'Opnieuw naar de AI gestuurd. De uitkomst komt vanzelf binnen.':'Niet verstuurd: '+(r.fout||''));memWis(['beheer']);render()}).catch(function(e){b.disabled=false;b.textContent='Opnieuw naar de AI sturen';fail(e)})}});
  var lp=$('#lo-proef',slot);if(lp)lp.onclick=function(){lp.disabled=true;API('lokaleScanOpruimen',{}).then(function(r){lp.disabled=false;$('#lo-lijst',slot).innerHTML=(r.voorstellingen.length?r.voorstellingen.map(function(o){return '<div class="tiny"><b>'+esc(vDatumTitel(o.datum,o.titel))+'</b> '+(o.aiBinnen?'<span class="pill ok">AI is binnen: kan weg</span>':'<span class="pill warn">wacht op AI: blijft staan</span>')+'<ul>'+o.items.map(function(i){return '<li>'+esc(i.soort)+': '+esc(i.tekst)+'</li>'}).join('')+'</ul></div>'}).join(''):'<p class="tiny muted">Niets open.</p>')}).catch(function(e){lp.disabled=false;fail(e)})};
  var ld=$('#lo-doe',slot);if(ld)ld.onclick=function(){if(!confirm('Lokale scan-resten opruimen?\n\nAlleen open lokale items van komende voorstellingen waarvoor de AI al antwoord heeft gegeven. Goedgekeurd, geregeld, besproken en alles van de AI blijft staan. Niets wordt verwijderd en je kunt het terugzetten.'))return;ld.disabled=true;API('lokaleScanOpruimen',{bevestigd:true}).then(function(r){toast(r.opgeruimd+' lokale items vervallen. Terugzetten kan in dit blok.');memWis(['beheer','rooster|']);refresh({achtergrond:true});render()}).catch(function(e){ld.disabled=false;fail(e)})};
  ovPianoProef(slot,el);
  slot.querySelectorAll('[data-lo-terug]').forEach(function(x){x.onclick=function(){if(!confirm('Deze opruiming terugzetten? De lokale items staan dan weer open zoals eerst.'))return;API('aiVervangenTerugzetten',{opdracht:x.dataset.loTerug}).then(function(r){toast(r.teruggezet+' items teruggezet.');memWis(['beheer','rooster|']);refresh({achtergrond:true});render()}).catch(fail)}});
  wireRiderCheck(slot);
  if(typeof wirePiano==='function')wirePiano(slot);
  slot.querySelectorAll('[data-ba],[data-bn]').forEach(function(x){x.onclick=function(){behOpt('bijzonderheden',x.dataset.ba||x.dataset.bn,{status:x.dataset.ba?'goedgekeurd':'afgewezen'},'keurBijzonderheid',{id:x.dataset.ba||x.dataset.bn,goedgekeurd:!!x.dataset.ba})}});
  slot.querySelectorAll('[data-bj-herstel]').forEach(function(x){x.onclick=function(){if(!confirm('Deze oude versie terugzetten? Hij is dan weer zichtbaar voor iedereen. De nieuwere versie blijft gewoon staan.'))return;act('herstelBijlageVersie',{bijlageId:x.dataset.bjHerstel},'Oude versie teruggezet.').then(function(){memWis(['rooster|']);laStart(el,1)})}});
  slot.querySelectorAll('[data-ov-terug]').forEach(function(x){x.onclick=function(){var l=x.dataset.ovTerug.split(',');Promise.all(l.map(function(o){return API('aiVervangenTerugzetten',{opdracht:o})})).then(function(){toast('Lokale pianomelding teruggezet.');memWis(['beheer']);render()}).catch(fail)}});
}
/* v1.48.40: Beheer > Instellingen (zelden gebruikt) staat hier, zodat de eerste pagina kleiner blijft */
function extraRechtenSectie(){
var r=abR();if(!r.magSchakelen)return'';
var status=r.actief?('<span class="pill ok">Aan</span> '+(r.duur==='permanent'?'permanent (tot het wordt uitgezet)':'tot '+esc(abTotTekst(r)))):'<span class="pill">Uit</span>';
return '<div class="card" id="xr-card" style="margin-top:12px"><h2>Appbeheerder tijdelijk mijn rechten geven</h2><p class="tiny">Zolang dit aan staat, heeft de appbeheerder dezelfde rechten als hoofd techniek/planner (activiteiten opslaan, goedkeuren, enzovoort). Wijzigingen worden op naam van de appbeheerder gelogd. Je kunt het altijd weer uitzetten.</p><p>Status: '+status+'</p>'+
'<div class="row"><div class="field"><label for="xr-duur">Duur</label><select id="xr-duur"><option value="24u" selected>24 uur</option><option value="7d">7 dagen</option><option value="permanent">Permanent (tot het wordt uitgezet)</option></select></div></div>'+
'<div class="actions"><button class="btn" id="xr-aan">'+(r.actief?'Opnieuw instellen':'Aanzetten')+'</button>'+(r.actief?' <button class="btn ghost" id="xr-uit">Uitzetten</button>':'')+'</div></div>';
}
function extraRechtenKoppel(el){
var a=$('#xr-aan',el),u=$('#xr-uit',el);
if(a)a.onclick=function(){var d=($('#xr-duur',el)||{}).value||'24u';a.disabled=true;API('zetAppbeheerderRechten',{duur:d}).then(function(){toast('Extra rechten aangezet');return refresh()}).catch(function(e){a.disabled=false;fail(e)})};
if(u)u.onclick=function(){if(!confirm('Extra rechten van de appbeheerder uitzetten?'))return;u.disabled=true;API('zetAppbeheerderRechten',{aan:false}).then(function(){toast('Extra rechten uitgezet');return refresh()}).catch(function(e){u.disabled=false;fail(e)})};
}
BEH.instellingen=function(el){
var i=S.boot.instellingen;
var owVal=i.overwerkBerekening||'dag';
var ort3Val=i.ortVrijstelling||'aan';
var ort3Veld='<div class="field"><label for="ortVrijstelling">3-uursregel ORT</label><select id="ortVrijstelling" name="ortVrijstelling"><option value="aan"'+(ort3Val==='aan'?' selected':'')+'>Aan (CAO art. 3.11 lid 4)</option><option value="uit"'+(ort3Val==='uit'?' selected':'')+'>Uit (gunstiger: ORT blijft staan)</option></select><p class="tiny">Standaard aan, zodat bestaande cijfers gelijk blijven tot je dit omzet. Als iemand in een ISO-week (ma–zo) maar één keer, maximaal 3 uur, op onregelmatige tijden werkt, krijgt hij die week volgens de CAO geen ORT (art. 3.11 lid 4). Uitzetten mag, omdat dat méér toelage geeft dan de CAO-ondergrens.</p></div>';
var owVeld='<div class="field"><label for="overwerkBerekening">Overwerk berekenen</label><select id="overwerkBerekening" name="overwerkBerekening"><option value="dag"'+(owVal==='dag'?' selected':'')+'>Per dag (huidig gedrag, gunstiger)</option><option value="week"'+(owVal==='week'?' selected':'')+'>Per week (CAO art. 1.1)</option></select><p class="tiny">Standaard is per dag, zodat bestaande cijfers gelijk blijven tot je dit omzet. Per dag telt uitloop op een dag als overwerk, ook als je later in de week eerder klaar was. Per week is de CAO-ondergrens (art. 1.1): binnen een ISO-week (ma–zo) worden uren boven het rooster eerst verrekend met uren onder het rooster (eerder gestopt). Alleen wat daarna boven de geroosterde weekuren uitkomt is overwerk (toeslag art. 3.19). Weggestreepte uitloop telt als gewone arbeidsuren; valt die in ORT-tijd (art. 3.11 lid 2), dan krijg je ORT. Een uur is nooit overwerk én ORT, en in ORT-tijd nooit zonder toeslag. De app kiest de verdeling met de hoogste totale toeslag voor de werknemer: per uur wordt het overwerkpercentage vergeleken met het ORT-percentage. De duurste overwerkuren (grootste verschil) blijven overwerk.</p></div>';
var tkVal=i.toonOverwerkKeuze==='aan'?'aan':'uit';
var tkVeld='<div class="field"><label for="toonOverwerkKeuze">Keuze overwerkvergoeding tonen bij uren invullen</label><select id="toonOverwerkKeuze" name="toonOverwerkKeuze"><option value="uit"'+(tkVal==='uit'?' selected':'')+'>Uit (standaard: nieuwe regels krijgen verlof + toelage)</option><option value="aan"'+(tkVal==='aan'?' selected':'')+'>Aan: toon de keuze en het veld \u201cWaarom volledig uitbetalen?\u201d</option></select><p class="tiny">Verandert niets aan de berekening. Bestaande regels met een andere keuze blijven ongewijzigd en blijven in het formulier zichtbaar.</p></div>';
var boVal=i.beschikbaarheidOverzicht==='aan'?'aan':'uit';
var boVeld='<div class="field"><label for="beschikbaarheidOverzicht">Overzicht beschikbaarheidstoelage voor P&amp;O (CAO art. 3.13)</label><select id="beschikbaarheidOverzicht" name="beschikbaarheidOverzicht"><option value="uit"'+(boVal==='uit'?' selected':'')+'>Uit (standaard: alleen het signaal bij de medewerker)</option><option value="aan"'+(boVal==='aan'?' selected':'')+'>Aan: overzicht per beschikbaarheidsdienst in Beheer › Personeel</option></select><p class="tiny">Aan: per beschikbaarheidsdienst de uren à 5% (ma–vr) en à 10% (za, zo, feestdagen), om door te geven aan P&amp;O. Geen bedragen en geen AFAS-tegel; medewerkers voeren niets in.</p></div>';
var aiVal=i.aiAnalyse==='aan'?'aan':'uit';
var aiVeld='<div class="field"><label for="aiAnalyse">AI-analyse van technische lijsten en roosters</label><select id="aiAnalyse" name="aiAnalyse"><option value="uit"'+(aiVal==='uit'?' selected':'')+'>Uit (standaard)</option><option value="aan"'+(aiVal==='aan'?' selected':'')+'>Aan: Google Gemini met de zakelijke (betaalde) sleutel</option></select><p class="tiny">Werkt alleen, en mag alleen, met een <b>zakelijke (betaalde) API-sleutel</b>: <code>GEMINI_API_KEY_ZAKELIJK</code> in de Script Properties. Staat de schakelaar uit of ontbreekt die sleutel, dan stuurt de app niets naar buiten: de analyse van technische lijsten zoekt op vaste woorden en de rooster-import leest de tekst zelf. Telefoonnummers en e-mailadressen uit een technische lijst worden altijd lokaal gevonden en als <b>Contacten</b> getoond. Telefoon, e-mail en IBAN worden uit de tekst gehaald voordat die naar de AI gaat.</p></div>';
var abVal=String(i.aiBotAnalyse||'').toLowerCase()==='uit'?'uit':'aan';
var abVeld='<div class="field"><label for="aiBotAnalyse">AI-analyse technische lijsten (via bot)</label><select id="aiBotAnalyse" name="aiBotAnalyse"><option value="aan"'+(abVal==='aan'?' selected':'')+'>Aan (standaard): de tekst van nieuwe lijsten gaat naar de bot</option><option value="uit"'+(abVal==='uit'?' selected':'')+'>Uit: alleen de lokale analyse zonder AI</option></select><p class="tiny">Voorstellen van de AI komen bij “Voorstellen ter goedkeuring”; de ploeg ziet niets vóór jouw goedkeuring. Uit = er gaat niets naar buiten.</p></div>';
var uwVal=i.uitloopWaarschuwingPlanning==='aan'?'aan':'uit';
var uwVeld='<div class="field"><label for="uitloopWaarschuwingPlanning">Uitloopwaarschuwingen tonen bij planningsvoorstellen</label><select id="uitloopWaarschuwingPlanning" name="uitloopWaarschuwingPlanning"><option value="uit"'+(uwVal==='uit'?' selected':'')+'>Uit (standaard)</option><option value="aan"'+(uwVal==='aan'?' selected':'')+'>Aan: toon bij elke voorstelling de melding “loopt meestal … uit”</option></select><p class="tiny">Alleen weergave in Beheer › Planning voorstellen. De voorgestelde tijden en het vinkje “Voorgestelde latere eindtijden overnemen” veranderen niet.</p></div>';
var keuzeOw=i.standaardOverwerkKeuze||'verlof_plus_toelage';
var keuzeVeld='<div class="field"><label for="standaardOverwerkKeuze">Standaard overwerkkeuze</label><select id="standaardOverwerkKeuze" name="standaardOverwerkKeuze"><option value="verlof_plus_toelage"'+(keuzeOw==='verlof_plus_toelage'?' selected':'')+'>Verlof + toelage in geld</option><option value="volledig_uitbetalen"'+(keuzeOw==='volledig_uitbetalen'?' selected':'')+'>Volledig uitbetalen</option></select><p class="tiny">Volledig uitbetalen kan alleen als verlof geven niet mogelijk is (art. 3.19 lid 6): vul hieronder de reden in.</p></div><div class="field"><label for="standaardOverwerkReden">Reden bij volledig uitbetalen (standaard)</label><input id="standaardOverwerkReden" name="standaardOverwerkReden" maxlength="300" value="'+esc(i.standaardOverwerkReden||'')+'" placeholder="Waarom is verlof geven niet mogelijk?"></div>';
var lockHtml='<div class="banner info"><b>Vergrendeld op de CAO</b> (geen instelling die minder toelage geeft).<ul class="afas-toeslag-lijst" style="margin:6px 0 0"><li>Bevrijdingsdag is altijd een feestdag (art. 6.6).</li><li>Nieuwe ORT-percentages gelden vanaf 1-10-2025; die datum kan niet later.</li><li>De maand-vooraf-regel (art. 5.5 lid 4) staat aan. Ingangsdatum nu: <b>'+esc(String(i.maandVoorafVanaf||'2027-02-01').split('-').reverse().join('-'))+'</b>. Die mag je eerder zetten (gunstiger), niet later of uitzetten.</li></ul></div>';
var keys=[['maxUrenDag','Max. uren per dag (waarschuwing; hoogstens 11)'],['maxUrenWeek','Max. uren per week (waarschuwing; hoogstens 50)'],['minRustUren','Min. rust tussen diensten in uur (waarschuwing; minstens 11)'],['maxZondagenJaar','Max. zondagen per jaar (waarschuwing; hoogstens 26)'],['ortBuitenRoosterVanaf','ORT over uren buiten het rooster telt mee in AFAS vanaf (jjjj-mm-dd)'],['feestdagenVanaf','Feestdagen worden berekend vanaf (jjjj-mm-dd)'],['ovaticDemoModus','Ovatic voorbeelddata (ja/nee)'],['ovaticServerId','Ovatic server-ID'],['ovaticContentholderId','Ovatic contentholder-ID'],['ovaticFilterZaal','Filter zaal'],['ovaticFilterActiviteitsoort','Filter activiteitsoort'],['ovaticFilterStatus','Filter status'],['ovaticFilterGenre','Filter genre'],['ovaticFilterTechniekNodig','Vrij veld “Techniek nodig”'],['geminiModel','Gemini-model'],['maandVoorafVanaf','Maand-vooraf-regel geldt vanaf (jjjj-mm-dd, niet later dan nu ingesteld)'],['pauzeTijden','Pauze voorvullen om (bijv. 12:00,17:00)'],['pauzeDuurMin','Standaardpauze in minuten (leeg = ATW-minimum)'],['theaterAdres','Adres theater (km-berekening)'],['kmTariefDienstreis','Km-tarief dienstreis/overwerkrit (art. 7)'],['kmTariefDienstreisHoog','Km-tarief art. 6 lid 2'],['websiteAgendaUrl','Website-agenda URL'],['appUrl','App-URL']];
if(!ovaticZichtbaar())keys=keys.filter(function(k){return !/^ovatic/.test(k[0])});
var velden=keys.map(function(k){return'<div class="field"><label>'+esc(k[1])+'</label><input name="'+k[0]+'" value="'+esc(i[k[0]]||'')+'"></div>';});
velden.unshift(keuzeVeld);
velden.splice(2,0,owVeld);
velden.splice(3,0,ort3Veld);
velden.splice(4,0,boVeld);velden.splice(5,0,tkVeld);
velden.splice(5,0,aiVeld);
velden.splice(6,0,uwVeld);velden.splice(6,0,abVeld);
var saveKeys=[['overwerkBerekening','Overwerk berekenen'],['ortVrijstelling','3-uursregel ORT'],['beschikbaarheidOverzicht','Overzicht beschikbaarheidstoelage'],['toonOverwerkKeuze','Keuze overwerkvergoeding tonen'],['aiAnalyse','AI-analyse van technische lijsten en roosters'],['uitloopWaarschuwingPlanning','Uitloopwaarschuwingen tonen bij planningsvoorstellen'],['aiBotAnalyse','AI-analyse technische lijsten (via bot)'],['standaardOverwerkReden','Reden volledig uitbetalen'],['standaardOverwerkKeuze','Standaard overwerkkeuze']].concat(keys);
el.innerHTML='<div class="grid grid-2"><div class="card"><h2>Instellingen</h2>'+lockHtml+'<form id="if">'+velden.join('')+'<button class="btn">Opslaan</button></form><p class="tiny">Geheime sleutels ('+(ovaticZichtbaar()?'Ovatic API-key/OAuth, ':'')+'Gemini) staan in Apps Script → Projectinstellingen → Scripteigenschappen, niet hier. Zie Hulp.</p></div><div class="card"><h2>Scherm bij het toneel</h2><p>Eigen link zonder inloggen. Alleen kijken: namen, tijden, bijzonderheden en open storingen van vandaag. Ververst zichzelf.</p><div id="tl" class="tiny">…</div><div class="actions"><button class="btn ghost" id="tr">Nieuwe code maken</button></div><p class="tiny">Na “Nieuwe code maken” werkt de oude link meteen niet meer.</p></div></div>'+extraRechtenSectie()+(ovaticZichtbaar()?'<div id="ovx-inst"></div>':'');extraRechtenKoppel(el);if($('#ovx-inst'))laadDeel('ovatic').then(function(){PP_OVX.instellingen($('#ovx-inst'))}).catch(function(){});
API('getToneelUrl').then(function(r){var tlEl=$('#tl',el);if(!tlEl)return;tlEl.innerHTML=copyBtn(r.url)+(window.PP_DEMO?' <a class="btn small" href="?scherm=toneel&token='+encodeURIComponent(r.token)+'" target="_blank">Open</a>':'');wireCopy(tlEl)}).catch(fail);
$('#tr').onclick=function(){if(!confirm('De huidige toneel-link werkt daarna niet meer. Doorgaan?'))return;API('regenToneelToken').then(function(r){toast('Nieuwe link gemaakt');render()}).catch(fail)};
$('#if').onsubmit=function(e){e.preventDefault();var o=formObj(e.target);var STD={aiBotAnalyse:'aan',uitloopWaarschuwingPlanning:'uit',aiAnalyse:'uit',beschikbaarheidOverzicht:'uit',toonOverwerkKeuze:'uit',overwerkBerekening:'dag',ortVrijstelling:'aan'};var ch=saveKeys.filter(function(k){return String(o[k[0]])!==String(i[k[0]]||STD[k[0]]||'')});ch.reduce(function(p,k){return p.then(function(){return API('saveInstelling',{sleutel:k[0],waarde:o[k[0]]})})},Promise.resolve()).then(function(){toast(ch.length+' instelling(en) opgeslagen');refresh()}).catch(fail)};
};
window.PP_LIJST=true;
