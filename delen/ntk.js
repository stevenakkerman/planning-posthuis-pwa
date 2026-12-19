
/* v1.48.12: sectie "Nog te koppelen" in Beheer → Technische lijsten & actiepunten (lui geladen via getDeel, alleen voor Hoofd techniek/Planner).
   Regels zonder voorstelling komen uit de Beheer-lijsten; de losse Drive-bestanden (Techniek/Riders en Niet-gekoppeld) worden pas opgehaald als de sectie opengaat.
   Koppelen/negeren verandert alleen de eigen regel of voegt een nieuwe regel toe. Er wordt niets verwijderd of verplaatst. */
(function(){
var X=window.PP_X,S=X.S,esc=X.esc,API=X.API,today=X.today,laadSkelet=X.laadSkelet,isAB=X.isAB,uploadMag=X.uploadMag,shortDate=X.shortDate,toast=X.toast,fail=X.fail,schrijfStore=X.schrijfStore,memWis=X.memWis,$=X.$;
function mag(){var r=(S.boot&&S.boot.rechten)||{};return !!r.planner&&!isAB()}
function genegeerd(b){return /^(Genegeerd|Negeren)/i.test(String(b.notitie||''))}
function regelsLokaal(L){
  var vs={};(((S.boot&&S.boot.rooster)||{}).voorstellingen||[]).forEach(function(v){vs[v.id]=true});
  return ((L&&L.bijlagen)||[]).filter(function(b){return !b.voorstellingId&&!genegeerd(b)}).map(function(b){
    return {soort:'regel',bijlageId:b.id,naam:b.naam||'',url:b.driveUrl||'',datum:String(b.aangemaakt||'').slice(0,10),type:b.soort||'document',bron:b.bronMap||'',notitie:b.notitie||''}});
}
function datum(d){d=String(d||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(d)?d.split('-').reverse().join('-'):d}
function opties(sel){
  /* v1.48.29: volledige lijst (30 dagen terug tot ver vooruit), op datum; zie koppelVsLijst in App.html */
  if(X.koppelVsLijst){var tmp=document.createElement('select');tmp.value='';tmp.innerHTML='<option value="">Kies een voorstelling…</option>';
    X.koppelVsVulSelect(tmp,'Kies een voorstelling…',true);if(sel)tmp.value=sel;return tmp.innerHTML}
  var vs=(((S.boot&&S.boot.rooster)||{}).voorstellingen||[]).filter(function(v){return v.status!=='geannuleerd'}).sort(function(a,b){return a.datum<b.datum?-1:a.datum>b.datum?1:0});
  var nu=today(),voor=vs.filter(function(v){return v.datum<nu}).reverse(),na=vs.filter(function(v){return v.datum>=nu});
  function o(v){return '<option value="'+esc(v.id)+'"'+(v.id===sel?' selected':'')+'>'+shortDate(v.datum)+' · '+esc(v.titel)+'</option>'}
  return '<option value="">Kies een voorstelling…</option>'+(na.length?'<optgroup label="Komend">'+na.map(o).join('')+'</optgroup>':'')+(voor.length?'<optgroup label="Geweest">'+voor.map(o).join('')+'</optgroup>':'');
}
function rij(it,i){
  var lab={rider:'Technische lijst',kaplijst:'Kaplijst',document:'Document',apparatuur:'Apparatuur'},n=it.notitie==='Nog niet gekoppeld aan een voorstelling'?'':it.notitie;
  return '<div class="ntk-rij" data-ntk="'+i+'"><div class="ntk-info"><b>'+(it.url?'<a target="_blank" rel="noopener" href="'+esc(it.url)+'">'+esc(it.naam)+'</a>':esc(it.naam))+'</b><div class="tiny">'+(it.datum?datum(it.datum)+' · ':'')+esc(lab[it.type]||it.type)+' · '+(it.soort==='drive'?'Drive: '+esc(it.bron||'Techniek/Riders')+' · nog geen regel in de app':'regel in de app'+(it.bron?' · bron: '+esc(it.bron):''))+(n?' · '+esc(n):'')+'</div></div>'+
    '<div class="ntk-acties"><span class="ntk-kies"><select class="ntk-vs" aria-label="Voorstelling">'+opties(it.voorstel)+'</select></span>'+(it.voorstel?'<span class="pill ntk-gok" title="Beste gok op basis van datum en titel in de bestandsnaam">gok</span>':'')+
    '<button type="button" class="btn small" data-ntk-koppel>Koppelen</button><button type="button" class="btn ghost small" data-ntk-negeer title="Markeer als afgehandeld zonder te koppelen. Er wordt niets verwijderd.">Geen voorstelling / negeren</button></div></div>';
}
function badges(){
  var n=S.ntk;
  if(!n&&mag()){var l=regelsLokaal(S.L);n={totaal:l.length}}
  var t=n?String(n.totaal):'';
  document.querySelectorAll('.ntk-badge').forEach(function(b){b.textContent=t;b.hidden=!n||!n.totaal});
  var tab=document.querySelector('[data-bt="riders"]');if(tab&&mag()){var tb=tab.querySelector('.ntk-badge');if(!tb){tb=document.createElement('span');tb.className='nav-badge ntk-badge';tab.appendChild(tb)}tb.textContent=t;tb.hidden=!n||!n.totaal}
}
function teken(el){
  var box=$('#ntk-in',el);if(!box)return;var n=S.ntk||{items:[]},items=n.items||[];
  var m=n.driveLaden?'Drive wordt bekeken (Techniek/Riders en Niet-gekoppeld)…':n.driveFout?'De Drive-mappen konden niet worden bekeken: '+esc(n.driveFout):n.driveGeladen?'Inclusief losse bestanden in Drive (Techniek/Riders en Niet-gekoppeld).':'';
  box.innerHTML=(m?'<p class="tiny muted">'+m+'</p>':'')+(items.length?items.map(rij).join(''):(n.driveLaden?'':'<p class="muted">Niets te koppelen.</p>'));
  badges();
  /* v1.48.29: zoekveld per keuzelijst en de volledige lijst met voorstellingen ophalen */
  box.querySelectorAll('.ntk-rij').forEach(function(r){
    var sel=r.querySelector('.ntk-vs'),kies=r.querySelector('.ntk-kies');
    if(sel&&kies&&X.koppelVsZoekVeld&&!kies.querySelector('.vs-zoek'))kies.insertBefore(X.koppelVsZoekVeld(sel),sel);
  });
  if(X.koppelVsLaad&&items.length)X.koppelVsLaad(function(){
    if(!document.body.contains(box))return;
    box.querySelectorAll('.ntk-rij').forEach(function(r){var sel=r.querySelector('.ntk-vs');if(!sel||sel.disabled)return;
      var zoek=sel.dataset.zoek||'',zw=sel.previousElementSibling&&sel.previousElementSibling.classList.contains('vs-zoek')?sel.previousElementSibling.value:'';
      sel.dataset.zoek=zw||zoek;X.koppelVsVulSelect(sel,'Kies een voorstelling…',true)});
  });
  box.querySelectorAll('.ntk-rij').forEach(function(r){
    var it=items[Number(r.dataset.ntk)],sel=r.querySelector('.ntk-vs');
    function doe(negeren){
      if(!negeren&&!sel.value){toast('Kies eerst een voorstelling.');return}
      if(negeren&&!confirm('Dit bestand als afgehandeld markeren zonder het aan een voorstelling te koppelen?\n\nEr wordt niets verwijderd of verplaatst.'))return;
      var kn=r.querySelectorAll('button,select');kn.forEach(function(x){x.disabled=true});
      var pl={voorstellingId:negeren?'':sel.value,negeren:negeren};
      if(it.bijlageId)pl.bijlageId=it.bijlageId;else pl.driveBestandId=it.driveBestandId;
      API('koppelNogTeKoppelen',pl).then(function(res){
        S.ntk.items=items.filter(function(x){return x!==it});S.ntk.totaal=S.ntk.items.length;
        if(res&&res.item)lokaal(res.item);
        if(!negeren&&res&&res.item&&res.item.voorstellingId&&X.analyseNa)X.analyseNa([res.item.id]);
        toast(negeren?'Gemarkeerd als afgehandeld. Er is niets verwijderd.':'Gekoppeld.');
        teken(el);
      }).catch(function(e){kn.forEach(function(x){x.disabled=false});fail(e)});
    }
    r.querySelector('[data-ntk-koppel]').onclick=function(){doe(false)};
    r.querySelector('[data-ntk-negeer]').onclick=function(){doe(true)};
  });
}
function lokaal(item){
  function zet(arr){if(!Array.isArray(arr))return;var i=-1;arr.forEach(function(b,k){if(b.id===item.id)i=k});if(i>=0)arr[i]=Object.assign({},arr[i],item);else arr.push(item)}
  if(S.boot){zet(S.boot.bijlagen);if(S.boot.beheer)zet(S.boot.beheer.bijlagen)}
  if(S.L&&(!S.boot||S.L!==S.boot.beheer))zet(S.L.bijlagen);
  try{schrijfStore(S.boot)}catch(e){}
  memWis(['rooster|','roostersig|','beheer'],'');
}
function haal(drive){return API('getNogTeKoppelen',{drive:!!drive})}
function zet(r){S.ntk={items:r.items||[],totaal:(r.items||[]).length,driveGeladen:!!(r.drive&&r.drive.ok),driveLaden:false,driveFout:r.drive&&!r.drive.ok?r.drive.fout:''}}
window.PP_NTK={
  sectieHtml:function(){return mag()?'<details class="card ntk" id="ntk" style="grid-column:1/-1"><summary><b>Nog te koppelen</b> <span class="pill warn ntk-badge" hidden></span><span class="tiny"> Bestanden die nog niet aan een voorstelling hangen. Open om ze te koppelen.</span></summary><div id="ntk-in"><p class="muted">'+laadSkelet()+'</p></div></details>':''},
  open:function(el){
    if(!mag())return;
    var d=$('#ntk',el);
    if(!d){return} /* ander Beheer-tabblad: telling opnieuw bij het volgende bezoek */
    function laad(){
      if(d.dataset.geladen)return;d.dataset.geladen='1';
      var l=regelsLokaal(S.L);S.ntk={items:l,totaal:l.length,driveGeladen:false,driveLaden:true};teken(el);
      haal(true).then(function(r){zet(r);teken(el)}).catch(function(e){S.ntk.driveLaden=false;S.ntk.driveFout=(e&&e.message)||'onbekende fout';teken(el)});
    }
    d.addEventListener('toggle',function(){if(d.open)laad()});
    if(d.open)laad();
    badges();
  }
};
})();
