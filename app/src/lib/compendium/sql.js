// Kompendium — SQL i SQL przestrzenny.
// Jedyny podtemat rundy, który wysycił się już po pierwszym przebiegu.

export const SQL = {
  lead:
    'SQL opisuje, jaki wynik ma powstać, a nie jak go policzyć — resztę planuje baza. PostgreSQL nazywa siebie systemem obiektowo-relacyjnym, który „używa i rozszerza" język SQL, i właśnie dlatego może istnieć PostGIS: rozszerzenie dokładające przechowywanie, indeksowanie i odpytywanie danych przestrzennych.',
  leadZrodla: ['F-01', 'F-02'],
  notThis:
    'Nie jest jednym językiem, którego nauczysz się raz. Ze 177 obowiązkowych cech pełnej zgodności PostgreSQL spełnia co najmniej 170 — i żaden istniejący system baz danych nie deklaruje pełnej zgodności ze standardem. „Umiem SQL" nie przenosi się jeden do jednego między silnikami.',
  notThisZrodla: ['F-55'],

  glossary: [
    {
      term: 'relacja',
      def: 'Każdy obiekt bazy, który ma nazwę i uporządkowaną listę atrybutów. Tabele, widoki, sekwencje i indeksy są relacjami.',
      hook: 'Tabela to najczęstsza relacja, nie jedyna. Stąd komunikaty mówiące „relation", gdy spodziewasz się słowa „tabela".',
      zrodla: ['F-04'],
    },
    {
      term: 'NULL',
      def: 'Pojęcie nieistnienia — brak określonej wartości. Nie zero, nie pusty tekst.',
      hook: 'Nie „nic nie ma", tylko „nie wiadomo". Cała reszta zachowań wynika z tej jednej różnicy.',
      zrodla: ['F-08'],
    },
    {
      term: 'klucz główny',
      def: 'Szczególny przypadek ograniczenia unikalności, który dodatkowo zakazuje wartości pustych. Na tabelę może być tylko jeden.',
      hook: 'Unikalny i nigdy pusty. Dwa warunki, nie jeden.',
      zrodla: ['F-06'],
    },
    {
      term: 'klucz obcy',
      def: 'Wymaga, by wartości w kolumnach wskazywały zero lub jeden wiersz innej tabeli.',
      hook: '„Zero albo jeden" znaczy, że klucz obcy wolno zostawić pusty — i wtedy nie wskazuje niczego.',
      zrodla: ['F-07'],
    },
    {
      term: 'indeks',
      def: 'Osobna relacja zawierająca dane pochodne z tabeli, o strukturze przyspieszającej wyszukiwanie.',
      hook: 'To duplikat utrzymywany obok tabeli. Dlatego przyspiesza odczyt i kosztuje przy zapisie.',
      zrodla: ['F-09'],
    },
    {
      term: 'transakcja',
      def: 'Zbiór operacji, które udają się albo zawodzą jako jedna całość; ich skutki są niewidoczne dla innych sesji, dopóki się nie zakończy.',
      hook: 'Wszystko albo nic — i nikt nie widzi połowy roboty.',
      zrodla: ['F-10'],
    },
    {
      term: 'SRID',
      def: 'Liczba całkowita jednoznacznie identyfikująca układ odniesienia przestrzennego w bazie. Tabela `SPATIAL_REF_SYS` opisująca układy jest elementem normy, nie wynalazkiem PostGIS.',
      hook: 'Etykieta mówiąca, jak czytać liczby w geometrii. Bez niej współrzędne to pary liczb.',
      zrodla: ['F-13', 'F-45'],
    },
    {
      term: 'geometry i geography',
      def: 'Dwa typy przestrzenne. W `geometry` najkrótsza droga między punktami to odcinek na płaszczyźnie; w `geography` to łuk koła wielkiego na kuli.',
      hook: 'Różnica jest matematyczna, nie kosmetyczna — i widać ją dopiero w wyniku.',
      zrodla: ['F-35'],
    },
    {
      term: 'predykat przestrzenny',
      def: 'Funkcja odpowiadająca na pytanie o relację dwóch geometrii. Norma wymaga dziewięciu: `ST_Equals`, `ST_Disjoint`, `ST_Intersects`, `ST_Touches`, `ST_Crosses`, `ST_Within`, `ST_Contains`, `ST_Overlaps`, `ST_Relate`.',
      hook: 'To gotowa lista „czego uczyć się najpierw", wzięta z dokumentu normy, nie z czyjegoś wyczucia.',
      zrodla: ['F-46'],
    },
  ],

  eighty: [
    {
      thing: 'kolejność wykonania',
      why: 'Piszesz SELECT pierwsze, baza liczy je piąte. Dziesięć ponumerowanych kroków w dokumentacji.',
      code: 'FROM → WHERE → GROUP BY\n→ HAVING → SELECT\n→ DISTINCT → ORDER BY → LIMIT',
      zrodla: ['F-14'],
    },
    {
      thing: 'alias nie działa w WHERE',
      why: 'Bezpośredni, obserwowalny skutek kolejności powyżej — a nie kaprys bazy.',
      code: '-- działa w ORDER BY, nie w WHERE\nSELECT cena * 2 AS podwojna\nORDER BY podwojna',
      zrodla: ['F-15'],
    },
    {
      thing: 'IS NULL, nigdy = NULL',
      why: 'Porównanie z NULL daje NULL, nie fałsz. Warunek nigdy nie jest spełniony, a błędu nie ma.',
      code: 'WHERE kolumna IS NULL\nWHERE kolumna IS NOT NULL',
      zrodla: ['F-17', 'F-18'],
    },
    {
      thing: 'count(*) a count(kolumna)',
      why: 'Pierwsze liczy wiersze, drugie tylko te, w których wartość nie jest pusta.',
      code: 'count(*)        -- wszystkie\ncount(kolumna)  -- bez NULL',
      zrodla: ['F-20'],
    },
    {
      thing: 'cztery złączenia',
      why: 'Trzy z nich to złączenie wewnętrzne plus reguła dosypywania braków.',
      code: 'INNER  LEFT\nRIGHT  FULL OUTER',
      zrodla: ['F-22', 'F-23', 'F-24', 'F-25'],
    },
    {
      thing: 'dziewięć predykatów przestrzennych',
      why: 'Zestaw wymagany przez normę — rdzeń zapytań o relacje geometrii.',
      code: 'ST_Intersects  ST_Contains\nST_Within      ST_Touches\nST_Crosses     ST_Overlaps\nST_Equals      ST_Disjoint\nST_Relate',
      zrodla: ['F-46'],
    },
    {
      thing: 'ST_DWithin zamiast porównania odległości',
      why: 'Zawiera porównanie prostokątów otaczających, więc korzysta z dostępnych indeksów.',
      code: 'ST_DWithin(a, b, 500)',
      zrodla: ['F-49'],
    },
    {
      thing: 'ST_Transform do zmiany układu',
      why: 'Przelicza współrzędne. Wymaga zdefiniowanego SRID na wejściu.',
      code: 'ST_Transform(geom, 2180)',
      zrodla: ['F-37', 'F-38'],
    },
    {
      thing: 'ANALYZE po masowym ładowaniu',
      why: 'Bez statystyk planer zgaduje, a ocena użycia indeksów jest bezwartościowa.',
      code: 'ANALYZE tabela;',
      zrodla: ['F-29', 'F-30'],
    },
  ],

  patterns: [
    {
      name: 'Czytaj zapytanie w kolejności wykonania, nie pisania',
      steps: [
        'Najpierw FROM: skąd biorą się wiersze i jak się łączą.',
        'Potem WHERE: które odpadają — na tym etapie aliasy z SELECT jeszcze nie istnieją.',
        'Potem GROUP BY i HAVING: grupowanie i odsiew grup.',
        'Dopiero teraz SELECT: co pokazać. Na końcu ORDER BY i LIMIT.',
      ],
      fails:
        'trafisz na GROUP BY, który jest wyjątkiem — tam wolno odwołać się do nazwy z listy SELECT, choć w WHERE nie wolno. Bez tej informacji powstaje fałszywa symetria trzech klauzul.',
      zrodla: ['F-14', 'F-16'],
    },
    {
      name: 'Wybór między geometry a geography',
      steps: [
        'Mały obszar: dobierz odwzorowanie metryczne i użyj geometry.',
        'Dane globalne albo brak pewności co do odwzorowań: użyj geography w stopniach.',
        'Pamiętaj o cenie: dla geography zdefiniowano mniej funkcji niż dla geometry.',
        'Sprawdź jednostkę wyniku, zanim go zinterpretujesz — to jedyna rzecz, która nie zgłosi się sama.',
      ],
      fails:
        'liczysz na danych globalnych w układzie metrycznym dobranym do jednego kraju. Zakres stosowalności odwzorowania kończy się na granicy obszaru, dla którego je zdefiniowano.',
      zrodla: ['F-35', 'F-36', 'F-33'],
    },
    {
      name: 'Zapytanie przestrzenne, które korzysta z indeksu',
      steps: [
        'Używaj funkcji z listy tych, które sięgają po indeks automatycznie — między innymi ST_Intersects, ST_Contains, ST_Within, ST_DWithin.',
        'Zamiast ST_Distance(a, b) < x pisz ST_DWithin(a, b, x).',
        'Po masowym ładowaniu albo usuwaniu uruchom ANALYZE.',
        'Testuj na danych realnej wielkości, nie na stu wierszach.',
      ],
      fails:
        'wołasz ST_Transform w warunku zapytania. Wtedy indeks przestaje działać, chyba że istnieje indeks funkcyjny na tej samej transformacji.',
      zrodla: ['F-28', 'F-49', 'F-30', 'F-39'],
    },
    {
      name: 'Kiedy podejrzewać NULL',
      steps: [
        'Zapytanie zwraca pustkę, choć dane widać w tabeli — sprawdź, czy w warunku nie stoi `= NULL`.',
        'Suma wychodzi pusta zamiast zera — `sum` z zera wierszy zwraca NULL, nie 0. Owiń w `COALESCE`.',
        'Dwa liczniki dają różne wyniki — `count(*)` liczy wiersze, `count(kolumna)` pomija puste.',
        'Po złączeniu zewnętrznym część kolumn jest pusta z definicji, nie przez błąd danych.',
      ],
      fails:
        'ktoś włączył tryb zgodności zmieniający zachowanie `= NULL`. Taki przełącznik istnieje, a dokumentacja odradza poleganie na nim i zaleca poprawienie zapytań.',
      zrodla: ['F-18', 'F-21', 'F-20', 'F-19'],
    },
  ],

  eli5: {
    kind: 'join',
    title: 'Gdzie znikają wiersze przy złączeniu',
    caption:
      'Dokumentacja definiuje wszystkie cztery złączenia przyrostowo: najpierw złączenie wewnętrzne, potem reguła dosypywania braków. To nie są cztery algorytmy, tylko jeden i trzy warianty. Przełącz typ i zobacz, co dzieje się z wierszami bez pary.',
    zrodla: ['F-22', 'F-23', 'F-24', 'F-25'],
  },

  socratic: [
    {
      q: 'Piszesz SELECT jako pierwszą klauzulę. W której kolejności baza faktycznie wykonuje zapytanie?',
      hint: 'Zastanów się, skąd WHERE miałby wiedzieć, co znajdzie się w wyniku.',
      a: 'Dokumentacja podaje dziesięć ponumerowanych kroków i SELECT jest piąty: najpierw WITH, potem FROM, WHERE, grupowanie z HAVING, dopiero potem lista SELECT, a na końcu DISTINCT, złączenia zbiorów, ORDER BY i LIMIT. Obserwowalny dowód masz od pierwszego tygodnia: nazwa nadana w SELECT działa w ORDER BY i GROUP BY, ale nie w WHERE ani HAVING — tam trzeba powtórzyć całe wyrażenie. To nie kaprys bazy, tylko konsekwencja kolejności.',
      zrodla: ['F-14', 'F-15'],
    },
    {
      q: 'Zapytanie z warunkiem `WHERE kolumna = NULL` zwraca zero wierszy, choć puste wartości w tabeli są. Dlaczego nie ma błędu?',
      hint: 'Co jest wynikiem porównania, gdy jedna strona jest nieznana?',
      a: 'Bo porównanie z NULL nie daje fałszu, tylko NULL — czyli „nieznane". Warunek nigdy nie jest spełniony i wynik jest pusty, a składnia była poprawna, więc błędu nie ma. Dokumentacja odradza ten zapis wprost, tłumacząc, że NULL nie jest „równy" NULL, bo nie wiadomo, czy dwie nieznane wartości są sobie równe. Skala pomyłki jest widoczna w tym, że istnieje przełącznik konfiguracyjny zmieniający to zachowanie — z zaleceniem, żeby zamiast niego poprawić zapytania.',
      zrodla: ['F-17', 'F-18', 'F-19'],
    },
    {
      q: 'Liczysz `ST_Distance` między dwoma punktami i wychodzi 0.0043. Czego to jest liczba?',
      hint: 'W jakich jednostkach zapisane są współrzędne tych punktów?',
      a: 'Prawdopodobnie stopni. Dokumentacja mówi wprost, że dla typu geometry wynik jest w jednostkach układu odniesienia, a dla geography domyślnie w metrach. W układzie geograficznym współrzędne są w stopniach, więc odległość też. Ciekawostka z normy wyjaśnia, skąd bierze się to zamieszanie: norma przewiduje wariant `ST_Distance` z parametrem jednostki, a PostGIS tego wariantu nie implementuje.',
      zrodla: ['F-33', 'F-47'],
    },
    {
      q: 'Twój indeks przestrzenny nie jest używany. Zanim uznasz, że baza się myli — co sprawdzasz?',
      hint: 'Skąd planer wie, ile wierszy spodziewa się zobaczyć?',
      a: 'Najpierw czy uruchomiono ANALYZE. Bez statystyk planer przyjmuje wartości domyślne, które prawie na pewno są nietrafne, więc ocena użycia indeksów bez tego kroku jest z góry bezwartościowa. Potem rozmiar danych: na małym zbiorze indeks przegrywa ze skanem sekwencyjnym — wybranie jednego wiersza ze stu nie ma sensu, bo te sto wierszy mieści się na jednej stronie dysku. Dopiero na końcu podejrzewaj, że warunek po prostu nie pasuje do indeksu.',
      zrodla: ['F-30', 'F-31', 'F-32'],
    },
    {
      q: 'Masz warstwę w złym układzie. Kusi cię `ST_SetSRID`, bo po nim mapa wygląda dobrze. Co poszło nie tak?',
      hint: 'Czy zmieniły się współrzędne, czy tylko ich opis?',
      a: 'Zmieniła się wyłącznie etykieta. Dokumentacja rozróżnia to wprost: `ST_Transform` faktycznie przelicza współrzędne z jednego układu na drugi, a `ST_SetSRID` zmienia sam identyfikator układu. Użycie drugiego zamiast pierwszego „naprawia" obraz i psuje każdą policzoną odległość — błąd, który wygląda jak sukces. Ta sama pułapka istnieje w GeoPandas jako para `to_crs` kontra `set_crs`.',
      zrodla: ['F-37'],
    },
    {
      q: 'Dlaczego wydajność zapytań przestrzennych wygląda inaczej w każdym silniku bazodanowym?',
      hint: 'Sprawdź, co norma obejmuje, a czego wprost nie obejmuje.',
      a: 'Bo norma wprost wyłącza indeksowanie ze swojego zakresu. Dokument definiuje model danych, nazewnictwo `ST_*`, tabele opisujące układy i zestaw predykatów — ale funkcje dostępu, utrzymania i indeksowania geometrii zostawia implementacji. Indeks GiST, prostokąty otaczające i cała mechanika przyspieszania to warstwa producenta. Dlatego składnia przenosi się między silnikami, a wydajność nie.',
      zrodla: ['F-48', 'F-43'],
    },
  ],

  traps: [
    {
      think: 'Kolejność klauzul w zapytaniu to kolejność wykonania.',
      real: 'SELECT jest piąty z dziesięciu kroków.',
      why: 'Dlatego alias zdefiniowany w SELECT działa w ORDER BY, a nie działa w WHERE. Wyjątkiem jest GROUP BY, gdzie odwołanie do nazwy z listy wyjściowej jest dozwolone.',
      zrodla: ['F-14', 'F-15', 'F-16'],
    },
    {
      think: 'NULL to puste pole, więc `= NULL` je znajdzie.',
      real: 'Porównanie z NULL zwraca NULL, czyli „nieznane".',
      why: 'Warunek nigdy nie jest spełniony, wynik jest pusty, a błędu nie ma. Poprawny zapis to `IS NULL`.',
      zrodla: ['F-17', 'F-18'],
    },
    {
      think: 'Suma pustego zbioru to zero.',
      real: 'To NULL.',
      why: 'Dokumentacja podaje to jako zachowanie wbrew oczekiwaniu: `sum` z zera wierszy zwraca NULL, a nie 0. Praktyczne wyjście to `COALESCE(sum(x), 0)`.',
      zrodla: ['F-21'],
    },
    {
      think: 'ST_Distance(a, b) < 500 to naturalny sposób szukania w promieniu.',
      real: 'To zapytanie nie korzysta z indeksu.',
      why: 'Tylko część funkcji sięga po indeks automatycznie. `ST_DWithin` zawiera porównanie prostokątów otaczających i z indeksu korzysta — dokumentacja mówi to wprost o mechanizmie, choć nie formułuje zalecenia „używaj zamiast".',
      zrodla: ['F-28', 'F-49'],
    },
    {
      think: 'Test na stu wierszach pokazuje, czy indeks działa.',
      real: 'Na takim zbiorze indeks prawie na pewno przegra ze skanem.',
      why: 'Dokumentacja nazywa małe zbiory testowe szczególnie zgubnymi: sto wierszy mieści się na jednej stronie dysku, więc czytanie ich po kolei jest tańsze niż zaglądanie do indeksu.',
      zrodla: ['F-31'],
    },
    {
      think: 'Geometria, która wyświetla się poprawnie, jest poprawna.',
      real: 'Poprawność jest zdefiniowana przez normę, nie przez wygląd.',
      why: 'Test sprawdza, czy geometria jest dobrze uformowana według reguł OGC, i to wyłącznie w dwóch wymiarach — nawet dla danych trójwymiarowych. Przy niepoprawnej geometrii baza wypisuje powód.',
      zrodla: ['F-40', 'F-41'],
    },
    {
      think: 'PostGIS wymyślił własne nazewnictwo funkcji.',
      real: 'Nazwy `ST_*` i model tabel przestrzennych pochodzą z normy.',
      why: 'To znaczy, że składnia, której się uczysz, przenosi się poza jeden silnik. Ale wydajność nie — indeksowanie jest wprost poza zakresem normy.',
      zrodla: ['F-43', 'F-48'],
    },
  ],

  edge:
    'Kto zna SQL powierzchownie, pisze zapytania i sprawdza, czy „wychodzi". Kto go rozumie, potrafi powiedzieć, dlaczego wynik jest pusty — i prawie zawsze odpowiedź brzmi: bo warunek odsiał więcej, niż zamierzałeś, albo NULL zachował się inaczej, niż zakładałeś. Baza rzadko się myli. Prawie zawsze robi dokładnie to, co napisałeś, tylko w innej kolejności, niż to czytałeś.',
}
