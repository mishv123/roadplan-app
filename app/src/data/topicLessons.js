// Opracowania autorskie. Przykładowe liczby są danymi ćwiczeń, nie statystykami o świecie.
export const TOPIC_LESSONS = {
  "math-algebra": {
    "sources": [
      "S-J01"
    ],
    "explanation": [
      "Równanie opisuje równość dwóch wyrażeń. Rozwiązanie to wartość, po której podstawieniu obie strony są równe. Wykonuj tę samą operację po obu stronach; dzielenie wymaga niezerowego dzielnika.",
      "Najpierw rozpisz nawiasy i połącz podobne składniki. Na końcu podstaw wynik do równania wyjściowego — sprawdzasz w ten sposób także własne przekształcenia."
    ],
    "example": "Przykład autorski: 3x + 4 = 19. Odejmij 4 po obu stronach: 3x = 15. Podziel przez 3: x = 5. Kontrola: 3·5 + 4 = 19.",
    "trap": "Skracanie składników sumy jak czynników iloczynu zmienia wyrażenie. W (x + 2)/x nie wolno po prostu skreślić x.",
    "question": "Rozwiąż 4x − 3 = 21 i pokaż kontrolę.",
    "answer": "x = 6. Dodanie 3 daje 4x = 24; dzielenie przez 4 daje 6. Podstawienie: 24 − 3 = 21.",
    "section": null
  },
  "math-functions": {
    "sources": [
      "S-J02"
    ],
    "explanation": [
      "Funkcja przypisuje każdemu dopuszczalnemu argumentowi dokładnie jedną wartość. Dziedzina mówi, jakie argumenty przyjmujesz; wykres pokazuje pary argument–wartość.",
      "Czytaj osie i jednostki przed interpretacją kształtu. Wzrost wykresu nie mówi sam w sobie, czy rośnie koszt, wysokość czy prawdopodobieństwo."
    ],
    "example": "Przykład autorski: koszt C(d) = 8 + 2d, gdzie d to liczba kilometrów. C(3) = 14; 8 jest kosztem stałym, a 2 kosztem na kilometr.",
    "trap": "Dwa różne argumenty mogą dać ten sam wynik. To nie odbiera relacji własności funkcji.",
    "question": "Dla f(x) = x² podaj f(−2) i f(2). Czy to funkcja?",
    "answer": "Oba wyniki to 4. Tak: każdy argument ma jedną wartość; funkcja nie musi być różnowartościowa.",
    "section": null
  },
  "math-linear-algebra": {
    "sources": [
      "S-J03"
    ],
    "explanation": [
      "Wektor jest uporządkowaną listą współrzędnych. Macierz organizuje współczynniki układu równań; zapis Ax = b pozwala oddzielić dane A i b od szukanego wektora x.",
      "Wymiary muszą pasować: każda kolumna A odpowiada jednej niewiadomej, a każdy wiersz jednemu równaniu. Sprawdzenie Ax − b kontroluje podstawienie."
    ],
    "example": "Przykład autorski: x + y = 5 i x − y = 1. Dodanie równań daje 2x = 6, więc x = 3 i y = 2. A = [[1,1],[1,−1]], b = [5,1].",
    "trap": "Nie każdy układ ma jedno rozwiązanie. Powtórzone lub sprzeczne równania wymagają sprawdzenia niezależności.",
    "question": "Jaki wynik otrzymasz po podstawieniu [3,2] do obu równań przykładu?",
    "answer": "Odpowiednio 5 i 1, czyli dokładnie b. Residuum wynosi [0,0].",
    "section": null
  },
  "math-calculus": {
    "sources": [
      "S-J04",
      "S-J05"
    ],
    "explanation": [
      "Pochodna opisuje chwilowe tempo zmiany: granicę ilorazu zmiany wartości do zmiany argumentu. Całka oznaczona sumuje wkłady na przedziale z uwzględnieniem znaku.",
      "Jednostki pomagają odróżnić te operacje. Pochodna drogi względem czasu jest prędkością; całka prędkości po czasie daje przemieszczenie. Pole geometryczne i całka ze znakiem nie zawsze są równe."
    ],
    "example": "Przykład autorski: s(t) = t² metrów przy t w sekundach. s′(t) = 2t m/s; dla t = 3 prędkość wynosi 6 m/s. Stała prędkość 4 m/s przez 2 s daje przemieszczenie 8 m.",
    "trap": "Nachylenie siecznej na całym przedziale jest średnią zmianą, a nie automatycznie pochodną w końcu przedziału.",
    "question": "Czy całka z ujemnej prędkości musi dać dodatnią drogę?",
    "answer": "Nie. Daje przemieszczenie ze znakiem. Długość drogi wymaga całkowania wartości bezwzględnej prędkości.",
    "section": null
  },
  "stats-probability": {
    "sources": [
      "S-J06"
    ],
    "explanation": [
      "Najpierw określ eksperyment, możliwe wyniki i zdarzenie. Prawdopodobieństwo warunkowe ogranicza rozważaną populację do przypadków spełniających warunek.",
      "Zapis P(A|B) czytaj: prawdopodobieństwo A wśród przypadków B. Mianownik dotyczy B, nie całej początkowej populacji."
    ],
    "example": "Przykład autorski: w zbiorze 12 punktów 8 ma metadane, a 3 z tych 8 ma błąd. P(błąd | metadane) = 3/8. Pozostałe punkty nie należą do grupy warunkowej.",
    "trap": "P(A|B) i P(B|A) odpowiadają na różne pytania. Zamiana warunku bez przeliczenia mianownika prowadzi do innego wyniku.",
    "question": "Wśród 10 warstw wektorowych 4 mają błędny CRS. Jaki jest udział błędów w tej grupie?",
    "answer": "4/10 = 0,4. Mianownikiem jest 10 warstw wektorowych; liczby wszystkich warstw nie potrzebujesz.",
    "section": null
  },
  "stats-random-variables": {
    "sources": [
      "S-J07"
    ],
    "explanation": [
      "Zmienna losowa przypisuje wynikowi eksperymentu liczbę. Rozkład dyskretny wymienia możliwe wartości i ich prawdopodobieństwa; każde jest nieujemne, a wszystkie sumują się do jedności.",
      "Rozróżnij pojedynczy wynik obserwacji od rozkładu opisującego możliwe wyniki. Rozkład trzeba powiązać z konkretnym eksperymentem."
    ],
    "example": "Przykład autorski: X oznacza liczbę błędnych rekordów w próbce. Przyjmij model P(X=0)=0,5, P(X=1)=0,3, P(X=2)=0,2. Suma wynosi 1; nie opisuje to jeszcze rzeczywistej jakości żadnego zbioru.",
    "trap": "Lista częstości lub procentów z niepełną sumą nie jest kompletnym rozkładem bez wyjaśnienia brakujących zdarzeń.",
    "question": "Czy liczby 0,4; 0,4; 0,4 mogą opisywać pełny rozkład trzech rozłącznych wartości?",
    "answer": "Nie. Suma to 1,2, a dla pełnego rozkładu musi wynosić 1.",
    "section": null
  },
  "stats-distributions": {
    "sources": [
      "S-J08"
    ],
    "explanation": [
      "Rozkład jest modelem zmienności, a nie kształtem, który trzeba narzucić danym. W rozkładzie normalnym średnia określa położenie, a odchylenie standardowe skalę.",
      "Standaryzacja z = (x − μ)/σ wyraża odległość od średniej w jednostkach odchylenia standardowego. Samo policzenie z nie dowodzi normalności danych."
    ],
    "example": "Przykład autorski: zakładając model normalny o μ = 20 i σ = 4, wynik 28 ma z = 2. Wynik 16 ma z = −1.",
    "trap": "Symetryczny histogram małej próbki nie wystarcza do uznania każdego modelu normalnego za poprawny.",
    "question": "Jakie z ma obserwacja równa średniej, gdy σ > 0?",
    "answer": "z = 0, bo licznik x − μ jest zerowy. Nie oznacza to, że prawdopodobieństwo tej dokładnej wartości jest największą masą punktową.",
    "section": null
  },
  "stats-estimation": {
    "sources": [
      "S-J09"
    ],
    "explanation": [
      "Estymacja wykorzystuje próbę do oszacowania parametru populacji. Estymata punktowa daje jedną wartość; przedział ufności opisuje niepewność procedury przy przyjętych założeniach.",
      "Poziom ufności dotyczy pokrycia parametru przez przedziały w powtarzanym losowaniu. Nie oznacza, że zadany odsetek obserwacji leży w przedziale dla średniej."
    ],
    "example": "Przykład autorski: procedura zwróciła przedział [18,22] dla średniej wysokości. To przedział dla parametru populacji, nie zakres wysokości wszystkich punktów.",
    "trap": "Nie dobieraj wzoru bez sprawdzenia losowania, niezależności i założenia o znanej lub nieznanej zmienności populacji.",
    "question": "Czy przedział ufności dla średniej [18,22] mówi, że wszystkie obserwacje mieszczą się między 18 a 22?",
    "answer": "Nie. Średnia populacji i pojedyncze obserwacje to różne wielkości. Do prognozy obserwacji potrzebny jest inny przedział.",
    "section": null
  },
  "stats-tests": {
    "sources": [
      "S-J10"
    ],
    "explanation": [
      "Test zaczyna się od hipotezy zerowej i alternatywnej dotyczących populacji. Wynik próby porównujesz z tym, czego oczekujesz przy założeniu hipotezy zerowej.",
      "Decyzja o odrzuceniu nie jest dowodem prawdziwości dowolnej alternatywnej opowieści. Brak podstaw do odrzucenia także nie dowodzi hipotezy zerowej."
    ],
    "example": "Przykład autorski: H0: średni błąd pomiaru wynosi zero. H1: średni błąd różni się od zera. Najpierw zapisujesz hipotezy i wybierasz procedurę, dopiero potem oceniasz dane.",
    "trap": "Nie zmieniaj hipotezy kierunkowej po zobaczeniu wyniku, aby łatwiej uzyskać pożądaną decyzję.",
    "question": "Test nie odrzucił H0. Czy wolno napisać: „udowodniono brak różnicy”?",
    "answer": "Nie. Napisz, że w przyjętej procedurze dane nie dały wystarczających podstaw do odrzucenia H0.",
    "section": null
  },
  "stats-regression-anova": {
    "sources": [
      "S-J11",
      "S-J12"
    ],
    "explanation": [
      "Regresja liniowa opisuje zależność odpowiedzi od zmiennej objaśniającej. Reszta to różnica między obserwacją a wartością przewidzianą przez model; jej wzorzec może ujawnić niedopasowanie.",
      "Jednoczynnikowa ANOVA sprawdza równość średnich grup w ramach założeń modelu. Odrzucenie hipotezy wspólnej średniej nie wskazuje samo z siebie par różniących się grup."
    ],
    "example": "Przykład autorski: model przewiduje 12, a obserwacja wynosi 15. Reszta to 3. Zapisz znak i jednostkę, a potem porównaj reszty w całym zakresie wartości.",
    "trap": "Zależność regresyjna sama nie ustala przyczynowości. Silny trend może współwystępować z innym czynnikiem.",
    "question": "Po ANOVA odrzucono równość średnich trzech grup. Czy wszystkie pary muszą się różnić?",
    "answer": "Nie. Wystarczy, że nie wszystkie średnie są równe. Ustalenie konkretnych różnic wymaga odpowiednich porównań.",
    "section": null
  },
  "db-erd": {
    "sources": [
      "S-J13"
    ],
    "explanation": [
      "ERD to diagram encji i relacji: zapis tego, jakie obiekty przechowujesz i jak są powiązane. Krotność określa, czy jeden obiekt może mieć jedno czy wiele powiązań.",
      "Zacznij od zdań o dziedzinie, a następnie dobierz klucze. Diagram jest umową o danych; nie wynika automatycznie z nazw kolumn."
    ],
    "example": "Przykład autorski: jedna stacja ma wiele pomiarów, a każdy pomiar należy do jednej stacji. Stacja ma id; pomiar przechowuje station_id. Nie powielaj nazwy stacji w każdym pomiarze jako jedynego powiązania.",
    "trap": "Relacja wiele-do-wielu potrzebuje modelu połączeń, a nie listy identyfikatorów sklejonej w jednym polu.",
    "question": "Gdzie umieścisz odwołanie w relacji stacja → wiele pomiarów?",
    "answer": "W rekordzie pomiaru jako klucz obcy station_id. Wiele pomiarów może wskazywać tę samą stację.",
    "section": null
  },
  "db-relational-model": {
    "sources": [
      "S-J14"
    ],
    "explanation": [
      "Schemat relacyjny opisuje tabele, atrybuty i powiązania. Rekord jest konkretnym wystąpieniem; schemat określa jego strukturę, nie pojedynczą wartość.",
      "Model logiczny oddziel od sposobu przechowywania na dysku. Zacznij od poprawnej struktury i reguł, a później dobieraj fizyczną organizację."
    ],
    "example": "Przykład autorski: station(id, name) i reading(id, station_id, value). Napis 'Odra' jest wartością name, a nie nazwą nowej kolumny dla każdej stacji.",
    "trap": "Kolejność wierszy nie jest relacją między tabelami. Nie łącz „trzeciego wiersza” jednej tabeli z trzecim drugiej.",
    "question": "Czy dodanie nowej stacji powinno wymagać nowej kolumny?",
    "answer": "Nie. To nowy rekord tabeli station. Kolumna opisuje cechę wspólną obiektom.",
    "section": {
      "category": "sql",
      "atom": "sql:terminy:relacja"
    }
  },
  "db-keys-constraints": {
    "sources": [
      "S-J15"
    ],
    "explanation": [
      "Klucz główny identyfikuje rekord i nie dopuszcza wartości NULL ani duplikatów. Klucz obcy wymusza istnienie wskazanego rekordu; CHECK sprawdza warunek dla zapisywanych wartości.",
      "NOT NULL, UNIQUE i CHECK rozwiązują różne problemy. Sam CHECK nie zastępuje jawnego zakazu NULL, jeśli brak wartości jest niedopuszczalny."
    ],
    "example": "Przykład autorski: station_id REFERENCES station(id) chroni przed pomiarem nieistniejącej stacji. value NOT NULL zapobiega brakowi wartości. CHECK(value >= 0) ma sens tylko dla wielkości, która rzeczywiście nie może być ujemna.",
    "trap": "Nie narzucaj nieujemności temperaturze tylko dlatego, że pasowała do przykładowych danych.",
    "question": "Czy klucz obcy automatycznie zabrania NULL w kolumnie?",
    "answer": "Nie. Jeżeli pomiar musi mieć stację, dodaj NOT NULL niezależnie od REFERENCES.",
    "section": {
      "category": "sql",
      "atom": "sql:terminy:klucz-obcy"
    }
  },
  "db-normalization": {
    "sources": [
      "S-J16"
    ],
    "explanation": [
      "Normalizacja porządkuje zależności danych, aby ograniczać anomalie aktualizacji. Ustal, co jednoznacznie wyznacza każdą cechę; nie dziel tabel wyłącznie dlatego, że są szerokie.",
      "Na poziomie podstawowym rozpoznaj powtarzające się grupy oraz zależności od części klucza i zależności przechodnie. Po podziale trzeba móc poprawnie odtworzyć powiązania."
    ],
    "example": "Przykład autorski: reading_id wyznacza station_id, a station_id wyznacza station_name. Powtarzanie nazwy przy każdym pomiarze utrudnia spójną zmianę. Oddziel station(id,name) od reading(id,station_id,value).",
    "trap": "Więcej tabel nie oznacza automatycznie lepszego modelu. Każdy podział wymaga określenia kluczy i zależności.",
    "question": "Co trzeba zmienić po zmianie nazwy stacji w rozdzielonym modelu?",
    "answer": "Jeden rekord station. Pomiary nadal wskazują jego id; ich powiązania nie zależą od starego napisu.",
    "section": null
  },
  "db-sql": {
    "sources": [
      "S-J17"
    ],
    "explanation": [
      "SELECT odczytuje dane; INSERT dodaje rekordy, UPDATE je zmienia, a DELETE usuwa. WHERE ogranicza wiersze objęte odczytem lub zmianą.",
      "Przed zmianą danych sprawdź warunek SELECT-em na danych ćwiczeniowych. Nazwij oczekiwany zestaw rekordów, zamiast polegać tylko na komunikacie o udanym wykonaniu."
    ],
    "example": "Przykład autorski: SELECT id, value FROM reading WHERE value > 10 ORDER BY id; najpierw wybiera pomiary spełniające warunek i porządkuje wynik po id.",
    "trap": "UPDATE bez WHERE może zmienić całą tabelę. Poprawna składnia nie dowodzi poprawnego zakresu.",
    "question": "Jak sprawdzisz zakres UPDATE reading SET value = 0 WHERE id = 7?",
    "answer": "Najpierw SELECT * FROM reading WHERE id = 7; na bazie ćwiczeniowej sprawdź rekord oraz stan po zmianie.",
    "section": {
      "category": "sql",
      "atom": "sql:skladnia:kolejność-wykonania"
    }
  },
  "db-joins-aggregations": {
    "sources": [
      "S-J13",
      "S-J18"
    ],
    "explanation": [
      "JOIN łączy wiersze według warunku. INNER JOIN zachowuje dopasowania, a LEFT JOIN także wiersze lewej tabeli bez pary. Wiele dopasowań może zwiększyć liczbę wierszy.",
      "Agregacja podsumowuje grupy. COUNT(*) liczy wiersze, a COUNT(kolumna) pomija NULL; po LEFT JOIN ten wybór decyduje, czy brak pomiarów policzysz poprawnie."
    ],
    "example": "Przykład autorski: stacja A ma dwa pomiary, B nie ma żadnego. LEFT JOIN daje dwa wiersze A i jeden B z NULL po stronie pomiaru. COUNT(reading.id) daje A=2 i B=0.",
    "trap": "Warunek dotyczący prawej tabeli w WHERE może usunąć niedopasowane wiersze LEFT JOIN.",
    "question": "Ile da COUNT(*) dla stacji B z przykładu, a ile COUNT(reading.id)?",
    "answer": "COUNT(*) da 1, bo jest wiersz wyniku. COUNT(reading.id) da 0, bo jego id jest NULL.",
    "section": {
      "category": "sql",
      "atom": "sql:skladnia:cztery-złączenia"
    }
  },
  "db-transactions": {
    "sources": [
      "S-J19"
    ],
    "explanation": [
      "Transakcja grupuje operacje w jedną całość. COMMIT zatwierdza zmiany, a ROLLBACK wycofuje niezatwierdzoną transakcję.",
      "Przetestuj także ścieżkę błędu. Wykonanie dwóch instrukcji po kolei nie gwarantuje, że razem tworzą atomową zmianę."
    ],
    "example": "Przykład autorski: BEGIN; UPDATE reading SET value = 0 WHERE id = 7; ROLLBACK; — po wycofaniu wartość wraca do stanu sprzed tej transakcji.",
    "trap": "ROLLBACK nie cofa dowolnego historycznego COMMIT. To nie ogólne „cofnij” dla całej bazy.",
    "question": "Po COMMIT wykonujesz ROLLBACK. Czy odzyskasz automatycznie starą wartość?",
    "answer": "Nie. Zatwierdzona zmiana wymaga nowej operacji korygującej albo odtworzenia z odpowiedniej kopii.",
    "section": {
      "category": "sql",
      "atom": "sql:terminy:transakcja"
    }
  },
  "gis-geodesy-crs": {
    "sources": [
      "S-J20",
      "S-J28"
    ],
    "explanation": [
      "CRS określa, jak interpretować współrzędne. Układ geograficzny używa kątów, a projekcyjny opisuje położenie na płaszczyźnie; wybór odwzorowania wpływa na zniekształcenia.",
      "Przypisanie CRS i transformacja to różne działania. Pierwsze deklaruje znaczenie liczb, drugie przelicza współrzędne do innego układu."
    ],
    "example": "Przykład autorski: dane w stopniach nie stają się metrami po zmianie etykiety CRS. Najpierw ustal prawdziwy układ źródłowy, potem przelicz do układu odpowiedniego dla obszaru i pomiaru.",
    "trap": "Nie wybieraj CRS wyłącznie dlatego, że warstwy pozornie nakładają się na ekranie.",
    "question": "Czy set_crs i to_crs w GeoPandas wykonują tę samą operację?",
    "answer": "Nie. set_crs przypisuje interpretację, to_crs przelicza geometrię z rozpoznanego układu źródłowego.",
    "section": {
      "category": "gis",
      "atom": "gis:terminy:układ-współrzędnych"
    }
  },
  "gis-vector-raster": {
    "sources": [
      "S-J21",
      "S-J22"
    ],
    "explanation": [
      "Wektor zapisuje obiekty przez geometrię punktów, linii lub poligonów oraz atrybuty. Raster dzieli obszar na komórki z wartościami.",
      "Dobór modelu zależy od pytania. Granice działek i ciągłe pole wysokości wymagają odmiennego rozumowania o dokładności i reprezentacji."
    ],
    "example": "Przykład autorski: drzewo zapisujesz punktem z atrybutem gatunku; model wysokości terenu może przypisywać wysokość każdej komórce siatki. Punkt nie przedstawia zasięgu korony, jeżeli nie dodasz osobnej geometrii.",
    "trap": "Rozdzielczość rastra nie jest automatycznie dokładnością pomiaru. Małe piksele mogą zawierać niepewne dane.",
    "question": "Jaki model wybierzesz dla granic działek, a jaki dla siatki wysokości?",
    "answer": "Poligony wektorowe dla granic, raster dla siatki wysokości. Uzasadnienie dotyczy reprezentowanego obiektu, nie samej wielkości pliku.",
    "section": {
      "category": "gis",
      "atom": "gis:terminy:wektor-i-raster"
    }
  },
  "gis-sources-metadata": {
    "sources": [
      "S-J23"
    ],
    "explanation": [
      "Metadane opisują pochodzenie i warunki użycia zbioru. Przed analizą ustal źródło, CRS, zakres przestrzenny, datę i znaczenie atrybutów.",
      "Właściwości warstwy pomagają sprawdzić te informacje, ale brakującej wartości nie wolno dopowiadać. Zachowaj opis luk razem z wynikiem."
    ],
    "example": "Przykład autorski: dwa pliki zawierają kolumnę area. Bez opisu nie wiadomo, czy chodzi o metry kwadratowe, hektary czy wartość obliczoną w innym układzie. Najpierw sprawdź metadane.",
    "trap": "Nazwa pliku nie jest wystarczającą dokumentacją pochodzenia, jednostek ani licencji.",
    "question": "W warstwie brakuje jednostki pola area. Czy można bezpiecznie sumować je jako hektary?",
    "answer": "Nie. Najpierw ustal definicję i jednostkę albo oblicz pole poprawnie z geometrii, opisując metodę.",
    "section": null
  },
  "gis-topology-qa": {
    "sources": [
      "S-J24"
    ],
    "explanation": [
      "Poprawność pojedynczej geometrii i relacje topologiczne między obiektami to osobne kontrole. Poligon może być poprawny sam w sobie, a mimo to nakładać się na sąsiednią działkę.",
      "QA oznacza kontrolę jakości względem wymagań. Wybierz reguły dla konkretnego zbioru i porównaj raport przed oraz po poprawce."
    ],
    "example": "Przykład autorski: dla działek wymagających rozłączności sprawdź geometrię, nakładanie i luki. Dla obszarów zasięgu usług nakładanie może być zamierzone.",
    "trap": "Automatyczna naprawa geometrii może zmienić jej kształt. Brak błędu walidatora nie dowodzi zgodności z rzeczywistością.",
    "question": "Czy dwa poprawne poligony mogą naruszać regułę „bez nakładania”?",
    "answer": "Tak. Poprawność dotyczy także wnętrza każdego obiektu, a reguła nakładania porównuje obiekty ze sobą.",
    "section": {
      "category": "gis",
      "atom": "gis:skladnia:sprawdzenie-poprawności"
    }
  },
  "gis-spatial-analysis": {
    "sources": [
      "S-J25"
    ],
    "explanation": [
      "Analiza przestrzenna zamienia pytanie na operacje geometrii i atrybutów. Bufor określa otoczenie, przecięcie wyznacza część wspólną, a selekcja wybiera obiekty spełniające warunek.",
      "Przed uruchomieniem zapisz oczekiwany rodzaj wyniku i jednostki. Po operacji sprawdź przypadek łatwy do oceny ręcznie."
    ],
    "example": "Przykład autorski: szukasz działek przecinających otoczenie przystanków. Ustal odległość i CRS, utwórz bufory, a następnie wybierz działki przecinające bufory. Wynik „przecina” nie oznacza „leży w całości wewnątrz”.",
    "trap": "Granica bufora oraz wybór predykatu mogą zmienić wynik. Ustal, czy liczy się dotknięcie granicy.",
    "question": "Działka tylko dotyka bufora. Czy pytanie „w całości wewnątrz” jest równoważne „przecina”?",
    "answer": "Nie. To różne warunki. Trzeba wybrać predykat odpowiadający pytaniu i sprawdzić przypadek brzegowy.",
    "section": {
      "category": "gis",
      "atom": "gis:skladnia:geometrie-pochodne"
    }
  },
  "prog-python-basics": {
    "sources": [
      "S-J26"
    ],
    "explanation": [
      "Warunek wybiera gałąź programu, a pętla wykonuje operację dla kolejnych elementów. Czytaj kod, śledząc aktualne wartości nazw i warunek wykonania.",
      "Przed uruchomieniem przewidź wynik małego przykładu. Potem zmień jeden element wejścia i wyjaśnij różnicę; to więcej informacji niż samo „skrypt działa”."
    ],
    "example": "Przykład autorski:\nvalues = [2, -1, 4]\npositive = []\nfor value in values:\n    if value > 0:\n        positive.append(value)\n# wynik: [2, 4]",
    "trap": "Wcięcie decyduje o przynależności instrukcji do pętli lub warunku. Nie jest jedynie dekoracją kodu.",
    "question": "Co zmieni dodanie 0 do values w przykładzie?",
    "answer": "Lista positive się nie zmieni, bo warunek value > 0 wyklucza zero.",
    "section": {
      "category": "python",
      "atom": "python:terminy:zmienna"
    }
  },
  "prog-functions-files": {
    "sources": [
      "S-J26",
      "S-J27"
    ],
    "explanation": [
      "Funkcja przyjmuje dane, wykonuje określoną pracę i może zwrócić wynik przez return. Wydruk na ekran nie jest tym samym co zwrócona wartość.",
      "Plik tekstowy otwieraj z jawnym kodowaniem. Konstrukcja with zarządza zamknięciem pliku także po wyjściu z bloku."
    ],
    "example": "Przykład autorski:\ndef double(value):\n    return 2 * value\n\nwith open('wynik.txt', 'w', encoding='utf-8') as handle:\n    handle.write(str(double(7)))\n# plik zawiera 14; tryb w zastępuje poprzednią treść",
    "trap": "Tryb w nadpisuje plik. Do ćwiczeń wybierz własny plik wynikowy, nie jedyną kopię danych wejściowych.",
    "question": "Co otrzyma kod wywołujący funkcję, która tylko printuje wynik i nie wykonuje return?",
    "answer": "None. print wyświetla informację, ale nie zastępuje return.",
    "section": {
      "category": "python",
      "atom": "python:skladnia:with-open"
    }
  },
  "prog-geo-python": {
    "sources": [
      "S-J28"
    ],
    "explanation": [
      "GeoPandas łączy tablicę atrybutów z geometrią i informacją o CRS. Operacje przestrzenne wymagają zgodnej interpretacji układów danych.",
      "Przenosząc analizę z QGIS, porównaj tę samą geometrię, CRS i warunek przestrzenny. Sam podobny wygląd map nie jest kontrolą zgodności."
    ],
    "example": "Przykład autorski:\nprint(layer.crs)\n# dopiero po rozpoznaniu prawdziwego CRS:\nprojected = layer.to_crs(target_crs)\n# target_crs dobierz do obszaru i rodzaju pomiaru",
    "trap": "Przypisanie innej etykiety CRS nie przelicza współrzędnych. Zgodna nazwa kolumny geometrii też nie gwarantuje zgodnego układu.",
    "question": "Dlaczego kontrola CRS powinna poprzedzać porównanie pól powierzchni?",
    "answer": "Jednostki i odwzorowanie wpływają na obliczenia. Najpierw zapewnij poprawną interpretację, potem porównuj wynik.",
    "section": {
      "category": "gis",
      "atom": "gis:skladnia:reprojekcja"
    }
  },
  "num-error": {
    "sources": [
      "S-J29",
      "S-J30"
    ],
    "explanation": [
      "Błąd bezwzględny to wielkość różnicy od wartości odniesienia. Błąd względny odnosi ją do skali wartości odniesienia, więc przy zerze potrzebuje innej miary.",
      "Uwarunkowanie opisuje wrażliwość problemu na zmianę danych. Stabilność dotyczy algorytmu. Dobry algorytm nie usuwa informacji utraconej już w danych wejściowych."
    ],
    "example": "Przykład autorski: odniesienie to 10, a wynik 9,8. Błąd bezwzględny wynosi 0,2, względny 0,02. Przy odniesieniu 0 nie dziel przez tę wartość.",
    "trap": "Małe residuum i wiele cyfr po przecinku nie gwarantują małego błędu rozwiązania źle uwarunkowanego problemu.",
    "question": "Czy zmiana algorytmu może zawsze naprawić źle uwarunkowane dane?",
    "answer": "Nie. Uwarunkowanie jest własnością problemu i danych. Stabilny algorytm ogranicza własny wkład błędu.",
    "section": null
  },
  "num-roots": {
    "sources": [
      "S-J31",
      "S-J32"
    ],
    "explanation": [
      "Bisekcja zawęża przedział zawierający miejsce zerowe funkcji ciągłej z przeciwnymi znakami na końcach. Wybierasz połowę, która nadal spełnia warunek zmiany znaku.",
      "Newton wykorzystuje pochodną: następne przybliżenie to x − f(x)/f′(x). Potrzebuje rozsądnego startu i kontroli pochodnej; nie ma bezwarunkowej gwarancji zbieżności."
    ],
    "example": "Przykład autorski: f(x)=x²−2 na [1,2]. Środek 1,5 daje 0,25, więc nowy przedział to [1,1,5]. Dla Newtona start x=1 daje następny punkt 1,5.",
    "trap": "Sama zmiana znaku przy nieciągłości nie gwarantuje zera. Warunek stopu i limit iteracji muszą być jawne.",
    "question": "Dlaczego przedział [−1,1] dla f(x)=1/x nie nadaje się do bisekcji mimo zmiany znaku?",
    "answer": "Funkcja nie jest ciągła na tym przedziale i nie ma miejsca zerowego. W zerze jest nieokreślona.",
    "section": null
  },
  "num-linear-systems": {
    "sources": [
      "S-J03",
      "S-J29"
    ],
    "explanation": [
      "Rozwiązując Ax=b numerycznie, otrzymujesz przybliżenie x. Residuum r=Ax−b sprawdza, jak dobrze to przybliżenie spełnia równania.",
      "Sprawdź skalę problemu i uwarunkowanie. Niewielkie residuum nie musi oznaczać niewielkiej różnicy od dokładnego rozwiązania."
    ],
    "example": "Przykład autorski: A=[[1,1],[1,−1]], b=[5,1], x=[3,2]. Ax=[5,1], więc r=[0,0]. Zmień pierwszą składową x na 3,1: residuum staje się [0,1;0,1].",
    "trap": "Nie wyliczaj odwrotności macierzy jako odruchowego sposobu rozwiązywania każdego układu. Użyj metody rozwiązującej układ i sprawdź wynik.",
    "question": "Co kontroluje residuum: odległość od dokładnego x czy zgodność z równaniami?",
    "answer": "Zgodność z równaniami. Przejście do oceny błędu x wymaga uwzględnienia wrażliwości układu.",
    "section": null
  }
}
