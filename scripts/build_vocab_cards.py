#!/usr/bin/env python3
"""
Generates a curated VocabCard[] block + a balanced PLACEMENT_QUESTIONS block
and prints both as TypeScript snippets.

Run:
    python3 scripts/build_vocab_cards.py > /tmp/blocks.ts
"""
from textwrap import indent

# ---------------------------------------------------------------------------
# VOCAB cards
# ---------------------------------------------------------------------------
# Each tuple: (lemma, article, translation, example, level, mastery)
# Mastery is a starter value for the demo only; real progress is tracked
# in localStorage and via SRS.
# ---------------------------------------------------------------------------

CARDS = [
    # ============================ A1 — basics, family, daily ============================
    ("Schule",        "die", "школа",                "Ich gehe in die Schule.",                        "A1", 80),
    ("Buch",          "das", "книга",                "Das Buch ist neu.",                              "A1", 60),
    ("Hund",          "der", "собака",               "Der Hund bellt laut.",                           "A1", 100),
    ("Katze",         "die", "кошка",                "Die Katze schläft auf dem Sofa.",                "A1", 70),
    ("Haus",          "das", "дом",                  "Das Haus ist groß und neu.",                     "A1", 90),
    ("Wohnung",       "die", "квартира",             "Meine Wohnung hat drei Zimmer.",                 "A1", 60),
    ("Tisch",         "der", "стол",                 "Das Buch liegt auf dem Tisch.",                  "A1", 80),
    ("Stuhl",         "der", "стул",                 "Setz dich auf den Stuhl.",                       "A1", 75),
    ("Tür",           "die", "дверь",                "Die Tür ist offen.",                             "A1", 70),
    ("Fenster",       "das", "окно",                 "Mach das Fenster bitte zu.",                     "A1", 65),
    ("Vater",         "der", "отец",                 "Mein Vater arbeitet als Arzt.",                  "A1", 85),
    ("Mutter",        "die", "мать",                 "Meine Mutter kocht sehr gut.",                   "A1", 90),
    ("Bruder",        "der", "брат",                 "Mein Bruder ist sechzehn Jahre alt.",            "A1", 70),
    ("Schwester",     "die", "сестра",               "Meine Schwester wohnt in Köln.",                 "A1", 70),
    ("Kind",          "das", "ребёнок",              "Das Kind spielt im Garten.",                     "A1", 60),
    ("Freund",        "der", "друг",                 "Mein Freund kommt aus Berlin.",                  "A1", 70),
    ("Frau",          "die", "женщина",              "Die Frau heißt Anna.",                           "A1", 80),
    ("Mann",          "der", "мужчина",              "Der Mann liest die Zeitung.",                    "A1", 80),
    ("Wasser",        "das", "вода",                 "Ich trinke jeden Tag viel Wasser.",              "A1", 95),
    ("Brot",          "das", "хлеб",                 "Wir kaufen frisches Brot beim Bäcker.",          "A1", 80),
    ("Milch",         "die", "молоко",               "Möchtest du Kaffee mit Milch?",                  "A1", 70),
    ("Apfel",         "der", "яблоко",               "Ich esse jeden Morgen einen Apfel.",             "A1", 75),
    ("Auto",          "das", "машина",               "Mein Auto ist rot.",                             "A1", 85),
    ("Bus",           "der", "автобус",              "Der Bus kommt um acht Uhr.",                     "A1", 70),
    ("Zug",           "der", "поезд",                "Der Zug nach München fährt um zehn.",            "A1", 65),
    ("Stadt",         "die", "город",                "Berlin ist eine schöne Stadt.",                  "A1", 85),
    ("Land",          "das", "страна",               "Aus welchem Land kommst du?",                    "A1", 60),
    ("Tag",           "der", "день",                 "Heute ist ein schöner Tag.",                     "A1", 90),
    ("Nacht",         "die", "ночь",                 "Gute Nacht!",                                    "A1", 85),
    ("Woche",         "die", "неделя",               "Diese Woche habe ich frei.",                     "A1", 70),
    ("Jahr",          "das", "год",                  "Ich bin dreißig Jahre alt.",                     "A1", 90),
    ("Zeit",          "die", "время",                "Ich habe heute keine Zeit.",                     "A1", 85),
    ("Name",          "der", "имя",                  "Mein Name ist Lena.",                            "A1", 95),
    # A1 verbs
    ("haben",         None,  "иметь",                "Ich habe einen Hund.",                           "A1", 95),
    ("sein",          None,  "быть",                 "Ich bin Student.",                               "A1", 100),
    ("gehen",         None,  "идти",                 "Ich gehe nach Hause.",                           "A1", 90),
    ("kommen",        None,  "приходить",            "Sie kommt aus Deutschland.",                     "A1", 85),
    ("sprechen",      None,  "говорить",             "Sprichst du Deutsch?",                           "A1", 70),
    ("verstehen",     None,  "понимать",             "Ich verstehe dich gut.",                         "A1", 50),
    ("essen",         None,  "есть, кушать",         "Wir essen gerade.",                              "A1", 75),
    ("trinken",       None,  "пить",                 "Was möchtest du trinken?",                       "A1", 75),
    ("machen",        None,  "делать",               "Was machst du heute Abend?",                     "A1", 80),
    ("kaufen",        None,  "покупать",             "Ich kaufe Brot und Milch.",                      "A1", 60),
    ("schreiben",     None,  "писать",               "Ich schreibe ein Buch.",                         "A1", 65),
    ("lesen",         None,  "читать",               "Sie liest gern Romane.",                         "A1", 65),
    # A1 adjectives
    ("groß",          None,  "большой",              "Berlin ist sehr groß.",                          "A1", 80),
    ("klein",         None,  "маленький",            "Mein Zimmer ist klein, aber gemütlich.",         "A1", 80),
    ("neu",           None,  "новый",                "Das ist ein neues Auto.",                        "A1", 75),
    ("alt",           None,  "старый",               "Mein Großvater ist sehr alt.",                   "A1", 80),
    ("gut",           None,  "хороший",              "Das ist eine gute Idee.",                        "A1", 90),
    ("schön",         None,  "красивый",             "Sie hat eine schöne Stimme.",                    "A1", 70),
    ("schnell",       None,  "быстрый",              "Der Zug ist sehr schnell.",                      "A1", 65),
    ("müde",          None,  "уставший",             "Ich bin heute sehr müde.",                       "A1", 70),

    # ============================ A2 — daily life expanded ============================
    ("Arbeit",        "die", "работа",               "Meine Arbeit beginnt um acht Uhr.",              "A2", 60),
    ("Beruf",         "der", "профессия",            "Was ist Ihr Beruf?",                             "A2", 50),
    ("Geld",          "das", "деньги",               "Ich habe leider kein Geld dabei.",               "A2", 70),
    ("Reise",         "die", "путешествие",          "Wir planen eine Reise nach Italien.",            "A2", 55),
    ("Urlaub",        "der", "отпуск",               "Im August fahren wir in den Urlaub.",            "A2", 50),
    ("Freizeit",      "die", "свободное время",      "Was machst du in deiner Freizeit?",              "A2", 55),
    ("Geburtstag",    "der", "день рождения",        "Heute ist mein Geburtstag.",                     "A2", 60),
    ("Geschenk",      "das", "подарок",              "Das ist ein Geschenk für dich.",                 "A2", 55),
    ("Termin",        "der", "приём, встреча",       "Ich habe morgen einen Termin beim Arzt.",        "A2", 45),
    ("Rechnung",      "die", "счёт",                 "Die Rechnung, bitte.",                           "A2", 50),
    ("Karte",         "die", "карта; открытка",      "Bezahlen Sie mit Karte oder bar?",               "A2", 60),
    ("Kasse",         "die", "касса",                "An welcher Kasse soll ich zahlen?",              "A2", 55),
    ("Bahnhof",       "der", "вокзал",               "Wir treffen uns am Bahnhof.",                    "A2", 65),
    ("Flughafen",     "der", "аэропорт",             "Der Flughafen ist 30 Minuten entfernt.",         "A2", 55),
    ("Apotheke",      "die", "аптека",               "Die Apotheke ist gleich um die Ecke.",           "A2", 60),
    # A2 verbs
    ("treffen",       None,  "встречать(ся)",        "Wir treffen uns um sechs Uhr.",                  "A2", 60),
    ("besuchen",      None,  "посещать",             "Am Wochenende besuche ich meine Eltern.",        "A2", 65),
    ("anrufen",       None,  "звонить",              "Ich rufe dich später an.",                       "A2", 55),
    ("aufstehen",     None,  "вставать",             "Ich stehe jeden Tag um sechs auf.",              "A2", 60),
    ("einkaufen",     None,  "ходить за покупками",  "Ich kaufe samstags ein.",                        "A2", 55),
    ("bezahlen",      None,  "платить",              "Ich möchte mit Karte bezahlen.",                 "A2", 65),
    ("erklären",      None,  "объяснять",            "Können Sie mir das bitte erklären?",             "A2", 50),
    ("vergessen",     None,  "забывать",             "Ich habe meinen Schlüssel vergessen.",           "A2", 55),
    ("entscheiden",   None,  "решать",               "Wir müssen uns schnell entscheiden.",            "A2", 40),
    ("warten",        None,  "ждать",                "Ich warte schon zwanzig Minuten.",               "A2", 60),
    # A2 adjectives
    ("wichtig",       None,  "важный",               "Das ist mir sehr wichtig.",                      "A2", 65),
    ("möglich",       None,  "возможный",            "Ist das überhaupt möglich?",                     "A2", 50),
    ("teuer",         None,  "дорогой",              "Das Auto ist zu teuer für mich.",                "A2", 70),
    ("billig",        None,  "дешёвый",              "Hier ist alles ziemlich billig.",                "A2", 60),
    ("interessant",   None,  "интересный",           "Der Film war sehr interessant.",                 "A2", 70),
    ("langweilig",    None,  "скучный",              "Der Vortrag war total langweilig.",              "A2", 55),
    ("freundlich",    None,  "дружелюбный",          "Die Verkäuferin war sehr freundlich.",           "A2", 60),
    ("schwierig",     None,  "сложный",              "Diese Aufgabe ist schwierig.",                   "A2", 65),
    ("einfach",       None,  "простой",              "Mach es nicht zu kompliziert — bleib einfach.",  "A2", 60),

    # ============================ B1 — opinions & abstract ============================
    ("Erfahrung",     "die", "опыт",                 "Ich habe viel Erfahrung im Marketing.",          "B1", 30),
    ("Bewerbung",     "die", "заявление о работе",   "Meine Bewerbung ist endlich fertig.",            "B1", 20),
    ("Möglichkeit",   "die", "возможность",          "Es gibt verschiedene Möglichkeiten.",            "B1", 35),
    ("Entscheidung",  "die", "решение",              "Diese Entscheidung war richtig.",                "B1", 30),
    ("Beziehung",     "die", "отношения",            "Eine gute Beziehung braucht Vertrauen.",         "B1", 25),
    ("Gesellschaft",  "die", "общество",             "Die moderne Gesellschaft verändert sich.",       "B1", 20),
    ("Umwelt",        "die", "окружающая среда",     "Wir müssen die Umwelt schützen.",                "B1", 30),
    ("Meinung",       "die", "мнение",               "Meiner Meinung nach ist das falsch.",            "B1", 35),
    ("Gewohnheit",    "die", "привычка",             "Es ist eine alte Gewohnheit von mir.",           "B1", 25),
    ("Vorteil",       "der", "преимущество",         "Das hat einen großen Vorteil.",                  "B1", 30),
    ("Nachteil",      "der", "недостаток",           "Der größte Nachteil ist der Preis.",             "B1", 30),
    # B1 verbs
    ("sich gewöhnen", None,  "привыкать",            "Ich gewöhne mich an die neue Stadt.",            "B1", 30),
    ("erinnern",      None,  "напоминать; помнить",  "Erinnere mich bitte an den Termin.",             "B1", 35),
    ("empfehlen",     None,  "рекомендовать",        "Ich empfehle dir dieses Buch.",                  "B1", 30),
    ("verbessern",    None,  "улучшать",             "Ich möchte mein Deutsch verbessern.",            "B1", 35),
    ("vermeiden",     None,  "избегать",             "Wir sollten Stress vermeiden.",                  "B1", 25),
    ("bedeuten",      None,  "означать",             "Was bedeutet dieses Wort?",                      "B1", 40),
    # B1 adjectives
    ("zuverlässig",   None,  "надёжный",             "Mein Kollege ist sehr zuverlässig.",             "B1", 25),
    ("höflich",       None,  "вежливый",             "Sei bitte höflich zu den Gästen.",               "B1", 30),
    ("ehrlich",       None,  "честный",              "Eine ehrliche Antwort ist mir wichtig.",         "B1", 30),
    ("vorsichtig",    None,  "осторожный",           "Sei vorsichtig auf der Straße!",                 "B1", 35),

    # ============================ B2 — analytical ============================
    ("nachhaltig",        None,  "устойчивый, экологичный", "Wir leben so nachhaltig wie möglich.",            "B2", 10),
    ("Verantwortung",     "die", "ответственность",          "Ich übernehme die volle Verantwortung.",          "B2", 0),
    ("Voraussetzung",     "die", "предпосылка, условие",     "Eine wichtige Voraussetzung fehlt noch.",         "B2", 5),
    ("Zusammenhang",      "der", "связь, взаимосвязь",       "Im Zusammenhang mit der Krise stieg der Preis.",  "B2", 10),
    ("Auswirkung",        "die", "последствие",              "Die Auswirkungen sind schon spürbar.",            "B2", 5),
    ("Herausforderung",   "die", "вызов",                    "Das war eine echte Herausforderung.",             "B2", 10),
    ("Bedingung",         "die", "условие",                  "Unter dieser Bedingung stimme ich zu.",           "B2", 15),
    ("Schwierigkeit",     "die", "трудность",                "Trotz aller Schwierigkeiten gelingt es.",         "B2", 10),
    ("Erfolg",            "der", "успех",                    "Sein Erfolg überrascht niemanden.",               "B2", 20),
    ("Misserfolg",        "der", "неудача",                  "Aus jedem Misserfolg lernt man.",                 "B2", 5),
    # B2 verbs
    ("berücksichtigen",   None,  "учитывать",                "Wir müssen alle Faktoren berücksichtigen.",       "B2", 10),
    ("voraussetzen",      None,  "предполагать",             "Das setzt gute Vorbereitung voraus.",             "B2", 5),
    ("ablehnen",          None,  "отклонять",                "Sie hat das Angebot abgelehnt.",                  "B2", 15),
    ("ermöglichen",       None,  "делать возможным",         "Diese Methode ermöglicht schnellere Ergebnisse.", "B2", 10),
    ("bewältigen",        None,  "справляться",              "Sie hat die Krise schnell bewältigt.",            "B2", 5),
    # B2 adjectives
    ("erforderlich",      None,  "необходимый",              "Eine erforderliche Genehmigung fehlt.",           "B2", 5),
    ("angemessen",        None,  "уместный",                 "Eine angemessene Reaktion ist gefragt.",          "B2", 5),
    ("zwiespältig",       None,  "двойственный",             "Sie hatte zwiespältige Gefühle.",                 "B2", 5),
    ("ausschlaggebend",   None,  "решающий",                 "Sein Beitrag war ausschlaggebend.",               "B2", 5),

    # ============================ C1 — academic ============================
    ("Erkenntnis",       "die", "познание, открытие",      "Diese Erkenntnis verändert unser Bild.",          "C1", 0),
    ("Schlussfolgerung", "die", "вывод",                   "Welche Schlussfolgerung ziehen Sie daraus?",      "C1", 0),
    ("Behauptung",       "die", "утверждение",             "Diese Behauptung ist nicht belegt.",              "C1", 0),
    ("Wahrnehmung",      "die", "восприятие",              "Unsere Wahrnehmung trügt oft.",                   "C1", 0),
    ("Auffassung",       "die", "точка зрения",            "Nach meiner Auffassung ist das korrekt.",         "C1", 0),
    ("Diskrepanz",       "die", "расхождение",             "Es gibt eine deutliche Diskrepanz.",              "C1", 0),
    ("Tendenz",          "die", "тенденция",               "Eine besorgniserregende Tendenz.",                "C1", 0),
    # C1 verbs
    ("erläutern",        None,  "разъяснять",              "Lass mich das näher erläutern.",                  "C1", 0),
    ("widerlegen",       None,  "опровергать",             "Diese Studie widerlegt frühere Annahmen.",        "C1", 0),
    ("erörtern",         None,  "обсуждать (детально)",    "Wir erörtern die Vor- und Nachteile.",            "C1", 0),
    ("verdeutlichen",    None,  "разъяснять",              "Das Beispiel verdeutlicht das Problem.",          "C1", 0),

    # ============================ C2 — literary / nuanced ============================
    ("Gemütlichkeit",    "die", "уют",                     "In ihrem Wohnzimmer herrscht Gemütlichkeit.",     "C2", 0),
    ("Sehnsucht",        "die", "тоска, томление",         "Eine leise Sehnsucht erfasste sie.",              "C2", 0),
    ("Vorfreude",        "die", "предвкушение",            "Die Vorfreude war fast greifbar.",                "C2", 0),
    ("Schadenfreude",    "die", "злорадство",              "Etwas Schadenfreude konnte er nicht verbergen.",  "C2", 0),
    ("scheitern",        None,  "потерпеть неудачу",       "Das Projekt drohte zu scheitern.",                "C2", 0),
    ("hervorheben",      None,  "подчёркивать",            "Ich möchte einen Punkt hervorheben.",             "C2", 0),
]


def emit_vocab():
    print("export const VOCAB: VocabCard[] = [")
    for i, (lemma, art, ru, ex, lvl, mastery) in enumerate(CARDS, start=1):
        art_part = f' article: "{art}",' if art else ''
        # Escape any quotes in the example just in case
        ex_safe = ex.replace('"', '\\"')
        ru_safe = ru.replace('"', '\\"')
        print(
            f'  {{ id: "v{i}", german: "{lemma}",{art_part} '
            f'translation: "{ru_safe}", example: "{ex_safe}", '
            f'level: "{lvl}", mastery: {mastery} }},'
        )
    print("];")


# ---------------------------------------------------------------------------
# PLACEMENT_QUESTIONS — exactly 2 per level, ordered A1 → C1
# ---------------------------------------------------------------------------
PLACEMENT = [
    # A1 ----- 2
    ("A1", "Ich ___ Anna. Wie heißt du?",
     ["bin", "bist", "ist", "sind"], 0,
     "ich bin — глагол sein в 1-м лице ед.ч."),
    ("A1", "___ Buch ist sehr interessant.",
     ["Der", "Die", "Das", "Den"], 2,
     "Buch — среднего рода, артикль das."),

    # A2 ----- 2
    ("A2", "Gestern ___ ich ins Kino gegangen.",
     ["habe", "bin", "war", "hatte"], 1,
     "gehen — глагол движения, Perfekt с sein: ich bin gegangen."),
    ("A2", "Wenn das Wetter schön ___, gehen wir spazieren.",
     ["ist", "sei", "wäre", "war"], 0,
     "Реальное условие (Konditional I) — Indikativ Präsens."),

    # B1 ----- 2
    ("B1", "Ich würde gerne nach Berlin fahren, wenn ich Zeit ___.",
     ["habe", "hatte", "hätte", "haben würde"], 2,
     "Konjunktiv II — нереальное условие: hätte."),
    ("B1", "Der Kuchen, ___ ich gestern gebacken habe, schmeckt lecker.",
     ["der", "den", "dem", "das"], 1,
     "Относительное местоимение в Akkusativ м.р. — den."),

    # B2 ----- 2
    ("B2", "Das Haus ___ letztes Jahr renoviert.",
     ["hat", "wurde", "ist", "war"], 1,
     "Passiv Präteritum — wurde + Partizip II."),
    ("B2", "Sie behauptete, sie ___ den Schlüssel verloren.",
     ["hat", "habe", "hätte", "hatte"], 1,
     "Indirekte Rede — Konjunktiv I: sie habe."),

    # C1 ----- 2
    ("C1", "___ der schwierigen Lage entschied er sich für das Projekt.",
     ["Wegen", "Trotz", "Während", "Anstatt"], 1,
     "Trotz + Genitiv — несмотря на сложную ситуацию."),
    ("C1", "Die Maßnahmen sind ___ effizient ___ kostengünstig.",
     ["sowohl ... als auch", "entweder ... oder", "weder ... noch", "nicht nur ... sondern"], 0,
     "sowohl A als auch B — и А, и Б."),
]


def emit_placement():
    print("export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [")
    for i, (lvl, prompt, opts, correct, explain) in enumerate(PLACEMENT, start=1):
        # Escape backslashes / quotes
        opts_str = ", ".join('"' + o.replace('"', '\\"') + '"' for o in opts)
        prompt_s = prompt.replace('"', '\\"')
        explain_s = explain.replace('"', '\\"')
        print(f'  {{')
        print(f'    id: "p{i}",')
        print(f'    level: "{lvl}",')
        print(f'    prompt: "{prompt_s}",')
        print(f'    options: [{opts_str}],')
        print(f'    correct: {correct},')
        print(f'    explain: "{explain_s}"')
        print(f'  }},')
    print("];")


if __name__ == "__main__":
    print("/* === GENERATED — do not edit by hand. See scripts/build_vocab_cards.py === */")
    print()
    emit_vocab()
    print()
    emit_placement()
