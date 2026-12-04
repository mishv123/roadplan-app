// Kompendium — GIS i GeoPython.
// Motyw przewodni bloku pułapek: w tej dziedzinie brak komunikatu o błędzie
// nie jest dowodem poprawności. Sześć niezależnych sposobów na cichy zły wynik.

export const GIS = {
  lead:
    'GeoPandas opisuje się jako projekt dokładający obsługę danych geograficznych do pandas — jego struktury są podklasami struktur pandas, które trzymają kolumnę geometrii. Znasz pandas, znasz większość interfejsu; nowe jest tylko to, co dotyczy geometrii i układu współrzędnych.',
  leadZrodla: ['G-01', 'G-02'],
  notThis:
    'QGIS i GeoPandas nie są konkurencją, tylko dwoma interfejsami do tej samej biblioteki: obsługę formatów wektorowych w QGIS zapewniają sterowniki GDAL, czyli ten sam kod, który pod spodem woła GeoPandas. Ograniczenia formatów są więc wspólne — nie ominiesz ich, przesiadając się z klikania na kod.',
  notThisZrodla: ['G-36'],

  glossary: [
    {
      term: 'układ współrzędnych',
      def: 'Kształty geometryczne to zbiór współrzędnych w dowolnej przestrzeni; układ mówi, jak te współrzędne odnoszą się do miejsc na Ziemi.',
      hook: 'Bez układu masz pary liczb, nie miejsca.',
      zrodla: ['G-10'],
    },
    {
      term: 'odwzorowanie',
      def: 'Przeniesienie powierzchni Ziemi na płaszczyznę. Każde odwzorowanie zniekształca.',
      hook: 'Nie ma odwzorowania poprawnego — jest dobrane do zadania.',
      zrodla: ['G-11'],
    },
    {
      term: 'EPSG',
      def: 'Globalny standard identyfikacji układów współrzędnych. `EPSG:4326` to WGS 84 w stopniach o zasięgu światowym; `EPSG:2180` to polski układ metryczny w odwzorowaniu poprzecznym Merkatora.',
      hook: 'Pierwszy do wymiany danych, drugi do liczenia metrów. Pomylenie ich nie zgłasza błędu.',
      zrodla: ['G-15', 'G-16', 'G-17'],
    },
    {
      term: 'geometria — model Simple Features',
      def: 'Klasa bazowa z podklasami Point, Curve, Surface i GeometryCollection. Każdy obiekt geometryczny jest powiązany z układem odniesienia.',
      hook: 'Punkt, linia, powierzchnia i kolekcja. Cztery gałęzie, reszta to warianty.',
      zrodla: ['G-08', 'G-07'],
    },
    {
      term: 'warstwa',
      def: 'Zbiór obiektów o wspólnym schemacie — tym samym zestawie pól i tym samym typie.',
      hook: 'Tabela, w której jedna kolumna jest geometrią.',
      zrodla: ['G-03'],
    },
    {
      term: 'obiekt',
      def: 'Geometria plus atrybuty plus identyfikator.',
      hook: 'To cała definicja „punktu na mapie z danymi".',
      zrodla: ['G-04'],
    },
    {
      term: 'sterownik',
      def: 'Kod obsługi jednego formatu pliku. Dla każdego obsługiwanego formatu istnieje osobny.',
      hook: '„Nie umiem otworzyć tego pliku" jest zawsze problemem sterownika, nie danych.',
      zrodla: ['G-06'],
    },
    {
      term: 'wektor i raster',
      def: 'Raster stosuje się, gdy informacja jest ciągła w przestrzeni i nie daje się łatwo podzielić na obiekty. Wektor reprezentuje rzeczy dające się wyodrębnić.',
      hook: 'Temperatura i wysokość terenu to raster. Budynki i drogi to wektor.',
      zrodla: ['G-38'],
    },
    {
      term: 'projekt QGIS',
      def: 'Zapisany stan sesji: lista warstw, style, widoki, odwzorowanie każdego widoku, wydruki i ustawienia. Program pracuje na jednym projekcie naraz.',
      hook: 'Projekt to nie dane. To sposób, w jaki na nie patrzysz.',
      zrodla: ['G-35'],
    },
  ],

  eighty: [
    {
      thing: 'wczytanie i zapis warstwy',
      why: 'Pierwsza i ostatnia czynność każdego skryptu przestrzennego.',
      code: "gdf = gpd.read_file('dane.gpkg')\ngdf.to_file('wynik.gpkg')",
      zrodla: ['G-30'],
    },
    {
      thing: 'sprawdzenie układu',
      why: 'Zanim policzysz cokolwiek metrycznego. Brak układu nie zgłosi się sam.',
      code: 'gdf.crs',
      zrodla: ['G-12'],
    },
    {
      thing: 'reprojekcja',
      why: 'Przeliczenie współrzędnych do układu, w którym wolno liczyć metry.',
      code: 'gdf = gdf.to_crs(2180)',
      zrodla: ['G-13', 'G-14'],
    },
    {
      thing: 'miary',
      why: 'Pole, długość, odległość — wszystkie w jednostkach aktualnego układu.',
      code: 'gdf.area\ngdf.length\ngdf.distance(inny)',
      zrodla: ['G-30'],
    },
    {
      thing: 'geometrie pochodne',
      why: 'Środek ciężkości, granica, bufor. Wejście do większości analiz.',
      code: 'gdf.centroid\ngdf.boundary\ngdf.buffer(500)',
      zrodla: ['G-30'],
    },
    {
      thing: 'złączenie przestrzenne',
      why: 'Który punkt leży w którym poligonie. Domyślny predykat to przecięcie.',
      code: "gpd.sjoin(punkty, obszary,\n  predicate='within')",
      zrodla: ['G-22'],
    },
    {
      thing: 'sprawdzenie poprawności',
      why: 'Przed każdą operacją nakładkową.',
      code: 'gdf.is_valid',
      zrodla: ['G-20'],
    },
    {
      thing: 'mapa',
      why: 'Statyczna do raportu, interaktywna do oglądania.',
      code: 'gdf.plot()\ngdf.explore()',
      zrodla: ['G-30'],
    },
    {
      thing: 'kolejność nauki potwierdzona dwoma źródłami',
      why: 'Część wspólna oficjalnego wprowadzenia i kursu uczelnianego. Reszta jest opcjonalna.',
      code: 'geometrie → wejście/wyjście\n→ układ → miary\n→ zapytania przestrzenne\n→ wizualizacja',
      zrodla: ['G-32'],
    },
  ],

  patterns: [
    {
      name: 'Zanim policzysz metry — reprojektuj',
      steps: [
        'Sprawdź `gdf.crs`. Brak układu nie zatrzyma obliczeń, tylko je unieważni.',
        'Ustal, w czym są współrzędne: stopnie czy metry.',
        'Do liczenia pola, długości, odległości i buforów przejdź na układ metryczny właściwy dla obszaru.',
        'Sprawdź wynik na jednej znanej odległości, zanim uwierzysz całej kolumnie.',
      ],
      fails:
        'obszar wykracza poza zakres stosowalności odwzorowania. Polski układ metryczny jest zdefiniowany dla Polski, lądu i morza — poza tym obszarem wyniki tracą sens.',
      zrodla: ['G-12', 'G-14', 'G-17'],
    },
    {
      name: 'Deklarowanie kontra przeliczanie',
      steps: [
        '`to_crs()` przelicza współrzędne z jednego układu na drugi.',
        '`set_crs()` tylko deklaruje, w jakim układzie one już są.',
        'Jeśli dane przyszły bez opisu układu, a ty wiesz jaki to układ — deklarujesz.',
        'Jeśli dane mają układ, a ty potrzebujesz innego — przeliczasz.',
      ],
      fails:
        'użyjesz deklaracji tam, gdzie potrzebne było przeliczenie. Mapa wygląda wtedy poprawnie, a wszystkie odległości są błędne. Ta sama pułapka nazywa się w PostGIS `ST_SetSRID` kontra `ST_Transform`.',
      zrodla: ['G-13'],
    },
    {
      name: 'Transformacja, której możesz ufać',
      steps: [
        'Do przeliczeń używaj `Transformer` — uwzględnia przesunięcia układu odniesienia.',
        'Sprawdź, czy transformacja nie jest przybliżona: przy braku siatek korekcyjnych biblioteka liczy wariant zgrubny.',
        'Jeśli współrzędne wychodzą zamienione, sprawdź kolejność osi — nie zakładaj błędu w danych.',
        'Nie kopiuj zapisu `+init=epsg:...` ze starych przykładów.',
      ],
      fails:
        'między dwoma układami istnieje kilka poprawnych dróg transformacji, różniących się dokładnością i zasięgiem. Wybór drogi jest decyzją, nie oczywistością.',
      zrodla: ['G-44', 'G-43', 'G-42', 'G-45', 'G-46'],
    },
    {
      name: 'Wybór formatu zapisu',
      steps: [
        'Domyślnie GeoPackage — jeden plik, bez limitów nazw pól, wiele warstw.',
        'Shapefile tylko wtedy, gdy odbiorca go wymaga.',
        'Jeśli musi być Shapefile: skróć nazwy pól do dziesięciu znaków samodzielnie, zanim zrobi to sterownik.',
        'Przy dużych zbiorach rozważ bazę: PostGIS daje indeksowanie i możliwości zapytań, których pliki nie mają.',
      ],
      fails:
        'dostajesz Shapefile od kogoś innego. Wtedy problem już się wydarzył: nazwy są ucięte, a bez pliku z opisem odwzorowania nie wiadomo, w jakim układzie są współrzędne.',
      zrodla: ['G-24', 'G-28', 'G-37'],
    },
  ],

  eli5: {
    kind: 'crs',
    title: 'Dlaczego odległość w stopniach nie ma sensu',
    caption:
      'Ten sam kontur w dwóch układach potwierdzonych w rejestrze EPSG. Przełącz i zobacz, jak zmienia się kształt — oraz co pokazuje pomiar tego samego odcinka, gdy raz liczysz w stopniach, a raz w metrach.',
    zrodla: ['G-16', 'G-17', 'G-11'],
  },

  socratic: [
    {
      q: 'Wczytujesz warstwę bez informacji o układzie i liczysz pole poligonów. Program nie zgłasza błędu. Czy wynik jest dobry?',
      hint: 'Czy brak układu zatrzymuje operacje geometryczne?',
      a: 'Nie. Dokumentacja mówi wprost, że bez ustawionego układu operacje geometryczne **nadal działają** — nie da się tylko przeliczyć współrzędnych, a wyeksportowany plik może zostać źle zinterpretowany przez inny program. To jest wzorcowy cichy błąd: kod działa, liczba jest, sens nie. W tej dziedzinie brak komunikatu o błędzie nie jest dowodem poprawności.',
      zrodla: ['G-12'],
    },
    {
      q: 'Złączenie przestrzenne dwóch warstw zwraca pusty wynik, a skrypt kończy się sukcesem. Co sprawdzasz najpierw?',
      hint: 'Czy obie warstwy opisują położenie w ten sam sposób?',
      a: 'Układy współrzędnych. Przy niezgodnych układach funkcja wypisuje ostrzeżenie i **liczy dalej** — to ostrzeżenie, nie wyjątek, więc program kończy się bez błędu. Zakresy współrzędnych w stopniach i w metrach nie mają części wspólnej, więc wynik bywa pusty. Warto znać różnicę: przy sklejaniu warstw wymóg zgodnego układu jest w dokumentacji napisany wprost, przy złączeniu przestrzennym trzeba go znać z doświadczenia.',
      zrodla: ['G-21', 'G-23'],
    },
    {
      q: 'Zapisujesz warstwę z kolumną `powierzchnia_ha` do Shapefile. Wczytujesz z powrotem i kolumny nie ma. Gdzie zniknęła?',
      hint: 'Ile znaków mieści nazwa pola w tym formacie?',
      a: 'Nie zniknęła — została ucięta do dziesięciu znaków, czyli do `powierzchn`. Format ucina też wartości: napisy dłuższe niż szerokość pola i liczby niemieszczące się w formacie zostają przycięte. Do tego jeden plik mieści tylko jeden typ geometrii, a bez towarzyszącego pliku z opisem odwzorowania warstwa nie ma układu — czyli wraca przypadek z pierwszego pytania.',
      zrodla: ['G-24', 'G-25', 'G-27', 'G-28'],
    },
    {
      q: 'Współrzędne po transformacji wyszły zamienione — długość tam, gdzie powinna być szerokość. Czy to błąd w danych?',
      hint: 'Czy każdy układ definiuje osie w tej samej kolejności?',
      a: 'Nie, to najprawdopodobniej kolejność osi. Dokumentacja pyproj ostrzega, że osie mogą zostać zamienione, gdy układ ma pierwszą składową skierowaną na północ. Rozwiązaniem jest wymuszenie tradycyjnego porządku parametrem `always_xy`. Podobna pułapka: zapis `+init=epsg:4326` i `EPSG:4326` **nie dają tego samego obiektu**, bo różnią się deklarowaną kolejnością osi — a ten stary zapis żyje w przykładach z internetu.',
      zrodla: ['G-42', 'G-45'],
    },
    {
      q: 'Czy miasto jest punktem czy poligonem?',
      hint: 'Od czego to zależy — od miasta czy od czegoś innego?',
      a: 'Od skali. Dokumentacja QGIS mówi to wprost: to, co opisujemy w GIS jako punkt, jest kwestią opinii i często zależy od skali. Na mapie kraju miasto jest punktem, na mapie województwa poligonem. To samo dotyczy rzeki, drogi i budynku. Wybór modelu jest decyzją projektową, a nie właściwością rzeczy — i to jest jedna z pierwszych intuicji, które odróżniają kogoś obeznanego od kogoś, kto właśnie zaczął.',
      zrodla: ['G-39'],
    },
    {
      q: 'Transformacja się udała i nie było ostrzeżenia. Czy wynik jest dokładny?',
      hint: 'Czy biblioteka miała wszystko, czego potrzebowała do dokładnego przeliczenia?',
      a: 'Niekoniecznie. Gdy brakuje siatek korekcyjnych, biblioteka liczy transformację przybliżoną — zwraca liczbę mniej dokładną, niż się wydaje. Potrafi wskazać, których siatek brakuje, ale trzeba je pobrać osobno. To kolejny wariant tego samego motywu: wynik jest, program się nie poskarżył, a dokładność jest inna, niż zakładasz.',
      zrodla: ['G-43'],
    },
  ],

  traps: [
    {
      think: 'Brak układu współrzędnych zatrzyma obliczenia.',
      real: 'Operacje geometryczne działają dalej.',
      why: 'Nie da się tylko przeliczyć współrzędnych, a eksport może zostać źle odczytany przez inny program. Liczby są, sensu nie ma.',
      zrodla: ['G-12'],
    },
    {
      think: 'Niezgodne układy przy złączeniu przestrzennym przerwą program.',
      real: 'Wypisują ostrzeżenie i liczą dalej.',
      why: 'To ostrzeżenie, nie wyjątek. Skrypt kończy się sukcesem z pustym albo bezsensownym wynikiem.',
      zrodla: ['G-21'],
    },
    {
      think: 'Zamienione współrzędne to błąd w danych.',
      real: 'To najczęściej kolejność osi w definicji układu.',
      why: 'Osie bywają zamienione, gdy układ ma pierwszą składową skierowaną na północ. Od tego jest parametr wymuszający porządek długość–szerokość.',
      zrodla: ['G-42'],
    },
    {
      think: 'Udana transformacja znaczy dokładną transformację.',
      real: 'Bez siatek korekcyjnych liczy się wariant przybliżony.',
      why: 'Biblioteka potrafi wskazać brakujące siatki, ale nie pobiera ich sama i nie przerywa pracy.',
      zrodla: ['G-43'],
    },
    {
      think: 'Zapis `+init=epsg:4326` to skrót od `EPSG:4326`.',
      real: 'To dwa różne obiekty.',
      why: 'Różnią się deklarowaną kolejnością osi — porównanie ich zwraca fałsz. Stary zapis żyje w przykładach z internetu i cicho zmienia zachowanie kodu.',
      zrodla: ['G-45'],
    },
    {
      think: 'Zapis do Shapefile jest bezstratny.',
      real: 'Ucina nazwy pól do dziesięciu znaków i wartości do szerokości pola.',
      why: 'Bez pytania i bez ostrzeżenia. Do tego jeden plik mieści jeden typ geometrii, a kodowanie znaków jest odczytywane z pliku towarzyszącego albo zgadywane.',
      zrodla: ['G-24', 'G-25', 'G-27', 'G-29'],
    },
    {
      think: 'Kliknięcie w QGIS ominie ograniczenia, które ma kod.',
      real: 'Oba stoją na tej samej bibliotece.',
      why: 'Obsługę formatów wektorowych w QGIS zapewniają sterowniki GDAL — ten sam kod, który woła GeoPandas. Limity formatu są wspólne.',
      zrodla: ['G-36'],
    },
    {
      think: 'Zamiana wektora na raster to zwykła zmiana formatu.',
      real: 'Traci się dane atrybutowe.',
      why: 'Dokumentacja podaje to jako efekt uboczny konwersji. Raster trzyma wartość na komórkę, nie tabelę atrybutów na obiekt.',
      zrodla: ['G-40'],
    },
  ],

  edge:
    'W tej dziedzinie brak komunikatu o błędzie nie jest dowodem poprawności — i to jest jedyna rzecz, którą warto stąd zapamiętać na stałe. Sześć niezależnych mechanizmów potrafi zwrócić liczbę bez sensu, nie skarżąc się ani razu: brak układu, niezgodne układy przy złączeniu, zamieniona kolejność osi, transformacja przybliżona, stary zapis kodu układu i ciche przycięcie przy zapisie. Kto zaczyna, sprawdza, czy program się nie wywalił. Kto umie, sprawdza jedną znaną odległość i porównuje ją z mapą.',
}
