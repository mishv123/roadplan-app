// Kompendium — DevTools (Git, wiersz poleceń, Docker, CI). Szkielet, nie treść.
//
// Sekcje są puste: nie ma tu zdań o narzędziach ani cytowań.
// Pozycje tierów to zapowiedź haseł. Podział jest układem autorskim.

export const DEVTOOLS = {
  szkielet: true,

  lead:
    'Ten rozdział jest szkieletem. Mapa poniżej pokazuje kolejność czterech tematów: Git, wiersz poleceń, Docker i CI. Sekcje nie mają jeszcze treści. Kafelki to zapowiedź układu i nie otwierają artykułów. Same nazwy tematów to nie treść rozdziału.',

  terminy: [],
  skladnia: [],
  praktyka: [],

  tiery: [
    {
      id: 't0',
      label: 'Bez tego nic nie ruszy',
      pozycje: ['repozytorium', 'powłoka', 'migawka-zmiany'],
    },
    {
      id: 't1',
      label: 'Buduje wprost na poprzednim',
      pozycje: ['gałąź', 'scalanie', 'zdalne-repozytorium'],
    },
    {
      id: 't2',
      label: 'Wymaga swobody w poprzednim',
      pozycje: ['obraz', 'kontener', 'uruchomienie-aplikacji'],
    },
    {
      id: 't3',
      label: 'Dalej, gdy reszta stoi',
      pozycje: ['potok-ci', 'sekrety-i-środowiska', 'publikacja-obrazu'],
    },
  ],
};
