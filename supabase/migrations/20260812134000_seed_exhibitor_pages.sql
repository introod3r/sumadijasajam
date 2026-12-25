-- 20260812134000_seed_exhibitor_pages.sql

DO $$ 
DECLARE
  v_page_id uuid;
  
  -- Function to insert a page and its translation
  PROCEDURE insert_page(p_slug text, p_title text, p_content text) IS
  BEGIN
    -- Check if page already exists
    IF NOT EXISTS (SELECT 1 FROM pages WHERE slug = p_slug) THEN
      -- Insert page
      INSERT INTO pages (slug, created_by)
      VALUES (p_slug, 'system')
      RETURNING id INTO v_page_id;

      -- Insert translation
      INSERT INTO page_translations (page_id, language_code, status, title, seo_metadata, blocks)
      VALUES (
        v_page_id, 
        'sr-Latn', 
        'PUBLISHED', 
        p_title, 
        jsonb_build_object('description', p_title || ' - Informacije za izlagače'),
        jsonb_build_array(
          jsonb_build_object(
            'type', 'richText',
            'content', p_content
          )
        )
      );
    END IF;
  END;
BEGIN

  -- Uređenje prostora
  CALL insert_page(
    'uredjenje', 
    'Uređenje prostora', 
    '<h2>Projektovanje i dizajn štanda</h2>
<p>Svaki izlagač je dužan da projekat uređenja štanda dostavi tehničkoj službi Šumadija sajma na saglasnost najkasnije <strong>14 dana pre početka montaže</strong>.</p>
<h3>Visina štanda</h3>
<p>Maksimalna dozvoljena visina štanda zavisi od lokacije u hali:</p>
<ul>
<li><strong>Standardna visina zida:</strong> 2.50m (maksimalna visina osnovnih panela)</li>
<li><strong>Hala A - centralni deo:</strong> Maksimalna visina konstrukcije i obeležja do 4.50m</li>
<li><strong>Hala A i B - periferni delovi:</strong> Maksimalna visina konstrukcije do 3.00m (zbog instalacija na galeriji)</li>
</ul>
<p><em>Za svaku konstrukciju višu od 2.5m potrebna je posebna statička i bezbednosna saglasnost.</em></p>
<h2>Obrada i granice štanda</h2>
<p><strong>Važna pravila izlaganja:</strong></p>
<ul>
<li><strong>Zadnje strane štanda:</strong> Svi zidovi i konstrukcije koji su okrenuti prema susednim štandovima moraju biti glatko obrađeni u beloj ili neutralnoj boji (bez logotipa i reklama).</li>
<li><strong>Granice prostora:</strong> Nije dozvoljeno postavljanje eksponata, reklamnih zastavica ili obeležja van jasno obeleženih granicaakupljenog prostora.</li>
<li><strong>Podna obloga:</strong> U halama je obavezno postavljanje tepiha ili adekvatne podne obloge na zakupljenom prostoru. Šumadija sajam zabranjuje lepljenje tepiha dvostruko lepljivim trakama koje se ne mogu potpuno ukloniti (dozvoljene su samo "Easy-remove" trake).</li>
</ul>
<h2>Montaža i demontaža</h2>
<p><strong>Termin montaže:</strong> Montaža počinje 2 do 3 dana pre početka manifestacije (u zavisnosti od složenosti sajma). Izlagači dobijaju tačan raspored ulaska u halu uz potvrdu o dodeli prostora. Radno vreme za montažu je od 08:00 do 20:00 časova.</p>
<p><strong>Termin demontaže:</strong> Demontaža je moguća isključivo nakon zvaničnog zatvaranja manifestacije i traje najduže 2 dana nakon sajma. Radovi pre zatvaranja sajma strogo su zabranjeni radi bezbednosti posetilaca.</p>'
  );

  -- Štandovi i oprema
  CALL insert_page(
    'oprema', 
    'Štandovi i oprema', 
    '<h2>Zakup neopremljenog prostora</h2>
<p>Izlagači mogu zakupiti samo neopremljen izlagački prostor (prazan prostor u hali) i sami organizovati izgradnju i opremanje štanda. U tom slučaju izlagač snosi sve troškove i odgovornost za uređenje, i plaća naknadu za priključak struje i vode.</p>
<h2>Standardni opremljen štand</h2>
<p>Šumadija sajam nudi mogućnost zakupa standardno opremljenog štanda u Octanorm sistemu. Standardna oprema uključuje:</p>
<ul>
<li>Pregradne zidove od belog panela visine 2.5m</li>
<li>Itison (tepih podloga)</li>
<li>Fasciju (natpisnu tablu) sa nazivom izlagača</li>
<li>Osnovno osvetljenje (1 reflektor na svaka 3 m2)</li>
<li>Priključak za struju (monofazni 220V do 2kW)</li>
<li>Osnovni nameštaj (zavisno od veličine štanda - sto, stolice, pult)</li>
</ul>
<p>Dodatna oprema i nameštaj mogu se naručiti popunjavanjem obrasca za dodatnu opremu, najkasnije 15 dana pre manifestacije.</p>'
  );

  -- Priključci
  CALL insert_page(
    'prikljucci', 
    'Struja, voda, internet', 
    '<h2>Električna energija</h2>
<p>Svi zahtevi za priključak električne energije moraju biti dostavljeni najkasnije 14 dana pre početka manifestacije. Zahteve podnosite popunjavanjem tehničkog upitnika.</p>
<ul>
<li><strong>Monofazni priključak (220V):</strong> Snage do 3 kW.</li>
<li><strong>Trofazni priključak (380V):</strong> Snage od 5 kW do 30 kW. Obavezno navedite tačnu snagu potrošača u upitniku.</li>
<li><strong>Povezivanje:</strong> Povezivanje na glavne ormane vrše isključivo ovlašćeni električari Šumadija sajma. Priključci na štandovima moraju imati odgovarajuće zaštitne uređaje.</li>
</ul>
<h2>Vodovodni priključak i odvod</h2>
<p>Priključak za vodu i odvod dostupan je samo na određenim lokacijama u hali. Proverite dostupnost priključka sa tehničkom službom pre izrade projekta štanda.</p>
<p>Cena priključka obuhvata dovod vode i odvod, do 1m unutar štanda. Eventualno dalje razvođenje unutar štanda izlagač obezbeđuje u sopstvenoj režiji.</p>
<h2>Internet i telekomunikacije</h2>
<p>Na celom prostoru sajma dostupan je besplatan bežični internet (Wi-Fi) osnovne brzine za sve posetioce i izlagače. Za potrebe poslovanja na štandu, preporučujemo zakup namenske internet veze.</p>'
  );

  -- AV oprema
  CALL insert_page(
    'av-oprema', 
    'Audio/Video podrška', 
    '<h2>Iznajmljivanje AV opreme</h2>
<p>Za potrebe prezentacija na štandovima ili u konferencijskim salama, Šumadija sajam nudi uslugu iznajmljivanja sledeće opreme:</p>
<ul>
<li>Plazma / LED televizori (od 40" do 75") na podnim stalcima</li>
<li>Projektori raznih jačina i prenosna platna</li>
<li>Ozvučenje za štandove (zvučnici, miksete, mikrofoni)</li>
<li>Prenosni računari (laptopovi)</li>
</ul>
<p>Količina opreme je ograničena, pa se preporučuje ranija rezervacija (najmanje 10 dana unapred).</p>
<h2>Konferencijske sale</h2>
<p>Za organizaciju stručnih skupova, prezentacija ili konferencija u toku sajma, na raspolaganju je Medija centar (do 100 mesta). Sala je opremljena kompletnim AV sistemom (ozvučenje, projektor, platno, mikrofoni). Zakup se vrši na sat ili na dan.</p>'
  );

  -- Bezbednost
  CALL insert_page(
    'bezbednost', 
    'Bezbednost i osiguranje', 
    '<h2>Bezbednost i zaštita na radu</h2>
<p>Tokom celokupnog trajanja manifestacije, kao i tokom montaže i demontaže, obavezno je poštovanje svih mera bezbednosti i zaštite na radu.</p>
<p>Radnici angažovani na izgradnji štandova moraju nositi zaštitnu opremu (šlemovi, zaštitna obuća, pojasevi pri radu na visini) i posedovati odgovarajuća odobrenja za rad.</p>
<h2>Fizičko obezbeđenje sajmišta</h2>
<p>Sajmište (krug sajma i hale) obezbeđeno je 24 sata od strane profesionalne službe obezbeđenja i sistema video nadzora. Odgovornost službe obezbeđenja odnosi se na opštu bezbednost objekta, a ne na imovinu pojedinačnih izlagača na štandovima.</p>
<h2>Osiguranje eksponata</h2>
<p>Šumadija sajam <strong>ne osigurava</strong> eksponate i opremu izlagača. Izlagači su dužni da sami osiguraju svoje eksponate, opremu, štand i lica od krađe, oštećenja, požara i drugih rizika za sve vreme boravka na sajmištu (uključujući period montaže i demontaže).</p>'
  );

  -- Parking
  CALL insert_page(
    'parking', 
    'Parking za izlagače', 
    '<h2>Zvanični parking sajma</h2>
<p>Za sve vreme trajanja sajamske manifestacije, kao i tokom montaže i demontaže, obezbeđen je parking prostor unutar kruga sajmišta. Parking je organizovan po zonama (za izlagače i za posetioce).</p>
<ul>
<li><strong>Propusnice za izlagače:</strong> Svaki izlagač uz zakupljeni prostor dobija određen broj besplatnih parking propusnica (zavisno od veličine zakupljenog prostora). Propusnice moraju biti istaknute na vidnom mestu u vozilu.</li>
<li><strong>Ulazak za istovar/utovar roba:</strong> Tokom perioda montaže/demontaže obezbeđen je slobodan pristup teretnim vozilima halama. Zadržavanje vozila ispred ulaza dozvoljeno je <strong>samo tokom utovara/istovara</strong>, a nakon toga se vozilo mora preparkirati na obeleženi parking za izlagače.</li>
</ul>'
  );

  -- Logistika
  CALL insert_page(
    'logistika', 
    'Zastupnici i špediteri', 
    '<h2>Špedicija i carinski nadzor</h2>
<p>Za izlagače iz inostranstva, kao i za izlaganje uvozne robe koja podleže carinskim propisima, sve špediterske i carinske usluge moraju se obavljati u skladu sa zakonom.</p>
<p>Šumadija sajam ne pruža direktne usluge špedicije. Izlagači treba da angažuju registrovana špediterska preduzeća. Preporučujemo da špeditera kontaktirate znatno pre slanja eksponata, radi uputstava o pakovanju i potrebnoj dokumentaciji.</p>
<h2>Skladištenje ambalaže</h2>
<p>Tokom manifestacije, zabranjeno je čuvanje transportne ambalaže i kutija iza štandova ili u prolazima. Izlagači moraju ukloniti praznu ambalažu najkasnije dan pre otvaranja sajma. Za uslugu skladištenja prazne ambalaže možete se obratiti tehničkoj službi (usluga se posebno naplaćuje).</p>'
  );

  -- Reklame
  CALL insert_page(
    'reklame', 
    'Brendiranje i reklame', 
    '<h2>Reklamiranje na sajmu</h2>
<p>Nudimo brojne mogućnosti oglašavanja kako biste povećali vidljivost vaše firme pre i tokom trajanja manifestacije:</p>
<ul>
<li>Oglas u zvaničnom katalogu sajma</li>
<li>Reklamni panoi i bilbordi u krugu sajmišta</li>
<li>Isticanje reklamnih zastava i banera na fasadi hale</li>
<li>Podne grafike i reklame u prolazima hala</li>
<li>Deljenje reklamnog materijala od strane hostesa (isključivo na sopstvenom štandu)</li>
</ul>
<p>Za deljenje reklamnog materijala van sopstvenog štanda, obavezna je pismena dozvola organizatora.</p>
<h2>Oglašavanje preko razglasa</h2>
<p>Mogućnost zakupa termina za emitovanje propagandnih poruka putem sajamskog razglasa tokom radnog vremena sajma.</p>'
  );

  -- Ocenjivanje
  CALL insert_page(
    'ocenjivanje', 
    'Ocenjivanje kvaliteta', 
    '<h2>Stručno ocenjivanje kvaliteta</h2>
<p>Na pojedinim manifestacijama (npr. Sajam poljoprivrede, Sajam turizma), Šumadija sajam u saradnji sa stručnim komisijama i relevantnim institucijama organizuje ocenjivanje kvaliteta proizvoda.</p>
<p>Kategorije i uslovi za prijavu biće objavljeni u tehničkoj dokumentaciji uz prijavu za datu manifestaciju.</p>
<h2>Nagrade i priznanja</h2>
<p>Najboljim ocenjenim proizvodima uručuju se medalje (zlatna, srebrna, bronzana), pehari i diplome. Svečana dodela nagrada organizuje se u okviru pratećeg programa sajma, uz prisustvo medija, što nagrađenima obezbeđuje izuzetan publicitet.</p>'
  );

END $$;
