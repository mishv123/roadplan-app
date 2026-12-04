# Roadplan

## English

Roadplan is a local dashboard for the week, study and training. The UI is in Polish. All data lives in the browser's `localStorage` — there is no account, no server and no API key.

Requires Node.js 20+. From the repository root:

```bash
npm run ci:app
npm test
npm run dev
```

`npm run dev` serves the app at http://localhost:5173.

Lokalny dashboard tygodnia, nauki i treningu. Działa w przeglądarce, zapisuje dane w `localStorage` i nie wymaga konta, backendu ani kluczy API. Tekst interfejsu jest po polsku.

## Stack

React 18, Vite 5, React Router 6, Zustand 5 i Vitest 2. Kod aplikacji jest w `app/`.

## Uruchomienie

Wymagany jest Node.js 20 lub nowszy, z npm. Komendy uruchamiaj z katalogu głównego repozytorium (w Windows / PowerShell):

```powershell
npm run ci:app
npm test
npm run dev
npm run build
```

`npm run ci:app` instaluje zależności aplikacji dokładnie według `app/package-lock.json`. `npm test` uruchamia Vitest (55 plików, 422 testy). `npm run dev` uruchamia serwer deweloperski Vite na http://localhost:5173. `npm run build` tworzy statyczny wynik w `app/dist/`.

`npm run install:app` zostaje jako zwykłe `npm install` w `app/`, gdy świadomie chcesz rozwiązać zakresy z `package.json` zamiast lockfile.

## Co jest w środku

- `/` — Dziś: zadania bieżącego dnia.
- `/stack` — Stack: nauka na teraz, bloki demo i późniejsze tematy.
- `/balans` — Balans: obszary tygodnia.
- `/cialo` — Ciało: trening i mobilność.
- `/tydzien-hub` — Tydzień z paska bocznego: dyrektywa, plan dnia i planer.
- `/tydzien` — sam planer tygodnia.

## Dane

Stan zostaje w przeglądarce, w kluczach `localStorage` o prefiksie `plan_`. Nie ma synchronizacji między urządzeniami ani połączeń z usługami zewnętrznymi.

Eksport i import w pasku bocznym zapisują i odczytują ten stan jako plik JSON. Przycisk „Przywróć demo” w tym samym pasku kasuje klucze `plan_*` i wraca do danych startowych. To samo da się zrobić ręcznie w narzędziach przeglądarki: Application → Local Storage.

## Architektura

Krótki opis modułów jest w [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Wkład

Zasady zmian, testów i pierwszych issue są w [CONTRIBUTING.md](CONTRIBUTING.md).

## Licencja

[MIT](LICENSE). Copyright (c) 2026 mishv123.
