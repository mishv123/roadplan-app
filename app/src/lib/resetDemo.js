// Powrót do danych startowych dema: czyszczenie stanu tej przeglądarki.
//
// Demo trzyma stan wyłącznie w localStorage pod kluczami `plan_*`. Kasujemy
// tylko je, żeby nie zabrać przy okazji niczego, co należy do innego
// narzędzia na tym samym originie (np. wpisów innej aplikacji).
//
// Funkcja jest czysta: nie przeładowuje strony. Reload robi wywołujący UI,
// dzięki czemu da się ją przetestować bez jsdom-owego location.
export const DEMO_KEY_PREFIX = 'plan_'

// -> [klucz] — co zostało usunięte
export function resetDemoState(storage = localStorage) {
  const usuniete = []
  // Najpierw zbieramy klucze, potem kasujemy: usuwanie w trakcie iteracji po
  // localStorage gubi pozycje i indeksy przesuwają się pod nogami.
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i)
    if (key && key.startsWith(DEMO_KEY_PREFIX)) usuniete.push(key)
  }
  for (const key of usuniete) storage.removeItem(key)
  return usuniete
}
