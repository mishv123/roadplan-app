// Karta o samym czytniku — czemu ta strona działa tak, a nie inaczej.
// Wspólna dla wszystkich kategorii, oparta na literze I korpusu (pedagogika).
//
// To jedyne miejsce w kompendium, gdzie narzędzie tłumaczy się własnymi źródłami.
// Każdy wiersz niesie identyfikator; spoiwo jest autorskie i nie udaje cytatu.

export const CZEMU_TAK = {
  haslo: 'Czemu to wygląda tak',
  wstep:
    'Format tej strony nie jest kwestią gustu. Cztery decyzje mają pokrycie w korpusie, tym samym, z którego pochodzi reszta treści.',
  decyzje: [
    {
      co: 'karty zamiast przewijania',
      dlaczego:
        'Przegląd 56 badań: papier wygrywa z ekranem tylko wtedy, gdy trzeba przewijać. Przy przewracaniu stron różnicy nie ma.',
      zrodla: ['I-06'],
    },
    {
      co: 'fiszka odsłaniana, nie czytana',
      dlaczego:
        'Test po tygodniu bez podpowiedzi dał 56 procent poprawnych odtworzeń wobec 42 przy ponownym czytaniu tego samego materiału.',
      zrodla: ['I-01'],
    },
    {
      co: 'zero punktów, serii i odznak',
      dlaczego:
        'Przegląd metod uczenia się stawia najwyżej praktykę testową i rozłożenie w czasie. Nagradzanie nie jest na tej liście.',
      zrodla: ['I-03'],
    },
    {
      co: 'przykład przed zadaniem',
      dlaczego:
        'Dla początkującego rozwiązany przykład działa lepiej niż samodzielna próba. Wraz z wiedzą ta przewaga się odwraca — wtedy kroki się wycofuje.',
      zrodla: ['I-04'],
    },
  ],
  domkniecie:
    'Talia ma koniec i widać go z każdej karty. Nic się tu nie doładowuje samo i nic nie przewija się bez twojego gestu.',
}
