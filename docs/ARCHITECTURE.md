# Architektura

Roadplan to aplikacja jednostronicowa (SPA) działająca w całości w przeglądarce. Nie ma backendu, kont użytkownika ani kluczy API — stan zapisywany jest w `localStorage`.

## Układ aplikacji

- `app/src/main.jsx`, `app/src/App.jsx` — punkt wejścia i trasy: Dziś (`/`), Stack (`/stack`), Balans (`/balans`), Ciało (`/cialo`), Tydzień (`/tydzien`) i Hub Tygodnia (`/tydzien-hub`).
- `app/src/views/` — ekrany oraz komponenty widoku tygodnia, treningu i Stacku.
- `app/src/store/` — stan aplikacji w `localStorage` na bazie Zustand oraz schematy danych.
- `app/src/lib/` — logika bez interfejsu: selektory i funkcje pochodne, migracje, kalendarz oraz eksport, import i przywrócenie danych demo.
- `app/src/data/` — statyczna treść: plany nauki, rutyny treningowe i materiały edukacyjne.
- `app/src/components/`, `app/src/layout/`, `app/src/styles/` — współdzielone elementy interfejsu i style.

## Dane

`ALL_SCHEMAS` rejestruje schematy `localStorage`; ten sam rejestr używa eksport i import stanu do pliku JSON w pasku bocznym. Migracje aktualizują starsze zapisy przy uruchomieniu aplikacji. Dane nie są wysyłane do usług zewnętrznych.

## Testy i build

Vitest (`npm test`) sprawdza logikę i komponenty, a Vite (`npm run build`) tworzy statyczny wynik w `app/dist/`.
