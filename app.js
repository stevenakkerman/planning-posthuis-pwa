
window.PP_VERSION='1.48.86';
(function(){
'use strict';
var APP_VERSION=window.PP_VERSION||'1.20';
var S={token:localStorage.getItem('pp_token')||'',boot:null,view:'vandaag',weekStart:null,online:navigator.onLine,roosterGen:0};
var Q=(function(){try{return JSON.parse(localStorage.getItem('pp_queue')||'[]')||[]}catch(e){return[]}}());
(function(){var u=localStorage.getItem('pp_uid')||'';Q=Q.filter(function(it){return it&&it.action});Q.forEach(function(it){if(!it.uid)it.uid=u;it.tries=it.tries||0});}());
var QF=(function(){try{return JSON.parse(localStorage.getItem('pp_queue_fout')||'[]')||[]}catch(e){return[]}}());
function bewaarQ(){try{localStorage.setItem('pp_queue',JSON.stringify(Q));localStorage.setItem('pp_queue_fout',JSON.stringify(QF))}catch(e){}}
var Q_VERLOOP_MS=14*86400000;
function qVerloop(){var grens=Date.now()-Q_VERLOOP_MS,n=0;function oud(it){var t=Number(it&&it.t)||0;return t>0&&t<grens}
Q=Q.filter(function(it){if(oud(it)){n++;return false}return true});QF=QF.filter(function(it){if(oud(it)){n++;return false}return true});
if(n){bewaarQ();try{localStorage.setItem('pp_q_verlopen',String((Number(localStorage.getItem('pp_q_verlopen'))||0)+n))}catch(e){}}return n}
qVerloop();
function qVerlopenBanner(){var n=0;try{n=Number(localStorage.getItem('pp_q_verlopen'))||0}catch(e){}if(!n)return '';
return '<div class="banner warn" id="qverlopen" style="margin:0;border-radius:0">'+n+' offline wijziging'+(n===1?' was':'en waren')+' ouder dan 14 dagen en '+(n===1?'is':'zijn')+' niet verstuurd. Voer '+(n===1?'die':'ze')+' zo nodig opnieuw in. <button class="btn ghost small" id="qverlopen-ok">OK</button></div>'}
function wireQVerlopen(){var b=document.getElementById('qverlopen-ok');if(b)b.onclick=function(){try{localStorage.removeItem('pp_q_verlopen')}catch(e){}var x=document.getElementById('qverlopen');if(x)x.remove()}}
var QUEUEABLE={saveUren:1,setBeschikbaarheid:1,meldStoring:1,saveOverdracht:1,saveEvaluatie:1,markAfas:1,markAfasBulk:1,aanvraag:1};
var $=function(s,r){return (r||document).querySelector(s)};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function pad(n){return(n<10?'0':'')+n}
function ymd(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function pd(s){var p=String(s).split('-');return new Date(+p[0],+p[1]-1,+p[2])}
function add(d,n){var x=new Date(d);x.setDate(x.getDate()+n);return x}
var DAG=['zo','ma','di','wo','do','vr','za'],DAGL=['zondag','maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag'],MND=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'],MNDL=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
function nlDate(s){var d=pd(s);return DAGL[d.getDay()]+' '+d.getDate()+' '+MNDL[d.getMonth()]}
function shortDate(s){var d=pd(s);return DAG[d.getDay()]+' '+d.getDate()+' '+MND[d.getMonth()]}
var SOORTEN={voorstelling:'Voorstelling',vergadering:'Vergadering',onderhoud:'Onderhoud',kantoor:'Kantoor',overig:'Overig',bouw:'Bouw',repetitie:'Repetitie',afbouw:'Afbouw',keuring:'Keuring / test',overleg:'Team / overleg',scholing:'Scholing / opleiding'};
var ROLLEN=['techniek','TL','FOH','licht','geluid','toneel','trekkenwand','video','stagehand','kantoor','klussen'];// v1.48.54: + kantoor, klussen
function soortKeuzeVan(v){return (v&& (v.soortIngesteld||v.soort))||'voorstelling'}
function soortSelect(gekozen){
gekozen=gekozen||'voorstelling';
var hoofd=['voorstelling','vergadering','onderhoud','kantoor','overig'], extra=['bouw','repetitie','afbouw','keuring','overleg','scholing'];
function opts(keys){return keys.map(function(k){return'<option value="'+k+'"'+(gekozen===k?' selected':'')+'>'+esc(SOORTEN[k]||k)+'</option>'}).join('')}
return '<select name="soort" required aria-label="Soort"><optgroup label="Type">'+opts(hoofd)+'</optgroup><optgroup label="Techniek">'+opts(extra)+'</optgroup></select>';
}
function soortPill(s,opts){s=s||'voorstelling';if(!(opts&&opts.altijd)&&s==='voorstelling')return '';return'<span class="pill soort s-'+esc(s)+'">'+esc(SOORTEN[s]||s)+'</span>'}
function normTijdInfo(s){
if(s==null)return {ok:false,tijd:''};
var t=String(s).trim();
if(!t)return {ok:false,tijd:''};
var x=t.toLowerCase().replace(/\s+/g,'');
var ap='';
var ma=x.match(/^(.*?)(a\.?m\.?|p\.?m\.?)$/);
if(ma&&ma[1]){x=ma[1];ap=ma[2].charAt(0)}
var h=null,mi=0,m;
if((m=x.match(/^(\d{1,2})$/))){h=+m[1];if(h===24)return {ok:false,tijd:t}}
else if((m=x.match(/^(\d)(\d{2})$/))){h=+m[1];mi=+m[2]}
else if((m=x.match(/^(\d{2})(\d{2})$/))){h=+m[1];mi=+m[2]}
else if((m=x.match(/^(\d{1,2})(?:(?:[:.,\u2019](\d{2}))|(?:[uh](\d{2})?))(?:[:.](\d{2}))?$/))){h=+m[1];mi=+(m[2]||m[3]||0)}
if(h==null)return {ok:false,tijd:t};
if(ap==='p'&&h<12)h+=12;if(ap==='a'&&h===12)h=0;
if(mi>59)return {ok:false,tijd:t};
var p2=function(n){return (n<10?'0':'')+n};
if(h===24)return mi===0&&!ap?{ok:true,tijd:'24:00'}:{ok:false,tijd:t};
if(h>23)return {ok:false,tijd:t};
return {ok:true,tijd:p2(h)+':'+p2(mi)};
}
function normTijd(s){return normTijdInfo(s).tijd}
function tijdVeld(name,value,opts){opts=opts||{};var v=normTijd(value||'');return'<input type="text" inputmode="numeric" name="'+name+'" class="tijd-24"'+(opts.required?' required':'')+' placeholder="09:00" maxlength="8" title="24-uurs tijd, bijvoorbeeld 17:30. Je mag ook 1730, 930, 17, 17.30 of 17u30 typen; de app maakt er 17:30 van." value="'+esc(v)+'">'}
function overNacht(start,eind){start=normTijd(start)||start;eind=normTijd(eind)||eind;if(!start||!eind)return false;var a=String(start).split(':'),b=String(eind).split(':');if(a.length<2||b.length<2)return false;return (+b[0]*60+(+b[1]))<=(+a[0]*60+(+a[1]))}
function tijdTxt(start,eind){start=esc(normTijd(start)||start||'');eind=esc(normTijd(eind)||eind||'');if(!start&&!eind)return '';if(!start||!eind)return start||eind||'';return start+'–'+eind+(overNacht(start,eind)?' (+1 dag)':'')}
function blokTxt(d){var bl=d.blokkenLijst&&d.blokkenLijst.length?d.blokkenLijst:[{start:d.start,eind:d.eind}];return bl.map(function(x){return tijdTxt(x.start,x.eind)}).join(' · ')}
function blokkenTekstTxt(tekst,start,eind){if(tekst&&String(tekst).indexOf(',')>-1){return String(tekst).split(/,\s*/).map(function(p){var x=p.split(/\s*[-–—]\s*/);return x.length===2?tijdTxt(x[0].trim(),x[1].trim()):esc(p).replace(/-/g,'–')}).join(' · ')}return tijdTxt(start,eind)}
function maandStatus(ym){return(S.boot.roosterMaanden||[]).filter(function(r){return r.maand===ym})[0]}
function maandPill(ym){var r=maandStatus(ym);var p=ym.split('-');if(!r)return'';return'<span class="pill '+(r.status==='definitief'?'ok':'warn')+'" title="'+esc(r.opmerking||'')+'">'+(MNDL[+p[1]-1]||ym)+' '+p[0]+': '+esc(r.status)+' · versie '+esc(r.versie)+'</span>'}
function rolSelect(gekozen){gekozen=gekozen||'techniek';var l=ROLLEN.slice();if(gekozen&&l.indexOf(gekozen)<0)l.push(gekozen);return'<select name="rol" aria-label="Rol">'+l.map(function(k){return'<option value="'+esc(k)+'"'+(gekozen===k?' selected':'')+'>'+esc(k)+'</option>'}).join('')+'</select>'}
function rolZet(sel,w){w=w||'techniek';var h=false;for(var i=0;i<sel.options.length;i++)if(sel.options[i].value===w)h=true;if(!h){var o=document.createElement('option');o.value=w;o.textContent=w;sel.appendChild(o)}sel.value=w}
function datalistRollen(){return'<datalist id="rollen">'+ROLLEN.map(function(r){return'<option value="'+esc(r)+'">'}).join('')+'</datalist>'}
var CRCT=null;
function crc32(u8){if(!CRCT){CRCT=[];for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;CRCT[n]=c>>>0}}var c2=0xFFFFFFFF;for(var i=0;i<u8.length;i++)c2=CRCT[(c2^u8[i])&255]^(c2>>>8);return(c2^0xFFFFFFFF)>>>0}
function zipBlob(files){
var enc=new TextEncoder(),parts=[],central=[],off=0,d=new Date();
var dt=((d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1))&0xFFFF,dd=(((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate())&0xFFFF;
function u16(v){return[v&255,(v>>8)&255]}function u32(v){return[v&255,(v>>8)&255,(v>>16)&255,(v>>>24)&255]}
Object.keys(files).forEach(function(name){
var nb=enc.encode(name),data=enc.encode('\ufeff'+files[name]),crc=crc32(data);
var lh=[].concat(u32(0x04034b50),u16(20),u16(0x0800),u16(0),u16(dt),u16(dd),u32(crc),u32(data.length),u32(data.length),u16(nb.length),u16(0));
parts.push(new Uint8Array(lh),nb,data);central.push({nb:nb,crc:crc,len:data.length,off:off});off+=lh.length+nb.length+data.length});
var csize=0;
central.forEach(function(c){var h=[].concat(u32(0x02014b50),u16(20),u16(20),u16(0x0800),u16(0),u16(dt),u16(dd),u32(c.crc),u32(c.len),u32(c.len),u16(c.nb.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(c.off));parts.push(new Uint8Array(h),c.nb);csize+=h.length+c.nb.length});
parts.push(new Uint8Array([].concat(u32(0x06054b50),u16(0),u16(0),u16(central.length),u16(central.length),u32(csize),u32(off),u16(0))));
return new Blob(parts,{type:'application/zip'})}
function downloadBlob(name,blob){
if(!blob) throw new Error('Geen bestand om te downloaden.');
var url=URL.createObjectURL(blob);
var a=document.createElement('a');
a.href=url;a.download=name;a.rel='noopener';a.style.display='none';
document.body.appendChild(a);
a.click();
setTimeout(function(){a.remove();URL.revokeObjectURL(url)},60000);
return url}
function base64Blob(b64,mime){
var bin=atob(String(b64||''));
var bytes=new Uint8Array(bin.length);
for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
return new Blob([bytes],{type:mime||'application/octet-stream'})}
function toonDownloadLink(name,blob){
var box=$('#bk-link');if(!box||!blob)return;
var url=URL.createObjectURL(blob);
box.innerHTML='Als de download niet vanzelf start: <a download="'+esc(name)+'" href="'+url+'" target="_blank" rel="noopener">klik hier om '+esc(name)+' op te slaan</a>.';}
function apiTimeout(p,ms,msg){
var t;
var q=new Promise(function(_,rej){t=setTimeout(function(){rej(new Error(msg||'Dit duurde te lang. Probeer het opnieuw.'))},ms||25000)});
return Promise.race([p.then(function(v){clearTimeout(t);return v},function(e){clearTimeout(t);throw e}),q])}
function today(){return ymd(new Date(window.PP_NOW||Date.now()))}
function isYm(v){return /^\d{4}-(0[1-9]|1[0-2])$/.test(String(v||''))}
function ymVerschuif(ym,n){var p=String(ym).split('-').map(Number);var d=new Date(p[0],p[1]-1+(n||0),1);return d.getFullYear()+'-'+pad(d.getMonth()+1)}
function afasMaandLabel(periode){var p=String(periode||'').split('-');var m=+p[1];return (MNDL[m-1]||periode)+' '+(p[0]||'')}
function toeslagUrenTekst(map,volgorde){
volgorde=volgorde||['25','50','75','100'];
if(!map)return '';
var delen=[];
volgorde.forEach(function(k){
var n=Number(map[k]!=null?map[k]:map['ow'+k]);
if(n>0)delen.push(n.toFixed(2).replace('.',',')+' u à '+k+'%');
});
return delen.join(', ');
}
function afasStandaardMaand(){
var nu=today(),cur=nu.slice(0,7),dag=+nu.slice(8,10);
if(dag>=1&&dag<=10){
var vorige=ymVerschuif(cur,-1);
var maanden=(S.boot&&S.boot.afas&&S.boot.afas.achterstand&&S.boot.afas.achterstand.maanden)||[];
for(var i=0;i<maanden.length;i++){if(maanden[i].periode===vorige&&maanden[i].aantal)return vorige}
}
return cur;
}
function periodeKeuzeHtml(opts){
opts=opts||{};
var id=opts.id,nu=today().slice(0,7),gek=isYm(opts.value)?opts.value:nu;
var toekomst=opts.toekomst||0,terug=opts.terug==null?12:opts.terug;
var inLijst=false,html='',i;
function opt(ym){if(ym===gek)inLijst=true;return '<option value="'+esc(ym)+'"'+(ym===gek?' selected':'')+'>'+esc(afasMaandLabel(ym))+'</option>'}
html+=opt(nu);
for(i=1;i<=toekomst;i++)html+=opt(ymVerschuif(nu,i));
for(i=1;i<=terug;i++)html+=opt(ymVerschuif(nu,-i));
html+='<option value="__ander__"'+(inLijst?'':' selected')+'>Andere periode…</option>';
return '<div class="periode-keuze"><select id="'+esc(id)+'-sel" aria-label="'+esc(opts.label||'Periode')+'">'+html+'</select>'+
'<input type="month" id="'+esc(id)+'"'+(opts.name?' name="'+esc(opts.name)+'"':'')+(opts.required?' required':'')+
' value="'+esc(gek)+'"'+(inLijst?' hidden':'')+'></div>';
}
function wirePeriodeKeuze(id,onChange){
var sel=$('#'+id+'-sel'),inp=$('#'+id);
if(!sel||!inp)return;
function toonAnder(aan){if(aan)inp.removeAttribute('hidden');else inp.setAttribute('hidden','')}
sel.onchange=function(){
if(sel.value==='__ander__'){toonAnder(true);try{inp.focus()}catch(e){}}
else{toonAnder(false);inp.value=sel.value;if(onChange)onChange(inp.value)}
};
inp.onchange=function(){if(!isYm(inp.value))return;if(onChange)onChange(inp.value)};
}
function toast(m){var t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},3200)}
var PPB={n:0,actief:null,inVlucht:{},mg:0};
function ppBezigIn(c){var a=document.activeElement;return !!(a&&c.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&c.querySelector('.pp-oud')===null&&c.innerHTML.length>0&&a.value!==a.defaultValue)}
function laadSkelet(){return '<span class="pp-skelet" role="status"><span class="sr-only">Laden…</span><span class="pp-skel-regel"></span><span class="pp-skel-regel"></span><span class="pp-skel-regel kort"></span></span>'}
function ppVoortgang(){
var b=document.getElementById('pp-voortgang');
if(!b&&document.body){b=document.createElement('div');b.id='pp-voortgang';b.className='pp-voortgang';b.setAttribute('aria-hidden','true');b.innerHTML='<span></span>';document.body.appendChild(b)}
if(b)b.classList.toggle('aan',PPB.n>0);
if(document.body){if(PPB.n>0)document.body.setAttribute('aria-busy','true');else document.body.removeAttribute('aria-busy')}
}
function ppStatus(t){var s=document.getElementById('pp-status');if(!s&&document.body){s=document.createElement('div');s.id='pp-status';s.className='sr-only';s.setAttribute('role','status');s.setAttribute('aria-live','polite');document.body.appendChild(s)}if(s)s.textContent=t||''}
function bezigLabel(el){
var a=el&&el.getAttribute&&el.getAttribute('data-bezig');if(a)return a;
var t=String((el&&(el.textContent||el.value))||'').trim().toLowerCase();
var L=[[/^inlog/,'Bezig met inloggen…'],[/activeren|account/,'Account activeren…'],[/resetlink|stuur|verstu|verzend|meld/,'Versturen…'],[/opslaan|bewaar|toevoegen|wijzig/,'Opslaan…'],[/verwijder|wis/,'Verwijderen…'],[/goedkeur|afwijz|keur|akkoord|claim/,'Verwerken…'],[/terugzet|herstel/,'Terugzetten…'],[/back-up|download|export|zip|csv|json/,'Bezig met maken…'],[/vink|afas/,'Opslaan…'],[/publiceer|toepassen|overnemen/,'Verwerken…'],[/analyse|controle|sync|ophalen|zoek/,'Bezig…']];
for(var i=0;i<L.length;i++)if(L[i][0].test(t))return L[i][1];
return 'Bezig…';
}
function knopBezig(el,label){
if(!el||!el.setAttribute)return function(){};
var n=Number(el.getAttribute('data-pp-bezig')||0);
var f=el.form||(el.closest&&el.closest('form'));
if(!n){
label=label||bezigLabel(el);
el._ppHtml=el.innerHTML;el._ppDis=!!el.disabled;
var w=el.offsetWidth,h=el.offsetHeight;if(w)el.style.minWidth=w+'px';if(h)el.style.minHeight=h+'px';
el.disabled=true;el.setAttribute('aria-busy','true');el.classList.add('is-bezig');
if(el.tagName==='INPUT'){el._ppVal=el.value;el.value=label}
else el.innerHTML='<span class="pp-spinner" aria-hidden="true"></span><span class="pp-bezig-label">'+esc(label)+'</span>';
if(f)f.setAttribute('data-pp-bezig','1');
ppStatus(label);
}
el.setAttribute('data-pp-bezig',String(n+1));
var klaar=false;
return function(){
if(klaar)return;klaar=true;
var k=Number(el.getAttribute('data-pp-bezig')||1)-1;
if(k>0){el.setAttribute('data-pp-bezig',String(k));return}
el.removeAttribute('data-pp-bezig');el.removeAttribute('aria-busy');el.classList.remove('is-bezig');
if(el.tagName==='INPUT')el.value=el._ppVal;else if(el._ppHtml!=null)el.innerHTML=el._ppHtml;
el.disabled=el._ppDis;el.style.minWidth='';el.style.minHeight='';
if(f)f.removeAttribute('data-pp-bezig');
ppStatus('');
};
}
function ppZetActief(el,bron){PPB.actief={el:el,bron:bron};setTimeout(function(){if(PPB.actief&&PPB.actief.el===el)PPB.actief=null},0)}
if(typeof document!=='undefined'&&document.addEventListener){
document.addEventListener('click',function(e){
var el=e.target&&e.target.closest&&e.target.closest('button,input[type=submit],a.btn');
if(!el)return;
if(el.getAttribute('data-pp-bezig')){e.preventDefault();e.stopImmediatePropagation();return}
ppZetActief(el,'klik');
},true);
document.addEventListener('submit',function(e){
var f=e.target;if(!f||!f.getAttribute)return;
if(f.getAttribute('data-pp-bezig')){e.preventDefault();e.stopImmediatePropagation();return}
var el=e.submitter||f.querySelector('button[type=submit],button:not([type]),input[type=submit]');
ppZetActief(el||f,'formulier');
},true);
}
function ppAutoKnop(action){
var a=PPB.actief;if(!a||!a.el||a.el.tagName==='FORM')return null;
if(a.bron==='formulier')return a.el;
var el=a.el;
if(el.closest&&el.closest('nav,.bottom-nav,.topbar,[role=tablist],.tabs'))return null;
if(!el.classList||!(el.classList.contains('btn')||el.hasAttribute('data-bezig')))return null;
if(READ_ONLY[action]&&action!=='login'&&!el.hasAttribute('data-bezig'))return null;
if(/^(get|overzicht|preview|bereken|vervoerVoorstel|late)/.test(action)&&!el.hasAttribute('data-bezig'))return null;
return el;
}
function rawCall(action,payload,opts){
opts=opts||{};
var knop=opts.knop||ppAutoKnop(action);
var vrij=knop?knopBezig(knop,opts.bezig):null;
PPB.n++;ppVoortgang();
function klaar(){PPB.n=Math.max(0,PPB.n-1);ppVoortgang();if(vrij)vrij()}
return new Promise(function(res,rej){
google.script.run.withSuccessHandler(res).withFailureHandler(function(e){rej(e&&e.message?e:new Error(String(e)))}).api(S.token,action,payload||{});
}).then(function(r){klaar();return r},function(e){klaar();throw e});
}
var READ_ONLY={getBeschikbaarheid:1,getOvaticExport:1,getNogTeKoppelen:1,getLijstAnalyses:1,getDeel:1,getInventaris:1,getRiderSignalen:1,getBeschikbaarheidOverzicht:1,getBeschikbaarheidsdiensten:1,previewUren:1,getCollegaUren:1,getOntbrekendeUren:1,vervoerVoorstel:1,getReisgegevens:1,getMijnGegevens:1,getCollegas:1,berekenRit:1,lateWijzigingen:1,bootstrap:1,ping:1,getUren:1,getAfas:1,getJaaroverzicht:1,getTvtSaldoOp:1,getLeesAfas:1,getRooster:1,getDag:1,getMeldingen:1,getTvtCorrecties:1,getIcalUrl:1,getHulp:1,getHandleiding:1,getBeheerlijsten:1,getBijlagenBeheer:1,getToneelUrl:1,getAfasTeam:1,getPersonen:1,getRoosterSignalen:1,login:1};
function memVers(h){return !!(h&&h.vers&&Date.now()-h.vers<45000&&h.mg===PPB.mg)}
function viaMem(key,action,payload,paint,fout){
var gen=S.viewGen,mem=S.mem=S.mem||{},hit=mem[key],mg=PPB.mg;
if(hit){try{paint(hit.d)}catch(e){}}
if(memVers(hit))return Promise.resolve();
return (PF.pr[key]||API(action,payload)).then(function(d){
if(d==null)throw new Error('Geen gegevens ontvangen. Probeer het opnieuw.');
var j=JSON.stringify(d);
mem[key]={d:d,j:j,vers:Date.now(),mg:mg};
if(gen!==S.viewGen)return;
if(hit&&hit.j===j)return;
paint(d);
}).catch(function(e){if(!hit&&gen===S.viewGen)(fout||fail)(e)});
}
function storeId(){return (S.boot&&S.boot.gebruiker&&S.boot.gebruiker.id)||localStorage.getItem('pp_uid')||''}
function leesStore(){
var id=storeId(); if(!id) return null;
var k='pp_store_'+id;
try{
var s=sessionStorage.getItem(k)||localStorage.getItem(k);
if(!s) return null;
var o=JSON.parse(s);
return (o&&o.gebruiker&&o.gebruiker.id===id)?o:null;
}catch(e){return null}
}
function schrijfStore(b){
if(!b||b.onveranderd||!b.gebruiker||!b.gebruiker.id)return;
var id=b.gebruiker.id,k='pp_store_'+id,s;
try{s=JSON.stringify(b)}catch(e){return}
try{localStorage.setItem('pp_uid',id)}catch(e){}
try{sessionStorage.setItem(k,s)}catch(e){}
try{localStorage.setItem(k,s)}catch(e){}
}
function wisStores(ookWachtrij){
var id=localStorage.getItem('pp_uid'),i,k,rm=[];
try{if(id){sessionStorage.removeItem('pp_store_'+id);localStorage.removeItem('pp_store_'+id)}}catch(e){}
try{localStorage.removeItem('pp_uid');localStorage.removeItem('pp_cache');if(ookWachtrij===true){localStorage.removeItem('pp_queue');localStorage.removeItem('pp_queue_fout')}}catch(e){}
if(ookWachtrij===true){Q=[];QF=[]} 
try{for(i=0;i<localStorage.length;i++){k=localStorage.key(i);if(k&&k.indexOf('pp_store_')===0)rm.push(k)} rm.forEach(function(x){localStorage.removeItem(x)})}catch(e){}
try{rm=[];for(i=0;i<sessionStorage.length;i++){k=sessionStorage.key(i);if(k&&k.indexOf('pp_store_')===0)rm.push(k)} rm.forEach(function(x){sessionStorage.removeItem(x)})}catch(e){}
}
function API(action,payload,opts){
if(!READ_ONLY[action]){}
if(action==='getMeldingen'&&!(opts&&opts.pf)){var pfm=pfMelUitMem();if(pfm)return pfm}
var vk=null;if(!READ_ONLY[action]){try{vk=action+'|'+JSON.stringify(payload||{})}catch(e){vk=null}if(vk&&PPB.inVlucht[vk])return PPB.inVlucht[vk]}
if(!navigator.onLine&&QUEUEABLE[action]&&storeId()){Q.push({action:action,payload:payload,t:Date.now(),uid:storeId(),tries:0});bewaarQ();toast('Offline: opgeslagen, wordt verstuurd zodra je weer online bent.');return Promise.resolve({ok:true,queued:true});}
var t0=typeof performance!=='undefined'?performance.now():Date.now();
var pr=rawCall(action,payload,opts).then(function(r){
var ms=(typeof performance!=='undefined'?performance.now():Date.now())-t0;
if(r&&typeof r==='object') r._netMs=Math.round(ms);
if(action==='bootstrap'&&r&&!r.onveranderd) schrijfStore(r);
if(vk)delete PPB.inVlucht[vk];
if(vk&&!/^(get|overzicht|preview|bereken|vervoerVoorstel|late)/.test(action))PPB.mg++;
return r;
},function(e){if(vk)delete PPB.inVlucht[vk];throw e});
if(vk)PPB.inVlucht[vk]=pr;
return pr;
}
var Q_MAX=5,qBezig=false;
function tijdelijkeFout(e){return /network|netwerk|timeout|time-out|failed to fetch|NetworkError|bezig met een andere opslag|probeer het over|503|502|500/i.test(String((e&&e.message)||e||''))}
function qLabel(it){var p=it.payload||{};var nm={saveUren:'Uren',setBeschikbaarheid:'Beschikbaarheid',meldStoring:'Storing',saveOverdracht:'Overdracht',saveEvaluatie:'Evaluatie',markAfas:'AFAS-vink',markAfasBulk:'AFAS-vinkjes',aanvraag:'Aanvraag'}[it.action]||it.action;return nm+(p.datum?' '+p.datum:(p.van?' '+p.van:''))}
function naarFout(it,msg){it.fout=String(msg||'Niet opgeslagen.');it.foutOp=Date.now();QF.push(it)}
function flushQueue(){
if(qBezig||!navigator.onLine||!S.token)return;
qVerloop();
var uid=storeId();if(!uid)return;
var mijn=Q.filter(function(it){return it.uid===uid});if(!mijn.length)return;
qBezig=true;Q=Q.filter(function(it){return it.uid!==uid});bewaarQ();
var terug=[];
mijn.reduce(function(p,it){return p.then(function(){
var pl=Object.assign({},it.payload);delete pl.forceer;
return rawCall(it.action,pl).then(function(r){
if(r&&r.vraagtReden){
var txt=(r.signalen||[]).map(function(x){return '• '+(x.tekst||'')}).join('\n');
var rs=window.prompt('Offline opgeslagen: '+qLabel(it)+'\n\nArbeidstijdenwet:\n'+txt+'\n\nVul een reden in om toch op te slaan (wordt bewaard):','');
if(!rs||!rs.trim()){naarFout(it,'Niet opgeslagen: een reden is nodig (Arbeidstijdenwet).');return}
pl.overrideReden=rs.trim().slice(0,300);it.payload=pl;
return rawCall(it.action,pl).then(function(r2){if(r2&&r2.vraagtReden)naarFout(it,'Niet opgeslagen: de reden is niet geaccepteerd.')});
}
}).catch(function(e){
it.tries=(it.tries||0)+1;
if(tijdelijkeFout(e)&&it.tries<Q_MAX)terug.push(it);else naarFout(it,(e&&e.message)||e);
});
})},Promise.resolve()).then(function(){
Q=Q.concat(terug);bewaarQ();qBezig=false;
var fouten=QF.filter(function(x){return x.uid===uid}).length;
if(!terug.length&&!fouten)toast('Offline wijzigingen zijn gesynchroniseerd.');
refresh();
});
}
function qFoutBanner(){
var uid=storeId();var f=QF.filter(function(x){return x.uid===uid});
if(!f.length)return '';
return '<div class="banner bad" id="qfout" style="margin:0;border-radius:0"><b>'+f.length+' offline wijziging'+(f.length===1?'':'en')+' niet opgeslagen</b><ul style="margin:6px 0;padding-left:18px">'+f.map(function(it,i){return '<li>'+esc(qLabel(it))+': '+esc(it.fout)+' <button class="btn ghost small" data-qf-opnieuw="'+i+'">Opnieuw</button> <button class="btn ghost small" data-qf-weg="'+i+'">Weggooien</button></li>'}).join('')+'</ul></div>';
}
function wireQFout(){
var uid=storeId();var f=QF.filter(function(x){return x.uid===uid});
document.querySelectorAll('[data-qf-opnieuw]').forEach(function(b){b.onclick=function(){var it=f[+b.dataset.qfOpnieuw];if(!it)return;QF=QF.filter(function(x){return x!==it});it.tries=0;delete it.fout;Q.push(it);bewaarQ();flushQueue();render()}});
document.querySelectorAll('[data-qf-weg]').forEach(function(b){b.onclick=function(){var it=f[+b.dataset.qfWeg];if(!it)return;if(!confirm('Deze offline wijziging weggooien?'))return;QF=QF.filter(function(x){return x!==it});bewaarQ();render()}});
}
window.addEventListener('online',function(){S.online=true;flushQueue();render()});
window.addEventListener('offline',function(){S.online=false;render()});
function theme(t){if(t)localStorage.setItem('pp_theme',t);var v=localStorage.getItem('pp_theme')||(matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.setAttribute('data-theme',v)}
theme();
var root;
var TIJD_FOUT_TEKST='Deze tijd snap ik niet. Typ bijvoorbeeld 17:30, 1730, 930 of 17.';
function tijdVeldToets(el,schrijf){
if(!el||!el.classList||!el.classList.contains('tijd-24'))return true;
var v=String(el.value||'').trim();
if(!v){el.classList.remove('tijd-ongeldig');el.removeAttribute('aria-invalid');el.removeAttribute('title');if(el.setCustomValidity)el.setCustomValidity('');return true}
var r=normTijdInfo(v);
if(r.ok){if(schrijf&&el.value!==r.tijd)el.value=r.tijd;el.classList.remove('tijd-ongeldig');el.removeAttribute('aria-invalid');el.removeAttribute('title');if(el.setCustomValidity)el.setCustomValidity('');return true}
el.classList.add('tijd-ongeldig');el.setAttribute('aria-invalid','true');el.title=TIJD_FOUT_TEKST;if(el.setCustomValidity)el.setCustomValidity(TIJD_FOUT_TEKST);
return false;
}
function tijdVeldenVoorOpslaan(f){
var slecht=[];
(f.querySelectorAll?f.querySelectorAll('input.tijd-24'):[]).forEach(function(el){if(!tijdVeldToets(el,true))slecht.push(el)});
return slecht;
}
function tijdNotatieKoppelen(){
if(window.__tijdNotatie)return;window.__tijdNotatie=true;
document.addEventListener('focusout',function(e){var el=e.target;if(el&&el.classList&&el.classList.contains('tijd-24'))tijdVeldToets(el,true)});
document.addEventListener('input',function(e){var el=e.target;if(el&&el.classList&&el.classList.contains('tijd-ongeldig'))tijdVeldToets(el,false)});
document.addEventListener('click',function(e){
var b=e.target&&e.target.closest?e.target.closest('button,input[type=submit]'):null;if(!b)return;
var f=b.form||(b.closest?b.closest('form'):null);if(!f)return;
var type=(b.getAttribute('type')||(b.tagName==='BUTTON'?'submit':'')).toLowerCase();if(type!=='submit')return;
tijdVeldenVoorOpslaan(f);
},true);
document.addEventListener('keydown',function(e){
if(e.key!=='Enter')return;var el=e.target;if(!el||!el.form)return;
tijdVeldenVoorOpslaan(el.form);
},true);
}
function start(){
try{if(localStorage.getItem('pp_app_version')!==APP_VERSION){wisStores();localStorage.setItem('pp_app_version',APP_VERSION);S.boot=null;S.mem={}}}catch(e){}
tijdNotatieKoppelen();
root=document.getElementById('app');
if(root&&!root.innerHTML)root.innerHTML='<div class="login-wrap"><p class="muted">'+laadSkelet()+'</p></div>';
var q=window.PP_QUERY||{};
if(q.scherm==='toneel')return dagstartScherm(q.token);
if(q.invite)return inviteView(q.invite);
if(q.reset)return resetView(q.reset);
if(!S.token)return loginView();
try{var gu=window.google&&google.script&&google.script.url;if(gu&&gu.getLocation)gu.getLocation(function(l){if(l&&l.hash&&VIEWS[l.hash]&&S.view!==l.hash){S.view=l.hash;if(S.boot)render()}});else navDiepeLink(location.hash)}catch(e){}
var cached=leesStore();
if(cached){S.boot=cached;render();refresh({achtergrond:true})}
else refresh();
}
function dagstartScherm(token){
function teken(d){
document.documentElement.setAttribute('data-theme','dark');
var datum=d.datum?nlDate(d.datum):'';
root.innerHTML='<div class="dagstart"><header><img src="'+LOGO+'" alt=""><div><h1>'+esc(d.theater||'Posthuis Theater')+'</h1><div class="sub">Dagstart techniek · '+esc(datum)+'</div></div></header>'+
(d.items&&d.items.length?d.items.map(function(it){
return '<section class="show"><h2>'+esc(it.titel)+(it.verhuur==='ja'?' <span class="pill verhuur">Verhuur</span>':'')+(it.soort&&it.soort!=='voorstelling'?' <small>('+esc(SOORTEN[it.soort]||it.soort)+')</small>':'')+'</h2><div class="tijd">'+esc(it.locatie)+' · techniek '+esc(tijdTxt(it.techniekStart,it.techniekEind))+
(it.aankomst?' · aankomst techniek '+esc(it.aankomst):'')+((it.aanvang||extraAanvangLijst(it).length)?' · aanvang '+aanvangMetExtra(it,it.aanvang):'')+'</div>'+(it.notitie?'<div class="bz">'+esc(it.notitie)+'</div>':'')+
(it.contactNaam?'<div class="bz">Contact: '+esc(it.contactNaam)+(it.contactTel?' · '+esc(it.contactTel):'')+'</div>':'')+
'<div class="ploeg-big">'+(it.ploeg||[]).map(function(p){return '<span>'+esc(p.naam)+(p.freelancer?' (freelance)':'')+(p.rol&&p.rol!=='techniek'?' · '+esc(p.rol):'')+' <small>'+blokkenTekstTxt(p.blokken,p.start,p.eind)+'</small></span>'}).join('')+'</div>'+
(it.personeelInfo?'<div class="bz"><b>Belangrijkste info</b><div style="white-space:pre-line">'+esc(it.personeelInfo)+'</div></div>':'')+(it.bijzonderheden||[]).map(function(b){return '<div class="bz"><b>'+esc(b.titel)+'</b> — '+esc(b.tekst)+'</div>'}).join('')+
'</section>';
}).join(''):'<p class="sub">Geen voorstellingen vandaag.</p>')+
((d.storingen||[]).length?'<h2>Open storingen</h2>'+d.storingen.map(function(s){return '<div class="storing"><b>'+esc(s.titel)+'</b>'+(s.locatie?' · '+esc(s.locatie):'')+'<div>'+esc(s.omschrijving)+'</div></div>'}).join(''):'')+
((d.overdracht||[]).length?'<h2>Overdracht</h2>'+d.overdracht.map(function(o){return '<div class="bz">'+esc(o.van)+(o.geschrevenOp?' <small>('+esc(shortDate(o.geschrevenOp))+(o.tijd?' '+esc(o.tijd):'')+(o.voorstellingTitel?' · '+esc(o.voorstellingTitel):'')+')</small>':'')+': '+esc(o.tekst)+'</div>'}).join(''):'')+
'</div>';
}
function laad(){
rawCall('dagstart',{token:token}).then(teken).catch(function(e){
root.innerHTML='<div class="dagstart"><h1>Dagstart</h1><p>Dit scherm kan niet worden getoond. '+esc(e.message||'')+'</p></div>';
});
}
laad();
setInterval(laad, 60000);
}
function refresh(opts){
opts=opts||{};PPR.laatst=Date.now();
return API('bootstrap',{etag:S.boot&&S.boot.etag}).then(function(b){
if(Q.length)setTimeout(flushQueue,50); /* v1.48.23: bewaarde offline-wijzigingen na inloggen of een nieuwe versie alsnog versturen */
if(b&&b.onveranderd){
if(S.boot){S.boot.serverTijd=b.serverTijd;if(b._ms)S.boot._ms=b._ms;delete S.boot._vuil}
pfPlan();
return S.boot;
}
S.boot=b;
schrijfStore(b);
if(!(opts.achtergrond&&document.querySelector('#mb,.modal-back,.modal'))) render();
pfPlan();
return b;
}).catch(function(e){
var c=leesStore()||(function(){try{return JSON.parse(localStorage.getItem('pp_cache')||'null')}catch(x){return null}}());
if(!navigator.onLine&&c){S.boot=c;if(!opts.achtergrond)render();return}
if(/ingelogd|sessie/i.test(e.message)){S.token='';localStorage.removeItem('pp_token');wisStores();loginView(e.message)}else if(!opts.achtergrond)toast(e.message)
});
}
/* v1.48.44: stille voorlaad (meldingen; planners ook Beheer en AFAS-team), één voor één, in dezelfde geheugencache en met dezelfde sleutels als de schermen: elke wijziging (PPB.mg) maakt ze ongeldig, na 45 s wordt stil ververst. Alleen lezen, niet op schijf, bij in-/uitloggen leeg. Via rawCall, dus ook in de desktop- en Android-app. */
var PF={t:0,laatst:0,bezig:false,pr:{}};
function pfMelUitMem(){
if(PF.pr.mel)return PF.pr.mel.then(function(d){return d},function(){return API('getMeldingen',{},{pf:1})});
var h=S.mem&&S.mem.mel;
if(!h||!memVers(h)||!S.boot)return null;
var on=((h.d&&h.d.items)||[]).filter(function(m){return m.gelezen!=='ja'}).length;
if(on!==(Number(S.boot.ongelezen)||0))return null;
return Promise.resolve(h.d);
}
function pfHaal(key,action,payload,uid){
var m=S.mem=S.mem||{},h=m[key];
if(h&&memVers(h))return Promise.resolve();
var mg=PPB.mg;
var pr=API(action,payload,{pf:1});
PF.pr[key]=pr;
return pr.then(function(d){
delete PF.pr[key];
if(d==null||storeId()!==uid||!S.token)return;
S.mem=S.mem||{};S.mem[key]={d:d,j:JSON.stringify(d),vers:Date.now(),mg:mg};
},function(e){delete PF.pr[key]});
}
function pfPlan(){
clearTimeout(PF.t);
PF.t=setTimeout(pfStart,2500);
}
function pfStart(){
var b=S.boot;
if(PF.bezig||!b||b.lezer||!S.token||!navigator.onLine||document.hidden)return;
try{var nc=navigator.connection;if(nc&&nc.saveData)return}catch(e){}
if(Date.now()-PF.laatst<300000)return;
var uid=storeId();if(!uid)return;
if(PF.uid!==uid){PF.uid=uid;PF.laatst=0}
if(Date.now()-PF.laatst<300000)return;
var taken=[function(){return pfHaal('mel','getMeldingen',{},uid)}];
if(b.rechten&&(b.rechten.planner||b.rechten.appbeheerder)){
taken.push(function(){return pfHaal('beheer','getBeheerlijsten',{},uid)});
if(b.rechten.planner)taken.push(function(){return pfHaal('afasTeam','getAfasTeam',{},uid)});
}
PF.bezig=true;PF.laatst=Date.now();
var i=0;
(function stap(){
if(i>=taken.length||storeId()!==uid||!S.token||document.hidden){PF.bezig=false;return}
if(PPB.n>0){setTimeout(stap,1200);return}
var t=taken[i++];
var p;try{p=t()}catch(e){p=null}
Promise.resolve(p).then(function(){setTimeout(stap,150)},function(){setTimeout(stap,150)});
})();
}
var MEM_PERSOON=['uren|','wu|','jaar|','la|','afas|','mg|'],MEM_ROOSTER=['rooster|','roostersig|','wu|','la|','afas|','afasTeam'];
function vooruitKnop(btn,tekst){var ouder=btn&&btn.parentNode,all=ouder?[].slice.call(ouder.querySelectorAll('button')):[btn],oud=[];all.forEach(function(x){oud.push([x,x.textContent,x.disabled,x.style.display]);if(x!==btn)x.style.display='none'});btn.textContent='✓ '+tekst;btn.disabled=true;return function(){oud.forEach(function(o){o[0].textContent=o[1];o[0].disabled=o[2];o[0].style.display=o[3]})}}
function vanafLijst(li){if(!li)return function(){};var d=li.style.display;li.style.display='none';return function(){li.style.display=d}}
function memWis(voor,persoonId){var m=S.mem||{};Object.keys(m).forEach(function(k){if(voor.some(function(v){return k.indexOf(v)===0})&&(!persoonId||k.split('|')[1]===persoonId))delete m[k]})}
var PPR={t:0,laatst:0};
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&S.token&&S.boot&&Date.now()-PPR.laatst>120000)refresh({achtergrond:true})});
function planRefresh(ms){clearTimeout(PPR.t);PPR.t=setTimeout(function(){refresh({achtergrond:true})},ms||1200)}
function pasDeelToe(deel,eigen){
var b=S.boot;if(!b||!deel)return;var me=b.gebruiker&&b.gebruiker.id;
if(typeof deel.afasOpen==='number')b.afasOpen=deel.afasOpen;
if(eigen&&deel.uren&&deel.uren.persoonId===me)b.uren=deel.uren;
if(eigen)b._afasVuil=true; 
schrijfStore(b);
}
function naOpslaan(r,persoonId,opts){
opts=opts||{};var b=S.boot,me=b&&b.gebruiker&&b.gebruiker.id,pid=persoonId||(r&&r.persoonId)||me;
memWis(MEM_PERSOON,pid);memWis(['afasTeam']);
var klaar=!!(r&&r.deel);
if(klaar)pasDeelToe(r.deel,pid===me);
else if(!(r&&r.queued))planRefresh();
if(!opts.geenRender)render();
return r;
}
var AFASP={n:0};
function afasHouder(c){if(c.closest('.afas-klaar-lijst'))return null;var s=c.closest('.verr-stap');if(s&&/Verrekend/.test(s.textContent||''))return null;return c.closest('tr')||c.closest('.afas-regel')}
function afasVul(a){if(a&&a.regels&&!a.perFormulier){var g={};a.regels.forEach(function(r){(g[r.formulier]=g[r.formulier]||[]).push(r)});a.perFormulier=g}return a}
function afasKlaar(r,persoonId){
var b=S.boot,me=b&&b.gebruiker&&b.gebruiker.id,pid=persoonId||S.afasPersoon||me;
memWis(['wu|','la|','jaar|'],pid);memWis(['afasTeam']);
if(AFASP.n>0)return; 
if(r&&r.afas){
S.mem=S.mem||{};
S.mem['afas|'+pid+'|'+(r.afas.periode||S.afasMaand)]={d:r.afas,j:JSON.stringify(r.afas),vers:Date.now(),mg:PPB.mg};
if(b&&pid===me&&r.afas.achterstand&&typeof r.afas.achterstand.totaal==='number'){b.afasOpen=r.afas.achterstand.totaal;b._afasVuil=true}
render();
}else if(!(r&&r.queued))planRefresh();
}
function optimistisch(o){
return achtergrondOpslaan({actie:o.actie,payload:o.payload,lokaal:o.lokaal,terug:o.terug,verzoen:o.klaar,mislukt:'Niet opgeslagen, wijziging teruggezet'});
}
var AGO={rij:Promise.resolve(),n:0,bezig:{}};

var PERS_PEND={};
function persoonAchtergrond(po,m){
var sleutel='pers|'+po.id;if(AGO.bezig[sleutel])return;AGO.bezig[sleutel]=1;
var p=((S.boot&&S.boot.personen)||[]).filter(function(x){return x.id===po.id})[0];
if(!p){delete AGO.bezig[sleutel];return API('savePersoon',po).then(function(){closeModal();toast('Opgeslagen');refresh()}).catch(fail)}
var oud={};Object.keys(po).forEach(function(k){oud[k]=p[k]});
closeModal();
achtergrondOpslaan({actie:'savePersoon',payload:po,bericht:'Opgeslagen',mislukt:'Opslaan mislukt, persoon teruggezet',
lokaal:function(){var w={};['voornaam','achternaam','rol','schaal','email','contractUrenWeek','freelancerVanaf','geenAfasReiskosten'].forEach(function(k){if(po[k]!==undefined){w[k]=po[k];if(k in p)p[k]=po[k]}});PERS_PEND[po.id]=w;var knop=document.querySelector('[data-pe="'+po.id+'"]'),tr=knop&&knop.closest('tr');if(tr&&w.voornaam!==undefined){var b=tr.querySelector('td b');if(b)b.textContent=w.voornaam}if(tr)tr.insertAdjacentHTML('beforeend','');if(knop)knop.insertAdjacentHTML('afterend',' <span class="tiny muted" data-pers-pend>opslaan…</span>');schrijfStore(S.boot)},
verzoen:function(r){delete AGO.bezig[sleutel];delete PERS_PEND[po.id];if(r&&r.persoon){Object.keys(r.persoon).forEach(function(k){if(k in p&&k!=='id')p[k]=r.persoon[k]});schrijfStore(S.boot);render()}planRefresh(1500)},
terug:function(){delete AGO.bezig[sleutel];delete PERS_PEND[po.id];Object.keys(oud).forEach(function(k){p[k]=oud[k]});schrijfStore(S.boot);render()}});
}
function agoStand(){var el=document.getElementById('ago-stand');if(!el){el=document.createElement('div');el.id='ago-stand';el.setAttribute('aria-live','polite');el.style.cssText='position:fixed;right:8px;bottom:8px;font-size:11px;opacity:.6;pointer-events:none;z-index:9999';document.body.appendChild(el)}el.textContent=AGO.n?'opslaan…':'';el.hidden=!AGO.n}
function achtergrondOpslaan(o){
var klaarP;
try{if(o.lokaal)o.lokaal()}catch(e){}
AGO.n++;agoStand();
var run=AGO.rij.then(function(){return API(o.actie,o.payload)});
AGO.rij=run.catch(function(){});
klaarP=run.then(function(r){
AGO.n--;agoStand();
if(r&&r.queued){return r}
if(o.controleer){var c=o.controleer(r);if(c!==undefined){try{if(o.terug)o.terug()}catch(x){}return c}}
try{if(o.verzoen)o.verzoen(r)}catch(x){}
if(o.bericht)toast(o.bericht);
return r;
},function(e){
AGO.n--;agoStand();
try{if(o.terug)o.terug()}catch(x){}
toast((o.mislukt||'Opslaan mislukt, wijziging teruggezet')+' ('+String((e&&e.message)||e).replace(/^[A-Z_]+:\s*/,'')+')');
return null;
});
return klaarP;
}
function roosterBronnen(){var u=[];if(S.boot&&S.boot.rooster)u.push(S.boot.rooster);if(S.ploegBron)u.push(S.ploegBron);var m=S.mem||{};Object.keys(m).forEach(function(k){if(k.indexOf('rooster|')===0&&m[k]&&m[k].d)u.push(m[k].d)});return u}
function dienstMomentopname(){return roosterBronnen().map(function(r){return {r:r,d:JSON.stringify(r.diensten||[]),u:JSON.stringify(r.uren||null)}})}
function dienstHerstel(snap){snap.forEach(function(x){x.r.diensten=JSON.parse(x.d);if(x.u!=='null')x.r.uren=JSON.parse(x.u)});if(S.boot)schrijfStore(S.boot);render()}
function dienstBlokkenLijst(t){return String(t||'').split(',').map(function(x){var a=x.trim().split('-');return a.length===2?{start:a[0].trim(),eind:a[1].trim()}:null}).filter(Boolean)}
function dienstUrenBij(r,oud,nieuw){
if(!r.uren)return;
function tel(d,teken){if(!d||!d.persoonId)return;var dd=pd(d.datum),wk=ymd(add(dd,-((dd.getDay()+6)%7)));var rij=r.uren[d.persoonId];if(!rij||!rij[wk])return;var m=0;dienstBlokkenLijst(d.blokken||((d.start||'')+'-'+(d.eind||''))).forEach(function(b){var x=minutenVan(b.eind)-minutenVan(b.start);if(x<=0)x+=1440;m+=x});rij[wk][1]=Math.round(((rij[wk][1]||0)+teken*m/60)*100)/100}
tel(oud,-1);if(nieuw&&nieuw.status!=='geannuleerd')tel(nieuw,1);
}
function minutenVan(t){var a=String(t||'').split(':');return Number(a[0])*60+Number(a[1]||0)}
function dienstLokaal(o,tmpId){
var bronnen=roosterBronnen(),basis=null;
bronnen.forEach(function(r){(r.diensten||[]).forEach(function(d){if(o.id&&d.id===o.id&&!basis)basis=d})});
var weg=!!(o.id&&(o.verwijder||(!o.persoonId&&!o.freelancerId)));
var item=null;
if(!weg){
var v=null;bronnen.concat([S.boot&&S.boot.rooster]).forEach(function(r){if(r&&!v)v=(r.voorstellingen||[]).filter(function(x){return x.id===(o.voorstellingId||(basis&&basis.voorstellingId))})[0]});
item=Object.assign({},basis||{bron:'handmatig',status:'gepland',ruilVerboden:'',freelancerId:''});
['voorstellingId','persoonId','freelancerId','start','eind','rol','blokken'].forEach(function(k){if(o[k]!==undefined)item[k]=o[k]});
item.id=o.id||tmpId;item.rol=item.rol||'techniek';
if(v){item.datum=v.datum;item.voorstellingTitel=v.titel;item.soort=v.soort}
var pn=((S.boot&&S.boot.personen)||[]).filter(function(x){return x.id===item.persoonId})[0];item.persoonNaam=pn?pn.voornaam:'';
var fn=((S.boot&&S.boot.freelancers)||[]).filter(function(x){return x.id===item.freelancerId})[0];item.freelancerNaam=fn?fn.voornaam:'';
item.blokkenLijst=dienstBlokkenLijst(item.blokken);
}
bronnen.forEach(function(r){
var oud=null,lijst=r.diensten||[];
if(o.id){lijst.forEach(function(d){if(d.id===o.id)oud=d});lijst=lijst.filter(function(d){return d.id!==o.id})}
if(item&&(r===S.ploegBron||!r.van||!item.datum||(item.datum>=r.van&&item.datum<=r.tot)||r===S.boot.rooster))lijst=lijst.concat([Object.assign({},item)]);
r.diensten=lijst;
dienstUrenBij(r,oud,item);
});
if(S.boot)schrijfStore(S.boot);
}
function dienstVerzoen(tmpId,oudId,r){
var echt=r&&r.item;
roosterBronnen().forEach(function(q){
var lijst=q.diensten||[];
if(tmpId)lijst.forEach(function(d){if(d.id===tmpId){if(echt)Object.assign(d,echt);}});
else if(echt&&oudId)lijst.forEach(function(d){if(d.id===oudId)Object.assign(d,echt)});
q.diensten=lijst;
});
if(S.boot)schrijfStore(S.boot);
if(S.view==='rooster'&&!document.querySelector('#mb'))render();
}
var DEEL_GLOBAL={saldo:'PP_SALDO',afasicons:'AFAS_ICON',hulp:'PP_HELP',ntk:'PP_NTK',lijsten:'PP_LIJST',ovatic:'PP_OVX',beheerx:'PP_BEX',verlofkaart:'PP_VERLOFKAART'},DEELP={};
function laadDeel(naam){
if(window[DEEL_GLOBAL[naam]])return Promise.resolve();
if(DEELP[naam])return DEELP[naam];
var sl='pp_deel_'+naam+'_'+APP_VERSION,js=null;try{js=localStorage.getItem(sl)}catch(e){}
var p=(js?Promise.resolve(js):API('getDeel',{naam:naam}).then(function(r){
try{Object.keys(localStorage).forEach(function(k){if(k.indexOf('pp_deel_'+naam+'_')===0)localStorage.removeItem(k)});localStorage.setItem(sl,r.js)}catch(e){}
return r.js}))
.then(function(code){if(naam==='lijsten'||naam==='ovatic'||naam==='beheerx'||naam==='saldo')eval(code);else{var el=document.createElement('script');el.text=code;document.head.appendChild(el)}if(!window[DEEL_GLOBAL[naam]])throw new Error('Onderdeel kon niet worden geladen.')});
DEELP[naam]=p.catch(function(e){delete DEELP[naam];throw e});
return DEELP[naam];
}
function vulAfasIconen(root){
var el=(root||document).querySelectorAll('img[data-ai]');if(!el.length)return;
laadDeel('afasicons').then(function(){setTimeout(function(){(root||document).querySelectorAll('img[data-ai]').forEach(function(i){var s=(window.AFAS_ICON||{})[i.getAttribute('data-ai')];if(s){if(!i.getAttribute('src'))i.setAttribute('src',s)}else if(i.parentNode)i.parentNode.removeChild(i)})},0)}).catch(function(){});
}
function apparaatMap(){try{return JSON.parse(localStorage.getItem('pp_apparaat')||'{}')||{}}catch(e){return{}}}
function apparaatVan(em){return apparaatMap()[em]||''}
function bewaarApparaat(em,tok){if(!em||!tok)return;var m=apparaatMap();m[em]=tok;try{localStorage.setItem('pp_apparaat',JSON.stringify(m))}catch(e){}}
function loginShell(inner){root.innerHTML='<div class="login-wrap"><div class="login-card"><img class="logo-lg" src="'+LOGO+'" alt="Posthuis Theater"><h1>Planning Posthuis</h1><p class="lede">Technische dienst · Posthuis Theater Heerenveen</p>'+inner+'<p class="tiny" style="text-align:center;margin-top:16px">v'+APP_VERSION+'</p></div></div>'}
function loginView(msg){
loginShell((msg?'<div class="banner bad">'+esc(msg)+'</div>':'')+'<form id="lf"><div class="field"><label>E-mailadres</label><input name="email" type="email" autocomplete="username" required></div><div class="field"><label>Wachtwoord</label><input name="wachtwoord" type="password" autocomplete="current-password" required></div><button class="btn" style="width:100%">Inloggen</button></form><p style="text-align:center"><a href="#" id="forgot">Wachtwoord vergeten?</a></p>'+(window.PP_DEMO?'<div class="demo-hint"><b>Testversie.</b> Log in als <span class="copy">mark@techniek.posthuis.voorbeeld</span> (hoofd techniek) of <span class="copy">steven@techniek.posthuis.voorbeeld</span>, wachtwoord: zie de handleiding (DEPLOY.md)</div>':''));
$('#lf').onsubmit=function(e){e.preventDefault();var f=new FormData(e.target);var em=String(f.get('email')||'').trim().toLowerCase();var vrij=knopBezig(e.submitter||e.target.querySelector('button'),'Bezig met inloggen…');rawCall('login',{email:em,wachtwoord:f.get('wachtwoord'),ua:navigator.userAgent,apparaat:apparaatVan(em)}).then(function(r){bewaarApparaat(em,r.apparaat);S.token=r.token;S.mem={};S.boot=null;wisStores();localStorage.setItem('pp_token',r.token);return refresh()}).then(vrij,function(e){vrij();loginView(e.message)})};
$('#forgot').onclick=function(e){e.preventDefault();loginShell('<form id="ff"><p class="tiny">Vul je e-mailadres in. Je krijgt een link om een nieuw wachtwoord te maken. Die is 24 uur geldig.</p><div class="field"><label>E-mailadres</label><input name="email" type="email" required></div><button class="btn" style="width:100%">Stuur resetlink</button></form><p style="text-align:center"><a href="#" id="back">Terug naar inloggen</a></p>');$('#back').onclick=function(e){e.preventDefault();loginView()};$('#ff').onsubmit=function(e){e.preventDefault();rawCall('verzoekReset',{email:new FormData(e.target).get('email')}).then(function(r){loginShell('<div class="banner info">'+esc(r.bericht)+'</div><button class="btn" id="b2">Terug</button>');$('#b2').onclick=function(){loginView()}})}}
}
function nieuweLinkForm(voor){
loginShell(voor+'<form id="nlf"><div class="field"><label>E-mailadres</label><input name="email" type="email" required></div><button style="width:100%" class="btn">Nieuwe link sturen</button></form><p style="text-align:center"><a href="#" id="nlback">Naar inloggen</a></p>');
$('#nlback').onclick=function(e){e.preventDefault();loginView()};
$('#nlf').onsubmit=function(e){e.preventDefault();var em=new FormData(e.target).get('email');function klaar(){nieuweLinkForm('<div class="banner info">Als dit adres bekend is, is er een nieuwe link verstuurd.</div>')}rawCall('verzoekReset',{email:em}).then(klaar,klaar)};
}
function linkOngeldigScherm(msg){nieuweLinkForm('<div class="banner bad">'+esc(msg||'Deze link is verlopen of niet meer geldig.')+'</div>')}
function linkStartScherm(soort,tok){
loginShell('<p>'+(soort==='invite'?'Je bent uitgenodigd voor Planning Posthuis.':'Stel hier je nieuwe wachtwoord in.')+'</p><button style="width:100%" class="btn" id="lsGo">Wachtwoord instellen</button>');
$('#lsGo').onclick=function(){rawCall(soort==='invite'?'inviteInfo':'resetInfo',{token:tok},{knop:$('#lsGo'),bezig:'Even controleren…'}).then(function(i){if(soort==='invite')inviteFormulier(tok,i||{});else resetFormulier(tok)},function(e){linkOngeldigScherm(e&&e.message)})};
}
function inviteView(tok){linkStartScherm('invite',tok)}
function resetView(tok){linkStartScherm('reset',tok)}
function inviteFormulier(tok,i){
loginShell('<p>Welkom <b>'+esc(i.voornaam)+'</b>! Kies je e-mailadres en een wachtwoord.</p><form id="if"><div class="field"><label>E-mailadres (voor als je je wachtwoord vergeet)</label><input name="email" type="email" value="'+esc(i.email)+'" required></div><div class="field"><label>Wachtwoord (min. 8 tekens, letters en een cijfer)</label><input name="ww" type="password" autocomplete="new-password" required></div><div class="field"><label>Herhaal wachtwoord</label><input name="ww2" type="password" required></div><button class="btn" style="width:100%">Account activeren</button></form>');
$('#if').onsubmit=function(e){e.preventDefault();var f=new FormData(e.target);if(f.get('ww')!==f.get('ww2'))return toast('De wachtwoorden zijn niet gelijk.');var vrij=knopBezig(e.submitter||e.target.querySelector('button'),'Account activeren…');rawCall('acceptInvite',{token:tok,email:f.get('email'),wachtwoord:f.get('ww')}).then(function(r){S.token=r.token;localStorage.setItem('pp_token',r.token);history.replaceState(null,'',location.pathname);window.PP_QUERY={};return refresh()}).then(vrij,function(e){vrij();if(/uitnodiging is/.test(e.message||''))linkOngeldigScherm(e.message);else toast(e.message)})};
}
function resetFormulier(tok){
loginShell('<form id="rf"><p>Kies een nieuw wachtwoord.</p><div class="field"><label>Nieuw wachtwoord</label><input name="ww" type="password" required></div><div class="field"><label>Herhaal</label><input name="ww2" type="password" required></div><button class="btn" style="width:100%">Opslaan</button></form>');
$('#rf').onsubmit=function(e){e.preventDefault();var f=new FormData(e.target);if(f.get('ww')!==f.get('ww2'))return toast('De wachtwoorden zijn niet gelijk.');rawCall('resetWachtwoord',{token:tok,wachtwoord:f.get('ww')},{bezig:'Wachtwoord opslaan…',knop:e.submitter||e.target.querySelector('button')}).then(function(r){window.PP_QUERY={};loginView();toast(r.bericht)}).catch(function(e){if(/verlopen of niet meer geldig/.test(e.message||''))linkOngeldigScherm(e.message);else toast(e.message)})};
}
var NAV_LEZER=[['leesafas','AFAS-controle','⧉'],['jaar','Jaaroverzicht','∑'],['lijsten','Technische lijsten','▤'],['hulp','Hulp','?']];
var NAV=[['vandaag','Start','☀'],['rooster','Rooster','▦'],['uren','Uren','⏱'],['weekuitleg','Weekoverzicht','▤'],['afas','AFAS-hulp','⧉'],['aanvragen','Vrij & ruilen','⇄'],['melden','Melden','!'],['lijsten','Afvinklijsten','☑'],['jaar','Jaaroverzicht','∑'],['team','Collega\'s','☎'],['gegevens','Mijn gegevens','👤'],['verlofkaart','AFAS-verlofkaart','✓'],['beheer','Beheer','⚙',1],['installeren','App installeren','⤓'],['hulp','Hulp','?']];
var NAV_GROEPEN=[['Werk',['vandaag','rooster','uren','weekuitleg','afas','jaar']],['Team',['aanvragen','melden','lijsten','team']],['Beheer',['beheer']],['Jij',['gegevens','verlofkaart','toestellen','installeren','hulp']]];
var NAV_GROEPEN_LEZER=[['Controle',['leesafas','jaar','lijsten']],['Hulp',['toestellen','hulp']]];NAV=NAV.concat(window.PP_NAV_EXTRA||[]);NAV_LEZER=NAV_LEZER.concat(window.PP_NAV_EXTRA||[]);
function navLijst(b){return b.lezer?NAV_LEZER:NAV.filter(function(n){return !n[3]||b.rechten.planner||b.rechten.appbeheerder})}
function navBalkIds(b){return b.lezer?['leesafas','jaar','hulp']:['vandaag','rooster','weekuitleg','afas']}
var NAV_KORT={weekuitleg:'Week',afas:'AFAS',leesafas:'AFAS',jaar:'Jaar'};
function navKnop(n,b,cls){var act=S.view===n[0],kort=cls==='balk'?NAV_KORT[n[0]]:'';return '<button type="button" data-v="'+n[0]+'" class="nav-item'+(cls?' '+cls:'')+(act?' active':'')+'"'+(act?' aria-current="page"':'')+(kort?' aria-label="'+esc(n[1])+'" title="'+esc(n[1])+'"':'')+'><span class="nav-ico" aria-hidden="true">'+n[2]+'</span><span class="nav-lbl"'+(kort?' aria-hidden="true"':'')+'>'+esc(kort||n[1])+'</span>'+navBadge(n[0],b)+'</button>'}
function navGroepenHtml(b,uitsluiten){var nav=navLijst(b),per={};nav.forEach(function(n){per[n[0]]=n});uitsluiten=uitsluiten||[];
return (b.lezer?NAV_GROEPEN_LEZER:NAV_GROEPEN).map(function(g){var items=g[1].filter(function(id){return per[id]&&uitsluiten.indexOf(id)<0}).map(function(id){return navKnop(per[id],b)});
return items.length?'<div class="nav-groep" role="group" aria-label="'+esc(g[0])+'"><div class="nav-groep-kop" aria-hidden="true">'+esc(g[0])+'</div>'+items.join('')+'</div>':''}).join('')}
var VIEW_PLANNER={beheer:1};
function navGeschiedenis(){
if(!S.boot)return;var st={v:S.view};if(S.view==='weekuitleg'&&S.wu)st.wu={pers:S.wu.pers,week:S.wu.week,terug:S.wu.terug||''};
var key=st.v+(st.wu?'|'+st.wu.pers+'|'+st.wu.week:'');
if(S._navPop){S._navPop=false;S._navKey=key;return}
if(S._navKey===key)return;var eerste=!S._navKey;S._navKey=key;
try{var gh=window.google&&google.script&&google.script.history;
if(gh&&gh.push){if(eerste)gh.replace(st,null,st.v);else gh.push(st,null,st.v)}
else if(window.history&&history.pushState){if(eerste)history.replaceState(st,'','#'+st.v);else history.pushState(st,'','#'+st.v)}
}catch(e){}
}
function navTerugNaar(st){if(!st||!st.v||!S.boot)return;S._navPop=true;S.view=st.v;if(st.wu)S.wu=Object.assign({},S.wu||{},st.wu,{dag:'',sleutel:''});render()}
function navDiepeLink(h){h=String(h||'').replace(/^#/,'');if(h&&VIEWS[h])S.view=h}
(function(){try{
window.addEventListener('popstate',function(e){navTerugNaar(e.state)});
window.addEventListener('hashchange',function(){var h=location.hash.replace(/^#/,'');if(S.boot&&h&&VIEWS[h]&&h!==S.view){S.view=h;render()}});
var gh=window.google&&google.script&&google.script.history;if(gh&&gh.setChangeHandler)gh.setChangeHandler(function(e){navTerugNaar(e&&e.state)});
}catch(e){}})();
function render(){
var b=S.boot;if(!b)return;
S.viewGen=(S.viewGen||0)+1;var vk0=S.view+'|'+(S.view==='beheer'?S.btab:''),oudPg=S._vk===vk0?$('#pg'):null,sy=oudPg?window.scrollY:0;S._vk=vk0;
if(b.lezer&&['leesafas','jaar','hulp','weekuitleg','lijsten'].indexOf(S.view)<0)S.view='leesafas';
if(VIEW_PLANNER[S.view]&&!(b.rechten.planner||b.rechten.appbeheerder))S.view='vandaag';
var nav=navLijst(b);
root.innerHTML='<div class="app-shell"><header class="topbar"><img class="logo" src="'+LOGO+'" alt=""><div class="brand-block"><strong>Planning Posthuis</strong><span>Techniek · '+esc(b.instellingen.plaats||'Heerenveen')+' · <span class="ver-label">v'+APP_VERSION+'</span></span></div><div class="top-actions"><span class="who-chip">'+esc(b.gebruiker.voornaam)+' · '+esc(b.gebruiker.functietitel||b.gebruiker.rol)+'</span>'+(b.lezer?'':'<button class="icon-btn" id="mgk" title="Mijn gegevens" aria-label="Mijn gegevens">👤'+(b.mijnGegevensLeeg?'<span class="dot"></span>':'')+'</button><button class="icon-btn bell" id="bell" title="Meldingen">🔔'+(b.ongelezen?'<span class="dot"></span>':'')+'</button>')+'<button class="icon-btn" id="thm" title="Donkere modus">◐</button><button class="icon-btn" id="out" title="Uitloggen">⎋</button></div></header>'+
extraRechtenBanner()+(S.online?'':'<div class="banner offline" style="margin:0;border-radius:0">Offline. Je ziet de laatst opgehaalde gegevens; wijzigingen worden later verstuurd'+(Q.length?' ('+Q.length+' in de wachtrij)':'')+'.</div>')+qFoutBanner()+qVerlopenBanner()+
'<div class="shell-body"><nav class="side-nav" aria-label="Hoofdmenu">'+navGroepenHtml(b)+'</nav><main class="page" id="pg"></main></div>'+
'<nav class="bottom-nav" aria-label="Hoofdmenu (telefoon)">'+(function(){var per={};nav.forEach(function(n){per[n[0]]=n});var ids=navBalkIds(b).filter(function(id){return per[id]});var rest=nav.filter(function(n){return ids.indexOf(n[0])<0});
var badge=0;rest.forEach(function(n){if(n[0]==='afas')badge+=Number(b.afasOpen)||0});var meerAct=rest.some(function(n){return n[0]===S.view})||(S.view==='gegevens'&&ids.indexOf('gegevens')<0);
return ids.map(function(id){return navKnop(per[id],b,'balk')}).join('')+(rest.length?'<button type="button" class="nav-item balk'+(meerAct?' active':'')+'" data-v="meer" aria-haspopup="dialog"'+(meerAct?' aria-current="page"':'')+'><span class="nav-ico" aria-hidden="true">⋯</span><span class="nav-lbl">Meer</span>'+(badge?'<span class="nav-badge" title="Nog in AFAS te zetten">'+badge+'</span>':'')+'</button>':'')})()+'</nav></div>';
root.querySelectorAll('[data-v]').forEach(function(x){x.onclick=function(){if(x.dataset.v==='meer')return meerMenu(nav,navBalkIds(b));if(x.dataset.v==='weekuitleg'&&!b.lezer)return openEigenWeek();S.view=x.dataset.v;render()}});
if($('#bell'))$('#bell').onclick=meldingenView;if($('#mgk'))$('#mgk').onclick=function(){S.gegevensPersoon='';S.view='gegevens';render()};$('#thm').onclick=function(){theme(document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark')};
wireQFout();wireQVerlopen();
$('#out').onclick=function(){var uidQ=storeId();var open=Q.filter(function(x){return x.uid===uidQ}).length+QF.filter(function(x){return x.uid===uidQ}).length;if(open&&!confirm('Er staan nog '+open+' offline wijziging(en) die niet zijn opgeslagen. Bij uitloggen worden ze gewist. Toch uitloggen?'))return;rawCall('logout',{}).catch(function(){});S.token='';S.mem={};S.boot=null;localStorage.removeItem('pp_token');wisStores(true);loginView()};
(VIEWS[S.view]||VIEWS.vandaag)($('#pg'));
if(oudPg)ppHoudOud(oudPg,$('#pg'),sy);
navGeschiedenis();
}
function ppHoudOud(oud,pg,sy){var klaar=[];pg.querySelectorAll('.pp-skelet').forEach(function(s){var c=s.parentNode;while(c&&c!==pg&&!c.id)c=c.parentNode;if(!c||c===pg||klaar.indexOf(c)>=0||!c.contains(s))return;var o=oud.querySelector('#'+c.id);if(!o||o.querySelector('.pp-skelet')||!o.innerHTML.trim())return;klaar.push(c);c.className=o.className;c.innerHTML='<div class="pp-oud" aria-busy="true">'+o.innerHTML+'</div>'});if(sy)window.scrollTo(0,sy)}
function navBadge(id,b){var n=0,title='';if(id==='afas'&&b){n=Number(b.afasOpen)||0;title='Nog in AFAS te zetten'}if(id==='lijsten'&&b){n=(b.afvinklijsten||[]).filter(function(x){return x.status!=='klaar'}).length;title='Open punten op de lijsten'}return n?'<span class="nav-badge" title="'+title+'">'+n+'</span>':''}
function meerMenu(nav,balk){modal('<h2 id="meer-kop">Meer</h2><div class="meer-sheet" role="navigation" aria-labelledby="meer-kop">'+navGroepenHtml(S.boot,balk||[])+'</div>',function(m){m.classList.add('sheet');var mm=m.querySelector('.modal');if(mm){mm.setAttribute('role','dialog');mm.setAttribute('aria-modal','true');mm.setAttribute('aria-labelledby','meer-kop')}
m.querySelectorAll('[data-v]').forEach(function(x){x.onclick=function(){closeModal();if(x.dataset.v==='weekuitleg'&&!S.boot.lezer)return openEigenWeek();S.view=x.dataset.v;render()}});var f=m.querySelector('[data-v]');if(f)try{f.focus()}catch(e){}})}
function openEigenWeek(){openWeekuitleg(S.boot.gebruiker.id,today())}
function weekKaartHtml(){return '<section class="card" id="week-kaart" aria-labelledby="week-kaart-kop" style="margin-bottom:14px"><div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h2 id="week-kaart-kop" style="margin:0">Mijn week · week '+wuWeeknr(wuMaandag(today()))+'</h2><button class="btn small" id="week-open">Volledig weekoverzicht →</button></div><div id="week-kaart-in" class="tiny">'+laadSkelet()+'</div></section>'}
function wireWeekKaart(pg){
var b=S.boot,knop=$('#week-open',pg);if(knop)knop.onclick=openEigenWeek;
var wk=wuMaandag(today());
viaMem('wu|'+b.gebruiker.id+'|'+wk,'getWeekuitleg',{persoonId:b.gebruiker.id,week:wk},function(r){
var el=$('#week-kaart-in');if(!el)return;
el.innerHTML=weekStrookHtml(r,b);
el.querySelectorAll('[data-ws]').forEach(function(x){x.onclick=function(){weekStrookDag(x.dataset.ws,r,b)}});
});
}
var WS_DAG=['zo','ma','di','wo','do','vr','za'];
function wsMin(t){var q=String(t||'').split(':');return (Number(q[0])||0)*60+(Number(q[1])||0)}
function wsU(n){return wuU(n).replace(/,00$/,'').replace(/(,\d)0$/,'$1')}
function wsPlan(b,wk){var me=b.gebruiker.id,td=today(),uit={};
(b.rooster&&b.rooster.diensten||[]).forEach(function(d){
if(d.persoonId!==me||d.datum<wk||d.datum>wuPlus(wk,6)||d.datum<td||(d.status&&d.status!=='gepland'))return;
var bl=(d.blokkenLijst&&d.blokkenLijst.length)?d.blokkenLijst:[{start:d.start,eind:d.eind}];
(uit[d.datum]=uit[d.datum]||[]).push({titel:d.voorstellingTitel||'',dienstId:d.id,voorstellingId:d.voorstellingId,blokken:d.blokken||'',
lijst:bl.map(function(x){var a=wsMin(x.start),e=wsMin(x.eind);if(e<=a)e+=1440;return {a:a,e:e}})})});
return uit}
function weekStrookHtml(r,b){
var wk=wuMaandag(today()),td=today(),dagen={},plan=wsPlan(b,wk),som=r.som||{};
(r.dagen||[]).forEach(function(d){dagen[d.datum]=d});
var rijen=[],lo=1e9,hi=-1e9,gepland=0;
for(var i=0;i<7;i++){var dt=wuPlus(wk,i),d=dagen[dt],pl=(!d&&plan[dt])||null,bars=[],uren=0;
if(d){(d.segmenten||[]).forEach(function(x){var a=wsMin(x.start),e=wsMin(x.eind);if(e<=a)e+=1440;bars.push({a:a,e:e,cls:'f '+(WU_KLEUR[x.soort]||'wu-ger'),t:x.start+'–'+x.eind+' '+(x.label||'')+(x.pct?' '+x.pct+'%':'')})});uren=Number(d.uren||0)}
else if(pl){pl.forEach(function(dn){dn.lijst.forEach(function(x){bars.push({a:x.a,e:x.e,cls:'g',t:'Gepland '+pad(Math.floor(x.a/60)%24)+':'+pad(x.a%60)+'–'+pad(Math.floor(x.e/60)%24)+':'+pad(x.e%60)+(dn.titel?' '+dn.titel:'')});uren+=(x.e-x.a)/60})});gepland+=uren}
bars.forEach(function(x){if(x.a<lo)lo=x.a;if(x.e>hi)hi=x.e});
rijen.push({dt:dt,i:i,d:d,pl:pl,bars:bars,uren:uren})}
var van=lo<1e9?Math.floor(lo/60)*60:9*60,tot=hi>-1e9?Math.ceil(hi/60)*60:23*60;if(tot-van<360)tot=van+360;var span=tot-van;
var as=function(m){var h=Math.floor(m/60)%24;return pad(h)};
var legen=[],h='';
var gew=Number(som.gewerkt||0),con=Number(som.contract||0),schaal=Math.max(con,gew+gepland,1);
h+='<div class="ws-voortgang"><div class="ws-vbalk" role="img" aria-label="Gewerkt '+wsU(gew)+' uur, gepland '+wsU(gepland)+' uur van '+wsU(con)+' uur contract"><span class="ws-v-gew" style="width:'+Math.min(100,gew/schaal*100).toFixed(1)+'%"></span><span class="ws-v-gepl" style="left:'+Math.min(100,gew/schaal*100).toFixed(1)+'%;width:'+Math.min(100-Math.min(100,gew/schaal*100),gepland/schaal*100).toFixed(1)+'%"></span>'+(con>0?'<span class="ws-v-con" style="left:'+Math.min(100,con/schaal*100).toFixed(1)+'%" title="Contract"></span>':'')+'</div>'+
'<div class="ws-vtekst"><b>gewerkt '+wsU(gew)+' u</b> + gepland '+wsU(gepland)+' u <span class="muted">van '+wsU(con)+' u contract</span>'+(gew+gepland>con+0.004&&con>0?' · <span class="ws-boven">'+wsU(gew+gepland-con)+' u boven contract</span>':'')+(Number(som.overwerk||0)>0.004?' · <span class="ws-ow-tekst">overwerk '+wsU(som.overwerk)+' u</span>':'')+'</div></div>';
h+='<div class="ws-as tiny" aria-hidden="true"><span class="ws-as-l"></span><span class="ws-as-m"><span>'+as(van)+'</span><span>'+as(van+span/2)+'</span><span>'+as(tot)+'</span></span><span class="ws-as-r"></span></div>';
rijen.forEach(function(x){
var leeg=!x.bars.length,vandaag=x.dt===td;
if(leeg&&!vandaag){legen.push(WS_DAG[(x.i+1)%7]+' '+Number(x.dt.slice(8)));return}
var lab='<span class="ws-dag"><b>'+WS_DAG[(x.i+1)%7]+'</b> '+Number(x.dt.slice(8))+'</span>';
var bal='<span class="ws-balk">'+x.bars.map(function(y){var l=Math.max(0,(y.a-van)/span*100),w=Math.max(1.2,(y.e-y.a)/span*100);return '<span class="ws-seg '+y.cls+'" style="left:'+l.toFixed(2)+'%;width:'+Math.min(w,100-l).toFixed(2)+'%" title="'+esc(y.t)+'"></span>'}).join('')+'</span>';
var u='<span class="ws-u">'+(leeg?'—':wsU(x.uren))+'</span>';
h+='<button type="button" class="ws-rij'+(vandaag?' ws-vandaag':'')+(x.d?'':' ws-nog')+'" data-ws="'+x.dt+'"'+(vandaag?' aria-current="date"':'')+' aria-label="'+esc(shortDate(x.dt)+(leeg?': geen uren of dienst':x.d?': '+wsU(x.uren)+' uur gewerkt':': '+wsU(x.uren)+' uur gepland'))+'">'+lab+bal+u+'</button>'});
if(legen.length)h+='<div class="tiny muted ws-leeg">Geen uren of dienst: '+legen.join(' · ')+'</div>';
h+='<div class="ws-legenda tiny" aria-hidden="true"><span><i class="wu-sw wu-ger"></i>geroosterd</span><span><i class="wu-sw wu-gw"></i>buiten rooster</span><span><i class="wu-sw wu-ort"></i>ORT</span><span><i class="wu-sw wu-ow"></i>overwerk</span><span><i class="wu-sw ws-gst"></i>gepland</span></div>';
return h;
}
function weekStrookDag(dt,r,b){
var me=b.gebruiker.id;
var uren=((b.uren&&b.uren.uren)||[]).filter(function(u){return u.persoonId===me&&u.datum===dt})[0];
if((r.dagen||[]).some(function(d){return d.datum===dt}))return openWeekuitleg(me,dt);
var pl=wsPlan(b,wuMaandag(today()))[dt];
if(pl&&pl.length){var p0=pl[0];
modal('<h2>'+esc(shortDate(dt))+'</h2>'+pl.map(function(d){return '<p><b>'+esc(d.titel||'Dienst')+'</b> '+verhuurPill(verhuurVanDienst(d))+'<br>'+esc(d.blokken||'')+'</p>'}).join('')+'<div class="actions"><button class="btn" id="ws-rooster">Naar Rooster</button>'+(dt<=today()?'<button class="btn ghost" id="ws-uren">Uren invullen</button>':'')+'</div>',function(m){
$('#ws-rooster',m).onclick=function(){closeModal();S.view='rooster';render()};
var ub=$('#ws-uren',m);if(ub)ub.onclick=function(){closeModal();urenModal({persoonId:me,datum:dt,voorstellingId:p0.voorstellingId||'',dienstId:p0.dienstId||'',roosterBlokken:p0.blokken||'',voorstellingTitel:p0.titel||''})}});
return}
openWeekuitleg(me,dt)}
function modal(html,after){closeModal();var d=document.createElement('div');d.className='modal-back';d.id='mb';d.innerHTML='<div class="modal">'+html+'<div class="actions"><button class="btn ghost" id="mclose">Sluiten</button></div></div>';d.onclick=function(e){if(e.target===d)closeModal()};document.body.appendChild(d);$('#mclose').onclick=closeModal;if(after)after(d)}
function closeModal(){var m=$('#mb');if(m)m.remove()}
// v1.48.45: fout in een venster blijft als balk boven de knoppen staan tot de volgende poging
var MA={t:0,f:null};
function maZet(e,f){var mb=$('#mb');if(mb&&f!==false&&mb.contains(e)){MA.t=Date.now();MA.f=f;mb.querySelectorAll('.modal-fout').forEach(function(x){x.remove()})}}
document.addEventListener('submit',function(e){maZet(e.target,e.target)},true);
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(b&&b.id!=='mclose')maZet(b,b.form||b.closest('form'))},true);
function fail(e){var t=(e&&e.message)||String(e),mb=$('#mb');toast(t);if(!mb||Date.now()-MA.t>120000)return;mb.querySelectorAll('.modal-fout').forEach(function(x){x.remove()});
var f=MA.f&&mb.contains(MA.f)?MA.f:null,a=f?f.querySelectorAll('.actions'):[],z=a.length?a[a.length-1]:f?null:$('#mclose').parentNode,d=document.createElement('div');
d.className='banner bad modal-fout';d.setAttribute('role','alert');d.innerHTML='<b>Niet opgeslagen</b> — ';d.appendChild(document.createTextNode(t));if(z)z.parentNode.insertBefore(d,z);else f.appendChild(d);try{d.scrollIntoView({block:'nearest'})}catch(x){}}
function initials(n){return String(n||'?').slice(0,2).toUpperCase()}
function persoonNaam(id){var p=(S.boot.personen||[]).filter(function(x){return x.id===id})[0];return p?p.voornaam:''}
function ploegDagLabel(id,d,s,kort){s=s||S.ploegStatus;if(!s||!d)return'';var u=[];
(s.aanvragen||[]).forEach(function(a){if(a.persoonId===id&&d>=a.van&&d<=(a.tot||a.van)){var t={vakantie:'vakantie',vrij:'vrij',tvt:'tijd voor tijd',sterdag:'sterdag'}[String(a.soort||'').toLowerCase()]||'verlof';if(u.indexOf(t)<0)u.push(t)}});
(s.ziek||[]).forEach(function(z){if(z.persoonId===id&&d>=z.van&&d<=(z.tot||z.van)&&u.indexOf('ziek')<0)u.push('ziek')});
(s.beschikbaarheid||[]).forEach(function(b){if(b.persoonId!==id||b.datum!==d)return;var t=b.status==='niet'?'niet beschikbaar'+(b.dagdeel&&b.dagdeel!=='hele dag'?' ('+b.dagdeel+')':''):b.status==='beperkt'?(kort?'beperkt':'beperkt beschikbaar'):b.status==='wel'?(kort?'graag':'graag inzetten'):'';if(t&&u.indexOf(t)<0)u.push(t)});
return u.join(', ')}
function flMap(r){return(r&&r.flVanaf)||(S.ploegStatus&&S.ploegStatus.flVanaf)||(S.boot&&S.boot.rooster&&S.boot.rooster.flVanaf)||{}}
function isFlDag(id,d,r){var v=flMap(r)[id];return !!v&&!!d&&d>=v}
function flUniek(r){var m=flMap(r),ps=((S.boot&&S.boot.personen)||[]).filter(function(p){return p.status!=='geblokkeerd'});return((S.boot&&S.boot.freelancers)||[]).filter(function(f){var fn=String(f.voornaam||'').trim().toLowerCase(),fe=String(f.email||'').trim().toLowerCase();return !ps.some(function(p){return(fe&&String(p.email||'').trim().toLowerCase()===fe)||(m[p.id]&&String(p.voornaam||'').trim().toLowerCase()===fn)})})}
function optsPersonen(sel,datum){var opt=function(p){var l=datum?ploegDagLabel(p.id,datum):'';return'<option value="'+esc(p.id)+'"'+(p.id===sel?' selected':'')+'>'+esc(p.voornaam)+(l?' — '+esc(l):'')+'</option>'};var all=(S.boot.personen||[]).filter(function(p){return p.status!=='geblokkeerd'});if(!datum)return all.map(opt).join('');var fl=all.filter(function(p){return isFlDag(p.id,datum)}),vast=all.filter(function(p){return !isFlDag(p.id,datum)});return fl.length?vast.map(opt).join('')+'<optgroup label="Freelancers met eigen login">'+fl.map(opt).join('')+'</optgroup>':vast.map(opt).join('')}
function locatieActief(l){return String((l&&l.actief)||'ja').toLowerCase()!=='nee'}
function uniekLoc(l){var g={};return(l||[]).filter(function(x){var id=x&&x.id;if(!id)return true;if(g[id])return false;g[id]=1;return true})} // v1.48.51: ontdubbeld op id
function optsLocaties(sel){var official=['Theaterzaal','Jachtweide','Sociëteitszaal','Zolderkamer','Het Kwartet','Commissiekamer','Foyer','Kantoor'];var lijst=uniekLoc(S.boot.locaties).filter(function(l){return locatieActief(l)||l.id===sel});lijst.sort(function(a,b){var ia=official.indexOf(a.naam),ib=official.indexOf(b.naam);if(ia<0)ia=100;if(ib<0)ib=100;if(ia!==ib)return ia-ib;return String(a.naam||'').localeCompare(String(b.naam||''),'nl')});return lijst.map(function(l){return'<option value="'+esc(l.id)+'"'+(l.id===sel?' selected':'')+'>'+esc(l.naam)+'</option>'}).join('')}
function formObj(f){var o={};new FormData(f).forEach(function(v,k){o[k]=v});
(f.querySelectorAll?f.querySelectorAll('input.tijd-24'):[]).forEach(function(el){var n=normTijd(el.value);if(n&&el.name){o[el.name]=n}});return o}
function copyBtn(v){return'<span class="copy">'+esc(v)+'</span> <button class="btn ghost small" data-copy="'+esc(v)+'">Kopieer</button>'}
function wireCopy(el){el.querySelectorAll('[data-copy]').forEach(function(b){b.onclick=function(){var v=b.dataset.copy;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(function(){toast('Gekopieerd: '+v)}).catch(function(){var t=document.createElement('textarea');t.value=v;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();toast('Gekopieerd: '+v)})}})}
function overdrachtWie(o){var w=o.geschrevenOp?shortDate(o.geschrevenOp):'';return '<b>'+esc(o.van||'')+'</b> <span class="tiny">· geschreven '+esc(w)+(o.tijd?' om '+esc(o.tijd):'')+(o.voorstellingTitel?' · bij '+esc(o.voorstellingTitel):'')+'</span>'}
function overdrachtHtml(lijst,opts){opts=opts||{};if(!lijst||!lijst.length)return '';
return '<div class="banner info ovd-blok"><b>Overdracht</b>'+lijst.map(function(o){return '<div class="ovd-item">'+overdrachtWie(o)+'<div>'+esc(o.tekst)+'</div></div>'}).join('')+'</div>'}
function overdrachtLokaal(w){if(!w||!S.boot)return;var b=S.boot;
function zet(v){if(!v||v.id!==w.voorstellingId)return;v.overdracht=(v.overdracht||[]).filter(function(x){return x.id!==w.id}).concat([w])}
((b.rooster&&b.rooster.voorstellingen)||[]).forEach(zet);(b.vandaag||[]).forEach(function(i){zet(i.voorstelling)});
if(!w.voorstellingId){b.overdrachtVandaag=(b.overdrachtVandaag||[]).filter(function(x){return x.id!==w.id}).concat([w])}}
function showCard(it,opts){
var v=it.voorstelling;var me=S.boot.gebruiker.id;
var bz=(v.bijzonderheden||[]);
return'<article class="card accent show-card'+stCl(v)+'"><div class="row" style="justify-content:space-between"><div><h2>'+esc(v.titel)+'</h2><div class="tiny">'+esc(v.gezelschap||'')+(v.genre?' · '+esc(v.genre):'')+'</div></div><div>'+soortPill(v.soort)+' '+verhuurPill(v)+stPill(v)+(v.ruilenToegestaan==='nee'?'<span class="pill warn">Ruilen niet toegestaan</span> ':'')+'<span class="pill">'+esc(v.locatieNaam)+'</span></div></div>'+
'<div class="show-meta"><span>🛠 Techniek <b>'+esc(tijdTxt(v.techniekStart,v.techniekEind))+'</b> '+tkLabel(v)+'</span>'+((v.aanvang||v.ovaticStart||extraAanvangLijst(v).length)?'<span>🎭 Aanvang <b>'+aanvangMetExtra(v)+'</b>'+(v.ovaticEind?' (einde '+esc(v.ovaticEind)+')':'')+'</span>':'')+(v.aankomst?'<span>🚚 Aankomst techniek gezelschap <b>'+esc(v.aankomst)+'</b></span>':'')+(tlWaarschuwing(v,it.diensten.length))+(v.contactNaam?'<span>📞 '+esc(v.contactNaam)+(v.contactTel?' · <a href="tel:'+esc(String(v.contactTel).replace(/[^0-9+]/g,''))+'">'+esc(v.contactTel)+'</a>':'')+'</span>':'')+'</div>'+
(v.notitie?'<div class="banner info"><b>Notitie</b> — '+esc(v.notitie)+'</div>':'')+overdrachtHtml(v.overdracht)+persInfoHtml(v.personeelInfo)+(bz.length?'<div class="banner info"><b>Bijzonderheden</b><ul style="margin:6px 0 0;padding-left:18px">'+bz.map(function(b){return'<li><b>'+esc(b.titel)+'</b> — '+esc(b.tekst)+'</li>'}).join('')+'</ul></div>':'')+bijlagenHtml(v)+uploadZoneHtml(v.id,{compact:true})+
'<div class="ploeg">'+it.diensten.map(function(d){var n=d.persoonNaam||d.freelancerNaam;return'<div class="person"><div class="avatar" style="'+(d.freelancerId?'background:#70706F':d.persoonId===me?'background:var(--red)':'')+'">'+initials(n)+'</div><div><div class="nm">'+esc(n)+(d.freelancerId?' <span class="pill">freelance</span>':'')+'</div><div class="tiny">'+(d.rol&&d.rol!=='techniek'?'<b>'+esc(d.rol)+'</b> · ':'')+esc(blokTxt(d))+(d.pauzeMin?' · pauze '+esc(d.pauzeMin)+' min':'')+'</div></div></div>'}).join('')+'</div>'+
'<div class="actions">'+stKnop(v)+(v.driveUrl&&isPlannerUi()?'<a class="btn ghost small" target="_blank" rel="noopener" href="'+esc(v.driveUrl)+'">📁 Technische lijsten in Drive</a>':'')+'<button class="btn ghost small" data-ovd="'+esc(v.id)+'">Overdracht</button><button class="btn ghost small" data-eva="'+esc(v.id)+'">Evaluatie (optioneel)</button></div></article>';
}
function bijlagenLijst(v){
if(!v)return [];
if(v.bijlagen&&v.bijlagen.length)return v.bijlagen;
return (S.boot.bijlagen||[]).filter(function(b){return b.voorstellingId===v.id});
}
function heeftBijlagen(v){return bijlagenLijst(v).length>0}
function isPlannerUi(){var b=S.boot;return !!(b&&b.rechten&&(b.rechten.planner||b.rechten.hoofd))}
function tkOntbr(v){return isPlannerUi()&&!!vSt(v)&&!(v.techniekStart&&v.techniekEind)}
function tkLabel(v,c){return tkOntbr(v)?'<span class="pill warn tkw" title="Vul techniek begin en eind in">⚠ '+(c?'geen techniektijden':'techniektijden ontbreken')+'</span> ':''}
function tkBanner(vs,w,k){var n=vs.filter(tkOntbr).length;return n?'<div class="banner warn tkb"'+(k?' role="button" tabindex="0" style="cursor:pointer"':'')+'>⚠ '+n+(n>1?' activiteiten':' activiteit')+w+' zonder techniektijden'+(k?' · tik om ze in te vullen':'')+'</div>':''}
function bijlageLink(b){if(!b)return'';return b.driveBestandId||b.driveUrl||b.id?'<a href="#" data-bijlage-open="'+esc(b.id)+'">'+esc(b.naam)+'</a>':esc(b.naam)}
function b64NaarBlob(b64,mime){var bin=atob(b64),n=bin.length,u=new Uint8Array(n);for(var i=0;i<n;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:mime||'application/octet-stream'})}
function bijlagePlatform(){
try{if(window.PP_DESKTOP&&window.PP_DESKTOP.invoke)return 'desktop'}catch(e){}
try{var C=window.Capacitor;if(C&&C.isNativePlatform&&C.isNativePlatform()){var p=C.getPlatform?C.getPlatform():'';if(p==='android'||p==='ios')return p}}catch(e){}
return 'web';
}
function bijlageMime(r){var m=String(r.mime||'').toLowerCase(),n=String(r.naam||'').toLowerCase();
var ext0=n.slice(n.lastIndexOf('.')+1);
if(/^(docx|doc|xlsx|xls)$/.test(ext0)&&(!m||m==='application/pdf'||m==='application/octet-stream'))m='';
if(m&&m!=='application/octet-stream')return m;
var ext=n.slice(n.lastIndexOf('.')+1);return {pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',txt:'text/plain',mp3:'audio/mpeg',
docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',doc:'application/msword',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',xls:'application/vnd.ms-excel'}[ext]||'application/octet-stream'}
function bijlageToonInApp(r,blob,mime,plat){
var url=URL.createObjectURL(blob),naam=r.naam||'bestand';
var toon=/^application\/pdf$/.test(mime)||/^image\//.test(mime)||/^text\//.test(mime)||/^audio\//.test(mime);
var kijker='';
if(toon&&/^audio\//.test(mime))kijker='<audio controls style="width:100%" src="'+url+'"></audio>';
else if(toon&&/^image\//.test(mime))kijker='<img alt="'+esc(naam)+'" src="'+url+'" style="max-width:100%;max-height:65vh;display:block;margin:0 auto">';
else if(toon)kijker='<iframe title="'+esc(naam)+'" src="'+url+'" style="width:100%;height:65vh;border:1px solid var(--line);border-radius:8px"></iframe>';
var f=null;try{f=new File([blob],naam,{type:mime})}catch(e){}
var kanDelen=!!(f&&navigator.share&&navigator.canShare&&navigator.canShare({files:[f]}));
var mobiel=(plat==='android'||plat==='ios');
var geenOpslaan=mobiel&&kanDelen;
var uitleg=mobiel?(kanDelen?'Tik op “Openen of delen…” en kies de app waarmee je het bestand wilt openen.':'Dit bestand kan hier niet worden getoond.'):'Dit bestand kan hier niet worden getoond. Sla het op en open het met de bijbehorende app.';
modal('<h2>'+esc(naam)+'</h2>'+(kijker||'<p>'+uitleg+'</p>')+'<div class="actions"><button type="button" class="btn" id="bl-deel"'+(kanDelen?'':' hidden')+'>Openen of delen…</button><button type="button" class="btn ghost" id="bl-bewaar"'+(geenOpslaan?' hidden':'')+'>Opslaan</button></div>',function(md){
$('#bl-bewaar',md).onclick=function(){downloadBlob(naam,blob)};
var deel=$('#bl-deel',md);
if(kanDelen)deel.onclick=function(){navigator.share({files:[f],title:naam}).catch(function(){})};
});
setTimeout(function(){URL.revokeObjectURL(url)},10*60*1000);
}
function openBestandResult(r,plat,w){
var mime=bijlageMime(r),blob=b64NaarBlob(r.base64,mime),naam=r.naam||'bestand';
if(plat==='desktop'){
return window.PP_DESKTOP.invoke('open_bestand',{naam:naam,base64:r.base64}).then(function(){toast('Geopend met het standaardprogramma.')},function(e){toast('Openen lukte niet ('+String(e&&e.message||e)+'). Je kunt het bestand opslaan.');bijlageToonInApp(r,blob,mime)});
}
if(plat==='android'||plat==='ios'){
bijlageToonInApp(r,blob,mime,plat);return;
}
var url=URL.createObjectURL(blob);
if(w&&!w.closed){try{w.location.href=url;return}catch(e){}}
var a=document.createElement('a');a.href=url;a.download=naam;document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},1000);
}
function openBijlage(id){
var plat=bijlagePlatform();
var w=null;
if(plat==='web'){try{w=window.open('','_blank')}catch(e){w=null}
if(w){try{w.document.write('<p style="font-family:sans-serif">Bestand wordt geopend…</p>')}catch(e){}}}
toast('Bestand ophalen…');
API('bijlageOpenen',{bijlageId:id}).then(function(r){return openBestandResult(r,plat,w)}).catch(function(e){if(w&&!w.closed)try{w.close()}catch(x){}fail(e)});
}
function openHandleiding(btn){
var plat=bijlagePlatform(),w=null;
if(plat==='web'){try{w=window.open('','_blank')}catch(e){w=null}
if(w){try{w.document.write('<p style="font-family:sans-serif">Handleiding wordt geladen…</p>')}catch(e){}}}
if(btn)btn.disabled=true;
if(!S.handleidingPdf)toast('Handleiding ophalen…');
(S.handleidingPdf?Promise.resolve(S.handleidingPdf):API('getHandleiding',{}).then(function(r){S.handleidingPdf=r;return r})).then(function(r){if(btn)btn.disabled=false;return openBestandResult(r,plat,w)}).catch(function(e){if(btn)btn.disabled=false;if(w&&!w.closed)try{w.close()}catch(x){}fail(e)});
}
document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('[data-bijlage-open]'):null;if(!a)return;e.preventDefault();openBijlage(a.getAttribute('data-bijlage-open'))});
function bijlagenHtml(v,opts){
opts=opts||{};
var lijst=bijlagenLijst(v);
if(!lijst.length) return opts.leeg?'<p class="muted">Geen technische lijsten gekoppeld aan deze voorstelling.</p>':'';
var lab={rider:'Technische lijst',kaplijst:'Kaplijst',document:'Document',apparatuur:'Apparatuur'};
return '<div class="banner info"><b>Technische lijsten</b><ul style="margin:6px 0 0;padding-left:18px">'+lijst.map(function(b){var d=b.duplicaatVan?' <span class="pill">duplicaat</span>':'';return '<li>'+esc(lab[b.soort]||b.soort)+': '+bijlageLink(b)+d+(b.notitie?' <span class="tiny">'+esc(b.notitie)+'</span>':'')+ontkoppelKnop(b)+'</li>'}).join('')+'</ul></div>';
}
function ontkoppelKnop(b){if(!b||!b.voorstellingId||!uploadMag())return'';return ' <button type="button" class="btn ghost small ontkoppel" data-ontkoppel="'+esc(b.id)+'" data-ontkoppel-vs="'+esc(b.voorstellingId)+'" title="Deze technische lijst loskoppelen van de voorstelling. Het bestand blijft in Drive staan.">Ontkoppelen</button>'}
function ontkVsTitel(vid){var v=(((S.boot&&S.boot.rooster)||{}).voorstellingen||[]).filter(function(x){return x.id===vid})[0];return v?v.titel:'deze voorstelling'}
function ontkLokaal(id,item){
function upd(arr){if(!Array.isArray(arr))return;for(var i=0;i<arr.length;i++)if(arr[i]&&arr[i].id===id)arr[i]=Object.assign({},arr[i],item)}
function vs(v){if(v&&Array.isArray(v.bijlagen))v.bijlagen=v.bijlagen.filter(function(b){return b.id!==id})}
var b=S.boot;if(!b)return;
((b.rooster&&b.rooster.voorstellingen)||[]).forEach(vs);(b.vandaag||[]).forEach(function(i){vs(i.voorstelling)});
upd(b.bijlagen);if(b.beheer)upd(b.beheer.bijlagen);if(S.L)upd(S.L.bijlagen);
if(typeof BJ_LUI!=='undefined'&&BJ_LUI.lijst)upd(BJ_LUI.lijst);
if(S.ntk){S.ntk=null}
try{schrijfStore(b)}catch(e){}
memWis(['rooster|','roostersig|','beheer'],'');
}
document.addEventListener('click',function(e){
var kn=e.target&&e.target.closest?e.target.closest('[data-ontkoppel]'):null;if(!kn)return;
e.preventDefault();
var id=kn.dataset.ontkoppel,vid=kn.dataset.ontkoppelVs;
if(!confirm('Deze technische lijst loskoppelen van '+ontkVsTitel(vid)+'?\n\nHet bestand blijft in Drive staan en komt weer bij "Nog te koppelen". De automatische analyse, pianomelding en voorstellen van deze lijst bij deze voorstelling vervallen.'))return;
kn.disabled=true;
API('ontkoppelLijst',{bijlageId:id}).then(function(r){
ontkLokaal(id,(r&&r.item)||{voorstellingId:'',notitie:''});
toast('Losgekoppeld. Het bestand staat weer bij "Nog te koppelen".');
var w=document.querySelector('#bl-wrap');
var v=(((S.boot&&S.boot.rooster)||{}).voorstellingen||[]).filter(function(x){return x.id===vid})[0];
if(w&&v&&document.querySelector('#mb,.modal-back,.modal'))w.innerHTML=bijlagenHtml(v,{leeg:true});
refresh({achtergrond:true});
if(S.view==='beheer')render();
}).catch(function(err){kn.disabled=false;fail(err)});
});
var UPL_EXT=['pdf','doc','docx','xls','xlsx','jpg','jpeg','png','txt'],UPL_MAX=8*1024*1024;
function uploadMag(){var r=(S.boot&&S.boot.rechten)||{};return !!r.planner&&!isAB()}
var KOPPEL_VS={lijst:null,bezig:false,op:0,fout:false};
function koppelVsVan(){return ymd(add(pd(today()),-30))}
function koppelVsBron(){
var vol=KOPPEL_VS.lijst,basis=((S.boot&&S.boot.rooster)||{}).voorstellingen||[];
if(!vol)return basis;
var ids={};vol.forEach(function(v){ids[v.id]=true});
return vol.concat(basis.filter(function(v){return !ids[v.id]}));
}
function koppelVsLijst(){var van=koppelVsVan();
return koppelVsBron().filter(function(v){return String(v.datum||'')>=van&&v.status!=='geannuleerd'}).sort(function(a,b){return a.datum<b.datum?-1:a.datum>b.datum?1:String(a.titel||'').localeCompare(String(b.titel||''))})}
function koppelVsLaad(klaar){
if(KOPPEL_VS.lijst&&Date.now()-KOPPEL_VS.op<120000){if(klaar)klaar();return}
if(KOPPEL_VS.bezig){if(klaar)(KOPPEL_VS.wacht=KOPPEL_VS.wacht||[]).push(klaar);return}
KOPPEL_VS.bezig=true;KOPPEL_VS.wacht=klaar?[klaar]:[];
API('getRooster',{van:koppelVsVan(),tot:'2099-12-31'}).then(function(r){
if(r&&Array.isArray(r.voorstellingen)){KOPPEL_VS.lijst=r.voorstellingen;KOPPEL_VS.op=Date.now();KOPPEL_VS.fout=false}
}).catch(function(){KOPPEL_VS.fout=true}).then(function(){
KOPPEL_VS.bezig=false;var w=KOPPEL_VS.wacht||[];KOPPEL_VS.wacht=[];w.forEach(function(f){try{f()}catch(e){}})
});
}
function koppelVsZoekTekst(v){return (shortDate(v.datum)+' '+String(v.datum||'').slice(0,10).split('-').reverse().join('-')+' '+String(v.datum||'')+' '+String(v.titel||'')+' '+String(v.gezelschap||'')).toLowerCase()}
function koppelVsPast(v,zoek){zoek=String(zoek||'').toLowerCase().trim();if(!zoek)return true;var t=koppelVsZoekTekst(v);return zoek.split(/\s+/).every(function(w){return t.indexOf(w)>=0})}
function koppelVsVulSelect(sel,leegTekst,groepen){
if(!sel)return;var gekozen=sel.value,zoek=sel.dataset.zoek||'',lijst=koppelVsLijst();
var h='<option value="">'+leegTekst+'</option>';
function o(v){return '<option value="'+esc(v.id)+'"'+(v.id===gekozen?' selected':'')+'>'+shortDate(v.datum)+' · '+esc(v.titel)+'</option>'}
var zicht=lijst.filter(function(v){return v.id===gekozen||koppelVsPast(v,zoek)});
if(groepen){var nu=today(),na=zicht.filter(function(v){return v.datum>=nu}),voor=zicht.filter(function(v){return v.datum<nu}).reverse();
h+=(na.length?'<optgroup label="Komend">'+na.map(o).join('')+'</optgroup>':'')+(voor.length?'<optgroup label="Geweest (laatste 30 dagen)">'+voor.map(o).join('')+'</optgroup>':'');
}else h+=zicht.map(o).join('');
sel.innerHTML=h;if(gekozen)sel.value=gekozen;
}
function koppelVsZoekVeld(sel){
var z=document.createElement('input');z.type='search';z.className='vs-zoek';z.placeholder='Zoek op datum, titel of gezelschap';z.setAttribute('aria-label','Zoek een voorstelling');z.autocomplete='off';
z.value=sel.dataset.zoek||'';
z.oninput=function(){sel.dataset.zoek=z.value;if(sel.classList.contains('ntk-vs'))koppelVsVulSelect(sel,'Kies een voorstelling…',true);else koppelVsVulSelect(sel,'Nog niet koppelen (later koppelen)',false)};
z.onkeydown=function(e){if(e.key==='Enter')e.preventDefault()};
return z;
}
function koppelVsUploadBijwerken(root){
if(!root)return;
root.querySelectorAll('select.upl-vs').forEach(function(sel){
if(!sel.previousElementSibling||!sel.previousElementSibling.classList||!sel.previousElementSibling.classList.contains('vs-zoek'))sel.parentNode.insertBefore(koppelVsZoekVeld(sel),sel);
koppelVsVulSelect(sel,'Nog niet koppelen (later koppelen)',false);
});
if(root.querySelector('select.upl-vs'))koppelVsLaad(function(){if(document.body.contains(root))root.querySelectorAll('select.upl-vs').forEach(function(sel){koppelVsVulSelect(sel,'Nog niet koppelen (later koppelen)',false)})});
}
function uplVoorstellingen(){return koppelVsLijst()}
function uploadZoneHtml(vid,opts){
if(!uploadMag())return '';opts=opts||{};
var kies=opts.kies?'<div class="field upl-keuze"><label>Koppelen aan voorstelling</label><select class="upl-vs"><option value="">Nog niet koppelen (later koppelen)</option>'+uplVoorstellingen().map(function(v){return '<option value="'+esc(v.id)+'">'+shortDate(v.datum)+' · '+esc(v.titel)+'</option>'}).join('')+'</select></div>':'';
return '<div class="uplzone'+(opts.compact?' compact':'')+'" data-upl="'+esc(vid||'')+'">'+kies+'<div class="upl-rij"><div class="upl-tekst"><b>'+(opts.titel||'Technische lijst toevoegen')+'</b><span class="tiny"> Sleep bestanden hierheen of kies ze. PDF, Word, Excel, JPG, PNG of TXT, tot 8 MB per bestand.</span></div><button type="button" class="btn small" data-upl-kies>Bestand kiezen</button></div><input type="file" class="upl-file" multiple hidden accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.txt"><div class="upl-voortgang" hidden><progress max="1" value="0"></progress> <span class="tiny upl-tel"></span></div><ul class="upl-lijst" role="status" aria-live="polite"></ul></div>';
}
function uplHeeftBestanden(e){var t=e&&e.dataTransfer&&e.dataTransfer.types;return !!t&&[].indexOf.call(t,'Files')>=0}
var uplDropBlok=false;
function uplBlokkeerLosDrop(){if(uplDropBlok)return;uplDropBlok=true;['dragover','drop'].forEach(function(ev){window.addEventListener(ev,function(e){if(document.querySelector('.uplzone')&&uplHeeftBestanden(e))e.preventDefault()},false)})}
function uplLees(file){return new Promise(function(res,rej){var fr=new FileReader();fr.onerror=function(){rej(new Error('Het bestand kon niet gelezen worden.'))};fr.onload=function(){var r=String(fr.result||'');var i=r.indexOf(',');res(i>=0?r.slice(i+1):'')};fr.readAsDataURL(file)})}
function uplControle(f){
var n=String(f.name||''),i=n.lastIndexOf('.'),ext=i>0?n.slice(i+1).toLowerCase():'';
if(UPL_EXT.indexOf(ext)<0)return 'Dit bestandstype mag niet. Toegestaan: PDF, Word, Excel, JPG, PNG en TXT.';
if(!f.size)return 'Het bestand is leeg.';
if(f.size>UPL_MAX)return 'Te groot ('+(f.size/1048576).toFixed(1).replace('.',',')+' MB, maximaal 8 MB).';
return '';
}
function uplLokaal(item){
if(!item||!S.boot)return;var b=S.boot;
function zet(v){if(!v||v.id!==item.voorstellingId)return;v.bijlagen=bijlagenLijst(v).slice().concat([item])}
((b.rooster&&b.rooster.voorstellingen)||[]).forEach(zet);(b.vandaag||[]).forEach(function(i){zet(i.voorstelling)});
if(Array.isArray(b.bijlagen))b.bijlagen.push(item);
if(b.beheer&&Array.isArray(b.beheer.bijlagen))b.beheer.bijlagen.push(item);
if(S.L&&S.L!==b.beheer&&Array.isArray(S.L.bijlagen)&&S.L.bijlagen.indexOf(item)<0)S.L.bijlagen.push(item);
if(typeof BJ_LUI!=='undefined'&&Array.isArray(BJ_LUI.lijst)&&!BJ_LUI.lijst.some(function(x){return x.id===item.id}))BJ_LUI.lijst.push(item);
}
function uplSync(mislukt){try{schrijfStore(S.boot)}catch(e){}memWis(['rooster|','roostersig|','beheer'],'');if(!mislukt)refresh({achtergrond:true})}
function wireUpload(root,klaar,voorstellingVoorModal){
if(!root||!uploadMag())return;uplBlokkeerLosDrop();
try{koppelVsUploadBijwerken(root)}catch(e){}
root.querySelectorAll('.uplzone').forEach(function(z){
if(z.dataset.gebonden)return;z.dataset.gebonden='1';
var inp=z.querySelector('.upl-file'),lijst=z.querySelector('.upl-lijst'),btn=z.querySelector('[data-upl-kies]'),vg=z.querySelector('.upl-voortgang'),bezig=false;
function vidNu(){var s=z.querySelector('.upl-vs');return s?s.value:(z.dataset.upl||'')}
btn.onclick=function(){if(!bezig)inp.click()};
inp.onchange=function(){var f=[].slice.call(inp.files||[]);inp.value='';start(f)};
['dragenter','dragover'].forEach(function(ev){z.addEventListener(ev,function(e){if(!uplHeeftBestanden(e))return;e.preventDefault();try{e.dataTransfer.dropEffect='copy'}catch(x){}z.classList.add('is-over')})});
z.addEventListener('dragleave',function(e){if(!e.relatedTarget||!z.contains(e.relatedTarget))z.classList.remove('is-over')});
z.addEventListener('drop',function(e){e.preventDefault();z.classList.remove('is-over');if(e.dataTransfer)start([].slice.call(e.dataTransfer.files||[]))});
function start(files){
if(!files.length)return;
if(bezig){toast('Even wachten: er worden nog bestanden verstuurd.');return}
bezig=true;z.classList.add('bezig');btn.disabled=true;lijst.innerHTML='';
var vid=vidNu(),pg=vg.querySelector('progress'),tel=vg.querySelector('.upl-tel'),klaarN=0,gelukt=[],mislukt=0;
var regels=files.map(function(f){var li=document.createElement('li');li.className='upl-wacht';li.innerHTML='<span class="upl-naam"></span> <span class="upl-stat tiny">wacht…</span>';li.querySelector('.upl-naam').textContent=f.name;lijst.appendChild(li);return li});
function stat(i,tekst,klas){regels[i].className=klas;regels[i].querySelector('.upl-stat').textContent=tekst}
vg.hidden=false;pg.max=files.length;pg.value=0;tel.textContent='0 van '+files.length;
function stap(i){
if(i>=files.length)return Promise.resolve();
var f=files[i],fout=uplControle(f);
function af(){klaarN++;pg.value=klaarN;tel.textContent=klaarN+' van '+files.length}
if(fout){stat(i,'✗ '+fout,'upl-fout');mislukt++;af();return stap(i+1)}
stat(i,'lezen…','upl-bezig');
return uplLees(f).then(function(b64){
stat(i,'versturen…','upl-bezig');
return rawCall('uploadRider',{voorstellingId:vid,naam:f.name,base64:b64}).then(function(r){
if(!r||!r.keuzeNodig)return r;
stat(i,'nieuwe versie?','upl-bezig');
return (window.PP_LIJST?Promise.resolve():laadDeel('lijsten')).then(function(){return window.uplVersieKeuze(f.name,r.kandidaten)}).then(function(k){
if(!k)return {geannuleerd:true};
stat(i,'versturen…','upl-bezig');
return rawCall('uploadRider',{voorstellingId:vid,naam:f.name,base64:b64,versieKeuze:k.keuze,vervangtId:k.id||''});
});
});
}).then(function(r){
if(r&&r.geannuleerd){stat(i,'– geannuleerd, niets toegevoegd','upl-fout');af();return}
gelukt.push(r.item);uplLokaal(r.item);stat(i,'✓ opgeslagen'+(r.map?' in '+r.map:'')+(r.gekoppeld?'':' (nog niet gekoppeld)'),'upl-ok');af();
}).catch(function(e){mislukt++;stat(i,'✗ '+((e&&e.message)||'Niet gelukt.'),'upl-fout');af()}).then(function(){return stap(i+1)});
}
stap(0).then(function(){
bezig=false;z.classList.remove('bezig');btn.disabled=false;
toast(gelukt.length?(gelukt.length+(gelukt.length===1?' bestand':' bestanden')+' toegevoegd'+(mislukt?', '+mislukt+' mislukt':'')):'Niets toegevoegd: '+mislukt+' mislukt');
if(gelukt.length){uplSync(mislukt);if(klaar)klaar(gelukt,mislukt);analyseNa(gelukt.filter(function(x){return x&&x.voorstellingId}).map(function(x){return x.id}))}
});
}
});
}
function laToast(r){if(!r)return'';if(r.ai){return r.fout?'Niet naar de AI gestuurd: '+r.fout:r.overgeslagen?'':'Naar de AI gestuurd; de uitkomst komt vanzelf binnen'}if(r.fout)return'Lijst niet gelezen: '+r.fout;if(r.overgeslagen)return'Deze versie is al gelezen';var g=r.signalen;return'Lijst gelezen: '+r.punten+' punt(en)'+(r.piano==='nodig'?' · piano/vleugel: stemmer regelen':r.piano==='controleren'?' · piano/vleugel: even controleren':'')+(g&&(g.rood||g.oranje)?' · check '+(g.rood||0)+' rood, '+(g.oranje||0)+' oranje':'')}
function analyseNa(ids){(ids||[]).forEach(function(id){API('analyseerLijst',{bijlageId:id}).then(function(r){if(!r.overgeslagen)toast(laToast(r));memWis(['beheer']);if(r.piano&&r.piano!=='geen')refresh({achtergrond:true})}).catch(function(){})})}
function persInfoHtml(t){return t?'<div class="banner info pers-info"><b>Belangrijkste info voor het personeel</b><div style="white-space:pre-line;margin-top:4px">'+esc(t)+'</div></div>':''}
function pianoBlok(b){var l=b.pianoMeldingen||[];if(!l.length||!b.rechten.planner||isAB())return'';
function rij(x){var c=x.status==='geregeld';return'<label class="piano-rij"><input type="checkbox" data-piano="'+esc(x.id)+'"'+(c?' checked':'')+'> <span><b>'+esc((function(s){if(!s)return'';var d=pd(String(s).slice(0,10));return DAG[d.getDay()]+' '+d.getDate()+' '+MND[d.getMonth()]+' '+d.getFullYear()})(x.datum))+'</b> · '+esc(x.titel)+(x.niveau==='controleren'?' <span class="pill warn">even controleren</span>':'')+(c?' <span class="tiny muted">'+esc(x.geregeldNaam)+' '+esc(String(x.geregeldOp).slice(0,10).split('-').reverse().join('-'))+'</span>':'')+(x.toelichting?'<br><span class="tiny muted">'+esc(x.toelichting)+'</span>':'')+'</span></label>'}
var o=l.filter(function(x){return x.status!=='geregeld'}).map(rij).join(''),g=l.filter(function(x){return x.status==='geregeld'});
return'<div class="card piano-blok">'+(o?'<h2>Pianostemmer regelen</h2>'+o:'')+(g.length?'<details><summary class="tiny">Geregeld ('+g.length+')</summary>'+g.map(rij).join('')+'</details>':'')+'</div>'}
function wirePiano(pg){pg.querySelectorAll('[data-piano]').forEach(function(c){c.onchange=function(){var id=c.dataset.piano,aan=c.checked,x=(S.boot.pianoMeldingen||[]).filter(function(y){return y.id===id})[0],oud=x&&{status:x.status,geregeldNaam:x.geregeldNaam,geregeldOp:x.geregeldOp};
optimistisch({actie:'zetPianoGeregeld',payload:{id:id,geregeld:aan},lokaal:function(){if(x){x.status=aan?'geregeld':'open';render()}},terug:function(){if(x){x.status=oud.status;x.geregeldNaam=oud.geregeldNaam;x.geregeldOp=oud.geregeldOp;render()}else c.checked=!aan},klaar:function(r){if(x&&r&&r.item){x.status=r.item.status;x.geregeldNaam=r.item.geregeldNaam;x.geregeldOp=r.item.geregeldOp}try{schrijfStore(S.boot)}catch(e){}if(!x)render()}})}})}
// v1.48.44: notitie van een activiteit (zoals Mark die bij de activiteit invult) ook zichtbaar in het rooster, het Ploeg-venster en het detailvenster.
function vsNotitie(v){return String((v&&v.notitie)||'').trim()}
function vsNotitieBanner(v){var n=vsNotitie(v);return n?'<div class="banner info vs-notitie"><b>Notitie</b> — '+esc(n)+'</div>':''}
function openRoosterVoorstelling(v,dienst){
if(!v)return;
var meta=[];
if(v.techniekStart||v.techniekEind)meta.push('Techniek '+esc(tijdTxt(v.techniekStart,v.techniekEind)));
if(tkOntbr(v))meta.push(tkLabel(v));
if(v.aanvang||v.ovaticStart||extraAanvangLijst(v).length)meta.push('Aanvang '+aanvangMetExtra(v,(normTijd(v.aanvang||v.ovaticStart)||v.aanvang||v.ovaticStart))+((v.ovaticEind&&!extraAanvangLijst(v).length)?'–'+esc(normTijd(v.ovaticEind)||v.ovaticEind):''));
if(v.aankomst)meta.push('Aankomst '+esc(normTijd(v.aankomst)||v.aankomst));
modal('<h2>'+esc(v.titel)+' '+verhuurPill(v)+stPill(v)+'</h2><p class="lede">'+shortDate(v.datum)+(v.locatieNaam?' · '+esc(v.locatieNaam):'')+(v.gezelschap?' · '+esc(v.gezelschap):'')+'</p>'+(stKnop(v)?'<p>'+stKnop(v)+'</p>':'')+
(meta.length?'<p class="tiny">'+meta.join(' · ')+'</p>':'')+vsNotitieBanner(v)+
(dienst?'<p class="tiny">Dienst: '+esc(blokTxt(dienst))+(dienst.persoonNaam||dienst.freelancerNaam?' · '+esc(dienst.persoonNaam||dienst.freelancerNaam):'')+(dienst.rol&&dienst.rol!=='techniek'?' · '+esc(dienst.rol):'')+'</p>':'')+
persInfoHtml(v.personeelInfo)+'<div id="bl-wrap">'+bijlagenHtml(v,{leeg:true})+'</div>'+uploadZoneHtml(v.id)+
(v.driveUrl&&isPlannerUi()?'<div class="actions"><a class="btn ghost small" target="_blank" rel="noopener" href="'+esc(v.driveUrl)+'">📁 Map in Drive</a></div>':''),function(m){stWire(m);wireUpload(m,blKlaar(v,m))});
}
function tlWaarschuwing(v,n){var tl=Number(v.tlTechnici);if(!v.tlTechnici&&v.tlTechnici!==0)return'';if(!tl)return'';return'<span>👥 TL: '+tl+' technici van het huis · ingepland '+n+(n<tl?' <span class="pill warn">te weinig</span>':'')+'</span>'}
function blKlaar(v,m){return function(items){var l=bijlagenLijst(v).slice();items.forEach(function(it){if(!l.some(function(x){return x.id===it.id}))l.push(it)});v.bijlagen=l;var w=$('#bl-wrap',m);if(w)w.innerHTML=bijlagenHtml(v,{leeg:true})}}
function overdrachtAchtergrond(o,msg,na){
if(!String(o.tekst||'').trim())return toast('Vul een overdracht in.');
var sleutel='ovd|'+JSON.stringify(o);if(AGO.bezig[sleutel])return;AGO.bezig[sleutel]=1;
var b=S.boot,g=b.gebruiker,tmp='tmp_'+Date.now().toString(36);
var w={id:tmp,tekst:o.tekst,van:g.voornaam,vanPersoonId:g.id,voorstellingId:o.voorstellingId||'',voorstellingTitel:'',geschrevenOp:'',tijd:'',aangemaakt:''};
var snap=JSON.stringify({r:((b.rooster&&b.rooster.voorstellingen)||[]).map(function(v){return v.overdracht||null}),v:(b.vandaag||[]).map(function(i){return (i.voorstelling&&i.voorstelling.overdracht)||null}),o:b.overdrachtVandaag||null});
function wis(id){function z(v){if(v&&v.overdracht)v.overdracht=v.overdracht.filter(function(x){return x.id!==id})}((b.rooster&&b.rooster.voorstellingen)||[]).forEach(z);(b.vandaag||[]).forEach(function(i){z(i.voorstelling)});if(b.overdrachtVandaag)b.overdrachtVandaag=b.overdrachtVandaag.filter(function(x){return x.id!==id})}
achtergrondOpslaan({actie:'saveOverdracht',payload:o,bericht:msg,mislukt:'Opslaan mislukt, notitie teruggezet',
lokaal:function(){overdrachtLokaal(w);if(na)na();schrijfStore(b);render()},
verzoen:function(r){if(r&&r.weergave){wis(tmp);overdrachtLokaal(r.weergave);schrijfStore(b);render()}delete AGO.bezig[sleutel]},
terug:function(){var s=JSON.parse(snap);((b.rooster&&b.rooster.voorstellingen)||[]).forEach(function(v,i){if(s.r[i])v.overdracht=s.r[i];else delete v.overdracht});(b.vandaag||[]).forEach(function(i,k){if(i.voorstelling){if(s.v[k])i.voorstelling.overdracht=s.v[k];else delete i.voorstelling.overdracht}});if(s.o)b.overdrachtVandaag=s.o;else delete b.overdrachtVandaag;schrijfStore(b);render();delete AGO.bezig[sleutel]}});
}
function wireShow(el){
stWire(el);wireUpload(el,function(items,mislukt){if(!mislukt)render()});
el.querySelectorAll('[data-ovd]').forEach(function(b){b.onclick=function(){modal('<h2>Overdrachtsnotitie</h2><p class="tiny">Voor de volgende ploeg. De notitie staat bij deze voorstelling en op het dagstartscherm van de voorstellingsdag, met je naam en wanneer je hem schreef. Na middernacht (tot 06:00) telt hij als de werkdag van gisteren.</p><form id="of"><div class="field"><textarea name="tekst" required></textarea></div><button class="btn">Opslaan</button></form>',function(m){$('#of',m).onsubmit=function(e){e.preventDefault();var vid=b.dataset.ovd,t=formObj(e.target).tekst;closeModal();overdrachtAchtergrond({voorstellingId:vid,tekst:t},'Overdracht opgeslagen bij deze voorstelling',null)}})}});
el.querySelectorAll('[data-eva]').forEach(function(b){b.onclick=function(){modal('<h2>Evaluatie</h2><p class="tiny">Helemaal optioneel. Een paar tikken is genoeg.</p><form id="ef"><div class="field"><label>Hoe ging het? (1–5)</label><select name="cijfer"><option></option><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select></div><div class="field"><label>Wat ging goed</label><input name="pluspunten"></div><div class="field"><label>Wat kon beter</label><input name="minpunten"></div><div class="field"><label>Tip voor volgende keer</label><input name="verbetering"></div><button class="btn">Opslaan</button></form>',function(m){$('#ef',m).onsubmit=function(e){e.preventDefault();var o=formObj(e.target);o.voorstellingId=b.dataset.eva;API('saveEvaluatie',o).then(function(){closeModal();toast('Bedankt!')}).catch(fail)}})}});
}
var VIEWS=window.PP_VIEWS={};if(window.PP_TOESTELLEN_UI)VIEWS.toestellen=window.PP_TOESTELLEN_UI.view;
VIEWS.vandaag=function(pg){
var b=S.boot;var mijn=b.rooster.diensten.filter(function(d){return d.persoonId===b.gebruiker.id&&d.datum>=today()}).sort(function(a,c){return a.datum<c.datum?-1:1}).slice(0,4);
pg.innerHTML='<h1>Goedendag, '+esc(b.gebruiker.voornaam)+'</h1><p class="lede">'+nlDate(today())+'</p>'+'<div class="start-uren">'+urenKnopKaart()+'</div>'+pianoBlok(b)+weekKaartHtml()+
(b.rechten.planner&&(b.actiepuntenOpen||b.onderhoudBinnenkort)?'<div class="banner warn">'+(b.actiepuntenOpen?'<b>'+b.actiepuntenOpen+'</b> open actiepunt(en) · ':'')+(b.onderhoudBinnenkort?'<b>'+b.onderhoudBinnenkort+'</b> keuring/onderhoud binnenkort':'')+' <a href="#" id="gob">Naar beheer →</a></div>':'')+  (b.riderSignalenOpen?'<div class="banner warn" id="rider-signaal-banner"><b>'+b.riderSignalenOpen+'</b> rider-signaal'+(b.riderSignalenOpen===1?'':'en')+': een technische lijst vraagt iets wat we niet (zeker) hebben. <a href="#" id="gorider">Naar de Techniek-check →</a></div>':'')+(b.afasOpen?'<div class="banner warn"><b>'+b.afasOpen+'</b> regel'+(b.afasOpen===1?'':'s')+' nog in AFAS zetten. <a href="#" id="goafas">Naar AFAS-hulp →</a></div>':'')+
(b.mijnGegevensLeeg?'<div class="banner info">👤 Vul je <b>woonadres</b> (of km enkele reis) en telefoonnummer in bij <a href="#" id="mgh">Mijn gegevens →</a> Nodig voor reiskosten bij overwerk. Je vindt het ook altijd rechtsboven onder 👤.</div>':'')+
'<div class="start-blokken">'+overdrachtHtml(b.overdrachtVandaag)+'<div class="layout-split"><section class="start-vandaag"><h2>Vandaag in het theater</h2>'+(b.vandaag.length?b.vandaag.map(function(i){return showCard(i)}).join(''):'<div class="card muted">Geen voorstellingen vandaag.</div>')+'</section><aside class="grid start-aside"><div class="card start-volgende"><h2>Mijn volgende diensten</h2>'+(mijn.length?mijn.map(function(d){return'<div style="padding:6px 0;border-bottom:1px solid var(--line)"><b>'+shortDate(d.datum)+'</b> · '+esc(tijdTxt(d.start,d.eind))+'<div class="tiny">'+esc(d.voorstellingTitel)+' '+verhuurPill(verhuurVanDienst(d))+'· '+esc(d.rol)+'</div></div>'}).join(''):'<p class="muted">Geen diensten gepland.</p>')+'<div class="actions"><button class="btn small" id="ziek">Ziek melden</button><button class="btn ghost small" id="ical">Agenda koppelen</button></div></div>'+
'<div class="card start-storingen"><h2>Open storingen</h2>'+(b.openStoringen.length?b.openStoringen.map(function(s){return'<div style="margin-bottom:8px"><span class="pill bad">open</span> <b>'+esc(s.titel)+'</b><div class="tiny">'+esc(s.omschrijving)+'</div></div>'}).join(''):'<p class="muted">Geen.</p>')+'</div></aside></div></div>';
wireShow(pg);wireWeekKaart(pg);wirePiano(pg);
var g=$('#gob');if(g)g.onclick=function(e){e.preventDefault();S.view='beheer';render()};
var gr=$('#gorider');if(gr)gr.onclick=function(e){e.preventDefault();S.btab='riders';S.view='beheer';render()};
var ga=$('#goafas');if(ga)ga.onclick=function(e){e.preventDefault();S.view='afas';render()};
var mgh=$('#mgh');if(mgh)mgh.onclick=function(e){e.preventDefault();S.gegevensPersoon='';S.view='gegevens';render()};
var urk=$('#urnu');if(urk)urk.onclick=openUrenVandaag;
wireOntbrekend(pg);
$('#ziek').onclick=ziekModal;$('#ical').onclick=function(){API('getIcalUrl').then(function(r){modal('<h2>Rooster in je agenda</h2><p>Voeg deze link toe als <i>agenda-abonnement</i> (Google Agenda: “Andere agenda’s → Via URL”, iPhone: Instellingen → Agenda → Accounts → Voeg geabonneerde agenda toe). Wijzigingen komen er vanzelf in.</p><p>'+copyBtn(r.url)+'</p>',wireCopy)}).catch(fail)};
};
function ziekModal(){
var b=S.boot||{};var hoofd=(b.personen||[]).filter(function(p){return /hoofd/i.test(String(p.rol||''))&&p.id!==(b.gebruiker||{}).id})[0];
var tel=hoofd&&hoofd.telefoon?'<a class="btn" href="tel:'+esc(String(hoofd.telefoon).replace(/[^0-9+]/g,''))+'">Bel '+esc(hoofd.voornaam)+'</a>':'';
modal('<h2>Ziek? Zo meld je je ziek</h2><ol><li><b>Bel vóór 09:00 uur</b> je leidinggevende'+(hoofd?' ('+esc(hoofd.voornaam)+')':' (Mark)')+'. Telefonisch, dus niet via sms, mail, WhatsApp of deze app.</li><li>Registreer daarna je ziekmelding in het <b>HR-portaal</b>.</li><li>Beter? Meld je op dezelfde manier beter.</li></ol><p class="tiny">Zo staat het in het verzuimprotocol (2.1). Mark zet je afwezigheid in de planning en regelt vervanging. In de app komt geen medische informatie.</p>'+(tel?'<div class="actions">'+tel+'</div>':''));
}
function urenBalk(U,id,ws){var u=U&&U[id]&&U[id][ymd(ws)];if(!u||!(u[0]||u[1]))return'';var c=u[0],p=u[1],n=function(x){return String(Math.round(x*10)/10).replace('.',',')};var q=u.length>3&&u[3]!==null&&u[3]!==undefined&&Number(u[3])>0?Number(u[3]):null;
var d=q!==null?q:c,f=d?p/d:0,tt=q!==null?'Contract deze week · ingepland / weekdoel':'Ingepland / contract deze week';
return'<div class="ub" title="'+esc(tt)+'">'+(c?'<span style="display:block">'+n(c)+'u contract</span>':'')+'<span style="display:block">'+n(p)+(d?' / '+n(d):'')+'</span>'+(d?'<i><b class="'+(f>1.25?'r':f>1?'o':'')+'" style="width:'+Math.min(100,Math.round(f*100))+'%"></b></i>':'')+'</div>'}
VIEWS.rooster=function(pg){
var b=S.boot;if(!S.weekStart){var t=pd(today());S.weekStart=add(t,-((t.getDay()+6)%7))}
var ws=S.weekStart,we=add(ws,6);
S.roosterGen=(S.roosterGen||0)+1;var roosterGen=S.roosterGen;
pg.innerHTML='<div class="weekbar"><div><h1>Rooster</h1><p class="lede">Week '+isoWeek(ws)+' · '+ws.getDate()+' '+MND[ws.getMonth()]+' – '+we.getDate()+' '+MND[we.getMonth()]+'</p><div class="row" style="gap:6px;margin-top:4px">'+weekMaandPills(ws,we)+'</div></div><div class="row"><button class="btn ghost small" id="pw">‹ Vorige</button><button class="btn ghost small" id="tw">Deze week</button><button class="btn ghost small" id="nw">Volgende ›</button>'+roosterZoomKnoppen()+'</div></div><div id="rg" class="muted">'+laadSkelet()+'</div><div id="rsig"></div>';
roosterZoomKoppel();
$('#pw').onclick=function(){S.weekStart=add(ws,-7);render()};$('#nw').onclick=function(){S.weekStart=add(ws,7);render()};$('#tw').onclick=function(){S.weekStart=null;render()};
function roosterUitBoot(van,tot){
var r=S.boot&&S.boot.rooster;if(!r||!r.van||!r.tot||S.boot._vuil)return null;
if(van<r.van||tot>r.tot)return null;
return {van:van,tot:tot,voorstellingen:(r.voorstellingen||[]).filter(function(v){return v.datum>=van&&v.datum<=tot}),diensten:(r.diensten||[]).filter(function(d){return d.datum>=van&&d.datum<=tot}),openDiensten:r.openDiensten||[],uren:r.uren,flVanaf:r.flVanaf,aanvragen:(r.aanvragen||[]).filter(function(a){return a.van<=tot&&(a.tot||a.van)>=van}),beschikbaarheid:(r.beschikbaarheid||[]).filter(function(x){return x.datum>=van&&x.datum<=tot})};
}
function tekenRooster(r){
if(roosterGen!==S.roosterGen)return;
if(!r)return;
var days=[];for(var i=0;i<7;i++)days.push(ymd(add(ws,i)));
var stv={};r.voorstellingen.forEach(function(v){stv[v.id]=vSt(v)});var sc=function(x){return stv[x.voorstellingId]==='c'?' st-c':''};var feest={};(b.feestdagen||[]).forEach(function(f){feest[f.datum]=f.naam});
var closed=function(d){return(b.sluitingen||[]).filter(function(s){return d>=s.van&&d<=s.tot})[0]};
var wk0=ymd(ws);var rows=[{id:'_show',naam:'Voorstelling'}].concat(b.personen.filter(function(p){return p.status!=='geblokkeerd'&&!isFlDag(p.id,wk0,r)}).map(function(p){return{id:p.id,naam:p.voornaam}})).concat([{id:'_fl',naam:'Freelancers'},{id:'_open',naam:'Open diensten'}]);
var h='<div class="weekgrid"><div class="hd"></div>'+days.map(function(d){return'<div class="hd"><b>'+DAG[pd(d).getDay()]+' '+pd(d).getDate()+'</b>'+(feest[d]?'<br><span class="pill red">'+esc(feest[d])+'</span>':'')+'</div>'}).join('');
var flKand=flUniek(r).map(function(f){return{id:f.id,naam:f.voornaam}}).concat(b.personen.filter(function(p){return p.status!=='geblokkeerd'&&flMap(r)[p.id]}).map(function(p){return{id:p.id,naam:p.voornaam,vanaf:flMap(r)[p.id]}}));
rows.forEach(function(row){
h+='<div class="hd" style="text-align:left;'+(row.id===b.gebruiker.id?'color:var(--red);font-weight:700':'')+'">'+esc(row.naam)+(row.id[0]!=='_'?urenBalk(r.uren,row.id,ws):'')+'</div>';
days.forEach(function(d){
var cl=closed(d);var inner='';
if(row.id==='_show'){inner=r.voorstellingen.filter(function(v){return v.datum===d}).map(function(v){return'<div class="vcel tap'+stCl(v)+'" data-vid="'+esc(v.id)+'"'+(isPlannerUi()?' data-ploeg="1"':'')+' role="button" tabindex="0"><b>'+esc(v.titel)+'</b> '+soortPill(v.soort)+' '+verhuurPill(v)+stPill(v)+(heeftBijlagen(v)?' <span class="pill">lijsten</span>':'')+'<div class="tiny">'+esc(v.locatieNaam)+(v.techniekStart?' · '+esc(tijdTxt(v.techniekStart,v.techniekEind)):'')+'</div>'+(tkOntbr(v)?'<div>'+tkLabel(v,1)+'</div>':'')+((v.aanvang||v.ovaticStart||extraAanvangLijst(v).length)?'<div class="tiny">aanvang '+aanvangMetExtra(v)+'</div>':'')+(v.aankomst?'<div class="tiny">aankomst '+esc(v.aankomst)+'</div>':'')+(vsNotitie(v)?'<div class="tiny vs-notitie" style="font-style:italic;margin-top:2px;overflow-wrap:anywhere" title="Notitie: '+esc(vsNotitie(v))+'">📝 '+esc(vsNotitie(v))+'</div>':'')+'</div>'}).join('')||(cl?'<span class="tiny">'+esc(cl.naam)+'</span>':'')}
else if(row.id==='_fl'){inner=r.diensten.filter(function(x){return x.datum===d&&(x.freelancerId||(x.persoonId&&isFlDag(x.persoonId,d,r)))}).map(function(x){return'<span class="shift fl tap'+sc(x)+'"'+(isPlannerUi()?' data-pd="1"':'')+' data-vid="'+esc(x.voorstellingId)+'" data-did="'+esc(x.id)+'" role="button" tabindex="0" title="'+esc(x.voorstellingTitel)+'">'+esc(x.freelancerNaam||x.persoonNaam)+(x.rol&&x.rol!=='techniek'?' ('+esc(x.rol)+')':'')+'<br>'+esc(blokTxt(x))+'</span>'}).join('')}
else if(row.id==='_open'){inner=r.openDiensten.filter(function(o){var v=r.voorstellingen.filter(function(v){return v.id===o.voorstellingId})[0];return v&&v.datum===d&&o.status==='open'}).map(function(o){return'<span class="shift open">'+esc(tijdTxt(o.start,o.eind))+' <button class="btn small" data-claim="'+esc(o.id)+'" style="padding:1px 6px;margin-top:2px">Ik doe hem</button></span>'}).join('')}
else{inner=r.diensten.filter(function(x){return x.datum===d&&x.persoonId===row.id&&!isFlDag(row.id,d,r)}).map(function(x){return'<span class="shift tap'+sc(x)+'"'+(isPlannerUi()?' data-pd="1"':'')+' data-vid="'+esc(x.voorstellingId)+'" data-did="'+esc(x.id)+'" role="button" tabindex="0" title="'+esc(x.voorstellingTitel)+(x.pauzeMin?' · pauze '+esc(x.pauzeMin)+' min':'')+'">'+esc(blokTxt(x))+'<br>'+esc(x.voorstellingTitel)+(x.rol&&x.rol!=='techniek'?' · '+esc(x.rol):'')+'</span>'}).join('')}
if(row.id[0]!=='_'&&!isFlDag(row.id,d,r)){var bl=ploegDagLabel(row.id,d,r,1);if(bl)inner+='<div class="tiny" style="opacity:.6;font-size:10px">'+esc(bl)+'</div>'}
if(row.id==='_fl'){flKand.forEach(function(k){if(k.vanaf&&d<k.vanaf)return;var bl=ploegDagLabel(k.id,d,r,1);if(bl)inner+='<div class="tiny" style="opacity:.6;font-size:10px">'+esc(k.naam)+' — '+esc(bl)+'</div>'})}
var cp=isPlannerUi()&&row.id[0]!=='_'&&!isFlDag(row.id,d,r)&&!r.diensten.some(function(x){return x.datum===d&&x.persoonId===row.id})&&rpVoorst(r,d).length;
h+='<div class="cell'+(d===today()&&row.id==='_show'?' today':'')+(cl?' closed':'')+'"'+(cp?' data-cp="'+esc(row.id)+'" data-cd="'+d+'" role="button" tabindex="0" style="cursor:pointer" title="Toevoegen aan een activiteit"':'')+'>'+inner+'</div>';
});
});
h+='</div><p class="tiny" style="margin-top:8px">Rood = vast personeel, grijs = freelancer, oranje = open dienst. Gearceerd = theater gesloten. Meerdere tijden achter elkaar = dagdelen met pauze ertussen. Tik op een voorstelling of op een geplande dienst om de technische lijsten te openen.</p>';h=weekConceptBanner(ws,we)+tkBanner(r.voorstellingen,' deze week',1)+h;
$('#rg').className='';$('#rg').innerHTML=h;
var tkb=$('.tkb',$('#rg'));if(tkb){tkb.style.marginBottom='8px';tkb.onclick=function(){S.view='beheer';S.btab='voorstellingen';render()};tkb.onkeydown=function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();tkb.click()}}}
roosterZoomNaTekenen();
var mdx=$('#mdx');if(mdx&&isPlannerUi()){var cm={};r.voorstellingen.forEach(function(v){var m=v.datum.slice(0,7),s=maandStatus(m);if(v.status==='concept'&&s&&s.status==='definitief')cm[m]=1});mdx.innerHTML=Object.keys(cm).map(mdKnop).join('');mdWire(mdx)}
mdWire($('#rg').parentNode);
$('#rg').querySelectorAll('[data-claim]').forEach(function(x){x.onclick=function(ev){ev.stopPropagation();API('claimOpenDienst',{id:x.dataset.claim}).then(function(){toast('Aangevraagd. Mark keurt het goed.');render()}).catch(fail)}});
$('#rg').querySelectorAll('[data-cp]').forEach(function(x){x.onclick=function(){rpToevoegen(x.dataset.cp,x.dataset.cd,r)};x.onkeydown=function(ev){if(ev.target===x&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();x.click()}}});
$('#rg').querySelectorAll('[data-vid]').forEach(function(x){
x.onclick=function(ev){
if(ev.target.closest&&ev.target.closest('[data-claim]'))return;
var v=r.voorstellingen.filter(function(z){return z.id===x.dataset.vid})[0];
if(!v)return;
if(x.dataset.ploeg){S.ploegBron=r;return ploegModal(v)}
var dienst=x.dataset.did?r.diensten.filter(function(z){return z.id===x.dataset.did})[0]:null;
if(x.dataset.pd&&dienst){S.ploegBron=r;S.ploegBewerk=dienst.id;return ploegModal(v)} // v1.48.55: dienst openen om te wijzigen (dagdelen, tijden, rol) met Opslaan; weghalen kan in het ploeg-venster
openRoosterVoorstelling(v,dienst);
};
x.onkeydown=function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();x.click()}};
});
}
function tekenSignalen(r){
var el=$('#rsig');if(!el||roosterGen!==S.roosterGen||!r)return;
var van=ymd(ws),tot=ymd(we);
var lijst=(r.signalen||[]).filter(function(s){return s.datum<=tot&&(s.soort==='max160'||s.soort==='vrijeZaterdag'?s.datum.slice(0,7)===van.slice(0,7)||s.datum.slice(0,7)===tot.slice(0,7)||(s.soort==='max160'&&s.datum>=ymd(add(ws,-21))):s.datum>=van)});
if(!lijst.length){el.innerHTML='';return}
el.innerHTML='<div class="card" style="margin-top:12px" id="rooster-signalen"><h2>Let op in het rooster <span class="pill">'+lijst.length+'</span></h2><p class="tiny">Zachte signalen uit de Werktijdenregeling en de Posthuisregeling. Ze blokkeren niets; afwijken kan op verzoek van de medewerker of in overleg.</p><ul>'+lijst.map(function(s){return'<li>'+esc(s.tekst)+'</li>'}).join('')+'</ul></div>';
}
if(b.rechten.planner)viaMem('roostersig|'+ymd(ws)+'|'+ymd(we),'getRoosterSignalen',{van:ymd(ws),tot:ymd(we)},tekenSignalen);
var lokaal=roosterUitBoot(ymd(ws),ymd(we));
if(lokaal) tekenRooster(lokaal);
viaMem('rooster|'+ymd(ws)+'|'+ymd(we),'getRooster',{van:ymd(ws),tot:ymd(we)},tekenRooster);
};
function mdKnop(ym){return'<button type="button" class="btn small" data-mdef="'+ym+'">Definitief maken</button>'}
function mdPill(ym){var r=maandStatus(ym);if(r||!isPlannerUi())return maandPill(ym);var p=ym.split('-');return'<span class="pill warn">'+(MNDL[+p[1]-1]||ym)+' '+p[0]+': concept</span>'}
function mdWire(el){el.querySelectorAll('[data-mdef]').forEach(function(x){x.onclick=function(){var m=x.dataset.mdef,p=m.split('-'),n=(MNDL[+p[1]-1]||m)+' '+p[0];if(!confirm('Rooster van '+n+' definitief maken? Concept-activiteiten in deze maand worden definitief en het team krijgt één melding.'))return;x.disabled=true;act('saveRoosterMaand',{maand:m,status:'definitief',vastzetten:true,melden:true,ookActiviteiten:true},'Rooster '+n+' is definitief').then(function(){render()})}})}
function weekMaandPills(ws,we){var a=ymd(ws).slice(0,7),c=ymd(we).slice(0,7),h='';[a,c].filter(function(m,i){return i===0||m!==a}).forEach(function(m){h+=mdPill(m);var r=maandStatus(m);if(isPlannerUi()&&(!r||r.status!=='definitief'))h+=mdKnop(m)});return h+'<span id="mdx"></span>'}
function weekConceptBanner(ws,we){var a=maandStatus(ymd(ws).slice(0,7)),c=maandStatus(ymd(we).slice(0,7));var con=[a,c].filter(function(x){return x&&x.status==='concept'})[0];return con?'<div class="banner warn" style="margin-bottom:8px">Conceptrooster (versie '+esc(con.versie)+'). Tijden en namen kunnen nog wijzigen.</div>':''}
var RZ_STAPPEN=[1,0.85,0.7,0.6,0.5,0.42,0.35];
function roosterZoomLees(){try{var v=localStorage.getItem('pp_rooster_zoom');if(v==='fit')return 'fit';var n=parseFloat(v);if(n>0&&n<=1)return n}catch(e){}return 1}
function roosterZoomBewaar(v){try{localStorage.setItem('pp_rooster_zoom',String(v))}catch(e){}}
function roosterZoomKnoppen(){
return '<span class="rz-knoppen" id="rzk" role="group" aria-label="Roosterzoom" hidden>'+
'<button type="button" class="btn ghost small" id="rz-uit" aria-label="Uitzoomen" title="Uitzoomen">−</button>'+
'<button type="button" class="btn ghost small rz-pct" id="rz-pct" aria-label="Zoom terug naar 100%" title="Terug naar 100%">100%</button>'+
'<button type="button" class="btn ghost small" id="rz-in" aria-label="Inzoomen" title="Inzoomen">+</button>'+
'<button type="button" class="btn ghost small" id="rz-heel" aria-pressed="false" title="De hele week in beeld">Hele week</button></span>';
}
function rzDelen(){
var rg=$('#rg');if(!rg)return null;
var g=rg.querySelector('.weekgrid');if(!g)return null;
var wrap=g.closest?g.closest('.rz-wrap'):null;
if(!wrap){
wrap=document.createElement('div');wrap.className='rz-wrap';
var sizer=document.createElement('div');sizer.className='rz-sizer';
g.parentNode.insertBefore(wrap,g);wrap.appendChild(sizer);sizer.appendChild(g);
}
return {rg:rg,wrap:wrap,sizer:wrap.querySelector('.rz-sizer'),grid:g};
}
function rzMaten(d){
var g=d.grid,bewaar={w:g.style.width,t:g.style.transform};g.style.width='';g.style.transform='';
var nat=Math.max(g.scrollWidth,g.offsetWidth);
g.style.width=bewaar.w;g.style.transform=bewaar.t;
var avail=d.wrap.clientWidth;
return {nat:nat,avail:avail,fit:avail>0&&nat>0?Math.min(1,avail/nat):1};
}
function rzEffectief(keuze,fit){
var z=keuze==='fit'?fit:Number(keuze)||1;
if(z>1)z=1;if(z<fit)z=fit;return z;
}
function roosterZoomToepassen(keuze,anker){
var d=rzDelen();if(!d)return;
var m=rzMaten(d);
var nodig=m.nat>m.avail+2;
var k=$('#rzk');if(k)k.hidden=!nodig;
var z=nodig?rzEffectief(keuze===undefined?roosterZoomLees():keuze,m.fit):1;
var g=d.grid,sizer=d.sizer,wrap=d.wrap;
var slVoor=wrap.scrollLeft,stVoor=window.scrollY||0;
if(z>=0.999){
g.style.width='';g.style.transform='';g.style.position='';
sizer.style.width='';sizer.style.height='';wrap.classList.remove('rz-geschaald');
}else{
g.style.width=m.nat+'px';g.style.transformOrigin='0 0';g.style.transform='scale('+z+')';
sizer.style.width=Math.ceil(m.nat*z)+'px';
sizer.style.height=Math.ceil(g.offsetHeight*z)+'px';
wrap.classList.add('rz-geschaald');
}
if(anker&&anker.oud>0){wrap.scrollLeft=(anker.inhoud)*z-anker.scherm}
else if(slVoor){wrap.scrollLeft=slVoor}
d.wrap.dataset.zoom=String(Math.round(z*1000)/1000);
var pct=$('#rz-pct');if(pct)pct.textContent=Math.round(z*100)+'%';
var heel=$('#rz-heel');if(heel){var isFit=nodig&&z<=m.fit+0.004;heel.setAttribute('aria-pressed',isFit?'true':'false');heel.classList.toggle('active',isFit)}
var uit=$('#rz-uit');if(uit)uit.disabled=nodig&&z<=m.fit+0.004;
var inn=$('#rz-in');if(inn)inn.disabled=z>=0.999;
}
function roosterZoomZet(keuze){roosterZoomBewaar(keuze);roosterZoomToepassen(keuze)}
function roosterZoomStap(richting){
var d=rzDelen();if(!d)return;
var m=rzMaten(d);var huidig=rzEffectief(roosterZoomLees(),m.fit);
var stappen=RZ_STAPPEN.filter(function(s){return s>=m.fit-0.004});if(stappen.indexOf(m.fit)<0)stappen.push(m.fit);
var doel=huidig;
if(richting<0){for(var i=0;i<stappen.length;i++){if(stappen[i]<huidig-0.004){doel=stappen[i];break}}}
else{for(var j=stappen.length-1;j>=0;j--){if(stappen[j]>huidig+0.004){doel=stappen[j];break}}}
roosterZoomZet(Math.abs(doel-m.fit)<0.004&&richting<0?'fit':doel);
}
function roosterZoomKoppel(){
var u=$('#rz-uit'),i=$('#rz-in'),p=$('#rz-pct'),h=$('#rz-heel');
if(u)u.onclick=function(){roosterZoomStap(-1)};
if(i)i.onclick=function(){roosterZoomStap(1)};
if(p)p.onclick=function(){roosterZoomZet(1)};
if(h)h.onclick=function(){roosterZoomZet(h.getAttribute('aria-pressed')==='true'?1:'fit')};
if(!window.__rzResize){window.__rzResize=true;var t=null;window.addEventListener('resize',function(){clearTimeout(t);t=setTimeout(function(){if(S.view==='rooster')roosterZoomToepassen()},150)});
window.addEventListener('orientationchange',function(){setTimeout(function(){if(S.view==='rooster')roosterZoomToepassen()},300)})}
}
function roosterZoomNaTekenen(){
roosterZoomToepassen();
var d=rzDelen();if(!d||d.wrap.dataset.pinch)return;d.wrap.dataset.pinch='1';
var start=null;
function afstand(t){var dx=t[0].clientX-t[1].clientX,dy=t[0].clientY-t[1].clientY;return Math.sqrt(dx*dx+dy*dy)}
d.wrap.addEventListener('touchstart',function(ev){
if(ev.touches.length!==2){start=null;return}
var dd=rzDelen();if(!dd)return;var m=rzMaten(dd);roosterZoomToepassen();if(m.nat<=m.avail+2){start=null;return}
var z=rzEffectief(roosterZoomLees(),m.fit);
var rect=dd.wrap.getBoundingClientRect();
var mid=(ev.touches[0].clientX+ev.touches[1].clientX)/2-rect.left;
start={afst:afstand(ev.touches),z:z,fit:m.fit,scherm:mid,inhoud:(dd.wrap.scrollLeft+mid)/z};
},{passive:true});
d.wrap.addEventListener('touchmove',function(ev){
if(!start||ev.touches.length!==2)return;
if(ev.cancelable)ev.preventDefault();
var nieuw=start.z*afstand(ev.touches)/start.afst;
if(nieuw>1)nieuw=1;if(nieuw<start.fit)nieuw=start.fit;
roosterZoomToepassen(nieuw,{oud:start.z,scherm:start.scherm,inhoud:start.inhoud});
start.laatst=nieuw;
},{passive:false});
function eind(ev){
if(!start)return;if(ev.touches&&ev.touches.length>=2)return;
var z=start.laatst||start.z;start=null;
roosterZoomBewaar(Math.abs(z-rzFitNu())<0.004?'fit':z);
}
d.wrap.addEventListener('touchend',eind,{passive:true});d.wrap.addEventListener('touchcancel',eind,{passive:true});
}
function rzFitNu(){var d=rzDelen();if(!d)return 1;return rzMaten(d).fit}
function isoWeek(d){var x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()+3-((x.getDay()+6)%7));var w1=new Date(x.getFullYear(),0,4);return 1+Math.round(((x-w1)/864e5-3+((w1.getDay()+6)%7))/7)}
function maandRange(m){var d=pd(m+'-01');var e=new Date(d.getFullYear(),d.getMonth()+1,0);return[ymd(d),ymd(e)]}
VIEWS.uren=function(pg){
var b=S.boot;S.urenMaand=S.urenMaand||today().slice(0,7);S.urenPersoon=S.urenPersoon||b.gebruiker.id;
var r=maandRange(S.urenMaand);
pg.innerHTML='<div class="weekbar"><div><h1>Uren</h1><p class="lede">Met automatische berekening van ORT, overwerk en tijd voor tijd (Cao Gemeenten).</p></div><div class="row">'+(b.rechten.planner?'<div class="field"><label>Medewerker</label><select id="up">'+optsPersonen(S.urenPersoon)+'</select></div>':'')+'<div class="field"><label>Maand</label>'+periodeKeuzeHtml({id:'um',value:S.urenMaand,label:'Maand'})+'</div><div class="field" style="justify-content:flex-end"><label>&nbsp;</label><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" id="nu">+ Uren invullen</button><button class="btn ghost" id="nur">👤 Mijn gegevens</button></div></div></div></div>'+((b.rechten.planner||b.rechten.hoofd)?'<div id="obplanner" class="card" style="margin:0 0 12px"></div>':'')+'<div id="uc" class="muted">'+laadSkelet()+'</div>';
wirePeriodeKeuze('um',function(v){S.urenMaand=v;render()});var up=$('#up');if(up)up.onchange=function(e){S.urenPersoon=e.target.value;render()};
$('#nu').onclick=function(){if(S.urenPersoon===b.gebruiker.id)return openUrenVandaag();urenModal({persoonId:S.urenPersoon})};
obPlannerLaden(pg);
$('#nur').onclick=function(){var id=S.urenPersoon||b.gebruiker.id;if(id===b.gebruiker.id){S.gegevensPersoon='';S.view='gegevens';render()}else reisModal(id)};
if(S.boot&&S.boot.uren&&S.boot.uren.persoonId===S.urenPersoon&&S.boot.uren.blokken){
var ub=S.boot.uren,udekt=(!ub.van||ub.van<=r[0])&&(!ub.tot||ub.tot>=r[1]);
if(udekt){S.mem=S.mem||{};var uk='uren|'+S.urenPersoon+'|'+r[0];if(!S.mem[uk]){var ud={persoonId:ub.persoonId,blokken:(ub.blokken||[]).filter(function(x){return x.datum>=r[0]&&x.datum<=r[1]}),signalen:ub.signalen||[],tvtSaldo:ub.tvtSaldo,zomerHerinnering:ub.zomerHerinnering,ortBuiten:ub.ortBuiten,uren:(ub.uren||[]).filter(function(x){return x.datum>=r[0]&&x.datum<=r[1]})};S.mem[uk]={d:ud,j:JSON.stringify(ud)}}}
}
viaMem('uren|'+S.urenPersoon+'|'+r[0],'getUren',{persoonId:S.urenPersoon,van:r[0],tot:r[1]},function(d){
if(!$('#uc'))return;
var tot={u:0,o:0,ow:0};d.blokken.forEach(function(x){tot.u+=x.uren;tot.o+=x.ortUren;tot.ow+=x.overwerkUren});
$('#uc').className='';
$('#uc').innerHTML='<div class="grid grid-3" style="margin-bottom:12px"><div class="card"><div class="tiny">Gewerkt</div><h1>'+tot.u.toFixed(2)+' u</h1></div><div class="card"><div class="tiny">Onregelmatig (ORT)</div><h1>'+tot.o.toFixed(2)+' u</h1></div><div class="card"><div class="tiny">Overwerk</div><h1>'+tot.ow.toFixed(2)+' u</h1></div><div class="card"><div class="tiny">Tijd-voor-tijd saldo</div><h1>'+d.tvtSaldo.toFixed(2)+' u</h1><div class="tiny">Plan het bij voorkeur in de zomer op</div></div></div>'+(d.zomerHerinnering?'<div class="banner warn">'+esc(d.zomerHerinnering)+'</div>':'')+
'<div class="wu-weken"><span class="tiny">Weekuitleg:</span> '+wuWekenInMaand(S.urenMaand).map(function(w){return '<button class="btn ghost small" data-wu-week="'+w+'">Week '+wuWeeknr(w)+'</button>'}).join(' ')+'</div>'+
(d.signalen.length?'<div class="banner warn"><b>Werktijdsignalen</b><ul style="margin:6px 0 0;padding-left:18px">'+d.signalen.map(function(s){return'<li>'+esc(s.tekst)+'</li>'}).join('')+'</ul></div>':'')+
(S.urenPersoon===S.boot.gebruiker.id?'<div id="aw-slot"></div>':'')+
'<div class="table-wrap"><table class="data"><thead><tr><th>Datum</th><th>Tijd</th><th>Pauze</th><th>Uren</th><th>ORT</th><th>Overwerk</th><th>Voorstelling</th><th></th></tr></thead><tbody>'+
(d.blokken.length?d.blokken.sort(function(a,c){return a.datum<c.datum?-1:1}).map(function(x){return'<tr><td>'+shortDate(x.datum)+'</td><td>'+esc(tijdTxt(x.start,x.eind))+'</td><td>'+esc(x.pauzeMin||0)+' m</td><td><b>'+x.uren.toFixed(2)+'</b></td><td>'+Object.keys(x.ort).map(function(k){return'<span class="pill">'+k+'% '+x.ort[k]+'u</span>'}).join(' ')+(x.ortVrijgesteld?'<span class="pill">≤3u/week: geen ORT</span>':'')+'</td><td>'+Object.keys(x.overwerk).map(function(k){return'<span class="pill warn">'+k+'% '+x.overwerk[k]+'u</span>'}).join(' ')+akkoordPil(x)+oorzaakHtml(x.oorzaak,{zonderAkkoord:true})+'</td><td>'+esc(x.voorstelling||'')+((x.atw||[]).length?'<div><span class="pill bad" title="'+esc(x.atw.map(function(s){return s.tekst}).join(' '))+'">ATW: '+esc(x.atw.map(function(s){return{pauze:'pauze',dienst12:'> 12 u',nachtdienst:'nachtdienst > 10 u'}[s.soort]||s.soort}).join(', '))+'</span></div>':'')+(x.dienstrit?'<div><span class="pill">'+(x.dienstrit==='overwerkrit'?'overwerkrit':'dienstreis')+' '+esc(String(x.ritKm||''))+' km</span></div>':'')+(x.geplandBlokken||x.geplandEind?(x.overrideReden?'<div class="tiny">Reden: '+esc(x.overrideReden)+'</div>':''):'<div class="tiny">Niet geroosterd — geheel overwerk</div>')+'</td><td><button class="btn ghost small" data-edit="'+esc(x.id)+'">Wijzig</button></td></tr>'}).join(''):'<tr><td colspan="8" class="muted">Nog geen uren deze maand.</td></tr>')+'</tbody></table></div>';
$('#uc').querySelectorAll('[data-edit]').forEach(function(x){x.onclick=function(){var u=d.uren.filter(function(y){return y.id===x.dataset.edit})[0];urenModal(u)}});
$('#uc').querySelectorAll('[data-akk-zet]').forEach(function(x){x.onclick=function(){var u=d.blokken.filter(function(y){return y.id===x.dataset.akkZet})[0];if(u)akkoordGevenModal(u)}});
function zetAkk(id,ak,btn){var undo=vooruitKnop(btn,ak==='mark'?'Goedgekeurd':'Afgewezen');return optimistisch({actie:'zetOverwerkAkkoord',payload:{id:id,overwerkAkkoord:ak},terug:undo,klaar:function(r){toast(ak==='mark'?'Goedgekeurd: telt als overwerk':'Afgewezen: telt als plus-TvT');naOpslaan(r)}})}
$('#uc').querySelectorAll('[data-akk-goed]').forEach(function(x){x.onclick=function(){zetAkk(x.dataset.akkGoed,'mark',x)}});
$('#uc').querySelectorAll('[data-akk-af]').forEach(function(x){x.onclick=function(){if(!confirm('Afwijzen? De tijd buiten het rooster telt dan als plus-TvT, zonder overwerktoeslag. Je kunt later alsnog goedkeuren.'))return;zetAkk(x.dataset.akkAf,'geen',x)}});
$('#uc').querySelectorAll('[data-wu-week]').forEach(function(x){x.onclick=function(){openWeekuitleg(S.urenPersoon,x.dataset.wuWeek)}});
if($('#aw-slot'))anderWerkBlok($('#aw-slot'),r[0],r[1]);
});
};
function anderWerkBlok(slot,van,tot){
API('getAnderWerk',{van:van,tot:tot}).then(function(r){
if(!slot.isConnected)return;
var open=!!S.awOpen||(r.items||[]).length>0;
slot.innerHTML='<details class="card" style="margin:12px 0"'+(open?' open':'')+' id="aw-det"><summary><b>Ander werk (vrijwillig)</b> <span class="tiny">alleen voor de rusttijdsignalen</span></summary>'+
'<div class="tiny aw-uitleg">'+(r.uitleg||[]).map(function(p){return '<p>'+esc(p)+'</p>'}).join('')+'</div>'+
((r.signalen||[]).length?'<div class="banner warn"><b>Arbeidstijdenwet</b><ul style="margin:6px 0 0;padding-left:18px">'+r.signalen.map(function(x){return '<li>'+esc(x.tekst)+'</li>'}).join('')+'</ul></div>':'')+
((r.items||[]).length?'<ul>'+r.items.map(function(x){return '<li>'+shortDate(x.datum)+' '+esc(x.start)+'–'+esc(x.eind)+(x.eindDatum&&x.eindDatum!==x.datum?' (volgende dag)':'')+' <button class="btn ghost small" data-aw-edit="'+esc(x.id)+'">Wijzigen</button> <button class="btn ghost small" data-aw-weg="'+esc(x.id)+'">Verwijderen</button></li>'}).join('')+'</ul>':'<p class="muted">Geen ander werk ingevuld in deze periode.</p>')+
'<form id="awf" class="row" style="align-items:flex-end"><input type="hidden" name="id" value=""><div class="field"><label>Datum</label><input type="date" name="datum" required></div><div class="field"><label>Begin</label>'+tijdVeld('start','',{required:true})+'</div><div class="field"><label>Eind</label>'+tijdVeld('eind','',{required:true})+'</div><button class="btn small">Opslaan</button></form></details>';
var det=$('#aw-det',slot);det.addEventListener('toggle',function(){S.awOpen=det.open});
var f=$('#awf',slot);
f.onsubmit=function(e){e.preventDefault();var o=formObj(f);if(!o.id)delete o.id;API('saveAnderWerk',o).then(function(x){toast((x.signalen||[]).length?'Opgeslagen · let op: '+x.signalen.length+' signaal/signalen':'Opgeslagen');naOpslaan(x,undefined,{geenRender:true});anderWerkBlok(slot,van,tot)}).catch(fail)};
slot.querySelectorAll('[data-aw-weg]').forEach(function(b){b.onclick=function(){if(!confirm('Deze regel verwijderen?'))return;API('verwijderAnderWerk',{id:b.dataset.awWeg}).then(function(r){naOpslaan(r,undefined,{geenRender:true});anderWerkBlok(slot,van,tot)}).catch(fail)}});
slot.querySelectorAll('[data-aw-edit]').forEach(function(b){b.onclick=function(){var x=(r.items||[]).filter(function(y){return y.id===b.dataset.awEdit})[0];if(!x)return;f.id.value=x.id;f.datum.value=x.datum;f.start.value=x.start;f.eind.value=x.eind;f.datum.focus()}});
}).catch(function(e){if(slot.isConnected)slot.innerHTML='<p class="tiny">Ander werk kon niet worden geladen: '+esc(e.message||e)+'</p>'});
}
/*KIES-URENDIENST*/function kiesUrenDienst(diensten,uren,me,nu){
function p2(n){return (n<10?'0':'')+n}
function ymdL(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
var vandaag=ymdL(nu),gisteren=ymdL(new Date(nu.getFullYear(),nu.getMonth(),nu.getDate()-1));
function eindVan(d){
var bl=String(d.blokken||((d.start||'')+'-'+(d.eind||''))).split(/[,;]\s*/);var p=String(d.datum).split('-');
var basis=new Date(+p[0],+p[1]-1,+p[2]).getTime(),off=0,vorig=-1,eind=basis;
bl.forEach(function(x){var m=x.trim().match(/^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})$/);if(!m)return;var a=+m[1]*60+(+m[2]),b=+m[3]*60+(+m[4]);if(a<vorig)off+=1440;vorig=a;var e=b<=a?b+1440:b;eind=basis+(off+e)*60000});
return new Date(eind);
}
function ingevuld(d){return (uren||[]).filter(function(u){return u.persoonId===me&&u.datum===d.datum})[0]||null}
var mijn=(diensten||[]).filter(function(d){return d.persoonId===me&&(d.datum===vandaag||d.datum===gisteren)});
var g=mijn.filter(function(d){return d.datum===gisteren}),v=mijn.filter(function(d){return d.datum===vandaag});
function eerstOpen(l){return l.filter(function(d){return !ingevuld(d)})[0]||l[0]||null}
var vroeg=nu.getHours()<6,lopend=g.filter(function(d){return eindVan(d)>nu});
var keuze=null,andere=null;
if(g.length&&(vroeg||lopend.length)){keuze=lopend[0]||eerstOpen(g);andere=v[0]||null}
else if(v.length){keuze=eerstOpen(v);andere=g.filter(function(d){return !ingevuld(d)})[0]||null}
else if(g.length&&g.some(function(d){return !ingevuld(d)})){keuze=eerstOpen(g)}
if(!keuze){var dt=vroeg?gisteren:vandaag;return {dienst:null,datum:dt,uren:(uren||[]).filter(function(u){return u.persoonId===me&&u.datum===dt})[0]||null,andere:null}}
return {dienst:keuze,datum:keuze.datum,uren:ingevuld(keuze),andere:(andere&&!ingevuld(andere))?andere:null};
}
/*EINDE-KIES*/function urenInst(){return (S.boot&&S.boot.urenInst)||{pauzeTijden:'12:00,17:00',pauzeDuurMin:0,maandVooraf:'1',maandVoorafVanaf:'2027-02-01',kmTarief:0.37,kmTariefHoog:0.39}}
function pauzeKlokkenCli(){var t=String(urenInst().pauzeTijden||'12:00,17:00').split(/[,;\s]+/),u=[];t.forEach(function(x){var m=String(x).match(/^(\d{1,2})[:.](\d{2})$/);if(m){var v=+m[1]*60+(+m[2]);if(v<1440&&u.indexOf(v)<0)u.push(v)}});if(!u.length)u=[720,1020];return u.sort(function(a,b){return a-b})}
function fmtNl(n,d){return Number(n||0).toFixed(d==null?2:d).replace('.',',')}
function urenSamenvatting(i){
if(!i)return '';
var o=Object.keys(i.ort||{}).filter(function(k){return i.ort[k]>0}).map(function(k){return'<span class="pill">ORT '+k+'% '+fmtNl(i.ort[k])+' u</span>'}).join(' ');
var w=Object.keys(i.overwerk||{}).filter(function(k){return i.overwerk[k]>0}).map(function(k){return'<span class="pill warn">overwerk '+k+'% '+fmtNl(i.overwerk[k])+' u</span>'}).join(' ');
return '<div><b>'+fmtNl(i.uren)+' u</b> gewerkt · pauze '+esc(i.pauzeMin||0)+' min'+(i.minUren>0?' · <span class="pill">'+fmtNl(i.minUren)+' u minder dan geroosterd (eigen verzoek: tekort in de week)</span>':'')+(i.gemistGewerkt>0?' · <span class="pill">'+fmtNl(i.gemistGewerkt)+' u geroosterd niet gewerkt: telt als gewerkt (leidinggevende)</span>':'')+'</div><div style="margin-top:4px">'+(o||'<span class="tiny">geen ORT</span>')+' '+w+(i.plusTvtGeenAkkoord>0?(i.geenOverwerk==='ja'?' <span class="pill">'+fmtNl(i.plusTvtGeenAkkoord)+' u buiten het rooster: geen overwerk (eigen initiatief), telt als plus-TvT, geen overwerktoeslag</span>':' <span class="pill bad">'+fmtNl(i.plusTvtGeenAkkoord)+' u buiten het rooster '+'zonder akkoord: telt als plus-TvT, geen overwerktoeslag</span>'):'')+'</div>';
}
function geplandTxt(i){
if(!i)return '';
var bron={'rooster':'volgens het rooster','maand-vooraf':'vastgesteld ≥ 1 maand vooraf (CAO art. 5.5 lid 4)','geen basis':'geen dienst die ≥ 1 maand vooraf bekend was','niet geroosterd':'','planner':'aangepast door planner','eerder ingevuld':'eerder ingevuld'}[i.geplandBron]||i.geplandBron||'';
if(!i.gepland)return '<span class="pill warn">Niet geroosterd: alles is overwerk</span>'+(bron?' <span class="tiny">('+esc(bron)+')</span>':'');
var gt=String(i.gepland).split(/,\s*/).map(function(x){var y=x.split('-');return y.length===2?tijdTxt(y[0],y[1]):x}).join(' · ');
return 'Ingeroosterd: <b>'+esc(gt)+'</b> <span class="tiny">'+esc(bron)+'</span>'+((i.laat||[]).length?'<div class="tiny">Later gewijzigd ('+esc(String(i.laat[0].opgeslagenOp||'').slice(0,10).split('-').reverse().join('-'))+'): telt niet als geroosterd.</div>':'');
}
function akkoordToon(i){
var box=$('#uakk');if(!box)return;var uit=$('#uakk-uitleg'),st=$('#uakk-status');
var buiten=Number(i&&i.buitenRoosterOverwerkUren||0);
box.style.display=buiten>0?'block':'none';
box.dataset.buiten=buiten>0?'1':'';box.dataset.uren=String(buiten);
if(!uit)return;
var b=S.boot||{},hoofd=!!(b.rechten&&b.rechten.hoofd);
var a=String(box.dataset.akk||'');if(a==='wacht')a='';
var gzc=box.querySelector('#ugeen'),gz=!!(gzc&&gzc.checked);
if(st)st.textContent=gz?'Geen overwerk (eigen initiatief)':akkoordStatusTxt(a,!box.dataset.bestaand);
uit.innerHTML=gz?'<b>Geen overwerk:</b> '+fmtNl(buiten)+' u buiten het rooster telt als plus-TvT, geen overwerktoeslag (en geen ORT). Mark hoeft niets goed te keuren. Vink uit als het wel overwerk was.':a==='geen'?'<b>Afgewezen / geen akkoord:</b> '+fmtNl(buiten)+' u buiten het rooster telt als plus-TvT, geen overwerktoeslag (en geen ORT).':
a?'Met akkoord'+(a==='anders'?' van '+esc(box.dataset.akknaam||'Anders'):' van '+esc(akkoordNaamTxt({overwerkAkkoord:a})))+': telt als overwerk.':
(box.dataset.bestaand&&!box.dataset.buiten?'':'Telt als overwerk.'+(hoofd&&box.dataset.bestaand?' Mark kan het afwijzen; dan telt het als plus-TvT, zonder overwerktoeslag.':''));
}
function akkoordStatusTxt(a,nieuw){return a==='geen'?'Afgewezen (geen akkoord)':a&&a!=='wacht'?'Akkoord: '+akkoordNaamTxt({overwerkAkkoord:a}):'Telt als overwerk'}
function akkoordControle(o,bestaand){return ''}
function akkoordNaamTxt(x){var a=String(x.overwerkAkkoord||'');return a==='geert'?'Geert':a==='mark'?'Mark':a==='anders'?(x.overwerkAkkoordNaam||'Anders'):''}
function oorzaakHtml(o,opt){
if(!o||!o.oorzaken||!o.oorzaken.length)return '';opt=opt||{};
var ak=o.akkoord||{};var akCls=ak.status==='afgewezen'?'bad':ak.status==='wacht'?'warn':ak.status==='goedgekeurd'?'ok':'';
return '<div class="oorzaak tiny"><b>Waardoor overwerk'+(o.uren?' ('+fmtNl(Number(o.uren))+' u)':'')+':</b><ul>'+o.oorzaken.map(function(c){
return '<li class="'+(c.info?'oorzaak-info muted':'')+'"><b>'+esc(c.titel)+'</b>'+(c.uren&&!c.info?' <span class="pill">'+fmtNl(Number(c.uren))+' u</span>':'')+' · '+esc(c.tekst||'')+'</li>'}).join('')+'</ul>'+
(o.reden?'<div><b>Reden van de invuller:</b> '+esc(o.reden)+'</div>':'')+(o.toelichting?'<div><b>Toelichting:</b> '+esc(o.toelichting)+'</div>':'')+
(opt.zonderAkkoord?'':'<div><span class="pill '+akCls+'">'+esc(ak.tekst||'')+'</span></div>')+'</div>';
}
function oorzaakTellingHtml(t){
if(!t||!t.length)return '';
return '<p class="tiny la-telling"><b>Oorzaken van overwerk in deze periode:</b> '+t.map(function(x){return esc(x.titel)+': '+x.aantal+'\u00d7'+(x.uren?' ('+fmtNl(Number(x.uren))+' u)':'')}).join(' · ')+'</p>';
}
function akkoordPil(x){
var b=S.boot||{};var planner=!!(b.rechten&&(b.rechten.planner||b.rechten.hoofd));
var buiten=Number(x.buitenRoosterOverwerkUren||0);
if(!(buiten>0))return '';
var a=String(x.overwerkAkkoord||'');if(a==='wacht')a='';
var not=x.overwerkAkkoordNotitie?' <span class="tiny">('+esc(x.overwerkAkkoordNotitie)+')</span>':'';
var h='';
if(String(x.geenOverwerk||'')==='ja')h='<div><span class="pill">Geen overwerk (eigen initiatief): '+fmtNl(Number(x.plusTvtGeenAkkoord||buiten))+' u plus-TvT, geen overwerktoeslag</span>'+not+'</div>';
else if(a==='geen')h='<div><span class="pill bad">Afgewezen / geen akkoord: '+fmtNl(Number(x.plusTvtGeenAkkoord||buiten))+' u plus-TvT, geen overwerktoeslag</span>'+not+'</div>';
else if(a)h='<div><span class="pill ok">Akkoord: '+esc(akkoordNaamTxt(x))+'</span>'+not+'</div>';
else h='<div><span class="pill">Akkoord: bestaande invoer</span></div>';
if(planner&&a==='geen')h+='<div class="row" style="gap:4px;flex-wrap:wrap;margin-top:2px"><button type="button" class="btn small" data-akk-goed="'+esc(x.id)+'">Goedkeuren</button><button type="button" class="btn ghost small" data-akk-zet="'+esc(x.id)+'">Anders…</button></div>';
if(planner&&a!=='geen'&&String(x.geenOverwerk||'')!=='ja')h+='<div><button type="button" class="btn ghost small" data-akk-af="'+esc(x.id)+'">'+(a?'Akkoord intrekken':'Afwijzen')+'</button></div>';
return h;
}
function akkoordGevenModal(x){
var b=S.boot;
modal('<h2>Akkoord geven voor overwerk</h2><p>'+esc(shortDate(x.datum))+' · '+esc(tijdTxt(x.start,x.eind))+' · '+fmtNl(Number(x.buitenRoosterOverwerkUren||0))+' u buiten het rooster staat nu op <b>Geen akkoord</b> (plus-TvT). Kies wie alsnog akkoord geeft; dan telt het weer als overwerk.</p>'+
'<form id="akkf"><div class="field"><label>Akkoord van</label><select name="overwerkAkkoord"><option value="mark">Mark</option><option value="geert">Geert</option><option value="anders">Anders…</option></select></div>'+
'<div class="field"><label>Naam (bij Anders)</label><input name="overwerkAkkoordNaam" maxlength="80"></div>'+
'<div class="field"><label>Notitie (optioneel)</label><input name="overwerkAkkoordNotitie" maxlength="200" value="'+esc(x.overwerkAkkoordNotitie||'')+'"></div>'+
'<div class="actions"><button class="btn">Akkoord opslaan</button></div></form>',function(m){
var f=$('#akkf',m);
f.onsubmit=function(e){e.preventDefault();var o=formObj(f);
if(o.overwerkAkkoord==='anders'&&!String(o.overwerkAkkoordNaam||'').trim())return toast('Vul de naam in van wie akkoord gaf.');
API('zetOverwerkAkkoord',{id:x.id,overwerkAkkoord:o.overwerkAkkoord,overwerkAkkoordNaam:o.overwerkAkkoordNaam,overwerkAkkoordNotitie:o.overwerkAkkoordNotitie}).then(function(r){closeModal();toast('Akkoord opgeslagen');naOpslaan(r)}).catch(fail)};
});
}
function urenVsDag(n){var d=new Date(window.PP_NOW||Date.now());d.setDate(d.getDate()+n);return ymd(d)}
var UREN_VS={vs:{},ds:{}},UREN_VS_MND={},UREN_VS_LADEN={},UREN_VS_EXTRA={};
function urenVsVoeg(r){(r&&r.voorstellingen||[]).forEach(function(v){UREN_VS.vs[v.id]=v});(r&&r.diensten||[]).forEach(function(d){UREN_VS.ds[d.id]=d})}
function urenVsAlle(bron){var o={};(((S.boot||{}).rooster||{})[bron]||[]).forEach(function(x){o[x.id]=x});var e=UREN_VS[bron==='diensten'?'ds':'vs'];Object.keys(e).forEach(function(k){o[k]=e[k]});return Object.keys(o).map(function(k){return o[k]})}
function urenDiensten(){return urenVsAlle('diensten')}
function urenShows(){var t=today(),v30=urenVsDag(-30);return urenVsAlle('voorstellingen').filter(function(v){var d=String(v.datum||'');return d&&d<=t&&(d>=v30||UREN_VS_EXTRA[d.slice(0,7)])}).sort(function(a,c){return a.datum<c.datum?1:a.datum>c.datum?-1:0})}
function urenOpties(lijst,sel){var v30=urenVsDag(-30),h='<option value="">—</option>',gk='';
lijst.forEach(function(v){var d=String(v.datum||''),g=d>=v30?'':d.slice(0,7);if(g&&g!==gk){if(gk)h+='</optgroup>';h+='<optgroup label="'+esc((MNDL[+g.slice(5,7)-1]||g)+' '+g.slice(0,4))+'">'}else if(!g&&gk)h+='</optgroup>';gk=g;
h+='<option value="'+esc(v.id)+'" data-d="'+esc(d)+'"'+(v.id===sel?' selected':'')+'>'+shortDate(d)+' · '+esc(v.titel)+'</option>'});
return h+(gk?'</optgroup>':'')}
function urenVsHerteken(m,u){var sel=m.querySelector('select[name="voorstellingId"]');if(!sel||!document.body.contains(sel))return;var hv=sel.value,l=urenShows();
if(hv&&!l.some(function(v){return v.id===hv})){var o=sel.selectedOptions[0]||{};l.push({id:hv,datum:(o.dataset||{}).d||(u.voorstellingId===hv?u.datum:'')||'',titel:u.voorstellingId===hv&&u.voorstellingTitel||String(o.textContent||'').replace(/^.*? · /,'')})}
sel.innerHTML=urenOpties(l,hv);sel.value=hv}
function urenVsHaal(k,van,tot,klaar){if(UREN_VS_MND[k])return klaar();(UREN_VS_LADEN[k]=UREN_VS_LADEN[k]||[]).push(klaar);if(UREN_VS_LADEN[k].length>1)return;
API('getRooster',{van:van,tot:tot}).then(function(r){urenVsVoeg(r);UREN_VS_MND[k]=1}).catch(function(){}).then(function(){var w=UREN_VS_LADEN[k];delete UREN_VS_LADEN[k];w.forEach(function(f){f()})})}
function urenVsLaden(m,u){var d=m.querySelector('input[name="datum"]').value,mk=String(d||'').slice(0,7),v30=urenVsDag(-30),k=function(){urenVsHerteken(m,u)};
if(((S.boot.rooster||{}).van||'')>v30)urenVsHaal('30',v30,today(),k);
if(/^\d{4}-\d{2}$/.test(mk)&&d<v30){UREN_VS_EXTRA[mk]=1;urenVsHaal(mk,mk+'-01',ymd(new Date(+mk.slice(0,4),+mk.slice(5,7),0)),k)}}
function urenModal(u,opts){
u=u||{};opts=opts||{};var b=S.boot;var me=u.persoonId||S.urenPersoon||b.gebruiker.id;
urenVsVoeg(b.rooster);UREN_VS_EXTRA={};
var shows=urenShows();
if(u.voorstellingId&&!shows.some(function(v){return v.id===u.voorstellingId}))shows.push({id:u.voorstellingId,datum:u.datum||'',titel:u.voorstellingTitel||'Voorstelling'});
var isPlanner=!!(b.rechten&&(b.rechten.planner||b.rechten.hoofd));
var ui=urenInst();
var toonKeuze=String(ui.toonOverwerkKeuze||'uit')==='aan'||(!!u.overwerkKeuze&&u.overwerkKeuze!=='verlof_plus_toelage');
function dienstVoor(vid,datum){return urenDiensten().filter(function(x){return x.persoonId===me&&((vid&&x.voorstellingId===vid)||(!vid&&datum&&x.datum===datum))})[0]||null}
var start0=[],roosterVoorstel=[];
if(u.blokken)start0=parseDagdelenTekst(u.blokken);
else if(u.id&&u.start&&u.eind)start0=dagdelenUitBereik(u.start,u.eind);
else{var d0=u.dienstId?urenDiensten().filter(function(x){return x.id===u.dienstId})[0]:dienstVoor(u.voorstellingId,u.datum);if(d0){u.voorstellingId=u.voorstellingId||d0.voorstellingId;roosterVoorstel=(d0.blokkenLijst&&d0.blokkenLijst.length?d0.blokkenLijst:[{start:d0.start,eind:d0.eind}]).map(function(x){return{start:x.start,eind:x.eind}})}
if(!roosterVoorstel.length&&!u.id&&!u.blokken&&u.roosterBlokken)roosterVoorstel=parseDagdelenTekst(u.roosterBlokken).map(function(x){return{start:x.start,eind:x.eind}});}
var titel=u.id?'Uren wijzigen':'Uren invullen';
var opt=function(v,t,sel){return'<option value="'+v+'"'+(sel?' selected':'')+'>'+t+'</option>'};
var html='<h2>'+titel+'</h2><form id="uf" autocomplete="off"><input type="hidden" name="id" value="'+esc(u.id||'')+'"><input type="hidden" name="persoonId" value="'+esc(me)+'"><input type="hidden" name="dienstId" value="'+esc(u.dienstId||'')+'">'+
'<div class="row"><div class="field" style="flex:2;min-width:12em"><label>Voorstelling (optioneel)</label><select name="voorstellingId">'+urenOpties(shows,u.voorstellingId)+'</select></div><div class="field"><label>Datum (startdag)</label><input type="date" name="datum" required value="'+esc(u.datum||today())+'"></div></div>'+
'<div class="tiny" id="ugepl" style="margin:2px 0 8px"></div>'+
'<label class="tiny" style="display:block;margin-bottom:4px"><b>Wat je echt werkte</b>, per dagdeel. De pauze is het gat ertussen. Eind vóór begin = volgende dag (bijv. 17:45 tot 01:00).</label>'+
'<div id="ud-rijen"></div>'+
'<div class="row" style="gap:6px;flex-wrap:wrap;margin:2px 0 8px"><button type="button" class="btn ghost small" id="ud-rooster" hidden>Neem roostertijden over</button><button type="button" class="btn ghost small" id="ud-add">+ Dagdeel</button><button type="button" class="btn ghost small" id="ud-pz" title="Pauze opnieuw voorvullen op de standaardtijden">Pauze voorvullen</button><span class="tiny" style="align-self:center">Eind:</span><button type="button" class="btn ghost small" data-plus="-15">−15</button><button type="button" class="btn ghost small" data-plus="15">+15</button><button type="button" class="btn ghost small" data-plus="30">+30</button><button type="button" class="btn ghost small" data-plus="60">+60</button></div>'+
'<div id="ucollega" class="ucollega" hidden></div>'+
'<div id="uprev" class="banner info" style="margin:0 0 8px">Vul begin en eind in.</div><div id="usig"></div>'+
'<div class="field" id="uafw" style="display:none" data-oud="'+esc(u.afwijkingVerzoek||'')+'"><label>Roostertijd niet gewerkt: was dat op eigen verzoek?</label>'+
'<div id="uafw-begin" style="display:none"><label><input type="checkbox" name="eigenBegin"'+(u.afwijkingVerzoek==='eigen'||u.afwijkingVerzoek==='eigen_begin'?' checked':'')+'> Later begonnen op eigen verzoek</label></div>'+
'<div id="uafw-eind" style="display:none"><label><input type="checkbox" name="eigenEind"'+(u.afwijkingVerzoek==='eigen'||u.afwijkingVerzoek==='eigen_eind'?' checked':'')+'> Eerder gestopt op eigen verzoek</label></div>'+
'<span class="tiny">Niet aangevinkt = op verzoek van de leidinggevende: de gemiste roosteruren tellen als gewerkt (zonder toeslag of ORT). Eigen verzoek: ze gaan van je tijd-voor-tijd af. Werk buiten het rooster is altijd overwerk.</span></div>'+
'<div class="field akkoord-box" id="uakk" style="display:none" data-akk="'+esc(u.id?(u.overwerkAkkoord||''):'')+'" data-bestaand="'+(u.id?'1':'')+'"><label><b>Overwerk buiten het rooster</b> <span class="tiny">— Mark kan het afwijzen</span></label>'+
'<div><span class="pill" id="uakk-status"></span></div>'+
'<div style="margin-top:6px"><label><input type="checkbox" name="geenOverwerk" id="ugeen" value="ja"'+(u.geenOverwerk==="ja"?' checked':'')+'> <b>Geen overwerk</b>: dit was op eigen initiatief</label></div>'+
'<input name="overwerkAkkoordNotitie" id="uakk-not" value="'+esc(u.overwerkAkkoordNotitie||'')+'" maxlength="200" placeholder="Reden (optioneel)" style="margin-top:6px">'+
'<div class="tiny" id="uakk-uitleg" style="margin-top:4px"></div></div>'+
(isPlanner?'<details style="margin:0 0 8px"><summary class="tiny">Gepland aanpassen (alleen planner, niet bij de maand-vooraf-regel)</summary><div class="field"><label>Gepland (dagdelen)</label><input name="geplandBlokken" placeholder="13:00-17:00, 17:45-23:00" value=""><span class="tiny">Leeg laten = rooster. Alleen invullen als het rooster in de app niet klopt.</span></div></details>':'')+
(toonKeuze?'<div class="row"><div class="field"><label>Overwerk</label><select name="overwerkKeuze">'+opt('verlof_plus_toelage','Verlof + toelage in geld (standaard)',!u.overwerkKeuze||u.overwerkKeuze==='verlof_plus_toelage')+opt('volledig_uitbetalen','Volledig uitbetalen',u.overwerkKeuze==='volledig_uitbetalen')+'</select></div><div class="field" id="uitbetalen-reden-veld"'+(u.overwerkKeuze==='volledig_uitbetalen'?'':' hidden')+'><label>Waarom volledig uitbetalen? <span class="tiny">(verlof geven is niet mogelijk, art. 3.19 lid 6)</span></label><input type="text" name="uitbetalenReden" maxlength="300" value="'+esc(u.uitbetalenReden||'')+'" placeholder="Bijvoorbeeld: verlof opnemen is in de drukte van het seizoen niet mogelijk"></div></div>':'')+
'<div id="uvervoer-klassiek"><div class="field"><label><input type="checkbox" name="reisdag" value="ja"'+(u.reisdag!=='nee'?' checked':'')+'> Reisdag woon-werk (standaard aan; AFAS regelt de vergoeding)</label></div>'+
'<div class="card" id="uritkaart" style="padding:10px;margin:0 0 8px"><label><input type="checkbox" id="urit"'+(u.dienstrit?' checked':'')+'> <b>Dienstrit declareren</b> <span class="tiny">(apart gekomen voor overwerk, of een dienstreis)</span></label></div></div>'+
'<div id="uvervoer-vrij" class="card" style="display:none;padding:10px;margin:0 0 8px"><b>Vervoer</b><p class="tiny" id="uvhint" style="margin:6px 0 8px"></p><div id="uvkeuzes" class="afas-keuzes"></div></div>'+
'<div id="uritbox" style="display:'+(u.dienstrit?'block':'none')+';margin:0 0 8px">'+
'<div class="field"><label>Soort</label><select name="dienstrit">'+opt('overwerkrit','Reiskosten bij overwerk: apart naar het theater gekomen (art. 10)',u.dienstrit!=='dienstreis')+opt('dienstreis','Dienstreis in opdracht (andere plek)',u.dienstrit==='dienstreis')+'</select></div>'+
'<div class="row"><div class="field"><label>Van</label><input name="ritVan" value="'+esc(u.ritVan||'')+'" placeholder="Thuis (je woonadres)"></div><div class="field"><label>Naar</label><input name="ritNaar" value="'+esc(u.ritNaar||'')+'" placeholder="Posthuis Theater"></div></div>'+
'<div class="row"><div class="field"><label>Km enkele reis</label><input name="ritKm" inputmode="decimal" style="width:7em" value="'+esc(u.ritKm||'')+'"><input type="hidden" name="ritKmBron" value="'+esc(u.ritKmBron||'')+'"></div><div class="field"><label>&nbsp;</label><button type="button" class="btn ghost small" id="ubk">Bereken km</button></div><input type="hidden" name="ritTarief" value="'+esc(u.ritTarief||'')+'"></div>'+
'<div class="field"><label><input type="checkbox" name="ritRetour" value="ja"'+(u.ritRetour!=='nee'?' checked':'')+'> Heen en terug</label></div>'+
'<div class="field"><label><input type="checkbox" name="ritLaag" value="ja"'+(Number(u.ritTarief)===Number(urenInst().kmTariefLaag||0.09)?' checked':'')+'> OV was doelmatig, ik ging op eigen voorkeur met eigen vervoer (laag tarief € '+String(urenInst().kmTariefLaag||0.09).replace('.',',')+'/km)</label><span class="tiny">Richtlijn reiskosten in het handboek. Alleen aanvinken als dit zo met Mark is afgesproken.</span></div>'+
'<div class="field"><label>Parkeerkosten/tolgeld € (optioneel)</label><input name="ritParkeerkosten" inputmode="decimal" style="width:7em" value="'+esc(String(u.ritParkeerkosten||'').replace('.',','))+'"><span class="tiny">Komt als aparte regel in de AFAS-hulp; bonnetje bewaren (verplichte bijlage).</span></div>'+
'<div class="field"><label><input type="checkbox" name="werkBuitenHeerenveen" value="ja"'+(u.werkBuitenHeerenveen==='ja'?' checked':'')+'> Overwerk buiten Heerenveen: reistijd vergoed (art. 12)</label></div><div class="field" id="urtw" style="display:'+(u.werkBuitenHeerenveen==='ja'?'block':'none')+'"><label>Reistijd (minuten, heen en terug)</label><input name="ritReistijdMin" inputmode="numeric" style="width:7em" value="'+esc(u.ritReistijdMin||'')+'"></div>'+
'<p class="tiny" id="urithint" style="margin:4px 0 0">Doorwerken direct na je dienst is geen aparte rit. Woon-werk regelt AFAS zelf.</p></div>'+
'<div class="field"><label>Toelichting</label><input name="toelichting" value="'+esc(u.toelichting||'')+'"></div>'+
'<div id="ureden"></div><div class="actions"><button class="btn">Opslaan</button>'+(u.id?'<button type="button" class="btn ghost" id="del">Verwijderen</button>':'')+'</div></form>';
modal(html,function(m){
var f=$('#uf',m),dirty=false,timer=null,laatstePrev=null;
function leesRijen(){var r=[];m.querySelectorAll('#ud-rijen .dd-rij').forEach(function(n){r.push({start:normTijd(n.querySelector('[data-dd="start"]').value),eind:normTijd(n.querySelector('[data-dd="eind"]').value)})});return r}
function teken(rijen){
if(!rijen||!rijen.length)rijen=[{start:'',eind:''}];if(rijen.length>4)rijen=rijen.slice(0,4);
$('#ud-rijen',m).innerHTML=rijen.map(function(r,i){return'<div class="row dd-rij" style="gap:6px;align-items:flex-end;margin-bottom:6px;flex-wrap:nowrap"><div class="field" style="min-width:5.5em"><label>'+(i?'Dagdeel '+(i+1):'Begin')+'</label>'+tijdVeld('x',r.start||'')+'</div><div class="field" style="min-width:5.5em"><label>Eind</label>'+tijdVeld('y',r.eind||'')+'</div><button type="button" class="btn ghost small" data-rm="'+i+'" '+(rijen.length<=1?'disabled':'')+' title="Dagdeel weg" aria-label="Dagdeel verwijderen">×</button></div>'}).join('');
$('#ud-rijen',m).querySelectorAll('.tijd-24').forEach(function(el){el.setAttribute('data-dd',el.name==='x'?'start':'eind');el.removeAttribute('name');el.addEventListener('input',function(){dirty=true;plan()});el.addEventListener('focusout',function(){if(el.value)el.value=normTijd(el.value);plan()})});
m.querySelectorAll('[data-rm]').forEach(function(x){x.onclick=function(){var r=leesRijen();r.splice(+x.dataset.rm,1);dirty=true;teken(r)}});
$('#ud-add',m).disabled=rijen.length>=4;
if(roosterVoorstel.length){var els=$('#ud-rijen',m).querySelectorAll('.dd-rij');var rv=roosterVoorstel;
if(els.length){var s0=els[0].querySelector('[data-dd="start"]'),eL=els[els.length-1].querySelector('[data-dd="eind"]');
if(s0)s0.placeholder=rv[0].start;if(eL)eL.placeholder=rv[rv.length-1].eind;
if(els.length===rv.length){for(var k=0;k<els.length;k++){var a1=els[k].querySelector('[data-dd="start"]'),b1=els[k].querySelector('[data-dd="eind"]');if(a1)a1.placeholder=rv[k].start;if(b1)b1.placeholder=rv[k].eind}}}}
plan();
}
function tekst(){return dagdelenNaarTekst(leesRijen())}
function payload(){var o=formObj(f);o.blokken=tekst();o.ritLaag=(f.ritLaag&&f.ritLaag.checked)?'ja':'nee';var vrij=$('#uvervoer-vrij',m).style.display!=='none';if(vrij){var vk=m.querySelector('input[name="vervoerKeuze"]:checked');var k=vk?vk.value:'geen';o.reisdag=k==='reisdag'?'ja':'nee';if(k==='overwerkrit'){o.dienstrit='overwerkrit';o.ritRetour=f.ritRetour.checked?'ja':'nee';o.werkBuitenHeerenveen=f.werkBuitenHeerenveen.checked?'ja':''}else o.dienstrit=''}else{o.reisdag=f.reisdag.checked?'ja':'nee';if(!$('#urit',m).checked){o.dienstrit=''}else{o.ritRetour=f.ritRetour.checked?'ja':'nee';o.werkBuitenHeerenveen=f.werkBuitenHeerenveen.checked?'ja':''}}if(!o.id)delete o.id;if(o.geplandBlokken==='')delete o.geplandBlokken;
var afwB=$('#uafw',m);if(afwB){var oud=String(afwB.dataset.oud||''),vb=afwB.dataset.begin==='1',ve=afwB.dataset.eind==='1';
var eb=vb?!!(f.eigenBegin&&f.eigenBegin.checked):(oud==='eigen'||oud==='eigen_begin');
var ee=ve?!!(f.eigenEind&&f.eigenEind.checked):(oud==='eigen'||oud==='eigen_eind');
var oudE=oud==='eigen';
if(!vb&&!ve)o.afwijkingVerzoek=oud;else if(oudE&&(vb?eb:true)&&(ve?ee:true))o.afwijkingVerzoek='eigen';
else o.afwijkingVerzoek=eb&&ee?'eigen':eb?'eigen_begin':ee?'eigen_eind':'leidinggevende'}
delete o.eigenBegin;delete o.eigenEind;
o.geenOverwerk=(f.geenOverwerk&&f.geenOverwerk.checked)?'ja':'nee';
return o}
function ritZichtbaar(){
if(u.dienstrit)return true;var c=$('#urit',m);if(c&&c.checked)return true;
var dg=f.datum?f.datum.value:'';
var mijn=(b.rooster.diensten||[]).filter(function(x){return x.persoonId===me&&x.datum===dg});
if(!mijn.length)return true;
return mijn.some(function(x){var v=(b.rooster.voorstellingen||[]).filter(function(y){return y.id===x.voorstellingId})[0];return !!(v&&v.locatieExtern)});
}
function ritZichtbaarheid(){var k=$('#uritkaart',m);if(!k)return;var kl=$('#uvervoer-klassiek',m);if(kl&&kl.style.display==='none')return;k.style.display=ritZichtbaar()?'':'none'}
function plan(){clearTimeout(timer);ritZichtbaarheid();timer=setTimeout(preview,650)}
function preview(){
var o=payload();if(!o.blokken){$('#uprev',m).className='banner info';$('#uprev',m).innerHTML='Vul begin en eind in.';return}
var sleutel=JSON.stringify(o);if(sleutel===laatstePrev)return;laatstePrev=sleutel;
API('previewUren',o).then(function(r){if(JSON.stringify(payload())!==sleutel)return;var i=r.info;$('#ugepl',m).innerHTML=geplandTxt(i);$('#uprev',m).className='banner '+(i.overwerkUren>0?'warn':'info');$('#uprev',m).innerHTML=urenSamenvatting(i)+((i.ritRegels||[]).map(function(x){return'<div class="tiny" style="margin-top:4px">'+(x.type==='rit_parkeren'?'Parkeerkosten: <b>€ '+fmtNl(x.bedrag)+'</b> (bonnetje als bijlage)':x.km?'AFAS: '+esc(x.soortAfas||'')+' · '+esc(x.van||'')+' → '+esc(x.naar||'')+' · <b>'+fmtNl(x.kmTotaal,0)+' km</b>'+(x.retour?' ('+fmtNl(x.kmEnkel,0)+' enkele reis, heen en terug)':'')+'<br>'+esc(x.omschrijving||''):'Reistijd: <b>'+fmtNl(x.uren)+' u</b> · '+esc(x.omschrijving||''))+'</div>'}).join(''));
akkoordToon(i);
var afw=$('#uafw',m);if(afw){
var lb=Number(i.laterBegonnenUren||0)>0,es=Number(i.eerderGestoptUren||0)>0;
$('#uafw-begin',m).style.display=lb?'block':'none';$('#uafw-eind',m).style.display=es?'block':'none';
afw.dataset.begin=lb?'1':'';afw.dataset.eind=es?'1':'';afw.style.display=(lb||es)?'block':'none'}
$('#usig',m).innerHTML=(r.signalen||[]).length?'<div class="banner '+(r.hard.length?'bad':'warn')+'" style="margin:0 0 8px"><ul style="margin:0;padding-left:18px">'+r.signalen.map(function(s){return'<li>'+(s.niveau==='atw'?'<b>Arbeidstijdenwet:</b> ':'')+esc(s.tekst)+'</li>'}).join('')+'</ul>'+(r.hard.length?'<div class="tiny">Bij opslaan vraagt de app een reden.</div>':'')+'</div>':'';
}).catch(function(e){laatstePrev=null;$('#uprev',m).className='banner warn';$('#uprev',m).textContent=(e&&e.message)||String(e)});
}
function toonUritbox(on){var b=$('#uritbox',m);if(b)b.style.display=on?'block':'none'}
function setVervoerKeuze(k,voorstel){
var box=$('#uvkeuzes',m);if(!box)return;
var buiten=voorstel&&voorstel.buitenHeerenveen;
var opties=[];
if(buiten!==false)opties.push(['overwerkrit','Dienstreis (overwerkrit)']);
opties.push(['reisdag','Reisdag woon-werk in plaats daarvan']);
opties.push(['geen','geen']);
if(buiten===false&&k==='overwerkrit')k='reisdag';
box.innerHTML=opties.map(function(x){return '<label class="afas-keuze"><input type="radio" name="vervoerKeuze" value="'+x[0]+'"'+(k===x[0]?' checked':'')+'> '+x[1]+'</label>'}).join('');
box.querySelectorAll('input[name="vervoerKeuze"]').forEach(function(r){r.onchange=function(){toonUritbox(r.value==='overwerkrit');if(r.value==='overwerkrit'&&f.dienstrit)f.dienstrit.value='overwerkrit';plan()}});
toonUritbox(k==='overwerkrit');
}
function pasVervoerToe(v,overschrijf){
var vrijW=$('#uvervoer-vrij',m),kl=$('#uvervoer-klassiek',m);
if(v&&v.geenDienst){
vrijW.style.display='block';kl.style.display='none';
var hint=$('#uvhint',m);
var msg=v.hint||'';
if(v.buitenHeerenveen===false)msg=msg||'geen reiskosten: woont in Heerenveen';
if(msg&&/woonadres/.test(msg))msg=esc(msg)+' <a href="#" data-mg="1">Mijn gegevens →</a>';
hint.innerHTML=msg?msg:'Deze dag staat niet op het rooster: alles is overwerk.';
var a=hint.querySelector('[data-mg]');if(a)a.onclick=function(e){e.preventDefault();closeModal();S.gegevensPersoon=me;S.view='gegevens';render()};
var k;
if(u.id){k=u.dienstrit==='overwerkrit'?'overwerkrit':(u.reisdag==='nee'?'geen':'reisdag')}
else k=v.modus||'geen';
if(!u.id&&(overschrijf||!f.ritKm.value)){
var pf=v.prefill||{};
if(pf.ritVan)f.ritVan.value=pf.ritVan;
if(pf.ritNaar)f.ritNaar.value=pf.ritNaar;
if(pf.ritKm)f.ritKm.value=pf.ritKm;
if(pf.ritRetour)f.ritRetour.checked=pf.ritRetour!=='nee';
if(f.dienstrit&&pf.dienstrit)f.dienstrit.value=pf.dienstrit;
}
setVervoerKeuze(k,v);
}else{
vrijW.style.display='none';kl.style.display='block';
ritZichtbaarheid();
toonUritbox(!!$('#urit',m).checked);
}
plan();
}
function haalVervoer(overschrijf){
API('vervoerVoorstel',{persoonId:me,datum:f.datum.value,dienstId:f.dienstId.value}).then(function(v){pasVervoerToe(v,!!overschrijf)}).catch(function(){});
}
if(!u.id) haalVervoer(true);
else haalVervoer(false);
try{ritZichtbaarheid()}catch(eRz){}
teken(start0);
var collegaLijst=[],collegaGen=0,collegaAkkoord=false;
function toonRoosterKnop(){
var k=$('#ud-rooster',m);if(!k)return;
k.hidden=!roosterVoorstel.length;
if(roosterVoorstel.length)k.textContent='Neem roostertijden over ('+roosterVoorstel.map(function(x){return x.start+'–'+x.eind}).join(', ')+')';
}
$('#ud-rooster',m).onclick=function(){
if(!roosterVoorstel.length)return;
var huidig=leesRijen().filter(function(x){return x.start||x.eind});
if(huidig.length&&!confirm('Je ingevulde dagdelen vervangen door de roostertijden ('+roosterVoorstel.map(function(x){return x.start+'–'+x.eind}).join(', ')+')?'))return;
dirty=true;teken(roosterVoorstel.map(function(x){return{start:x.start,eind:x.eind}}));
};
toonRoosterKnop();
collegasLaden();
function collegaBlokken(c){return parseDagdelenTekst(c.blokken||'')}
function collegasLaden(){
var box=$('#ucollega',m);if(!box)return;
var gen=++collegaGen;
API('getCollegaUren',{persoonId:me,datum:f.datum.value,voorstellingId:f.voorstellingId.value||'',dienstId:f.dienstId.value||''}).then(function(r){
if(gen!==collegaGen)return;
collegaLijst=(r&&r.collegas)||[];tekenCollegas();
}).catch(function(){if(gen===collegaGen){collegaLijst=[];tekenCollegas()}});
}
function collegaRegelTekst(c){
var pz=Number(c.pauzeMin)||0;
return '<b>'+esc(c.naam)+'</b> vulde '+esc(tijdTxt(c.begin,c.eind))+' in'+(pz?', '+pz+' min pauze':'')+(c.blokken&&c.blokken.indexOf(',')>-1?' <span class="tiny">('+esc(blokkenTekstTxt(c.blokken,'',''))+(pz?'':'')+')</span>':'');
}
function tekenCollegas(){
var box=$('#ucollega',m);if(!box)return;
if(!collegaLijst.length){box.hidden=true;box.innerHTML='';return}
box.hidden=false;
box.innerHTML='<div class="tiny" style="margin-bottom:2px"><b>Collega\'s op deze dienst</b></div>'+collegaLijst.map(function(c,i){
return '<div class="ucollega-rij"><span>'+collegaRegelTekst(c)+'</span><button type="button" class="btn ghost small" data-col-overnemen="'+i+'">Overnemen</button></div>'}).join('');
box.querySelectorAll('[data-col-overnemen]').forEach(function(btn){btn.onclick=function(){
var c=collegaLijst[+btn.dataset.colOvernemen];var rijen=collegaBlokken(c);if(!rijen.length)return;
var huidig=leesRijen().filter(function(x){return x.start||x.eind});
if(huidig.length&&!confirm('Je ingevulde dagdelen vervangen door wat '+c.naam+' invulde ('+c.blokken.replace(/-/g,'–')+')?'))return;
dirty=true;teken(rijen);
}});
}
function collegaVerschillen(){
var mijn=leesRijen().filter(function(x){return x.start&&x.eind});
if(!mijn.length||!collegaLijst.length)return [];
var mb=mijn[0].start,me_=mijn[mijn.length-1].eind,mpz=pauzeVanRijen(mijn);
var uit=[];
collegaLijst.forEach(function(c){
var d=[];
if(normTijd(c.begin)!==normTijd(mb))d.push(esc(c.naam)+' vulde '+esc(c.begin)+' als begin in, jij '+esc(normTijd(mb)));
if(normTijd(c.eind)!==normTijd(me_))d.push(esc(c.naam)+' vulde '+esc(c.eind)+' als eind in, jij '+esc(normTijd(me_)));
if((Number(c.pauzeMin)||0)!==mpz)d.push(esc(c.naam)+' heeft '+(Number(c.pauzeMin)||0)+' min pauze, jij '+mpz+' min');
if(d.length)uit.push(d);
});
return uit;
}
function pauzeVanRijen(r){var p=0;for(var i=1;i<r.length;i++){var a=tijdNaarMinCli(r[i-1].eind),b=tijdNaarMinCli(r[i].start);if(b<a)b+=1440;p+=Math.max(0,b-a)}return p}
$('#ud-add',m).onclick=function(){var r=leesRijen();if(r.length>=4)return;var l=r[r.length-1]||{};r.push({start:'',eind:''});dirty=true;teken(r)};
$('#ud-pz',m).onclick=function(){var r=leesRijen().filter(function(x){return x.start&&x.eind});if(!r.length)return toast('Vul eerst begin en eind in.');teken(dagdelenUitBereik(r[0].start,r[r.length-1].eind))};
m.querySelectorAll('[data-plus]').forEach(function(btn){btn.onclick=function(){var r=leesRijen();var l=r[r.length-1];if(!l||!l.eind)return toast('Vul eerst een eindtijd in.');l.eind=minNaarKlokCli(tijdNaarMinCli(l.eind)+Number(btn.dataset.plus));dirty=true;teken(r)}});
f.voorstellingId.onchange=function(){var o=f.voorstellingId.selectedOptions[0];if(o&&o.dataset.d){f.datum.value=o.dataset.d;var d=dienstVoor(f.voorstellingId.value,null);f.dienstId.value=d?d.id:'';roosterVoorstel=d?(d.blokkenLijst&&d.blokkenLijst.length?d.blokkenLijst:[{start:d.start,eind:d.eind}]).map(function(x){return{start:x.start,eind:x.eind}}):[];toonRoosterKnop();plan()}else{f.dienstId.value='';roosterVoorstel=[];toonRoosterKnop();plan()}if(!u.id)haalVervoer(true);collegasLaden();};
f.datum.onchange=function(){if(!u.id)haalVervoer(true);else plan();collegasLaden();urenVsLaden(m,u)};
urenVsLaden(m,u);

['overwerkKeuze','dienstrit','ritKm','ritVan','ritNaar','ritTarief','ritReistijdMin','ritParkeerkosten'].forEach(function(n){if(f[n]){f[n].addEventListener('change',plan)}});
if(f.ritRetour)f.ritRetour.onchange=plan;
if(f.geenOverwerk)f.geenOverwerk.addEventListener('change',plan);
if(f.overwerkKeuze)f.overwerkKeuze.addEventListener('change',function(){var rv=$('#uitbetalen-reden-veld',m);if(rv)rv.hidden=f.overwerkKeuze.value!=='volledig_uitbetalen'});
if(f.geplandBlokken)f.geplandBlokken.addEventListener('change',plan);
f.werkBuitenHeerenveen.onchange=function(){$('#urtw',m).style.display=f.werkBuitenHeerenveen.checked?'block':'none';plan()};
$('#urit',m).onchange=function(){var on=$('#urit',m).checked;$('#uritbox',m).style.display=on?'block':'none';if(on&&!f.ritKm.value)bereken(true);plan()};
function bereken(stil){API('berekenRit',{persoonId:me,van:f.ritVan.value.trim(),naar:f.ritNaar.value.trim()}).then(function(r){if(r.ok){f.ritKm.value=String(r.km).replace('.',',');f.ritKmBron.value=r.bron||'maps';if(r.minuten&&f.werkBuitenHeerenveen.checked&&!f.ritReistijdMin.value)f.ritReistijdMin.value=String(Math.round(r.minuten*(f.ritRetour.checked?2:1)));plan();if(!stil)toast('Route: '+r.km+' km enkele reis')}else if(!stil)toast(r.melding||'Niet gelukt; vul de km zelf in.');else $('#urithint',m).textContent=r.melding||''}).catch(function(e){if(!stil)fail(e)})}
$('#ubk',m).onclick=function(){bereken(false)};
f.ritKm.addEventListener('input',function(){f.ritKmBron.value='handmatig'});
var d=$('#del',m);if(d)d.onclick=function(){var btn=this;if(!confirm('Deze uren verwijderen? De regel blijft bewaard in het verwijderlogboek (wie en wanneer).'))return;function weg(reden){return API('verwijderUren',{id:u.id,reden:reden||''},{knop:btn,bezig:'Verwijderen…'}).then(function(r){closeModal();toast('Verwijderd (bewaard in het logboek)');naOpslaan(r)})}weg('').catch(function(e){var msg=String(e&&e.message||e);if(/^REDEN_NODIG/.test(msg)){var r=prompt('Deze week is al (deels) in AFAS afgevinkt. Waarom moet deze regel weg? (verplicht)');if(r&&r.trim().length>=3)return weg(r.trim()).catch(fail);toast('Niet verwijderd: een reden is verplicht.');return}fail(e)})};
f.onsubmit=function(e){e.preventDefault();var o=payload();if(!o.blokken)return toast('Vul ten minste één dagdeel in.');
var akkFout=akkoordControle(o,u);if(akkFout){var bx=$('#uakk',m);if(bx)bx.style.display='block';$('#uakk-sel',m).focus();return toast(akkFout)}
var versch=collegaAkkoord?[]:collegaVerschillen();
if(versch.length){
var msg='Let op: je tijden wijken af van wat een collega voor deze dienst invulde.\n\n'+versch.map(function(d){return '• '+d.map(function(x){return x.replace(/<[^>]+>/g,'')}).join('\n• ')}).join('\n')+'\n\nOK = toch opslaan. Annuleren = tijden aanpassen.';
if(!confirm(msg))return;collegaAkkoord=true;
}
send(o)};
function send(o){API('saveUren',o).then(function(r){
if(r.queued){closeModal();return}
if(r.vraagtReden){$('#ureden',m).innerHTML='<div class="banner bad"><b>Arbeidstijdenwet:</b><ul>'+r.signalen.map(function(s){return'<li>'+esc(s.tekst)+'</li>'}).join('')+'</ul><div class="field"><label>Reden (wordt bewaard)</label><input id="rsn" required></div><button type="button" class="btn small" id="go">Toch opslaan</button></div>';$('#rsn',m).focus();$('#go',m).onclick=function(){var rs=$('#rsn',m).value.trim();if(!rs)return toast('Vul een reden in.');o.overrideReden=rs;send(o)};return}
closeModal();toast('Uren opgeslagen'+(r.info&&r.info.overwerkUren>0?' · '+fmtNl(r.info.overwerkUren)+' u overwerk':''));naOpslaan(r)}).catch(function(e){var msg=String(e&&e.message||e);if(/^BEVESTIG_LANG/.test(msg)){if(confirm(msg.replace(/^BEVESTIG_LANG:\s*/,'')+'\n\nOK = ja, zo opslaan. Annuleren = tijden aanpassen.')){o.bevestigLang=true;send(o)}return}fail(e)})}
if(opts.focusEind){var e1=m.querySelectorAll('[data-dd="eind"]');if(e1.length)e1[e1.length-1].focus()}
});
}
function gegevensHtml(r,persoonId){
var x=r.item,zelf=persoonId===S.boot.gebruiker.id;var bh=x.buitenHeerenveen===true?'ja':x.buitenHeerenveen===false?'nee':'onbekend';
return '<form id="rgf">'+
'<div class="card" style="margin-bottom:12px"><h2>Contact</h2>'+
'<div class="field"><label>Telefoonnummer</label><input name="telefoon" type="tel" inputmode="tel" autocomplete="tel" value="'+esc(x.telefoon)+'" placeholder="06-12345678"></div>'+
'<label style="display:flex;gap:8px;align-items:flex-start;margin:4px 0 10px"><input type="checkbox" name="telefoonZichtbaar" value="ja" style="width:auto;margin-top:3px"'+(x.telefoonZichtbaar==='ja'?' checked':'')+'> <span>Telefoonnummer zichtbaar voor collega\'s <span class="tiny">(in de lijst Collega\'s). Uit: alleen '+(zelf?'jij':esc(x.voornaam))+' en Hoofd techniek zien het.</span></span></label>'+
'<div class="field"><label>Noodcontact (optioneel)</label><input name="noodcontact" maxlength="120" value="'+esc(x.noodcontact)+'" placeholder="Naam en telefoon"><span class="tiny">Alleen voor '+(zelf?'jou':esc(x.voornaam))+' en Hoofd techniek.</span></div>'+
(x.email?'<p class="tiny">E-mail (inloggen): '+esc(x.email)+'</p>':'')+'</div>'+
'<div class="card" style="margin-bottom:12px"><h2>Woonadres en reis</h2><p class="tiny">Het volledige woonadres is alleen zichtbaar voor '+(zelf?'jou':esc(x.voornaam))+'; Hoofd techniek ziet alleen de woonplaats en de km. Gebruikt voor dienstritten (reiskosten bij overwerk, art. 10 dienstreizenregeling). Woon-werk regelt AFAS zelf.</p>'+
(x.woonadresAlleenZelf?'<div class="field"><label>Woonadres</label><p class="tiny">'+(x.woonadresBekend?'Ingevuld':'Nog niet ingevuld')+'. Het volledige adres ziet alleen '+esc(x.voornaam)+' zelf; jij ziet de woonplaats ('+esc(x.woonplaats||'onbekend')+') en de km.</p></div>':'<div class="field"><label>Woonadres</label><input name="woonadres" value="'+esc(x.woonadres)+'" placeholder="Straat 1, 8441 AB Plaats" autocomplete="street-address"></div>')+'<p class="tiny">Bij een nieuw adres berekent de app de km (kortste autoroute naar '+esc(r.theaterAdres)+') en de woonplaats. Lukt dat niet, vul dan de km zelf in.</p>'+
'<div class="row"><div class="field"><label>Km enkele reis</label><input name="kmEnkeleReis" inputmode="decimal" style="width:7em" value="'+esc(String(x.kmEnkeleReis).replace('.',','))+'"><span class="tiny">'+(x.kmBron==='maps'?'berekend'+(x.woonplaats?' vanaf '+esc(x.woonplaats):''):x.kmBron==='handmatig'?'zelf ingevuld':'')+'</span></div>'+
'<div class="field"><label>Woont buiten Heerenveen</label><select name="buitenHeerenveenHandmatig"><option value="">automatisch ('+esc(x.woonplaats||'onbekend')+': '+(x.buitenHeerenveenAuto||'?')+')</option><option value="ja"'+(x.buitenHeerenveenHandmatig==='ja'?' selected':'')+'>ja</option><option value="nee"'+(x.buitenHeerenveenHandmatig==='nee'?' selected':'')+'>nee</option></select></div></div><p class="tiny">Nu: buiten Heerenveen = <b>'+bh+'</b>.</p><div class="field"><label>Vervoermiddel in AFAS (optioneel, geheugensteun)</label><input name="afasVervoermiddel" maxlength="60" value="'+esc(x.afasVervoermiddel||'')+'" placeholder="bijv. auto"><span class="tiny">Wat je in AFAS kiest bij “Vervoermiddel voor WPM-rapportage”. De AFAS-hulp toont het als herinnering.</span></div></div>'+
'<div class="actions"><button class="btn">Opslaan</button></div></form>'+(window.tvtCorrHtml?tvtCorrHtml({tvtCorrectie:r.tvtCorrectie}):'');
}
function correctieAchtergrond(root,persoonId,o,pfx,vak){
var uren=Number(String(o.uren==null?'':o.uren).replace(',','.'));
if(!isFinite(uren)||o.uren===''||o.uren==null)return toast('Vul het aantal uren in (min mag, bijv. -2,5).');
if(!String(o.reden||'').trim())return toast('Vul een reden in.');
var sleutel='cor|'+JSON.stringify(o);if(AGO.bezig[sleutel])return;AGO.bezig[sleutel]=1;
var sec=$(vak?'#tc-vak':'#tc-tvt',root)||root,tmp='tmp_'+Date.now().toString(36);
var rij='<tr data-cor-tmp="'+tmp+'"><td>'+esc(String(o.datum||'').split('-').reverse().join('-'))+'</td><td>'+(uren>0?'+':'')+uren.toFixed(2)+' u</td><td>'+esc(o.reden)+'</td><td><span class="tiny muted">opslaan…</span></td><td></td></tr>';
var inpU=$(pfx+'uren',root),oudU=inpU?inpU.value:'';
achtergrondOpslaan({actie:'saveTvtCorrectie',payload:o,bericht:'Opgeslagen',mislukt:'Opslaan mislukt, correctie teruggezet',
lokaal:function(){var tb=sec.querySelector('table tbody');if(tb)tb.insertAdjacentHTML('beforeend',rij);else{var leeg=[].slice.call(sec.querySelectorAll('p.muted')).filter(function(x){return /Nog geen/.test(x.textContent)})[0];var h='<div class="table-wrap"><table class="data"><thead><tr><th>Datum</th><th>Uren</th><th>Reden</th><th>Status</th><th></th></tr></thead><tbody>'+rij+'</tbody></table></div>';if(leeg)leeg.outerHTML=h;else sec.insertAdjacentHTML('beforeend',h)}if(inpU)inpU.value=''},
verzoen:function(r){delete AGO.bezig[sleutel];memWis(MEM_PERSOON,persoonId);naOpslaan(r,persoonId,{geenRender:true});if(S.view==='gegevens')render();else{closeModal();reisModal(persoonId)}},
terug:function(){delete AGO.bezig[sleutel];var tr=root.querySelector('[data-cor-tmp="'+tmp+'"]');if(tr)tr.remove();if(inpU&&inpU.isConnected)inpU.value=oudU}});
}
function gegevensWire(root,r,persoonId,klaar){
var x=r.item,f=$('#rgf',root),kmOud=f.kmEnkeleReis.value;
f.onsubmit=function(e){e.preventDefault();var o={persoonId:persoonId,buitenHeerenveenHandmatig:f.buitenHeerenveenHandmatig.value,telefoon:f.telefoon.value,telefoonZichtbaar:f.telefoonZichtbaar.checked?'ja':'',noodcontact:f.noodcontact.value,afasVervoermiddel:f.afasVervoermiddel.value};
if(f.woonadres)o.woonadres=f.woonadres.value; 
if(f.kmEnkeleReis.value!==kmOud&&(!f.woonadres||f.woonadres.value===x.woonadres)){o.kmEnkeleReis=f.kmEnkeleReis.value;o.kmHandmatig=true}
var btn=f.querySelector('button.btn');btn.disabled=true;
API('saveMijnGegevens',o).then(function(res){toast(res.melding||'Opgeslagen');memWis(MEM_PERSOON);planRefresh(300);klaar(res)}).catch(function(e){btn.disabled=false;fail(e)})};
if(window.tvtCorrWire)tvtCorrWire(root,persoonId,r);
var tcs=$('#tc-save',root);if(tcs)tcs.onclick=function(){correctieAchtergrond(root,persoonId,{persoonId:persoonId,datum:$('#tc-datum',root).value,uren:$('#tc-uren',root).value,reden:$('#tc-reden',root).value},'#tc-',false)};

root.querySelectorAll('[data-tc-ok],[data-tc-af]').forEach(function(x){x.onclick=function(){var ok=!!x.dataset.tcOk;API('bevestigTvtCorrectie',{id:x.dataset.tcOk||x.dataset.tcAf,besluit:ok?'bevestigd':'afgewezen'}).then(function(r){toast(ok?'Bevestigd':'Afgewezen');naOpslaan(r,persoonId,{geenRender:true});if(S.view==='gegevens')render();else{closeModal();reisModal(persoonId)}}).catch(fail)}});
root.querySelectorAll('[data-tc-del]').forEach(function(x){x.onclick=function(){if(!confirm('Deze correctie verwijderen?'))return;API('verwijderTvtCorrectie',{id:x.dataset.tcDel}).then(function(r){toast('Verwijderd');naOpslaan(r,persoonId,{geenRender:true});if(S.view==='gegevens')render();else{closeModal();reisModal(persoonId)}}).catch(fail)}});
}
function reisModal(persoonId){
API('getMijnGegevens',{persoonId:persoonId}).then(function(r){
if(r.tvtCorrectie&&!window.tvtCorrHtml)return laadDeel('saldo').then(function(){reisModal(persoonId)});
modal('<h2>Gegevens · '+esc(r.item.voornaam)+'</h2>'+gegevensHtml(r,persoonId),function(m){gegevensWire(m,r,persoonId,function(res){closeModal();if(res.melding&&/Kon|niet/.test(res.melding))reisModal(persoonId)})});
}).catch(fail);
}
VIEWS.gegevens=function(pg){
var b=S.boot,id=S.gegevensPersoon||b.gebruiker.id;
pg.innerHTML='<h1>Mijn gegevens</h1><p class="lede">Je adres, telefoonnummer, reisgegevens en beginsaldo Tijd voor Tijd. Je vindt deze pagina altijd rechtsboven onder 👤 en in het menu.</p><div id="mgc" class="muted">'+laadSkelet()+'</div><p class="tiny" style="margin-top:12px"><a href="#" id="mgt">Collega\'s en telefoonnummers →</a></p>';
$('#mgt').onclick=function(e){e.preventDefault();S.view='team';render()};
viaMem('mg|'+id,'getMijnGegevens',{persoonId:id},function(r){var c=$('#mgc');if(!c||ppBezigIn(c))return;c.className='';c.innerHTML=gegevensHtml(r,id);if(r.tvtCorrectie&&!window.tvtCorrHtml)laadDeel('saldo').then(function(){if(S.view==='gegevens')render()}).catch(function(){});
gegevensWire(c,r,id,function(res){if(res.melding&&/Kon|niet/.test(res.melding))return VIEWS.gegevens(pg);})},function(e){var c=$('#mgc');if(c)c.textContent=e.message});
};
VIEWS.team=function(pg){
pg.innerHTML='<h1>Collega\'s</h1><p class="lede">Telefoonnummers staan hier alleen als een collega dat zelf heeft aangezet bij Mijn gegevens.</p><div id="tmc" class="muted">'+laadSkelet()+'</div>';
viaMem('team','getCollegas',{},function(r){var c=$('#tmc');if(!c)return;c.className='card';
c.innerHTML=r.items.map(function(x){var tel=x.telefoon?'<a href="tel:'+esc(String(x.telefoon).replace(/[^0-9+]/g,''))+'">'+esc(x.telefoon)+'</a>'+(x.telefoonZichtbaar!=='ja'?' <span class="tiny">(alleen voor '+(x.zelf?'jou en Hoofd techniek':'beheer zichtbaar')+')</span>':''):'<span class="tiny">—</span>';
return '<div style="display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)"><div><b>'+esc(x.voornaam)+'</b> '+esc(x.achternaam)+'<div class="tiny">'+esc(x.functietitel||x.rol)+'</div></div><div style="text-align:right">'+tel+'</div></div>'}).join('')+
'<p class="tiny" style="margin-top:10px">Je eigen nummer laten zien? <a href="#" id="tmg">Mijn gegevens →</a></p>';
$('#tmg').onclick=function(e){e.preventDefault();S.gegevensPersoon='';S.view='gegevens';render()};
},function(e){var c=$('#tmc');if(c)c.textContent=e.message});
};
function openUrenVandaag(){
var b=S.boot,me=b.gebruiker.id;var k=kiesUrenDienst(b.rooster.diensten||[],(b.uren&&b.uren.uren)||[],me,new Date(window.PP_NOW||Date.now()));
if(k.uren)return urenModal(k.uren,{focusEind:true});
urenModal({persoonId:me,datum:k.datum,voorstellingId:k.dienst?k.dienst.voorstellingId:'',dienstId:k.dienst?k.dienst.id:''},{focusEind:true});
}
var OB_GEN=0;
function obDagNaam(d){return shortDate(d)}
function obLinkHtml(x,txt){return '<a href="#" data-ob-datum="'+esc(x.datum)+'" data-ob-dienst="'+esc(x.dienstId||x.id||'')+'" data-ob-vid="'+esc(x.voorstellingId||'')+'" data-ob-blokken="'+esc(x.blokken||'')+'" data-ob-titel="'+esc(x.titel||'')+'">'+esc(txt||'Invullen')+'</a>'}
function obOpen(a){var b=S.boot;urenModal({persoonId:b.gebruiker.id,datum:a.dataset.obDatum,voorstellingId:a.dataset.obVid||'',dienstId:a.dataset.obDienst||'',roosterBlokken:a.dataset.obBlokken||'',voorstellingTitel:a.dataset.obTitel||''})}
function obWireLinks(root){(root||document).querySelectorAll('a[data-ob-datum]').forEach(function(a){if(a.dataset.obWired)return;a.dataset.obWired='1';a.onclick=function(e){e.preventDefault();obOpen(a)}})}
function obEigenHtml(lijst,k){
var dagen=lijst.slice();
if(k.andere&&k.andere.datum>=today()&&!dagen.some(function(x){return x.datum===k.andere.datum})){
var a=k.andere;dagen.push({datum:a.datum,dienstId:a.id,voorstellingId:a.voorstellingId,titel:a.voorstellingTitel||'',blokken:a.blokken||''});
}
dagen.sort(function(x,y){return x.datum<y.datum?-1:1});
if(!dagen.length)return '';
if(dagen.length===1){var d=dagen[0];return (d.datum===today()?'Je uren van vandaag':'Je uren van '+shortDate(d.datum))+(d.blokken?' ('+esc(d.blokken)+')':'')+' staan er nog niet in. '+obLinkHtml(d,'Nu invullen →')}
return '<b>Nog geen uren ingevuld</b> voor '+dagen.length+' geroosterde dagen:<ul class="oblijst">'+dagen.map(function(d){return '<li>'+esc(obDagNaam(d.datum))+(d.titel?' · '+esc(d.titel):'')+(d.blokken?' <span class="tiny">('+esc(d.blokken)+')</span>':'')+' '+obLinkHtml(d,'Invullen')+'</li>'}).join('')+'</ul>';
}
function wireOntbrekend(pg){
var slot=$('#obeigen',pg);if(!slot)return;var b=S.boot;
if(/alleen[\s_-]*le/i.test(String((b.gebruiker||{}).rol||'')))return;
var me=b.gebruiker.id,k=kiesUrenDienst(b.rooster.diensten||[],(b.uren&&b.uren.uren)||[],me,new Date(window.PP_NOW||Date.now()));
obWireLinks(slot);
var gen=++OB_GEN;
API('getOntbrekendeUren',{}).then(function(r){
if(gen!==OB_GEN||!slot.isConnected)return;
var mijn=(r.personen||[]).filter(function(x){return x.persoonId===me})[0];
var h=obEigenHtml(mijn?mijn.dagen:[],k);
slot.innerHTML=h;slot.hidden=!h;obWireLinks(slot);
}).catch(function(){});
}
function obPlannerLaden(pg){
var slot=$('#obplanner',pg);if(!slot)return;
var pA=API('getOverwerkAanvragen',{});pA.catch(function(){});
API('getOntbrekendeUren',{allePersonen:true}).then(function(r){
if(!slot.isConnected)return;
var ps=r.personen||[];
var kop='<h2 style="margin:0 0 4px">Nog geen uren</h2><p class="tiny" style="margin:0 0 6px">Geroosterde dagen zonder ingevulde uren, van '+shortDate(r.van)+' tot en met '+shortDate(r.tot)+'. Ziektedagen, goedgekeurd verlof en geannuleerde diensten tellen niet mee.</p>';
slot.innerHTML=kop+(ps.length?'<table class="obtab"><tbody>'+ps.map(function(p){return '<tr><th>'+esc(p.naam)+'</th><td>'+p.dagen.map(function(d){return '<span class="obdag" title="'+esc((d.titel||'')+(d.blokken?' · '+d.blokken:''))+'">'+esc(shortDate(d.datum))+'</span>'}).join(' ')+'</td><td class="tiny">'+p.dagen.length+'×</td></tr>'}).join('')+'</tbody></table>':'<p class="muted" style="margin:0">Iedereen heeft de uren van zijn geroosterde dagen ingevuld.</p>');
aanvragenLaden(slot,pA);
}).catch(function(e){if(slot.isConnected)slot.innerHTML='<p class="tiny">Nog geen uren kon niet worden geladen: '+esc(e.message||e)+'</p>'});
}
function aanvragenLaden(slot,pA){
(pA||API('getOverwerkAanvragen',{})).then(function(r){
if(!slot.isConnected)return;var a=r.aanvragen||[];var oud=$('#akk-wacht',slot);if(oud)oud.remove();if(!a.length)return;
var d=document.createElement('div');d.id='akk-wacht';d.className='banner warn';d.style.margin='0 0 8px';
d.innerHTML='<b>Overwerk ('+a.length+')</b><ul style="margin:4px 0 0;padding-left:18px">'+a.map(function(x){return '<li>'+esc(x.naam)+' · '+esc(shortDate(x.datum))+' · '+esc(String(x.blokken).replace(/,/g,', '))+' · <b>'+fmtNl(x.buitenRoosterOverwerkUren)+' u</b> buiten het rooster'+(x.reden?' <span class="tiny">(reden: '+esc(x.reden)+')</span>':'')+' <button type="button" class="btn small" data-akk-goed="'+esc(x.id)+'">Goedkeuren</button> <button type="button" class="btn ghost small" data-akk-af="'+esc(x.id)+'">Afwijzen</button></li>'}).join('')+'</ul><div class="tiny">Het telt voorlopig als overwerk tot Mark beslist. Afgewezen = plus-TvT.</div>';
slot.insertBefore(d,slot.firstChild);slot.hidden=false;
d.querySelectorAll('[data-akk-goed]').forEach(function(x){x.onclick=function(){var li=x.closest('li'),undo=vanafLijst(li);optimistisch({actie:'zetOverwerkAkkoord',payload:{id:x.dataset.akkGoed,overwerkAkkoord:'mark'},terug:undo,klaar:function(r){toast('Goedgekeurd: telt als overwerk');naOpslaan(r)}})}});
d.querySelectorAll('[data-akk-af]').forEach(function(x){x.onclick=function(){if(!confirm('Afwijzen? De tijd buiten het rooster telt dan als plus-TvT, zonder overwerktoeslag. Je kunt later alsnog goedkeuren.'))return;var li=x.closest('li'),undo=vanafLijst(li);optimistisch({actie:'zetOverwerkAkkoord',payload:{id:x.dataset.akkAf,overwerkAkkoord:'geen'},terug:undo,klaar:function(r){toast('Afgewezen: telt als plus-TvT');naOpslaan(r)}})}});
}).catch(function(){});
}
function urenKnopKaart(){
var b=S.boot,me=b.gebruiker.id;var k=kiesUrenDienst(b.rooster.diensten||[],(b.uren&&b.uren.uren)||[],me,new Date(window.PP_NOW||Date.now()));
var t=k.dienst?(k.datum===today()?'Vandaag':'Gisteren ('+shortDate(k.datum)+')')+': '+esc(blokTxt(k.dienst))+'<div class="tiny">'+esc(k.dienst.voorstellingTitel||'')+(k.uren?' · al ingevuld, tik om te wijzigen':'')+'</div>':'<div class="tiny">Geen dienst '+(k.datum===today()?'vandaag':'gisteren')+'. Je kunt toch uren invullen.</div>';
return '<div class="card uren-knop" style="margin-bottom:12px"><div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><div><h2 style="margin:0 0 4px">Uren</h2>'+t+'</div><button class="btn" id="urnu">'+(k.uren?'Uren wijzigen':'Uren invullen')+'</button></div>'+'<div id="obeigen" class="banner warn" style="margin:8px 0 0"'+(k.andere?'':' hidden')+'>'+(k.andere?'Je uren van '+shortDate(k.andere.datum)+' ('+esc(blokTxt(k.andere))+') staan er nog niet in. <a href="#" data-ob-dienst="'+esc(k.andere.id||'')+'" data-ob-vid="'+esc(k.andere.voorstellingId||'')+'" data-ob-datum="'+esc(k.andere.datum)+'" data-ob-blokken="'+esc(k.andere.blokken||'')+'" data-ob-titel="'+esc(k.andere.voorstellingTitel||'')+'">Nu invullen →</a>':'')+'</div></div>';
}
function dienstDubbelUI(o){if(!o||o.verwijder||!o.voorstellingId||!S.boot||!S.boot.rooster)return'';var pid=String(o.persoonId||''),fid=String(o.freelancerId||'');if(!pid&&!fid)return'';
var al=(S.boot.rooster.diensten||[]).filter(function(d){return d.id!==o.id&&d.voorstellingId===o.voorstellingId&&d.status!=='geannuleerd'&&(pid?String(d.persoonId||'')===pid:String(d.freelancerId||'')===fid)})[0];
if(!al)return'';return(al.persoonNaam||al.freelancerNaam||'Deze persoon')+' staat al ingepland op deze activiteit.'}
function saveDienstUI(o,msg){
o=Object.assign({},o);
var dubbelUI=dienstDubbelUI(o);if(dubbelUI){toast(dubbelUI);return Promise.resolve(null)} // v1.48.79
var sleutel=JSON.stringify(o);
if(AGO.bezig[sleutel])return Promise.resolve(null);
AGO.bezig[sleutel]=1;
var tmpId=o.id?null:('tmp_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7));
var snap=dienstMomentopname();
var terug=function(){dienstHerstel(snap)};
function verstuur(oo){
return achtergrondOpslaan({actie:'saveDienst',payload:oo,lokaal:function(){dienstLokaal(oo,tmpId);render()},terug:terug,mislukt:'Opslaan mislukt, dienst teruggezet',
controleer:function(r,doe){
if(!(r&&r.vraagtBevestiging))return undefined;
render();
if(!confirm(r.tekst)){toast('Niet opgeslagen.');return null}
oo.bevestigLaat=true;if(r.laat!==false)oo.opVerzoekMedewerker=confirm('Is dit op verzoek van de medewerker zelf (eigen wens)?\n\nOK = ja: telt als geroosterd\nAnnuleren = nee: in opdracht, extra uren zijn overwerk');
return verstuur(oo);
},
verzoen:function(r){dienstVerzoen(tmpId,oo.id,r)},bericht:msg});
}
verstuur(o).then(function(){delete AGO.bezig[sleutel]},function(){delete AGO.bezig[sleutel]});
return Promise.resolve({achtergrond:true});
}
function lateModal(maand){
API('lateWijzigingen',{maand:maand}).then(function(r){
modal('<h2>Late wijzigingen '+esc(afasMaandLabel(maand))+'</h2><p class="tiny">Wijzigingen minder dan 1 maand vóór aanvang (CAO art. 5.5 lid 4). '+(r.aan?'De regel geldt vanaf '+esc(String(r.vanaf).split('-').reverse().join('-'))+'; daarvoor is dit alleen ter informatie.':'De regel staat uit.')+' Extra uren tellen als overwerk; ingekorte uren blijven voor rekening van de werkgever. Een ruil of eigen verzoek staat hier niet in.</p>'+(r.items.length?'<div class="table-wrap"><table class="data"><thead><tr><th>Datum</th><th>Wie</th><th>Wat</th><th>Gewijzigd</th><th></th></tr></thead><tbody>'+r.items.map(function(x){return'<tr><td>'+shortDate(x.datum)+'</td><td>'+esc(x.persoon)+'</td><td>'+esc(x.gebeurtenis)+' · '+esc(x.blokken||'')+'<div class="tiny">'+esc(x.titel)+(x.reden?' · '+esc(x.reden):'')+'</div></td><td class="tiny">'+esc(String(x.opgeslagenOp).replace('T',' ').slice(0,16))+'</td><td><button class="btn ghost small" data-erk="'+esc(x.dienstId)+'">Erkennen als geroosterd</button></td></tr>'}).join('')+'</tbody></table></div>':'<p class="muted">Geen late wijzigingen.</p>'),function(m){
m.querySelectorAll('[data-erk]').forEach(function(x){x.onclick=function(){var rs=prompt('Reden (bijv. afspraak met Geert):');if(!rs)return;API('erkenDienst',{id:x.dataset.erk,reden:rs}).then(function(){toast('Erkend');closeModal();lateModal(maand)}).catch(fail)}});
});
}).catch(fail);
}
function vastzetDeadline(maand){var p=maand.split('-');var d=new Date(+p[0],+p[1]-2,1);return pad(d.getDate())+'-'+pad(d.getMonth()+1)+'-'+d.getFullYear()}
function afasOp(iso){if(!iso)return '';var d=new Date(iso);if(isNaN(d.getTime()))return String(iso);function z(n){return (n<10?'0':'')+n}return z(d.getDate())+'-'+z(d.getMonth()+1)+'-'+d.getFullYear()+' '+z(d.getHours())+':'+z(d.getMinutes())}
function verrekeningHtml(v,o){
o=o||{};if(!v)return '';
var u=function(n){return fmtNl(Number(n||0),2)};
var dm=function(d){return String(d||'').split('-').reverse().join('-').slice(0,5)};
var tijden=function(x){return esc(x.startdatum)+' <b>'+esc(x.startTijd)+'–'+esc(x.eindTijd)+'</b>'+(x.einddatum&&x.einddatum!==x.startdatum?' (t/m '+esc(x.einddatum)+')':'')+', '+u(x.uren)+' u'+(x.pct?' ('+x.pct+'%)':'')};
var h='<div class="banner warn verrekening"><b>Correctie: openstaand te verrekenen</b>'+(o.lees&&v.persoon?' · '+esc(v.persoon):'');
var s=v.schuld||{};
if(s.items&&s.items.length){
h+='<p style="margin:6px 0 2px">Overwerk dat al in AFAS staat, maar niet (meer) mag blijven staan:</p><ul class="verr-lijst">'+s.items.map(function(i){
return '<li>'+esc(shortDate(i.datum))+' <b>'+esc(i.startTijd)+'–'+esc(i.eindTijd)+'</b>, '+u(i.uren)+' u overwerk'+(i.delen&&i.delen.length?' ('+i.delen.map(function(d){return u(d.uren)+' u à '+d.pct+'%'}).join(' + ')+')':'')+' · waarde '+u(i.waardeUren)+' u'+(i.afgewezen?' · <i>geen akkoord</i>':'')+'</li>'}).join('')+'</ul>';
}
h+='<p style="margin:4px 0"><b>Saldo nog te verrekenen: '+u(s.saldoUren)+' u</b> <span class="tiny">(te veel ontvangen '+u(s.totaalUren)+' u, al verrekend '+u(s.verrekendUren)+' u; waarde = uren × toeslagpercentage, 1 u waarde = 1 u TvT)</span></p>';
if(v.weken&&v.weken.length){
h+='<div class="verr-stap"><b>1. Inhouden op volgend overwerk</b> <span class="tiny">(en 2: wat je dan in AFAS invult)</span>';
v.weken.forEach(function(w){
h+='<div class="verr-week"><b>'+esc(w.label)+'</b> <span class="tiny">('+dm(w.van)+' t/m '+dm(w.tot)+')</span> · ingehouden '+u(w.ingehoudenUren)+' u overwerk (waarde '+u(w.waardeUren)+' u)<ul class="verr-lijst">';
w.lijnen.forEach(function(l){
h+='<li><b>'+esc(shortDate(l.datum))+'</b>'+(l.voorstelling?' · '+esc(l.voorstelling):'')+' · gepland als overwerk: '+u(l.origineel.uren)+' u';
h+='<div>Invullen als overwerk (Overwerk verlof en toelage uitbetalen): '+(l.invullen.length?l.invullen.map(function(x){return tijden(x)}).join(' + '):'<b>niets</b>')+'</div>';
h+='<div>Ingehouden: '+l.ingehouden.map(function(x){return tijden(x)}).join(' + ')+' — vul dit in als <b>plus-TvT: '+u(l.plusTvtUren)+' u</b> (Tijd voor Tijd, geen toeslag)</div></li>';
});
h+='</ul></div>';
});
h+='</div>';
}
if(v.tvt){
var t=v.tvt;
h+='<div class="verr-stap"><b>'+(v.weken&&v.weken.length?'3':'2')+'. '+(t.soort==='opnemen'?'Rest compenseren met TvT':'Teruggeven via TvT')+'</b>: '+(t.soort==='opnemen'?'<b>'+u(t.uren)+' u TvT opnemen</b> (Verlofportaal › Tijd voor tijd; uren zonder tijdvak). ':'<b>'+u(t.uren)+' u TvT bijschrijven</b> (Declaraties › Bijzondere uren › Tijd voor Tijd). ')+(t.soort==='opnemen'?'Dit is de rest die niet met overwerk te verrekenen is.':'Er is meer verrekend dan nu nodig is.');
if(!o.lees)h+=' <label class="afas-vink"><input type="checkbox" data-k="'+esc(t.sleutel)+'" data-h="'+esc(t.waardeHash||'')+'" title="Gedaan"><span>gedaan</span></label>';
h+='</div>';
}else if(!(v.weken&&v.weken.length)&&s.saldoUren>=0.0166){
h+='<div class="verr-stap tiny">Rest onder één minuut: blijft open staan.</div>';
}
(v.historie||[]).forEach(function(x){
h+='<div class="verr-stap tiny">✓ Verrekend'+(x.ingevoerdOp?' op '+esc(shortDate(String(x.ingevoerdOp).slice(0,10))):'')+': '+(x.soort==='overwerk'?u(x.uren)+' u overwerk ingehouden (plus-TvT) bij de overwerkregel van '+esc(shortDate(x.datum)):x.soort==='tvt_opnemen'?u(x.uren)+' u TvT opnemen':u(x.uren)+' u TvT bijschrijven');
if(!o.lees&&(x.soort==='tvt_opnemen'||x.soort==='tvt_bijschrijven'))h+=' <label class="afas-vink"><input type="checkbox" data-k="'+esc(x.sleutel)+'" data-h="'+esc(x.waardeHash||'')+'" checked title="Gedaan"><span>gedaan</span></label>';
h+='</div>';
});
(v.nietAutomatisch||[]).forEach(function(x){h+='<div class="verr-stap tiny">⚠ '+esc(shortDate(x.datum))+': '+esc(x.tekst)+'</div>'});
h+='<details class="verr-uitleg"><summary>Waarom zo? (uitleg en aannames)</summary><ul>'+(v.uitleg||[]).map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul><p class="tiny"><b>Aannames</b></p><ul class="tiny">'+(v.aannames||[]).map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></details></div>';
return h;
}
VIEWS.afas=function(pg){
var b=S.boot;S.afasMaand=S.afasMaand||afasStandaardMaand();S.afasPersoon=S.afasPersoon||b.gebruiker.id;
pg.innerHTML='<div class="weekbar"><div><h1>AFAS-hulp</h1><p class="lede">Alleen wat je nog moet invoeren staat open, met de stappen erbij. Afgeronde formulieren staan op één regel (Klaar ✓). Wat deze periode niet speelt, zit onderaan onder Niets te doen. Gele velden vul jij in (waarde + Kopieer). Tijd voor Tijd bijschrijven gaat via <b>Declaraties</b>; afschrijven via het <b>Verlofportaal</b>.</p></div><div class="row">'+(b.rechten.planner?'<div class="field"><label>Medewerker</label><select id="ap">'+optsPersonen(S.afasPersoon)+'</select></div>':'')+'<div class="field"><label>Periode</label>'+periodeKeuzeHtml({id:'am',value:S.afasMaand,label:'Periode'})+'</div><div class="field" style="justify-content:flex-end"><label>&nbsp;</label><button class="btn ghost small" id="afas-uren">Naar Uren ⏱</button></div></div></div><div id="ac" class="muted">'+laadSkelet()+'</div>';
wirePeriodeKeuze('am',function(v){S.afasMaand=v;render()});var ap=$('#ap');if(ap)ap.onchange=function(e){S.afasPersoon=e.target.value;render()};var au=$('#afas-uren');if(au)au.onclick=function(){if(b.rechten.planner&&S.afasPersoon)S.urenPersoon=S.afasPersoon;S.view='uren';render()};
if(S.boot&&S.boot.afas&&!S.boot._afasVuil&&(S.boot.afas.persoonId===S.afasPersoon||!S.boot.afas.persoonId)&&(S.boot.afas.periode===S.afasMaand||!S.boot.afas.periode)){
S.mem=S.mem||{};var ak='afas|'+S.afasPersoon+'|'+S.afasMaand;if(!S.mem[ak])S.mem[ak]={d:S.boot.afas,j:JSON.stringify(S.boot.afas)};
}
viaMem('afas|'+S.afasPersoon+'|'+S.afasMaand,'getAfas',{periode:S.afasMaand,persoonId:S.afasPersoon,slank:true},function(a){
if(!$('#ac'))return;
afasVul(a); 
var formsDecl=['Declaratie Onregelmatige dienst','Overwerk verlof en toelage uitbetalen','Overwerk volledig uitbetalen','Reisdagen woon-werk'];
var formsRit=['Declaratie reiskosten overwerk (dienstreis)','Declaratie dienstreis','Parkeerkosten/tolgelden (dienstrit)','Reistijd bij overwerk buiten Heerenveen'];
var ach=a.achterstand||{totaal:0,maanden:[]};
var perSaldo=Number(a.tvtPeriodeSaldo||0);
var tvtInfo='Tijd-voor-tijd saldo: <b>'+Number(a.tvtSaldo||0).toFixed(2)+' uur</b>.';
tvtInfo+=' In deze periode t.o.v. je contract: <b>+'+(Number(a.tvtMeeruren||0)).toFixed(2)+' u</b> geroosterde meeruren en <b>−'+(Number(a.tvtTekort||0)).toFixed(2)+' u</b> tekort (opnemen) · periodesaldo <b>'+(perSaldo>0?'+':'')+perSaldo.toFixed(2)+' u</b>.';
if(a.tvtOpbouw)tvtInfo+=' Overwerk-TvT deze periode: <b>'+a.tvtOpbouw.toFixed(2)+' uur</b> (ter informatie; AFAS zet dit er zelf bij als je “Overwerk verlof en toelage uitbetalen” invoert — niet nog eens invoeren).';
if(a.tvtCorrectie)tvtInfo+=' <a href="#" data-mg-tvt="1">Beginsaldo aanpassen → Mijn gegevens</a>';
var h='<div class="banner info">'+tvtInfo+'</div>';
if(a.zomerHerinnering)h+='<div class="banner warn">'+esc(a.zomerHerinnering)+'</div>';
(a.akkoordCorrecties||[]).forEach(function(c){
function regel(x){return esc(x.formulier)+(x.soortVergoeding?' <span class="tiny">('+esc(x.soortVergoeding)+')</span>':'')+': '+(x.startdatum?esc(x.startdatum)+' ':'')+'<b>'+esc(x.startTijd)+'–'+esc(x.eindTijd)+'</b>'+(x.einddatum&&x.einddatum!==x.startdatum?' (t/m '+esc(x.einddatum)+')':'')+', '+fmtNl(x.uren)+' u'+(x.soort==='plus'?' (plus-TvT, geen overwerktoeslag)':'')}
h+='<div class="banner warn akk-correctie"><b>AFAS-correctie '+esc(shortDate(c.datum))+'</b> — akkoord voor overwerk is later veranderd naar <b>'+(c.akkoord==='geen'?'Geen akkoord':c.akkoord==='wacht'?'akkoord':'akkoord')+'</b>, terwijl de AFAS-regels van deze dag al waren ingevoerd.'+
(c.blijft&&c.blijft.length?'<div style="margin-top:4px"><b>Blijft in AFAS staan</b> (al ingediend of afgevinkt; overwerk kun je niet als min invoeren):<ul style="margin:2px 0 0;padding-left:18px">'+c.blijft.map(function(x){return '<li>'+regel(x)+'</li>'}).join('')+'</ul><div class="tiny">Wat te veel is, wordt verrekend: zie “Correctie: openstaand te verrekenen”.'+(c.blijft.some(function(x){return x.volledigUitbetaald})?' <b>Let op:</b> volledig uitbetaald overwerk wordt niet automatisch verrekend; dit gaat via Mark.':'')+'</div></div>':'')+
(c.verwijderen.length?'<div style="margin-top:4px"><b>Verwijderen uit AFAS</b> (eerder ingevoerd):<ul style="margin:2px 0 0;padding-left:18px">'+c.verwijderen.map(function(x){return '<li>'+regel(x)+' <button type="button" class="btn ghost small" data-akk-weg="'+esc(x.sleutel)+'" data-pers="'+esc(S.afasPersoon||'')+'">Uit AFAS verwijderd</button></li>'}).join('')+'</ul><div class="tiny"><b>Let op:</b> een eenmaal ingediende boeking kun je in AFAS niet zelf aanpassen of weghalen. Klik alleen op “Uit AFAS verwijderd” als Geert de aanvraag in AFAS heeft geweigerd of verwijderd; anders kan de regel dubbel worden ingevoerd.</div></div>':'')+
(c.toevoegen.length?'<div style="margin-top:4px"><b>Toevoegen in AFAS:</b><ul style="margin:2px 0 0;padding-left:18px">'+c.toevoegen.map(function(x){return '<li>'+regel(x)+'</li>'}).join('')+'</ul></div>':'')+
'</div>';
});
if(a.verrekening)h+=verrekeningHtml(a.verrekening);
if(a.anderWerkSignalen&&a.anderWerkSignalen.length)h+='<div class="banner warn"><b>Arbeidstijdenwet (samen met ander werk)</b><ul style="margin:6px 0 0;padding-left:18px">'+a.anderWerkSignalen.map(function(x){return '<li>'+esc(x.tekst)+'</li>'}).join('')+'</ul></div>';
var bsd=a.beschikbaarheidsdiensten;
if(bsd&&bsd.items&&bsd.items.length)h+='<div class="banner info"><b>Beschikbaarheidsdiensten deze maand</b><ul style="margin:6px 0;padding-left:18px">'+bsd.items.map(function(x){return '<li>'+shortDate(x.datum)+' '+esc(x.start)+'–'+esc(x.eind)+(x.opmerking?' · '+esc(x.opmerking):'')+'</li>'}).join('')+'</ul><span class="tiny">'+esc(bsd.tekst)+'</span></div>';
var ob=a.ortBuiten;
if(ob&&(ob.geteldUren>0||ob.nietGeteldUren>0)){
h+='<div class="banner info"><b>ORT buiten het rooster</b> (art. 3.11 lid 1): gewerkte uren buiten het geroosterde blok die geen overwerk zijn, maar wel in ORT-tijd vallen. '+(ob.geteldUren>0?'Meegeteld in de ORT-regels hieronder: <b>'+fmtU(ob.geteldUren)+' u</b>. ':'')+(ob.nietGeteldUren>0?'<b>'+fmtU(ob.nietGeteldUren)+' u</b> valt vóór '+esc((ob.vanaf||'').split('-').reverse().join('-'))+' en wordt niet met terugwerkende kracht in AFAS geboekt (alleen ter info): '+ob.regels.filter(function(x){return !x.geteld}).map(function(x){return esc(x.datum.split('-').reverse().join('-'))+' '+fmtU(x.uren)+' u'}).join(', ')+'.':'')+'</div>';
}
if(ach.totaal){
h+='<div class="banner warn">Nog in te voeren (AFAS of Verlofportaal): <b>'+ach.totaal+' regel'+(ach.totaal===1?'':'s')+'</b> (alle maanden t/m deze maand). '+ach.maanden.map(function(m){return'<a href="#" data-am="'+esc(m.periode)+'">'+esc(afasMaandLabel(m.periode))+' ('+m.aantal+')</a>'}).join(' · ')+'</div>';
}else{
h+='<div class="banner info">Niets meer in te voeren t/m deze maand.</div>';
}
if(a.geenAfasReiskosten)h+='<div class="banner info" id="afas-geen-reiskosten"><b>Andere reiskostenregeling</b> — '+(a.persoonId&&S.boot&&a.persoonId!==S.boot.gebruiker.id?esc((a.persoon&&a.persoon.voornaam)||'deze medewerker')+' hoeft':'je hoeft')+' geen reisdagen (woon-werk) in AFAS in te vullen. Eventuele dienstreizen of parkeerkosten blijven wel zichtbaar.</div>';
h+='<!--fd-jaarurennorm-->';
function afasUiLees(){try{return JSON.parse(localStorage.getItem('pp_afas_ui')||'{}')}catch(e){return {}}}
function afasUiSchrijf(p){var u=afasUiLees();Object.keys(p).forEach(function(k){u[k]=p[k]});try{localStorage.setItem('pp_afas_ui',JSON.stringify(u))}catch(e){}return u}
var ui=afasUiLees();
function fmtU(n){return Number(n||0).toFixed(2).replace('.',',')}
function periodeTxt(r){if(r.periodeVan&&r.periodeTot){var a=String(r.periodeVan).split('-').reverse().join('-');var b=String(r.periodeTot).split('-').reverse().join('-');return a+' t/m '+b}return r.weekLabel||''}
function addDaysYmd(iso,n){var p=String(iso).split('-').map(Number);var d=new Date(p[0],p[1]-1,p[2]+n);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function tvtTijden(r){
if(r.startTijd&&r.eindTijd)return {startdatum:r.startdatum,startTijd:r.startTijd,einddatum:r.einddatum,eindTijd:r.eindTijd};
var van=r.periodeVan||r.datum;var min=Math.round(Number(r.uren||0)*60);var days=Math.floor(min/(24*60));var rest=min%(24*60);
return {startdatum:String(van).split('-').reverse().join('-'),startTijd:'00:00',einddatum:addDaysYmd(van,days).split('-').reverse().join('-'),eindTijd:pad(Math.floor(rest/60))+':'+pad(rest%60)};
}
function soortLabel(typ,r,fm){
if(typ==='ort'||typ==='overwerk_toelage')return 'Toeslag uitbetalen';
if(typ==='overwerk_geld')return 'Volledig uitbetalen';
if(typ==='tvt_meeruren'||typ==='tvt_overwerk')return 'Verlof';
if(typ==='overwerk'&&fm&&fm.indexOf('volledig')>=0)return 'Volledig uitbetalen';
if(typ==='overwerk')return 'Toeslag uitbetalen';
return r.soortVergoeding||'';
}
var TVT_TITEL={'Declaratie reiskosten overwerk (dienstreis)':'Kilometervergoeding — reiskosten bij overwerk (art. 10)','Declaratie dienstreis':'Kilometervergoeding — dienstreis','Parkeerkosten/tolgelden (dienstrit)':'Parkeerkosten/tolgelden','Reistijd bij overwerk buiten Heerenveen':'Reistijd bij overwerk buiten Heerenveen (art. 12)','Tijd voor Tijd via Verlofportaal':'Tijd voor Tijd — bijschrijven = Declaraties','Vakantie opnemen via Verlofportaal':'Vakantieverlof — opnemen = Verlofportaal','TvT opnemen via Verlofportaal':'Tijd voor tijd — afschrijven = Verlofportaal','Reisdagen woon-werk':'Thuis- en of reisdagen'};
var AFAS_HOME_TEGELS=[{id:'home-mijn-gegevens',naam:'Mijn gegevens'},{id:'home-verlofportaal',naam:'Verlofportaal'},{id:'home-declaraties',naam:'Declaraties'},{id:'home-ikb',naam:'Individueel keuzebudget (IKB)'}];
var AFAS_DECL_TEGELS=[
{id:'attentie-25',naam:'Attentie t/m € 25'},{id:'cadeaubonnen',naam:'Attenties en cadeaubonnen > € 25'},
{id:'beeldschermbril',naam:'Beeldschermbril'},{id:'veiligheidsbril',naam:'Veiligheidsbril'},
{id:'reis-verblijf',naam:'Reis- en verblijfskosten'},{id:'studiekosten',naam:'Studiekosten'},
{id:'vog',naam:'VOG'},{id:'maaltijdkosten',naam:'Maaltijdkosten'},
{id:'thuis-reisdagen',naam:'Thuis- en of reisdagen'}
];
var AFAS_BIJZ_TEGELS=[
{id:'overwerk-volledig',naam:'Overwerk volledig uitbetalen'},
{id:'overwerk-verlof',naam:'Overwerk verlof en toelage uitbetalen'},
{id:'tijd-voor-tijd',naam:'Tijd voor Tijd'},
{id:'onregelmatige-dienst',naam:'Declaratie Onregelmatige dienst'}
];
var AFAS_VERLOF_TEGELS=[
{id:'',naam:'Verlof aanvragen'},{id:'',naam:'Verlof intrekken'},{id:'',naam:'Verlof verkopen'},{id:'',naam:'Zorgverlof'},
{id:'',naam:'Bijzonder verlof'},{id:'',naam:'Onbetaald verlof'},{id:'',naam:'Spaarverlof storten'},{id:'',naam:'Spaarverlof opnemen'},
{id:'verlof-tijd-voor-tijd',naam:'Tijd voor tijd'},{id:'',naam:'Verlofkaart met saldo'}
];
function afasIco(id){var src=(window.AFAS_ICON||{})[id];if(!id)return '';if(src)return '<img src="'+src+'" alt="" width="40" height="40">';setTimeout(function(){vulAfasIconen(document)},0);return '<img data-ai="'+esc(id)+'" alt="" width="40" height="40">'} 
function afasTegelHtml(t,doel,home){return '<div class="afas-tile'+(home?' is-home':'')+' '+((t.id&&t.id===doel)||t.naam===doel?'is-doel':'is-dim')+'">'+afasIco(t.id)+'<span>'+esc(t.naam)+'</span></div>'}
function afasHomeMock(doel){
return '<div class="afas-mock"><div class="afas-mock-bar">HR-portaal</div><div class="afas-tiles is-home">'+AFAS_HOME_TEGELS.map(function(t){return afasTegelHtml(t,doel,true)}).join('')+'</div></div>';
}
function afasDeclMock(doel){
return '<div class="afas-mock"><div class="afas-mock-bar">Mijn declaraties</div><div class="afas-tiles">'+AFAS_DECL_TEGELS.map(function(t){return afasTegelHtml(t,doel)}).join('')+'</div><div class="afas-mock-h">Bijzondere uren</div><div class="afas-tiles">'+AFAS_BIJZ_TEGELS.map(function(t){return afasTegelHtml(t,doel)}).join('')+'</div></div>';
}
function afasVerlofMock(doel){
return '<div class="afas-mock"><div class="afas-mock-bar">Verlofportaal</div><div class="afas-tiles">'+AFAS_VERLOF_TEGELS.map(function(t){return afasTegelHtml(t,doel)}).join('')+'</div></div>';
}
function afasStap2(sectie){
var items=[['Kilometervergoeding/dienstreizen','km'],['Reiskosten openbaar vervoer','ov'],['Parkeerkosten/tolgelden','park']];
return '<div class="afas-mock"><div class="afas-mock-bar">Reis- en verblijfskosten</div><div class="afas-subs">'+items.map(function(x){return '<div class="afas-sub '+(x[1]===sectie?'is-doel':'is-dim')+'"><span>'+esc(x[0])+'</span><span class="afas-nieuw">+ Nieuw</span></div>'}).join('')+'</div></div>';
}
function afasReisStap2(){
return '<div class="afas-mock"><div class="afas-mock-bar">Reis- en/of thuiswerkdagen</div>'+
'<p class="afas-mock-intro">Je kan hier thuiswerkdagen en reisdagen woon-werk opgeven. (het bedrag blijft op 0,00 staan, Dit mag je negeren)</p>'+
'<div class="afas-subs">'+
'<div class="afas-sub is-dim"><span>Thuiswerkdagen</span><span class="afas-nieuw">+ Nieuw</span></div>'+
'<div class="afas-sub is-doel"><span>Reisdagen woon-werk</span><span class="afas-nieuw">+ Nieuw</span></div></div>'+
'<div class="afas-mock-voet"><span class="afas-mock-btn">Aanmaken</span></div></div>';
}
function afasPlusStap(titel){
return '<div class="afas-mock"><div class="afas-mock-bar">'+esc(titel)+'</div><div class="afas-subs"><div class="afas-sub is-doel"><span>Nieuwe declaratieregel</span><span class="afas-nieuw">+</span></div></div></div>';
}
function afasStappen(stappen){
return '<div class="afas-stroom">'+stappen.map(function(s,i){return (i?'<div class="afas-pijl" aria-hidden="true">↓</div>':'')+'<div class="afas-stap"><div class="afas-stap-kop"><span class="afas-nr">'+s.nr+'</span> <span>'+s.kop+'</span></div>'+s.html+'</div>'}).join('')+'</div>';
}
function afasWaarom(txt,kop){return txt?'<details class="afas-waarom"><summary><span class="afas-waarom-ico" aria-hidden="true">ⓘ</span> '+esc(kop||'Uitleg')+'</summary><div>'+txt+'</div></details>':''}
function weekVerrekeningUitleg(){
var methode=a.overwerkBerekening||'dag';
var kop=methode==='week'
?'<p>Overwerk wordt <b>per ISO-week</b> berekend (CAO art. 1.1, de CAO-ondergrens). Uitloop op de ene dag wordt eerst verrekend met eerder stoppen op een andere dag in dezelfde week (ma–zo). Alleen wat daarna boven de geroosterde weekuren uitkomt is overwerk (toeslag art. 3.19). Weggestreepte uitloop telt als gewoon arbeidsuur; valt die in ORT-tijd (art. 3.11 lid 2), dan krijg je ORT. Een uur is nooit overwerk én ORT, en in ORT-tijd nooit zonder toeslag. De verdeling maximaliseert de totale toeslag (overwerk% versus ORT% per uur); de duurste overwerkuren blijven overwerk.</p>'
:'<p>Overwerk wordt <b>per dag</b> berekend (de instelling in Beheer). Uitloop op een dag telt als overwerk, ook als je elders in de week eerder klaar was. Dat is gunstiger dan de CAO-ondergrens (per week, art. 1.1). Mark kan in Beheer › Instellingen omzetten naar per week.</p>';
var lijst=a.weekVerrekening||[];
if(methode!=='week'||!lijst.length)return kop;
var ul=lijst.map(function(w){
var st=(w.stukken||[]).map(function(s){
return '<li>'+esc((s.datum||'').split('-').reverse().join('-'))+' '+esc(s.startTijd)+'–'+esc(s.eindTijd)+': <b>'+fmtU(s.uren)+' u</b>'+(s.verrekend>0?' (daarvan '+fmtU(s.verrekend)+' u weggestreept)':' (blijft overwerk)')+' — '+esc(s.reden)+'</li>';
}).join('');
return '<p>Week '+esc(String(w.week||'').split('-W')[1]||w.week)+' ('+esc((w.van||'').split('-').reverse().join('-'))+' t/m '+esc((w.tot||'').split('-').reverse().join('-'))+'): '+fmtU(w.uitloop)+' u uitloop, '+fmtU(w.minuren)+' u eerder gestopt, <b>'+fmtU(w.verrekend)+' u verrekend</b>.</p>'+(ul?'<ul class="afas-toeslag-lijst">'+ul+'</ul>':'');
}).join('');
return kop+ul;
}
function afasKlok(u){var m=Math.round(Number(u||0)*60);return Math.floor(m/60)+':'+pad(m%60)}
function afasRegelAantal(n){return n+' regel'+(n===1?'':'s')}
function afasPctRegel(tot,volgorde,toonNul){
var delen=[];
volgorde.forEach(function(k){
var n=Number(tot[String(k)]||tot[k]||0);
if(toonNul||n>0.004)delen.push(k+'% <b>'+fmtU(n)+'</b>');
});
return delen.join(' · ');
}
function afasSomOrt(lijst){
var tot={20:0,40:0,75:0,100:0};
(lijst||[]).forEach(function(r){var c=r.controle||{};[20,40,75,100].forEach(function(k){tot[k]+=Number(c[String(k)]||0)})});
tot.som=tot[20]+tot[40]+tot[75]+tot[100];
return tot;
}
function afasSomOw(lijst){
var uren=0,tot={'25':0,'50':0,'75':0,'100':0},delen=[];
(lijst||[]).forEach(function(r){
uren+=Number(r.uren||0);
var c=r.controle||{};
['25','50','75','100'].forEach(function(k){tot[k]+=Number(c[k]||0)});
(r.delen||[]).forEach(function(d){delen.push(d)});
});
return {uren:uren,tot:tot,delen:delen};
}
function afasSomKm(lijst){
var km=0;(lijst||[]).forEach(function(r){var e=Number(r.kmEnkel||0);km+=r.retour?Math.floor(e*2):Math.floor(e)});
return km;
}
function afasSomUren(lijst){
var s=0;(lijst||[]).forEach(function(r){s+=Number(r.uren||0)});
return s;
}
function afasTvtResultaat(open,done,all){
var lijst=open.length?open:all;
var som=afasSomUren(lijst);
var h='<div class="afas-resultaat" data-afas-resultaat="tvt"><div class="afas-resultaat-kop">Resultaat</div><div class="table-wrap"><table class="data afas-resultaat-tabel"><thead><tr><th>Aantal uren</th><th>Soort vergoeding</th><th>Percentage</th><th>Verlof</th><th>Uitbetalen</th></tr></thead><tbody><tr><td>'+afasKlok(som)+'</td><td>Verlof</td><td>100%</td><td>'+afasKlok(som)+'</td><td>0,00</td></tr></tbody></table></div>';
if(open.length){
h+='<p class="tiny" style="margin:4px 0 0">Zo staat het resultaat in AFAS als je '+(done.length?'de '+afasRegelAantal(open.length)+' die nog open '+(open.length===1?'staat':'staan'):'alle '+afasRegelAantal(open.length)+' van dit formulier')+' invoert (samen '+fmtU(som)+' u). Vergelijk het met het blok Resultaat in AFAS.</p></div>';
}else{
h+='<p class="tiny" style="margin:4px 0 0">Alle '+afasRegelAantal(all.length)+' van dit formulier zijn afgevinkt (maandtotaal '+fmtU(som)+' u).</p></div>';
}
return h;
}
function afasControleHtml(fm,typ,all,isTvtBij,isVakAf,isTvtAf){
var open=(all||[]).filter(regelOpen);
var done=(all||[]).filter(function(r){return !regelOpen(r)});
if(typ==='ort'||(all[0]&&all[0].type==='ort')){
var o=afasSomOrt(open),d=afasSomOrt(done),t=afasSomOrt(all);
var oDelen=afasPctRegel(o,[20,40,75,100],false);
var dDelen=afasPctRegel(d,[20,40,75,100],false);
var tDelen=afasPctRegel(t,[20,40,75,100],true);
var kort=open.length
?('<b>Nog in te dienen</b> (ORT, art. 3.11): '+(oDelen?oDelen+' · ':'')+'totaal <b>'+fmtU(o.som)+'</b> u.')
:'<b>Alles in dit formulier afgevinkt</b> (niets meer open).';
var extra='';
if(done.length&&open.length){
extra+='<p><b>Al afgevinkt</b> ('+afasRegelAantal(done.length)+'): '+(dDelen?dDelen+' · ':'')+'subtotaal <b>'+fmtU(d.som)+'</b> u.</p>';
extra+='<p><b>Maandtotaal</b> ('+afasRegelAantal(all.length)+'): '+tDelen+' · totaal <b>'+fmtU(t.som)+'</b> u.</p>';
}else if(!open.length){
extra+='<p><b>Maandtotaal (afgevinkt)</b> ('+afasRegelAantal(all.length)+'): '+tDelen+' · totaal <b>'+fmtU(t.som)+'</b> u.</p>';
}
extra+='<p>In AFAS vul je alleen begin- en eindtijd in; AFAS zet de percentages zelf.'+(a.ortVrijstelling==='uit'?' De 3-uursregel (lid 4) staat <b>uit</b>.':' De 3-uursregel (lid 4) staat aan: één keer ≤ 3 uur onregelmatig in een week geeft geen ORT.')+'</p>';
extra+='<p>De app verdeelt de uren ter controle zoals de CAO (art. 3.11). AFAS doet dat zelf als je het tijdvak invoert.</p>'+weekVerrekeningUitleg();
var kopLbl=done.length?(open.length?'Al afgevinkt, maandtotaal & uitleg':'Maandtotaal & uitleg'):'Uitleg en toeslagpercentages';
return '<div class="afas-toeslag-kort">'+kort+afasWaarom(extra,kopLbl)+'</div>';
}
if(typ==='overwerk'||typ==='overwerk_geld'||typ==='overwerk_toelage'){
var o2=afasSomOw(open),d2=afasSomOw(done),t2=afasSomOw(all);
var o2Delen=afasPctRegel(o2.tot,['25','50','75','100'],false);
var d2Delen=afasPctRegel(d2.tot,['25','50','75','100'],false);
var t2Delen=afasPctRegel(t2.tot,['25','50','75','100'],false);
var kort2=open.length
?('<b>Nog in te dienen</b> (CAO art. 3.19): '+(o2Delen?o2Delen+' · ':'')+'totaal <b>'+fmtU(o2.uren)+'</b> u.')
:'<b>Alles in dit formulier afgevinkt</b> (niets meer open).';
var extra2='';
if(done.length&&open.length){
extra2+='<p><b>Al afgevinkt</b> ('+afasRegelAantal(done.length)+'): '+(d2Delen?d2Delen+' · ':'')+'subtotaal <b>'+fmtU(d2.uren)+'</b> u.</p>';
extra2+='<p><b>Maandtotaal</b> ('+afasRegelAantal(all.length)+'): '+(t2Delen?t2Delen+' · ':'')+'totaal <b>'+fmtU(t2.uren)+'</b> u.</p>';
}else if(!open.length){
extra2+='<p><b>Maandtotaal (afgevinkt)</b> ('+afasRegelAantal(all.length)+'): '+(t2Delen?t2Delen+' · ':'')+'totaal <b>'+fmtU(t2.uren)+'</b> u.</p>';
}
extra2+='<p>In AFAS vul je alleen begin- en eindtijd per aaneengesloten blok in; AFAS zet de percentages zelf.'+(a.overwerkBerekening==='week'?' Overwerk is berekend <b>per week</b> (art. 1.1).':'')+'</p>';
var toel=t2.delen.map(function(d){
var tijd=esc(d.startTijd)+'–'+esc(d.eindTijd);
if(d.einddatum&&d.startdatum&&d.einddatum!==d.startdatum)tijd+=' ('+esc(d.startdatum)+' t/m '+esc(d.einddatum)+')';
else if(d.startdatum)tijd+=' ('+esc(d.startdatum)+')';
return '<li>'+tijd+': <b>'+fmtU(d.uren)+' u à '+esc(String(d.pct))+'%</b>'+(d.uitleg?' — '+esc(d.uitleg):'')+'</li>';
}).join('');
extra2+=(toel?'<p>Per deel, zoals de app het volgens CAO art. 3.19 verdeelt:</p><ul class="afas-toeslag-lijst">'+toel+'</ul>':'')+
'<p>Je vult in AFAS alleen begin- en eindtijd per aaneengesloten blok in. AFAS zet de percentages zelf; deze verdeling is ter controle. Geen aparte TvT-regel bij verlof + toelage; AFAS zet die er zelf bij.</p>'+
'<p class="tiny">Staffel art. 3.19: ma–vr 06:00–20:00: 25%; 20:00–24:00 en di–vr 00:00–06:00: 50%; maandag of ná een feestdag 00:00–06:00 en zaterdag: 75%; zondag en feestdag: 100%.</p>'+weekVerrekeningUitleg();
var kopLbl2=done.length?(open.length?'Al afgevinkt, maandtotaal & uitleg':'Maandtotaal & uitleg'):'Uitleg en toeslagpercentages';
return '<div class="afas-toeslag-kort">'+kort2+afasWaarom(extra2,kopLbl2)+'</div>';
}
if(typ==='reis'){
if(!done.length)return '<p class="tiny">Controle (nog in te dienen): <b>'+open.length+'</b> reisdag'+(open.length===1?'':'en')+'</p>';
if(open.length)return '<div class="afas-toeslag-kort"><b>Nog in te dienen</b>: <b>'+open.length+'</b> reisdag'+(open.length===1?'':'en')+'.'+afasWaarom('<p><b>Al afgevinkt</b>: <b>'+done.length+'</b> reisdag'+(done.length===1?'':'en')+' · <b>Maandtotaal</b>: <b>'+all.length+'</b> reisdag'+(all.length===1?'':'en')+'.</p>','Al afgevinkt & maandtotaal')+'</div>';
return '<div class="afas-toeslag-kort"><b>Alles in dit formulier afgevinkt</b> (niets meer open).'+afasWaarom('<p><b>Maandtotaal (afgevinkt)</b>: <b>'+all.length+'</b> reisdag'+(all.length===1?'':'en')+'.</p>','Maandtotaal')+'</div>';
}
if(typ.indexOf('rit_')===0&&typ!=='rit_parkeren'){
var kmO=afasSomKm(open),kmD=afasSomKm(done),kmA=afasSomKm(all);
if(!done.length)return '<p class="tiny" style="margin:8px 0 0">Controle (nog in te dienen): ~<b>'+kmO+'</b> km totaal te declareren. Het tarief rekent AFAS zelf.</p>';
if(open.length)return '<div class="afas-toeslag-kort"><b>Nog in te dienen</b>: ~<b>'+kmO+'</b> km.'+afasWaarom('<p><b>Al afgevinkt</b>: ~<b>'+kmD+'</b> km · <b>Maandtotaal</b>: ~<b>'+kmA+'</b> km. Het tarief rekent AFAS zelf.</p>','Al afgevinkt & maandtotaal')+'</div>';
return '<div class="afas-toeslag-kort"><b>Alles in dit formulier afgevinkt</b> (niets meer open).'+afasWaarom('<p><b>Maandtotaal (afgevinkt)</b>: ~<b>'+kmA+'</b> km. Het tarief rekent AFAS zelf.</p>','Maandtotaal')+'</div>';
}
if(isTvtBij){
var suO=afasSomUren(open),suD=afasSomUren(done),suA=afasSomUren(all);
var resHtml=afasTvtResultaat(open,done,all)+afasKlik('Versturen');
if(!done.length)return resHtml+afasWaarom('Subtotaal ter controle: <b>+'+fmtU(suA)+'</b> u. De tijden 00:00 tot eind dekken precies die uren; een ander blok met dezelfde duur mag ook.');
if(open.length)return resHtml+'<div class="afas-toeslag-kort"><b>Nog in te dienen</b>: <b>+'+fmtU(suO)+'</b> u.'+afasWaarom('<p><b>Al afgevinkt</b> ('+afasRegelAantal(done.length)+'): <b>+'+fmtU(suD)+'</b> u · <b>Maandtotaal</b> ('+afasRegelAantal(all.length)+'): <b>+'+fmtU(suA)+'</b> u.</p><p>De tijden 00:00 tot eind dekken precies die uren; een ander blok met dezelfde duur mag ook.</p>','Al afgevinkt, maandtotaal & uitleg')+'</div>';
return resHtml+'<div class="afas-toeslag-kort"><b>Alles in dit formulier afgevinkt</b> (niets meer open).'+afasWaarom('<p><b>Maandtotaal (afgevinkt)</b> ('+afasRegelAantal(all.length)+'): <b>+'+fmtU(suA)+'</b> u.</p><p>De tijden 00:00 tot eind dekken precies die uren; een ander blok met dezelfde duur mag ook.</p>','Maandtotaal & uitleg')+'</div>';
}
if(isTvtAf){
var afO=afasSomUren(open),afD=afasSomUren(done),afA=afasSomUren(all),actie=isVakAf?'vakantie opnemen':'afschrijven';
if(!done.length)return afasWaarom('Subtotaal ter controle: <b>'+fmtU(afA)+'</b> u '+actie+'. Dit staat niet onder Mijn declaraties.');
if(open.length)return '<div class="afas-toeslag-kort"><b>Nog in te dienen</b>: <b>'+fmtU(afO)+'</b> u '+actie+'.'+afasWaarom('<p><b>Al afgevinkt</b> ('+afasRegelAantal(done.length)+'): <b>'+fmtU(afD)+'</b> u · <b>Maandtotaal</b> ('+afasRegelAantal(all.length)+'): <b>'+fmtU(afA)+'</b> u.</p><p>Dit staat niet onder Mijn declaraties.</p>','Al afgevinkt & maandtotaal')+'</div>';
return '<div class="afas-toeslag-kort"><b>Alles in dit formulier afgevinkt</b> (niets meer open).'+afasWaarom('<p><b>Maandtotaal (afgevinkt)</b> ('+afasRegelAantal(all.length)+'): <b>'+fmtU(afA)+'</b> u.</p><p>Dit staat niet onder Mijn declaraties.</p>','Maandtotaal')+'</div>';
}
return '';
}
function afasControleWrap(fm,typ,all,isTvtBij,isVakAf,isTvtAf){
return '<div class="afas-controle-host" data-afas-controle="'+esc(fm)+'" data-afas-typ="'+esc(typ)+'" data-afas-tvtbij="'+(isTvtBij?'1':'0')+'" data-afas-vakaf="'+(isVakAf?'1':'0')+'" data-afas-tvtaf="'+(isTvtAf?'1':'0')+'">'+afasControleHtml(fm,typ,all,isTvtBij,isVakAf,isTvtAf)+'</div>';
}
function afasCopy(v){if(v===undefined||v===null||v==='')return '<span class="afas-leeg">—</span>';var s=String(v);return '<b class="afas-waarde">'+esc(s)+'</b><button type="button" class="afas-copy" data-copy="'+esc(s)+'" aria-label="Kopieer">Kopieer</button>'}
function afasVeld(l,v,soort,waarom){
var hint=soort==='afas'?'<span class="afas-hint">AFAS vult dit zelf in</span>':soort==='optie'?'<span class="afas-hint">mag leeg</span>':'';
return '<div class="afas-veld is-'+soort+'"><span class="afas-lbl">'+esc(l)+(soort==='jij'?'<span class="verplicht">*</span>':'')+'</span><span class="afas-val">'+(v||'')+hint+'</span>'+afasWaarom(waarom)+'</div>';
}
function afasKlik(btn){return '<p class="afas-klik">Daarna: <b>klik '+esc(btn)+'</b></p>'}
var wpmWaarom='Kies het vervoermiddel dat jij gebruikt. In AFAS staan o.a. Auto\'s diesel (12), Auto\'s benzine (11), Auto\'s die behoren tot de (plug in) hybrides (13), Auto\'s 100% elektrisch (14), Auto\'s andere brandstoffen (15), Motorfiets benzine/diesel (21). Onder “Toon alle” staan meer opties.';
var vmHerinner=a.vervoermiddel?afasCopy(a.vervoermiddel):'<span class="afas-hint">kies jouw vervoermiddel</span>';
function regelOpen(r){return !r.ingevoerd||!!r.gewijzigd}
function formKaart(fm,opts){
opts=opts||{};
var all=a.perFormulier[fm]||[];
var open=all.filter(regelOpen);
var done=all.filter(function(r){return r.ingevoerd&&!r.gewijzigd}).length;
var staat=open.length?'open':(all.length?'klaar':'leeg');
var toonAf=staat==='open'&&done>0&&!!(ui.toonAfgevinkt&&ui.toonAfgevinkt[fm]); /* v1.48.69 */
var rs=staat==='open'?(toonAf?all:open):all;
var typ=(all[0]&&all[0].type)||(fm.indexOf('Onregelmatige')>=0?'ort':fm.indexOf('Reisdagen')>=0?'reis':fm.indexOf('opnemen')>=0?'tvt_opnemen':(fm.indexOf('Tijd voor Tijd')>=0||fm.indexOf('Tijd voor tijd')>=0)?'tvt_meeruren':'overwerk');
var kop='<section class="card afas-kaart" style="margin-bottom:12px"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><h2>'+esc(TVT_TITEL[fm]||fm)+'</h2><div class="row" style="gap:8px">'+(open.length?'<button class="btn ghost small" data-af="'+esc(fm)+'">Alles in dit formulier afvinken</button>':'')+(staat==='klaar'?'<button type="button" class="btn ghost small" data-afas-klaar="'+esc(fm)+'">Inklappen</button>':'')+(staat==='open'&&done>0?'<button type="button" class="pill afas-teller'+(toonAf?' is-open':'')+'" data-afas-teller="'+esc(fm)+'" aria-expanded="'+(toonAf?'true':'false')+'" title="'+(toonAf?'Verberg de afgevinkte regels':'Toon de afgevinkte regels; zet een vinkje uit om het afvinken ongedaan te maken')+'">'+done+'/'+all.length+' ingevoerd <span class="afas-teller-pijl" aria-hidden="true">'+(toonAf?'▴':'▾')+'</span></button>':'<span class="pill '+(all.length&&done===all.length?'ok':'')+'">'+done+'/'+all.length+' ingevoerd</span>')+'</div></div>';
function rijMeta(r){var extra=r.gewijzigd?'<span class="pill warn">gewijzigd, opnieuw invoeren</span>':'';if(r.waarschuwing)extra+='<div class="banner warn" style="margin:4px 0 0">'+esc(r.waarschuwing)+'</div>';if(r.ingevoerd&&r.ingevoerdOp)extra+=(extra?' ':'')+'<span class="tiny">ingevoerd '+esc(afasOp(r.ingevoerdOp))+'</span>';else if(r.gewijzigd&&r.ingevoerdOp)extra+=' <span class="tiny">was ingevoerd '+esc(afasOp(r.ingevoerdOp))+'</span>';return extra}
function vink(r){return '<td><label class="afas-vink"><input type="checkbox" data-k="'+esc(r.sleutel)+'" data-h="'+esc(r.waardeHash||'')+'"'+(r.ingevoerd?' checked':'')+' title="Gedaan"><span>gedaan</span></label></td>'}
var tabel='';
var isTvtBij=typ==='tvt_meeruren'||typ==='tvt_overwerk'||typ==='tvt_plus_geen_akkoord'||all.some(function(r){return r.type==='tvt_plus_geen_akkoord'});
var isVakAf=typ==='vakantie_opnemen',isTvtAf=typ==='tvt_opnemen'||isVakAf;
if(typ==='ort'||typ==='overwerk'||typ==='overwerk_geld'||typ==='overwerk_toelage'){
var owDoel=fm.indexOf('volledig')>=0?'overwerk-volledig':fm.indexOf('Onregelmatige')>=0?'onregelmatige-dienst':'overwerk-verlof';
var formTitel=fm.indexOf('Onregelmatige')>=0?'Declaratie Onregelmatige dienst':fm;
tabel=afasStappen([
{nr:0,kop:'HR-portaal',html:afasHomeMock('home-declaraties')},
{nr:1,kop:'Tegel op Mijn declaraties',html:afasDeclMock(owDoel)},
{nr:2,kop:'Nieuwe declaratieregel',html:afasPlusStap(formTitel)},
{nr:3,kop:'Formulier',html:'<p class="tiny" style="margin:0 0 8px">Per regel: Startdatum, Tijd, Einddatum, Tijd. Soort vergoeding staat al goed. Reden mag leeg. Daarna <b>Opslaan</b>; als alle regels in de tabel staan: <b>klik Versturen</b>.</p>'}
]);
tabel+='<div class="table-wrap"><table class="data afas-lijn"><thead><tr><th>✓</th><th>Startdatum</th><th>Tijd</th><th>Einddatum</th><th>Tijd</th><th>Soort vergoeding</th><th></th></tr></thead><tbody>'+rs.map(function(r){return '<tr style="'+(r.ingevoerd?'opacity:.55':'')+'">'+vink(r)+'<td>'+afasCopy(r.startdatum)+'</td><td>'+afasCopy(r.startTijd)+'</td><td>'+afasCopy(r.einddatum)+'</td><td>'+afasCopy(r.eindTijd)+'</td><td>'+afasCopy(soortLabel(r.type||typ,r,fm))+(toeslagUrenTekst(r.controle, typ==='ort'||(r.type==='ort')?['20','40','75','100']:['25','50','75','100'])?'<div class="tiny toeslag-split">'+toeslagUrenTekst(r.controle, typ==='ort'||(r.type==='ort')?['20','40','75','100']:['25','50','75','100'])+'</div>':'')+'</td><td>'+rijMeta(r)+'</td></tr>'}).join('')+'</tbody></table></div>';
tabel+='<div class="afas-veld is-afas"><span class="afas-lbl">Resultaat</span><span class="afas-val"><span class="afas-hint">AFAS vult dit zelf in</span> (aantal uren, percentage, verlof, uitbetalen)</span></div>'+afasKlik('Versturen');
tabel+=afasControleWrap(fm,typ,all,isTvtBij,isVakAf,isTvtAf);
}else if(typ==='reis'){
tabel=afasStappen([
{nr:0,kop:'HR-portaal',html:afasHomeMock('home-declaraties')},
{nr:1,kop:'Tegel op Mijn declaraties',html:afasDeclMock('thuis-reisdagen')},
{nr:2,kop:'Reisdagen woon-werk + Nieuw',html:afasReisStap2()},
{nr:3,kop:'Formulier Reisdagen woon-werk',html:'<div class="afas-form"><p class="tiny" style="margin:0 0 8px">Klik <b>+ Nieuw</b> bij <b>Reisdagen woon-werk</b> (niet bij Thuiswerkdagen). Per dag vul je alleen deze velden in. Als alle dagen in de lijst staan: <b>klik Aanmaken</b>.</p>'+
afasVeld('Datum','<span class="afas-hint">de datum van die reisdag (lijst hieronder)</span>','jij')+
afasVeld('Vervoermiddel voor WPM-rapportage',vmHerinner,'jij',wpmWaarom)+
afasKlik('Aanmaken')+
afasWaarom('De pagina heet Reis- en/of thuiswerkdagen. Gebruik Reisdagen woon-werk, niet Thuiswerkdagen. Het bedrag blijft 0,00; dat mag je negeren.')+'</div>'}
]);
tabel+='<div class="table-wrap"><table class="data afas-lijn"><thead><tr><th>✓</th><th>Datum</th><th>Vervoermiddel voor WPM-rapportage</th><th></th></tr></thead><tbody>'+rs.map(function(r){return '<tr style="'+(r.ingevoerd?'opacity:.55':'')+'">'+vink(r)+'<td>'+afasCopy(r.startdatum||(r.datum||'').split('-').reverse().join('-'))+'</td><td>'+(a.vervoermiddel?afasCopy(a.vervoermiddel):'<span class="afas-hint">kies jouw vervoermiddel</span>')+afasWaarom(wpmWaarom)+'</td><td>'+rijMeta(r)+'</td></tr>'}).join('')+'</tbody></table></div>'+afasKlik('Aanmaken')+afasControleWrap(fm,typ,all,isTvtBij,isVakAf,isTvtAf);
}else if(typ==='rit_parkeren'){
tabel=afasStappen([
{nr:0,kop:'HR-portaal',html:afasHomeMock('home-declaraties')},
{nr:1,kop:'Tegel op Mijn declaraties',html:afasDeclMock('reis-verblijf')},
{nr:2,kop:'Parkeerkosten/tolgelden + Nieuw',html:afasStap2('park')}
]);
tabel+=rs.map(function(r){
return '<div class="card afas-regel" style="padding:10px;margin:0 0 8px;'+(r.ingevoerd?'opacity:.55':'')+'"><label class="afas-vink" style="margin-bottom:6px"><input type="checkbox" data-k="'+esc(r.sleutel)+'" data-h="'+esc(r.waardeHash||'')+'"'+(r.ingevoerd?' checked':'')+'><span>gedaan</span></label> <b>'+esc(shortDate(r.datum))+'</b> '+rijMeta(r)+
'<div class="afas-form"><div class="afas-stap-kop"><span class="afas-nr">3</span> <span>Formulier Parkeerkosten</span></div>'+
afasVeld('Datum',afasCopy(r.startdatum),'jij')+
afasVeld('Totaalbedrag',afasCopy(fmtNl(r.bedrag)),'jij')+
(r.omschrijving?afasVeld('Opmerking',afasCopy(r.omschrijving),'optie'):'')+
afasVeld('Bijlage','<b>bonnetje verplicht</b> (foto of pdf)','jij')+
afasKlik('Aanmaken')+'</div></div>';
}).join('');
}else if(typ.indexOf('rit_')===0){
tabel=afasStappen([
{nr:0,kop:'HR-portaal',html:afasHomeMock('home-declaraties')},
{nr:1,kop:'Tegel op Mijn declaraties',html:afasDeclMock('reis-verblijf')},
{nr:2,kop:'Kilometervergoeding/dienstreizen + Nieuw',html:afasStap2('km')}
]);
tabel+=rs.map(function(r){
var zelf=S.afasPersoon===S.boot.gebruiker.id||!S.afasPersoon;
var van=r.vanThuis?(r.vanVol?afasCopy(r.vanVol):(zelf?'<span class="pill warn">woonadres ontbreekt</span> <a href="#" data-mg="1">vul in bij Mijn gegevens</a>':'<span class="tiny">woonadres van de medewerker (alleen zichtbaar voor die persoon zelf)</span>')):afasCopy(r.van||'');
var naar=r.naarStandaard?afasCopy('Posthuis Theater')+'<div class="tiny">vindt AFAS het niet, gebruik dan: '+esc(r.naarVol||r.naar||'')+'</div>':afasCopy(r.naar||'');
var ke=Number(r.kmEnkel||0),kv=r.retour?Math.floor(ke*2):Math.floor(ke),kf=function(x){return fmtNl(x,x%1?1:0)};
return '<div class="card afas-regel" style="padding:10px;margin:0 0 8px;'+(r.ingevoerd?'opacity:.55':'')+'"><label class="afas-vink" style="margin-bottom:6px"><input type="checkbox" data-k="'+esc(r.sleutel)+'" data-h="'+esc(r.waardeHash||'')+'"'+(r.ingevoerd?' checked':'')+'><span>gedaan</span></label> <b>'+esc(shortDate(r.datum))+'</b> · '+esc(r.soortAfas||'')+' '+rijMeta(r)+
'<div class="afas-form"><div class="afas-stap-kop"><span class="afas-nr">3</span> <span>Formulier Kilometervergoeding</span></div>'+
afasVeld('Datum',afasCopy(r.startdatum),'jij')+
afasVeld('Type reis','<span class="afas-vast">Zakelijke dienstreis (02)</span>','vast')+
afasVeld('Vervoermiddel voor WPM-rapportage',vmHerinner,'jij',wpmWaarom)+
afasVeld('Van',van,'jij')+
afasVeld('Naar',naar,'jij')+
afasVeld('Retour','<b>'+(r.retour?'aan':'uit')+'</b>','jij')+
afasVeld('Berekende kilometers','<span class="afas-hint">AFAS vult dit zelf in</span> — enkele reis (app verwacht ~'+kf(ke)+' km)','afas')+
afasVeld('Aantal te declareren',afasCopy(String(kv)),'jij','Vul (of controleer) het gele veld. Bij retour is dit twee keer de enkele reis, naar beneden afgerond. Wijkt het veel af, kijk dan of Van, Naar en Retour kloppen.')+
(r.omschrijving?afasVeld('Opmerking',afasCopy(r.omschrijving),'optie'):'')+
afasWaarom('Tip: sla de rit thuis → Posthuis één keer op met Opslaan als favoriete reis. Daarna kies je hem bovenin bij Favoriete reis.')+
afasKlik('Aanmaken')+'</div></div>';
}).join('');
tabel+=afasControleWrap(fm,typ,all,isTvtBij,isVakAf,isTvtAf);
}else if(typ==='reistijd'){
tabel='<div class="banner warn" style="margin:0 0 8px"><b>Reistijd (handboek dienstreizen art. 12):</b> AFAS heeft hier geen apart veld voor. Navragen bij P&amp;O hoe je dit opgeeft.</div><div class="table-wrap"><table class="data"><thead><tr><th>✓</th><th>Datum</th><th>Uren</th><th>Omschrijving</th><th></th></tr></thead><tbody>'+rs.map(function(r){return '<tr style="'+(r.ingevoerd?'opacity:.55':'')+'">'+vink(r)+'<td>'+afasCopy(r.startdatum)+'</td><td>'+afasCopy(fmtNl(r.uren))+'</td><td>'+afasCopy(r.omschrijving||'')+'</td><td>'+rijMeta(r)+'</td></tr>'}).join('')+'</tbody></table></div>';
}else if(isTvtBij){
tabel=afasStappen([
{nr:0,kop:'HR-portaal — tegel Declaraties',html:afasHomeMock('home-declaraties')},
{nr:1,kop:'Tegel op Mijn declaraties',html:afasDeclMock('tijd-voor-tijd')},
{nr:2,kop:'Nieuwe declaratieregel',html:afasPlusStap('Declaratie Tijd voor Tijd')},
{nr:3,kop:'Formulier',html:'<p class="tiny" style="margin:0 0 8px">AFAS vraagt begin- en eindtijd, geen urenaantal. Vul een blok in waarvan de duur gelijk is aan de uren van die week. Soort vergoeding staat al op <b>Verlof</b>. Reden mag leeg. Per regel <b>Opslaan</b>; daarna <b>klik Versturen</b>.</p>'}
]);
tabel+='<div class="table-wrap"><table class="data afas-lijn"><thead><tr><th>✓</th><th>Week</th><th>Startdatum</th><th>Tijd</th><th>Einddatum</th><th>Tijd</th><th>Soort vergoeding</th><th></th></tr></thead><tbody>'+rs.map(function(r){var t=tvtTijden(r);return '<tr style="'+(r.ingevoerd?'opacity:.55':'')+'">'+vink(r)+'<td>'+afasCopy(r.weekLabel||periodeTxt(r))+'</td><td>'+afasCopy(t.startdatum)+'</td><td>'+afasCopy(t.startTijd)+'</td><td>'+afasCopy(t.einddatum)+'</td><td>'+afasCopy(t.eindTijd)+'</td><td>'+afasCopy('Verlof')+'</td><td>'+rijMeta(r)+'</td></tr>'}).join('')+'</tbody></table></div>';
tabel+=afasControleWrap(fm,typ,all,isTvtBij,isVakAf,isTvtAf);
}else if(isTvtAf){
tabel=afasStappen([
{nr:0,kop:'HR-portaal — tegel Verlofportaal',html:afasHomeMock('home-verlofportaal')},
{nr:1,kop:'Tegel op het Verlofportaal',html:afasVerlofMock(isVakAf?'Verlof aanvragen':'verlof-tijd-voor-tijd')},
{nr:2,kop:isVakAf?'Formulier Verlof aanvragen (vakantie)':'Formulier Tijd voor tijd',html:'<div class="afas-form">'+
afasVeld('Gedeeltelijk verlof','<b>aan</b>','jij','Zet de schakelaar aan, omdat je uren opneemt (geen hele dag).')+
afasVeld('Dienstverband','','afas')+
'<p class="tiny" style="margin:8px 0">Per regel vul je begindatum/-tijd en einddatum/-tijd in (duur = de uren). Daarna <b>klik Aanmaken</b>.</p>'+
afasVeld('Aantal uren','','afas','AFAS berekent dit uit begin en eind.')+
afasVeld('Saldo in uren','','afas')+
afasWaarom('Het veld Vervanger mag leeg blijven.')+
'</div>'}
]);
tabel+='<div class="table-wrap"><table class="data afas-lijn"><thead><tr><th>✓</th><th>Week</th><th>Begindatum</th><th>Tijd</th><th>Einddatum</th><th>Tijd</th><th></th></tr></thead><tbody>'+rs.map(function(r){var t=tvtTijden(r);return '<tr style="'+(r.ingevoerd?'opacity:.55':'')+'">'+vink(r)+'<td>'+afasCopy(r.weekLabel||periodeTxt(r))+'</td><td>'+afasCopy(t.startdatum)+'</td><td>'+afasCopy(t.startTijd)+'</td><td>'+afasCopy(t.einddatum)+'</td><td>'+afasCopy(t.eindTijd)+'</td><td>'+rijMeta(r)+'</td></tr>'}).join('')+'</tbody></table></div>'+afasKlik('Aanmaken');
tabel+=afasControleWrap(fm,typ,all,isTvtBij,isVakAf,isTvtAf);
}else{
tabel='<p class="muted">Onbekend formulier.</p>';
}
var titel=TVT_TITEL[fm]||fm;
var body=kop+(toonAf?'<p class="tiny afas-af-hint">Afgevinkte regels staan er nu ook tussen (gedimd, met vinkje). Zet een vinkje uit om het afvinken ongedaan te maken; de regel staat dan weer open.</p>':'')+tabel+(rs.length?'':'<p class="muted">'+(all.length?'Alles in dit formulier is afgevinkt.':'Niets in te voeren deze periode.')+'</p>')+'</section>';
var kort='<button type="button" class="afas-klaar" data-afas-klaar="'+esc(fm)+'" aria-expanded="'+(ui.klaar&&ui.klaar[fm]?'true':'false')+'"><span class="pill ok">Klaar ✓</span><span class="afas-klaar-titel">'+esc(titel)+'</span><span class="tiny">'+done+'/'+all.length+' ingevoerd</span></button>';
return {fm:fm,staat:staat,titel:titel,open:open.length,done:done,aantal:all.length,html:body,kort:kort};
}
var formsTvt=['Tijd voor Tijd via Verlofportaal'].concat((a.perFormulier&&a.perFormulier['Vakantie opnemen via Verlofportaal']&&a.perFormulier['Vakantie opnemen via Verlofportaal'].length)?['Vakantie opnemen via Verlofportaal']:[],['TvT opnemen via Verlofportaal']);
var kaarten=formsDecl.concat(formsRit,formsTvt).map(function(fm){return formKaart(fm)});
var openK=kaarten.filter(function(k){return k.staat==='open'});
var klaarK=kaarten.filter(function(k){return k.staat==='klaar'});
var leegK=kaarten.filter(function(k){return k.staat==='leeg'});
function zetOpen(lijst){
var out='',i,a,b;
for(i=0;i<lijst.length;i++){
a=lijst[i];b=lijst[i+1];
if(a.fm===formsTvt[0]&&b&&b.fm===formsTvt[1]){out+='<div class="afas-tvt-paar">'+a.html+b.html+'</div>';i++;}
else out+=a.html;
}
return out;
}
if(openK.length){
if(openK.some(function(k){return k.fm===formsTvt[0]||k.fm===formsTvt[1]})){
h+='<p class="tiny" style="margin:0 0 12px"><b>bijschrijven = Declaraties</b> · <b>afschrijven = Verlofportaal</b>. Overwerk-TvT bij “verlof + toelage” zet AFAS er zelf bij; alleen-TvT schrijf je bij via Tijd voor Tijd.</p>';
}
h+=zetOpen(openK);
}else if(klaarK.length){
h+='<div class="banner info afas-alles">Alles ingevuld voor deze periode</div>';
}else{
h+='<div class="banner info afas-alles">Niets te declareren deze periode</div>';
}
if(klaarK.length){
h+='<div class="afas-klaar-lijst">'+klaarK.map(function(k){return (ui.klaar&&ui.klaar[k.fm])?(k.kort+k.html):k.kort}).join('')+'</div>';
}
if(leegK.length){
h+='<details class="afas-niets"'+(ui.niets?' open':'')+'><summary>Niets te doen ('+leegK.length+')</summary><ul class="afas-niets-lijst">'+leegK.map(function(k){return '<li>'+esc(k.titel)+'</li>'}).join('')+'</ul></details>';
}
var fm=a.feestdagenMaand,fj=a.feestdagenJaar,fdHtml='';
if(a.afasAuto){
var avd=a.afasVrijeDagen||[];
if(avd.length){var rijenAv=avd.map(function(d){return '<tr><td>'+esc((d.bron||'')+' '+(d.datum||'').split('-').reverse().join('-'))+'</td><td>'+(d.soortAfas==='sluitingsdag'?'verplichte sluitingsdag':'feestdag')+'</td><td>'+fmtU(d.uren)+'</td></tr>'}).join('');
fdHtml='<section class="card afas-kaart" id="afas-feestdagen" style="margin-bottom:12px"><h2>Feestdagen en sluitingsdagen deze maand</h2><p class="tiny"><b>Niets invoeren in AFAS:</b> AFAS boekt doordeweekse feestdagen (ook elk jaar 5 mei) en de verplichte sluitingsdagen (Goede Vrijdag en de vrijdag na Hemelvaart) zelf automatisch in, met contracturen ÷ 5 per dag. De app telt die uren mee in je weekbalans, ook als je niet geroosterd stond of die dag gewerkt hebt. Wie op een officiële feestdag werkt krijgt daarnaast 100% feestdag-ORT (niet op de sluitingsdagen).</p><div class="table-wrap"><table class="data"><thead><tr><th>Dag</th><th>Soort</th><th>Uren (via AFAS)</th></tr></thead><tbody>'+rijenAv+'</tbody></table></div></section>';}
}else if(fm&&(fm.stukken||[]).length){
if(fj&&fj.nietMeegeteld){
var rijenFd26=fm.stukken.map(function(d){return '<tr><td>'+esc((d.naam||'')+' '+(d.datum||'').split('-').reverse().join('-'))+'</td><td>0,00</td><td>0,00</td><td><b>0,00</b></td><td class="tiny">niet meegeteld (2026 handmatig)</td></tr>'}).join('');
fdHtml='<section class="card afas-kaart" id="afas-feestdagen" style="margin-bottom:12px"><h2>Feestdagen deze maand (art. 5.1 lid 4–5)</h2><p class="tiny">De feestdagen van 2026 tellen in de app niet mee als feestdagencompensatie: voor 2026 gaat de compensatie handmatig, met één keer de wekelijkse contracturen als TvT. Vanaf 1 januari 2027 boekt AFAS feestdagen en verplichte sluitingsdagen zelf automatisch in; de app telt ze dan mee in de weekbalans en je hoeft ze niet zelf in te voeren. De 100% ORT voor gewerkte uren op een feestdag blijft ongewijzigd.</p><div class="table-wrap"><table class="data"><thead><tr><th>Feestdag</th><th>Aanspraak</th><th>Ontvangen</th><th>Bijschrijven</th><th></th></tr></thead><tbody>'+rijenFd26+'</tbody></table></div></section>';
}else{
var stTxt=function(d){return d.status==='vooraf'?'vóór de startdatum van de app-gegevens: niet berekend':d.status==='beginsaldo'?'zit al in het beginsaldo: niet opnieuw invoeren':d.status==='onbekend'?'contract onbekend op die dag':d.status==='freelancer'?'als freelancer: geen feestdagenaanspraak':d.status==='jaarregel'?'jaarregel al in AFAS aangevinkt':(d.gewerkt>=0.05?'gewerkt: 100% feestdag-ORT blijft; aanspraak blijft staan':(d.geroosterd?'geroosterd vrij':'niet geroosterd'))};
var rijenFd=fm.stukken.map(function(d){return '<tr><td>'+esc((d.naam||'')+' '+(d.datum||'').split('-').reverse().join('-'))+'</td><td>'+fmtU(d.aanspraak)+'</td><td>'+fmtU(d.ontvangen)+(d.ontvangenCorrectie>0?' <span class="tiny">(waarvan '+fmtU(d.ontvangenCorrectie)+' correctie)</span>':'')+'</td><td><b>'+fmtU(d.teBoeken)+'</b></td><td class="tiny">'+esc(stTxt(d))+'</td></tr>'}).join('');
var regelsFd=a.feestdagenRegels||[],rijFd='';
if(regelsFd.length){
rijFd='<div class="table-wrap" style="margin-top:8px"><table class="data afas-lijn"><thead><tr><th>✓</th><th>Periode</th><th>Startdatum</th><th>Tijd</th><th>Einddatum</th><th>Tijd</th><th>Uren</th><th></th></tr></thead><tbody>'+regelsFd.map(function(r){var t=tvtTijden(r);return '<tr style="'+(r.ingevoerd?'opacity:.55':'')+'"><td><label class="afas-vink"><input type="checkbox" data-k="'+esc(r.sleutel)+'" data-h="'+esc(r.waardeHash||'')+'"'+(r.ingevoerd?' checked':'')+' title="Gedaan"><span>gedaan</span></label></td><td>'+afasCopy(r.weekLabel)+'</td><td>'+afasCopy(t.startdatum)+'</td><td>'+afasCopy(t.startTijd)+'</td><td>'+afasCopy(t.einddatum)+'</td><td>'+afasCopy(t.eindTijd)+'</td><td>'+afasCopy(fmtU(r.uren))+'</td><td class="tiny">TvT bijschrijven</td></tr>'}).join('')+'</tbody></table></div>';
}
var advies=fm.teBoeken>0.005?'<b>TvT bijschrijven: '+fmtU(fm.teBoeken)+' u</b> (Declaraties → Bijzondere uren → Tijd voor Tijd). De app schrijft TvtCorrecties niet automatisch bij.':'Niets bij te schrijven: aanspraak en ontvangen zijn gelijk of de uren zijn al ontvangen.';
var jaarRij='';
if(fj&&fj.totaal&&(fj.maanden||[]).length){jaarRij='<p class="tiny" style="margin-top:8px"><b>Jaar '+esc(String(fj.jaar||''))+', som van de maanden:</b> aanspraak '+fmtU(fj.totaal.aanspraak)+' u · ontvangen '+fmtU(fj.totaal.ontvangen)+' u · nog bij te schrijven '+fmtU(fj.totaal.teBoeken)+' u ('+fj.maanden.map(function(x){return esc(afasMaandLabel(x.maand))+' '+fmtU(x.teBoeken)}).join(', ')+').'+(fj.totaal.nietBerekend?' '+fj.totaal.nietBerekend+' feestdag(en) vóór '+esc(String(fj.vanaf).split('-').reverse().join('-'))+' zijn niet berekend (controleer die in AFAS).':'')+'</p>'}
fdHtml='<section class="card afas-kaart" id="afas-feestdagen" style="margin-bottom:12px"><h2>Feestdagen deze maand (art. 5.1 lid 4–5)</h2><p class="tiny">Per doordeweekse feestdag (art. 6.6) is de aanspraak <b>contracturen ÷ 5</b> volgens het contract op die dag. Wat het rooster al gaf of wat al is bijgeschreven (ook een handmatige TvT-correctie op die dag) gaat eraf; nooit negatief. Wie op de feestdag werkt krijgt 100% feestdag-ORT en houdt de aanspraak.</p><p>Aanspraak: <b>'+fmtU(fm.aanspraak)+' u</b> · ontvangen: <b>'+fmtU(fm.ontvangen)+' u</b> · '+advies+'</p><div class="table-wrap"><table class="data"><thead><tr><th>Feestdag</th><th>Aanspraak</th><th>Ontvangen</th><th>Bijschrijven</th><th></th></tr></thead><tbody>'+rijenFd+'</tbody></table></div>'+rijFd+jaarRij+'</section>';
}}
h=h.replace('<!--fd-jaarurennorm-->',fdHtml);
$('#ac').className='';$('#ac').innerHTML=h;wireCopy($('#ac'));
$('#ac').querySelectorAll('[data-afas-teller]').forEach(function(btn){btn.onclick=function(){var u=afasUiLees();u.toonAfgevinkt=u.toonAfgevinkt||{};u.toonAfgevinkt[btn.dataset.afasTeller]=!u.toonAfgevinkt[btn.dataset.afasTeller];afasUiSchrijf({toonAfgevinkt:u.toonAfgevinkt});render()}}); /* v1.48.69 */
$('#ac').querySelectorAll('[data-afas-klaar]').forEach(function(btn){btn.onclick=function(){var u=afasUiLees();u.klaar=u.klaar||{};u.klaar[btn.dataset.afasKlaar]=!u.klaar[btn.dataset.afasKlaar];afasUiSchrijf({klaar:u.klaar});render()}});
var ni=$('#ac').querySelector('details.afas-niets');if(ni)ni.addEventListener('toggle',function(){afasUiSchrijf({niets:!!ni.open})});
$('#ac').querySelectorAll('[data-am]').forEach(function(x){x.onclick=function(e){e.preventDefault();S.afasMaand=x.dataset.am;render()}});
$('#ac').querySelectorAll('[data-mg], [data-mg-tvt]').forEach(function(x){x.onclick=function(e){e.preventDefault();S.gegevensPersoon=S.afasPersoon||'';S.view='gegevens';render()}});
$('#ac').querySelectorAll('[data-akk-weg]').forEach(function(btn){btn.onclick=function(){if(!confirm('In AFAS kun je een ingediende aanvraag niet zelf aanpassen. Klik alleen op OK als Geert deze aanvraag in AFAS echt heeft geweigerd of verwijderd — anders kan de regel per ongeluk dubbel worden ingevoerd.'))return;AFASP.n++;API('markAfas',{sleutel:btn.dataset.akkWeg,ingevoerd:false,weggehaald:true,periode:S.afasMaand,persoonId:btn.dataset.pers||S.afasPersoon}).then(function(r){toast('Genoteerd: uit AFAS verwijderd');AFASP.n--;afasKlaar(r,btn.dataset.pers||S.afasPersoon)}).catch(function(e){AFASP.n--;fail(e)})}});
(a.regels||[]).forEach(function(r){var vr=r.verrekening;if(!vr)return;
var tekst=vr.soort==='inhouden'?'⚠ Verrekening: niet volledig invullen. Overwerk invullen: '+(vr.invullen&&vr.invullen.length?vr.invullen.map(function(x){return esc(x.startTijd)+'–'+esc(x.eindTijd)+' ('+fmtNl(x.uren)+' u)'}).join(' + '):'niets')+'; plus-TvT '+fmtNl(vr.plusTvtUren)+' u. Zie “Correctie: openstaand te verrekenen”.'
:(vr.nogInTeVullen>0.004?'⚠ Verrekening: de overwerkregel in AFAS geeft al '+fmtNl(vr.alBijgeschreven)+' u TvT; vul alleen '+fmtNl(vr.nogInTeVullen)+' u in.':'⚠ Niet invullen: deze plus-TvT ('+fmtNl(vr.alBijgeschreven)+' u) staat al in AFAS via de eerder ingediende overwerkregel.');
$('#ac').querySelectorAll('[data-k]').forEach(function(c){if(c.dataset.k!==r.sleutel)return;var host=c.closest('td')||c.closest('.afas-regel')||c.parentNode;var d=document.createElement('div');d.className='tiny verr-note';d.innerHTML=tekst;host.appendChild(d)})});
function afasHerbouwControle(fm){
$('#ac').querySelectorAll('.afas-controle-host').forEach(function(host){
if(host.dataset.afasControle!==fm)return;
var det=host.querySelector('details'),wasOpen=!!(det&&det.open);
host.innerHTML=afasControleHtml(fm,host.dataset.afasTyp||'',a.perFormulier[fm]||[],host.dataset.afasTvtbij==='1',host.dataset.afasVakaf==='1',host.dataset.afasTvtaf==='1');
if(wasOpen){var d2=host.querySelector('details');if(d2)d2.open=true}
});
}
function afasZoekRegel(sleutel){
var fms=Object.keys(a.perFormulier||{});
for(var i=0;i<fms.length;i++){
var lijst=a.perFormulier[fms[i]]||[];
for(var j=0;j<lijst.length;j++){if(lijst[j].sleutel===sleutel)return {fm:fms[i],r:lijst[j]}}
}
return null;
}
$('#ac').querySelectorAll('[data-k]').forEach(function(c){c.onchange=function(){var vink=c.checked,h=afasHouder(c),hv=h&&h.style.display;if(h&&vink)h.style.display='none';var gev=afasZoekRegel(c.dataset.k),oudIn=gev&&gev.r.ingevoerd,oudGew=gev&&gev.r.gewijzigd;if(gev){gev.r.ingevoerd=vink;if(vink)gev.r.gewijzigd=false;afasHerbouwControle(gev.fm)}AFASP.n++;API('markAfas',{sleutel:c.dataset.k,waardeHash:c.dataset.h,ingevoerd:vink,periode:S.afasMaand,persoonId:S.afasPersoon}).then(function(r){AFASP.n--;afasKlaar(r,S.afasPersoon)}).catch(function(e){AFASP.n--;c.checked=!vink;if(h)h.style.display=hv;if(gev){gev.r.ingevoerd=oudIn;gev.r.gewijzigd=oudGew;afasHerbouwControle(gev.fm)}toast('Niet opgeslagen: '+String((e&&e.message)||e)+' Het vinkje is teruggezet.')})}});
$('#ac').querySelectorAll('[data-af]').forEach(function(btn){btn.onclick=function(){
var fm=btn.dataset.af;var open=(a.perFormulier[fm]||[]).filter(regelOpen);
if(!open.length)return;
if(!confirm('Alle '+open.length+' open regels in “'+fm+'” als ingevoerd markeren?'))return;
var hashes={};var keys=open.map(function(r){hashes[r.sleutel]=r.waardeHash||'';return r.sleutel});
var oudSt=open.map(function(r){return [r,r.ingevoerd,r.gewijzigd]});
open.forEach(function(r){r.ingevoerd=true;r.gewijzigd=false});
afasHerbouwControle(fm);
var hs=[];$('#ac').querySelectorAll('[data-k]').forEach(function(c){if(keys.indexOf(c.dataset.k)<0)return;var h=afasHouder(c);if(h){hs.push([h,h.style.display,c]);h.style.display='none';c.checked=true}});
AFASP.n++;API('markAfasBulk',{items:keys,hashes:hashes,ingevoerd:true,periode:S.afasMaand,persoonId:S.afasPersoon}).then(function(r){AFASP.n--;toast('Formulier afgevinkt');afasKlaar(r,S.afasPersoon)}).catch(function(e){AFASP.n--;oudSt.forEach(function(x){x[0].ingevoerd=x[1];x[0].gewijzigd=x[2]});afasHerbouwControle(fm);hs.forEach(function(x){x[0].style.display=x[1];x[2].checked=x[2].defaultChecked});toast('Niet opgeslagen: '+String((e&&e.message)||e).replace(/^[A-Z_]+:\s*/,'')+' De regels zijn teruggezet.')});
}});
wuKoppelRegels($('#ac'),(a.regels||[]).concat(a.feestdagenRegels||[]),S.afasPersoon,'',true);
if(S.boot&&a.achterstand&&S.afasPersoon===S.boot.gebruiker.id)S.boot.afasOpen=a.achterstand.totaal;
});
};
function besWieHtml(){var b=S.boot;if(!isPlannerUi())return'';var t=today(),m=flMap(null),opt=function(p,id,naam){return'<option value="'+esc(id)+'"'+(id===b.gebruiker.id?' selected':'')+'>'+esc(naam)+'</option>'};
var ps=(b.personen||[]).filter(function(p){return p.status!=='geblokkeerd'}),vast=ps.filter(function(p){return !isFlDag(p.id,t)}),flp=ps.filter(function(p){return isFlDag(p.id,t)});
var fls=flUniek().filter(function(f){return f.status!=='inactief'&&f.status!=='verwijderd'}).map(function(f){return{id:f.id,naam:f.voornaam+(f.functie?' ('+f.functie+')':'')}}).concat(flp.map(function(p){return{id:p.id,naam:p.voornaam}}));
fls.sort(function(x,y){return String(x.naam).localeCompare(String(y.naam),'nl')});
return'<div class="field"><label>Voor wie</label><select name="persoonId"><optgroup label="Vast personeel">'+vast.map(function(p){return opt(p,p.id,p.voornaam+(m[p.id]?' (freelancer vanaf '+shortDate(m[p.id])+')':'')+(p.id===b.gebruiker.id?' (ik)':''))}).join('')+'</optgroup>'+(fls.length?'<optgroup label="Freelancers">'+fls.map(function(f){return opt(null,f.id,f.naam)}).join('')+'</optgroup>':'')+'</select></div>'}
VIEWS.aanvragen=function(pg){
var b=S.boot;var mijn=b.rooster.diensten.filter(function(d){return d.persoonId===b.gebruiker.id&&d.datum>=today()});
pg.innerHTML='<h1>Vrij, beschikbaarheid en ruilen</h1><p class="lede">Vraag vrij of vakantie aan, geef aan wanneer je niet kunt, en ruil diensten met collega’s.</p><div class="grid grid-2"><div class="card"><h2>Vrij of vakantie aanvragen</h2><form id="vf"><div class="field"><label>Soort</label><select name="soort"><option value="vrij">Vrije dag</option><option value="vakantie">Vakantie</option><option value="tvt">Tijd voor tijd opnemen</option><option value="sterdag">Sterdag (activiteit gemeente of personeelsvereniging)</option></select></div><div class="row"><div class="field"><label>Van</label><input type="date" name="van" required></div><div class="field"><label>Tot en met</label><input type="date" name="tot"></div></div><div class="field"><label>Opmerking</label><input name="opmerking"></div><button class="btn">Aanvragen</button></form>'+(b.sluitingen.length?'<p class="tiny">Theater dicht: '+b.sluitingen.map(function(s){return esc(s.naam)+' ('+s.van.split('-').reverse().join('-')+' t/m '+s.tot.split('-').reverse().join('-')+')'}).join(', ')+' — handig om vakantie omheen te plannen.</p>':'')+'</div>'+
'<div class="card"><h2>Beschikbaarheid</h2><form id="bf">'+besWieHtml()+'<div class="row"><div class="field"><label>Datum</label><input type="date" name="datum" required></div><div class="field"><label>Dagdeel</label><select name="dagdeel"><option>hele dag</option><option>ochtend</option><option>middag</option><option>avond</option></select></div></div><div class="field"><label>Status</label><select name="status"><option value="niet">Niet beschikbaar</option><option value="beperkt">Beperkt beschikbaar</option><option value="wel">Graag inzetten</option></select></div><div class="field"><label>Opmerking</label><input name="opmerking"></div><button class="btn">Opslaan</button></form><div id="bes-lijst" class="tiny" style="margin-top:10px"></div></div>'+
'<div class="card"><h2>Dienst ruilen</h2>'+(mijn.length?'<form id="rf"><div class="field"><label>Mijn dienst</label><select name="dienstId">'+mijn.map(function(d){return'<option value="'+esc(d.id)+'"'+(d.ruilenToegestaan==='nee'?' disabled':'')+'>'+shortDate(d.datum)+' · '+esc(d.voorstellingTitel)+(d.ruilenToegestaan==='nee'?' (ruilen niet toegestaan)':'')+'</option>'}).join('')+'</select></div><div class="field"><label>Collega</label><select name="naarPersoonId">'+b.personen.filter(function(p){return p.id!==b.gebruiker.id&&p.status==='actief'}).map(function(p){return'<option value="'+esc(p.id)+'">'+esc(p.voornaam)+'</option>'}).join('')+'</select></div><div class="field"><label>Bericht</label><input name="opmerking"></div><button class="btn">Ruilverzoek sturen</button></form><p class="tiny">Ruilen mag standaard. Accepteert je collega, dan is de ruil rond en krijgt Mark een melding.</p>':'<p class="muted">Je hebt geen komende diensten.</p>')+'</div><div class="card"><h2>Ziek melden</h2><p>Bel vóór 09:00 uur Mark (telefonisch, niet via de app) en registreer het daarna in het HR-portaal. Mark regelt de vervanging.</p><button class="btn" id="zk">Hoe meld ik me ziek?</button></div></div>';
$('#vf').onsubmit=function(e){e.preventDefault();API('aanvraag',formObj(e.target)).then(function(r){toast('Aanvraag verstuurd naar Mark'+(r&&r.waarschuwing?'. '+r.waarschuwing:''));e.target.reset()}).catch(fail)};
var besLaad=function(){var sel=$('#bf').persoonId,pid=sel?sel.value:'';API('getBeschikbaarheid',pid?{persoonId:pid}:{}).then(function(r){var bl=$('#bes-lijst');if(!bl)return;var st={niet:'niet beschikbaar',beperkt:'beperkt beschikbaar',wel:'graag inzetten'};var nm=sel?(sel.options[sel.selectedIndex]||{}).text:'';bl.innerHTML=(r.items||[]).length?'<b>Opgegeven'+(nm?' voor '+esc(nm):'')+'</b><ul>'+r.items.map(function(x){return'<li>'+shortDate(x.datum)+' · '+esc(x.dagdeel)+' · '+esc(st[x.status]||x.status)+(x.opmerking?' · '+esc(x.opmerking):'')+' <button type="button" class="btn ghost small" data-bes-weg="'+esc(x.id)+'">Verwijderen</button></li>'}).join('')+'</ul>':'<p class="muted">Nog niets opgegeven'+(nm?' voor '+esc(nm):'')+' vanaf vandaag.</p>';bl.querySelectorAll('[data-bes-weg]').forEach(function(x){x.onclick=function(){if(!confirm('Deze beschikbaarheid verwijderen?'))return;API('verwijderBeschikbaarheid',{id:x.dataset.besWeg}).then(function(){besVers();besLaad()}).catch(fail)}})}).catch(function(){})};
var besVers=function(){memWis(['rooster|','roostersig|'],'');S.ploegKlaar=0};
$('#bf').onsubmit=function(e){e.preventDefault();var f=e.target,o=formObj(f);if(!o.datum)return toast('Vul een datum in.');
var sel=f.persoonId,pid=o.persoonId||S.boot.gebruiker.id;
besAchtergrond(o,f,pid)};
function besOpslaanOud(o,f){API('setBeschikbaarheid',o).then(function(){toast('Beschikbaarheid opgeslagen');f.datum.value='';f.opmerking.value='';besVers();besLaad()}).catch(fail)}
function besAchtergrond(o,f,pid){
var sleutel='bes|'+JSON.stringify(o);if(AGO.bezig[sleutel])return;AGO.bezig[sleutel]=1;
var tmp='tmp_'+Date.now().toString(36),item={id:tmp,persoonId:pid,datum:o.datum,dagdeel:o.dagdeel||'hele dag',status:o.status||'niet',opmerking:o.opmerking||''};
var bl=$('#bes-lijst'),oudHtml=bl?bl.innerHTML:null,oudDatum=f.datum.value,oudOpm=f.opmerking.value;
var rb=(S.boot.rooster&&S.boot.rooster.beschikbaarheid)||null,oudRb=rb?JSON.stringify(rb):null;
achtergrondOpslaan({actie:'setBeschikbaarheid',payload:o,bericht:'Beschikbaarheid opgeslagen',mislukt:'Opslaan mislukt, beschikbaarheid teruggezet',
lokaal:function(){
if(bl){var st={niet:'niet beschikbaar',beperkt:'beperkt beschikbaar',wel:'graag inzetten'};var li='<li data-bes-tmp="'+tmp+'">'+shortDate(item.datum)+' · '+esc(item.dagdeel)+' · '+esc(st[item.status]||item.status)+(item.opmerking?' · '+esc(item.opmerking):'')+' <span class="tiny muted">opslaan…</span></li>';
var ul=bl.querySelector('ul');if(ul)ul.insertAdjacentHTML('beforeend',li);else bl.innerHTML='<b>Opgegeven</b><ul>'+li+'</ul>'}
f.datum.value='';f.opmerking.value='';
if(rb)rb.push({persoonId:pid,datum:item.datum,dagdeel:item.dagdeel,status:item.status});
if(S.boot)schrijfStore(S.boot);besVers()},
verzoen:function(r){var li=document.querySelector('[data-bes-tmp="'+tmp+'"]');if(li){var t=li.querySelector('.tiny');if(t)t.remove();if(r&&r.item)li.setAttribute('data-bes-tmp',r.item.id)}delete AGO.bezig[sleutel]},
terug:function(){if(bl&&bl.isConnected&&oudHtml!==null)bl.innerHTML=oudHtml;f.datum.value=oudDatum;f.opmerking.value=oudOpm;if(rb&&oudRb!==null)S.boot.rooster.beschikbaarheid=JSON.parse(oudRb);if(S.boot)schrijfStore(S.boot);delete AGO.bezig[sleutel]}});
}
if($('#bf').persoonId)$('#bf').persoonId.onchange=besLaad;
besLaad();
var rf=$('#rf');if(rf)rf.onsubmit=function(e){e.preventDefault();API('ruilVoorstel',formObj(e.target)).then(function(){toast('Ruilverzoek verstuurd')}).catch(fail)};
$('#zk').onclick=ziekModal;
};
VIEWS.melden=function(pg){
var b=S.boot;
pg.innerHTML='<h1>Melden</h1><p class="lede">Storingen, overdracht voor de volgende ploeg en een optionele evaluatie. Een losse overdracht (zonder voorstelling) staat vanaf de werkdag op Start, tot en met de volgende dag met een dienst of voorstelling. Een overdracht bij een voorstelling maak je bij die voorstelling (knop Overdracht).</p><div class="grid grid-2"><div class="card"><h2>Storing melden</h2><form id="sf"><div class="field"><label>Wat is er aan de hand?</label><input name="titel" required></div><div class="field"><label>Locatie</label><select name="locatieId">'+optsLocaties()+'</select></div><div class="field"><label>Omschrijving</label><textarea name="omschrijving"></textarea></div><button class="btn">Melden</button></form></div><div class="card"><h2>Overdrachtsnotitie</h2><form id="of"><div class="field"><label>Voor de volgende ploeg</label><textarea name="tekst" required></textarea></div><button class="btn">Opslaan</button></form></div><div class="card" style="grid-column:1/-1"><h2>Open storingen</h2><div id="sl"></div></div></div>';
$('#sl').innerHTML=b.openStoringen.length?b.openStoringen.map(function(s){return'<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:8px 0"><div><b>'+esc(s.titel)+'</b><div class="tiny">'+esc(s.omschrijving)+' · gemeld door '+esc(persoonNaam(s.gemeldDoor))+' op '+shortDate(s.datum)+'</div></div><button class="btn ghost small" data-ok="'+esc(s.id)+'">Opgelost</button></div>'}).join(''):'<p class="muted">Geen open storingen.</p>';
$('#sf').onsubmit=function(e){e.preventDefault();var so=formObj(e.target),bs=S.boot,lijst=bs&&Array.isArray(bs.openStoringen)?bs.openStoringen:null,tmp={id:'tmp_'+Date.now(),datum:so.datum||today(),titel:so.titel,omschrijving:so.omschrijving||'',gemeldDoor:bs&&bs.gebruiker&&bs.gebruiker.id,status:'open'};
if(lijst){lijst.push(tmp);render()} 
API('meldStoring',so).then(function(r){toast('Storing gemeld');if(lijst){var i=lijst.indexOf(tmp);if(i>=0&&r&&r.item)lijst[i]=r.item;else if(i>=0&&!(r&&r.queued))lijst.splice(i,1)}if(r&&r.queued)return;render()}).catch(function(e){if(lijst){var i=lijst.indexOf(tmp);if(i>=0)lijst.splice(i,1);render()}toast('Niet opgeslagen: '+String((e&&e.message)||e)+' De melding is teruggedraaid.')})};
$('#of').onsubmit=function(e){e.preventDefault();var f=e.target;overdrachtAchtergrond({tekst:formObj(f).tekst},'Overdracht opgeslagen',function(){f.reset()})};
pg.querySelectorAll('[data-ok]').forEach(function(x){x.onclick=function(){var l=S.boot.openStoringen,i=-1,it=null;l.forEach(function(s,j){if(s.id===x.dataset.ok){i=j;it=s}});optimistisch({actie:'updateStoring',payload:{id:x.dataset.ok,status:'opgelost'},lokaal:function(){if(it){l.splice(i,1);render()}},terug:function(){if(it&&l.indexOf(it)<0){l.splice(Math.min(i,l.length),0,it);render()}},klaar:function(){toast('Opgelost');try{schrijfStore(S.boot)}catch(e){}planRefresh(800)}})}});
};
function avWieDelen(v){return String(v==null?'':v).split(',').map(function(s){return s.trim()}).filter(Boolean)}
function avWieIds(x){return avWieDelen(x&&x.wiePersoonId).filter(function(id,i,a){return a.indexOf(id)===i})}
function avWieNamen(x){return avWieIds(x).map(function(id){return persoonNaam(id)}).filter(Boolean)}
function avWieTekst(x){
var ids=avWieIds(x),namen=avWieNamen(x),los=avWieDelen(x.wieNaam);
if(ids.length<=1){ // oude opslag: zoals voorheen wieNaam, anders de naam van de ene persoon
if(los.length<=1)return x.wieNaam||(x.wiePersoonId?persoonNaam(x.wiePersoonId):'');
return los.join(', '); // 1 persoon + andere namen: wieNaam bevat al alle namen
}
var extra=los.filter(function(n){return namen.indexOf(n)<0});
return namen.concat(extra).join(', ')||los.join(', ');
}
function avWieVrij(x){ // andere namen (vrije tekst) voor het bewerkvenster
var los=avWieDelen(x.wieNaam);if(!los.length)return '';
var namen=avWieNamen(x);
if(avWieIds(x).length<=1&&los.length<=1)return avWieNamen(x).indexOf(los[0])>=0?'':los[0];
return los.filter(function(n){return namen.indexOf(n)<0}).join(', ');
}
function avWiePersonen(){return (S.boot.personen||[]).filter(function(p){return p.status!=='geblokkeerd'})}
VIEWS.lijsten=function(pg){
var b=S.boot;
var items=(b.afvinklijsten||[]).slice();
var planner=!!(b.rechten&&b.rechten.planner);
function rijHtml(x){
var wie=avWieTekst(x);
var klaar=x.status==='klaar';
return '<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:8px 0;gap:8px;align-items:flex-start"><label style="display:flex;gap:8px;align-items:flex-start;flex:1;cursor:pointer"><input type="checkbox" data-av="'+esc(x.id)+'"'+(klaar?' checked':'')+'> <span>'+(klaar?'<s>':'')+'<b>'+esc(x.titel)+'</b>'+(klaar?'</s>':'')+(wie?' <span class="pill">'+esc(wie)+'</span>':'')+(x.omschrijving?'<div class="tiny">'+esc(x.omschrijving)+'</div>':'')+(x.opmerking?'<div class="tiny">'+esc(x.opmerking)+'</div>':'')+'</span></label>'+(planner?'<button class="btn ghost small" data-aw="'+esc(x.id)+'">Wie</button>':'')+'</div>';
}
function blok(lijst,titel,uitleg){
var rijen=items.filter(function(x){return x.lijst===lijst});
var open=rijen.filter(function(x){return x.status!=='klaar'});
var klaar=rijen.filter(function(x){return x.status==='klaar'});
return '<div class="card"><h2>'+esc(titel)+'</h2><p class="tiny">'+esc(uitleg)+'</p>'+(open.length?open.map(rijHtml).join(''):'<p class="muted">Geen open punten.</p>')+(klaar.length?'<details style="margin-top:10px"><summary class="tiny">Afgevinkt ('+klaar.length+')</summary>'+klaar.map(rijHtml).join('')+'</details>':'')+'<form data-lijst="'+esc(lijst)+'" class="av-nieuw" style="margin-top:12px"><div class="field"><label>Nieuw punt</label><input name="titel" required placeholder="Wat moet er gebeuren?"></div><div class="field"><label>Toelichting (optioneel)</label><input name="omschrijving"></div><button class="btn small">Toevoegen</button></form></div>';
}
pg.innerHTML='<h1>Afvinklijsten</h1><p class="lede">2do en lopende zaken. Iedereen kan een punt zetten of afvinken. '+(planner?'Jij zet wie het oppakt.':'Mark zet wie het oppakt.')+'</p><div class="grid grid-2">'+blok('2do','2do','Klussen en kleine taken.')+blok('lopende-zaken','Lopende zaken','Dingen die langer lopen.')+'</div>';
pg.querySelectorAll('.av-nieuw').forEach(function(f){f.onsubmit=function(e){e.preventDefault();var o=formObj(f);o.lijst=f.getAttribute('data-lijst');o.status='open';act('saveAfvink',o,'Toegevoegd').then(function(r){if(r&&r.item){S.boot.afvinklijsten=S.boot.afvinklijsten||[];S.boot.afvinklijsten.push(r.item);render()}})}});
pg.querySelectorAll('[data-av]').forEach(function(x){x.onchange=function(){var st=x.checked?'klaar':'open',it=(S.boot.afvinklijsten||[]).filter(function(i){return i.id===x.dataset.av})[0],oud=it&&it.status;optimistisch({actie:'saveAfvink',payload:{id:x.dataset.av,status:st},lokaal:function(){if(it){it.status=st;render()}},terug:function(){if(it){it.status=oud;render()}else x.checked=!x.checked},klaar:function(r){if(r&&r.item)S.boot.afvinklijsten=(S.boot.afvinklijsten||[]).map(function(i){return i.id===r.item.id?r.item:i});try{schrijfStore(S.boot)}catch(e){}planRefresh(1500)}})}});
pg.querySelectorAll('[data-aw]').forEach(function(x){x.onclick=function(){
var it=(S.boot.afvinklijsten||[]).filter(function(i){return i.id===x.dataset.aw})[0]||{};
var gekozen=avWieIds(it),vrijOud=avWieVrij(it);
modal('<h2>Wie pakt dit op?</h2><form id="wf"><div class="field"><label>Medewerkers (meerdere mogelijk)</label><div class="av-wie-keuze" style="display:flex;flex-wrap:wrap;gap:6px 16px">'+avWiePersonen().map(function(p){return '<label style="display:inline-flex;align-items:center;gap:6px;font-weight:500;cursor:pointer"><input type="checkbox" class="av-wie-p" value="'+esc(p.id)+'" style="width:auto"'+(gekozen.indexOf(p.id)>=0?' checked':'')+'> '+esc(p.voornaam)+'</label>'}).join('')+'</div></div><div class="field"><label>Andere naam (optioneel, meerdere mag met een komma)</label><input name="wieVrij" value="'+esc(vrijOud)+'"></div><p class="tiny">Niets aangevinkt en geen naam = niemand ingevuld. Wie nieuw wordt aangevinkt, krijgt een melding.</p><button class="btn">Opslaan</button></form>',function(m){$('#wf',m).onsubmit=function(e){e.preventDefault();var ids=[];m.querySelectorAll('.av-wie-p:checked').forEach(function(c){ids.push(c.value)});var o={id:x.dataset.aw,wiePersonen:ids,wieVrij:($('[name=wieVrij]',m)||{}).value||''};act('saveAfvink',o,'Opgeslagen').then(function(r){closeModal();if(r&&r.item){S.boot.afvinklijsten=(S.boot.afvinklijsten||[]).map(function(i){return i.id===r.item.id?r.item:i});render()}})}});
}});
};
VIEWS.jaar=function(pg){
var b=S.boot;S.jaar=S.jaar||vandaagAmsterdam().slice(0,4);S.jaarPersoon=S.jaarPersoon||(b.lezer?((b.personen||[])[0]||{}).id:b.gebruiker.id);S.jaarOpen=S.jaarOpen||{};
pg.innerHTML='<div class="weekbar"><div><h1>Jaaroverzicht</h1><p class="lede">Kalenderjaar januari tot en met december. Klik op een maand om de weken te zien. Handig om met je loonstrook te vergelijken.</p></div><div class="row">'+(b.rechten.planner||b.lezer?'<div class="field"><label>Medewerker</label><select id="jp">'+optsPersonen(S.jaarPersoon)+'</select></div>':'')+'<div class="field"><label>Jaar</label><input type="number" id="jj" min="2020" max="2040" step="1" value="'+S.jaar+'"></div></div></div><div id="jc">'+laadSkelet()+'</div>';
$('#jj').onchange=function(e){S.jaar=e.target.value;render()};var jp=$('#jp');if(jp)jp.onchange=function(e){S.jaarPersoon=e.target.value;render()};
viaMem('jaar|'+S.jaarPersoon+'|'+S.jaar,'getJaaroverzicht',{jaar:S.jaar,persoonId:S.jaarPersoon},function(j){
if(!$('#jc'))return;
var t={uren:0,ort20:0,ort40:0,ort75:0,ort100:0,overwerk:0,ow25:0,ow50:0,ow75:0,ow100:0,tvt:0};
var lijst=j.maanden&&j.maanden.length?j.maanden:[];
if(!lijst.length){for(var i=1;i<=12;i++){var k=pad(i);var x=(j.perMaand||{})[k]||{uren:0,ort20:0,ort40:0,ort75:0,ort100:0,overwerk:0,ow25:0,ow50:0,ow75:0,ow100:0,tvt:0,weken:[]};lijst.push({maand:k,naam:MNDL[i-1],uren:x.uren,ort20:x.ort20,ort40:x.ort40,ort75:x.ort75,ort100:x.ort100,overwerk:x.overwerk,ow25:x.ow25,ow50:x.ow50,ow75:x.ow75,ow100:x.ow100,tvt:x.tvt,weken:x.weken||[]})}}
function cijfers(x){return ['uren','ort20','ort40','ort75','ort100','ow25','ow50','ow75','ow100','tvt'].map(function(k){return '<td>'+(j.alleenAfgevinkt&&k==='uren'?'—':Number(x[k]||0).toFixed(2))+'</td>'}).join('')}
function fmtDm(iso){var p=String(iso||'').split('-');return p.length>=3?(p[2]+'-'+p[1]):(iso||'')}
function weekLabel(w){
var nr=w.nummer||String(w.week||'').split('-W')[1]||'';
var inVan=w.inVan||w.van,inTot=w.inTot||w.tot;
var bereik=fmtDm(inVan)+' – '+fmtDm(inTot);
var badge=w.gesplitst?'<span class="jaar-week-badge">deels in deze maand</span><span class="tiny jaar-week-heel">hele week '+fmtDm(w.van)+' t/m '+fmtDm(w.tot)+'</span>':'';
return '<span class="jaar-week-nr">Week '+esc(String(nr))+'</span><span class="jaar-week-dat">'+esc(bereik)+'</span>'+badge;
}
function openKey(m){return String(j.jaar||S.jaar)+'|'+m}
function isOpen(m){return !!S.jaarOpen[openKey(m)]}
var bodies=lijst.map(function(x){
['uren','ort20','ort40','ort75','ort100','overwerk','ow25','ow50','ow75','ow100','tvt'].forEach(function(k){t[k]+=Number(x[k]||0)});
var mid=esc(String(x.maand));
var open=isOpen(x.maand);
var naam=esc(x.naam||MNDL[+x.maand-1]);
var weken=x.weken||[];
var weekRows=weken.length?weken.map(function(w){
return '<tr class="jaar-week'+(w.gesplitst?' is-split':'')+'"><td>'+weekLabel(w)+'</td>'+cijfers(w)+'</tr>';
}).join(''):'<tr class="jaar-week jaar-week-leeg"><td colspan="11">Geen uren in deze maand.</td></tr>';
return '<tbody class="jaar-maand-groep" data-m="'+mid+'"><tr class="jaar-maand'+(open?' is-open':'')+'"><td><button type="button" class="jaar-toggle" aria-expanded="'+(open?'true':'false')+'" aria-controls="jw-'+mid+'" id="jt-'+mid+'"><span class="jaar-pijl" aria-hidden="true">'+(open?'▾':'▸')+'</span> '+naam+'</button></td>'+cijfers(x)+'</tr></tbody><tbody id="jw-'+mid+'" class="jaar-weken"'+(open?'':' hidden')+'>'+weekRows+'</tbody>';
}).join('');
var periode=(j.van&&j.tot)?('Periode: 1 januari '+esc(String(j.jaar))+' t/m 31 december '+esc(String(j.jaar))+'. '):'';
$('#jc').innerHTML='<p class="tiny">'+periode+'De maanden staan in kalenderjaar-volgorde. Klap een maand uit voor de ISO-weken (cijfers van dagen in die maand). Een week over de maandgrens staat in beide maanden, alleen met de dagen in die maand. Overwerk staat, net als ORT, in kolommen per toelagepercentage (CAO art. 3.19: 25/50/75/100%). '+(j.overwerkBerekening==='week'?'Overwerk is berekend <b>per ISO-week</b> (CAO art. 1.1): uitloop en eerder stoppen in dezelfde week worden verrekend; weggestreepte uitloop in ORT-tijd krijgt ORT.':'Overwerk is berekend <b>per dag</b> (instelling in Beheer; per week volgens art. 1.1 is de CAO-ondergrens).')+(j.ortVrijstelling==='uit'?' De 3-uursregel (art. 3.11 lid 4) staat <b>uit</b>: ook een eenmalige inzet van maximaal 3 uur op onregelmatige tijden houdt ORT.':' De 3-uursregel (art. 3.11 lid 4) staat <b>aan</b>: één keer maximaal 3 uur onregelmatig in een ISO-week geeft geen ORT.')+'</p><div class="table-wrap"><table class="data jaar-tabel"><thead><tr><th>Maand</th><th>Uren</th><th>ORT 20%</th><th>ORT 40%</th><th>ORT 75%</th><th>ORT 100%</th><th>Overwerk 25%</th><th>Overwerk 50%</th><th>Overwerk 75%</th><th>Overwerk 100%</th><th>TvT opgebouwd</th></tr></thead>'+bodies+'<tbody><tr class="jaar-totaal"><td>Totaal</td>'+['uren','ort20','ort40','ort75','ort100','ow25','ow50','ow75','ow100','tvt'].map(function(k){return'<td>'+(j.alleenAfgevinkt&&k==='uren'?'—':t[k].toFixed(2))+'</td>'}).join('')+'</tr></tbody></table></div>'+(j.alleenAfgevinkt?'<p class="tiny">'+esc(j.lezerTekst||'')+'</p>':'<p class="tiny">Tijd-voor-tijd saldo nu: <b>'+Number(j.tvtSaldo||0).toFixed(2)+' u</b> (het saldo zelf is het actuele totaal, niet opnieuw berekend per kalenderjaar).</p>'+(j.zomerTvt?'<p class="tiny">Waarvan zomersluiting: <b>−'+Number(j.zomerTvt).toFixed(2)+' u</b>.</p>':''))+(j.zomerHerinnering?'<div class="banner warn">'+esc(j.zomerHerinnering)+'</div>':'')+(function(){var ob=j.ortBuiten;if(!ob||!(ob.geteldUren>0||ob.nietGeteldUren>0))return '';function f(n){return Number(n||0).toFixed(2).replace('.',',')}return '<p class="tiny"><b>ORT buiten het rooster</b> (art. 3.11 lid 1): '+(ob.geteldUren>0?f(ob.geteldUren)+' u meegeteld in de ORT-kolommen. ':'')+(ob.nietGeteldUren>0?f(ob.nietGeteldUren)+' u vóór '+esc(String(ob.vanaf||'').split('-').reverse().join('-'))+' staat alleen ter info en is niet met terugwerkende kracht in AFAS geboekt.':'')+'</p>'}())+(function(){var fj=j.feestdagenJaar;if(!fj||!(fj.maanden||[]).length)return '';function fmtU(n){return Number(n||0).toFixed(2).replace('.',',')}var tot=fj.totaal||{};if(fj.nietMeegeteld){var rijen26=fj.maanden.map(function(m){var dagen=m.stukken.map(function(d){return esc((d.naam||'')+' '+(d.datum||'').split('-').reverse().join('-'))+' <span class="tiny">(niet meegeteld)</span>'}).join('<br>');return '<tr><td>'+esc(MNDL[+String(m.maand).slice(5,7)-1]||m.maand)+'</td><td>'+dagen+'</td><td>0,00</td><td>0,00</td><td><b>0,00</b></td></tr>'}).join('');return '<div class="card" style="margin-top:16px" id="jaar-feestdagen"><h2>Feestdagen per maand (art. 5.1 lid 4–5)</h2><p class="tiny">De feestdagen van 2026 tellen in de app niet mee als feestdagencompensatie: voor 2026 gaat de compensatie handmatig, met één keer de wekelijkse contracturen als TvT. Vanaf 1 januari 2027 boekt AFAS feestdagen en verplichte sluitingsdagen zelf automatisch in; de app telt ze dan mee in de weekbalans en je hoeft ze niet zelf in te voeren. De 100% ORT voor gewerkte uren op een feestdag blijft ongewijzigd.</p><div class="table-wrap"><table class="data"><thead><tr><th>Maand</th><th>Feestdag</th><th>Aanspraak</th><th>Ontvangen</th><th>Bijschrijven</th></tr></thead><tbody>'+rijen26+'</tbody></table></div></div>'}var rijen=fj.maanden.map(function(m){var dagen=m.stukken.map(function(d){var st=d.status==='vooraf'?'niet berekend (vóór startdatum app-gegevens)':d.status==='beginsaldo'?'al in het beginsaldo':d.status==='onbekend'?'contract onbekend':d.status==='jaarregel'?'jaarregel al aangevinkt':(d.gewerkt>=0.05?'gewerkt':(d.geroosterd?'geroosterd vrij':'niet geroosterd'));return esc((d.naam||'')+' '+(d.datum||'').split('-').reverse().join('-'))+' <span class="tiny">('+esc(st)+')</span>'}).join('<br>');return '<tr><td>'+esc(MNDL[+String(m.maand).slice(5,7)-1]||m.maand)+'</td><td>'+dagen+'</td><td>'+fmtU(m.aanspraak)+'</td><td>'+fmtU(m.ontvangen)+'</td><td><b>'+fmtU(m.teBoeken)+'</b></td></tr>'}).join('');var onb=tot.dagenZonderContract?' <span class="pill warn">'+tot.dagenZonderContract+' feestdag(en) zonder contractregel</span>':'';return '<div class="card" style="margin-top:16px" id="jaar-feestdagen"><h2>Feestdagen per maand (art. 5.1 lid 4–5)</h2><p class="tiny">Voor parttimers telt een doordeweekse feestdag (art. 6.6) als <b>contracturen ÷ 5</b> volgens het contract op die dag. Wat het rooster al gaf of al is bijgeschreven gaat eraf; nooit negatief. Per maand staat in de AFAS-hulp wat je als Tijd voor Tijd bijschrijft. Het jaar is de som van de maanden.</p><div class="table-wrap"><table class="data"><thead><tr><th>Maand</th><th>Feestdag</th><th>Aanspraak</th><th>Ontvangen</th><th>Bijschrijven</th></tr></thead><tbody>'+rijen+'<tr class="feestdag-totaal"><td>Totaal</td><td></td><td>'+fmtU(tot.aanspraak)+'</td><td>'+fmtU(tot.ontvangen)+'</td><td>'+fmtU(tot.teBoeken)+'</td></tr></tbody></table></div>'+onb+'</div>'}());
function zetOpen(m,aan){
S.jaarOpen[openKey(m)]=!!aan;
var btn=$('#jt-'+m),grp=$('.jaar-maand-groep[data-m="'+m+'"]'),rij=grp&&grp.querySelector('.jaar-maand'),wk=$('#jw-'+m),pijl=btn&&btn.querySelector('.jaar-pijl');
if(btn)btn.setAttribute('aria-expanded',aan?'true':'false');
if(pijl)pijl.textContent=aan?'▾':'▸';
if(rij)rij.classList.toggle('is-open',!!aan);
if(wk){if(aan)wk.removeAttribute('hidden');else wk.setAttribute('hidden','')}
}
$('#jc').querySelectorAll('.jaar-toggle').forEach(function(btn){
btn.onclick=function(ev){ev.preventDefault();var m=btn.id.replace(/^jt-/,'');zetOpen(m,!isOpen(m))};
});
});
};
function meldingDatumUit(s){
s=String(s||'');var m=s.match(/\b(20\d{2})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])\b/);if(m)return m[0];
m=s.match(/\b(\d{1,2})-(\d{1,2})-(20\d{2})\b/);if(m)return m[3]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[1]).slice(-2);
return ''}
function meldingMaandUit(s){
var d=meldingDatumUit(s);if(d)return d.slice(0,7);
var m=String(s||'').match(/\b(20\d{2})-(0[1-9]|1[0-2])\b/);return m?m[1]+'-'+m[2]:''}
function meldingDoel(m,b){
m=m||{};b=b||S.boot||{};if(b.lezer)return null;
var r=b.rechten||{},planner=!!(r.planner||r.hoofd),beheer=planner||!!r.appbeheerder;
var link=String(m.link||'').trim().toLowerCase(),soort=String(m.soort||'').trim().toLowerCase();
var titel=String(m.titel||''),tekst=String(m.tekst||''),tl=titel.toLowerCase(),t=(titel+' '+tekst).toLowerCase();
var datum=meldingDatumUit(titel+' '+tekst),maand=meldingMaandUit(titel+' '+tekst);
function D(view,label,extra){var o={view:view,label:label,kop:'',datum:datum,maand:maand};if(extra)for(var k in extra)o[k]=extra[k];return o}
function B(tab,label,kop){return beheer?D('beheer',label,{btab:tab,kop:kop||''}):null}
if(/toestel/.test(t)&&(soort==='info'||!link))return null; // 'Mijn toestellen' zit in de app zelf, niet in de webapp
if(link==='lijsten'||soort==='afvink')return D('lijsten','Afvinklijsten'); // v1.48.44 (POS-131)
if(link==='installeren')return D('installeren','App installeren'); // v1.48.45
if(link==='personen'||soort==='tvtcorrectie'||/tvt-correctie/.test(t))return B('personeel','Beheer · Personeel')||D('gegevens','Mijn gegevens',{kop:'Saldo Tijd voor Tijd'});
if(link==='ovatic'||soort==='ovatic'||/uit ovatic/.test(t))return B('ovatic','Beheer · Ovatic');
if(link==='website'||soort==='website'||/website en planning/.test(t))return B('website','Beheer · Website-controle');
if(link==='actiepunten'||soort==='actie'||/pianostemmer/.test(t))return B('riders','Beheer · Technische lijsten & actiepunten','Actiepunten voor Mark');
if(link==='storingen'||soort==='storing'||/^storing:/.test(tl))return D('melden','Melden',{kop:'Open storingen'});
if(link==='opendiensten'||(soort==='open'&&link!=='rooster')){
if(/claim/.test(t)){var c=B('inbox','Beheer · Te beoordelen','Open diensten (claims)');if(c)return c}
return D('rooster','Rooster')}
if(link==='ruilen'||soort==='ruil'){
if(/wacht op goedkeuring|dienst geruild/.test(t)){var ru=B('inbox','Beheer · Te beoordelen','Ruilverzoeken');if(ru)return ru}
return D('aanvragen','Vrij & ruilen',{kop:'Dienst ruilen'})}
if(soort==='ziek'||/afwezig geregistreerd/.test(t))return D('aanvragen','Vrij & ruilen');
if(link==='aanvragen'||soort==='aanvraag'){
if(/vraagt /.test(tl)&&!/^je /.test(tl)){var a=B('inbox','Beheer · Te beoordelen','Vrij en vakantie');if(a)return a}
return D('aanvragen','Vrij & ruilen')}
if(link==='uren'||soort==='overwerk'||/overwerk wacht/.test(t))return D('uren','Uren',{kop:planner?'Overwerk wacht op akkoord':''});
if(link==='afas'||/beschikbaarheidsdienst/.test(t))return D('afas','AFAS-hulp',{kop:'Beschikbaarheidsdiensten deze maand'});
if(link==='rooster'||soort==='rooster'||soort==='open')return D('rooster','Rooster');
if(link&&VIEWS[link]){if(VIEW_PLANNER[link]&&!beheer)return null;return D(link,link)}
return null}
function meldingScrollNaar(kop){
if(!kop)return;var n=0;(function zoek(){var pg=document.querySelector('#pg');if(pg){var hs=pg.querySelectorAll('h1,h2,b');for(var i=0;i<hs.length;i++){if(hs[i].textContent.trim().indexOf(kop)===0){try{hs[i].scrollIntoView({behavior:'smooth',block:'center'})}catch(e){hs[i].scrollIntoView()}return}}}if(++n<25)setTimeout(zoek,150)})()}
function meldingNavigeer(doel){
if(!doel)return;
if(doel.view==='beheer'&&doel.btab)S.btab=doel.btab;
if(doel.view==='rooster'){var d=doel.datum||(doel.maand?doel.maand+'-01':'');if(d){var x=pd(d);S.weekStart=add(x,-((x.getDay()+6)%7))}}
if(doel.view==='uren'){if(doel.maand)S.urenMaand=doel.maand;if(S.boot&&S.boot.rechten&&(S.boot.rechten.planner||S.boot.rechten.hoofd)&&S.boot.gebruiker)S.urenPersoon=S.boot.gebruiker.id}
if(doel.view==='afas'&&doel.maand)S.afasMaand=doel.maand;
if(doel.view==='gegevens')S.gegevensPersoon='';
S.view=doel.view;render();meldingScrollNaar(doel.kop)}
function meldingenView(){API('getMeldingen').then(function(r){var items=r.items||[],perId={};items.forEach(function(m){perId[m.id]=m});
modal('<h2>Meldingen</h2>'+(items.length?items.map(function(m){var doel=meldingDoel(m),on=m.gelezen!=='ja';
return '<div class="mel-rij'+(doel?' mel-klik':'')+'"'+(doel?' data-open="'+esc(m.id)+'" role="button" tabindex="0" title="Openen: '+esc(doel.label)+'"':'')+' style="padding:8px 0;border-bottom:1px solid var(--line);'+(on?'':'opacity:.6;')+(doel?'cursor:pointer;border-radius:6px':'')+'"><b>'+esc(m.titel)+'</b> <span class="tiny">'+esc(String(m.aangemaakt).replace('T',' ').slice(0,16))+'</span><div class="tiny">'+esc(m.tekst)+'</div>'+(doel||on?'<div class="row" style="gap:8px;margin-top:4px;align-items:center">'+(doel?'<span class="tiny mel-open" style="color:var(--accent,inherit);font-weight:600">Openen → '+esc(doel.label)+'</span>':'')+(on?'<button type="button" class="btn ghost small" data-r="'+esc(m.id)+'">Gelezen</button>':'')+'</div>':'')+'</div>'}).join(''):'<p class="muted">Geen meldingen.</p>'),function(md){
function zetBadge(){var b=document.querySelector('#bell');if(!b)return;var dot=b.querySelector('.dot'),n=S.boot?Number(S.boot.ongelezen)||0:0;if(n>0&&!dot){var s=document.createElement('span');s.className='dot';b.appendChild(s)}else if(n<=0&&dot)dot.remove()}
function zetGelezen(m,knop,rij){if(!m||m.gelezen==='ja')return;m.gelezen='ja';var gl=S.boot&&Number(S.boot.ongelezen)||0;if(S.boot&&gl>0)S.boot.ongelezen=gl-1;if(knop)knop.style.display='none';if(rij)rij.style.opacity='.6';zetBadge();
API('markMelding',{id:m.id}).then(function(){zetBadge()}).catch(function(e){m.gelezen='nee';if(knop)knop.style.display='';if(rij)rij.style.opacity='';if(S.boot)S.boot.ongelezen=gl;zetBadge();toast('Niet opgeslagen: '+String((e&&e.message)||e)+' De melding staat weer ongelezen.')})}
md.querySelectorAll('[data-r]').forEach(function(x){x.onclick=function(ev){ev.preventDefault();ev.stopPropagation();zetGelezen(perId[x.dataset.r],x,x.closest('.mel-rij'))}});
function openRij(el){var m=perId[el.dataset.open];if(!m)return;var doel=meldingDoel(m);if(!doel)return;zetGelezen(m,el.querySelector('[data-r]'),el);closeModal();meldingNavigeer(doel)}
md.querySelectorAll('[data-open]').forEach(function(el){el.onmouseenter=function(){el.style.background='var(--bg-soft,rgba(127,127,127,.10))'};el.onmouseleave=function(){el.style.background=''};
el.onclick=function(ev){if(ev.target.closest&&ev.target.closest('[data-r]'))return;openRij(el)};
el.onkeydown=function(ev){if(ev.target!==el)return;if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();openRij(el)}}})})}).catch(fail)}
var BTABS=[['inbox','Te beoordelen'],['voorstellingen','Activiteiten'],['verwijderd','Verwijderde activiteiten'],['planning','Planning voorstellen'],['roosters','Rooster-versies & import'],['maanduren','Uren per maand'],['ovatic','Ovatic'],['ovaticexport','Ovatic-export'],['riders','Technische lijsten & actiepunten'],['inventaris','Inventaris'],['website','Website-controle'],['personeel','Personeel'],['freelancers','Freelancers'],['locaties','Locaties & sluiting'],['onderhoud','Onderhoud'],['overzichten','Overzichten'],['backup','Back-up'],['instellingen','Instellingen']];
VIEWS.beheer=function(pg){
var b=S.boot;if(!b.rechten.planner&&!b.rechten.appbeheerder){pg.innerHTML='<p>Geen toegang.</p>';return}
S.btab=S.btab||'inbox';
var ab=isAB();
var tabs=BTABS.filter(function(t){return (t[0]!=='ovatic'||ovaticZichtbaar())&&(b.rechten.hoofd||ab||['personeel','freelancers','backup','instellingen','onderhoud'].indexOf(t[0])===-1)});
if(S.btab==='ovatic'&&!ovaticZichtbaar())S.btab='inbox';
pg.className='page wide';
pg.innerHTML='<h1>Beheer</h1>'+(ab?'<div class="banner warn" id="ab-banner"><b>Appbeheerder · alleen lezen.</b> Je ziet alle Beheer-schermen van Mark, maar kunt niets wijzigen. Alleen vragen bij de weekuitleg kun je afhandelen. Waar gegevens van collega\'s staan: '+AB_TEKST+'.</div>':'<p class="lede">Voor Mark (hoofd techniek en planner).</p>')+'<div class="row" style="margin-bottom:12px;gap:6px">'+tabs.map(function(t){return'<button class="btn '+(S.btab===t[0]?'':'ghost')+' small" data-bt="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div><div id="bcont">'+laadSkelet()+'</div>';
pg.querySelectorAll('[data-bt]').forEach(function(x){x.onclick=function(){S.btab=x.dataset.bt;render()}});
function tekenBeheer(L){if(!$('#bcont'))return;S.L=L;if(ab&&L&&!L.appbeheerder)L.appbeheerder=true;if(S.boot)S.boot.beheer=L;(BEH[S.btab]||BEH.inbox)($('#bcont'),L);abSlot($('#bcont'))}
if(S.btab==='riders')laVoorlaad();
if(S.boot&&S.boot.beheer) tekenBeheer(S.boot.beheer);
viaMem('beheer','getBeheerlijsten',{},tekenBeheer);
};
var BEH={};
function laVoorlaad(f){var m=S.mem=S.mem||{},h=m.laAnalyses,mg=PPB.mg;if(!f&&memVers(h))return Promise.resolve(h.d);if(!PPB.laP)PPB.laP=API('getLijstAnalyses',{}).then(function(d){m.laAnalyses={d:d,j:JSON.stringify(d),vers:Date.now(),mg:mg};PPB.laP=null;return d},function(e){PPB.laP=null;throw e});return PPB.laP}
BEH.ovaticexport=function(el){el.innerHTML='<div class="card"><h2>Ovatic-export</h2>'+laadSkelet()+'</div>';laadDeel('ovatic').then(function(){if($('#bcont')===el||document.body.contains(el))PP_OVX.tab(el)}).catch(function(e){el.innerHTML='<div class="banner bad">'+esc(e.message||e)+'</div>'})};
var AB_TEKST='gegevens van collega\'s niet zichtbaar in deze rol';
function ovaticZichtbaar(){var r=(S.boot&&S.boot.rechten)||{};return !!r.planner}
function isAB(){var r=(S.boot&&S.boot.rechten)||{};return !!r.appbeheerder&&!r.hoofd&&!r.planner}
function abMelding(){return '<p class="muted ab-gefilterd">'+AB_TEKST+'.</p>'}
function abSlot(el){if(!isAB()||!el)return;el.querySelectorAll('button,input,select,textarea').forEach(function(x){if(x.hasAttribute('data-uv-af'))return;if(x.hasAttribute('data-uv-open')&&String(x.dataset.uvOpen).split('|')[0]===S.boot.gebruiker.id)return;x.disabled=true;x.classList.add('ab-uit');x.title='Alleen lezen (Appbeheerder)'})}
function patchBootDienstWeg(id){if(!S.boot||!S.boot.rooster)return;var sid=String(id||'');S.boot.rooster.diensten=(S.boot.rooster.diensten||[]).filter(function(d){return String(d.id)!==sid});schrijfStore(S.boot)}
function act(action,payload,msg){return API(action,payload).then(function(r){if(msg)toast(msg);if(S.boot){if(action==='saveDienst'&&payload&&payload.id&&(payload.verwijder||(!payload.persoonId&&!payload.freelancerId)))patchBootDienstWeg(payload.id)}memWis(MEM_ROOSTER,'');if(S.boot)S.boot._vuil=1;refresh({achtergrond:true});return r}).catch(fail)}
function afasTeamData(){return S.boot.afasTeam||((S.mem&&S.mem.afasTeam)?S.mem.afasTeam.d:null)}
function afasTeamKaart(){if(isAB())return '<div class="card" style="grid-column:1/-1"><h2>AFAS-achterstand team</h2>'+abMelding()+'</div>';var t=afasTeamData();if(!t)return S.boot.rechten&&S.boot.rechten.planner?'<div class="card" id="afasteam-slot" style="grid-column:1/-1"><h2>AFAS-achterstand team</h2><p class="muted">'+laadSkelet()+'</p></div>':'';var rijen=(t.perPersoon||[]).filter(function(x){return x.totaal>0});return'<div class="card" id="afasteam-slot" style="grid-column:1/-1"><h2>AFAS-achterstand team</h2>'+(t.totaal?'<p><b>'+t.totaal+' regel'+(t.totaal===1?'':'s')+'</b> nog niet in AFAS gezet.</p>'+rijen.map(function(x){return'<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:4px 0"><span><b>'+esc(x.naam)+'</b>: '+x.totaal+' regel'+(x.totaal===1?'':'s')+' <span class="tiny">('+x.maanden.map(function(m){return esc(afasMaandLabel(m.periode))+' '+m.aantal}).join(', ')+')</span></span><button class="btn ghost small" data-afp="'+esc(x.persoonId)+'">Open AFAS-hulp</button></div>'}).join(''):'<p class="muted">Iedereen is bij met AFAS.</p>')+'</div>'}
function laadAfasTeam(el){
if(!S.boot.rechten||!S.boot.rechten.planner)return;
viaMem('afasTeam','getAfasTeam',{},function(t){
S.boot.afasTeam=t;var slot=el.querySelector('#afasteam-slot');if(!slot)return;
var tmp=document.createElement('div');tmp.innerHTML=afasTeamKaart();
if(tmp.firstChild)slot.parentNode.replaceChild(tmp.firstChild,slot);
wireAfasTeam(el);
});
}
function wireAfasTeam(el){el.querySelectorAll('[data-afp]').forEach(function(x){x.onclick=function(){S.afasPersoon=x.dataset.afp;S.view='afas';render()}})}
BEH.inbox=function(el,L){bexDeel(el,'inbox',L)};
function vandaagAmsterdam(){
try{
var d=new Date(window.PP_NOW||Date.now());
return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
}catch(e){return today()}
}
function laatsteActiviteitDag(v){
var tot=String(v.datum||'');
function bump(d){d=String(d||'').slice(0,10);if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>tot)tot=d}
bump(v.eindDatum);bump(v.datumEind);bump(v.datumTot);
if(v.techniekStart&&v.techniekEind&&overNacht(v.techniekStart,v.techniekEind)&&v.datum) bump(ymd(add(pd(v.datum),1)));
return tot;
}
var ACT_PER=[25,50,100];
function actPaginaStand(){
var P=S.actPag;
if(!P){var per=25;try{var q=Number(localStorage.getItem('pp_act_per'));if(ACT_PER.indexOf(q)>=0)per=q}catch(e){}
P=S.actPag={pagina:1,per:per,anker:'',toon:null}}
return P;
}
function actPaginaNummers(p,n){
if(n<=7){var a=[];for(var i=1;i<=n;i++)a.push(i);return a}
var set={1:1};set[n]=1;for(var k=p-1;k<=p+1;k++)if(k>=1&&k<=n)set[k]=1;
if(p<=3){set[2]=1;set[3]=1;set[4]=1}
if(p>=n-2){set[n-1]=1;set[n-2]=1;set[n-3]=1}
var ks=Object.keys(set).map(Number).sort(function(a,b){return a-b}),uit=[];
ks.forEach(function(k,i){if(i&&k-ks[i-1]>1)uit.push('…');uit.push(k)});
return uit;
}
function actPagineringHtml(p,n,van,tot,z,per){
var h='<nav class="act-pag" aria-label="Pagina\'s met activiteiten"><span class="tiny act-pag-info" aria-live="polite">'+(z?van+'–'+tot+' van '+z:z+' van '+z)+'</span>';
if(n>1){
h+='<span class="act-pag-knoppen"><button type="button" class="btn ghost small" data-ap="'+(p-1)+'" aria-label="Vorige pagina"'+(p<=1?' disabled':'')+'>‹ Vorige</button>';
actPaginaNummers(p,n).forEach(function(k){h+=k==='…'?'<span class="act-pag-punt" aria-hidden="true">…</span>':'<button type="button" class="btn '+(k===p?'':'ghost ')+'small" data-ap="'+k+'" aria-label="Pagina '+k+'"'+(k===p?' aria-current="page"':'')+'>'+k+'</button>'});
h+='<button type="button" class="btn ghost small" data-ap="'+(p+1)+'" aria-label="Volgende pagina"'+(p>=n?' disabled':'')+'>Volgende ›</button></span>';
}
h+='<label class="tiny act-pag-per">Per pagina <select id="ap-per" aria-label="Aantal per pagina">'+ACT_PER.map(function(q){return '<option value="'+q+'"'+(q===per?' selected':'')+'>'+q+'</option>'}).join('')+'</select></label></nav>';
return h;
}
BEH.voorstellingen=function(el){
var b=S.boot;
var vandaag=vandaagAmsterdam();
var toon=false;
try{toon=localStorage.getItem('pp_toon_geweest')==='ja'}catch(e){}
var P=actPaginaStand();
if(P.toon!==null&&P.toon!==toon){P.pagina=1;P.anker=''}
P.toon=toon;
function rij(v,diensten,voorbij){
var n=diensten.filter(function(d){return d.voorstellingId===v.id}).length;
return '<tr data-avid="'+esc(v.id)+'" class="'+(voorbij?'geweest':'')+stCl(v)+'"><td>'+shortDate(v.datum)+'</td><td><b>'+esc(v.titel)+'</b> '+soortPill(v.soort,{altijd:true})+' '+verhuurPill(v)+stPill(v)+'<div class="tiny">'+esc(v.gezelschap)+'</div></td><td>'+esc(v.locatieNaam)+'</td><td class="tiny">'+aanvangMetExtra(v)+(v.aankomst?'<div>aankomst '+esc(v.aankomst)+'</div>':'')+'</td><td><b>'+esc(tijdTxt(v.techniekStart,v.techniekEind))+'</b> '+tkLabel(v)+'</td><td><span class="pill '+(n>=v.bezetting?'ok':'warn')+'">'+n+'/'+esc(v.bezetting)+'</span>'+(v.tlTechnici!==''&&v.tlTechnici!=null?' <span class="pill '+(n<Number(v.tlTechnici)?'warn':'')+'" title="Aantal technici van het huis volgens de technische lijst">TL '+esc(v.tlTechnici)+'</span>':'')+'</td><td>'+(v.ruilenToegestaan==='nee'?'<span class="pill warn">nee</span>':'ja')+'</td><td>'+stKnop(v)+' <button class="btn ghost small" data-ev="'+esc(v.id)+'">Bewerk</button> <button class="btn ghost small" data-pl="'+esc(v.id)+'">Ploeg</button></td></tr>';
}
function bind(rooster,volledig){
if(!document.body.contains(el))return; // tabblad intussen verlaten
var diensten=rooster.diensten||[];
var vsAlle=(rooster.voorstellingen||[]).slice();
var komend=[],geweest=[];
vsAlle.forEach(function(v){ if(laatsteActiviteitDag(v)<vandaag) geweest.push(v); else komend.push(v); });
komend.sort(function(a,c){return a.datum<c.datum?-1:a.datum>c.datum?1:String(a.titel||'').localeCompare(c.titel||'')});
geweest.sort(function(a,c){return a.datum>c.datum?-1:a.datum<c.datum?1:0});
var vs=toon?komend.concat(geweest):komend;
var z=vs.length,per=P.per,n=Math.max(1,Math.ceil(z/per));
if(P.anker){var ai=-1;for(var q=0;q<z;q++)if(vs[q].id===P.anker){ai=q;break}if(ai>=0)P.pagina=Math.floor(ai/per)+1;if(volledig||ai>=0)P.anker=''}
if(volledig&&P.pagina>n)P.pagina=n;
if(P.pagina<1)P.pagina=1;
var p=Math.min(P.pagina,n);
var start=(p-1)*per,deel=vs.slice(start,start+per);
var body=deel.length?deel.map(function(v){return rij(v,diensten,laatsteActiviteitDag(v)<vandaag)}).join(''):'<tr><td colspan="8" class="muted">'+(toon?'Geen activiteiten.':'Geen aankomende activiteiten.')+'</td></tr>';
var pag=actPagineringHtml(p,n,z?start+1:0,start+deel.length,z,per);
el.innerHTML='<div class="actions" style="margin-top:0"><button class="btn" id="nv">+ Nieuwe activiteit</button><label class="tiny" style="margin-left:12px;display:inline-flex;align-items:center;gap:6px"><input type="checkbox" id="tg"'+(toon?' checked':'')+'> Ook voorbije activiteiten tonen</label>'+(geweest.length&&!toon?'<span class="tiny"> · '+geweest.length+' voorbij verborgen</span>':'')+(z>per?'<span class="tiny act-pag-boven"> · '+z+' activiteiten</span>':'')+'</div>'+tkBanner(vs,'','')+'<div class="table-wrap"><table class="data"><thead><tr><th>Datum</th><th>Titel</th><th>Zaal</th><th>Aanvang</th><th>Techniek</th><th>Bezetting</th><th>Ruilen</th><th></th></tr></thead><tbody>'+body+'</tbody></table></div>'+(z>ACT_PER[0]||n>1||per!==ACT_PER[0]?pag:'')+'<p class="tiny">'+'Techniektijden vul je zelf in (niet meer uit Ovatic). '+'Rooster, uren en planningsvoorstel gebruiken de techniektijden. “TL” = aantal technici van het huis volgens de technische lijst, naast de bezetting die jij inroostert.</p>';
$('#nv').onclick=function(){vModal({})};stWire(el);
var tg=$('#tg');
if(tg) tg.onchange=function(){toon=!!tg.checked;try{localStorage.setItem('pp_toon_geweest',toon?'ja':'nee')}catch(e){}P.pagina=1;P.anker='';P.toon=toon;BEH.voorstellingen(el)};
function naarPagina(k){k=Number(k);if(!(k>=1&&k<=n)||k===p)return;P.pagina=k;P.anker='';bind(rooster,volledig);var nv=el.querySelector('.act-pag');if(nv&&nv.scrollIntoView){try{var tw=el.querySelector('.table-wrap');(tw||nv).scrollIntoView({block:'start'})}catch(e){}}}
el.querySelectorAll('[data-ap]').forEach(function(x){x.onclick=function(){naarPagina(x.getAttribute('data-ap'))}});
var sp=$('#ap-per');
if(sp) sp.onchange=function(){var q=Number(sp.value);if(ACT_PER.indexOf(q)<0)return;var eerste=deel.length?deel[0].id:'';P.per=q;try{localStorage.setItem('pp_act_per',String(q))}catch(e){}
var ei=-1;for(var w=0;w<z;w++)if(vs[w].id===eerste){ei=w;break}P.pagina=ei>=0?Math.floor(ei/q)+1:1;P.anker='';bind(rooster,volledig)};
function onthoud(id){P.anker=id||''}
el.querySelectorAll('[data-ev]').forEach(function(x){x.onclick=function(){onthoud(x.dataset.ev);vModal(vsAlle.filter(function(v){return v.id===x.dataset.ev})[0]||{})}});
el.querySelectorAll('[data-pl]').forEach(function(x){x.onclick=function(){onthoud(x.dataset.pl);ploegModal(vsAlle.filter(function(v){return v.id===x.dataset.pl})[0])}});
}
bind(b.rooster||{voorstellingen:[],diensten:[]},false);
var van=toon?'2020-01-01':ymd(add(pd(vandaag),-14));
API('getRooster',{van:van,tot:'2030-12-31'}).then(function(r){if(r&&r.voorstellingen&&document.body.contains(el))bind(r,true)}).catch(function(){});
};
function extraAanvangLijst(v){return String((v&&v.extraAanvang)||'').split(/[;,]+/).map(function(t){return t.trim()}).filter(Boolean)}
function aanvangMetExtra(v,eerste){eerste=eerste!=null?eerste:((v&&(v.aanvang||v.ovaticStart))||'');var ex=extraAanvangLijst(v);if(!ex.length)return esc(eerste);return (eerste?esc(eerste)+' + ':'')+ex.map(esc).join(' + ')}
function extraAanvangRij(t){return '<div class="xa-rij" style="display:flex;gap:4px;align-items:center;margin-top:4px">'+tijdVeld('extraAanvangItem',t).replace('<input ','<input aria-label="Extra aanvangstijd" ')+'<button type="button" class="btn ghost small xa-weg" title="Deze aanvangstijd weghalen" aria-label="Deze aanvangstijd weghalen">×</button></div>'}
function extraAanvangBlok(v){return '<div id="xa-blok">'+extraAanvangLijst(v).map(extraAanvangRij).join('')+'</div><button type="button" class="btn ghost small" id="xa-plus" style="margin-top:4px">+ aanvangstijd toevoegen</button>'}
function extraAanvangKoppel(m){
var plus=$('#xa-plus',m),blok=$('#xa-blok',m);if(!plus||!blok)return;
function weg(){blok.querySelectorAll('.xa-weg').forEach(function(b){b.onclick=function(){b.parentNode.remove()}})}
plus.onclick=function(){blok.insertAdjacentHTML('beforeend',extraAanvangRij(''));weg();var ins=blok.querySelectorAll('input');if(ins.length)ins[ins.length-1].focus()};
weg();
}
function extraAanvangUitForm(f){return [].map.call(f.querySelectorAll('#xa-blok input'),function(i){return String(i.value||'').trim()}).filter(Boolean).join(';')}
function isVerhuur(v){return !!v&&String(v.verhuur||'').toLowerCase()==='ja'}
function verhuurPill(v){return isVerhuur(v)?'<span class="pill verhuur" title="Verhuur">Verhuur</span> ':''}
function vSt(v){var s=v&&v.status;return!v||s==='geannuleerd'||s==='afgewezen'?'':s==='concept'?'c':'d'}
function stCl(v){var k=vSt(v);return k?' st-'+k:''}
function stPill(v,k){k=vSt(v);return k==='c'?'<span class="pill warn" title="Nog niet vast in het rooster">Concept</span> ':k?'<span class="pill ok" title="Vast in het rooster">Definitief</span> ':''}
function stKnop(v,c){c=vSt(v)==='c';return vSt(v)&&v.status!=='afgerond'&&kanActiviteitToevoegen()?'<button type="button" class="btn small'+(c?'':' ghost')+'" data-stz="'+esc(v.id)+'" data-stn="'+(c?'definitief':'concept')+'">'+(c?'Definitief maken':'Terug naar concept')+'</button>':''}
function stWire(el,na){el.querySelectorAll('[data-stz]').forEach(function(x){x.onclick=function(e){e.stopPropagation();var n=x.dataset.stn;if(n==='concept'&&!confirm('Terug naar concept? De activiteit staat dan weer als nog niet vast in het rooster.'))return;x.disabled=true;act('zetActiviteitStatus',{id:x.dataset.stz,status:n}).then(function(r){if(r&&r.item){toast(r.item.titel+(n==='definitief'?' is nu definitief: vast in het rooster':' staat weer op concept'));if(na)na();else{closeModal();render()}}else x.disabled=false})}})}
function verhuurVanDienst(d){var vs=((S.boot&&S.boot.rooster&&S.boot.rooster.voorstellingen)||[]);var v=vs.filter(function(x){return x.id===(d&&d.voorstellingId)})[0];return v||null}
function verhuurVeld(v){return '<div class="field"><label>&nbsp;</label><input type="hidden" name="verhuur" value="nee"><label style="display:inline-flex;align-items:center;gap:6px;font-weight:600"><input type="checkbox" name="verhuur" value="ja"'+(isVerhuur(v)?' checked':'')+'> Verhuur</label></div>'}
function ovaticStatusVeld(v){var huidig=v.id?String(v.ovaticStatus||''):(v.ovaticStatus||'Definitief');var opts=(v.id&&!huidig?['']:[]).concat(['Aanvraag','Optie','Definitief']);return '<div class="field"><label for="ovaticStatus">Status in Ovatic</label><select id="ovaticStatus" name="ovaticStatus">'+opts.map(function(o){return '<option value="'+o+'"'+(o===huidig?' selected':'')+'>'+(o||'— niet ingevuld —')+'</option>'}).join('')+'</select></div>'}
function tlHint(v){var b=v.tlTechniciBron;return b==='ai'?'<p class="tiny">Door AI ingevuld; pas aan om vast te zetten.</p>':b==='handmatig'?'<p class="tiny">Vastgezet: de AI past dit niet aan.</p>':''}
function vTl(v){return v.id?'<div id="bl-wrap">'+bijlagenHtml(v,{leeg:true})+'</div>'+uploadZoneHtml(v.id,{compact:true}):'<p class="tiny">Een technische lijst uploaden kan na opslaan.</p>'}
function vModal(v,wopt){
modal('<h2>'+(v.id?'Activiteit bewerken':'Nieuwe activiteit')+'</h2><form id="vf"><input type="hidden" name="id" value="'+esc(v.id||'')+'"><div class="row"><div class="field"><label>Soort</label>'+soortSelect(soortKeuzeVan(v))+'<p class="tiny">Alleen Voorstelling wordt met de website-agenda vergeleken.</p></div><div class="field"><label>Datum</label><input type="date" name="datum" required value="'+esc(v.datum||'')+'"></div><div class="field"><label>Zaal / locatie</label><select name="locatieId">'+optsLocaties(v.locatieId)+'</select></div></div><div class="field"><label>Titel</label><input name="titel" required value="'+esc(v.titel||'')+'"></div><div class="row"><div class="field"><label>Gezelschap</label><input name="gezelschap" value="'+esc(v.gezelschap||'')+'"></div><div class="field"><label>Genre</label><input name="genre" value="'+esc(v.genre||'')+'"></div></div><div class="row"><div class="field"><label>Aanvang publiek</label>'+tijdVeld('aanvang',v.aanvang)+extraAanvangBlok(v)+'</div><div class="field"'+(ovaticZichtbaar()?'':' hidden')+'><label>Ovatic begin</label>'+tijdVeld('ovaticStart',v.ovaticStart)+'</div><div class="field"'+(ovaticZichtbaar()?'':' hidden')+'><label>Ovatic eind</label>'+tijdVeld('ovaticEind',v.ovaticEind)+'</div>'+(ovaticZichtbaar()?ovaticStatusVeld(v):'')+verhuurVeld(v)+'</div><div class="row"><div class="field"><label><b>Techniek begin</b></label>'+tijdVeld('techniekStart',v.techniekStart)+'</div><div class="field"><label><b>Techniek eind</b></label>'+tijdVeld('techniekEind',v.techniekEind)+'</div><div class="field"><label>Bezetting (ingeroosterd)</label><input type="number" min="0" name="bezetting" value="'+esc(v.bezetting==null||v.bezetting===''?(v.id?3:2):v.bezetting)+'"></div><div class="field"><label>TL: technici van het huis</label><input type="number" min="0" name="tlTechnici" value="'+esc(v.tlTechnici==null?'':v.tlTechnici)+'">'+tlHint(v)+'</div></div><p class="tiny" id="tkm"'+(v.techniekStart&&v.techniekEind?' hidden':'')+'><span class="pill warn tkw">⚠ Nog techniektijden invullen</span> Vul techniek begin én eind in.</p><div id="uitl"></div><div class="row"><div class="field"><label>Aankomst techniek gezelschap</label>'+tijdVeld('aankomst',v.aankomst)+'</div><div class="field"><label>Contactpersoon</label><input name="contactNaam" value="'+esc(v.contactNaam||'')+'"></div><div class="field"><label>Telefoon</label><input name="contactTel" value="'+esc(v.contactTel||'')+'"></div></div><div class="row"><div class="field"><label>Ruilen toegestaan</label><select name="ruilenToegestaan"><option value="ja">Ja</option><option value="nee"'+(v.ruilenToegestaan==='nee'?' selected':'')+'>Nee, verboden</option></select></div><div class="field"><label>Status</label><select name="status">'+['concept','bevestigd','afgerond','geannuleerd'].map(function(s){return'<option value="'+s+'"'+(v.status===s?' selected':'')+'>'+(s==='bevestigd'?'definitief':s)+'</option>'}).join('')+'</select></div></div><div class="field"><label>Notitie (bijv. “zelf licht doen”)</label><input name="notitie" value="'+esc(v.notitie||'')+'"></div>'+vTl(v)+'<button class="btn">Opslaan</button>'+(v.id&&kanActiviteitToevoegen()?' <button type="button" class="btn ghost" id="vverw">Verwijderen</button>':'')+'</form>',function(m){
var u=(S.L&&S.L.planningHint)||null;
var tk=$('#tkm',m),vf=$('#vf',m);if(tk)vf.addEventListener('input',function(){tk.hidden=!!(vf.techniekStart.value.trim()&&vf.techniekEind.value.trim())});
extraAanvangKoppel(m);if(v.id)wireUpload(m,blKlaar(v,m));var vvb=$('#vverw',m);if(vvb)vvb.onclick=function(){laadDeel('beheerx').then(function(){window.PP_BEX_VW(v)}).catch(fail)};
$('#vf',m).onsubmit=function(e){e.preventDefault();var o=formObj(e.target);delete o.extraAanvangItem;o.extraAanvang=extraAanvangUitForm(e.target);if(wopt&&wopt.websiteId)o.websiteControleId=wopt.websiteId;act('saveVoorstelling',o,'Opgeslagen').then(function(r){if(!r)return;if(wopt&&wopt.websiteId&&r.websiteAfgehandeld&&wopt.klaar)wopt.klaar();closeModal();render()})};
});
}
function parseDagdelenTekst(tekst){
if(!tekst) return [];
var uit=[];
String(tekst).split(/[,;|\n]+/).forEach(function(deel){
var m=deel.trim().match(/^(\d{1,2})[:.](\d{2})\s*[-–—tot]+\s*(\d{1,2})[:.](\d{2})$/);
if(!m) return;
var a=normTijd(pad(Number(m[1]))+':'+m[2]);
var b=normTijd(pad(Number(m[3]))+':'+m[4]);
if(a && b) uit.push({start:a,eind:b});
});
return uit;
}
function dagdelenTekstParsbaar(tekst){
if(!String(tekst||'').trim()) return true;
var parsed=parseDagdelenTekst(tekst);
if(!parsed.length) return false;
var rest=String(tekst).replace(/(\d{1,2})[:.](\d{2})\s*[-–—tot]+\s*(\d{1,2})[:.](\d{2})/g,'').replace(/[,;|\s]+/g,'');
return !rest;
}
function minPauzeMinutenVoorBrutoCli(brutoMin){
var b=Number(brutoMin)||0;
if(b<=5.5*60+0.001) return 0;
if(b-30<=10*60+0.001) return 30;
return 45;
}
function tijdNaarMinCli(t){var p=String(t||'').split(':');return Number(p[0])*60+Number(p[1]||0)}
function minNaarKlokCli(m){var n=((Math.round(m)%1440)+1440)%1440;return pad(Math.floor(n/60))+':'+pad(n%60)}
function verdeelMinimumPauzeCli(totaal,aantal){
var n=Math.max(0,Number(aantal)||0),t=Math.max(0,Number(totaal)||0);
if(n<=0||t<=0) return [];
if(n===1) return [t];
var stukken=[],rest=t;
for(var i=0;i<n;i++){
var over=n-i,stuk;
if(over===1) stuk=rest;
else if(i===0&&t>=45&&n===2) stuk=30;
else stuk=15;
if(stuk>rest) stuk=rest;
if(stuk<15&&rest>=15) stuk=15;
stukken.push(stuk);rest-=stuk;
}
if(rest>0) stukken[0]+=rest;
return stukken;
}
function dagdelenUitBereik(start,eind){
if(!start||!eind) return [];
var s0=tijdNaarMinCli(start),e0=tijdNaarMinCli(eind);
if(!isFinite(s0)||!isFinite(e0)) return [];
var startAbs=s0,eindAbs=e0<=s0?e0+1440:e0,bruto=eindAbs-startAbs;
if(bruto<=0) return [];
var nodig=minPauzeMinutenVoorBrutoCli(bruto);
var extraPz=Number((typeof urenInst==='function'?urenInst().pauzeDuurMin:0))||0;if(nodig&&extraPz>nodig)nodig=extraPz;
var klokken=typeof pauzeKlokkenCli==='function'?pauzeKlokkenCli():[720,1020];
var splits=[],cursor=Math.floor(startAbs/1440)*1440;
while(cursor<=eindAbs){
klokken.forEach(function(klok){var t=cursor+klok;if(t>startAbs&&t<eindAbs) splits.push(t)});
cursor+=1440;
}
splits.sort(function(a,b){return a-b});
var uniq=[];splits.forEach(function(x){if(!uniq.length||uniq[uniq.length-1]!==x) uniq.push(x)});
splits=uniq;
if(!nodig) return [{start:start,eind:eind}];
var middenSplit=function(){return Math.round((startAbs+(bruto-nodig)/2)/15)*15};
if(!splits.length) splits=[middenSplit()];
if(splits.length>3) splits=splits.slice(0,3);
var pauzes=verdeelMinimumPauzeCli(nodig,splits.length);
var rijen=[],stukStart=startAbs;
for(var i=0;i<splits.length;i++){
var sp=splits[i],pz=pauzes[i]||0,nextStart=sp+pz,nextSplit=(i+1<splits.length)?splits[i+1]:eindAbs;
if(sp<=stukStart+0.001||nextStart>=nextSplit-0.001||nextStart>=eindAbs) continue;
rijen.push({start:minNaarKlokCli(stukStart),eind:minNaarKlokCli(sp)});
stukStart=nextStart;
}
if(!rijen.length&&splits.length){var ms=middenSplit();if(ms>startAbs&&ms+nodig<eindAbs){rijen.push({start:minNaarKlokCli(startAbs),eind:minNaarKlokCli(ms)});stukStart=ms+nodig}}
if(stukStart<eindAbs) rijen.push({start:minNaarKlokCli(stukStart),eind:minNaarKlokCli(eindAbs)});
if(!rijen.length) return [{start:start,eind:eind}];
if(rijen.length>4){var kop=rijen.slice(0,3);kop.push({start:rijen[3].start,eind:rijen[rijen.length-1].eind});rijen=kop}
return rijen;
}
function dagdelenNaarTekst(rijen){return (rijen||[]).filter(function(r){return r.start&&r.eind}).map(function(r){return r.start+'-'+r.eind}).join(', ')}
function rpVoorst(r,d,uit){return(r.voorstellingen||[]).filter(function(v){return v.datum===d&&v.status!=='geannuleerd'&&v.status!=='afgewezen'&&(uit||[]).indexOf(v.id)<0})}
function rpVTxt(v){return esc(v.titel)+(v.techniekStart?' · '+esc(tijdTxt(v.techniekStart,v.techniekEind)):'')}
function rpToevoegen(pid,d,r,uit){var vs=rpVoorst(r,d,uit);if(!vs.length)return;var nm=persoonNaam(pid);
API('getPloegStatus').then(function(s){S.ploegStatus=s;return s},function(){return r}).then(function(s){var l=ploegDagLabel(pid,d,s),v0=vs[0];
modal('<h2>'+esc(nm)+' toevoegen?</h2><p class="lede">Aan een activiteit op '+nlDate(d)+'</p>'+(l?'<div class="banner warn">'+esc(nm)+' — '+esc(l)+'. Toevoegen kan wel.</div>':'')+'<form id="rpf">'+(vs.length>1?'<div class="field"><label>Activiteit</label><select name="vid">'+vs.map(function(v){return'<option value="'+esc(v.id)+'">'+rpVTxt(v)+'</option>'}).join('')+'</select></div>':'<p><b>'+rpVTxt(v0)+'</b></p><input type="hidden" name="vid" value="'+esc(v0.id)+'">')+'<div class="row"><div class="field"><label>Begin</label>'+tijdVeld('start',v0.techniekStart)+'</div><div class="field"><label>Eind</label>'+tijdVeld('eind',v0.techniekEind)+'</div></div><div class="actions"><button class="btn">Toevoegen</button></div></form>',function(m){var f=$('#rpf',m);
if(f.vid.tagName==='SELECT')f.vid.onchange=function(){var v=vs.filter(function(x){return x.id===f.vid.value})[0];f.start.value=normTijd(v.techniekStart||'');f.eind.value=normTijd(v.techniekEind||'')};
f.onsubmit=function(e){e.preventDefault();var o=formObj(f);if(!o.start||!o.eind)return toast('Vul begin en eind in.');
saveDienstUI({voorstellingId:o.vid,persoonId:pid,rol:'techniek',start:o.start,eind:o.eind,blokken:dagdelenNaarTekst(dagdelenUitBereik(o.start,o.eind))},'Toegevoegd. Betrokkene krijgt een melding.').then(function(){closeModal();render()}).catch(fail)}})})}
function rpDienst(d,r){var v=(r.voorstellingen||[]).filter(function(x){return x.id===d.voorstellingId})[0],nm=d.persoonNaam;
var uit=(r.diensten||[]).filter(function(x){return x.persoonId===d.persoonId&&x.datum===d.datum}).map(function(x){return x.voorstellingId}),meer=rpVoorst(r,d.datum,uit).length;
modal('<h2>'+esc(nm)+' weghalen?</h2><p class="lede">Wil je <b>'+esc(nm)+'</b> weghalen uit <b>'+esc(d.voorstellingTitel)+'</b> ('+shortDate(d.datum)+' · '+esc(blokTxt(d))+')?</p><div class="actions"><button class="btn" id="rpw">Weghalen uit activiteit</button></div><p class="tiny"><a href="#" id="rpt">Technische lijst / details</a>'+(meer?' · <a href="#" id="rpm">Ook aan een andere activiteit toevoegen</a>':'')+'</p>',function(m){
$('#rpw',m).onclick=function(){closeModal();saveDienstUI({id:d.id,verwijder:true},'Van de planning gehaald')};
$('#rpt',m).onclick=function(e){e.preventDefault();closeModal();openRoosterVoorstelling(v,d)};
if(meer)$('#rpm',m).onclick=function(e){e.preventDefault();closeModal();rpToevoegen(d.persoonId,d.datum,r,uit)}})}
/* v1.48.43: ploeg-venster blijft open na toevoegen, wijzigen of weghalen; lijst en formulier worden in hetzelfde venster ververst. */
function ploegBlijftOpen(v,mb,pb){
var dicht=function(){return document.getElementById('mb')!==mb};
if(dicht()){render();return Promise.resolve()}
return Promise.resolve(S.ploegBron||null).then(function(r){
if(dicht()){render();return}
var nv=((r&&r.voorstellingen)||[]).filter(function(x){return x.id===v.id})[0]||v;
S.ploegOpen=mb;
render();
return ploegModal(nv);
});
}
// v1.48.45: lijsten + upload in het Ploeg-venster
function ploegLijstenHtml(v){if(!v||!v.id||!uploadMag())return'';return'<hr class="sep"><div class="ploeg-lijsten"><h3>Technische lijsten</h3><div id="bl-wrap">'+bijlagenHtml(v,{leeg:true})+'</div>'+uploadZoneHtml(v.id,{compact:true,titel:'Technische lijst uploaden voor deze activiteit'})+'</div>'}
function ploegModal(v){
if(!v)return;var pb0=S.ploegBron,open0=S.ploegOpen||null;S.ploegOpen=null;
var bw0=S.ploegBewerk||null;S.ploegBewerk=null; // v1.48.55
if(isPlannerUi()&&S.ploegKlaar!==v){return API('getPloegStatus').then(function(r){S.ploegStatus=r},function(){S.ploegStatus=null}).then(function(){
if(open0&&document.getElementById('mb')!==open0)return;S.ploegKlaar=v;S.ploegBron=pb0;S.ploegBewerk=bw0;ploegModal(v)})}
S.ploegKlaar=0;
var b=S.boot,pb=S.ploegBron;S.ploegBron=null;var ds=((pb&&pb.diensten)||b.rooster.diensten||[]).filter(function(d){return d.voorstellingId===v.id});
var formHtml='<h2>Ploeg · '+esc(v.titel)+'</h2><p class="tiny">'+nlDate(v.datum)+' · techniek '+esc(tijdTxt(v.techniekStart,v.techniekEind))+' '+tkLabel(v)+' · bezetting '+esc(v.bezetting)+'</p>'+vsNotitieBanner(v)+(vSt(v)==='c'&&stKnop(v)?'<p>'+stKnop(v)+'</p>':'')+'<p class="tiny">Haal iemand van de planning met “Van planning af”, of kies bij Wijzig “—” bij vast personeel of freelancer en sla op. Ingevulde uren blijven bewaard.</p>'+ds.map(function(d){return'<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><span><b>'+esc(d.persoonNaam||d.freelancerNaam)+'</b> · '+esc(d.rol)+' · '+esc(blokTxt(d))+(d.pauzeMin?' <span class="tiny">(pauze '+esc(d.pauzeMin)+' min)</span>':'')+'</span><span><button type="button" class="btn ghost small" data-ed="'+esc(d.id)+'">Wijzig</button> <button type="button" class="btn ghost small" data-rm="'+esc(d.id)+'">Van planning af</button></span></div>'}).join('')+'<hr class="sep"><div id="pf-bewerk" class="banner info" style="display:none;margin-bottom:8px"></div><form id="pf"><input type="hidden" name="id" value=""><div class="row"><div class="field"><label>Vast personeel</label><select name="persoonId"><option value="">—</option>'+optsPersonen('',v.datum)+'</select></div><div class="field"><label>of freelancer</label><select name="freelancerId"><option value="">—</option>'+flUniek().map(function(f){var l=ploegDagLabel(f.id,v.datum);return'<option value="'+esc(f.id)+'">'+esc(f.voornaam)+' ('+esc(f.functie)+')'+(l?' — '+esc(l):'')+'</option>'}).join('')+'</select></div></div><div class="row"><div class="field"><label>Rol</label>'+rolSelect('techniek')+'</div><div class="field"><label>Begin</label>'+tijdVeld('start',v.techniekStart)+'</div><div class="field"><label>Eind</label>'+tijdVeld('eind',v.techniekEind)+'</div></div><div class="field" id="dd-box"><label>Dagdelen</label><input type="hidden" name="blokken" value=""><div id="dd-oud" style="display:none;margin-bottom:8px;padding:8px;border:1px solid var(--line);border-radius:8px"></div><div id="dd-rijen"></div><div class="row" style="gap:8px;margin-top:6px;align-items:center"><button type="button" class="btn ghost small" id="dd-add">Dagdeel toevoegen</button><span class="tiny" id="dd-pauze"></span></div><span class="tiny">De dienst wordt vooringevuld met een pauze die precies om 12:00 en om 17:00 begint, als die tijden strikt binnen begin–eind vallen (een dienst die om 17:00 begint wordt daar niet gesplitst), en met de wettelijke minimumpauze (30 min na meer dan 5,5 uur werk, 45 min na meer dan 10 uur; Arbeidstijdenwet art. 5:4). Je kunt de tijden altijd aanpassen. Eind na middernacht mag: 17:45–02:00 telt als de volgende dag. Maximaal vier dagdelen.</span></div>'+datalistRollen()+'<div class="actions"><button class="btn" id="pfs">Toevoegen</button><button type="button" class="btn ghost" id="od">Als open dienst aanbieden</button></div></form>'+ploegLijstenHtml(v);
modal(formHtml,function(m){stWire(m,function(){ploegBlijftOpen(v,m,pb)});wireUpload(m,blKlaar(v,m));
m.querySelectorAll('[data-rm]').forEach(function(x){x.onclick=function(ev){if(ev){ev.preventDefault();ev.stopPropagation()}var id=x.getAttribute('data-rm')||x.dataset.rm;saveDienstUI({id:id,verwijder:true},'Van de planning gehaald').then(function(){ploegBlijftOpen(v,m,pb)})}});
var f=$('#pf',m);
(function(){var al={};ds.forEach(function(d){if(d.persoonId)al['p'+d.persoonId]=1;if(d.freelancerId)al['f'+d.freelancerId]=1});[['persoonId','p'],['freelancerId','f']].forEach(function(x){var s=f&&f.querySelector('select[name="'+x[0]+'"]');if(!s)return;Array.prototype.forEach.call(s.options,function(op){if(op.value&&al[x[1]+op.value])op.textContent+=' · staat al ingepland'})})})(); // v1.48.79
var ddDirty=false;
var ddOud='';
function startEind(){return {start:normTijd(f.start.value),eind:normTijd(f.eind.value)}}
function leesRijen(){
var rijen=[],nodes=m.querySelectorAll('#dd-rijen .dd-rij');
nodes.forEach(function(n){
var a=normTijd((n.querySelector('[data-dd="start"]')||{}).value||'');
var b=normTijd((n.querySelector('[data-dd="eind"]')||{}).value||'');
rijen.push({start:a,eind:b});
});
return rijen;
}
function pauzeMinRijen(rijen){
var ok=rijen.filter(function(r){return r.start&&r.eind});
var p=0;
for(var i=1;i<ok.length;i++){
var a=tijdNaarMinCli(ok[i-1].eind),b=tijdNaarMinCli(ok[i].start);
if(b<a) b+=1440;
p+=Math.max(0,b-a);
}
return p;
}
function tekenRijen(rijen){
if(!rijen||!rijen.length) rijen=[{start:'',eind:''}];
if(rijen.length>4) rijen=rijen.slice(0,4);
var html='';
rijen.forEach(function(r,i){
html+='<div class="row dd-rij" style="gap:8px;align-items:flex-end;margin-bottom:6px"><div class="field"><label>Dagdeel '+(i+1)+' begin</label>'+tijdVeld('dd_s_'+i,r.start||'')+'</div><div class="field"><label>Eind</label>'+tijdVeld('dd_e_'+i,r.eind||'')+'</div><button type="button" class="btn ghost small" data-dd-rm="'+i+'" '+(rijen.length<=1?'disabled':'')+' title="Dagdeel verwijderen">Verwijderen</button></div>';
});
$('#dd-rijen',m).innerHTML=html;
$('#dd-rijen',m).querySelectorAll('.tijd-24').forEach(function(el){
if(el.getAttribute('data-dd')) return;
el.setAttribute('data-dd',el.name.indexOf('dd_s_')===0?'start':'eind');
el.removeAttribute('name');
el.addEventListener('input',function(){ddDirty=true});
el.addEventListener('focusout',function(){if(el.value) el.value=normTijd(el.value);werkPauze()});
});
m.querySelectorAll('[data-dd-rm]').forEach(function(btn){
btn.onclick=function(){
if(leesRijen().length<=1) return;
ddDirty=true;
var ix=Number(btn.getAttribute('data-dd-rm'));
var r=leesRijen();r.splice(ix,1);tekenRijen(r);
};
});
var add=$('#dd-add',m);
add.disabled=rijen.length>=4;
werkPauze();
}
function werkPauze(){
var p=pauzeMinRijen(leesRijen());
$('#dd-pauze',m).textContent=p?('Pauze tussen de dagdelen: '+p+' min'):'';
}
function prefillVanBereik(){
var se=startEind();
tekenRijen(dagdelenUitBereik(se.start,se.eind));
}
function zetOud(tekst){
ddOud=tekst||'';
var box=$('#dd-oud',m);
if(!ddOud){box.style.display='none';box.innerHTML='';$('#dd-rijen',m).style.display='';$('#dd-add',m).style.display='';return}
box.style.display='block';
box.innerHTML='<div class="tiny">Deze dienst heeft dagdelen in vrije tekst die niet als tijden zijn te lezen. De oude tekst blijft staan tot je omzet of zelf dagdelen invult.</div><div style="margin:6px 0"><code>'+esc(ddOud)+'</code></div><button type="button" class="btn ghost small" id="dd-omzet">Omzetten naar dagdelen</button>';
$('#dd-rijen',m).style.display='none';
$('#dd-add',m).style.display='none';
var om=$('#dd-omzet',m);
if(om) om.onclick=function(){ddOud='';zetOud('');ddDirty=false;prefillVanBereik();var se=startEind();if(!dagdelenUitBereik(se.start,se.eind).length) tekenRijen([{start:se.start,eind:se.eind}])};
}
function laadUitDienst(d){
ddDirty=false;ddOud='';
f.elements.id.value=d.id;
f.persoonId.value=d.persoonId||'';
f.freelancerId.value=d.freelancerId||'';
rolZet(f.rol,d.rol||'techniek');
f.start.value=normTijd(d.start||'');
f.eind.value=normTijd(d.eind||'');
var raw=d.blokken||(d.blokkenLijst&&d.blokkenLijst.length>1?d.blokkenLijst.map(function(b){return b.start+'-'+b.eind}).join(', '):'');
if(raw && !dagdelenTekstParsbaar(raw)){
zetOud(raw);tekenRijen([{start:d.start,eind:d.eind}]);
} else {
zetOud('');
var parsed=parseDagdelenTekst(raw);
if(parsed.length){ddDirty=true;tekenRijen(parsed)}
else prefillVanBereik();
}
$('#pfs',m).textContent='Opslaan';
zetBewerkStand(d);
f.scrollIntoView({block:'center'});
}
function zetBewerkStand(d){
var kop=$('#pf-bewerk',m);
if(kop){kop.style.display='';kop.innerHTML='<b>Dienst wijzigen: '+esc(d.persoonNaam||d.freelancerNaam||'')+'</b> <span class="tiny">Pas dagdelen, begin, eind of rol aan en druk op Opslaan.</span> <button type="button" class="btn ghost small" id="pf-annuleer">Annuleren</button>';
var an=$('#pf-annuleer',m);if(an)an.onclick=function(){f.reset();f.elements.id.value='';rolZet(f.rol,'techniek');f.start.value=normTijd(v.techniekStart||'');f.eind.value=normTijd(v.techniekEind||'');ddDirty=false;zetOud('');prefillVanBereik();kop.style.display='none';kop.innerHTML='';$('#pfs',m).textContent='Toevoegen';var od=$('#od',m);if(od)od.style.display=''}}
var od=$('#od',m);if(od)od.style.display='none';
}
function dienstVanPersoon(pid,fid){
return ds.filter(function(y){return y.status!=='geannuleerd'&&((pid&&y.persoonId===pid)||(fid&&y.freelancerId===fid))})[0]||null;
}
// kiest de planner in het toevoeg-formulier iemand die al op deze activiteit staat, dan wordt het formulier de bewerkstand van die dienst (geen dubbele dienst)
function persoonGekozen(welke){
if(f.elements.id.value)return;
var pid=welke==='p'?f.persoonId.value:'',fid=welke==='f'?f.freelancerId.value:'';
if(!pid&&!fid)return;
var d=dienstVanPersoon(pid,fid);
if(d)laadUitDienst(d);
}
f.persoonId.addEventListener('change',function(){persoonGekozen('p')});
f.freelancerId.addEventListener('change',function(){persoonGekozen('f')});
if(bw0){var bd=ds.filter(function(y){return y.id===bw0})[0];if(bd)laadUitDienst(bd)}
function verzamelBlokken(){
if(ddOud) return ddOud;
var rijen=leesRijen().filter(function(r){return r.start&&r.eind});
return dagdelenNaarTekst(rijen);
}
f.start.addEventListener('focusout',function(){if(f.start.value) f.start.value=normTijd(f.start.value);if(!ddDirty&&!ddOud) prefillVanBereik()});
f.eind.addEventListener('focusout',function(){if(f.eind.value) f.eind.value=normTijd(f.eind.value);if(!ddDirty&&!ddOud) prefillVanBereik()});
$('#dd-add',m).onclick=function(){
var r=leesRijen();
if(r.length>=4) return;
ddDirty=true;
r.push({start:'',eind:''});
tekenRijen(r);
};
prefillVanBereik();
m.querySelectorAll('[data-ed]').forEach(function(x){x.onclick=function(){var d=ds.filter(function(y){return y.id===x.dataset.ed})[0];laadUitDienst(d)}});
f.onsubmit=function(e){
e.preventDefault();
var o=formObj(f);
o.blokken=verzamelBlokken();
o.voorstellingId=v.id;
if(!o.id) delete o.id;
if(!o.persoonId&&!o.freelancerId){
if(o.id) return saveDienstUI({id:o.id,verwijder:true},'Van de planning gehaald').then(function(){ploegBlijftOpen(v,m,pb)});
if(ds.length===1) return toast('Om de dagdelen van '+((ds[0].persoonNaam||ds[0].freelancerNaam)||'deze persoon')+' te wijzigen: kies '+((ds[0].persoonNaam||ds[0].freelancerNaam)||'die persoon')+' bij Vast personeel of Of freelancer (of tik op Wijzig). De knop wordt dan Opslaan.');
return toast('Kies iemand, of gebruik “Van planning af” om iemand te halen.');
}
if(!ddOud){
var rijen=leesRijen().filter(function(r){return r.start&&r.eind});
if(rijen.length){o.start=rijen[0].start;o.eind=rijen[rijen.length-1].eind}
}
saveDienstUI(o,o.id?'Opgeslagen.':'Toegevoegd. Betrokkene krijgt een melding.').then(function(){ploegBlijftOpen(v,m,pb)}).catch(fail);
};
$('#od',m).onclick=function(){var o=formObj(f);act('openDienst',{voorstellingId:v.id,start:o.start,eind:o.eind,rol:o.rol},'Open dienst aangeboden aan iedereen').then(function(){ploegBlijftOpen(v,m,pb)})};
});
}
BEH.planning=function(el){
var t=pd(today());var van=ymd(add(t,1)),tot=ymd(add(t,30));
el.innerHTML='<div class="card"><h2>Planning voorstellen</h2><p>De app verdeelt naar rato van de contracturen (wie het minst van zijn contract heeft, eerst), slaat niet-beschikbaar, goedgekeurd verlof, 0 contracturen en minder dan 11 uur rust over, en telt al geplande én in dit voorstel voorgestelde diensten mee. Beperkt beschikbaar komt achteraan. Freelancers alleen als het vaste personeel niet genoeg is. Ook de geleerde uitloop telt mee. <b>Er wordt niets gepubliceerd tot jij op “Publiceren” drukt.</b></p><form id="pv" class="row"><div class="field"><label>Van</label><input type="date" name="van" value="'+van+'"></div><div class="field"><label>Tot en met</label><input type="date" name="tot" value="'+tot+'"></div><div class="field" style="justify-content:flex-end"><label>&nbsp;</label><button class="btn">Planning voorstellen</button></div></form></div><div id="pr"></div>';
$('#pv').onsubmit=function(e){e.preventDefault();API('planningVoorstel',formObj(e.target)).then(function(r){
var p=r.plan;var h=(p.toelichting.length?'<div class="banner warn">'+p.toelichting.map(esc).join('<br>')+'</div>':'');
h+=p.voorstellen.map(function(f){if(f.overgeslagen)return'';return'<div class="card" style="margin-top:10px"><div class="row" style="justify-content:space-between"><div><b>'+shortDate(f.datum)+' · '+esc(f.titel)+'</b> <span class="tiny">'+esc(tijdTxt(f.start,f.eind))+'</span></div><span class="pill '+(f.kort?'warn':'ok')+'">'+(f.bestaand+f.gekozen.length+f.freelancers.length)+'/'+esc(f.bezetting)+'</span></div>'+(f.waarschuwing?'<div class="banner warn" style="margin:8px 0">'+esc(f.waarschuwing)+'</div>':'')+(f.uitloop&&toonUitloopPv()?'<div class="banner info" style="margin:8px 0">⏱ '+esc(f.uitloop.tekst)+'</div>':'')+(f.gekozen.length||f.freelancers.length?'<div class="tag-list">'+f.gekozen.map(function(k){return'<span class="pill red">'+esc(k.naam)+' · '+(k.gewerkt!=null?esc(k.gewerkt)+'/'+esc(k.contract)+' u':'')+'</span>'}).join('')+f.freelancers.map(function(k){return'<span class="pill">'+esc(k.naam)+' (freelance)</span>'}).join('')+'</div>':(f.kort?'':'<span class="tiny">Al volledig bezet.</span>'))+pvRijKnop(f)+(f.kandidaten.filter(function(k){return k.afgevallen}).length?'<div class="tiny">Niet ingezet: '+f.kandidaten.filter(function(k){return k.afgevallen}).map(function(k){return esc(k.naam)+' ('+esc(k.reden)+')'}).join(', ')+'</div>':'')+'</div>'}).join('');
h+='<div class="actions"><label class="tiny"><input type="checkbox" id="pe" checked> Voorgestelde latere eindtijden overnemen</label></div><div class="actions"><button class="btn ok" id="pub">Publiceren</button><button class="btn ghost" id="rej">Verwerpen</button></div>';
if(!el.isConnected)return;var prEl=$('#pr',el);if(!prEl)return; /* v1.48.47: tabblad al gewisseld */
prEl.innerHTML=h;
var bpub=$('#pub',el);if(bpub)bpub.onclick=function(){act('keurPlanning',{id:r.id,publiceren:true,pasEindtijdToe:!!($('#pe')&&$('#pe').checked)},'Gepubliceerd. Iedereen krijgt een melding.').then(function(){render()})};
var brej=$('#rej',el);if(brej)brej.onclick=function(){act('keurPlanning',{id:r.id,publiceren:false},'Voorstel verworpen').then(function(){var q=$('#pr');if(q)q.innerHTML=''})};
pvKoppelRijen($('#pr'),r.id);
}).catch(fail)};
};
function toonUitloopPv(){return ((S.boot&&S.boot.instellingen)||{}).uitloopWaarschuwingPlanning==='aan'}
function pvRijKnop(f){return '<div class="actions pv-rij" data-pvvs="'+esc(f.voorstellingId)+'" style="margin-top:8px">'+(f.overgenomen?'<span class="pill ok">Overgenomen</span>':'<button type="button" class="btn ok small" data-pvov="'+esc(f.voorstellingId)+'">Overnemen</button>')+'</div>'}
function pvKoppelRijen(root,planId){
root.querySelectorAll('[data-pvov]').forEach(function(btn){btn.onclick=function(){
var vs=btn.dataset.pvov;btn.disabled=true;
API('keurPlanning',{id:planId,publiceren:true,pasEindtijdToe:!!$('#pe')&&$('#pe').checked,voorstellingId:vs}).then(function(res){
var rij=btn.parentNode;rij.innerHTML='<span class="pill ok">Overgenomen</span>';
toast(res&&res.nogOpen?'Overgenomen voor deze voorstelling. De rest van het voorstel staat nog open.':'Overgenomen voor deze voorstelling.');
}).catch(function(e){btn.disabled=false;fail(e)});
}});
}
BEH.ovatic=function(el,L){
el.innerHTML='<div class="card"><h2>Ovatic</h2><p>Nieuwe voorstellingen uit Ovatic komen hier binnen (elk uur automatisch). Bij goedkeuring maakt de app een map in Drive: <span class="copy">Techniek/Riders/JJJJ-MM-DD_Titel</span>.</p>'+(S.boot.instellingen.ovaticDemoModus!=='nee'?'<div class="banner warn">Draait op voorbeelddata tot de receptie de sleutels heeft. Zie Hulp → Ovatic.</div>':'')+'<button class="btn" id="sync">Nu ophalen</button></div><div id="ol" style="margin-top:12px"></div>';
function lijst(items){$('#ol').innerHTML=items.length?items.map(function(p){var e=JSON.parse(p.payloadJson||'{}');return'<div class="card" style="margin-bottom:8px"><div class="row" style="justify-content:space-between"><div><b>'+esc(e.titel)+'</b> · '+shortDate(e.datum)+' · '+esc(e.locatie)+' · '+esc(e.ovaticStart)+'–'+esc(e.ovaticEind)+'<div class="tiny">'+esc(e.gezelschap)+' · '+esc(e.genre)+'</div></div><div>'+(p.status==='nieuw'?'<button class="btn ok small" data-oa="'+esc(p.id)+'">Goedkeuren</button> <button class="btn ghost small" data-on="'+esc(p.id)+'">Afwijzen</button>':'<span class="pill">'+esc(p.status)+'</span>')+'</div></div></div>'}).join(''):'<p class="muted">Geen voorstellen.</p>';
el.querySelectorAll('[data-oa],[data-on]').forEach(function(x){x.onclick=function(){act('keurOvatic',{id:x.dataset.oa||x.dataset.on,goedgekeurd:!!x.dataset.oa},x.dataset.oa?'Goedgekeurd, Drive-map aangemaakt':'Afgewezen').then(function(){render()})}});}
lijst(L.ovaticVoorstellen);
$('#sync').onclick=function(){API('ovaticSync').then(function(r){toast((r.nieuw||0)+' nieuw · '+(r.fout||'ok'));render()}).catch(fail)};
};
BEH.riders=function(el,L){lijstenDeel(el,'riders',L)};
BEH.inventaris=function(el,L){lijstenDeel(el,'inventaris',L)};
function lijstenDeel(el,tab,L){el.innerHTML='<div class="card"><p class="muted">'+laadSkelet()+'</p></div>';var stub=BEH[tab];laadDeel('lijsten').then(function(){if(BEH[tab]===stub||!el.isConnected)return;BEH[tab](el,L);abSlot(el)}).catch(function(e){el.innerHTML='<div class="card"><p class="muted">Dit onderdeel kon niet worden geladen. '+esc(e&&e.message||'')+'</p></div>'})}
function bexDeel(el,tab,L){el.innerHTML='<div class="card"><p class="muted">'+laadSkelet()+'</p></div>';var stub=BEH[tab];laadDeel('beheerx').then(function(){if(BEH[tab]===stub||!el.isConnected)return;BEH[tab](el,L);abSlot(el)}).catch(function(e){el.innerHTML='<div class="card"><p class="muted">Dit onderdeel kon niet worden geladen. '+esc(e&&e.message||'')+'</p></div>'})}
function kanActiviteitToevoegen(){var r=(S.boot&&S.boot.rechten)||{};return !!(r.planner||r.hoofd)&&!isAB()}
BEH.verwijderd=function(el,L){bexDeel(el,'verwijderd',L)};
BEH.website=function(el,L){bexDeel(el,'website',L)}; // v1.48.46: Website-controle staat in het lazy deel beheerx (BeheerExtra.html)
BEH.personeel=function(el){
if(isAB()){el.innerHTML='<div class="card"><h2>Personeel en contracten</h2>'+abMelding()+'</div>';return}
API('getPersonen').then(function(r){
if(!el.isConnected)return;r.items.forEach(function(q){var w=PERS_PEND[q.id];if(w)Object.keys(w).forEach(function(k){q[k]=w[k]})}); /* v1.48.47: antwoord kwam pas nadat je al naar een ander tabblad was gegaan */
var ontbreekt=r.items.filter(function(p){return !p.lezer&&!p.freelancer&&(p.contractOntbreekt||(p.contractHuidig==null&&p.contractHuidig!==0))});el.innerHTML=(ontbreekt.length?'<div class="banner warn">Geen contractregel (geen stille terugval op 36 u/w): <b>'+ontbreekt.map(function(p){return esc(p.voornaam)}).join(', ')+'</b>. Voeg een contract toe met ingangsdatum.</div>':'')+'<div class="actions" style="margin-top:0"><button class="btn" id="np">+ Persoon toevoegen</button> <button class="btn ghost" id="nl">+ Alleen-lezen account</button></div><p class="tiny">Alleen-lezen: voor iemand die alleen de toeslagen in AFAS controleert (bijvoorbeeld Geert). Maak het account aan met een e-mailadres, stuur de uitnodigingslink, en trek de toegang in met <b>Toegang intrekken</b> als het niet meer nodig is.</p><div class="table-wrap"><table class="data" id="beh-personeel"><thead><tr><th>Naam</th><th>Rol</th><th>Schaal</th><th>Contract</th><th>E-mail</th><th>Status</th><th></th></tr></thead><tbody>'+r.items.map(function(p){var ctr=p.lezer?'<span class="tiny">—</span>':p.freelancer?'<span class="pill">Freelancer</span> <span class="tiny">vanaf '+esc(String(p.freelancerVanaf||'').split('-').reverse().join('-'))+', geen contract</span>':p.contractOntbreekt?'<span class="pill bad">Geen contract</span>':(p.contractHuidig==null&&p.contractHuidig!==0?esc(p.contractUrenWeek)+' u/w':String(p.contractHuidig).replace('.',',')+' u/w'+(p.contractVanaf?' <span class="tiny">vanaf '+esc(String(p.contractVanaf).split('-').reverse().join('-'))+'</span>':''));return'<tr><td><b>'+esc(p.voornaam)+'</b>'+(p.geenAfasReiskosten==='ja'?'<div><span class="pill" title="Andere reiskostenregeling: geen reisdagen (woon-werk) in AFAS">Geen AFAS-reisdagen</span></div>':'')+'</td><td>'+esc(p.functietitel||p.rol)+(p.functietitel?'<div class="tiny">Rol: '+esc(p.rol)+'</div>':'')+'</td><td>'+(p.lezer?'<span class="tiny">—</span>':esc(p.schaal))+'</td><td>'+ctr+'</td><td class="tiny">'+esc(p.email)+'</td><td><span class="pill '+(p.status==='actief'?'ok':p.status==='geblokkeerd'?'bad':'warn')+'">'+esc(p.status)+'</span></td><td><button class="btn ghost small" data-pe="'+esc(p.id)+'">Bewerk</button> <button class="btn ghost small" data-pi="'+esc(p.id)+'">Uitnodiging</button> <button class="btn ghost small" data-pr="'+esc(p.id)+'">Reset ww</button> <button class="btn ghost small" data-pb="'+esc(p.id)+'" data-st="'+(p.status==='geblokkeerd'?'actief':'geblokkeerd')+'">'+(p.status==='geblokkeerd'?(p.lezer?'Toegang herstellen':'Deblokkeer'):(p.lezer?'Toegang intrekken':'Blokkeer'))+'</button></td></tr>'}).join('')+'</tbody></table></div><p class="tiny">Schaal 8 en 10 krijgen overwerkvergoeding (art. 3.19); schaal 11 en hoger niet.</p>';
function pm(p){p=p||{};modal('<h2>'+(p.id?'Persoon bewerken':'Persoon toevoegen')+'</h2><form id="pf"><input type="hidden" name="id" value="'+esc(p.id||'')+'"><div class="row"><div class="field"><label>Voornaam</label><input name="voornaam" required value="'+esc(p.voornaam||'')+'"></div><div class="field"><label>Achternaam</label><input name="achternaam" value="'+esc(p.achternaam||'')+'"></div></div><div class="row"><div class="field"><label>Rol</label><select name="rol">'+['Medewerker','Planner','Hoofd techniek + Planner'].map(function(x){return'<option'+(p.rol===x?' selected':'')+'>'+x+'</option>'}).join('')+'</select></div><div class="field"><label>Schaal</label><input type="number" name="schaal" value="'+esc(p.schaal||8)+'"></div></div><div class="row"><div class="field"><label>Functietitel (alleen weergave; de rechten volgen de rol)</label><input name="functietitel" maxlength="80" value="'+esc(p.functietitel||'')+'"></div>'+(p.id?'<div class="field"><label>Freelancer vanaf (jjjj-mm-dd, leeg = niet)</label><input name="freelancerVanaf" placeholder="2026-12-10" value="'+esc(p.freelancerVanaf||'')+'"></div>':'')+'</div>'+'<div class="field"><label><input type="checkbox" id="pgeenrk"'+(p.geenAfasReiskosten==='ja'?' checked':'')+'> <b>Andere reiskostenregeling (geen reisdagen in AFAS)</b></label><span class="tiny">Aanvinken als deze medewerker een andere regeling voor reiskosten heeft. In de AFAS-hulp staan dan geen reisdagen woon-werk meer. Dienstreizen, overwerkritten, parkeerkosten en reistijd blijven wel zichtbaar, net als ORT, overwerk en tijd voor tijd.</span></div>'+(function(){var hist='';if(p.contracten&&p.contracten.length){hist='<p class="tiny" style="margin-top:10px"><b>Contractgeschiedenis</b></p><div class="table-wrap"><table class="data"><thead><tr><th>Vanaf</th><th>Uren</th><th>Toelichting</th></tr></thead><tbody>'+p.contracten.slice().sort(function(a,b){return String(a.geldigVanaf).localeCompare(String(b.geldigVanaf))}).map(function(c){return'<tr><td>'+esc(String(c.geldigVanaf||'').split('-').reverse().join('-'))+'</td><td>'+String(c.urenWeek).replace('.',',')+' u/w</td><td class="tiny">'+esc(c.toelichting||'')+'</td></tr>'}).join('')+'</tbody></table></div>';}else if(p.id){hist='<div class="banner warn">Nog geen contractregel. Geen terugval op 36 uur. Voeg hieronder een regel toe met ingangsdatum.</div>';}return hist;})()+(p.id?'':'<div class="row"><div class="field"><label>Contracturen p/w</label><input type="number" step="0.1" min="0" name="contractUrenWeek" required></div><div class="field"><label>Geldig vanaf (jjjj-mm-dd)</label><input name="geldigVanaf" placeholder="2026-01-01" required></div></div>')+'<div class="row"><div class="field"><label>E-mail (optioneel, vult de medewerker zelf in)</label><input name="email" type="email" value="'+esc(p.email||'')+'"></div><div class="field"><label>Telefoon</label><input name="telefoon" value="'+esc(p.telefoon||'')+'"></div></div><div class="actions"><button class="btn">Opslaan</button>'+(p.id?'<button type="button" class="btn ghost" id="preis">Adres, telefoon & reis</button>':'')+'</div></form>'+(p.id?'<div style="margin-top:14px"><h3 style="margin:0 0 8px;font-size:14px">Nieuwe contractregel</h3><p class="tiny">Voegt een regel toe vanaf de ingangsdatum. Eerdere regels blijven staan (alleen toevoegen).</p><div class="row"><div class="field"><label>Uren per week</label><input type="number" step="0.1" min="0" id="nc-uren"></div><div class="field"><label>Geldig vanaf (jjjj-mm-dd)</label><input id="nc-vanaf" placeholder="2026-01-01"></div></div><div class="field"><label>Toelichting (optioneel)</label><input id="nc-toel"></div><button type="button" class="btn ghost" id="nc-save">Regel toevoegen</button></div>':'') ,function(m){var pr=$('#preis',m);if(pr)pr.onclick=function(){reisModal(p.id)};var ns=$('#nc-save',m);if(ns)ns.onclick=function(){API('saveContract',{persoonId:p.id,urenWeek:$('#nc-uren',m).value,geldigVanaf:$('#nc-vanaf',m).value,toelichting:$('#nc-toel',m).value}).then(function(){closeModal();toast('Contractregel toegevoegd');refresh()}).catch(fail)};$('#pf',m).onsubmit=function(e){e.preventDefault();var po=formObj(e.target);var rk=$('#pgeenrk',m);if(rk)po.geenAfasReiskosten=rk.checked?'ja':'';(po.id?persoonAchtergrond(po,m):API('savePersoon',po).then(function(r){refresh();if(r.inviteUrl)modal('<h2>Uitnodiging</h2><p>Stuur deze link naar '+esc(r.persoon.voornaam)+'. Bij de eerste keer kiest die zelf e-mailadres en wachtwoord. 21 dagen geldig.</p><p>'+copyBtn(r.inviteUrl)+'</p>',wireCopy);else{closeModal();toast('Opgeslagen')}}).catch(fail))}})}
var bnp=$('#np',el);if(bnp)bnp.onclick=function(){pm()};
function lm(p){p=p||{};modal('<h2>'+(p.id?'Alleen-lezen account bewerken':'Alleen-lezen account toevoegen')+'</h2><p class="tiny">Dit account ziet alleen het scherm <b>AFAS-controle</b> en het <b>Jaaroverzicht</b> (uren en toeslagen). Het kan niets wijzigen en ziet geen instellingen of persoonsgegevens.</p><form id="lf2"><input type="hidden" name="id" value="'+esc(p.id||'')+'"><input type="hidden" name="rol" value="Alleen lezen"><div class="row"><div class="field"><label>Naam (voornaam)</label><input name="voornaam" required value="'+esc(p.voornaam||'')+'"></div><div class="field"><label>E-mailadres</label><input name="email" type="email" required value="'+esc(p.email||'')+'"></div></div><div class="actions"><button class="btn">Opslaan</button></div></form>',function(m){$('#lf2',m).onsubmit=function(e){e.preventDefault();var o=formObj(e.target);if(!o.id)delete o.id;API('savePersoon',o).then(function(r){refresh();if(r.inviteUrl)modal('<h2>Uitnodiging</h2><p>Stuur deze link naar '+esc(r.persoon.voornaam)+'. Bij de eerste keer kiest die zelf een wachtwoord. 21 dagen geldig.</p><p>'+copyBtn(r.inviteUrl)+'</p>',wireCopy);else{closeModal();toast('Opgeslagen')}}).catch(fail)}})}
var bnl=$('#nl',el);if(bnl)bnl.onclick=function(){lm()};
el.querySelectorAll('[data-pe]').forEach(function(x){x.onclick=function(){var pp=r.items.filter(function(p){return p.id===x.dataset.pe})[0];if(pp&&pp.lezer)lm(pp);else pm(pp)}});
el.querySelectorAll('[data-pi]').forEach(function(x){x.onclick=function(){API('nieuwInvite',{id:x.dataset.pi}).then(function(r2){modal('<h2>Nieuwe uitnodiging</h2><p>'+copyBtn(r2.inviteUrl)+'</p>',wireCopy)}).catch(fail)}});
el.querySelectorAll('[data-pr]').forEach(function(x){x.onclick=function(){API('adminReset',{id:x.dataset.pr}).then(function(r2){toast('Resetmail verstuurd')}).catch(fail)}});
el.querySelectorAll('[data-pb]').forEach(function(x){x.onclick=function(){act('blokkeer',{id:x.dataset.pb,status:x.dataset.st},'Bijgewerkt').then(function(){render()})}});
}).catch(fail);
};
BEH.freelancers=function(el){
var fl=S.boot.freelancers;
el.innerHTML='<div class="actions" style="margin-top:0"><button class="btn" id="nf">+ Freelancer</button></div><div class="table-wrap"><table class="data"><thead><tr><th>Naam</th><th>Functie</th><th>Telefoon</th><th>E-mail</th><th>Notitie</th><th></th></tr></thead><tbody>'+fl.map(function(f){return'<tr><td><b>'+esc(f.voornaam)+'</b></td><td>'+esc(f.functie)+'</td><td><a href="tel:'+esc(String(f.telefoon).replace(/[^0-9+]/g,''))+'">'+esc(f.telefoon)+'</a></td><td>'+esc(f.email)+'</td><td class="tiny">'+esc(f.notitie)+'</td><td><button class="btn ghost small" data-fe="'+esc(f.id)+'">Bewerk</button></td></tr>'}).join('')+'</tbody></table></div><p class="tiny">Freelancers krijgen geen inlog. Ze staan wel op het rooster en het dagstartscherm.</p>';
function fm(f){f=f||{};modal('<h2>Freelancer</h2><form id="ff"><input type="hidden" name="id" value="'+esc(f.id||'')+'"><div class="row"><div class="field"><label>Naam</label><input name="voornaam" required value="'+esc(f.voornaam||'')+'"></div><div class="field"><label>Functie</label><input name="functie" value="'+esc(f.functie||'')+'"></div></div><div class="row"><div class="field"><label>Telefoon</label><input name="telefoon" value="'+esc(f.telefoon||'')+'"></div><div class="field"><label>E-mail</label><input name="email" value="'+esc(f.email||'')+'"></div></div><div class="field"><label>Notitie</label><input name="notitie" value="'+esc(f.notitie||'')+'"></div><div class="field"><label>Status</label><select name="status"><option>actief</option><option'+(f.status==='inactief'?' selected':'')+'>inactief</option></select></div><button class="btn">Opslaan</button></form>',function(m){$('#ff',m).onsubmit=function(e){e.preventDefault();act('saveFreelancer',formObj(e.target),'Opgeslagen').then(function(){closeModal();render()})}})}
$('#nf').onclick=function(){fm()};el.querySelectorAll('[data-fe]').forEach(function(x){x.onclick=function(){fm(fl.filter(function(f){return f.id===x.dataset.fe})[0])}});
};
BEH.locaties=function(el){
var b=S.boot;
var official=['Theaterzaal','Jachtweide','Sociëteitszaal','Zolderkamer','Het Kwartet','Commissiekamer','Foyer','Kantoor'];
var locs=uniekLoc(b.locaties).slice().sort(function(a,c){var ia=official.indexOf(a.naam),ic=official.indexOf(c.naam);if(ia<0)ia=100;if(ic<0)ic=100;if(ia!==ic)return ia-ic;return String(a.naam||'').localeCompare(String(c.naam||''),'nl')});
el.innerHTML='<div class="grid grid-2"><div class="card"><h2>Locaties</h2><p class="tiny">In huis: Theaterzaal, Jachtweide, Sociëteitszaal, Zolderkamer, Het Kwartet, Commissiekamer, Foyer en Kantoor. Tijdelijke of externe locaties kun je hieronder toevoegen.</p>'+locs.map(function(l){return'<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><div><b>'+esc(l.naam)+'</b> <span class="pill">'+esc(l.soort)+'</span>'+(locatieActief(l)?'':' <span class="pill warn">niet actief</span>')+'<div class="tiny">'+esc(l.adres)+'</div></div></div>'}).join('')+'<form id="lf" style="margin-top:10px"><div class="row"><div class="field"><label>Naam</label><input name="naam" required></div><div class="field"><label>Soort</label><select name="soort"><option value="vast">vast</option><option value="tijdelijk">tijdelijk / extern</option></select></div></div><div class="field"><label>Adres</label><input name="adres"></div><button class="btn small">Toevoegen</button></form></div>'+
'<div class="card"><h2>Theater gesloten</h2><p class="tiny">In deze periodes worden geen diensten voorgesteld. Zichtbaar voor iedereen.</p>'+b.sluitingen.map(function(s){return'<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><div><b>'+esc(s.naam)+'</b><div class="tiny">'+shortDate(s.van)+' t/m '+shortDate(s.tot)+'</div></div>'+(b.rechten.hoofd?'<button class="btn ghost small" data-sd="'+esc(s.id)+'">Verwijder</button>':'')+'</div>'}).join('')+(b.rechten.hoofd?'<form id="sf" style="margin-top:10px"><div class="field"><label>Naam</label><input name="naam" required placeholder="Zomersluiting"></div><div class="row"><div class="field"><label>Van</label><input type="date" name="van" required></div><div class="field"><label>Tot en met</label><input type="date" name="tot" required></div></div><button class="btn small">Toevoegen</button></form>':'')+'</div></div>';
$('#lf').onsubmit=function(e){e.preventDefault();act('saveLocatie',formObj(e.target),'Locatie toegevoegd').then(function(){render()})};
var sf=$('#sf');if(sf)sf.onsubmit=function(e){e.preventDefault();act('saveSluiting',formObj(e.target),'Sluiting toegevoegd').then(function(){render()})};
el.querySelectorAll('[data-sd]').forEach(function(x){x.onclick=function(){act('saveSluiting',{id:x.dataset.sd,verwijder:true}).then(function(){render()})}});
(function(){var zk=document.createElement('div');zk.className='card';zk.id='zomer-kaart';zk.style.gridColumn='1 / -1';zk.innerHTML='<h2>Zomersluiting (vakantie en tijd voor tijd)</h2><div id="zomer-inhoud"><p class="tiny">Laden…</p></div>';el.appendChild(zk);laadDeel('beheerx').then(function(){window.PP_ZOMER_KAART(zk)}).catch(function(){});})();
};
BEH.onderhoud=function(el,L){
var ap=(L.bijlagen||S.boot.bijlagen||[]).filter(function(b){return b.soort==='apparatuur'});
var apHtml='<div class="card" style="margin-bottom:16px"><h2>Apparatuur (instellingen)</h2><p class="tiny">Iedereen kan de bestanden openen. Alleen Mark kan een bestand overschrijven.</p>'+(ap.length?ap.map(function(b){return'<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><div>'+bijlageLink(b)+(b.notitie?'<div class="tiny">'+esc(b.notitie)+'</div>':'')+'</div></div>'}).join(''):'<p class="muted">Geen apparatuur-bestanden.</p>')+'</div>';
el.innerHTML=apHtml+'<div class="table-wrap"><table class="data"><thead><tr><th>Object</th><th>Soort</th><th>Laatste</th><th>Volgende</th><th>Status</th><th></th></tr></thead><tbody>'+L.onderhoud.map(function(o){var due=o.volgendeKeuring&&o.volgendeKeuring<=ymd(add(pd(today()),45));return'<tr><td><b>'+esc(o.object)+'</b><div class="tiny">'+esc(o.notitie)+'</div></td><td>'+esc(o.soort)+'</td><td>'+esc(String(o.laatsteKeuring).split('-').reverse().join('-'))+'</td><td>'+esc(String(o.volgendeKeuring).split('-').reverse().join('-'))+'</td><td><span class="pill '+(due?'warn':'ok')+'">'+(due?'binnenkort':esc(o.status))+'</span></td><td><button class="btn ghost small" data-oe="'+esc(o.id)+'">Bewerk</button></td></tr>'}).join('')+'</tbody></table></div><div class="actions"><button class="btn" id="no">+ Keuring / onderhoud</button></div>';
function om(o){o=o||{};modal('<h2>Onderhoud / keuring</h2><form id="of"><input type="hidden" name="id" value="'+esc(o.id||'')+'"><div class="field"><label>Object</label><input name="object" required value="'+esc(o.object||'')+'" placeholder="NEN 3140, trekkenwand…"></div><div class="row"><div class="field"><label>Soort</label><select name="soort"><option>keuring</option><option'+(o.soort==='onderhoud'?' selected':'')+'>onderhoud</option></select></div><div class="field"><label>Interval (mnd)</label><input type="number" name="intervalMaanden" value="'+esc(o.intervalMaanden||12)+'"></div></div><div class="row"><div class="field"><label>Laatste</label><input type="date" name="laatsteKeuring" value="'+esc(o.laatsteKeuring||'')+'"></div><div class="field"><label>Volgende</label><input type="date" name="volgendeKeuring" value="'+esc(o.volgendeKeuring||'')+'"></div></div><div class="field"><label>Status</label><select name="status">'+['gepland','binnenkort','gereed','afgekeurd'].map(function(s){return'<option'+(o.status===s?' selected':'')+'>'+s+'</option>'}).join('')+'</select></div><div class="field"><label>Notitie</label><input name="notitie" value="'+esc(o.notitie||'')+'"></div><button class="btn">Opslaan</button></form>',function(m){$('#of',m).onsubmit=function(e){e.preventDefault();act('saveOnderhoud',formObj(e.target),'Opgeslagen').then(function(){closeModal();render()})}})}
$('#no').onclick=function(){om()};el.querySelectorAll('[data-oe]').forEach(function(x){x.onclick=function(){om(L.onderhoud.filter(function(o){return o.id===x.dataset.oe})[0])}});
};
BEH.roosters=function(el,L){bexDeel(el,'roosters',L)};
BEH.maanduren=function(el,L){bexDeel(el,'maanduren',L)}; // v1.48.52: staat in het lazy deel beheerx (BeheerExtra.html)
BEH.overzichten=function(el,L){
S.ovM=S.ovM||today().slice(0,7);var r=maandRange(S.ovM);
el.innerHTML='<div class="row"><div class="field" style="max-width:220px"><label>Maand</label>'+periodeKeuzeHtml({id:'om',value:S.ovM,label:'Maand'})+'</div><div class="field" style="justify-content:flex-end;max-width:280px"><label>&nbsp;</label><button class="btn ghost" id="ex">Export voor leidinggevende (CSV)</button></div></div>'+(S.boot.afasTeam?'<div class="grid" style="margin:12px 0">'+afasTeamKaart()+'</div>':'')+'<div id="oc">'+laadSkelet()+'</div><h2 style="margin-top:20px">Evaluaties</h2><div>'+(L.appbeheerder?abMelding():L.evaluaties.length?L.evaluaties.map(function(e){return'<div class="card" style="margin-bottom:6px"><b>'+esc(persoonNaam(e.persoonId))+'</b> · '+(e.cijfer?esc(e.cijfer)+'/5':'')+'<div class="tiny">+ '+esc(e.pluspunten)+' · − '+esc(e.minpunten)+' · tip: '+esc(e.verbetering)+'</div></div>'}).join(''):'<p class="muted">Nog geen evaluaties.</p>')+'</div>';
wireAfasTeam(el);laadAfasTeam(el);if(!isAB())wirePeriodeKeuze('om',function(v){S.ovM=v;render()});
if(isAB()){$('#oc').innerHTML='<div class="card"><h2>Uren per medewerker</h2>'+abMelding()+'</div>';var ev=(L&&L.evaluaties)||[];}else viaMem('ovz|'+r[0]+'|'+r[1],'overzichtUren',{van:r[0],tot:r[1]},function(o){if(!$('#oc'))return;$('#oc').innerHTML='<div class="table-wrap"><table class="data"><thead><tr><th>Naam</th><th>Schaal</th><th>Gewerkt</th><th>Contract</th><th>Verschil</th><th>ORT 20/40/75/100</th><th>Overwerk</th><th>Overwerk 25/50/75/100</th><th>TvT-saldo</th></tr></thead><tbody>'+o.rijen.map(function(x){return'<tr><td><b>'+esc(x.voornaam)+'</b></td><td>'+esc(x.schaal)+'</td><td>'+x.uren.toFixed(2)+'</td><td>'+x.contract.toFixed(1)+'</td><td><span class="pill '+(x.verschil>0?'warn':'')+'">'+(x.verschil>0?'+':'')+x.verschil.toFixed(1)+'</span></td><td class="tiny">'+[x.ort20,x.ort40,x.ort75,x.ort100].map(function(v){return v.toFixed(1)}).join(' / ')+'</td><td>'+x.overwerk.toFixed(2)+'</td><td class="tiny">'+[x.ow25,x.ow50,x.ow75,x.ow100].map(function(v){return Number(v||0).toFixed(1)}).join(' / ')+'</td><td>'+x.tvtSaldo.toFixed(2)+'</td></tr>'}).join('')+'</tbody></table></div><p class="tiny">Contracturen naar rato van de periode. Gewerkt telt ingevulde uren; zonder invoer telt de geplande dienst.</p>'});
$('#ex').onclick=function(){API('exportLeidinggevende',{van:r[0],tot:r[1]}).then(function(x){download(x.bestandnaam,x.csv,'text/csv')}).catch(fail)};
};
function download(name,text,type){var b=new Blob([type==='text/csv'?'\ufeff'+text:text],{type:type||'application/octet-stream'});var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)}
BEH.backup=function(el,L){bexDeel(el,'backup',L)};
function abR(){return (S.boot&&S.boot.appbeheerderRechten)||{}}
function abTotTekst(r){if(!r)return'';if(r.duur==='permanent')return'permanent';if(!r.tot)return'';var d=new Date(r.tot);if(isNaN(d))return'';var dl=['zo','ma','di','wo','do','vr','za'][d.getDay()],mn=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'][d.getMonth()];return dl+' '+d.getDate()+' '+mn+' '+d.getFullYear()+' '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
function extraRechtenBanner(){var r=abR();if(!r.verhoogd)return'';return '<div class="banner info" id="xr-banner" style="margin:0;border-radius:0"><b>Extra rechten actief (door '+esc(r.doorNaam||'hoofd techniek')+')</b> '+(r.duur==='permanent'?'permanent':('tot '+esc(abTotTekst(r))))+'.</div>'}
BEH.instellingen=function(el,L){lijstenDeel(el,'instellingen',L)};
function laIsoMa(ymdStr){var d=pd(ymdStr);var dow=(d.getDay()+6)%7;return ymd(add(d,-dow))}
function laBereik(L){
if(L.modus==='week'){var ma=laIsoMa(L.datum||today());return{van:ma,tot:ymd(add(pd(ma),6))}}
if(L.modus==='eigen'){return{van:L.van||today(),tot:L.tot||today()}}
var ym=isYm(L.maand)?L.maand:today().slice(0,7);var y=+ym.slice(0,4),m=+ym.slice(5,7);
var laatste=new Date(y,m,0).getDate();return{van:ym+'-01',tot:ym+'-'+pad(laatste)};
}
function laNl(s){var q=String(s||'').split('-');return q.length>=3?q[2]+'-'+q[1]+'-'+q[0]:String(s||'')}
function laAfgevinkt(x){var o=String(x.ingevoerdOp||'');if(!o)return 'datum niet vastgelegd';var dt=laNl(o.slice(0,10));return dt+(o.length>=16?' '+o.slice(11,16):'')}
function laU(n){return Number(n||0).toFixed(2).replace('.',',')}
function laCsv(r){
function c(v){v=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(v)&&!/^-?\d+([.,]\d+)?$/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}
var rows=[['Medewerker','Datum','Soort','AFAS-formulier','Van','Tot','Uren','Bij/af','Percentage','Geroosterd','Gewerkt','Voorstelling','Afgevinkt in AFAS op','Reden / regel'].map(c).join(';')];
(r.perPersoon||[]).forEach(function(pp){(pp.regels||[]).forEach(function(x){
var b=x.bron||{};
rows.push([pp.voornaam,laNl(x.datum),x.soort,x.formulier,x.startTijd,x.eindTijd,String(x.uren).replace('.',','),x.teken<0?'af':'bij',x.percentage,b.geroosterd||'',b.gewerkt||'',b.voorstelling||'',x.ingevoerd?laAfgevinkt(x):'niet afgevinkt',(x.reden||[]).join(' | ')].map(c).join(';'));
});(pp.notities||[]).forEach(function(n){rows.push([pp.voornaam,laNl(n.datum),'Niet naar AFAS: '+n.soort,'','','','','','','','','',n.tekst].map(c).join(';'))})});
return rows.join('\r\n');
}
var AFVINK_VIEW=VIEWS.lijsten;
VIEWS.lijsten=function(pg){
pg.innerHTML='<div class="weekbar"><div><h1>Technische lijsten</h1><p class="lede">Riders en technische lijsten van de voorstellingen (30 dagen terug tot 90 dagen vooruit). Klik op een bestand om het te openen.</p></div></div><div id="tl-uit"><p class="muted">Laden…</p></div>';
var lab={rider:'Technische lijst',kaplijst:'Kaplijst',document:'Document',apparatuur:'Apparatuur'};
viaMem('tl','getTechnischeLijsten',{},function(r){var el=$('#tl-uit',pg);if(!el)return;
el.innerHTML=(r.items||[]).length?'<div class="table-wrap"><table class="data"><thead><tr><th>Datum</th><th>Voorstelling</th><th>Soort</th><th>Bestand</th></tr></thead><tbody>'+r.items.map(function(x){return '<tr><td>'+esc(String(x.datum||'').split('-').reverse().join('-'))+'</td><td>'+esc(x.titel||'')+'</td><td>'+esc(lab[x.soort]||x.soort)+'</td><td><a href="#" data-bijlage-open="'+esc(x.id)+'">'+esc(x.naam)+'</a></td></tr>'}).join('')+'</tbody></table></div>':'<p class="muted">Geen technische lijsten in deze periode.</p>';
});
};
(function(){var TECH_VIEW=VIEWS.lijsten;VIEWS.lijsten=function(pg){return (S.boot&&S.boot.lezer?TECH_VIEW:AFVINK_VIEW)(pg)}})();
VIEWS.leesafas=function(pg){
var b=S.boot;var L=S.la=S.la||{pers:'iedereen',modus:'maand',maand:today().slice(0,7),datum:today(),van:'',tot:''};if(b.lezer)L.alles=false;
var bereik=laBereik(L);
var persOpts='<option value="iedereen"'+(L.pers==='iedereen'?' selected':'')+'>Iedereen</option>'+optsPersonen(L.pers);
pg.innerHTML='<div class="weekbar no-print"><div><h1>AFAS-controle</h1><p class="lede">Waar komt elke regel in AFAS vandaan? Alleen lezen: de uren en toeslagen die in AFAS zijn ingevoerd, per AFAS-regel met de bron en de reden.</p></div></div>'+
'<div class="card no-print la-controls"><div class="row">'+
'<div class="field"><label>Medewerker</label><select id="la-p">'+persOpts+'</select></div>'+
'<div class="field"><label>Periode</label><select id="la-m"><option value="week"'+(L.modus==='week'?' selected':'')+'>Week</option><option value="maand"'+(L.modus==='maand'?' selected':'')+'>Maand (AFAS-periode)</option><option value="eigen"'+(L.modus==='eigen'?' selected':'')+'>Eigen periode</option></select></div>'+
(L.modus==='week'?'<div class="field"><label>Een dag in de week</label><input type="date" id="la-d" value="'+esc(L.datum||today())+'"></div>':'')+
(L.modus==='maand'?'<div class="field"><label>Maand</label>'+periodeKeuzeHtml({id:'la-ym',value:L.maand,terug:18,label:'AFAS-periode'})+'</div>':'')+
(L.modus==='eigen'?'<div class="field"><label>Van</label><input type="date" id="la-v" value="'+esc(L.van||bereik.van)+'"></div><div class="field"><label>Tot en met</label><input type="date" id="la-t" value="'+esc(L.tot||bereik.tot)+'"></div>':'')+
'</div>'+(b.lezer?'':'<label class="la-toggle"><input type="checkbox" id="la-alles"'+(L.alles?' checked':'')+'> Toon ook regels die nog niet in AFAS zijn ingevoerd (alleen voor Hoofd en Planner)</label>')+'<div class="actions" style="margin-top:6px"><button class="btn ghost" id="la-print" type="button">Afdrukken</button> <button class="btn ghost" id="la-csv" type="button">Download CSV</button></div></div>'+
'<div id="la-out">'+laadSkelet()+'</div>';
$('#la-p').onchange=function(e){L.pers=e.target.value;render()};
$('#la-m').onchange=function(e){L.modus=e.target.value;if(L.modus==='eigen'&&!L.van){L.van=bereik.van;L.tot=bereik.tot}render()};
var d=$('#la-d');if(d)d.onchange=function(e){if(e.target.value){L.datum=e.target.value;render()}};
var al=$('#la-alles');if(al)al.onchange=function(e){L.alles=!!e.target.checked;render()};
if($('#la-ym'))wirePeriodeKeuze('la-ym',function(v){L.maand=v;render()});
var v1=$('#la-v'),t1=$('#la-t');if(v1)v1.onchange=function(e){L.van=e.target.value;if(L.tot&&L.tot<L.van)L.tot=L.van;render()};if(t1)t1.onchange=function(e){L.tot=e.target.value;render()};
var last=null;
$('#la-print').onclick=function(){window.print()};
$('#la-csv').onclick=function(){if(!last)return toast('Nog geen gegevens');download('afas-controle_'+last.van+'_'+last.tot+'.csv',laCsv(last),'text/csv')};
viaMem('la|'+L.pers+'|'+bereik.van+'|'+bereik.tot+'|'+(L.alles?'alles':'afgevinkt'),'getLeesAfas',{persoonId:L.pers,van:bereik.van,tot:bereik.tot,ookNietIngevoerd:!!L.alles},function(r){
var out=$('#la-out');if(!out)return;last=r;
function bronHtml(x){
var bz=x.bron||{},delen=[];
if(bz.voorstelling)delen.push('<span><b>Voorstelling</b> '+esc(bz.voorstelling)+'</span>');
if(bz.geroosterd!=null&&typeof bz.geroosterd==='string'&&bz.geroosterd)delen.push('<span><b>Geroosterd blok</b> '+esc(bz.geroosterd)+(bz.geroosterdUren!=null?' ('+laU(bz.geroosterdUren)+' u)':'')+'</span>');
if(bz.gewerkt)delen.push('<span><b>Gewerkte tijd</b> '+esc(bz.gewerkt)+(bz.gewerktUren!=null?' ('+laU(bz.gewerktUren)+' u)':'')+'</span>');
if(bz.week&&!bz.voorstelling)delen.push('<span><b>Periode</b> '+esc(bz.week)+'</span>');
if(bz.contract!=null&&bz.contract!=='')delen.push('<span><b>Contract</b> '+laU(bz.contract)+' u/w</span>');
if(typeof bz.geroosterd==='number')delen.push('<span><b>Geroosterd</b> '+laU(bz.geroosterd)+' u</span>');
if(bz.afwezig)delen.push('<span><b>Afwezig/feestdag</b> '+laU(bz.afwezig)+' u'+((bz.afwezigDagen||[]).length?' ('+esc(bz.afwezigDagen.join(', '))+')':'')+'</span>');
return delen.join('');
}
function regelHtml(x){
var kl={ort:'ort',overwerk_toelage:'ow',overwerk_geld:'ow',tvt_overwerk:'ow'}[x.type]||'tvt';
return '<article class="la-regel la-'+kl+'" data-la-sl="'+esc(x.sleutel)+'"><header><div><span class="la-datum">'+esc(laNl(x.datum))+'</span> <b class="la-soort">'+esc(x.soort)+'</b></div><div class="la-uren"><b>'+(x.teken<0?'−':'+')+laU(x.uren)+' u</b>'+(x.percentage?' <span class="pill">'+esc(x.percentage)+'</span>':'')+'</div></header>'+
'<div class="la-tijd tiny">'+(x.startTijd?esc(x.startdatum)+' '+esc(x.startTijd)+' – '+esc(x.eindTijd):'AFAS-formulier: '+esc(x.formulier))+(x.startTijd?' · '+esc(x.formulier):'')+'</div>'+
'<div class="la-bron">'+bronHtml(x)+'</div>'+'<div class="la-vink tiny">'+(x.ingevoerd?'✓ Afgevinkt in AFAS op <b>'+esc(laAfgevinkt(x))+'</b>':'<span class="pill warn">nog niet in AFAS ingevoerd</span>')+'</div>'+
oorzaakHtml(x.oorzaak)+'<ul class="la-reden">'+(x.reden||[]).map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul>'+(x.waarschuwing?'<div class="banner warn">'+esc(x.waarschuwing)+'</div>':'')+'</article>';
}
var head='<p class="la-kop"><b>Periode</b> '+esc(laNl(r.van))+' t/m '+esc(laNl(r.tot))+' · '+esc(r.methode.tekst)+'</p>';
var secties=(r.perPersoon||[]).map(function(pp){
var t=pp.totalen||{};
return '<section class="la-persoon"><h2>'+esc(pp.voornaam)+'</h2><p class="tiny">ORT '+laU(t.ort)+' u · overwerk '+laU(t.overwerk)+' u · TvT bijschrijven '+laU(t.tvtBij)+' u · TvT opnemen '+laU(t.tvtAf)+' u</p>'+oorzaakTellingHtml(pp.oorzaakTelling)+(pp.verrekening?verrekeningHtml(pp.verrekening,{lees:true}):'')+
((pp.regels||[]).length?pp.regels.map(regelHtml).join(''):'<p class="muted">'+(r.alleenAfgevinkt?'Geen ingevoerde AFAS-regels in deze periode.':'Geen AFAS-regels in deze periode.')+'</p>')+
(!r.alleenAfgevinkt||!pp.nietIngevoerdAantal?'':'<p class="tiny">'+pp.nietIngevoerdAantal+' regel(s) nog niet in AFAS ingevoerd; zet \u201cToon ook regels die nog niet in AFAS zijn ingevoerd\u201d aan om ze te zien.</p>')+
((pp.notities||[]).length?'<h3 class="la-niet">Niet naar AFAS'+(r.alleenAfgevinkt?' (bij ingevoerde weken)':'')+'</h3>'+pp.notities.map(function(n){return '<div class="la-notitie"><b>'+esc(laNl(n.datum))+'</b> '+esc(n.tekst)+'</div>'}).join(''):'')+'</section>';
}).join('');
out.innerHTML=head+((r.perPersoon||[]).length>1?oorzaakTellingHtml(r.oorzaakTelling):'')+(secties||'<p class="muted">'+(r.alleenAfgevinkt?'Geen ingevoerde AFAS-regels in deze periode.':'Geen AFAS-regels in deze periode.')+'</p>')+'<p class="tiny la-voet">'+esc(r.opmerking||'')+' Gegenereerd '+esc(String(r.gegenereerd||'').replace('T',' ').slice(0,16))+'.</p>';
(r.perPersoon||[]).forEach(function(pp){var sec=out.querySelectorAll('.la-persoon');sec.forEach(function(el){if(el.querySelector('h2')&&el.querySelector('h2').textContent===pp.voornaam)wuKoppelRegels(el,pp.regels,pp.persoonId,pp.voornaam,!b.lezer)})});
});
};
function wuMaandag(ymd){var p=String(ymd||today()).split('-').map(Number);var d=new Date(p[0],p[1]-1,p[2]);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function wuPlus(ymd,n){var p=String(ymd).split('-').map(Number);var d=new Date(p[0],p[1]-1,p[2]+n);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function wuWeeknr(ymd){var p=String(ymd).split('-').map(Number);var d=new Date(p[0],p[1]-1,p[2]);d.setDate(d.getDate()+3-((d.getDay()+6)%7));var w1=new Date(d.getFullYear(),0,4);return 1+Math.round(((d-w1)/864e5-3+((w1.getDay()+6)%7))/7)}
function wuU(n){return Number(n||0).toFixed(2).replace('.',',')}
function wuNl(ymd){return String(ymd||'').split('-').reverse().join('-')}
function wuWekenInMaand(ym){var p=ym.split('-').map(Number);var eerste=ym+'-01';var laatste=new Date(p[0],p[1],0);var l=laatste.getFullYear()+'-'+pad(laatste.getMonth()+1)+'-'+pad(laatste.getDate());var w=wuMaandag(eerste),uit=[];while(w<=l){uit.push(w);w=wuPlus(w,7)}return uit}
function openWeekuitleg(persoonId,datum,sleutel){S.wu={pers:persoonId||S.boot.gebruiker.id,week:wuMaandag(datum),dag:datum||'',sleutel:sleutel||'',terug:S.view==='weekuitleg'?((S.wu&&S.wu.terug)||'uren'):S.view};S.view='weekuitleg';render()}
var WU_KLEUR={geroosterd:'wu-ger',ort:'wu-ort',overwerk:'wu-ow',pauze:'wu-pz',gemist:'wu-gm',verschoven:'wu-vs',pauzewerk:'wu-pw',gewerkt:'wu-gw'};
function wuLegenda(){return '<div class="wu-legenda tiny">'+[['wu-ger','Geroosterd'],['wu-ort','ORT'],['wu-ow','Overwerk'],['wu-pz','Pauze'],['wu-gm','Gemist, telt als gewerkt'],['wu-gm eigen','Gemist, eigen verzoek'],['wu-vs','Verschoven pauze'],['wu-pw','Gewerkt in geplande pauze']].map(function(x){return '<span><i class="wu-sw '+x[0]+'"></i>'+x[1]+'</span>'}).join('')+'</div>'}
function wuBalk(d){
var sg=d.segmenten||[];if(!sg.length)return '<div class="tiny muted">Geen tijden.</div>';
var t0=new Date(sg[0].startIso).getTime(),t1=new Date(sg[sg.length-1].eindIso).getTime(),tot=Math.max(1,t1-t0);
return '<div class="wu-balk" role="img" aria-label="Tijdlijn '+esc(wuNl(d.datum))+'">'+sg.map(function(x){var a=new Date(x.startIso).getTime(),b=new Date(x.eindIso).getTime();
return '<span class="wu-seg '+(WU_KLEUR[x.soort]||'')+(x.eigen?' eigen':'')+'" style="left:'+((a-t0)/tot*100).toFixed(3)+'%;width:'+((b-a)/tot*100).toFixed(3)+'%" title="'+esc(x.start+'–'+x.eind+' '+x.label+(x.pct?' '+x.pct+'%':''))+'">'+(x.pct&&(b-a)/tot>0.09?x.pct+'%':'')+'</span>'}).join('')+
'</div><div class="wu-as tiny"><span>'+esc(sg[0].start)+'</span><span>'+esc(sg[sg.length-1].eind)+'</span></div>';
}
function wuMeldModal(ctx){
modal('<h2>Klopt dit niet?</h2><p class="tiny">'+esc(ctx.persoon||'')+' · '+esc(wuNl(ctx.datum))+' · '+esc(ctx.regelTekst||'')+'</p><p class="tiny">Je vraag komt bij het hoofd techniek in Beheer → Te beoordelen. Er gaat geen e-mail uit en er verandert niets aan je uren.</p><div class="field"><label for="wu-txt">Wat klopt er volgens jou niet?</label><textarea id="wu-txt" rows="4" maxlength="1000" placeholder="Bijvoorbeeld: ik ben om 23:30 gestopt, niet om 23:00."></textarea></div><div class="actions"><button class="btn" id="wu-send">Opslaan</button></div>',function(m){
$('#wu-send',m).onclick=function(){var t=$('#wu-txt',m).value.trim();if(!t)return toast('Schrijf kort wat er niet klopt');
API('meldUitlegVraag',{persoonId:ctx.persoonId,datum:ctx.datum,regelSleutel:ctx.sleutel||'',regelSoort:ctx.soort||'',regelTekst:ctx.regelTekst||'',tekst:t}).then(function(){closeModal();toast('Opgeslagen. Het hoofd techniek kijkt ernaar.')}).catch(fail)};
});
}
VIEWS.weekuitleg=function(pg){
var b=S.boot;var W=S.wu=S.wu||{pers:b.gebruiker.id,week:wuMaandag(today()),terug:b.lezer?'leesafas':'uren'};
pg.innerHTML='<div class="weekbar"><div><h1>Weekoverzicht · week '+wuWeeknr(W.week)+'</h1><p class="lede">'+esc(wuNl(W.week))+' t/m '+esc(wuNl(wuPlus(W.week,6)))+'. Per dag wat er geroosterd stond, wat je werkte en waarom er ORT, overwerk of tijd-voor-tijd uitkomt. Dezelfde berekening als de AFAS-hulp.</p></div><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn ghost small" id="wu-vorige">‹ Vorige week</button><button class="btn ghost small" id="wu-volgende">Volgende week ›</button>'+(b.lezer?'':'<button class="btn ghost small" id="wu-uren">Naar Uren ⏱</button>')+'</div></div><div id="wu-out" class="muted">'+laadSkelet()+'</div>';
if($('#wu-uren'))$('#wu-uren').onclick=function(){S.view='uren';render()};
$('#wu-vorige').onclick=function(){W.week=wuPlus(W.week,-7);W.dag='';W.sleutel='';render()};
$('#wu-volgende').onclick=function(){W.week=wuPlus(W.week,7);W.dag='';W.sleutel='';render()};
var call=b.lezer?['getLeesAfas',{weekuitleg:W.week,persoonId:W.pers}]:['getWeekuitleg',{persoonId:W.pers,week:W.week}];
viaMem('wu|'+W.pers+'|'+W.week,call[0],call[1],function(r){
var out=$('#wu-out');if(!out)return;out.className='';
var meld=!!r.meldbaar&&!b.lezer;
function knop(ctx){return meld?' <button class="btn ghost small wu-meld" data-wu-meld="'+esc(JSON.stringify(ctx))+'">Klopt dit niet?</button>':''}
var h='<p class="tiny"><b>'+esc(r.voornaam||'')+'</b> · overwerk per '+(r.methode==='week'?'ISO-week (art. 1.1)':'dag')+' · 3-uursregel '+esc(r.ortVrijstelling)+'</p>';
if(r.alleenLezen)h+='<div class="banner info">'+esc(r.lezerTekst)+'</div>';
h+=wuLegenda();
h+=(r.dagen||[]).length?r.dagen.map(function(d){
var ctx={persoonId:r.persoonId,persoon:r.voornaam,datum:d.datum,soort:'dag',regelTekst:'Dag '+wuNl(d.datum)+' gewerkt '+(d.gewerktTekst||'-')+' rooster '+(d.geplandTekst||'-')};
return '<section class="card wu-dag'+(W.dag===d.datum?' is-doel':'')+'" id="wu-d-'+esc(d.datum)+'"><header class="wu-kop"><div><b>'+esc(shortDate(d.datum))+'</b>'+(d.voorstelling?' · '+esc(d.voorstelling)+' '+verhuurPill(((b.rooster&&b.rooster.voorstellingen)||[]).filter(function(x){return x.titel===d.voorstelling})[0]):'')+'<div class="tiny">Rooster: '+esc(d.geplandTekst||'niet geroosterd')+' · gewerkt: '+esc(d.gewerktTekst||'-')+' ('+wuU(d.uren)+' u)'+(d.afwijkingVerzoek==='eigen'?' · afwijking op eigen verzoek':'')+'</div></div>'+knop(ctx)+'</header>'+wuBalk(d)+
'<ul class="wu-segs">'+d.segmenten.map(function(x){return '<li><i class="wu-sw '+(WU_KLEUR[x.soort]||'')+(x.eigen?' eigen':'')+'"></i><div><span class="wu-t">'+esc(x.start)+'–'+esc(x.eind)+'</span> <b>'+esc(x.label)+(x.pct?' '+x.pct+'%':'')+'</b> <span class="wu-u">'+wuU(x.uren)+' u</span><div class="tiny">'+esc(x.uitleg||'')+'</div></div></li>'}).join('')+'</ul>'+
(d.ortVrijgesteld?'<div class="banner info tiny">3-uursregel (art. 3.11 lid 4): deze week maar één keer onregelmatige uren van hooguit 3 uur ('+wuU(d.ortVrijgesteldUren)+' u), daarom geen ORT.</div>':'')+'</section>';
}).join(''):'<p class="muted">'+(r.alleenLezen?'Geen afgevinkte AFAS-regels in deze week.':'Geen uren in deze week.')+'</p>';
if(r.som){h+='<section class="card wu-som"><h2>De week bij elkaar</h2><ul>'+r.som.zinnen.map(function(z){return '<li>'+esc(z)+'</li>'}).join('')+'</ul>'+knop({persoonId:r.persoonId,persoon:r.voornaam,datum:r.van,soort:'week',regelTekst:'Weeksom week '+wuWeeknr(r.van)+': '+r.som.tvt})+'</section>'}
h+='<section class="card wu-afas"><h2>Wat er in AFAS hoort</h2><p class="tiny">Precies dezelfde regels als in de AFAS-hulp'+(r.alleenLezen?' (alleen de afgevinkte)':'')+'.</p>'+((r.regels||[]).length?r.regels.map(function(x){
return '<article class="la-regel la-'+({ort:'ort',overwerk_toelage:'ow',overwerk_geld:'ow',tvt_overwerk:'ow'}[x.type]||'tvt')+(W.sleutel===x.sleutel?' is-doel':'')+'" data-wu-sl="'+esc(x.sleutel)+'"><header><div><span class="la-datum">'+esc(wuNl(x.datum))+'</span> <b class="la-soort">'+esc(x.soort)+'</b></div><div class="la-uren"><b>'+(x.teken<0?'−':'+')+wuU(x.uren)+' u</b>'+(x.percentage?' <span class="pill">'+esc(x.percentage)+'</span>':'')+'</div></header><div class="tiny">'+esc(x.formulier||'')+(x.startTijd?' · '+esc(x.startdatum)+' '+esc(x.startTijd)+'–'+esc(x.eindTijd):'')+(x.ingevoerd?' · ✓ afgevinkt':'')+'</div><ul class="la-reden">'+(x.reden||[]).map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul>'+knop({persoonId:r.persoonId,persoon:r.voornaam,datum:x.datum,sleutel:x.sleutel,soort:x.type,regelTekst:x.soort+' '+wuU(x.uren)+' u'+(x.percentage?' ('+x.percentage+')':'')})+'</article>'}).join(''):'<p class="muted">Niets voor AFAS in deze week.</p>')+'</section>';
out.innerHTML=h;
out.querySelectorAll('[data-wu-meld]').forEach(function(x){x.onclick=function(){wuMeldModal(JSON.parse(x.dataset.wuMeld))}});
var doel=W.sleutel?out.querySelector('[data-wu-sl="'+(window.CSS&&CSS.escape?CSS.escape(W.sleutel):W.sleutel)+'"]'):null;if(!doel&&W.dag)doel=document.getElementById('wu-d-'+W.dag);
if(doel&&doel.scrollIntoView)doel.scrollIntoView({block:'start'});
});
};
function wuKoppelRegels(el,regels,persoonId,naam,meldbaar){
var map={};(regels||[]).forEach(function(r){if(r&&r.sleutel)map[r.sleutel]=r});
el.querySelectorAll('[data-k],[data-la-sl]').forEach(function(c){
var sl=c.dataset.k||c.dataset.laSl;var r=map[sl];if(!r)return;var datum=r.datum||r.periodeVan;if(!datum)return;
var host=c.closest('tr')?c.closest('tr').lastElementChild:(c.closest('.afas-regel')||c.closest('.la-regel')||c.parentNode);if(!host||host.querySelector('.wu-links'))return;
var span=document.createElement('span');span.className='wu-links tiny';
span.innerHTML='<a href="#" class="wu-waarom">Waarom?</a>'+(meldbaar?' · <a href="#" class="wu-klopt">Klopt dit niet?</a>':'');
host.appendChild(span);
span.querySelector('.wu-waarom').onclick=function(e){e.preventDefault();openWeekuitleg(persoonId,r.type&&/^tvt_(meeruren|opnemen)/.test(r.type)?(r.periodeVan||datum):datum,sl)};
var k=span.querySelector('.wu-klopt');if(k)k.onclick=function(e){e.preventDefault();wuMeldModal({persoonId:persoonId,persoon:naam,datum:datum,sleutel:sl,soort:r.type||'',regelTekst:(r.formulier||r.soort||r.type||'')+' '+wuU(r.uren)+' u'})};
});
}
function uitlegVragenKaart(items){
return '<div class="card" id="uv-kaart" style="grid-column:1/-1"><h2>Vragen bij de weekuitleg</h2>'+(items.length?items.map(function(x){return '<div class="uv-item'+(x.status==='open'?'':' klaar')+'"><div><b>'+esc(x.persoon||'')+'</b> · '+esc(wuNl(x.datum))+' · week '+esc(String(x.week||'').split('-W')[1]||'')+' <span class="pill'+(x.status==='open'?' warn':'')+'">'+esc(x.status)+'</span><div class="tiny">'+esc(x.regelTekst||x.regelSoort||'')+'</div><div>'+esc(x.tekst)+'</div><div class="tiny">'+esc(String(x.aangemaakt||'').replace('T',' ').slice(0,16))+(x.doorNaam&&x.door!==x.persoonId?' · door '+esc(x.doorNaam):'')+'</div></div><div class="row" style="gap:6px"><button class="btn ghost small" data-uv-open="'+esc(x.persoonId)+'|'+esc(x.datum)+'|'+esc(x.regelSleutel||'')+'">Weekuitleg</button>'+(x.status==='open'?'<button class="btn ok small" data-uv-af="'+esc(x.id)+'">Afgehandeld</button>':'')+'</div></div>'}).join(''):'<p class="muted">Geen vragen.</p>')+'</div>';
}
function laadUitlegVragen(el){
if(!S.boot.rechten||!(S.boot.rechten.hoofd||isAB()))return;var slot=el.querySelector('#uv-slot');if(!slot)return;
API('getUitlegVragen',{}).then(function(r){var s2=el.querySelector('#uv-slot');if(!s2)return;var tmp=document.createElement('div');tmp.innerHTML=uitlegVragenKaart(r.items||[]);s2.parentNode.replaceChild(tmp.firstChild,s2);
el.querySelectorAll('[data-uv-open]').forEach(function(x){x.onclick=function(){var q=x.dataset.uvOpen.split('|');openWeekuitleg(q[0],q[1],q.slice(2).join('|'))}});
abSlot(el);
el.querySelectorAll('[data-uv-af]').forEach(function(x){x.onclick=function(){API('rondUitlegVraagAf',{id:x.dataset.uvAf}).then(function(){toast('Afgehandeld');laadUitlegVragenOpnieuw(el)}).catch(fail)}});
}).catch(function(){});
}
function laadUitlegVragenOpnieuw(el){var k=el.querySelector('#uv-kaart');if(k){var s2=document.createElement('div');s2.id='uv-slot';k.parentNode.replaceChild(s2,k)}laadUitlegVragen(el)}
VIEWS.hulp=function(pg){
if(window.PP_HELP){window.PP_HELP(pg,S.boot);return}
pg.innerHTML='<article class="help card"><h1>Hulp</h1><p class="tiny" id="hulp-laden">Hulp laden…</p></article>';
laadDeel('hulp').then(function(){if(S.view==='hulp'&&pg.isConnected)window.PP_HELP(pg,S.boot)}).catch(function(e){var x=pg.querySelector('#hulp-laden');if(x)x.textContent='De Hulp kon niet worden geladen ('+String(e&&e.message||e)+'). Controleer je verbinding en probeer het opnieuw.'});
};
// v1.48.45: App installeren (PP_INSTALL in deel hulp)
VIEWS.installeren=function(pg){if(window.PP_INSTALL)return window.PP_INSTALL(pg,S.boot);pg.innerHTML='<p class="tiny">Laden…</p>';laadDeel('hulp').then(function(){if(S.view==='installeren'&&pg.isConnected)window.PP_INSTALL(pg,S.boot)}).catch(function(e){pg.innerHTML='<p class="tiny">Niet geladen: '+esc(e&&e.message||e)+'</p>'})};
// v1.48.77: AFAS Verlofkaart controleren (apart onder Jij / Meer)
VIEWS.verlofkaart=function(pg){if(window.PP_VERLOFKAART)return window.PP_VERLOFKAART(pg,S.boot);pg.innerHTML='<p class="tiny">Laden…</p>';laadDeel('verlofkaart').then(function(){if(S.view==='verlofkaart'&&pg.isConnected)window.PP_VERLOFKAART(pg,S.boot)}).catch(function(e){pg.innerHTML='<div class="banner bad">Niet geladen: '+esc(e&&e.message||e)+'</div>'})};
window.PP_START=start;
window.PP_X={openHandleiding:openHandleiding,analyseNa:analyseNa,get S(){return S},esc:esc,API:API,today:today,laadSkelet:laadSkelet,isAB:isAB,uploadMag:uploadMag,shortDate:shortDate,toast:toast,fail:fail,schrijfStore:schrijfStore,koppelVsLijst:koppelVsLijst,koppelVsLaad:koppelVsLaad,koppelVsVulSelect:koppelVsVulSelect,koppelVsZoekVeld:koppelVsZoekVeld,koppelVsPast:koppelVsPast,memWis:memWis,$:$,render:function(){return render()},bewaarQ:function(){return bewaarQ()},flushQueue:function(){return flushQueue()},storeId:function(){return storeId()},get Q(){return Q},set Q(v){Q=v},get QF(){return QF},set QF(v){QF=v}};
})();
window.PP_QUERY = window.PP_QUERY || {};
window.PP_DEMO = false;
(function(){
function go(){if(window.__ppStarted)return;window.__ppStarted=true;PP_START()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);
else go();
})();
