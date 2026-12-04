# Wkład

Roadplan jest lokalnym dashboardem. Nie ma backendu, konta ani klucza API. Tekst na ekranie jest po polsku.

## Zanim wyślesz zmianę

Potrzebny jest Node.js 20 lub nowszy.

```powershell
npm run ci:app
npm test
```

`npm test` ma przejść w całości. Dla zmiany w interfejsie sprawdź też `npm run dev` i kliknij ścieżkę, którą ruszyłeś.

Jedna zmiana to jeden commit. Opisz, co widać po zmianie, a nie listę plików.

## Gdzie leży stan

Dane użytkownika są tylko w `localStorage` przeglądarki, pod kluczami `plan_*`. Reset: przycisk „Przywróć demo” w pasku bocznym. Eksport i import są obok niego.

Nie commituj kopii `localStorage`, plików `.env` ani zrzutów z danymi osoby.

## Dobra pierwsza zmiana

- literówka albo niejasna etykieta w polskim interfejsie,
- pusty stan, który dziś nic nie mówi,
- test czystej funkcji, która już jest w `app/src` i nie ma pokrycia.

Nie dodawaj konta, serwera ani klucza API jako pierwszej zmiany. Taki pomysł najpierw opisz w issue.

## Zgłoszenie

Błąd: co zrobiłeś, co widać, jaka przeglądarka. Propozycja funkcji: jaki ekran i po czym poznasz, że działa.
