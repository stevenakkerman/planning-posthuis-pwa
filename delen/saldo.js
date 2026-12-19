
/* v1.48.56: saldo-overzicht en correctie bij Mijn gegevens (lazy deel 'saldo'). */
function saldoVeld(id,label,extra){var d=id.indexOf('datum')>0;return '<div class="field"><label>'+label+'</label><input type="'+(d?'date':'text')+'" id="'+id+'"'+(d?' value="'+esc(extra)+'"':' inputmode="decimal" style="width:8em" placeholder="'+(extra||'')+'"')+'></div>'}
function corrTabelHtml(rows,leeg){return rows?'<div class="table-wrap"><table class="data"><thead><tr><th>Datum</th><th>Uren</th><th>Reden</th><th>Status</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<p class="muted">'+leeg+'</p>'}
function statusTd(x){return (x.status==='wacht'?'<span class="pill warn">wacht op bevestiging</span> <span class="tiny">telt nog niet mee</span>':x.status==='afgewezen'?'<span class="pill">afgewezen</span> <span class="tiny">telt niet mee</span>':x.status==='bevestigd'?'<span class="tiny">bevestigd'+(x.bevestigdDoorNaam?' door '+esc(x.bevestigdDoorNaam):'')+'</span>':'')}
function knoppenTd(x,c){return (c.magBevestigen&&x.status==='wacht'?'<button class="btn small" data-tc-ok="'+esc(x.id)+'">Bevestigen</button> <button class="btn ghost small" data-tc-af="'+esc(x.id)+'">Afwijzen</button> ':'')+'<button class="btn ghost small" data-tc-del="'+esc(x.id)+'">Verwijderen</button>'}
function tvtCorrHtml(a){
var c=a.tvtCorrectie;if(!c)return '';
var rows=(c.items||[]).map(function(x){return '<tr><td>'+esc(String(x.datum).split('-').reverse().join('-'))+'</td><td>'+(Number(x.uren)>0?'+':'')+Number(x.uren).toFixed(2)+' u</td><td>'+esc(x.reden)+'</td><td>'+statusTd(x)+'</td><td>'+knoppenTd(x,c)+'</td></tr>'}).join('');
var vandaag=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
return '<section class="card" style="margin-bottom:12px" id="tc-tvt"><h2>Saldo Tijd voor Tijd</h2><p class="tiny muted">Beginsaldo of correctie t.o.v. AFAS. Alleen zichtbaar en te wijzigen door jou en Hoofd techniek. Telt meteen mee in het tijd-voor-tijd saldo; vul een min-bedrag in om af te trekken.</p>'+
'<div id="tc-tvt-saldo">'+tvtSaldoOverzichtHtml(c.tvt)+'</div>'+
corrTabelHtml(rows,'Nog geen correcties.')+
'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px">'+saldoVeld('tc-datum','Datum',vandaag)+saldoVeld('tc-afas','Saldo volgens AFAS','uit AFAS')+'<span class="tiny">kolom “Saldo in uren” bij Tijd voor tijd</span>'+saldoVeld('tc-uren','Uren (± bijv. 12,5 of -2)')+'<span class="tiny" id="tc-afas-uitleg"></span><div class="field" style="flex:1;min-width:14em"><label>Reden</label><input type="text" id="tc-reden" placeholder="Beginsaldo/correctie t.o.v. AFAS"></div><div class="field"><label>&nbsp;</label><button class="btn small" id="tc-save">Opslaan</button></div></div></section>'+
vakantieCorrHtml(c,vandaag);
}
function saldoU(n){return fmtNl(Number(n||0),2)}
function zomerDatum(d){return String(d||'').split('-').reverse().join('-')}
function zomerTvtUitlegHtml(t){
var delen=((t&&t.zomerDelen)||[]).filter(function(z){return z&&z.uren>0});if(!delen.length)return '';
return delen.map(function(z){return '<p class="tiny muted" style="margin:-4px 0 8px"><b>Zomersluiting '+esc(z.jaar)+'</b> ('+zomerDatum(z.van)+' t/m '+zomerDatum(z.tot)+'): '+saldoU(z.uren)+' u (contract ÷ 5 per werkdag). Daarvan '+saldoU(z.uitVakantie)+' u uit het vakantieverlof'+(z.uitTvt?' en <b>'+saldoU(z.uitTvt)+' u van het tijd-voor-tijd-saldo</b> (het deel boven het vakantieverlof)':' en niets van het tijd-voor-tijd-saldo')+'. Alleen sluitingsdagen tot en met de peildatum tellen mee.</p>'}).join('');
}
function tvtSaldoOverzichtHtml(t){
if(!t)return '';
var d=String(t.peildatum||'').split('-').reverse().join('-');
return '<div class="table-wrap" style="margin:6px 0 10px"><table class="data saldo-overzicht"><thead><tr><th>Jaar</th><th>Soort</th><th>Begin</th><th>Corr.</th><th>Opgebouwd</th><th>Opgenomen</th><th>Saldo in uren</th><th>Saldo op</th></tr></thead><tbody><tr><td>'+esc(t.jaar)+'</td><td>Tijd voor tijd</td><td>'+saldoU(t.begin)+'</td><td>'+saldoU(t.correcties)+'</td><td>'+saldoU(t.opgebouwd)+'<div class="tiny">meeruren '+saldoU(t.meeruren)+' · overwerk-TvT '+saldoU(t.overwerkTvt)+(Number(t.plusTvt)?' · plus-TvT '+saldoU(t.plusTvt):'')+'</div></td><td>'+saldoU(t.opgenomen)+'<div class="tiny">tekort t.o.v. contract</div>'+(Number(t.zomerTvt)?'<div class="tiny">zomersluiting −'+saldoU(t.zomerTvt)+'</div>':'')+'</td><td><b>'+saldoU(t.saldo)+'</b></td><td>'+esc(d)+'</td></tr></tbody></table></div>'+
'<p class="tiny muted" style="margin:-4px 0 8px">Saldo volgens de app op de datum van de correctie. Vergelijk “Saldo in uren” met AFAS (Mijn verlof → Verlofsaldi, Tijd voor tijd).</p>'+zomerTvtUitlegHtml(t);
}
function vakantieSaldoOverzichtHtml(v){
if(!v)return '';
var per=(v.periodes||[]).filter(function(x){return x.contract!=null});
var perTxt=per.length>1?' ('+per.map(function(x){return esc(String(x.van).split('-').reverse().join('-').slice(0,5))+'–'+esc(String(x.tot).split('-').reverse().join('-').slice(0,5))+': '+saldoU(x.contract)+' u/week'}).join(', ')+')':'';
var opg=(v.opgenomenPeriodes||[]).map(function(x){return esc(String(x.van).split('-').reverse().join('-'))+' t/m '+esc(String(x.tot).split('-').reverse().join('-'))}).join(', ');
return '<div class="table-wrap" style="margin:6px 0 10px"><table class="data saldo-overzicht"><thead><tr><th>Jaar</th><th>Soort</th><th>Perioderecht</th><th>Begin</th><th>Corr.</th><th>Opgenomen</th><th>Saldo in uren</th></tr></thead><tbody><tr><td>'+esc(v.jaar)+'</td><td>Vakantieverlof</td><td>'+saldoU(v.perioderecht)+perTxt+(v.bovenwettelijk!=null?'<div class="tiny">wettelijk '+saldoU(v.wettelijk)+' + bovenwettelijk '+saldoU(v.bovenwettelijk)+'</div>':'')+'</td><td>'+saldoU(v.perioderecht)+'</td><td>'+saldoU(v.correcties)+'</td><td>'+(v.zomersluiting?'<span title="Zomersluiting">'+saldoU(v.zomersluiting.uitVakantie)+'</span><div class="tiny">zomersluiting</div>':'<span class="muted">niet geteld</span>')+'</td><td><b>'+saldoU(v.saldo)+'</b><div class="tiny">'+(v.zomersluiting?'na zomersluiting; andere opgenomen vakantie niet afgetrokken':'zonder opgenomen vakantie')+'</div></td></tr></tbody></table></div>'+
'<p class="tiny muted" style="margin:-4px 0 8px">Perioderecht = wettelijk (contracturen per week ÷ 36 × 144) + bovenwettelijk (1,6 × contracturen per week per jaar), naar rato als het contract in het jaar wijzigt.'+(v.dagenContractOnbekend?' Voor '+v.dagenContractOnbekend+' dag(en) van dit jaar is het contract niet bekend; die dagen tellen niet mee in het recht.':'')+' Opgenomen vakantie wordt nog niet van dit saldo afgetrokken.'+(v.zomersluiting?' De zomersluiting ('+zomerDatum(v.zomersluiting.van)+' t/m '+zomerDatum(v.zomersluiting.tot)+') kost '+saldoU(v.zomersluiting.uren)+' u: '+saldoU(v.zomersluiting.uitVakantie)+' u komt uit dit vakantieverlof'+(v.zomersluiting.uitTvt?', en '+saldoU(v.zomersluiting.uitTvt)+' u (het deel boven het vakantieverlof) gaat van het tijd-voor-tijd-saldo af':'')+'.':'')+(opg?' Wel als vakantie aangevraagd en goedgekeurd: '+opg+'.':'')+'</p>';
}
function vakantieCorrHtml(c,vandaag){
var v=c.vakantie;if(!v)return '';
var rows=(c.vakantieItems||[]).map(function(x){return '<tr><td>'+esc(String(x.datum).split('-').reverse().join('-'))+'</td><td>'+(Number(x.uren)>0?'+':'')+Number(x.uren).toFixed(2)+' u</td><td>'+esc(x.reden)+'</td><td>'+statusTd(x)+'</td><td>'+knoppenTd(x,c)+'</td></tr>'}).join('');
return '<section class="card" style="margin-bottom:12px" id="tc-vak"><h2>Saldo Vakantieverlof</h2><p class="tiny muted">Correctie t.o.v. AFAS. Alleen zichtbaar en te wijzigen door jou en Hoofd techniek; telt meteen mee. Verandert het tijd-voor-tijd-saldo niet.</p>'+
'<div id="tc-vak-saldo">'+vakantieSaldoOverzichtHtml(v)+'</div>'+
corrTabelHtml(rows,'Nog geen vakantiecorrecties.')+
'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px">'+saldoVeld('vc-datum','Datum',vandaag)+saldoVeld('vc-afas','Saldo volgens AFAS','uit AFAS')+'<span class="tiny">kolom “Saldo in uren” bij Vakantieverlof</span>'+saldoVeld('vc-uren','Uren (± bijv. 12,5 of -2)')+'<span class="tiny" id="vc-afas-uitleg"></span><div class="field" style="flex:1;min-width:14em"><label>Reden</label><input type="text" id="vc-reden" placeholder="Correctie vakantieverlof t.o.v. AFAS"></div><div class="field"><label>&nbsp;</label><button class="btn small" id="vc-save">Opslaan</button></div></div></section>';
}
function tvtCorrWire(root,persoonId,r){
var tcStand={tvt:(r.tvtCorrectie&&r.tvtCorrectie.tvt)||null,vak:(r.tvtCorrectie&&r.tvtCorrectie.vakantie)||null};
function tcGetal(v){v=String(v==null?'':v).trim().replace(',','.');if(!v||!/^[+-]?\d*(\.\d+)?$/.test(v)||!/\d/.test(v))return null;return Number(v)}
function tcBereken(soort){
var pfx=soort==='vak'?'#vc-':'#tc-';var af=$('#tc-afas'.replace('#tc-',pfx),root),ur=$(pfx+'uren',root),uit=$(pfx+'afas-uitleg',root);if(!af||!ur)return;
var a=tcGetal(af.value);var st=soort==='vak'?tcStand.vak:tcStand.tvt;
if(a==null||!st){if(uit)uit.textContent='';return}
var app=Number(st.saldo||0);var corr=Math.round((a-app)*100)/100;
ur.value=(corr>0?'+':'')+corr.toFixed(2).replace('.',',');
if(uit)uit.textContent='AFAS '+fmtNl(a)+' − app '+fmtNl(app)+' = '+(corr>0?'+':'')+fmtNl(corr);
}
function tcDatumWissel(soort){
var pfx=soort==='vak'?'#vc-':'#tc-';var d=$(pfx+'datum',root);if(!d||!d.value)return;
API('getTvtSaldoOp',{persoonId:persoonId,datum:d.value}).then(function(x){
tcStand.tvt=x.tvt;tcStand.vak=x.vakantie;
var a1=$('#tc-tvt-saldo',root);if(a1)a1.innerHTML=tvtSaldoOverzichtHtml(x.tvt);
var a2=$('#tc-vak-saldo',root);if(a2)a2.innerHTML=vakantieSaldoOverzichtHtml(x.vakantie);
tcBereken('tvt');tcBereken('vak');
}).catch(fail);
}
[['tvt','#tc-'],['vak','#vc-']].forEach(function(q){var af=$(q[1]+'afas',root);if(af){af.oninput=function(){tcBereken(q[0])}}var d=$(q[1]+'datum',root);if(d){d.onchange=function(){tcDatumWissel(q[0])}}});
var vcs=$('#vc-save',root);if(vcs)vcs.onclick=function(){correctieAchtergrond(root,persoonId,{persoonId:persoonId,soort:'vakantie',datum:$('#vc-datum',root).value,uren:$('#vc-uren',root).value,reden:$('#vc-reden',root).value||'Correctie vakantieverlof t.o.v. AFAS'},'#vc-',true)};
}
window.tvtCorrHtml=tvtCorrHtml;
window.tvtCorrWire=tvtCorrWire;
window.PP_SALDO=true;
