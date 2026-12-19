
/* v1.48.22: Beheer → Ovatic-export. Pas geladen als je het tabblad opent (getDeel "ovatic"); draait in de scope van App.html.
   Upload (PDF, Excel, CSV) → de bot leest het bestand → hier de verschillen met de planning. Elke wijziging alleen na een klik. Nooit personeel. */
window.PP_OVX=(function(){
  var ST={uploadId:'',data:null};
  var SOORT=[['ontbreekt','Staat in Ovatic, niet in de planning'],['beslist','Mark beslist (zaal of techniek niet duidelijk)'],['extraAanvang','Tweede voorstelling op dezelfde dag'],['status','Status in Ovatic anders'],['aanvang','Aanvang anders of leeg'],['ovaticTijd','Ovatic-tijden anders'],['koppel','Nog koppelen aan Ovatic'],['titel','Titel anders'],['zaal','Zaal anders']];
  var KNOP={extraAanvang:'Extra aanvang toevoegen',status:'Status bijwerken',aanvang:'Tijd overnemen',ovaticTijd:'Tijd overnemen',koppel:'Koppel Ovatic-id',titel:'Titel overnemen'};
  function dmj(s){var q=String(s||'').split('-');return q.length===3?q[2]+'-'+q[1]+'-'+q[0]:String(s||'')}
  function wanneer(s){s=String(s||'');return s?dmj(s.slice(0,10))+(s.length>=16?' '+s.slice(11,16):''):''}
  function statusPill(u){var m={verzonden:['warn','bot leest het bestand'],verwerkt:['ok','verwerkt'],fout:['bad','fout'],nieuw:['warn','nieuw']}[u.status]||['',u.status];return '<span class="pill '+m[0]+'">'+esc(m[1])+'</span>'}
  function tab(el){
    el.innerHTML='<div class="card"><h2>Ovatic-export</h2>'+laadSkelet()+'</div>';
    API('getOvaticExport',{uploadId:ST.uploadId}).then(function(r){ST.data=r;if(r.huidig)ST.uploadId=r.huidig.id;teken(el)}).catch(function(e){el.innerHTML='<div class="banner bad">'+esc(e.message||e)+'</div>'});
  }
  function uploadKaart(d){
    var ups=d.uploads||[];
    return '<div class="card" id="ovx-upload"><h2>Ovatic-export</h2><p>Upload hier een export uit Ovatic: het PDF-overzicht “Periode-overzicht per activiteit”, of een Excel- of CSV-bestand. De bot Technische lijsten leest het bestand; daarna zie je hieronder wat er anders is dan in de planning. Er verandert niets in de planning tot jij op een knop drukt. Personeel plannen doe je zelf.</p>'+
      (d.mag.uploaden?'<div class="row" style="align-items:flex-end;gap:8px"><div class="field" style="margin:0"><label>Bestand (PDF, Excel of CSV)</label><input type="file" id="ovx-bestand" accept=".pdf,.xlsx,.xls,.csv,application/pdf,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"></div><button class="btn" id="ovx-up">Uploaden en laten lezen</button></div>':'')+
      (ups.length?'<div class="table-wrap" style="margin-top:12px"><table class="data"><thead><tr><th>Geüpload</th><th>Bestand</th><th>Status</th><th>Regels</th><th>Periode</th><th></th></tr></thead><tbody>'+ups.map(function(u){
        var fout=u.fout?'<div class="tiny">'+esc(u.fout)+'</div>':'';var w=(u.controle&&u.controle.checksumOk===false&&u.status==='verwerkt')?'<div class="tiny">Let op: controle van het bestand niet helemaal gelukt.</div>':'';
        return '<tr'+(u.id===ST.uploadId?' style="background:var(--bg2,#f4f4f4)"':'')+'><td>'+esc(wanneer(u.op))+'<div class="tiny">'+esc(u.door||'')+'</div></td><td>'+esc(u.naam)+'</td><td>'+statusPill(u)+fout+w+'</td><td>'+(u.rijen||'')+'</td><td>'+(u.periodeVan?esc(dmj(u.periodeVan))+' t/m '+esc(dmj(u.periodeTot)):'')+'</td><td>'+
          (u.status==='verwerkt'&&u.id!==ST.uploadId?'<button class="btn ghost small" data-ovxbk="'+esc(u.id)+'">Bekijk</button>':'')+
          ((u.status==='fout'||u.status==='verzonden')&&d.mag.uploaden?'<button class="btn ghost small" data-ovxre="'+esc(u.id)+'">Opnieuw naar de bot</button>':'')+'</td></tr>'}).join('')+'</tbody></table></div>'+
        (ups.some(function(u){return u.status==='verzonden'})?'<p class="tiny">De bot leest het bestand; dat duurt meestal een paar minuten. <a href="#" id="ovx-ververs">Ververs</a></p>':''):'<p class="muted" style="margin-top:8px">Nog niets geüpload.</p>')+'</div>';
  }
  function itemRegel(it,d,mag){
    var r=it;
    var knoppen='';
    if(mag&&!d.genegeerd){
      if(d.soort==='ontbreekt'||d.soort==='beslist')knoppen+='<button type="button" class="btn small" data-ovxadd="'+esc(d.sleutel)+'">Toevoegen als activiteit</button> ';
      else if(KNOP[d.soort]&&d.voorstel)knoppen+='<button type="button" class="btn small" data-ovxok="'+esc(d.sleutel)+'">'+KNOP[d.soort]+'</button> ';
      knoppen+='<button type="button" class="btn ghost small" data-ovxneg="'+esc(d.sleutel)+'">Negeren</button>';
    }
    if(mag&&d.genegeerd)knoppen='<button type="button" class="btn ghost small" data-ovxweer="'+esc(d.sleutel)+'">Weer tonen</button>';
    var extra=(d.voorstel&&d.voorstel.extraAanvang&&(d.soort==='ontbreekt'||d.soort==='beslist'))?' + '+esc(d.voorstel.extraAanvang.split(';').join(' + ')):'';
    var derden=/derden/i.test(r.groep||'')&&(d.soort==='ontbreekt'||d.soort==='beslist')?' <span class="pill">verkoop voor derden: verhuur?</span>':'';
    return '<tr><td>'+esc(shortDate(r.datum))+'</td><td>'+esc(r.tijd||'')+extra+'</td><td><b>'+esc(r.titel)+'</b>'+derden+'<div class="tiny">'+esc([r.zaal,r.groep,r.ovaticId?'Ovatic '+r.ovaticId:''].filter(Boolean).join(' · '))+'</div></td><td>'+esc(d.tekst)+'</td><td style="white-space:nowrap">'+knoppen+'</td></tr>';
  }
  function tabel(rijen){return '<div class="table-wrap"><table class="data"><thead><tr><th>Datum</th><th>Tijd</th><th>Ovatic</th><th>Verschil</th><th></th></tr></thead><tbody>'+rijen.join('')+'</tbody></table></div>'}
  function verschilKaart(d){
    var V=d.vergelijking,u=d.huidig,mag=d.mag.toepassen;
    if(!V)return '<div class="card" style="margin-top:12px"><h2>Ovatic-verschillen</h2><p class="muted">Nog geen verwerkt bestand. Upload een export; als de bot hem gelezen heeft, staan de verschillen hier.</p></div>';
    var t=V.tellers,alle=[];
    V.items.forEach(function(it){it.verschillen.forEach(function(x){alle.push({it:it,d:x})})});
    var h='<div class="card" style="margin-top:12px" id="ovx-lijst"><h2>Ovatic-verschillen</h2><p class="tiny">Bestand: <b>'+esc(u.naam)+'</b> · '+(u.periodeVan?'periode '+esc(dmj(u.periodeVan))+' t/m '+esc(dmj(u.periodeTot))+' · ':'')+t.regels+' regels: '+t.relevant+' tellen mee, '+t.onduidelijk+' Mark beslist, '+t.overgeslagen+' overgeslagen'+(t.voorbij?', '+t.voorbij+' al geweest':'')+'. Alleen vandaag en later wordt vergeleken.</p>'+
      (u.layout==='verkoop'?'<div class="banner info">Dit is een verkoopoverzicht: zaal en status staan er niet in. De zaal wordt afgeleid uit de capaciteit (zie Instellingen). Voor status en zaal: exporteer een planningsoverzicht naar Excel.</div>':'')+
      (mag?'':'<div class="banner warn">Alleen lezen: alleen hoofd techniek of planner kan verschillen overnemen of negeren.</div>');
    var open=alle.filter(function(x){return !x.d.genegeerd});
    if(!open.length)h+='<p class="muted">Geen verschillen met de planning.</p>';
    SOORT.forEach(function(s){
      var r=open.filter(function(x){return x.d.soort===s[0]});if(!r.length)return;
      var dicht=s[0]==='titel'||s[0]==='koppel';
      h+='<details'+(dicht?'':' open')+' style="margin-top:10px"><summary><b>'+esc(s[1])+' ('+r.length+')</b></summary>'+(s[0]==='koppel'?'<p class="tiny">Na koppelen herkent de app deze activiteit bij de volgende export meteen, ook als titel of tijd verandert.</p>':'')+(s[0]==='beslist'?'<p class="tiny">Niet zeker of dit in een zaal van het Posthuis is of techniek nodig heeft. Voeg toe of negeer.</p>':'')+tabel(r.map(function(x){return itemRegel(x.it,x.d,mag)}))+'</details>';
    });
    var neg=alle.filter(function(x){return x.d.genegeerd});
    if(neg.length)h+='<details style="margin-top:10px"><summary>Genegeerd ('+neg.length+')</summary>'+tabel(neg.map(function(x){return itemRegel(x.it,x.d,mag)}))+'</details>';
    var over=V.items.filter(function(it){return it.klasse==='overgeslagen'});
    if(over.length)h+='<details style="margin-top:10px"><summary>Overgeslagen, telt niet voor techniek ('+over.length+')</summary><div class="table-wrap"><table class="data"><tbody>'+over.map(function(it){return '<tr><td>'+esc(shortDate(it.datum))+'</td><td>'+esc(it.tijd||'')+'</td><td>'+esc(it.titel)+'</td><td class="tiny">'+esc(it.reden)+'</td></tr>'}).join('')+'</tbody></table></div><p class="tiny">De lijsten pas je aan bij Beheer → Instellingen.</p></details>';
    if(V.nietInExport&&V.nietInExport.length)h+='<details style="margin-top:10px"><summary>In de planning, niet in dit bestand ('+V.nietInExport.length+', ter info)</summary><p class="tiny">Een verkoopoverzicht bevat alleen activiteiten met kaartverkoop. Vergaderingen, schoolvoorstellingen of verhuur zonder kaartverkoop staan er niet in; dat is dus niet altijd een fout.</p><ul>'+V.nietInExport.map(function(v){return '<li>'+esc(shortDate(v.datum))+' '+esc(v.aanvang||'')+' · '+esc(v.titel)+(v.zaal?' · '+esc(v.zaal):'')+'</li>'}).join('')+'</ul></details>';
    return h+'</div>';
  }
  function zoek(sleutel){var V=ST.data&&ST.data.vergelijking;if(!V)return null;for(var i=0;i<V.items.length;i++)for(var j=0;j<V.items[i].verschillen.length;j++)if(V.items[i].verschillen[j].sleutel===sleutel)return {it:V.items[i],d:V.items[i].verschillen[j]};return null}
  function teken(el){
    var d=ST.data;
    el.innerHTML=uploadKaart(d)+verschilKaart(d);
    var up=$('#ovx-up',el);if(up)up.onclick=function(){
      var f=$('#ovx-bestand',el).files[0];if(!f){toast('Kies eerst een bestand.');return}
      if(!/\.(pdf|xlsx|xls|csv)$/i.test(f.name)){toast('Kies een PDF-, Excel- of CSV-bestand.');return}
      if(f.size>8*1024*1024){toast('Het bestand is te groot (maximaal 8 MB).');return}
      var vrij=knopBezig(up,'Bezig met uploaden…');
      uplLees(f).then(function(b64){return rawCall('ovaticUpload',{naam:f.name,base64:b64})}).then(function(r){vrij();
        toast(r.upload.status==='fout'?r.upload.fout:'Geüpload. De bot leest het bestand; over een paar minuten staan de verschillen hier.'+(r.eerder?' (Dit bestand was al eens geüpload op '+wanneer(r.eerder.op)+'.)':''));ST.uploadId='';tab(el)}).catch(function(e){vrij();fail(e)})};
    var vv=$('#ovx-ververs',el);if(vv)vv.onclick=function(e){e.preventDefault();tab(el)};
    el.querySelectorAll('[data-ovxbk]').forEach(function(x){x.onclick=function(){ST.uploadId=x.dataset.ovxbk;tab(el)}});
    el.querySelectorAll('[data-ovxre]').forEach(function(x){x.onclick=function(){x.disabled=true;API('ovaticOpnieuwSturen',{uploadId:x.dataset.ovxre}).then(function(r){toast(r.upload.status==='fout'?r.upload.fout:'Opnieuw naar de bot gestuurd.');tab(el)}).catch(function(e){x.disabled=false;fail(e)})}});
    koppelLijst(el);
  }
  function koppelLijst(el){
    /* v1.48.28: na “Tijd overnemen”, “Negeren” enz. niet meer het hele tabblad opnieuw laden (dat zette eerst een laadscherm
       neer, waardoor de pagina leek te verversen en scrollpositie en open/dicht van de lijsten verloren gingen), maar alleen de
       verschillenlijst bijwerken. */
    function doe(actie,s,msg,btn){btn.disabled=true;API(actie,{uploadId:ST.uploadId,sleutel:s}).then(function(){toast(msg);if(actie==='ovaticToepassen')memWis(MEM_ROOSTER,'');return werkBij(el,s,actie)}).catch(function(e){btn.disabled=false;fail(e)})}
    el.querySelectorAll('[data-ovxok]').forEach(function(x){x.onclick=function(){var z=zoek(x.dataset.ovxok);if(!z)return;if(!confirm(z.d.tekst+'\n\n'+x.textContent+'?'))return;doe('ovaticToepassen',x.dataset.ovxok,'Overgenomen',x)}});
    el.querySelectorAll('[data-ovxneg]').forEach(function(x){x.onclick=function(){doe('ovaticNegeren',x.dataset.ovxneg,'Genegeerd. Dit verschil komt niet terug zolang het hetzelfde blijft.',x)}});
    el.querySelectorAll('[data-ovxweer]').forEach(function(x){x.onclick=function(){doe('ovaticNietMeerNegeren',x.dataset.ovxweer,'Wordt weer getoond',x)}});
    el.querySelectorAll('[data-ovxadd]').forEach(function(x){x.onclick=function(){var z=zoek(x.dataset.ovxadd);if(!z||!z.d.voorstel)return;var vo=z.d.voorstel;
      vModal({soort:'voorstelling',titel:vo.titel||'',datum:vo.datum||'',aanvang:vo.aanvang||'',extraAanvang:vo.extraAanvang||'',locatieId:vo.locatieId||'',ovaticStart:vo.ovaticStart||'',ovaticEind:vo.ovaticEind||'',ovaticStatus:vo.ovaticStatus||'',verhuur:vo.verhuur||'nee'});
      var f=document.querySelector('#vf');if(f&&vo.ovaticId){var i=document.createElement('input');i.type='hidden';i.name='ovaticId';i.value=vo.ovaticId;f.appendChild(i)}
      if(f){var p=document.createElement('p');p.className='tiny';p.textContent='Ingevuld uit Ovatic'+(vo.ovaticId?' (Ovatic-id '+vo.ovaticId+')':'')+'. Controleer alles en druk zelf op Opslaan. Personeel plan je daarna zoals altijd.';f.insertBefore(p,f.firstChild)}
    }});
  }
  /* v1.48.28: verschillenlijst ter plekke bijwerken. */
  function detailsStand(kaart){return [].map.call(kaart.querySelectorAll('details'),function(x){var sm=x.querySelector('summary');return {t:sm?sm.textContent.replace(/\s*\(\d+\)\s*$/,''):'',open:x.open}})}
  function herstelDetails(kaart,stand){[].forEach.call(kaart.querySelectorAll('details'),function(x){var sm=x.querySelector('summary'),t=sm?sm.textContent.replace(/\s*\(\d+\)\s*$/,''):'';for(var i=0;i<stand.length;i++)if(stand[i].t===t){x.open=stand[i].open;return}})}
  function vervangLijst(el,s){
    var oud=$('#ovx-lijst',el);if(!oud){teken(el);return}
    var stand=detailsStand(oud),y=window.pageYOffset||document.documentElement.scrollTop||0;
    var oudHoog=oud.getBoundingClientRect().height;
    // v1.48.28: anker = de rij ná deze (of ervóór), zodat de lijst op dezelfde plek in beeld blijft als de rij wegvalt.
    var anker=null,ankerTop=0,kn=oud.querySelector('[data-ovxok="'+cssEsc(s)+'"],[data-ovxneg="'+cssEsc(s)+'"],[data-ovxweer="'+cssEsc(s)+'"],[data-ovxadd="'+cssEsc(s)+'"]');
    var tr=kn&&kn.closest('tr');
    if(tr){var buur=tr.nextElementSibling||tr.previousElementSibling;var bk=buur&&buur.querySelector('[data-ovxok],[data-ovxneg],[data-ovxweer],[data-ovxadd]');
      if(bk){anker={a:bk.getAttribute('data-ovxok')!=null?'data-ovxok':bk.getAttribute('data-ovxneg')!=null?'data-ovxneg':bk.getAttribute('data-ovxweer')!=null?'data-ovxweer':'data-ovxadd',
        v:bk.getAttribute('data-ovxok')||bk.getAttribute('data-ovxneg')||bk.getAttribute('data-ovxweer')||bk.getAttribute('data-ovxadd')};ankerTop=buur.getBoundingClientRect().top}}
    var tmp=document.createElement('div');tmp.innerHTML=verschilKaart(ST.data);
    var nieuw=tmp.firstChild;if(!nieuw){teken(el);return}
    herstelDetails(nieuw,stand);
    oud.parentNode.replaceChild(nieuw,oud);
    // v1.48.28: wordt de lijst korter (onderaan de pagina), dan blijft hij minstens even hoog, zodat de pagina niet verspringt.
    if(nieuw.getBoundingClientRect().height<oudHoog)nieuw.style.minHeight=Math.ceil(oudHoog)+'px';
    koppelLijst(el);
    try{window.scrollTo(window.pageXOffset||0,y)}catch(e){}
    if(anker){var nk=nieuw.querySelector('['+anker.a+'="'+cssEsc(anker.v)+'"]'),nr=nk&&nk.closest('tr');
      if(nr){var d=nr.getBoundingClientRect().top-ankerTop;if(Math.abs(d)>1)try{window.scrollBy(0,d);}catch(e){}}}
  }
  function werkBij(el,s,actie){
    var kaart=$('#ovx-lijst',el);
    if(!kaart||!document.body.contains(el)){if(document.body.contains(el))tab(el);return}
    return API('getOvaticExport',{uploadId:ST.uploadId}).then(function(r){
      ST.data=r;if(r.huidig)ST.uploadId=r.huidig.id;
      if(!document.body.contains(el))return;
      vervangLijst(el,s);
    }).catch(function(){
      // Ophalen mislukt: haal dan alleen deze rij weg en pas de telling aan.
      var kn=kaart.querySelector('[data-ovxok="'+cssEsc(s)+'"],[data-ovxneg="'+cssEsc(s)+'"],[data-ovxweer="'+cssEsc(s)+'"]');
      var tr=kn&&kn.closest('tr');if(!tr)return;
      var det=tr.closest('details'),tb=tr.parentNode;tb.removeChild(tr);
      if(det){var sm=det.querySelector('summary'),m=sm&&/\((\d+)\)\s*$/.exec(sm.textContent);
        if(m)sm.textContent=sm.textContent.slice(0,m.index)+'('+Math.max(0,Number(m[1])-1)+')';
        if(!tb.querySelector('tr'))det.parentNode.removeChild(det)}
    });
  }
  function cssEsc(s){return String(s).replace(/["\\]/g,'\\$&')}
  /* Instellingen: lijsten voor de Ovatic-export */
  function instellingen(el){
    if(!el)return;
    API('getOvaticExport',{}).then(function(r){
      var i=r.instellingen||{},s=r.standaard||{};
      function veld(k,label,uitleg){return '<div class="field"><label for="'+k+'">'+label+'</label><textarea id="'+k+'" name="'+k+'" rows="2" style="width:100%">'+esc(i[k]||'')+'</textarea><p class="tiny">'+uitleg+' Standaard: <code>'+esc(s[k]||'')+'</code>. Leeg laten = standaard; “geen” = niets.</p></div>'}
      el.innerHTML='<div class="card" id="ovx-inst-card" style="margin-top:12px"><h2>Ovatic-export: wat telt voor techniek</h2><p class="tiny">Geldt voor Beheer → Ovatic-export. Scheid met een puntkomma. Externe locaties (Lawei, Drachten, Terband, Oostrazaal, Tjaarda, Oranjewoud, Parkhotel, Parochiekerk) worden altijd overgeslagen, op basis van zaal of groep, nooit op de titel. Wat niet duidelijk is, komt bij “Mark beslist”.</p><form id="ovx-if">'+
        veld('ovaticSkipGroepen','Groepen of soorten overslaan','Bijvoorbeeld een kopje uit het verkoopoverzicht of een soort activiteit.')+
        veld('ovaticSkipTitels','Titelwoorden overslaan','Bevat de titel dit woord, dan telt de regel niet mee.')+
        veld('ovaticCapZaal','Capaciteit → zaal','Als het bestand geen zaal noemt: welke zaal hoort bij welke capaciteit, bijvoorbeeld 386=Theaterzaal; 60=Jachtweide.')+
        '<button class="btn">Opslaan</button></form></div>';
      $('#ovx-if',el).onsubmit=function(e){e.preventDefault();var o=formObj(e.target);var ks=['ovaticSkipGroepen','ovaticSkipTitels','ovaticCapZaal'].filter(function(k){return String(o[k]||'').trim()!==String(i[k]||'').trim()});
        var std=['ovaticSkipGroepen','ovaticSkipTitels','ovaticCapZaal'].filter(function(k){return String(o[k]||'').trim()===''&&String(i[k]||'').trim()===String(s[k]||'').trim()});
        ks=ks.filter(function(k){return std.indexOf(k)===-1});
        ks.reduce(function(p,k){return p.then(function(){return API('saveInstelling',{sleutel:k,waarde:o[k]})})},Promise.resolve()).then(function(){toast(ks.length+' instelling(en) opgeslagen');instellingen(el)}).catch(fail)};
    }).catch(function(e){el.innerHTML='<div class="banner bad">'+esc(e.message||e)+'</div>'});
  }
  return {tab:tab,instellingen:instellingen};
})();
