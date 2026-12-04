import '@testing-library/jest-dom/vitest'

// Node 26 wystawia globalny getter localStorage, który bez flagi
// --localstorage-file zwraca undefined i przesłania implementację jsdom.
// Testy store'ów potrzebują działającego localStorage, więc dajemy prostą
// implementację w pamięci na czas testów.
function createMemoryStorage() {
  const data = new Map()
  return {
    get length() {
      return data.size
    },
    key(index) {
      return [...data.keys()][index] ?? null
    },
    getItem(key) {
      const name = String(key)
      return data.has(name) ? data.get(name) : null
    },
    setItem(key, value) {
      data.set(String(key), String(value))
    },
    removeItem(key) {
      data.delete(String(key))
    },
    clear() {
      data.clear()
    },
  }
}

const memoryStorage = createMemoryStorage()
Object.defineProperty(globalThis, 'localStorage', {
  value: memoryStorage,
  configurable: true,
  writable: true,
})
if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'localStorage', {
    value: memoryStorage,
    configurable: true,
    writable: true,
  })
}
