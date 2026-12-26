
/* v1.48.8 (POS-71): de Hulp-tekst wordt pas geladen als je Hulp opent (getDeel). Vaste onderdelen: PP_HELP hier, PP_CHANGELOG in Changelog.html. */
/* "Wat is er nieuw": weggeklapt onderaan Hulp; de lijst komt uit PP_CHANGELOG (Changelog.html, nieuwste bovenaan). */
window.PP_NIEUW=function(pg){
  var L=window.PP_CHANGELOG||[];if(!L.length||pg.querySelector('#hulp-nieuw'))return;
  var MND=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
  function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function dat(d){var p=String(d||'').split('-');return p.length===3?(+p[2])+' '+MND[+p[1]-1]+' '+p[0]:''}
  function lijst(e){return '<ul>'+(e.punten||[]).map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>'}
  var h=L.map(function(e,i){
    var kop='v'+esc(e.v)+' · '+esc(dat(e.datum))+(e.titel?' — '+esc(e.titel):'');
    return i<2?'<h4 class="nieuw-kop">'+kop+'</h4>'+lijst(e):'<details class="nieuw-oud"><summary>'+kop+'</summary>'+lijst(e)+'</details>';
  }).join('');
  var d=document.createElement('details');d.id='hulp-nieuw';d.className='help card';
  d.innerHTML='<summary><b>Wat is er nieuw</b> <span class="tiny">· huidige versie v'+esc(window.PP_VERSION||L[0].v)+'</span></summary>'+h;
  pg.appendChild(d);
};
window.PP_HELP=function(pg,boot){
  var m=(boot&&boot.instellingen)||{};
  if(boot&&boot.lezer){
    pg.innerHTML=`<article class="help card"><h1>Hulp: alleen-lezen account</h1>
<p class="lede">Met dit account controleer je waar de toeslagen vandaan komen die in AFAS staan. Je kunt niets wijzigen. App-versie <b>v${window.PP_VERSION||''}</b>.</p>
<h3>AFAS-controle</h3>
<p>Kies een medewerker (of iedereen) en een periode: een week, een maand (AFAS-periode) of een eigen periode. Per AFAS-regel zie je het soort (ORT, overwerk, TvT bijschrijven of opnemen, feestdagen-correctie), het percentage, de uren, het geroosterde blok, de gewerkte tijd en de reden met het CAO-artikel. Onder <b>Niet naar AFAS</b> staat wat bewust niet is ingevoerd, bijvoorbeeld door de 3-uursregel of weggestreepte uitloop in een week. Met <b>Afdrukken</b> of <b>Download CSV</b> bewaar je het overzicht.</p>
<h3>Jaaroverzicht</h3>
<p>Kalenderjaar per maand, per medewerker. Net als in de AFAS-controle zie je alleen de regels die in AFAS zijn afgevinkt (ORT en overwerk per percentage, tijd-voor-tijd uit overwerk). Gewerkte uren en het TvT-saldo staan er niet in.</p>
<h3>Wat je niet ziet</h3>
<p>Geen adressen, telefoonnummers, e-mailadressen, reisdeclaraties, instellingen of rooster-beheer. Dit wordt op de server afgedwongen: elke andere actie wordt geweigerd. Toegang wordt beheerd door Hoofd techniek.</p></article>`;
    window.PP_NIEUW(pg);
    return;
  }
  pg.innerHTML=`<article class="help card">
<h1>Hulp</h1>
<p class="lede">Korte uitleg per functie. Rechten staan onderaan. Vragen? Vraag Mark. App-versie <b>v${window.PP_VERSION||'1.20'}</b>.</p>
<div class="banner info" id="hulp-pdf-blok" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin:12px 0 16px"><div><b>Handleiding voor medewerkers (pdf)</b><div class="tiny">Uitgebreide uitleg met schermafbeeldingen — begint met uren invullen; beheerfuncties staan achteraan (18 pagina’s). Wordt pas geladen als je klikt.</div></div><button type="button" class="btn" id="hulp-pdf-btn">Handleiding (pdf)</button></div>

<h3>Inloggen</h3>
<p>Elke medewerker heeft een eigen account. Mark nodigt je uit met een link. De eerste keer vul je je e-mailadres in en kies je zelf een wachtwoord (minimaal 8 tekens, letters en een cijfer). Ben je het wachtwoord vergeten, tik dan op “Wachtwoord vergeten” op het inlogscherm. Je krijgt een mail met een link die één uur geldig is. Wachtwoorden worden versleuteld opgeslagen; niemand kan ze lezen, ook Mark niet. Na een paar foute pogingen gaat het account even op slot. Op je eigen telefoon blijf je ingelogd.</p>

<h3>Vandaag en het rooster</h3>
<p>Onder <b>Vandaag</b> zie je wie er werkt, de techniektijden, aankomst van het gezelschap, de contactpersoon (tik op het nummer om te bellen), bijzonderheden uit de technische lijst, gekoppelde documenten (technische lijsten, kaplijsten, scripts) en open storingen. Onder <b>Rooster</b> staat de week: vast personeel, freelancers en open diensten. Freelancers hebben geen inlog; je ziet alleen hun naam op de dag dat ze werken.</p>
<p>Onder <b>Afvinklijsten</b> staan de lijsten met 2do en lopende zaken. Iedereen kan een punt toevoegen of afvinken. Mark (of een planner) zet wie het oppakt.</p>
<p><b>Zo werkt het rooster van het Posthuis:</b></p>
<ul>
<li><b>Soort</b>: een dag is een voorstelling, bouw, repetitie, afbouw, keuring (bijv. DTS2) of team/overleg. Alles behalve “voorstelling” krijgt een gekleurd label. Mark kiest de soort bij de voorstelling; laat hij het op automatisch staan, dan haalt de app het uit de titel.</li>
<li><b>Dagdelen met pauze</b>: veel diensten zijn gesplitst, bijvoorbeeld 13:00–17:00 en 17:45–23:00. Bij “ploeg invullen” begint de pauze om precies 12:00 en 17:00 als die tijden strikt binnen begin–eind vallen (een dienst die om 17:00 begint wordt daar niet gesplitst), met de wettelijke minimumpauze (30 min na meer dan 5,5 uur werk, 45 min na meer dan 10 uur; Arbeidstijdenwet art. 5:4). Mark kan de tijden altijd aanpassen. Een dagdeel mag over middernacht lopen, bijvoorbeeld 17:45–02:00; je ziet dan “(+1 dag)”. De pauze is het gat tussen de dagdelen en wordt voorgevuld bij “Uren invullen” (kies de voorstelling, dan komen begin, eind en pauze uit je dienst; pas aan naar wat je echt werkte).</li>
<li><b>Rol</b> per dienst: TL (technisch leider), FOH, licht, geluid, toneel, trekkenwand, enzovoort. Staat er niets, dan is het gewoon “techniek”.</li>
<li><b>Aanvang en aankomst</b>: aanvang is wanneer het publiek binnenkomt of de voorstelling begint. Aankomst is wanneer de techniek van het gezelschap er is (de “14u” op het rooster). Notities zoals “zelf licht doen” staan op de kaart.</li>
<li><b>TL en bezetting</b>: de technische lijst (TL) noemt hoeveel technici van het huis nodig zijn. Dat staat naast wat er is ingeroosterd. Is het aantal in het rooster lager, dan staat er “te weinig”. Staat er bij een activiteit nog niets, dan vult de AI het in uit de technische lijst (met de melding “Door AI ingevuld”). Pas je het zelf aan of maak je het leeg, dan staat het vast en verandert de AI het niet meer. In het veld Bezetting kies je zelf hoeveel mensen je echt inplant. Bij Activiteiten bewerken kun je nu ook zelf een technische lijst uploaden.</li>
<li><b>Technische lijsten openen</b>: tik in het rooster op een voorstelling, of op een dienst (ook die op jouw naam), om de gekoppelde technische lijsten en kaplijsten te openen. Iedereen die het rooster ziet kan de bestanden openen.</li>
<li><b>Concept of definitief</b>: boven in het rooster staat per maand of het rooster nog concept is of definitief, met het versienummer (bijv. “november 2026: definitief · versie 1.2”). Bij een concept kunnen tijden en namen nog wijzigen.</li>
<li><b>Concept of definitief per activiteit</b>: in het rooster, op Start en in Beheer zie je per activiteit of die nog <b>Concept</b> is (amberkleurig, gestippelde rand) of <b>Definitief</b> (vast in het rooster, groene balk). Concept betekent: tijden en namen kunnen nog wijzigen.</li>
</ul>

<h3>Uren en de cao</h3>
<p>Je vult zelf je uren in. Mark kan uren van iedereen invullen of aanpassen. De app rekent ORT en overwerk volgens de Cao Gemeenten 2025–2027:</p>
<ul>
<li><b>ORT (art. 3.11)</b> vanaf 1 oktober 2025: ma–vr 06:00–08:00 en 18:00–22:00 = 20%; ma–vr 00:00–06:00 en 22:00–24:00 = 40%; zaterdag = 75%; zondag en feestdagen = 100%. De 3-uursregel (art. 3.11 lid 4) staat standaard aan: werk je in een ISO-week maar één keer maximaal 3 uur onregelmatig, dan krijg je die week geen ORT. Mark kan die regel in Beheer › Instellingen uitzetten; dat is gunstiger (de ORT blijft dan staan).</li>
<li><b>Doorwerken na middernacht</b>: een eindtijd eerder dan de begintijd (bijv. begin 17:45, eind 02:00) telt als de volgende dag. In de app staat daar “(+1 dag)” of “02:00 (volgende dag)” bij. De ORT volgt het echte tijdstip: zaterdagavond 75%, en ná 00:00 geldt het zondagtarief van 100%. Hetzelfde geldt voor overwerktoeslag. De dienst en de reisdag worden op de startdatum geboekt; in de AFAS-hulp zie je voor het stuk ná middernacht een eigen regel met de juiste datum, tijden en het juiste percentage. Rust tot de volgende dienst telt vanaf het echte einde (dus ná 02:00).</li>
<li><b>Overwerk (art. 1.1 en 3.19)</b> is werk buiten de feitelijke arbeidsduur per week: dat is de vooraf in het rooster afgesproken tijd. In de app is dat de tijd ná de geplande techniektijd. Uren die wél in de planning stonden, ook als daar ORT overheen gaat (art. 3.11 lid 5), zijn geen overwerk. Standaard vergoeding: evenveel verlof (tijd voor tijd) plus een toelage in geld (ma–vr 06–20: 25%, 20–24 en di–vr 00–06: 50%, maandag/ná feestdag 00–06 en zaterdag: 75%, zondag/feestdag: 100%). In AFAS vul je daarvoor alleen het formulier <i>Overwerk verlof en toelage uitbetalen</i> in; InSite zet de tijd-voor-tijd daar zelf bij. Zet die overwerk-TvT dus niet nog een keer in het Verlofportaal. Je kunt ook kiezen voor volledig uitbetalen (geen TvT); dat kan alleen als verlof geven niet mogelijk is (art. 3.19 lid 6), dus de app vraagt dan om een reden. Tijd voor tijd heeft geen vaste vervaldatum: de Posthuisregeling (art. 3 lid 2–3) vraagt om het bij voorkeur in de zomer op te nemen, anders in het lopende seizoen of in geld. Schaal 8 en 10 krijgen overwerkvergoeding; schaal 11 en hoger niet. <b>Akkoord (v1.48.3)</b>: overwerk is werk buiten het rooster dat de werkgever opdraagt. Staat er tijd buiten het rooster in je uren (ook op een dag zonder rooster), dan vraagt het formulier <b>Akkoord van</b>: Geert, Mark, Anders (naam) of Geen akkoord, met een optionele notitie (bijv. “via app 8-12”). Met akkoord telt het als overwerk zoals gewoonlijk. Bij <b>Geen akkoord</b> telt die tijd als plus-TvT (100%), zonder overwerktoeslag en zonder ORT; in de urenlijst en in AFAS-hulp staat dan een eigen regel “plus-TvT”. Bestaande invoer zonder keuze geldt als akkoord en verandert niet. Mark kan een regel met “Geen akkoord” later alsnog op akkoord zetten. Verandert het akkoord nadat de AFAS-regels al waren ingevoerd, dan toont AFAS-hulp een <b>AFAS-correctie</b>: wat je uit AFAS moet verwijderen en wat je moet toevoegen, met datum en begin- en eindtijd. Heb je de oude regel in AFAS weggehaald, klik dan op <b>Uit AFAS verwijderd</b>; de correctie blijft staan tot ook de nieuwe regel is afgevinkt. Verandert het akkoord later opnieuw, dan komt er weer een correctie, de andere kant op.</li>
<li><b>ORT buiten het rooster (art. 3.11 lid 1)</b>: gewerkte uren buiten het geroosterde blok die geen overwerk zijn, maar wel in ORT-tijd vallen, krijgen ORT. Dit telt mee in AFAS vanaf de datum die in Beheer staat (standaard 1 december 2026). Eerdere uren staan alleen ter info in de AFAS-hulp; er wordt niets met terugwerkende kracht geboekt. Bij overwerk per week rekent de app eerst de weekverrekening en past daarna de 3-uursregel (lid 4) toe. De 3-uursregel telt per ISO-week en per ORT-tijdvak.</li>
<li><b>Feestdagen en verplichte sluitingsdagen (vanaf 1 januari 2027)</b>: AFAS boekt elke doordeweekse feestdag (Nieuwjaarsdag, tweede Paasdag, Koningsdag, elk jaar 5 mei, Hemelvaartsdag, tweede Pinksterdag, eerste en tweede Kerstdag) en de twee verplichte sluitingsdagen (Goede Vrijdag en de vrijdag na Hemelvaart) zelf automatisch in als contracturen ÷ 5 per dag. Je hoeft daarvoor niets in AFAS in te voeren; de AFAS-hulp geeft er geen TvT-regel meer voor. De app telt die uren mee in de weekbalans, ook als je niet geroosterd stond of die dag gewerkt hebt (20 u werken in een week met één feestdag bij 20 u contract = +4 u TvT). Wie op een officiële feestdag werkt krijgt daarnaast 100% feestdag-ORT; de sluitingsdagen zijn geen feestdag voor de ORT. Net als in AFAS gaan de twee verplichte sluitingsdagen van je wettelijke vakantie-uren af; de app trekt ze vanaf 2027 ook van je vakantiesaldo af (feestdagen niet). In 2026 gaat de feestdagencompensatie handmatig.</li>
<li><b>Rooster-signalen</b>: planners zien onder het rooster zachte waarschuwingen bij minder dan 4 uur per dag, meer dan 160 uur in vier weken, meer dan 10 uur zonder pauze in twee delen en een maand zonder vrije zaterdag. Ze blokkeren niets.</li>
<li><b>Geroosterde meeruren en een tekort t.o.v. je contract</b> zijn iets anders dan overwerk. Je contracturen zijn de formele arbeidsduur (bijvoorbeeld 36 uur per week). Staat er in een week meer in de planning (binnen de geplande tijd) dan je contract, dan zijn dat geroosterde meeruren: die schrijf je bij in AFAS HR-portaal › <i>Mijn declaraties</i> → onderdeel <i>Bijzondere uren</i> → tegel <i>Tijd voor Tijd</i>, niet als overwerk. Is een afgeronde week lager dan je contract, dan schrijf je het tekort af in het <i>Verlofportaal</i> › <i>Tijd voor tijd</i>. Goedgekeurd verlof, vakantie en ziekmeldingen tellen mee als contracturen, zodat die dagen geen onterecht tekort geven. Dezelfde uren tellen nooit zowel als overwerk als als meeruren.</li>
<li><b>Feestdagen (art. 6.6)</b>: Nieuwjaar, tweede Paasdag, Koningsdag, Bevrijdingsdag, Hemelvaart, tweede Pinksterdag, eerste en tweede Kerstdag, plus eventuele lokale dagen. De cao-tekst noemt Bevrijdingsdag zonder lustrumvoorbehoud. Historisch gold dat soms alleen in lustrumjaren (2025, 2030…). Mark stelt dit in: altijd, alleen lustrum, of nooit. Standaard: altijd.</li>
<li><b>Werktijdregels</b> geven een waarschuwing (max. 11 uur per dag en 50 uur per week volgens art. 5.5, minstens 11 uur rust, max. 26 zondagen, na weekendwerk bij voorkeur geen doordeweekse dienst). Elk signaal staat één keer per datum en noemt die datum in de tekst, bijvoorbeeld “di 17-11-2026: meer dan 11 uur op één dag”. Bij het opslaan krijg je alleen de signalen te zien die bij die dag of week horen. Je kunt doorgaan als je een reden invult.</li>
<li><b>Uren invullen (v1.26)</b>: op het startscherm staat de knop “Uren invullen”. Die opent je dienst van vandaag. Na middernacht (tot ongeveer 06:00, of tot je dienst eindigt) opent hij nog de dienst van gisteren, want uren horen bij de startdag. Je vult per dagdeel begin en eind in (maximaal 4 dagdelen); de pauze is het gat ertussen. Tijden mag je zonder dubbele punt typen: <b>1730</b>, <b>930</b> of <b>17</b> wordt 17:30, 09:30 of 17:00 zodra je het veld verlaat of opslaat. Ook 17.30, 17,30 en 17u30 mag. Tijdens het typen verandert er niets. Is een tijd niet duidelijk (bijvoorbeeld 17:3 of 2575), dan blijft hij staan en krijgt het veld een rode rand. Met “Pauze voorvullen” zet de app de pauze om de ingestelde tijden. Liep je uit, tik dan op +15, +30 of +60 bij de eindtijd. Je ziet direct wat de app rekent: gewerkt, ORT, overwerk en signalen.</li>
<li><b>Overwerk = buiten het rooster</b>: alles buiten de ingeroosterde dagdelen is overwerk, ook vroeger beginnen, een verschoven pauze of een dag zonder dienst (niet geroosterd = alles overwerk). Bij overwerk vul je in wie de opdracht gaf. Over overwerk krijg je geen ORT, maar wel overwerktoelage. Later beginnen of eerder stoppen op verzoek van de leidinggevende telt als gewerkt (zonder ORT); heb je dan ook minder pauze genomen dan gepland, terwijl je tot het einde van de dienst bleef, dan is het werk in die pauze overwerk en wordt het niet met de gemiste tijd verrekend. Op eigen verzoek wordt het wel verrekend.</li>
<li><b>Arbeidstijdenwet</b>: de app controleert per dienst de pauze (art. 5:4: na 5,5 uur 30 min, na 10 uur 45 min, in delen van minstens 15 min), maximaal 12 uur per dienst (art. 5:7) en maximaal 10 uur bij een nachtdienst (art. 5:8). Zo’n overtreding sla je alleen op met een reden. De cao-grens van 11 uur blijft een waarschuwing.</li>
<li><b>Rooster een maand vooraf (art. 5.5 lid 4)</b>: vanaf het rooster van februari 2027 telt als “geroosterd” wat minstens een maand vóór de dienst bekend was (Mark zet het rooster dan vast). Wordt een dienst later verlengd of komt er een dienst bij, dan zijn die extra uren overwerk. Wordt een dienst later ingekort of geschrapt, dan is dat werkgeversrisico en krijg je geen tekort. Ruilen of zelf om een wijziging vragen telt niet als late wijziging.</li>
<li><b>Dienstrit en reiskosten bij overwerk</b>: moet je voor overwerk apart heen en weer naar het theater en woon je buiten Heerenveen, dan kun je bij de uren een overwerkrit toevoegen (dienstreizenregeling art. 10). Uitloop direct na je dienst is geen extra rit. Andere dienstreizen kan ook, met eigen van/naar-adres. De km komen uit je reisgegevens (“Mijn reisgegevens”: je woonadres, alleen zichtbaar voor jou en Mark) of uit de route. Je kunt ze altijd zelf aanpassen. In de AFAS-hulp staat per rit precies wat je invult (HR-portaal → Declaraties → Reis- en verblijfskosten): datum, soort, van, naar, km en omschrijving. Het km-tarief rekent AFAS zelf. De reisdag woon-werk regelt AFAS zelf en blijft zoals hij was.</li>
</ul>

<h3>Het menu (v1.47)</h3>
<p>Op de <b>telefoon</b> staat onderaan een vaste balk: <b>Start</b>, <b>Rooster</b>, <b>Week</b> (je weekoverzicht), <b>AFAS</b> (de AFAS-hulp) en <b>⋯ Meer</b>. Dat geldt voor iedereen. Onder <b>Meer</b> staat de rest, in groepen: Werk (onder meer <b>Uren</b>), Team, Beheer en Jij. Vanuit het weekoverzicht en de AFAS-hulp opent de knop <b>Naar Uren</b> de urenlijst. Wie alleen mag lezen ziet onderaan AFAS-controle, Jaar en Hulp. Op een <b>tablet of computer</b> staat alles links in een zijbalk, in dezelfde groepen. Niets hoeft opzij te scrollen.</p>
<p>Op het startscherm staat bovenaan de kaart <b>Mijn week</b> met je uren van deze week en de knop <i>Volledig weekoverzicht</i>. De link <i>Waarom?</i> in de AFAS-hulp opent nog steeds het weekoverzicht. De terugknop van je browser of telefoon brengt je naar het vorige scherm, en een adres met bijvoorbeeld <code>#uren</code> opent direct dat scherm.</p>
<p>Zodra je op een knop drukt die iets opslaat of ophaalt, wordt de knop grijs met een draaiend teken en een tekst als “Opslaan…”, en bovenaan loopt een dun balkje. Twee keer drukken stuurt het maar één keer.</p>

<h3>Mijn gegevens</h3>
<p>Rechtsboven in de balk staat het poppetje <b>👤</b> (op de telefoon ook onder <b>⋯ Meer → Mijn gegevens</b>). Daar vul je je woonadres (de app rekent de km naar het theater en of je buiten Heerenveen woont), je telefoonnummer en eventueel een noodcontact in. Je volledige woonadres ziet alleen jij; Hoofd techniek ziet alleen je woonplaats en de km. Je noodcontact zien jij en Hoofd techniek. Je telefoonnummer ook, tenzij je “zichtbaar voor collega's” aanzet: dan staat het in de lijst <b>Collega's</b>. Mark kan dit per persoon aanpassen in Beheer › Personeel.</p>

<h3>AFAS-hulp</h3>
<p>Per periode groepeert de app de regels in twee delen. Eerst de declaraties in het AFAS HR-portaal van Gemeente Heerenveen, onder <i>Mijn declaraties</i>. Onderdeel <i>Bijzondere uren</i> heeft de tegels <i>Overwerk volledig uitbetalen</i>, <i>Overwerk verlof en toelage uitbetalen</i>, <i>Tijd voor Tijd</i> en <i>Declaratie Onregelmatige dienst</i>. Reisdagen (elke gewerkte dag telt standaard als reisdag, één per dag; vink het uit bij uren invullen als je niet hebt gereisd, bijvoorbeeld bij thuiswerk) staan onder de tegel <i>Thuis- en of reisdagen</i> (in de overzichtslijst staat de soort als <i>Reisdagen woon-werk</i>). Dienstreizen en parkeerkosten staan onder de tegel <i>Reis- en verblijfskosten</i>. Daaronder, apart, de tijd-voor-tijd als urenstand per week (zonder tijdvak) in twee lijsten: <i>Bijschrijven — AFAS › Mijn declaraties → Bijzondere uren → Tijd voor Tijd</i> voor geroosterde meeruren (boven je contract, geen overwerk) en <i>Afschrijven — Verlofportaal › Tijd voor tijd</i> voor een tekort in een afgeronde week. Vink af wat je in het betreffende scherm hebt gezet. Bij ORT en overwerk vul je per aaneengesloten tijdvak alleen begin- en einddatum en -tijd in; AFAS zet zelf de percentages. Een niet-gewerkte pauze splitst de regels. De uren per toeslagpercentage (ORT én overwerk, art. 3.19) staan ter controle bij de lijst, onder “Uitleg en toeslagpercentages”. Reisdagen: de datum en het vervoermiddel (Vervoermiddel voor WPM-rapportage), in te voeren via tegel <i>Thuis- en of reisdagen</i> → <i>Reisdagen woon-werk</i> → + Nieuw. Tijd voor tijd: een urenstand per week, zonder tijdvak; plusuren bij <i>Mijn declaraties</i> → <i>Bijzondere uren</i> → tegel <i>Tijd voor Tijd</i>, minuren in het <i>Verlofportaal</i> › <i>Tijd voor tijd</i>. Elk veld heeft een kopieerknop. Vink “Ingevoerd” af; op een afgevinkte regel zie je de datum en tijd van invoer. Formulieren die je nog moet invoeren staan open; afgeronde kaarten staan op één regel “Klaar ✓”. Wat deze periode niet speelt, zit onder “Niets te doen”. Die weergave onthoudt dit apparaat. Bovenaan staat hoeveel regels je in alle eerdere maanden (t/m de huidige maand) nog moet invoeren, met links naar die maanden. Hetzelfde aantal zie je als rode badge bij AFAS-hulp (op de telefoon staat het aantal op de knop <b>⋯ Meer</b> in de balk onderaan) en als regel op Start. De badge telt alleen jouw eigen open regels en wordt direct bijgewerkt als je afvinkt. Mark ziet onder Beheer → Te beoordelen en Overzichten hoeveel regels het hele team nog moet invoeren, met een knop om per persoon de AFAS-hulp te openen. Per formulier kun je alle open regels in één keer afvinken. Verander je later de onderliggende uren van een al afgevinkte regel, dan gaat het vinkje eraf en staat er “gewijzigd, opnieuw invoeren”. Bovenaan staat je tijd-voor-tijdsaldo en het periodesaldo t.o.v. je contract: plus voor geroosterde meeruren, min voor een tekort. De TvT-opbouw bij overwerk staat er ter informatie bij: die hoef je niet zelf in AFAS of het Verlofportaal te zetten, InSite voegt die toe bij het overwerkformulier.</p>

<h3>Vrij, vakantie, ziek, ruilen, open diensten</h3>
<ul>
<li>Vraag vrij, vakantie of tijd-voor-tijd aan; Mark keurt goed of af. Mark zet ook de periodes in waarin het theater dicht is.</li>
<li>Geef per dag aan of je beschikbaar bent.</li>
<li><b>Ziek?</b> Bel vóór 09:00 uur je leidinggevende (Mark), telefonisch en niet via sms, mail, WhatsApp of deze app (verzuimprotocol 2.1). Registreer daarna je ziekmelding in het HR-portaal. Mark zet je afwezigheid in de planning en regelt vervanging. In de app staat geen medische informatie.</li>
<li><b>Sterdag</b>: kies bij de aanvraag “Sterdag”. Eén dag, voor een activiteit van de gemeente of de personeelsvereniging.</li>
<li><b>Ruilen</b> mag standaard. Accepteert je collega, dan is de ruil rond. Mark kan ruilen per voorstelling verbieden.</li>
<li><b>Open dienst</b>: wie het eerst tikt, wacht op goedkeuring van Mark.</li>
</ul>

<h3>Melden, overdracht, evaluatie</h3>
<p>Storingen blijven zichtbaar tot ze opgelost zijn, ook op het dagstartscherm. Een overdrachtsnotitie is voor de volgende ploeg. Na de voorstelling kun je optioneel een korte evaluatie invullen.</p>

<h3>Jaaroverzicht en agenda</h3>
<p>Het jaaroverzicht loopt van januari tot en met december (kalenderjaar). Je ziet je eigen ORT, overwerk en tijd voor tijd per maand. Feestdagen en verplichte sluitingsdagen boekt AFAS vanaf 2027 zelf automatisch in (contracturen ÷ 5 per dag); de app telt ze mee in je weekbalans en je hoeft er geen TvT voor aan te vragen. Onder Vandaag kun je een iCal-link kopiëren en als agenda-abonnement toevoegen. Wijzigingen in het rooster komen vanzelf mee; je krijgt ook een melding in de app en per e-mail.</p>

<h3>Dagstartscherm (tablet of tv bij het toneel)</h3>
<p>Eigen link, geen inloggen, grote letters, ververst zichzelf. Alleen namen, tijden, bijzonderheden en open storingen van vandaag — je kunt niets wijzigen. In de link zit een geheime code. Als die ergens terechtkomt waar dat niet moet, maakt Mark een nieuwe; de oude werkt dan meteen niet meer.</p>

<h3>Voor Mark: beheer</h3>
<ul>
<li>Personeel toevoegen (uitnodigingslink), blokkeren, wachtwoord resetten. Freelancers met contactgegevens, zonder inlog.</li>
<li>Vaste en tijdelijke locaties, sluitingsperiodes. In huis: Theaterzaal, Jachtweide, Sociëteitszaal, Zolderkamer, Het Kwartet, Commissiekamer en Foyer. Daarnaast kun je een tijdelijke of externe locatie toevoegen.</li>
<li>Per activiteit: soort, aanvang, bezetting, TL-aantal technici, techniek begin en eind (zelf invullen; blijven leeg tot je ze invult en worden niet uit Ovatic overgenomen; zolang ze ontbreken zie je als planner een oranje melding “⚠ techniektijden ontbreken” in Rooster en Activiteiten), aankomst, contact, notitie, ruilverbod, ploeg (met rol en dagdelen, ook te wijzigen; Verwijder of een leeg gelaten persoon haalt iemand van de planning, ingevulde uren blijven bewaard), open dienst.</li>
<li><b>Rooster-versies &amp; import</b>: leg per maand vast of het rooster concept of definitief is (met versienummer) en meld dat desgewenst aan het team. Daaronder kun je de tekst van een maandrooster plakken: de AI stelt voor welke voorstellingen en diensten erin staan. Jij ziet het voorstel, vinkt aan wat klopt en kiest “Goedkeuren en toepassen”. Zonder jouw goedkeuring wordt er niets opgeslagen; personeelsnummers worden voor de AI weggefilterd; onbekende namen worden overgeslagen.</li>
<li><b>Maandrooster printen (oud formaat)</b>: staat onder Rooster-versies &amp; import. Kies een maand in het keuzemenu en open met <b>Printbaar maandrooster (A3)</b> het rooster in het oude formaat (A3 liggend, zwart-wit, drie pagina’s). Afdrukken of opslaan als PDF doe je met de knop bovenaan. De kolommen voor werkelijk, het personeelsnummer, ADV, verlof en het saldo blijven leeg om op papier in te vullen.</li>
<li><b>Activiteit definitief maken</b>: hoofd techniek en planners zetten een activiteit met één klik op <b>Definitief maken</b> (in Beheer → Activiteiten, in het rooster na een tik op de activiteit en op Start). <b>Terug naar concept</b> kan als er nog iets schuift; je hoeft het bewerkformulier niet te openen.</li>
<li><b>Planning voorstellen</b>: automatische verdeling naar rato van de contracturen (wie het kleinste deel van zijn contract heeft gewerkt of voorgesteld gekregen, eerst). Niet beschikbaar, goedgekeurd verlof, 0 contracturen en minder dan 11 uur rust vallen af; al geplande en in hetzelfde voorstel voorgestelde diensten tellen mee voor uren en rust. Beperkt beschikbaar komt achteraan. Een activiteit zonder techniektijden krijgt een melding (uren en rust zijn dan geschat). Sluitingen en bezetting tellen mee. Freelancers alleen bij tekort. Zelflerend: als een gezelschap, genre of zaal vaak uitloopt, krijg je een melding (“meestal X minuten uit”) en een iets latere eindtijd. Heb je zelf al verlengd, dan telt de app die tijd niet dubbel. Niets gaat live tot jij publiceert.</li>
<li class="ovatic-only">Ovatic: voorstellen goed- of afkeuren. Bij goedkeuring wordt de Drive-map <code>Techniek/Riders/JJJJ-MM-DD_Titel</code> gemaakt.</li>
<li>Technische lijsten: AI of trefwoorden stellen bijzonderheden voor; jij kiest per punt wat de ploeg ziet. Actiepunten (bijv. pianostemmer) komen op tijd binnen.</li>
<li>Website-controle: elke ochtend de agenda op posthuistheater.nl vergelijken met de planning (alleen het type Voorstelling; vergaderingen en onderhoud niet). Alleen voorstellingen waarvan de locatie op de site een zaal van het Posthuis is (Theaterzaal, Jachtweide, Sociëteitszaal, Zolderkamer, Het Kwartet, Commissiekamer of Foyer). Voorstellingen elders (bijvoorbeeld De Lawei, of een kale vermelding “Grote zaal” zonder “Lawei”) worden overgeslagen. Lukt het ophalen of herkennen niet, dan zie je een foutmelding in Beheer; er wordt geen voorbeelddata meer gebruikt. Je kunt dan de HTML van de agenda plakken en die laten verwerken. Neem je een voorstel over (<b>Toevoegen als activiteit</b> of <b>Titel overnemen</b>) en sla je het formulier op, dan staat dat verschil meteen als afgehandeld. Afgehandelde verschillen staan weggeklapt onder <b>Afgehandeld (aantal)</b>; met <b>Terugzetten</b> staat een verschil weer open. Een nieuwe controle zet een afgehandeld verschil niet opnieuw open, tenzij het verschil zelf is veranderd. Naast <b>Hele website laten scannen</b> kun je ook <b>Eén maand laten scannen</b>: kies een maand en tik op <b>Maand laten scannen</b>.</li>
<li><b>Activiteit verwijderen</b>: hoofd techniek en planners kunnen in Beheer → Activiteiten een activiteit openen en op <b>Verwijderen</b> tikken (bijvoorbeeld als hij dubbel is aangemaakt). De app vraagt eerst om bevestiging en waarschuwt als er mensen op zijn ingeroosterd. De activiteit wordt niet gewist: hij verdwijnt overal (rooster, Mijn week, uren, meldingen, website-controle), met de ingeroosterde mensen erbij. Onder Beheer → <b>Verwijderde activiteiten</b> kun je hem met <b>Terugzetten</b> weer terugbrengen; dan staat alles er weer. Reeds geschreven uren blijven bestaan.</li>
<li>Onderhoud en keuringen (NEN 3140, trekkenwand).</li>
<li>Overzichten per persoon per maand en export (CSV) voor de leidinggevende.</li>
<li>Back-up: JSON (volledig, om terug te zetten) of één ZIP met een CSV per tabel (leesbaar, zonder wachtwoord-hashes). Ander werk (privé) zit in geen van beide; dat staat alleen in het inlog-/privébestand in Drive › Techniek › Back-ups › Inlog, dat alleen de eigenaar van het Google-account kan openen. Wekelijks automatisch in Drive, laatste 8 bewaard. Terugzetten alleen na typen van HERSTEL.</li>
<li>Uren verwijderen: een verwijderde urenregel blijft bewaard in het verwijderlogboek (tabblad UrenVerwijderd: wie, wanneer, waarom). Is er in die week al iets in AFAS afgevinkt, dan kan alleen Mark de regel nog verwijderen, en alleen met een reden.</li>
</ul>

<h3 class="ovatic-only">Wat de receptie uit Ovatic moet aanleveren</h3>
<ol class="ovatic-only">
<li>API-sleutel, of OAuth-client-ID en -secret (en hoe we een toegangstoken krijgen).</li>
<li>Server-ID en contentholder-ID.</li>
<li>De veldnamen (of een voorbeeld-JSON) van: zaal, activiteitsoort, status, genre, en het vrije veld of de vlag “Techniek nodig”.</li>
<li>Het API-eindpunt, als dat afwijkt van <code>https://api.ovatic.nl/v2</code>.</li>
</ol>
<p class="ovatic-only">Mark vult server-ID, contentholder-ID en filters in bij Instellingen. De geheime sleutels zet je in Apps Script → Projectinstellingen → Scripteigenschappen: <code>OVATIC_API_KEY</code> of <code>OVATIC_OAUTH_CLIENT</code> / <code>OVATIC_OAUTH_SECRET</code> / <code>OVATIC_ACCESS_TOKEN</code>. Zet daarna “Ovatic voorbeelddata” op <code>nee</code>.</p>

<h3>Techniek-check bij technische lijsten (v1.48)</h3>
<ul>
<li>Bij <b>Beheer → Technische lijsten & actiepunten</b> leest de app een geplakte technische lijst <b>altijd zelf</b>, ook als de AI uit staat of aan staat. Het resultaat is het blok <b>Techniek-check</b>.</li>
<li><b>Groen</b>: we hebben het. <b>Oranje</b>: niet zeker (onbekend of onzeker in de inventaris), een <b>ander model</b>, of <b>gedeelde capaciteit</b> (krachtstroom). <b>Rood</b>: ontbreekt of we hebben er te weinig van (bijvoorbeeld een speelvlak van 10 tot 14 m breed, terwijl de afstopping maximaal 9 m is).</li>
<li>Bij elk punt staat de <b>zin uit de technische lijst</b> die de check veroorzaakte en een verwijzing naar de <b>inventaris</b>. Klik op de verwijzing om de regel te openen.</li>
<li><b>Krachtstroom</b> rekent met gedeelde capaciteit: de laaddeur heeft 2x 63 A (#1 met een dimmer van 24 kanalen, #2 voedt de losse verdeler waar toneel links 32 A als vast verlengsnoer aan hangt) en toneel rechts heeft 63 A met een dimmer van 24 kanalen. Een 63 A gebruiken betekent dus een dimmer kwijt. De verdeler kan ook naar de laaddeur 63 A #1 of naar toneel rechts verhuizen, maar dan vervalt toneel links 32 A en de dimmer op dat punt. De check noemt die gevolgen per vraag.</li>
<li>Mark houdt de <b>Inventaris</b> bij (Beheer → Inventaris). Pas een aantal, model of status aan en de volgende check gebruikt dat. Is iets <b>onzeker</b> of <b>onbekend</b>, zet het dan op bevestigd zodra je het zeker weet. Het tabblad is één keer gevuld uit de Technische lijst 2025 en wordt daarna nooit meer overschreven.</li>
<li>Rood en oranje worden als <b>signaal</b> bewaard (tabblad RiderSignalen, alleen toevoegen). Op het startscherm staat dan: <i>Een technische lijst vraagt iets wat we niet (zeker) hebben</i>. Mark zet een signaal op <b>besproken</b> als het is opgelost of afgesproken.</li>
<li>De check leest alleen vaste woorden en getallen. Hij kan een zin verkeerd lezen of iets missen: neem hem als hulp om de technische lijst door te lopen, niet als eindoordeel. E-mailadressen, telefoonnummers en IBAN komen niet in de citaten.</li>
</ul>
<h3>AI-analyse van technische lijsten en roosters</h3>
<ol>
<li>De AI-analyse staat <b>standaard uit</b>. Mark kan hem aanzetten in <b>Beheer → Instellingen → AI-analyse van technische lijsten en roosters</b>.</li>
<li>De AI-analyse werkt alleen, en mag alleen, met een <b>zakelijke (betaalde) sleutel</b> van Google Gemini: een sleutel uit een Google Cloud-project met facturering, zodat Google de tekst niet gebruikt om zijn AI te trainen. De gratis sleutel <code>GEMINI_API_KEY</code> wordt niet gebruikt: volgens de voorwaarden van de Gemini API mogen apps voor gebruikers in de EER alleen de betaalde dienst gebruiken.</li>
<li>De zakelijke sleutel zet je in Apps Script → Projectinstellingen → Scripteigenschappen als <code>GEMINI_API_KEY_ZAKELIJK</code>. De sleutel gaat in een header naar Google, niet in het webadres.</li>
<li>Staat de schakelaar uit of ontbreekt de zakelijke sleutel, dan stuurt de app <b>niets naar buiten</b>. De analyse van technische lijsten zoekt dan op vaste woorden, en de rooster-import leest de tekst zelf (regels met een datum en een titel). Vindt de app niets, dan zet je de voorstellingen en diensten met de hand in het rooster.</li>
<li><b>Contacten</b>: telefoonnummers en e-mailadressen in een technische lijst worden altijd lokaal gevonden (in de app zelf, zonder AI) en na “Analyseren” getoond in het blok <i>Contacten</i>. Ze worden niet opgeslagen.</li>
<li>Alleen de tekst die naar de AI gaat, wordt eerst ontdaan van e-mailadressen, telefoonnummers en rekeningnummers (IBAN).</li>
</ol>
<p>Zonder sleutel zoekt de app op vaste woorden (balletvloer, piano/vleugel, stemmen, rook, haze, pyro, kleedkamers, laden/lossen, stroom, zenders, enz.).</p>

<h3>Verhuizen naar een ander Google-account</h3>
<ol>
<li>Download een volledige JSON-back-up in Beheer → Back-up.</li>
<li>Maak in het nieuwe account een lege Google Sheet en een nieuw Apps Script-project. Kopieer alle projectbestanden (of gebruik <code>clasp push</code>).</li>
<li>Deel of verplaats de Drive-map Techniek (Riders en Back-ups) naar het nieuwe account, of kopieer die.</li>
<li>Run <code>setup()</code> in de editor. Vervang daarna de voorbeelddata: Beheer → Back-up → terugzetten (typ HERSTEL).</li>
<li>Zet de scripteigenschappen opnieuw (<span class="ovatic-only">Ovatic, </span>Gemini, eventueel <code>DRIVE_ROOT_FOLDER_ID</code>).</li>
<li>Deploy de web-app opnieuw: Uitvoeren als <b>ik</b>, toegang <b>iedereen</b>. Vul de nieuwe app-URL in bij Instellingen.</li>
<li>Deel de nieuwe link met het team. Alleen de URL verandert; accounts en wachtwoorden blijven hetzelfde als je bij het terugzetten ook het inlogbestand (Drive › Techniek › Back-ups › Inlog) kiest. Zonder dat bestand vraagt iedereen een nieuw wachtwoord aan.</li>
</ol>
<p>Reken op ongeveer een half uur als de code al klaarstaat.</p>

<h3>Ander werk (nevenwerk)</h3>
<p><b>Wanneer meld je nevenwerk?</b> Werk je naast je baan bij het Posthuis ook ergens anders (betaald of onbetaald), dan moet je dat melden en toestemming vragen als dat werk te maken heeft met de gemeente of met je functie, of als het je werk hier in de weg kan zitten. Denk aan freelance theatertechniek, of werk voor gezelschappen en leveranciers waar het Posthuis mee werkt. (Regeling nevenwerkzaamheden art. 4 lid 1; de Ambtenarenwet 2017 vraagt ook dat je nevenwerk meldt dat de belangen van het werk kan raken.)</p>
<p><b>Hoe?</b> Vooraf en schriftelijk, met het formulier ‘Nevenwerkzaamheden melden of beëindigen’ (art. 4 lid 2), bij je leidinggevende (Mark) of P&amp;O. Vermeld het soort werk en de globale omvang. Het afdelingshoofd geeft de toestemming (art. 5 lid 4).</p>
<p><b>Betaald werk elders</b> (een arbeidsverhouding)? Dan houd je je aan de Arbeidstijdenwet (art. 6 onder c). De werk- en rusttijden gelden dan voor al je werkgevers samen.</p>
<p><b>Het blok “Ander werk” onder Uren vervangt de melding niet.</b> Het is vrijwillig en alleen bedoeld voor de rusttijdsignalen. Je vult per dag alleen de datum en de begin- en eindtijd in, geen werkgever, bedrag of omschrijving. De app waarschuwt als je rust of werktijd samen met je werk hier te krap wordt (minstens 11 uur rust binnen 24 uur, één keer per 7 dagen 8 uur; hoogstens 12 uur per dienst en 60 uur per week). Mark en Geert zien alleen dát er een signaal is, niet je tijden of waar je werkt. Deze uren tellen nergens anders mee: niet voor ORT, overwerk, tijd-voor-tijd, AFAS of het jaaroverzicht.</p>

<h3>Scholing, beschikbaarheidsdienst, sterdag</h3>
<ul>
<li><b>Scholing / opleiding</b>: Mark kan een dienst als soort “Scholing / opleiding” inroosteren. Tijd voor een verplichte opleiding telt als werktijd (regeling Opleidingen art. 3 lid 4). <b>ORT</b>: de CAO en het handboek maken geen uitzondering voor scholing. ORT geldt als je “op onregelmatige uren werkt” (CAO art. 3.11 lid 1), en het handboek zegt dat je over uren “welke door de medewerker worden gewerkt op onregelmatige tijden” ORT krijgt (Werktijden en verlofregeling Posthuis Theater art. 3 lid 4). Staat de scholing in je rooster, dan krijg je dus ORT over de onregelmatige uren, net als bij elke andere dienst. Staat de scholing níét in je rooster, dan telt de tijd als overwerk en krijg je overwerktoelage zonder ORT (zelfde regel als bij ander werk buiten het rooster). Een opleiding die je zelf wilt volgen (opleidingsbehoefte) is in principe eigen tijd (Opleidingen art. 4 lid 4); die hoort niet als scholing in het rooster.</li>
<li><b>Beschikbaarheidsdienst</b>: Mark registreert wanneer je beschikbaar moet zijn. Je ziet die diensten in de AFAS-hulp. Daarvoor bestaat een toelage volgens CAO art. 3.13 (werktijdenregeling art. 13; voor techniek art. 14 lid 4): 5% van het uurloon op maandag t/m vrijdag en 10% op zaterdag, zondag en feestdagen; vanaf 1-1-2026 gerekend over het maximumsalaris van schaal 8. De app rekent geen bedragen uit. Word je opgeroepen, vul de gewerkte uren dan in als gewone uren: daarover krijg je ook overwerkvergoeding (art. 3.19 lid 7) en de toelage loopt door. Voor de toelage zelf voer je niets in AFAS in (er is geen tegel); Mark kan in de app een overzicht voor P&amp;O maken.</li>
<li><b>Sterdag</b>: één dag buitengewoon verlof voor een evenement of activiteit van de gemeente of de personeelsvereniging, na toestemming van Mark (werktijdenregeling art. 7). Het handboek zegt niet hoe vaak je die dag krijgt (bijvoorbeeld per jaar). Vraag je in hetzelfde kalenderjaar nog een sterdag aan, dan geeft de app alleen een signaal; Mark beslist. Aanvragen onder Vrij &amp; ruilen.</li>
</ul>

<h3>Zomer- en wintertijd</h3>
<p>In de nacht dat de klok terug gaat (laatste zondag van oktober) duurt het uur 02:00–03:00 twee keer: wie dan doorwerkt, krijgt dat uur extra mee. In de nacht dat de klok vooruit gaat (laatste zondag van maart) bestaat 02:00–03:00 niet: dat uur telt niet mee. De app rekent dit zelf. Sinds v1.47 rekent de app ook de toeslagen op die dagen minuut voor minuut op de echte kloktijd: de zondag loopt tot 24:00 (100%), ook als de klok die nacht verzet is.</p>

<h3>Offline gebruik</h3>
<p>De laatste gegevens blijven op je toestel staan. Wijzigingen die je offline doet, gaan in een wachtrij en worden verstuurd zodra je weer online bent. De wachtrij hoort bij jouw account en wordt gewist als je uitlogt. Vraagt een uren-regel om een reden (Arbeidstijdenwet), dan vraagt de app die bij het versturen. Lukt versturen na 5 pogingen niet, of weigert de server, dan zie je bovenin een melding met de regel en kun je hem opnieuw proberen of weggooien. Een echte app-installatie (service worker) werkt op script.google.com meestal niet betrouwbaar, omdat de web-app in een Google-frame draait. Op telefoon kun je de pagina wel aan je beginscherm toevoegen; het voelt als een app, maar de cache is beperkt tot wat de pagina zelf bewaart.</p>

<h3>Donkere modus</h3>
<p>Tik op het maan/zon-icoon rechtsboven. Prettiger in een donkere zaal of achter het toneel.</p>

<h3>Rechten</h3>
<div class="table-wrap"><table class="data"><thead><tr><th>Functie</th><th>Medewerker</th><th>Planner</th><th>Hoofd techniek</th></tr></thead><tbody>
${(window.Util&&Util.RECHTENMATRIX?Util.RECHTENMATRIX:[]).map(function(r){return '<tr><td>'+(boot&&boot.rechten&&boot.rechten.planner?r.functie:String(r.functie).replace(/^Ovatic, /,''))+'</td><td>'+r.medewerker+'</td><td>'+r.planner+'</td><td>'+r.hoofd+'</td></tr>'}).join('')||'<tr><td colspan="4">Matrix wordt geladen met de app.</td></tr>'}
</tbody></table></div>
<p class="tiny">Mark is hoofd techniek én planner (schaal 10). Alle rechten worden ook op de server gecontroleerd.</p>
</article>`;
  var pdfBtn=pg.querySelector('#hulp-pdf-btn');
  if(pdfBtn)pdfBtn.onclick=function(){var X=window.PP_X||{};if(X.openHandleiding){X.openHandleiding(pdfBtn);return}if(X.toast)X.toast('Werk de app bij om de handleiding te openen.');};
  window.PP_NIEUW(pg); // v1.48.8: Wat is er nieuw (weggeklapt)
  if(!(boot&&boot.rechten&&boot.rechten.planner))pg.querySelectorAll('.ovatic-only').forEach(function(x){x.remove()}); // v1.48.7 (t676u): Ovatic alleen voor Hoofd techniek/Planner
};


/* v1.48.45: pagina "App installeren". Zit in dit deel zodat hij pas geladen wordt als je hem opent. Gebruikt de hulpfuncties uit PP_X. */
window.PP_INSTALL=function(pg,boot){
  var X=window.PP_X||{},esc=X.esc,API=X.API;
  pg.innerHTML='<article class="help card inst"><h1>App installeren</h1><p class="tiny" id="inst-laden">Gegevens laden…</p></article>';
  API('getAppInstallatie',{}).then(function(d){if(pg.isConnected)teken(d)}).catch(function(e){var x=pg.querySelector('#inst-laden');if(x)x.textContent='De gegevens konden niet worden geladen ('+String(e&&e.message||e)+'). Probeer het later opnieuw.'});
  function mb(n){n=Number(n)||0;return n?(n/1048576).toFixed(1).replace('.',',')+' MB':''}
  function a(url,tekst,cls){return '<a'+(cls?' class="'+cls+'"':'')+' href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(tekst)+'</a>'}
  function dlKnop(x,tekst){return x?'<p>'+a(x.url,tekst,'btn small')+' <span class="tiny">'+esc(x.naam)+(x.grootte?' · '+mb(x.grootte):'')+'</span></p>':'<p class="muted">Nog geen download beschikbaar.</p>'}
  function dat(s){s=String(s||'');return s?s.slice(8,10).replace(/^0/,'')+'-'+s.slice(5,7)+'-'+s.slice(0,4)+(s.length>10?' '+s.slice(11,16):''):''}
  var ST={nieuw:['warn','aangevraagd'],toegevoegd:['ok','op de lijst gezet'],afgewezen:['bad','afgewezen']};
  function stPill(s){var x=ST[s]||ST.nieuw;return '<span class="pill '+x[0]+'">'+x[1]+'</span>'}
  function teken(d){
    var dl=d.downloads||{},plat=window.PP_PLATFORM||{},intern=/\/internaltest\//.test(d.playUrl||''),eig=String(d.eigenEmail||'');
    var gm=/@(gmail|googlemail)\.com$/i.test(eig)?eig:'';
    var h='<article class="help card inst"><h1>App installeren</h1><p class="lede">De Planning Posthuis is er als app voor iPhone en iPad, Android, Mac (macOS), Windows, Linux en als snelle web-app voor Edge of Chrome. Je logt overal in met hetzelfde e-mailadres en wachtwoord als hier. Nieuwe versies komen daarna vanzelf binnen.</p>';
    if(plat.native)h+='<div class="banner info">Je gebruikt de Android-app al. Je hoeft niets meer te installeren.</div>';
    else if(plat.naam==='desktop')h+='<div class="banner info">Je gebruikt de desktop-app al. Je hoeft niets meer te installeren.</div>';
    else if(plat.pwa)h+='<div class="banner info">Je gebruikt de web-app al. Je hoeft niets meer te installeren.</div>';
    // v1.48.86: iPhone & iPad via de App Store + Mac (macOS)
    var AS='https://apps.apple.com/nl/app/planning-posthuis/id6849673069',ua=navigator.userAgent||'';
    var isIOS=/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
    var isMac=/Macintosh/.test(ua)&&!(navigator.maxTouchPoints>1);
    var iosH='<h2 id="inst-ios">iPhone &amp; iPad (App Store)</h2><p>De iPhone- en iPad-app staat in de App Store. Je installeert hem direct vanuit de App Store; TestFlight is niet meer nodig.</p>'+
      '<p>'+a(AS,'Downloaden in de App Store','btn small')+'<br><span class="tiny">Tik in de App Store op “Download” en open daarna de app. Log in met je e-mailadres en wachtwoord van de Planning Posthuis.</span></p>'+
      '<details><summary>Liever geen App Store? Zet de web-app op je beginscherm</summary><p>Open de Planning Posthuis in Safari, tik op de deelknop en kies <em>Zet op beginscherm</em>.</p></details>';
    var macH='<h2 id="inst-mac">Mac (macOS)</h2><p>Voor MacBook en iMac (Apple Silicon en Intel, macOS 11 of nieuwer). Download het .dmg-bestand, open het en sleep <strong>Planning Posthuis</strong> naar de map <em>Programma’s</em>. Updates komen daarna vanzelf binnen.</p>'+dlKnop(dl.macos,'macOS-app (.dmg) downloaden');
    var iosTonen=isIOS,macTonen=isMac;
    if(iosTonen)h+=iosH;
    if(macTonen)h+=macH;
    // Android
    h+='<h2>Android (Google Play)</h2>';
    if(d.playUrl){
      h+='<ol class="inst-stappen">';
      if(d.groepUrl)h+='<li>Word lid van de testgroep: '+a(d.groepUrl,'Lid worden van de testgroep','btn small')+'<br><span class="tiny">Gebruik hetzelfde Google-account (Gmail) als op je telefoon.</span></li>';
      else h+='<li>Je Google-account (Gmail) moet op de testerslijst staan. Nog niet? Vul hieronder je Gmail-adres in; Steven zet je erop.</li>';
      h+='<li>Open op je telefoon de testlink: '+a(d.playUrl,'Testlink Google Play','btn small')+'<br><span class="tiny">Tik op “Tester worden” of “Uitnodiging accepteren” en daarna op “Downloaden in Google Play”.</span></li>';
      h+='<li>Installeer de app en log in met je e-mailadres en wachtwoord van de Planning Posthuis.</li></ol>';
      if(intern)h+='<p class="tiny">Zolang Google de app nog controleert, heet hij in de Play Store “nl.posthuis.planning (unreviewed)”. Dat is normaal.</p>';
    } else h+='<p class="muted">De link naar Google Play is nog niet ingesteld.</p>';
    var mij=d.mijnAanvraag;
    h+=(d.groepUrl?'<details class="inst-aanvraag"><summary>Lukt het niet met de groep? Vraag het handmatig aan</summary>':'<div class="inst-aanvraag">')+
      '<form id="inst-f" class="row" style="align-items:flex-end;gap:8px"><div class="field"><label for="inst-mail">Gmail-adres voor de testerslijst</label><input id="inst-mail" name="email" type="email" autocomplete="email" placeholder="naam@gmail.com" value="'+esc(mij?mij.email:gm)+'"></div><div class="actions"><button class="btn small">Aanvragen</button></div></form>'+
      '<p class="tiny" id="inst-st">'+(mij?'Jouw aanvraag: '+esc(mij.email)+' '+stPill(mij.status)+' <span class="tiny">('+esc(dat(mij.aangemaakt))+')</span>':'Gebruik het Google-account dat op je telefoon staat. Met een ander adres werkt de testlink niet.')+'</p>'+
      (d.groepUrl?'</details>':'</div>');
    h+='<details><summary>Geen Google Play? Download de APK</summary><p>Download het installatiebestand op je telefoon en open het. Android vraagt dan of je installeren uit deze bron toestaat.</p>'+dlKnop(dl.android,'Android-app (APK) downloaden')+'<p class="tiny">Kies óf Google Play óf de APK, niet allebei: ze kunnen elkaar niet bijwerken. Wil je wisselen, verwijder dan eerst de andere app.</p></details>';
    if(!iosTonen)h+=iosH;
    // Web-app (PWA) — Edge / Chrome, ook voor laptops van de gemeente Heerenveen
    var pwaBase=d.pwaUrl&&/^https:\/\//.test(d.pwaUrl)?d.pwaUrl:'';
    var pwaHref=pwaBase?(d.webUrl&&/^https:\/\/script\.google\.com\/macros\/s\//.test(d.webUrl)?pwaBase+'#api='+encodeURIComponent(d.webUrl):pwaBase):'';
    h+='<h2>Web-app (Edge / Chrome)</h2><p>Installeer de Planning Posthuis direct vanuit Microsoft Edge of Google Chrome als eigen app-venster met icoontje op je bureaublad en in het Startmenu. <strong>Ook geschikt voor laptops van de gemeente Heerenveen</strong>: geen .exe-bestand, geen SmartScreen-waarschuwing, geen Microsoft Store en geen beheerdersrechten nodig, met dezelfde snelle lokale opstart als de Windows-app.</p>';
    if(pwaHref){
      h+='<ol class="inst-stappen">'+
        '<li>Open de web-app in Microsoft Edge of Google Chrome: '+a(pwaHref,'Web-app openen (Edge / Chrome)','btn small')+'</li>'+
        '<li>Klik rechts in de adresbalk op het <strong>installatie-icoontje</strong> (schermpje met pijltje of +) en kies <strong>Installeren</strong>.<br><span class="tiny">Zie je het icoontje niet? Open het browsermenu (···) → <em>Apps</em> → <em>Deze site als een app installeren</em>.</span></li>'+
        '<li>De app opent als los venster en komt op je bureaublad en in het Startmenu. Log eenmalig in met je e-mailadres en wachtwoord (of scan de QR-code vanaf je telefoon).</li></ol>';
    } else h+='<p class="muted">De link naar de web-app is nog niet ingesteld.</p>';
    // Mac (macOS)
    if(!macTonen)h+=macH;
    // Windows (.exe)
    h+='<h2>Windows (installatiebestand .exe)</h2><p>Liever het losse Windows-installatiebestand? Download het en open het. Installeren kan zonder beheerdersrechten. Zegt Windows “Windows heeft uw pc beschermd”, kies dan “Meer informatie” en “Toch uitvoeren”.</p>'+dlKnop(dl.windows,'Windows-app downloaden');
    // Linux
    h+='<h2>Linux (Ubuntu, Debian)</h2><p>Download het .deb-bestand en open het met Software installeren, of installeer het in een terminal:</p>'+(dl.linux?'<p><code>sudo apt install ./'+esc(dl.linux.naam)+'</code></p>':'')+dlKnop(dl.linux,'Linux-app (.deb) downloaden');
    // Browser
    h+='<h2>Zonder installeren</h2><p>Je kunt de Planning Posthuis ook gewoon in de browser gebruiken'+(d.webUrl&&/^https:\/\//.test(d.webUrl)?' via '+a(d.webUrl,'deze link'):'')+'. Op je telefoon kun je de pagina via het browsermenu aan je startscherm toevoegen.</p>';
    h+='<p class="tiny">Downloads uit de officiële releases op '+a(d.releasesUrl,'GitHub')+' · versie '+esc((d.release&&d.release.tag)||'')+(d.release&&d.release.datum?' van '+esc(dat(d.release.datum)):'')+'.</p></article>';
    if(d.beheer)h+='<div class="card inst-beheer" id="inst-beheer">'+beheerHtml(d.aanvragen||[])+'</div>';
    pg.innerHTML=h;
    var f=pg.querySelector('#inst-f');
    if(f)f.onsubmit=function(e){e.preventDefault();var v=String(f.email.value||'').trim();if(!v){X.toast('Vul je Gmail-adres in.');return}
      var knop=f.querySelector('button');knop.disabled=true;
      API('saveTesterAanvraag',{email:v}).then(function(r){var st=pg.querySelector('#inst-st');
        if(st)st.innerHTML='Jouw aanvraag: '+esc(r.item.email)+' '+stPill(r.item.status)+(r.alBekend?' <span class="tiny">(stond er al)</span>':'')+(r.gmail===false?'<br><span class="tiny">Let op: dit is geen Gmail-adres. Het werkt alleen als het een Google-account is.</span>':'');
        X.toast(r.alBekend?'Dit adres is al aangevraagd':'Aangevraagd. Steven zet je op de lijst.');
        if(d.beheer)API('getAppInstallatie',{}).then(function(n){var b=pg.querySelector('#inst-beheer');if(b){b.innerHTML=beheerHtml(n.aanvragen||[]);wireBeheer()}}).catch(function(){});
      }).catch(X.fail).then(function(){knop.disabled=false})};
    wireBeheer();
  }
  function beheerHtml(l){
    var open=l.filter(function(x){return x.status==='nieuw'}).length;
    return '<h2>Aanvragen testerslijst'+(open?' <span class="pill warn">'+open+' nieuw</span>':'')+'</h2><p class="tiny">Alleen zichtbaar voor beheer. Zet een adres in Google Play Console → Testen → Interne tests → Testers (lijst “Techniek Posthuis”) en klik daarna op “Op de lijst gezet”. De links op deze pagina stel je in bij Beheer → Instellingen (appInstallPlayUrl, appInstallGroepUrl en appInstallPwaUrl).</p>'+
      (l.length?'<div class="table-wrap"><table class="data"><thead><tr><th>Wie</th><th>E-mailadres</th><th>Aangevraagd</th><th>Status</th><th></th></tr></thead><tbody>'+l.map(function(x){
        return '<tr><td>'+esc(x.persoonNaam)+'</td><td><span class="copy">'+esc(x.email)+'</span></td><td class="tiny">'+esc(dat(x.aangemaakt))+'</td><td>'+stPill(x.status)+(x.afgehandeldDoorNaam?'<div class="tiny">'+esc(x.afgehandeldDoorNaam)+' · '+esc(dat(x.afgehandeldOp))+'</div>':'')+'</td><td>'+
          (x.status==='nieuw'?'<button type="button" class="btn small" data-ta="'+esc(x.id)+'" data-st="toegevoegd">Op de lijst gezet</button> <button type="button" class="btn ghost small" data-ta="'+esc(x.id)+'" data-st="afgewezen">Afwijzen</button>':'<button type="button" class="btn ghost small" data-ta="'+esc(x.id)+'" data-st="nieuw">Terugzetten</button>')+'</td></tr>'}).join('')+'</tbody></table></div>':'<p class="muted">Nog geen aanvragen.</p>');
  }
  function wireBeheer(){
    pg.querySelectorAll('[data-ta]').forEach(function(b){b.onclick=function(){b.disabled=true;
      API('zetTesterAanvraag',{id:b.dataset.ta,status:b.dataset.st}).then(function(r){var el=pg.querySelector('#inst-beheer');if(el){el.innerHTML=beheerHtml(r.aanvragen||[]);wireBeheer()}X.toast('Bijgewerkt')}).catch(function(e){b.disabled=false;X.fail(e)})}});
  }
};


;

/* "Wat is er nieuw" (Hulp > onderaan, weggeklapt). NIEUWSTE BOVENAAN.
   Bij elke nieuwe versie: voeg bovenaan één blok toe, in gewone woorden voor collega's:
     {v:'1.48.9', datum:'2026-12-11', titel:'Korte titel', punten:['Wat is er veranderd of verbeterd.', '…']},
   en zet PP_VERSION in App.html op dezelfde versie (de test tools/test-v1488-changelog.js bewaakt dat).
   Een samenvatting van meerdere oude versies mag: {v:'1.26 – 1.33', datum:'2026-12-05' (laatste datum), titel:'…', punten:[…], samenvatting:true}.
   Houd het neutraal: geen namen of persoonlijke situaties, geen details over beveiliging, geen AFAS-saldi of bedragen, geen interne discussies. Kort: liefst 2 tot 5 punten. */
window.PP_CHANGELOG=[
 {v:'1.48.86',datum:'2026-12-26',titel:'iPhone en iPad direct uit de App Store bij App installeren',punten:['Op de pagina App installeren staat bij iPhone & iPad nu de directe link naar de App Store.','De app is daarmee direct te installeren vanuit de App Store op iPhone en iPad; TestFlight is niet meer nodig.','Wie de app eerder via TestFlight heeft geïnstalleerd, kan hem gewoon blijven gebruiken en via de App Store bijwerken.']},
 {v:'1.48.85',datum:'2026-12-23',titel:'Rapportengeschiedenis en duidelijk verslag bij AFAS-verlofkaartcontrole',punten:['Elk gecontroleerd AFAS-verlofkaartrapport wordt voortaan als compact verslag opgeslagen (zonder pdf en zonder personeelsnummers) en is per medewerker terug te lezen onder Ingediende rapporten.','Het verslag toont nu een duidelijke driedeling: Wat klopt (groen), Mogelijke verschillen en Advies, met de uitgelezen AFAS- en app-regels nog steeds uitklapbaar.','Komt een positief TvT-verschil overeen met recent afgevinkt overwerk dat nog niet op de AFAS-verlofkaart staat, dan meldt de controle dit automatisch als mogelijk nog in afwachting van goedkeuring door Geert in AFAS.']},
  {v:'1.48.84',datum:'2026-12-23',titel:'Weekenddagen tellen zonder rooster niet meer mee bij vakantie en verlof',punten:['Bij een goedgekeurde vakantie-, verlof- of ziekmelding over een weekend worden zaterdag en zondag zonder geplande dienst niet meer meegeteld als contracturen ÷ 5 in het weekoverzicht en de AFAS-hulp.','Staat er op een zaterdag of zondag wél een geplande dienst (vanaf 2027), dan blijven de geroosterde uren en eventuele doorlopende ORT bij ziekte gewoon meetellen.']},
 {v:'1.48.83',datum:'2026-12-23',titel:'Freelancers met geblokkeerd oud account weer zichtbaar en AFAS-verlofkaart via tijdelijke ophaallink',punten:['Een actieve freelancer wordt niet meer verborgen als er nog een geblokkeerd oud medewerkersaccount met dezelfde voornaam bestaat, en het oude account verschijnt niet meer dubbel in het weekrooster.','Bij de AFAS-verlofkaartcontrole wordt de pdf niet meer direct in het webhookbericht meegestuurd, maar tijdelijk (maximaal 30 minuten, zonder Drive of Sheet) via een ondertekende ophaallink aangeboden en direct opgeruimd zodra de controle klaar is.']},
 {v:'1.48.82',datum:'2026-12-23',titel:'AFAS-hulp: controle-regel toont eerst nog in te dienen regels',punten:['De controle-regel onder elk AFAS-formulier (Onregelmatige dienst, Overwerk, Reisdagen, Kilometervergoeding en Tijd voor Tijd) toont standaard alleen de totalen van de regels die nog niet zijn afgevinkt. Zo kun je het resultaat in AFAS direct één-op-één nalopen.','Klap je de regel uit, dan zie je het al afgevinkte deel, het volledige maandtotaal en de bestaande uitleg over toeslagpercentages en CAO-regels.','De controle-regel werkt direct bij zodra je een regel afvinkt of weer uitvinkt.']},
 {v:'1.48.81',datum:'2026-12-23',titel:'Ovatic-melding weg van beginscherm en freelancers uit AFAS-achterstand team',punten:['De waarschuwing over Ovatic-voorbeelddata op het beginscherm is weggehaald, omdat Ovatic voorlopig nog niet wordt gekoppeld. De Ovatic-koppeling en -export in Beheer blijven behouden voor later.','Wie inmiddels als freelancer werkt, telt niet meer mee bij AFAS-achterstand team.']},
 {v:'1.48.80',datum:'2026-12-23',titel:'macOS-app (MacBook / iMac) en iPhone via TestFlight bij App installeren',punten:['Op de pagina App installeren staat nu ook de desktop-app voor Mac (macOS, universeel voor Apple Silicon en Intel) als .dmg-download, inclusief automatische updates.','De tijdelijke installatie voor iPhone en iPad via TestFlight staat er nu met duidelijke uitleg bij, tot de App Store-versie beschikbaar is.']},
 {v:'1.48.79',datum:'2026-12-22',titel:'Niet meer dubbel inplannen en freelancers met beschikbaarheid in de roosterexport',punten:['Dezelfde medewerker of freelancer kan niet meer twee keer op dezelfde activiteit worden ingepland. Je krijgt dan de melding dat die persoon al ingepland staat; in de ploeglijst staat bij die namen “staat al ingepland”.','Een bestaande dienst wijzigen werkt gewoon zoals altijd.','In de roosterexport krijgt een freelancer nu ook een kolom als er in die maand alleen beschikbaarheid is opgegeven, zoals niet beschikbaar. Die dagen staan als x in zijn kolom.']},
 {v:'1.48.78',datum:'2026-12-19',titel:'iPhone & iPad via TestFlight bij App installeren',punten:['Op de pagina App installeren staat nu ook iPhone & iPad (TestFlight): installeer de gratis TestFlight-app van Apple en tik op de knop om Planning Posthuis te installeren.','Op een iPhone of iPad staat deze optie bovenaan; Zet op beginscherm blijft als alternatief beschikbaar.']},
 {v:'1.48.77',datum:'2026-12-19',titel:'AFAS-verlofkaart controleren (AI-controle)',punten:['Nieuw onder Jij → AFAS-verlofkaart (in het Meer-menu op mobiel): upload je AFAS Verlofkaart (pdf) om met één klik te controleren of je TvT- en vakantiesaldo gelijk lopen met Planning Posthuis.','Gebruikt de bestaande ondertekende Grok Bot-koppeling (type verlofkaart-controle) plus een deterministische vergelijking in de app: herkent openstaande diensten, al in AFAS verwerkte regels en een ontbrekend beginsaldo.','Privacy: de pdf wordt niet opgeslagen in Drive, de Sheet of logs, en personeelsnummers worden nooit bewaard of getoond. De app past niets automatisch aan.']},
{v:'1.48.76',datum:'2026-12-19',titel:'Feestdagen en sluitingsdagen sluiten aan op AFAS (vanaf 2027)',punten:['Vanaf 1 januari 2027 boekt AFAS doordeweekse feestdagen (ook elk jaar 5 mei) en de verplichte sluitingsdagen (Goede Vrijdag, vrijdag na Hemelvaart) zelf in als contracturen ÷ 5. De AFAS-hulp vraagt daarvoor geen feestdagen-TvT meer.','De weekbalans telt die uren altijd mee, ook als je niet geroosterd stond of die dag hebt gewerkt. Bij 20 u contract: 16 u werken in zo’n week = 0, 20 u = +4 u TvT.','De verplichte sluitingsdagen gaan, net als in AFAS, van het vakantiesaldo af.','AFAS-hulp: “Uit AFAS verwijderd” vraagt nu eerst om bevestiging, omdat je een ingediende aanvraag in AFAS niet zelf kunt aanpassen.','100% feestdag-ORT op officiële feestdagen blijft; de sluitingsdagen geven geen feestdag-ORT. 2026 blijft ongewijzigd.']},
 {v:'1.48.75',datum:'2026-12-19',titel:'Web-app (Edge / Chrome) toegevoegd bij App installeren',punten:['Op de pagina App installeren staat nu naast het Windows-installatiebestand (.exe) ook de optie Web-app (Edge / Chrome).','Deze web-app is ook geschikt voor laptops van de gemeente Heerenveen: geen .exe, geen SmartScreen-waarschuwing, geen Microsoft Store en geen beheerdersrechten nodig.','Na installatie in Edge of Chrome opent de Planning Posthuis als eigen app-venster op je bureaublad en in het Startmenu, met dezelfde snelle lokale opstart.']},
 {v:'1.48.74',datum:'2026-12-19',titel:'Handleiding (pdf) toegevoegd bij Hulp',punten:['Bovenaan bij Hulp staat nu een knop “Handleiding (pdf)” voor de uitgebreide handleiding met schermafbeeldingen.','De handleiding begint met het invullen van uren; de beheerfuncties staan achteraan.','De pdf wordt pas opgehaald wanneer je op de knop klikt, zodat de app even snel blijft opstarten.']},
 {v:'1.48.73',datum:'2026-12-18',titel:'AFAS-hulp: gesplitste zomervakantieweek veilig afvinken',punten:['In een zomerweek die is gesplitst in vakantieverlof en een restant TvT opnemen, heeft de TvT-regel nu een eigen herkenning.','Als je dat TvT-restant afvinkt, blijft de vakantieregel van die week gewoon staan en veranderen het TvT-saldo en vakantiesaldo niet.','Al eerder afgevinkte zomerweken blijven ongewijzigd.']},
 {v:'1.48.72',datum:'2026-12-18',titel:'Feestdagen 2026 tellen nog niet mee in de app; vanaf 2027 automatisch',punten:['In 2026 verschijnt er in de AFAS-hulp geen regel meer om TvT bij te schrijven voor feestdagen (ook niet in december). De compensatie voor 2026 gaat handmatig met één keer de wekelijkse contracturen.','In de feestdagentabel en het jaaroverzicht van 2026 tellen feestdagen niet meer mee in aanspraak, te boeken of totalen.','Vanaf 1 januari 2027 berekent de app de feestdagen per maand automatisch. De 100% ORT voor gewerkte uren op een feestdag blijft ongewijzigd.']},
 {v:'1.48.71',datum:'2026-12-18',titel:'AFAS-hulp: zomervakantie eerst uit vakantieverlof, daarna gewone TvT',punten:['In de zomervakantie (juli en augustus, of de ingestelde zomersluiting) geeft de AFAS-hulp uren die anders als TvT opnemen zouden staan eerst aan als op te nemen vakantieverlof, totdat het vakantiesaldo op 0 staat.','De uren die daarna nog tekortkomen, staan weer als gewone TvT opnemen.','Al afgevinkte regels en weken vóór een beginsaldo blijven ongewijzigd. Zomerweken worden niet dubbel geteld bij het TvT-saldo.']},
 {v:'1.48.70',datum:'2026-12-18',titel:'AFAS-hulp: afgevinkte regels terugzien in de Linux-, Windows- en Android-app',punten:['In de Linux-, Windows- en Android-app bleven de afgevinkte regels verborgen als je in de AFAS-hulp op het blokje “x/y ingevoerd” klikte. Dat is hersteld: de afgevinkte regels staan er nu ook in de app weer tussen, net als in de webversie.','Zet je zo’n vinkje uit, dan is het afvinken ongedaan gemaakt. Nog een klik op het blokje verbergt de afgevinkte regels weer.']},
 {v:'1.48.69',datum:'2026-12-18',titel:'AFAS-hulp: afgevinkte regels terugzien en terugzetten',punten:['In de AFAS-hulp is het blokje “x/y ingevoerd” rechtsboven in een formulier nu aanklikbaar, ook als er nog open regels zijn.','Na een klik staan de al afgevinkte regels van dat formulier er weer tussen, gedimd en met hun vinkje. Zet je zo’n vinkje uit, dan is het afvinken ongedaan gemaakt en staat de regel weer open. Nog een klik op het blokje verbergt de afgevinkte regels weer.','Formulieren die helemaal klaar zijn, werken zoals voorheen met de knop “Klaar ✓”.']},
 {v:'1.48.68',datum:'2026-12-17',titel:'Overwerk buiten het rooster zonder akkoordmelding',punten:['Overwerk buiten het rooster telt meteen als overwerk. Het gaat niet meer naar Mark voor akkoord en geeft geen melding meer in de app.','Hoofd techniek kan overwerk nog wel afwijzen bij Uren (knop Afwijzen). Het telt dan als plus-TvT, zonder overwerktoeslag. Met Goedkeuren kan dat later weer worden teruggedraaid.']},
 {v:'1.48.67',datum:'2026-12-17',titel:'Startdatum app-gegevens 27 april 2026 en voorstellingen bij Uren invullen',punten:['De startdatum van de app-gegevens staat nu op maandag 27 april 2026 (week 18). Feestdagen vanaf die datum worden in de AFAS-hulp berekend.','Feestdagen op of vóór de datum van een beginsaldo-correctie zitten al in dat beginsaldo en worden niet opnieuw als “TvT bijschrijven” voorgesteld.','Bij Uren invullen toont de keuzelijst “Voorstelling” alleen voorstellingen van vandaag en de afgelopen 30 dagen, nieuwste eerst. Zet je de datum op een oudere dag, dan komen de voorstellingen van die maand erbij.']},
 {v:'1.48.66',datum:'2026-12-17',titel:'AFAS-hulp: beginsaldo en al ingevoerde weken',punten:['Een beginsaldo-correctie is de stand waarmee AFAS op die datum begint. De weken daarvoor zitten al in dat beginsaldo en worden in de simulatie niet opnieuw meegeteld.','TvT-regels die al in AFAS zijn ingevoerd, blijven staan zoals ze zijn ingevoerd. Ze worden niet meer met terugwerkende kracht op “gewijzigd, opnieuw invoeren” gezet door de regel dat AFAS niet onder 0 kan.','Voor weken die nog ingevoerd moeten worden, blijft de verrekening gelden: minuren worden afgetopt op het beschikbare saldo, openstaande minuren worden later verrekend met meeruren en overwerk.','Een regel die door de vorige versie op “gewijzigd” was gezet, telt weer als ingevoerd. Daardoor klopt ook de teller “Nog in te voeren (alle maanden)” weer.']},
 {v:'1.48.65',datum:'2026-12-17',titel:'AFAS-hulp: afvinken van een gewijzigde regel blijft bewaard',punten:['Als een regel in de AFAS-hulp door de aanpassing voor TvT onder 0 was gewijzigd, sprong het vinkje na het afvinken weer terug naar “gewijzigd, opnieuw invoeren”. Dat is hersteld: het vinkje blijft nu staan.']},
 {v:'1.48.64',datum:'2026-12-17',titel:'AFAS-hulp: TvT niet onder 0 in AFAS',punten:[
  'AFAS kan niet onder 0 met tijd-voor-tijd. Kom je in de min, dan zegt de AFAS-hulp niet meer dat je meer TvT moet opnemen dan er in AFAS staat. Wat niet opgenomen kan worden, blijft openstaan.',
  'Bouw je later weer TvT op (meeruren, plus-TvT of overwerk), dan wordt die eerst verrekend met de openstaande minuren. Pas wat daarna overblijft, vul je in AFAS in als opbouw.',
  'Bij openstaande minuren staat erbij hoeveel uur er nog te verrekenen is. Het TvT-saldo in de app zelf kan gewoon negatief zijn en verandert niet.'
 ]},
 {v:'1.48.63',datum:'2026-12-17',titel:'Weekdoel naar 0 TvT klopt nu',punten:[
  'In het weekdoel tellen nu ook diensten op zaterdag en zondag mee bij de ingeplande uren.',
  'Het doel van een week verandert niet meer door wat er in die week zelf is ingeroosterd. Wat er in een week is ingeroosterd, werkt door in het doel van de weken erna.',
  'Is een week voorbij, dan tellen de gewerkte uren van die week via het TvT-saldo. Staat er in een toekomstige week al gewerkte uren, dan tellen die in plaats van wat er geroosterd was.'
 ]},
 {v:'1.48.62',datum:'2026-12-16',titel:'Sneller opslaan op meer plekken',punten:[
  'Beschikbaarheid, overdrachtsnotities, correcties op tijd voor tijd en vakantieverlof, en het bewerken van een persoon zijn meteen zichtbaar zoals ingevoerd. Het opslaan gebeurt op de achtergrond. Mislukt het opslaan, dan wordt de wijziging teruggezet en verschijnt een melding.',
  'Bij Website-controle staat een verschil tijdens het opslaan op “opslaan…”. Pas als het opslaan gelukt is, telt het als afgehandeld.',
  'Opgelost: het saldo-overzicht met de correcties bij Mijn gegevens werd door een fout in de code niet getoond. Het staat er nu weer.'
 ]},
 {v:'1.48.61',datum:'2026-12-16',titel:'Rooster: korter urenblok bij de naam',punten:[
  'In het rooster staat bij de naam van elke medewerker nu op de tweede regel het contract, bijvoorbeeld “32u contract”, en op de derde regel ingepland / weekdoel, bijvoorbeeld “8,5 / 35,9”. De balk vult zich naar ingepland ÷ weekdoel, maximaal 100%. Is er geen weekdoel, dan vult de balk zich zoals voorheen naar het contract.',
  'De tekst “zomercomp.” en “naar 0 TvT” staat niet meer in dit blok. Dit blok blijft alleen zichtbaar voor planners, hoofd techniek en appbeheerders.',
  'Een dienst toevoegen, wijzigen of weghalen in het rooster is meteen zichtbaar. Het opslaan gebeurt op de achtergrond. Mislukt het opslaan, dan wordt de dienst teruggezet en verschijnt een melding.'
 ]},
 {v:'1.48.60',datum:'2026-12-16',titel:'Zomersluiting',punten:[
  'De zomersluiting kan per jaar worden vastgelegd (Beheer → Locaties & sluiting). De uren van de sluiting gaan eerst van het vakantieverlof af; wat daarboven komt, gaat van het tijd-voor-tijd-saldo af en staat daar als eigen regel.',
  'Planners zien bij Uren per maand en in het rooster hoeveel uur per week extra nodig is om het verschil met de sluiting te compenseren.',
  'Planners zien in het rooster per persoon en per toekomstige week de ingeplande uren en het weekdoel om aan het eind van de komende zomersluiting op 0 tijd voor tijd uit te komen, bijvoorbeeld 12 / 20u / doel 16. Het doel wordt gelijk verdeeld over de werkbare weken tot het begin van de sluiting; al ingeroosterde uren tellen mee en een doel is nooit lager dan 0. Na elke roosterwijziging wordt het opnieuw berekend.'
 ]},
 {v:'1.48.59',datum:'2026-12-16',titel:'Bovenwettelijk vakantieverlof',punten:[
  'Bij Mijn gegevens → Saldo Vakantieverlof telt het perioderecht nu ook het bovenwettelijke deel mee: 1,6 uur per contractuur per jaar, bovenop het wettelijke deel. Bij 20 uur per week is dat 80 + 32 = 112 uur per jaar.',
  'Onder het perioderecht staat hoeveel daarvan wettelijk en hoeveel bovenwettelijk is. Wijzigt je contract in het jaar, dan worden beide delen per dag naar rato berekend.'
 ]},
 {v:'1.48.58',datum:'2026-12-16',titel:'Correctie tijd voor tijd zonder bevestiging',punten:[
  'Een correctie op je saldo Tijd voor Tijd of Vakantieverlof telt meteen mee. Bevestigen door hoofd techniek is niet meer nodig, en je kunt je eigen correctie ook weer verwijderen.',
  'Correcties die nog op “wacht op bevestiging” stonden, tellen nu ook mee.'
 ]},
 {v:'1.48.57',datum:'2026-12-16',titel:'Onderhoud achter de schermen',punten:[
  'Beheerwijzigingen in de gegevens die niet via de app zelf gaan, krijgen nu altijd eerst automatisch een reservekopie en worden vastgelegd. Voor jou verandert er niets.'
 ]},
 {v:'1.48.56',datum:'2026-12-16',titel:'AFAS-hulp: resultaat zoals in AFAS · saldo bij een correctie',punten:[
  'In de AFAS-hulp staat onder de regels van Tijd voor Tijd (bijschrijven) een blok “Resultaat” met dezelfde kolommen als AFAS: aantal uren, soort vergoeding, percentage, verlof en uitbetalen. Zo kun je je invoer in AFAS controleren.',
  'Bij Mijn gegevens → Saldo Tijd voor Tijd zie je nu het saldo volgens de app op de datum van de correctie, opgebouwd zoals in AFAS Mijn verlof. Vul je “Saldo volgens AFAS” in, dan rekent de app de correctie zelf uit. Zelf invullen kan nog steeds.',
  'Nieuw op dezelfde plek: Saldo Vakantieverlof, met het perioderecht per jaar (contracturen ÷ 36 × 144, naar rato als het contract wijzigt) en dezelfde correctie met “Saldo volgens AFAS”. Opgenomen vakantie wordt hier nog niet van afgetrokken.'
 ]},
 {v:'1.48.55',datum:'2026-12-16',titel:'Dienst wijzigen vanuit het rooster',punten:[  'Tik je als planner in het rooster op een geplande dienst, dan opent het Ploeg-venster meteen met die dienst in het formulier. Je kunt de dagdelen, begin, eind en rol aanpassen en opslaan met “Opslaan”.',  'Kies je in het Ploeg-venster bij Vast personeel of Of freelancer iemand die al op de activiteit staat, dan wordt het formulier gevuld met die dienst en kun je die met “Opslaan” wijzigen.',  'Iemand nieuw toevoegen werkt zoals voorheen met “Toevoegen”. Met “Annuleren” ga je van wijzigen terug naar toevoegen.' ]}, {v:'1.48.54',datum:'2026-12-16',titel:'Printbaar maandrooster: rollen onder werkelijk',punten:[
  'Op het printbare maandrooster (A3) staat bij de gewone rol techniek geen rol meer. Alleen bij een specifieke rol staat die er, klein onder “werkelijk” in plaats van onder de begintijd bij “rooster”.',
  'De rollen zijn kort (hoogstens 7 tekens): licht, geluid, tr.wand, video, TL, FOH, toneel, hand, kantoor en klussen. Bij een activiteit van het soort Kantoor staat “kantoor”.',
  'De tijden op het rooster zijn groter.',
  'Bij Rol kun je nu ook “kantoor” en “klussen” kiezen.',
  'Op het printbare maandrooster staan de dagen kort (ma, di, wo, do, vr, za, zo) en de datum zonder jaar (bijvoorbeeld 4-1). Daardoor is er meer ruimte voor de tijdkolommen.'
 ]},
 {v:'1.48.53',datum:'2026-12-15',titel:'Printbaar maandrooster: rollen en bredere activiteitenkolom',punten:[
  'Op het printbare maandrooster (A3) staat bij elke dienst nu de rol (bijvoorbeeld licht, geluid, trekkenwand of video), klein onder de begintijd. Staat er geen rol bij de dienst, dan is het techniek.',
  'De kolom met de activiteit is breder en de notitie wordt niet meer afgekapt: de hele tekst staat op papier. De tijdkolommen per medewerker zijn daarvoor iets smaller geworden.'
 ]},
 {v:'1.48.52',datum:'2026-12-15',titel:'Uren per maand: wat is er ingeroosterd',punten:[
  'Nieuw in Beheer (voor planners en de appbeheerder): het tabblad “Uren per maand”. Kies een maand en je ziet per medewerker hoeveel uur er is ingeroosterd, met de norm en het verschil, en het aantal diensten. Onderaan staat het totaal. Freelancers staan apart.',
  'De cijfers zijn dezelfde als op het printbare maandrooster (uren van de diensten in het rooster, zonder pauzes). Het scherm is alleen om te bekijken; er verandert niets in de planning.'
 ]},
 {v:'1.48.51',datum:'2026-12-15',titel:'Locatie Kantoor staat nog maar één keer in de lijst',punten:[
  'Een locatie die dubbel in de gegevens stond, wordt nu één keer getoond in de locatiekeuze en onder Beheer → Locaties. Er is niets verwijderd of gewijzigd in de gegevens zelf.'
 ]},
 {v:'1.48.50',datum:'2026-12-15',titel:'Locatie “Kantoor”',punten:[
  'Bij een activiteit kun je nu ook de locatie “Kantoor” kiezen, naast de zalen. Kantoor is geen zaal op de website en telt dus niet mee in de website-controle.'
 ]},
 {v:'1.48.49',datum:'2026-12-15',titel:'Nieuw soort “Kantoor” · rol kiezen in de ploeg-planning',punten:[
  'Bij een activiteit kun je nu als soort “Kantoor” kiezen (bij Type, naast Vergadering en Onderhoud). Kantoor telt als interne activiteit en wordt niet als voorstelling met de website vergeleken.',
  'In het Ploeg-venster is Rol nu een keuzelijst: techniek (standaard), licht, geluid, trekkenwand, video en de andere bestaande rollen. Bestaande diensten blijven zoals ze waren.'
 ]},
 {v:'1.48.48',datum:'2026-12-15',titel:'Uren invullen: “geen overwerk” aan te vinken',punten:[
  'Heb je buiten het rooster gewerkt op eigen initiatief, dan kun je bij het invullen van je uren aanvinken dat het geen overwerk is. Standaard staat het vinkje uit: tijd buiten het rooster telt dan gewoon als overwerk, zoals altijd.',
  'Met het vinkje aan telt die tijd als plus-tijd-voor-tijd, zonder overwerktoeslag, en hoeft Mark er niets voor goed te keuren. Haal je het vinkje weg, dan wordt het weer gewoon overwerk en gaat het naar Mark voor akkoord.'
 ]},
 {v:'1.48.47',datum:'2026-12-15',titel:'Website-controle: scanresultaat verschijnt vanzelf · foutmelding na wisselen van tabblad weg',punten:[
  'Website-controle: na “Maand laten scannen” (of de hele website) ververst de pagina zichzelf zodra de scan klaar is, zodat je de nieuwe verschillen meteen ziet. Je hoeft niet meer te herladen.',
  'Wissel je in Beheer snel van tabblad, dan kon er een foutmelding verschijnen (bijvoorbeeld bij Personeel of Planning voorstellen). Dat is opgelost.'
 ]},
 {v:'1.48.46',datum:'2026-12-15',titel:'Website-controle: afgehandeld netjes weggeklapt · maand laten scannen · activiteit verwijderen',punten:[
  'Website-controle: neem je een voorstel over (activiteit toevoegen of titel overnemen) en sla je het op, dan staat dat verschil meteen als afgehandeld. Afgehandelde verschillen staan weggeklapt onder “Afgehandeld” en je kunt ze terugzetten. Een nieuwe controle zet een afgehandeld verschil niet opnieuw open, tenzij het verschil zelf is veranderd.',
  'Website-controle: naast de hele website kun je nu ook één maand laten scannen.',
  'Een activiteit die dubbel is aangemaakt kun je verwijderen (Beheer → Activiteiten → activiteit openen → Verwijderen). De app vraagt om bevestiging en waarschuwt als er mensen op zijn ingeroosterd. Verwijderen wist niets: onder Beheer → Verwijderde activiteiten kun je een activiteit terugzetten, met de ingeroosterde mensen erbij.']},
 {v:'1.48.45',datum:'2026-12-15',titel:'Technische lijst uploaden vanuit het rooster · pagina App installeren · foutmelding blijft in beeld',punten:[
  'Tik je als planner of hoofd techniek in het rooster op een activiteit, dan staan in het Ploeg-venster nu ook de technische lijsten. Je kunt er direct een lijst uploaden (slepen of “Bestand kiezen”). Die komt in Drive bij de voorstelling en wordt net als anders gelezen door de lijst-analyse.',
  'Nieuwe pagina “App installeren” (in het menu onder Jij): uitleg en downloads voor Android (Google Play), Windows en Linux. Wie nog niet op de testerslijst van Google Play staat, kan daar zijn Gmail-adres opgeven; de appbeheerder krijgt dan een melding.',
  'Wordt een opslag in een venster geweigerd (bijvoorbeeld bij Persoon bewerken), dan blijft de foutmelding als rode balk in het venster staan tot je het opnieuw probeert.',
  'Appbeheerder met extra rechten: e-mailadres van een collega wijzigen, een nieuwe uitnodiging maken en een wachtwoord-reset sturen kan nu ook. Dat wordt gelogd. Een e-mailadres dat al bij een ander staat, weigert de app.']},
 {v:'1.48.44',datum:'2026-12-13',titel:'Sneller laden en rekenen · klikbare meldingen · notities in het rooster · afvinklijst met meerdere namen',
  punten:['De app laadt en rekent sneller: de berekening van overwerk en ORT is flink versneld, gegevens worden gebundeld uit het geheugen van de server gehaald en de app laadt meldingen, Beheer en het AFAS-teamoverzicht alvast stil op de achtergrond. Zelden gebruikte Beheer-onderdelen (Rooster-versies & import en Back-up) laden pas als je ze opent, zodat de eerste pagina sneller opent.',
  'Meldingen rechts bovenin zijn aan te klikken: een klik zet de melding op gelezen en opent meteen het bijbehorende scherm (bijvoorbeeld Rooster, Uren, Melden, AFAS-hulp, Afvinklijsten of het juiste onderdeel van Beheer). De knop Gelezen blijft werken zonder te navigeren.',
  'Beheer → Personeel: per medewerker is aan te vinken dat er een andere reiskostenregeling geldt (“geen reisdagen in AFAS”). Alleen de reisdagen (woon-werk) verdwijnen dan uit de AFAS-hulp en het teamoverzicht; dienstreizen, overwerkritten, parkeerkosten en reistijd blijven staan.',
  'Notities bij een activiteit zijn nu ook te zien in het rooster (onder de tijden), in het ploeg-venster, in het detailvenster en op het afdrukrooster.',
  'Afvinklijst: bij “Wie pakt dit op?” kun je meerdere namen kiezen. Wie nieuw bij een punt wordt gezet krijgt een melding “Toegevoegd aan afvinklijst”; een klik erop opent de Afvinklijsten.']},
 {v:'1.48.43',datum:'2026-12-13',titel:'Nieuwe activiteit: standaard bezetting 2 · ploeg-venster blijft open',
  punten:['Bij het aanmaken van een nieuwe activiteit staat de bezetting standaard op 2 (was 3). Bestaande activiteiten houden de bezetting die er al staat.',
  'Beheer → Activiteiten → Ploeg: het ploeg-venster sluit niet meer na het toevoegen van een persoon. De lijst wordt direct bijgewerkt en het formulier staat weer klaar om de volgende persoon toe te voegen. Ook na wijzigen of “Van planning af” blijft het venster open. Met Sluiten of een klik buiten het venster sluit je het zoals gewoonlijk.']},
 {v:'1.48.42',datum:'2026-12-13',titel:'Sneller reageren: minder laadbalken, direct zichtbare vinkjes',
  punten:['Schermen die je al hebt bekeken (ook Mijn gegevens, Collega\'s, Inventaris, Overzichten en Technische lijsten) verschijnen meteen uit het geheugen en worden stil op de achtergrond ververst. Grijze laadbalken zie je alleen nog als er echt nog niets is.',
  'Wordt een scherm ververst, dan blijft de oude inhoud (iets lichter) staan tot de nieuwe gegevens er zijn, in plaats van grijze balken.',
  'Afvinklijsten, pianostemmer, storing opgelost, AFAS-vinkjes en in Beheer → Technische lijsten (signaal besproken, voorstel goedkeuren of afwijzen, actiepunt afgerond) zijn meteen zichtbaar. Opslaan gebeurt op de achtergrond; lukt dat niet, dan wordt het teruggezet met een melding.',
  'Na opslaan in Beheer wacht de app niet meer tot alles opnieuw is geladen.',
  'Beheer → Technische lijsten laadt de automatische analyse tegelijk met de rest en de server rekent die sneller uit. Uren (voor de planner) haalt ontbrekende uren en overwerk-aanvragen tegelijk op.']},
 {v:'1.48.41',datum:'2026-12-13',titel:'Maandrooster printen (oud formaat): dagen als blokjes',
  punten:[
  'In het printbare maandrooster (A3) staat onder elke dag nu een dikke zwarte lijn, en de lijnen tussen de personen zijn ook dikker. De lijntjes binnen een dag zijn fijn en lichtgrijs, zodat elke dag duidelijk als een eigen blokje te zien is, net als in het oude rooster.',
  ]},
 {v:'1.48.40',datum:'2026-12-12',titel:'Maandrooster printen (oud formaat): maand kiezen uit een lijst',
  punten:[
  'In Beheer, bij Rooster-versies & import, kies je bij “Maandrooster printen (oud formaat)” de maand nu uit een keuzemenu met gewone maandnamen, van een half jaar terug tot een jaar vooruit. De huidige maand staat al gekozen.',
  'De knop heet nu “Printbaar maandrooster (A3)” en opent het maandrooster van die maand in het oude formaat, klaar om af te drukken of als PDF op te slaan.',
  'In de desktop-app opent het maandrooster nu in een voorbeeldvenster in de app zelf, met de knoppen “Afdrukken / Opslaan als PDF” en “HTML downloaden”.',
  'Nieuwe activiteiten (en goedgekeurde Ovatic-voorstellen) krijgen geen techniektijden meer uit Ovatic: techniek begin en eind blijven leeg tot je ze zelf invult. Ovatic-, aanvang- en aankomsttijden blijven staan.',
  'Planners (Hoofd techniek en Planner) zien een oranje melding “⚠ techniektijden ontbreken” bij activiteiten zonder techniek begin of eind: in het Rooster (met een balk boven de week), bij Activiteiten, op de kaart, in het venster van een activiteit en in het bewerkformulier. Medewerkers zien dit niet.',
  ]},
 {v:'1.48.39',datum:'2026-12-12',titel:'Maandrooster printen in het oude formaat',
  punten:[
  'Planners kunnen in Beheer, bij Rooster-versies & import, per maand het rooster openen in het oude roosterformaat: een A3-liggende tabel in zwart-wit met per persoon rooster en werkelijk, klaar om af te drukken of als PDF op te slaan.',
  'Het rooster van de maand staat er al in. De kolommen voor werkelijk, het personeelsnummer, ADV, verlof en het saldo blijven leeg om op papier in te vullen.',
  ]},
 {v:'1.48.38',datum:'2026-12-12',titel:'Beschikbaarheid van freelancers op het Rooster en invullen door planners',
  punten:[
  'Op het Rooster staat in het vak Freelancers nu per dag, subtiel en met de naam erbij, of een freelancer niet beschikbaar is, beperkt beschikbaar is of graag wordt ingezet. Opmerkingen en ziekmeldingen zie je daar niet en het komt niet in de agenda op je telefoon.',
  'Planners kunnen bij Beschikbaarheid kiezen voor wie ze iets invullen: vast personeel of een freelancer. Daar zien ze ook wat al is opgegeven en kunnen ze het verwijderen. Medewerkers vullen alleen hun eigen beschikbaarheid in.',
  'Wie vanaf een bepaalde datum als freelancer werkt en geen vast contract meer heeft, staat vanaf die week niet meer als eigen rij op het Rooster, maar in het vak Freelancers. Eerdere weken blijven zoals ze waren. In het ploegvenster staat zo iemand dan onder Freelancers met eigen login.',
  'Planners kunnen op het Rooster in een leeg vakje van een medewerker klikken om die persoon toe te voegen aan een activiteit van die dag (met waarschuwing als iemand niet beschikbaar is), en op een dienst klikken om iemand weg te halen. Daar staat ook een link naar de technische lijst. Voor medewerkers verandert er niets.',
  'Zolang een activiteit of de roostermaand nog concept is, krijgt niemand een melding bij het inplannen; je kunt wel gewoon meekijken in de app. Planners zetten op het Rooster een maand of een losse activiteit met één klik op definitief, waarna het team één melding krijgt.',
  'Een freelancer met eigen login staat niet dubbel in de keuzelijsten. Het Rooster toont de beschikbaarheid ook meteen als je een week opent.']},
 {v:'1.48.37',datum:'2026-12-12',titel:'Activiteit bewerken: technische lijst uploaden en TL-technici automatisch invullen',
  punten:[
  'Bij een bestaande activiteit kun je in het bewerkvenster nu direct een technische lijst uploaden. Hij komt in de juiste Drive-map, hangt aan de activiteit en wordt net als elke andere technische lijst gelezen. Bij een nieuwe activiteit kan dat na het opslaan.',
  'Op het Rooster staat voor planners links bij elke vaste medewerker hoeveel uur er die week is ingepland naast de contracturen, met een klein voortgangsbalkje (groen tot het contract, oranje en rood erboven). Freelancers blijven in de rij Freelancers.',
  'In het ploegvenster staat nu ook bij freelancers achter de naam of ze op de dag van de activiteit niet beschikbaar zijn of graag ingezet worden, en bij het inplannen van een niet-beschikbare freelancer volgt dezelfde waarschuwing als bij vast personeel.',
  'Het veld voor de Drive-map staat niet meer in het bewerkvenster; de map zelf blijft gewoon gekoppeld en bereikbaar.',
  'Het veld “TL: technici van het huis” wordt door de AI ingevuld uit de technische lijst zolang niemand het zelf heeft ingevuld. Wat al was ingevuld of wat je zelf aanpast of leegmaakt, blijft staan; dat is te zien bij het veld. Hoeveel mensen je echt inplant, kies je zelf bij Bezetting.'
  ]},
 {v:'1.48.36',datum:'2026-12-12',titel:'Ploegvenster: beschikbaarheid per persoon direct zichtbaar',
  punten:[
  'In het ploegvenster staat bij het kiezen van vast personeel achter de naam of iemand op de dag van de activiteit vakantie, vrij, tijd voor tijd, een sterdag of ziek heeft, of niet beschikbaar, beperkt beschikbaar of graag inzetbaar is. De persoon blijft gewoon te kiezen; bij opslaan volgt zo nodig de waarschuwing.',
  'Op het Rooster-scherm staat in het vakje van een persoon op een dag klein en gedempt ook of die persoon dan vakantie, vrij, tijd voor tijd of een sterdag heeft, of niet beschikbaar, beperkt beschikbaar of graag inzetbaar is. Ziekte wordt daar niet getoond.',
  'Planning voorstellen verdeelt eerlijker: naar rato van de contracturen uit de contractregels, wie op een datum 0 contracturen heeft of gestopt is wordt niet als vast personeel voorgesteld, en diensten die in hetzelfde voorstel al zijn voorgesteld tellen mee voor de uren en de 11 uur rust. Een activiteit zonder techniektijden krijgt een duidelijke melding. De uitleg op het scherm en in Hulp is daarop aangepast.']},
 {v:'1.48.35',datum:'2026-12-12',titel:'Waarschuwing bij inplannen op een niet-beschikbare dag, ploeg direct vanuit het rooster',
  punten:[
  'Plant een planner iemand handmatig in op een dag waarop die persoon als niet beschikbaar staat of goedgekeurd verlof of vakantie heeft, dan verschijnt eerst een waarschuwing met de naam, de datum en de reden. Met OK wordt de persoon toch ingepland; met Annuleren wordt niets opgeslagen. Geldt ook voor freelancers met een eigen account. Alleen de tijden van een bestaande dienst wijzigen geeft geen melding.',
  'Valt dat samen met een late roosterwijziging, dan staan beide redenen in één vraag.',
  'Op het Rooster-scherm opent een planner met een klik op de voorstelling bovenaan direct het ploegvenster, om personeel toe te wijzen, te wijzigen of van de planning te halen. Voor medewerkers blijft een klik de technische lijsten openen.']},
 {v:'1.48.34',datum:'2026-12-12',titel:'Pianostemmer: de AI bepaalt, met een korte reden',
  punten:[
  'Het blok “Pianostemmer regelen” op Start volgt nu het oordeel van de AI over álle technische lijsten van een voorstelling samen: zegt minstens één lijst dat een piano of vleugel gestemd moet worden, dan staat de voorstelling erin; zeggen alle lijsten “geen”, dan verdwijnt een oude open melding vanzelf. Een melding die al op geregeld staat blijft altijd staan.',
  'Onder een punt staat een korte uitleg van de AI, bijvoorbeeld “Vleugel op 442 Hz”, zodat je direct ziet waarom het er staat. Is er geen korte uitleg, dan staat er niets extra’s.',
  'In Beheer → Technische lijsten & actiepunten staat de knop “Piano opnieuw bepalen uit AI-antwoorden”. Je ziet eerst precies welke meldingen verdwijnen, blijven of worden aangepast; pas na bevestiging wordt het uitgevoerd en het is terug te zetten.',
  '“Lokale scan-resten opruimen” laat een pianomelding staan waarvoor de AI “nodig” of “even controleren” zei.']},
 {v:'1.48.33',datum:'2026-12-12',titel:'Pianostemmer: duidelijker op Start, geen melding voor een keyboard of digitale piano',
  punten:[
  'In het blok “Pianostemmer regelen” op Start staat achter een open punt niet meer het woord “geregeld”. Vink je een punt af, dan verdwijnt het uit de open lijst en komt het onderaan in het ingeklapte regeltje “Geregeld”. Daar zie je door wie en wanneer het is geregeld en kun je het vinkje bij een misklik weer uitzetten.',
  'De lokale controle (de terugvaloptie als de AI uit staat) vraagt geen pianostemmer meer als de lijst een keyboard, stagepiano, digitale of elektrische piano noemt, bijvoorbeeld “Piano: eigen keyboard” of “Wij voorzien zelf een digitale piano”. Kanaalregels zoals “Stereo DI voor piano” tellen dan ook niet mee. Staat er ook een akoestische piano of vleugel in de lijst, dan blijft de melding gewoon staan.',
  'In Beheer → Technische lijsten & actiepunten staat bovenaan de knop “Alle mislukte en vastgelopen opnieuw sturen”, met het aantal. Die stuurt in één keer de komende lijsten opnieuw naar de AI die mislukt zijn of langer dan 15 minuten wachten (hooguit 20 per klik). Al geanalyseerde lijsten en afgehandelde punten blijven zoals ze waren.']},
 {v:'1.48.32',datum:'2026-12-12',titel:'Activiteiten: concept of definitief met één klik',
  punten:[
  'Bij elke activiteit staat nu een knop: “Definitief maken” als de activiteit nog concept is en “Terug naar concept” als er nog iets schuift. Je vindt de knop in Beheer → Activiteiten, in het rooster na een tik op de activiteit en bij de activiteit op Start. Je hoeft het bewerkformulier niet meer te openen. De knop zien alleen hoofd techniek en planners.',
  'Voor iedereen is nu in één oogopslag te zien wat nog concept is en wat vast staat in het rooster: een concept heeft een amberkleurige tint met gestippelde rand en het label Concept, een definitieve activiteit heeft een groene balk en het label Definitief. Dat geldt in het rooster (ook bij de diensten van die activiteit), op Start en in Beheer → Activiteiten.',
  'Bestaande activiteiten blijven zoals ze waren: alleen wat al op concept stond, staat als concept; al het andere telt als definitief.']},
 {v:'1.48.31',datum:'2026-12-12',titel:'Technische lijsten: de AI scant, de lokale controle is de terugvaloptie',
  punten:[
  'Staat de AI-controle aan (en is de koppeling met de bot ingesteld), dan is de AI de enige die technische lijsten scant. De lokale controle draait dan niet meer mee en maakt geen eigen meldingen, voorstellen of signalen meer. Staat de AI uit, dan valt de app vanzelf terug op de lokale controle. Bovenaan het overzicht in Beheer → Technische lijsten staat welke van de twee actief is.',
  'In het overzicht per voorstelling zie je bij elke technische lijst de AI-status: Geanalyseerd, Wacht op AI of Mislukt. Blijft een bestand te lang op “wacht op AI” staan of is het mislukt, dan stuurt de knop “Opnieuw naar de AI sturen” alleen dat bestand opnieuw. Wat al goedgekeurd of geregeld is, blijft ongemoeid.',
  'Oude open punten van de lokale controle staan ingeklapt onder “oude lokale scan” en zitten niet in de weg. Met “Lokale scan-resten opruimen” laat je ze vervallen voor voorstellingen waarvoor de AI al antwoordde. Je ziet eerst precies wat er zou vervallen, goedgekeurde en geregelde punten en alles van de AI blijven staan, en de opruiming is terug te zetten.',
  'De lokale controle (de terugvaloptie) begrijpt nu “nvt”, “n.v.t.”, “niet van toepassing”, “nee” en “-” achter een vraag als “Piano of vleugel”, ook in een tabel of op de volgende regel, en een leeg of standaard ingevuld veld als “Stemming (Hz): 440Hz” geeft geen pianomelding meer. Zegt de AI dat er geen piano of vleugel nodig is, dan vervalt een open lokale pianomelding (terug te zetten).',
  'Een bestand dat precies hetzelfde al bij de voorstelling staat, wordt niet nog een keer toegevoegd. Lijkt een upload op een document dat er al staat, dan kies je: vervangt de oude versie, extra document of annuleren. Een oude versie zien medewerkers niet meer; Beheer kan hem terugzetten.',
  'In Beheer → Technische lijsten staat één overzicht per voorstelling met Te doen, Voorstellen en Documenten, met bovenaan de aantallen. Uitleg en citaten staan achter een klik.']},
 {v:'1.48.30',datum:'2026-12-12',titel:'Technische lijsten met speciale tekens worden weer doorgestuurd voor AI-analyse',
  punten:[
  'De aanvraag voor de AI-analyse van een technische lijst kwam niet aan als de lijst, de bestandsnaam of de voorstelling een speciaal teken bevatte, zoals é, ü, å of een aanhalingsteken. Daardoor bleef de AI-analyse van die lijsten uit. Dit is verholpen: zulke tekens worden nu veilig meegestuurd.',
  'Hetzelfde geldt voor de controle van de website en de Ovatic-export als daar een speciaal teken in voorkomt.']},
 {v:'1.48.29',datum:'2026-12-11',titel:'Alle komende voorstellingen bij het koppelen van een technische lijst',
  punten:[
  'Bij het koppelen van een technische lijst aan een voorstelling (uploaden en “Nog te koppelen”) ontbraken voorstellingen die meer dan ongeveer zes weken vooruit liggen, bijvoorbeeld eind januari. Nu staan alle komende voorstellingen in de lijst, plus die van de laatste 30 dagen.',
  'De voorstellingen staan op datum. Met een zoekveld boven de keuzelijst zoek je op datum, titel of gezelschap.',
  'Een technische lijst openen werkt nu ook in de desktop-app en in de Android-app. Op de desktop wordt het bestand geopend met het standaardprogramma; op Android en iPhone verschijnt het bestand in de app, met de knop “Openen of delen…” voor het open-/deelmenu van het toestel. In de gewone browser opent het bestand zoals eerst in een nieuw tabblad.']},
 {v:'1.48.28',datum:'2026-12-11',titel:'Activiteiten per pagina en Ovatic-export zonder verversen',
  punten:[
  'Beheer → Activiteiten toont de lijst nu per pagina, standaard 25 per pagina. Met Vorige, Volgende en de paginanummers blader je; je ziet steeds welke activiteiten je bekijkt (bijvoorbeeld “1–25 van 80”). Je kunt ook 50 of 100 per pagina kiezen.',
  'Zet je “Ook voorbije activiteiten tonen” aan of uit, dan begint de lijst weer op pagina 1. Na het bewerken of opslaan van een activiteit blijf je op dezelfde pagina.',
  'In Beheer → Ovatic-export ververste het hele scherm na “Tijd overnemen”, “Negeren” of “Weer tonen”. Nu wordt alleen de lijst met verschillen bijgewerkt: je blijft op dezelfde plaats en open- of dichtgeklapte lijsten blijven zoals ze waren.']},
 {v:'1.48.27',datum:'2026-12-11',titel:'Functietitel en freelancers met een account',
  punten:[
  'Bij een persoon kun je nu een functietitel invullen. Die staat bij de naam in het overzicht en in de contactlijst; de rechten blijven aan de rol hangen.',
  'Werkt iemand met een account vanaf een bepaalde dag als freelancer, dan telt er vanaf die dag geen contract, tijd voor tijd of onregelmatigheidstoeslag meer mee. Wat daarvoor is ingevuld blijft zoals het was.',
  'Een freelancer met een account komt in het planningsvoorstel één keer voor, bij de freelancers.']},
 {v:'1.48.26',datum:'2026-12-11',titel:'Afvinklijsten',
  punten:['Afvinklijsten opent weer de afvinklijsten in plaats van Technische lijsten.']},
 {v:'1.48.25',datum:'2026-12-10',titel:'Versiepoort van de tijdgestuurde taken',
  punten:[
  'Na een nieuwe versie in productie kan voortaan ook automatisch worden vastgelegd dat de tijdgestuurde taken die versie mogen gebruiken.',
  'Dat kan alleen voor de versie die op dat moment draait. Elke poging komt in het logboek van de instellingen.']},
 {v:'1.48.24',datum:'2026-12-10',titel:'Uren bij ziekte, technische lijsten openen en correcties bevestigen',punten:[
  'Ben je ziek, dan telt de app vanaf de ingangsdatum de uren die op het rooster stonden (anders contract gedeeld door vijf). Je krijgt ook de onregelmatigheidstoeslag over die geroosterde uren, net als wanneer je minder werkt omdat je leidinggevende dat vraagt.',
  'Technische lijsten en riders open je nu via de app, ook met een account dat alleen kan lezen. De knop naar de map in Drive is er alleen voor de planning.',
  'Een nieuwe correctie op je tijd voor tijd telt pas mee als hoofd techniek hem heeft bevestigd. Tot dan staat er “wacht op bevestiging”.',
  'Offline wijzigingen die ouder zijn dan 14 dagen worden niet meer verstuurd; je ziet daar een melding van.']},
 {v:'1.48.23',datum:'2026-12-10',titel:'Betrouwbaarder opslaan en offline werken',punten:[
  'Wijzigingen die je offline hebt gemaakt, blijven bewaard als de app een nieuwe versie krijgt of als je opnieuw moet inloggen. Ze worden daarna alsnog verstuurd. Alleen bij bewust uitloggen vraagt de app of ze weg mogen.',
  'Een ruilverzoek dat al is afgehandeld, kan niet nog een keer worden goedgekeurd. Een ruil gaat alleen door als de dienst nog op naam van de aanvrager staat en ruilen voor die voorstelling mag.',
  'Opslaan in de achterliggende sheet is veiliger gemaakt: kolommen die de app niet kent blijven staan.',
  'Kleine verbeteringen bij accounts, agenda-links en de laadtijd van het eerste scherm.']},
 {v:'1.48.22',datum:'2026-12-10',titel:'Ovatic-export uploaden en vergelijken met de planning',punten:[
  'In Beheer staat het nieuwe tabblad “Ovatic-export”. Daar upload je een export uit Ovatic: het PDF-overzicht “Periode-overzicht per activiteit”, of een Excel- of CSV-bestand. De bot “Technische lijsten” leest het bestand; na een paar minuten zie je wat er anders is dan in de planning.',
  'Per verschil staat een knop: “Toevoegen als activiteit” (opent het formulier vooringevuld; je drukt zelf op Opslaan), “Koppel Ovatic-id”, “Status bijwerken”, “Tijd overnemen”, “Titel overnemen”, “Extra aanvang toevoegen” of “Negeren”. Er verandert niets in de planning zonder die klik, en er wordt nooit personeel ingevuld. Wat je negeert, komt niet terug zolang het verschil hetzelfde blijft.',
  'Horeca, VIP-arrangementen en voorstellingen op andere locaties tellen niet mee. Is niet duidelijk of iets in het Posthuis is, dan staat het apart onder “beslist”. In Beheer → Instellingen pas je aan welke groepen en titelwoorden worden overgeslagen en welke zaal bij welke capaciteit hoort.',
  'Alleen hoofd techniek en planner kunnen verschillen overnemen of negeren.']},
 {v:'1.48.21',datum:'2026-12-10',titel:'Appbeheerder tijdelijk dezelfde rechten, en een nieuwe inloglink',punten:[
  'In Beheer → Instellingen staat de sectie “Appbeheerder tijdelijk mijn rechten geven”. Hoofd techniek of planner kiest 24 uur (standaard), 7 dagen of permanent (tot het wordt uitgezet) en kan het altijd weer uitzetten. Zolang het aan staat, kan de appbeheerder dezelfde dingen als hoofd techniek of planner, zoals activiteiten opslaan en goedkeuren. De appbeheerder kan het niet zelf aanzetten.',
  'De appbeheerder ziet dan bovenaan “Extra rechten actief (door …) tot …/permanent”. Wijzigingen worden op naam van de appbeheerder gelogd, en er komt een logregel als het wordt aan- of uitgezet.',
  'Inloggen vergeten: de link in de mail opent eerst een knop om verder te gaan, zodat de link niet al onbruikbaar wordt als een mailprogramma hem vooraf opent. De link is 72 uur geldig. Is hij verlopen, dan zie je een scherm met “Nieuwe link sturen”. Er gaan hooguit 3 van deze mails per uur naar één e-mailadres.']},
 {v:'1.48.20',datum:'2026-12-10',titel:'Slimmere analyse van technische lijsten en een scherpere website-controle',punten:[
  'Technische lijsten worden nu standaard ook door de bot “Technische lijsten” gelezen. Wat de bot vindt komt, net als de lokale analyse, als voorstel bij “Voorstellen ter goedkeuring” te staan, met het label AI. De ploeg ziet pas iets na goedkeuring. In Beheer → Instellingen kan hoofd techniek of planner “AI-analyse technische lijsten (via bot)” uitzetten; dan blijft alleen de lokale analyse over.',
  'Bij de analyse van de technische lijsten staat de knop “Alles opnieuw met AI analyseren” (met bevestiging). Open voorstellen van de lokale analyse vervallen dan en worden vervangen door die van de AI; goedgekeurde voorstellen blijven staan en er wordt niets verwijderd. De lijsten gaan in porties van 20 naar de bot. Voorbije voorstellingen worden overgeslagen.',
  'Beheer → Website-controle: de controle kijkt standaard naar vandaag tot twee maanden vooruit en laat zien welke periode is gecontroleerd. Met “Hele website laten scannen” vergelijkt de bot de hele agenda vanaf vandaag. Een voorstelling met “op reis” in de titel telt niet meer als een andere locatie; alleen de locatie zelf telt.',
  'Staat iets wel op de website maar niet in de app, dan staat er een knop “Toevoegen als activiteit”. Die opent het formulier “Nieuwe activiteit”, vooringevuld met titel, datum, aanvangstijd(en), zaal en status Definitief. Er wordt niets opgeslagen en er worden geen diensten of personeel ingevuld; jij drukt zelf op “Opslaan”. Bij een andere titel staat “Titel overnemen”.']},
 {v:'1.48.19',datum:'2026-12-10',titel:'Meerdere aanvangstijden bij één activiteit',punten:[
  'Speelt een voorstelling op één dag twee keer, dan kan dat nu als één activiteit. In “Nieuwe activiteit” en “Activiteit bewerken” staat onder “Aanvang publiek” de knop “+ aanvangstijd toevoegen”. Elke extra aanvangstijd heeft een kruisje om hem weer weg te halen.',
  'De eerste aanvangstijd blijft het gewone veld en werkt zoals eerst. De extra tijden staan erbij waar de aanvang te zien is, bijvoorbeeld “14:00 + 16:00”: op Start, in Rooster, in het detail van een voorstelling, op het dagstartscherm en in Beheer → Activiteiten.',
  'Alleen hoofd techniek en planner kunnen extra aanvangstijden invullen. Bestaande activiteiten krijgen geen extra tijden tot iemand ze toevoegt.']},
 {v:'1.48.18',datum:'2026-12-10',titel:'Verhuur bij een activiteit',punten:[
  'Bij het maken of bewerken van een activiteit (Beheer → Activiteiten) staat naast “Status in Ovatic” het vinkje “Verhuur”. Het staat standaard uit. Alleen hoofd techniek en planner kunnen het aan- of uitzetten.',
  'Is een activiteit een verhuur, dan staat er een klein label “Verhuur” bij. Dat label zien alle medewerkers: op Start bij “Vandaag in het theater” en bij “Mijn volgende diensten”, in Rooster bij de voorstelling, in het detail van een voorstelling en op het dagstartscherm.',
  'Bestaande activiteiten zijn niet als verhuur gemarkeerd tot iemand het vinkje aanzet.']},
 {v:'1.48.17',datum:'2026-12-10',titel:'Status in Ovatic bij een activiteit',punten:[
  'Bij het maken van een activiteit (Beheer → Activiteiten → “+ Nieuwe activiteit”) kun je nu kiezen wat er in Ovatic staat: Aanvraag, Optie of Definitief. Het veld “Status in Ovatic” staat vooringevuld op Definitief; je kunt daar altijd van afwijken.',
  'Bij “Activiteit bewerken” staat hetzelfde veld, zodat je de status later kunt aanpassen. Bestaande activiteiten die nog geen status hebben, blijven leeg (“niet ingevuld”) tot je er zelf een kiest.',
  'Het veld is alleen zichtbaar voor wie Ovatic ziet: hoofd techniek en planner.']},
 {v:'1.48.16',datum:'2026-12-10',titel:'Planning voorstellen: geen uitloopmeldingen en overnemen per voorstelling',punten:[
  'In Beheer → “Planning voorstellen” staat bij de voorstellingen niet meer de melding “Bij dit … loopt het meestal zo’n … minuten uit”. Wil je die meldingen toch zien, zet dan in Beheer → Instellingen “Uitloopwaarschuwingen tonen bij planningsvoorstellen” op aan. Andere meldingen, zoals “Niet ingezet” met de reden, blijven gewoon staan.',
  'Bij elke voorstelling in het planningsvoorstel staat nu een knop “Overnemen”. Daarmee neem je alleen het voorstel voor die ene voorstelling over; de andere voorstellingen blijven open staan. Na het overnemen staat er bij die voorstelling “Overgenomen”.',
  'De knoppen “Publiceren” en “Verwerpen” onderaan werken zoals eerst. Wat je al per voorstelling hebt overgenomen, wordt bij “Publiceren” niet nog een keer toegevoegd.']},
 {v:'1.48.15',datum:'2026-12-10',titel:'Datum bij signalen en geen open vragen meer voor afgelopen voorstellingen',punten:[
  'Bij de “Signalen uit technische lijsten”, “Voorstellen ter goedkeuring”, “Automatische analyse van technische lijsten” en “Belangrijkste info voor het personeel” staat nu bij elke voorstelling ook de datum, bijvoorbeeld “za 12 dec 2026 · Titel”. Ook het blok “Pianostemmer regelen” op Start toont de datum met het jaar.',
  'Signalen, voorstellen en voorstellen voor de personeelsinfo van voorstellingen die al geweest zijn, staan niet meer tussen de open punten en tellen niet mee in de aantallen. Ze worden niet verwijderd: de signalen van afgelopen voorstellingen staan weggeklapt onder “Afgelopen voorstellingen”.',
  'De automatische analyse leest geen bestanden meer die alleen aan een voorstelling van vóór vandaag hangen, zodat daar geen nieuwe vragen meer over binnenkomen.',
  'Onderaan Beheer → “Technische lijsten & actiepunten” staat de lange tabel met alle technische lijsten en documenten nu weggeklapt onder “Alle technische lijsten en documenten”. Pas als je hem openklapt, wordt de lijst geladen, zodat het tabblad sneller opent. De knop “Ontkoppelen” werkt daar gewoon.']},
 {v:'1.48.14',datum:'2026-12-10',titel:'Technische lijst ontkoppelen',punten:[
  'Staat er per ongeluk een verkeerde technische lijst bij een voorstelling, dan kan hoofd techniek of planner die nu zelf loskoppelen met de knop “Ontkoppelen”. Die knop staat bij de lijst in het detail van de voorstelling en in Beheer → “Technische lijsten & actiepunten” (bij “Automatische analyse” en bij “Technische lijsten en documenten”). Eerst vraagt de app om bevestiging.',
  'Er wordt niets verwijderd: het bestand blijft in Drive staan en de regel blijft in de app, met een notitie wie de lijst wanneer heeft losgekoppeld. Het bestand komt weer bij “Nog te koppelen”, zodat je het aan de juiste voorstelling kunt koppelen.',
  'De automatische analyse, de pianomelding op Start en de open voorstellen van die lijst bij die voorstelling vervallen. Dat geldt ook voor de “Belangrijkste info voor het personeel” als die alleen uit die lijst kwam, ook als die al was goedgekeurd. Koppel je het bestand later opnieuw, dan wordt het voor de nieuwe voorstelling opnieuw gelezen.']},
 {v:'1.48.13',datum:'2026-12-10',titel:'Technische lijsten automatisch gelezen',punten:[
  'De app leest elke technische lijst die aan een voorstelling hangt nu zelf: PDF, Word, Excel, TXT en scans (via tekstherkenning). Dat gebeurt binnen Google, zonder AI, direct na uploaden of koppelen en verder automatisch elke 30 minuten. De originele bestanden blijven ongewijzigd.',
  'Gevonden punten komen als voorstel bij “Voorstellen ter goedkeuring”, rode en oranje punten bij de Techniek-check. In Beheer → “Technische lijsten & actiepunten” zie je per lijst of hij gelezen is, met de knop “Opnieuw analyseren”.',
  'Nieuw: “Belangrijkste info voor het personeel”. De app stelt per voorstelling een korte samenvatting voor (aankomst, opbouw, licht, geluid, decor, haze/rook/vuur, vleugel, kleedkamers, bijzonderheden, contact). Pas na goedkeuring ziet de ploeg die bij de voorstelling en op het dagstartscherm.',
  'Noemt een lijst een piano of vleugel, dan staat op Start voor hoofd techniek en planner het blok “Pianostemmer regelen” met een vinkje “geregeld”. Staat er “geen piano nodig” of iets dergelijks, dan komt er geen melding; is het niet eenduidig, dan staat er “even controleren”.']},
 {v:'1.48.12',datum:'2026-12-10',titel:'Nog te koppelen bestanden koppelen',punten:[
  'In Beheer → “Technische lijsten & actiepunten” staat een nieuwe sectie “Nog te koppelen”. Daar staan bestanden die nog niet aan een voorstelling hangen: regels zonder voorstelling en losse bestanden in Drive (Techniek/Riders en Niet-gekoppeld).',
  'Per bestand zie je de naam, de datum en een link om het te openen. Kies een voorstelling (de app zet al een beste gok klaar als datum of titel in de naam staat) en tik op “Koppelen”. Met “Geen voorstelling / negeren” markeer je een bestand als afgehandeld.',
  'Er wordt nooit iets verwijderd of verplaatst. Een aantal staat op de sectie en op het tabblad. Alleen hoofd techniek en planner zien en gebruiken dit.']},
 {v:'1.48.11',datum:'2026-12-10',titel:'Technische lijsten uploaden',punten:[
  'Hoofd techniek en planner kunnen technische lijsten nu rechtstreeks in de app uploaden: sleep bestanden vanaf je pc naar het vak, of kies ze met “Bestand kiezen”. Dat kan bij een voorstelling en in Beheer onder “Technische lijsten & actiepunten”.',
  'Een bestand komt in Drive in de map Techniek/Riders (per voorstelling een eigen map) en staat meteen bij de voorstelling. Er wordt nooit iets overschreven of verwijderd.',
  'Toegestaan zijn PDF, Word, Excel, JPG, PNG en TXT, tot 8 MB per bestand. Meerdere bestanden tegelijk kan. Kies je in Beheer geen voorstelling, dan komt het bestand onder “Niet gekoppeld” en koppel je het later met één knop.']},
 {v:'1.48.10',datum:'2026-12-10',titel:'Beheer: Technische lijsten & actiepunten laadt weer',punten:[
  'In Beheer bleef het tabblad “Technische lijsten & actiepunten” op “Laden…” staan door een schrijffout in de lijst met technische lijsten en documenten. Die fout is hersteld.',
  'De andere tabbladen van Beheer waren niet geraakt.']},
 {v:'1.48.9',datum:'2026-12-10',titel:'Uren invullen bovenaan op Start',punten:[
  'Op Start staat het blokje “Uren” met de knop “Uren invullen” nu helemaal bovenaan, direct onder de begroeting. Dat geldt op de telefoon en op de laptop.',
  '“Mijn week”, de meldingen en de andere blokken volgen daarna, net als eerst.']},
 {v:'1.48.8',datum:'2026-12-10',titel:'Sneller opslaan en lichtere pagina',punten:[
  'Opslaan gaat sneller. Na het opslaan van uren, een akkoord of een vinkje in de AFAS-hulp wordt niet meer alles opnieuw geladen: alleen wat veranderd is wordt bijgewerkt.',
  'Vinkjes, akkoord geven, meldingen en storingen staan meteen goed op het scherm. Lukt het opslaan niet, dan draait de app de wijziging terug en zie je een duidelijke melding. Zonder verbinding blijft de wachtrij het vangnet.',
  'De pagina start lichter: Hulp en de AFAS-pictogrammen worden pas geladen als je ze opent, en bij het openen wordt minder gegevens opgehaald.',
  'Nieuw onder Hulp: “Wat is er nieuw”, deze lijst met wijzigingen per versie.',
  'Op de telefoon staat het blokje “Uren” op Start nu onder “Mijn volgende diensten”. Op de laptop blijft het waar het stond.']},
 {v:'1.48.7',datum:'2026-12-10',titel:'Nieuwe onderbalk, weekstrook en betere overdracht',punten:[
  'Onderbalk op de telefoon: Start, Rooster, Weekoverzicht, AFAS en Meer. Uren, Beheer en de rest staan onder Meer; vanuit Weekoverzicht en AFAS-hulp kom je met één knop bij Uren.',
  '“Mijn week” op Start is nu een compacte weekstrook: per dag een tijdbalk met wat je gewerkt hebt, wat nog gepland staat en overwerk in een eigen kleur, plus een voortgangsbalk ten opzichte van je contract.',
  'Overdrachtsnotities staan bij de voorstelling en op het dagstartscherm van de voorstellingsdag, ook als die ver weg ligt. Een notitie na middernacht (tot 06:00) hoort bij de vorige werkdag, een losse notitie gaat naar de eerstvolgende dienstdag, en bij elke notitie zie je van wie hij is en wanneer hij is geschreven.',
  'AFAS-hulp: staat overwerk al in AFAS en wordt het later afgewezen of ingetrokken, dan laat de app stap voor stap zien wat je daarna nog moet invullen of inhouden. Je krijgt nooit minder dan de CAO voorschrijft.',
  '“Rider” heet nu “Technische lijst” en het menu “Lijsten” heet “Afvinklijsten”. Instellingen en meldingen die alleen de planner nodig heeft, zijn voor anderen verborgen.']},
 {v:'1.48.6',datum:'2026-12-10',titel:'Waardoor is overwerk ontstaan?',punten:[
  'Bij elke overwerkregel staat nu automatisch de oorzaak, bijvoorbeeld langer gewerkt, eerder begonnen, werk zonder rooster of een open dienst. Bij ouder overwerk staat “oorzaak onbekend”.',
  'Het urenformulier is opgeruimd: “Overwerk in opdracht van” en de keuze over de overwerkvergoeding zijn standaard verborgen.',
  '“Dienstrit declareren” staat alleen nog bij een dag zonder geroosterde dienst, of als de dienst op een externe locatie is.']},
 {v:'1.48.4 – 1.48.5',datum:'2026-12-10',titel:'Overwerk goedkeuren door hoofd techniek',punten:[
  'Overwerk buiten het rooster wacht op akkoord van hoofd techniek: een lijst bij Uren met Goedkeuren en Afwijzen, ook achteraf. Een nieuwe aanvraag geeft een melding in de app.',
  'Tot er een besluit is telt het voorlopig als overwerk. Bij afwijzen telt het als plus-tijd-voor-tijd zonder toeslag.',
  'Later begonnen of eerder gestopt kun je per geval apart aangeven als dat op eigen verzoek was.'],samenvatting:true},
 {v:'1.48.3',datum:'2026-12-09',titel:'Tijden makkelijker typen en akkoord voor overwerk',punten:[
  'Tijden typen zonder dubbele punt werkt nu: 1730 wordt 17:30, 930 wordt 09:30.',
  'Staat er tijd buiten het rooster in je uren, dan vraagt het formulier om akkoord. Verandert dat akkoord later, dan laat de AFAS-hulp zien welke regels je moet aanpassen.']},
 {v:'1.48 – 1.48.2',datum:'2026-12-08',titel:'Uren invullen makkelijker en uitzoomen in het rooster',punten:[
  'In het urenformulier staan de roostertijden als grijze hint, met de knop “Neem roostertijden over”. Je ziet ook wat collega’s voor dezelfde dienst invulden (alleen tijden).',
  'Een herinnering toont geroosterde dagen waarvoor je nog geen uren hebt ingevuld.',
  'Op de telefoon kun je in het rooster uitzoomen met zoomknoppen.'],samenvatting:true},
 {v:'1.47',datum:'2026-12-08',titel:'Nieuw menu en Techniek-check',punten:[
  'Nieuw menu zonder zijwaarts scrollen: op de telefoon een vaste onderbalk met Meer, op tablet en computer een zijbalk met groepen.',
  'Weekoverzicht van je eigen week staat bovenaan bereikbaar. Knoppen reageren direct, en de knop “Terug” is vervangen door het menu en de terugknop van je browser.',
  'Nieuw in Beheer: Techniek-check bij technische lijsten, met een inventaris van de apparatuur.',
  'Zomer- en wintertijd worden op de echte kloktijd gerekend. Bij een dienst van meer dan 16 uur vraagt het formulier eerst om bevestiging.']},
 {v:'1.45 – 1.46',datum:'2026-12-08',titel:'Betrouwbaarder en netter geregeld',punten:[
  'Ander werk (nevenwerk) kun je privé noteren, alleen voor de Arbeidstijdenwet-controle. Beschikbaarheidsdiensten kun je registreren.',
  'Ziekmelden loopt volgens het verzuimprotocol; de app bewaart daarvoor geen vrije tekst.',
  'Wijzigingen die je offline doet, horen bij je eigen account en gaan in een wachtrij tot je weer verbinding hebt.',
  'Opslaan is betrouwbaarder als meerdere mensen tegelijk werken, en er zijn extra controles achter de schermen.'],samenvatting:true},
 {v:'1.43 – 1.44',datum:'2026-12-08',titel:'Weekoverzicht met uitleg',punten:[
  'Het weekoverzicht legt per ISO-week uit hoe de uren en AFAS-regels tot stand komen, met de knop “Klopt dit niet?” om een vraag te stellen.',
  'Nieuwe rol Appbeheerder om te controleren en uitlegvragen af te handelen, zonder gegevens van collega’s te zien.'],samenvatting:true},
 {v:'1.40 – 1.42',datum:'2026-12-07',titel:'Meer controles en snellere start',punten:[
  'Feestdagen worden per maand bijgehouden, en de planner krijgt zachte signalen als een rooster tegen de regels aanzit.',
  'Later begonnen of eerder gestopt op verzoek van de leidinggevende telt als gewerkt, en overwerk wordt niet meer verrekend met niet-gewerkte roosteruren van dezelfde dag.',
  'De app start sneller doordat gegevens slimmer worden bewaard.'],samenvatting:true},
 {v:'1.34 – 1.39',datum:'2026-12-07',titel:'Jaaroverzicht, contracten en alleen-lezen controle',punten:[
  'Het jaaroverzicht werkt per kalenderjaar met ISO-weken; contracturen kunnen met een ingangsdatum worden vastgelegd.',
  'Overwerk kan per ISO-week worden berekend en de 3-uursregel voor onregelmatige uren is instelbaar.',
  'Nieuwe rol “Alleen lezen” met een AFAS-controle: per regel de bron en de reden.'],samenvatting:true},
 {v:'1.26 – 1.33',datum:'2026-12-05',titel:'Uren invullen en AFAS-hulp',punten:[
  'Uren invullen met dagdelen en pauzes, met controle op de Arbeidstijdenwet.',
  'Mijn gegevens (reisafstand, telefoon, noodcontact) en dienstritten declareren.',
  'AFAS-hulp: toont alleen wat je nog moet invoeren, met de stappen erbij en per periode te kiezen.'],samenvatting:true},
 {v:'1.9 – 1.25',datum:'2026-12-05',titel:'Uren en tijd voor tijd',punten:[
  'Uren registreren met tijd-voor-tijd en overwerktoeslagen.',
  'Schermen tonen direct het laatst bekende antwoord en verversen daarna op de achtergrond.',
  'Kluslijsten, bestanden bij voorstellingen en een koppeling met de agenda op de website.'],samenvatting:true},
 {v:'1.0 – 1.8',datum:'2026-11-28',titel:'De basis',punten:[
  'Rooster en diensten per voorstelling, met ruilen, vrij vragen, storingen en overdracht.',
  'Voorstellingen komen via Ovatic binnen; de eerste versie van de urenregistratie.'],samenvatting:true}
];
