// The English to Dutch vocabulary list. It joins the words of all weeks and the sports
// sections with the extra themes below. Format of a line: English = Dutch.
(function () {
  const EXTRA = {
    basic: {
      'Colours': 'red = rood|blue = blauw|yellow = geel|green = groen|orange = oranje|purple = paars|pink = roze|black = zwart|white = wit|grey = grijs|brown = bruin|light = licht|dark = donker',
      'Fruit and vegetables': 'orange = de sinaasappel|pear = de peer|strawberry = de aardbei|grape = de druif|lemon = de citroen|carrot = de wortel|lettuce = de sla|cucumber = de komkommer|cabbage = de kool|mushroom = de champignon|garlic = de knoflook|bean = de boon',
      'Food and drink': 'salt = het zout|pepper = de peper|oil = de olie|pasta = de pasta|chips, fries = de friet|biscuit = het koekje|chocolate = de chocolade|ice cream = het ijsje|juice = het sap|soft drink = de frisdrank|yoghurt = de yoghurt|ham = de ham|jam = de jam|peanut butter = de pindakaas',
      'In the kitchen': 'plate = het bord|fork = de vork|knife = het mes|spoon = de lepel|pan = de pan|bottle = de fles|bowl = de kom|oven = de oven|kettle = de waterkoker|dishwasher = de vaatwasser|tea towel = de theedoek',
      'People': 'people = de mensen|boy = de jongen|girl = het meisje|adult = de volwassene|guest = de gast|neighbours = de buren|grandchild = het kleinkind|brother-in-law = de zwager|sister-in-law = de schoonzus|parents-in-law = de schoonouders',
      'Opposites': 'full = vol|empty = leeg|open = open|closed = dicht, gesloten|easy = makkelijk|bad = slecht|beautiful = mooi|ugly = lelijk|thick, fat = dik|thin = dun|strong = sterk|weak = zwak|hard, loud = hard|light (not heavy) = licht',
      'Common verbs': 'to be = zijn|to do = doen|to get, receive = krijgen|to put (standing) = zetten|to put (lying) = leggen|to open (a door) = opendoen|to close (a door) = dichtdoen|to answer = antwoorden|to call (phone) = bellen|to send = sturen|to wash = wassen|to live (be alive) = leven',
      'Small words': 'with = met|without = zonder|of, from = van|to (a place) = naar|but = maar|or = of|because = want, omdat|very = heel|too (much) = te|more = meer|less = minder|much, many = veel|few, little = weinig|something = iets|nothing = niets|everything = alles|someone = iemand|nobody = niemand|again = weer|still = nog|there = daar',
    },
    intermediate: {
      'Phone and internet': 'mobile phone = de mobiel|charger = de oplader|screen = het scherm|password = het wachtwoord|website = de website|e-mail = de e-mail|account = het account|app = de app|keyboard = het toetsenbord|battery = de batterij|to log in = inloggen|to download = downloaden|to save (a file) = opslaan|to delete = verwijderen',
      'School and children': 'primary school = de basisschool|secondary school = de middelbare school|pupil = de leerling|lesson = de les|timetable = het rooster|school report = het rapport|test = de toets|daycare = de kinderopvang|after-school care = de buitenschoolse opvang (bso)|parents’ evening = de ouderavond|school trip = het schoolreisje|PE lesson = de gymles|school playground = het schoolplein',
      'Money and banking': 'bank account = de bankrekening|bank card = de bankpas|PIN code = de pincode|cash = het contant geld|change (coins) = het wisselgeld|wallet = de portemonnee|amount = het bedrag|invoice = de factuur|debt = de schuld|to save (money) = sparen|to transfer (money) = overmaken|to borrow, lend = lenen',
      'Health and body': 'blood = het bloed|heart = het hart|stomach = de maag|knee = de knie|shoulder = de schouder|finger = de vinger|neck = de nek|wound = de wond|plaster = de pleister|pill = de pil|allergy = de allergie|pregnant = zwanger|dizzy = duizelig|to break = breken|to sneeze = niezen',
      'Around the house': 'heating = de verwarming|socket = het stopcontact|tap = de kraan|leak = de lekkage|roof = het dak|floor = de vloer|ceiling = het plafond|washing machine = de wasmachine|vacuum cleaner = de stofzuiger|pillow, cushion = het kussen|blanket, duvet = de deken|mirror = de spiegel|hammer = de hamer|screwdriver = de schroevendraaier|landlord = de verhuurder|tenant = de huurder',
      'Emergencies': 'Help! = Help!|Watch out! = Pas op!|fire brigade = de brandweer|ambulance = de ambulance|emergency = de noodsituatie|emergency exit = de nooduitgang|stolen = gestolen|lost (gone missing) = kwijt|lost property = de gevonden voorwerpen|witness = de getuige|police report = de aangifte|to warn = waarschuwen',
      'Describing people': 'friendly = vriendelijk|patient = geduldig|lazy = lui|hard-working = hardwerkend|calm = kalm|serious = serieus|generous = gul|stubborn = koppig|sporty = sportief|reliable = betrouwbaar|slim = slank|glasses = de bril|beard = de baard',
      'Useful verbs': 'to need = nodig hebben|to succeed, work out = lukken|to notice = merken|to hurry = zich haasten|to get changed = zich omkleden|to worry = zich zorgen maken|to cancel = afzeggen|to hold = vasthouden|to pull = trekken|to push = duwen|to throw = gooien|to fill = vullen|to cut = snijden',
    },
    advanced: {
      'Career': 'employer = de werkgever|employee = de werknemer|permanent contract = het vaste contract|probation period = de proeftijd|notice period = de opzegtermijn|leave = het verlof|pay rise = de loonsverhoging|responsibility = de verantwoordelijkheid|achievement = de prestatie|self-employed person = de zzp’er|unemployed = werkloos|to cooperate = samenwerken|to negotiate = onderhandelen|to dismiss, fire = ontslaan',
      'Law and official matters': 'right = het recht|duty = de plicht|lawyer = de advocaat|judge = de rechter|fine = de boete|permit = de vergunning|application (request) = de aanvraag|objection = het bezwaar|benefit (payment) = de uitkering|allowance = de toeslag|tax return = de belastingaangifte|nationality = de nationaliteit|to approve = goedkeuren|to reject = afwijzen',
      'Buying and renting a home': 'mortgage = de hypotheek|estate agent = de makelaar|viewing = de bezichtiging|deposit = de borg|owner = de eigenaar|condition = de voorwaarde|notary = de notaris|maintenance = het onderhoud|insulation = de isolatie|energy bill = de energierekening|neighbourhood = de buurt|to bid = bieden',
      'Society and politics': 'parliament = het parlement|democracy = de democratie|policy = het beleid|majority = de meerderheid|minority = de minderheid|opposition = de oppositie|refugee = de vluchteling|immigration = de immigratie|discrimination = de discriminatie|inequality = de ongelijkheid|poverty = de armoede|safety = de veiligheid|housing shortage = het woningtekort|to support = steunen',
      'Thinking and arguing': 'to assume = aannemen|to claim = beweren|to emphasise = benadrukken|to conclude = concluderen|to consider = overwegen|to depend on = afhangen van|despite = ondanks|instead of = in plaats van|as for, regarding = wat betreft|on the one hand = enerzijds|on the other hand = anderzijds|as far as I know = voor zover ik weet|complicated = ingewikkeld|sufficient = voldoende|necessary = noodzakelijk|self-evident = vanzelfsprekend',
      'Finer feelings': 'relieved = opgelucht|jealous = jaloers|lonely = eenzaam|grateful = dankbaar|frustrated = gefrustreerd|embarrassing = gênant|moving, touching = ontroerend|respect = het respect|self-confidence = het zelfvertrouwen|to trust = vertrouwen|to be ashamed = zich schamen|to regret = spijt hebben van|to look forward to = zich verheugen op|to be homesick = heimwee hebben',
      'Expressions': 'It doesn’t matter. = Het maakt niet uit.|Keep me posted. = Hou me op de hoogte.|Better late than never. = Beter laat dan nooit.|It’s a piece of cake. = Het is een makkie.|I’m fed up with it. = Ik ben het zat.|It’s raining cats and dogs. = Het regent pijpenstelen.|to get straight to the point = met de deur in huis vallen|to hit the nail on the head = de spijker op zijn kop slaan|to make a mountain out of a molehill = van een mug een olifant maken',
    },
  };

  // Weeks 1 to 9 are basic, 10 to 20 intermediate, 21 and later advanced, except these words.
  const BASIC = 'de school|de bibliotheek|het park|de kerk|het centrum|helpen|zien|vinden|geven|eerste|tweede|bij|tot|de film|de muziek|het feest|het boek|het restaurant|de sport|het voetbal|het spel|het cadeau|de verjaardag|de vakantie|dansen|spelen|praten|wandelen|horen|zwemmen|leuk|saai|moeilijk|al|vorige week|vorig jaar|de zon|de zee|het strand|het hotel|de koffer|gaan|het weer|de regen|de wind|de sneeuw|de lente|de zomer|de herfst|de winter|de jas|nat|droog|regenen|misschien|de dokter|het hoofd|de arm|het been|de hand|de voet|het oog|het oor|de buik|de rug|de pijn|ziek|beter|de baan|het kantoor|de computer|de pauze|denken|zeggen|lachen|boos|bang|verdrietig|de kleding|de broek|het shirt|de trui|de jurk|de rok|de schoen|de sok|de hoed|de maat|de kleur|wit|zwart|blauw|geel|bruin|lang|kort|dragen|het leven|de wereld|arm|rijk|het dier|het paard|de vogel|de boot|rennen|het einde|de politie|de voornaam|de achternaam|gratis|zingen|de boom|de bloem|de plant|het papier|schoon|vies|hoog|laag'.split('|');
  const INTERMEDIATE = 'de kunst|de schilder|het schilderij|de schrijver|het festival|de traditie|het nieuws|de zanger|de zangeres|het lied|de feestdag|beroemd|bekend|bijzonder|grappig|slim|verlegen|vrolijk|houden van|schilderen|de natuur|de rivier|het meer|de molen|de lucht|het afval|de vuilnisbak|het plastic|de aarde|de toekomst|gebruiken|weggooien|de fout|het pakket|de bestelling|kapot|verkeerd|beleefd|repareren|ontvangen|aanbieden|klagen|de klacht|het verkeer|stemmen|bouwen|sluiten|openen|gisteravond|ongeveer|het voorbeeld|het verschil|de keuze|daarom|bijvoorbeeld|de gezondheid|oefenen|herhalen|verbeteren|vertalen|uitleggen|het doel|het examen|duidelijk|gewoon|zeker|precies|trouwens|hopelijk|de uitspraak|doorgaan'.split('|');

  const LEVELS = [
    { id: 'basic', name: 'Basic', note: 'Everyday words for home, shops, family and travel' },
    { id: 'intermediate', name: 'Intermediate', note: 'Work, health, school, stories and official business' },
    { id: 'advanced', name: 'Advanced', note: 'News, opinions, law, career and expressions' },
  ];
  LEVELS.forEach(l => { l.topics = []; });
  const level = id => LEVELS.find(l => l.id === id);
  const add = (id, topic, href, en, nl) => {
    let t = level(id).topics.find(x => x.name === topic);
    if (!t) level(id).topics.push(t = { name: topic, href, words: [] });
    if (!t.words.some(w => w[0] === en && w[1] === nl)) t.words.push([en, nl]);
  };
  window.COURSE.weeks.forEach(w => w.words.forEach(([nl, en]) => {
    const id = BASIC.includes(nl) || w.n < 10 ? 'basic' : INTERMEDIATE.includes(nl) || w.n < 21 ? 'intermediate' : 'advanced';
    add(id, w.title, `#/week/${w.n}/words`, en, nl);
  }));
  window.SPORT.forEach(x => x.words.forEach(s => s[1].forEach(([nl, en]) => add('intermediate', x.sport, `#/sport/${x.id}/words`, en, nl))));
  Object.entries(EXTRA).forEach(([id, topics]) => Object.entries(topics).forEach(([topic, list]) =>
    list.split('|').forEach(line => { const [en, nl] = line.split(' = '); add(id, topic, null, en, nl); })));

  const sortKey = en => en.toLowerCase().replace(/^\([^)]*\)\s*/, '').replace(/^to /, '').replace(/^[^a-z]+/, '');
  LEVELS.forEach(l => {
    const seen = new Set();
    l.words = l.topics.flatMap(t => t.words).filter(([en, nl]) => { const k = en + '|' + nl; return !seen.has(k) && seen.add(k); })
      .sort((a, b) => sortKey(a[0]).localeCompare(sortKey(b[0]), 'en'));
  });
  window.VOCAB = { LEVELS, level, sortKey, BASIC, INTERMEDIATE };
})();
