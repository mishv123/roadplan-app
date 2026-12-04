// Odwzorowanie poprzeczne Merkatora dla układu EPSG:2180 (ETRF2000-PL / CS92).
//
// Parametry odczytane z rejestru EPSG w trakcie spot-checka SC-2:
// elipsoida GRS 1980, południk środkowy 19°, współczynnik skali 0,9993,
// przesunięcie wschodnie 500 000 m, przesunięcie północne −5 300 000 m,
// zakres stosowalności: Polska, ląd i morze.
//
// Celem jest pokazanie, że ta sama różnica współrzędnych w stopniach
// oznacza różną odległość w metrach — nie zastąpienie biblioteki geodezyjnej.

const A = 6378137.0 // duża półoś GRS 1980
const F = 1 / 298.257222101 // spłaszczenie GRS 1980
const LAMBDA0 = 19 // południk środkowy EPSG:2180
const K0 = 0.9993 // współczynnik skali
const FE = 500000 // przesunięcie wschodnie
const FN = -5300000 // przesunięcie północne

const RAD = Math.PI / 180

/** Długość łuku południka od równika do zadanej szerokości. */
function lukPoludnika(fi, e2) {
  return (
    A *
    ((1 - e2 / 4 - (3 * e2 * e2) / 64 - (5 * e2 * e2 * e2) / 256) * fi -
      ((3 * e2) / 8 + (3 * e2 * e2) / 32 + (45 * e2 * e2 * e2) / 1024) * Math.sin(2 * fi) +
      ((15 * e2 * e2) / 256 + (45 * e2 * e2 * e2) / 1024) * Math.sin(4 * fi) -
      ((35 * e2 * e2 * e2) / 3072) * Math.sin(6 * fi))
  )
}

/**
 * Szerokość i długość w stopniach → współrzędne prostokątne EPSG:2180 w metrach.
 * Szereg rozwinięty do wyrazów wystarczających dla obszaru Polski.
 */
export function do2180(latDeg, lonDeg) {
  const e2 = F * (2 - F)
  const ep2 = e2 / (1 - e2)
  const fi = latDeg * RAD
  const sinFi = Math.sin(fi)
  const cosFi = Math.cos(fi)
  const tanFi = Math.tan(fi)

  const N = A / Math.sqrt(1 - e2 * sinFi * sinFi)
  const T = tanFi * tanFi
  const C = ep2 * cosFi * cosFi
  const a1 = (lonDeg - LAMBDA0) * RAD * cosFi
  const M = lukPoludnika(fi, e2)

  const a2 = a1 * a1
  const x =
    K0 * N * (a1 + ((1 - T + C) * a1 * a2) / 6 + ((5 - 18 * T + T * T + 72 * C - 58 * ep2) * a1 * a2 * a2) / 120) +
    FE
  const y =
    K0 *
      (M +
        N *
          tanFi *
          (a2 / 2 +
            ((5 - T + 9 * C + 4 * C * C) * a2 * a2) / 24 +
            ((61 - 58 * T + T * T + 600 * C - 330 * ep2) * a2 * a2 * a2) / 720)) +
    FN
  return { x, y }
}

/**
 * Odległość między dwoma punktami policzona w układzie metrycznym, w metrach.
 * To jest liczba, którą wolno nazwać odległością.
 */
export function odlegloscMetry(p1, p2) {
  const a = do2180(p1.lat, p1.lon)
  const b = do2180(p2.lat, p2.lon)
  return Math.hypot(b.x - a.x, b.y - a.y)
}

/**
 * „Odległość" policzona wprost na stopniach — czyli pierwiastek z sumy kwadratów
 * różnic współrzędnych geograficznych. Liczba bez jednostki, którą łatwo pomylić z metrami.
 */
export function odlegloscStopnie(p1, p2) {
  return Math.hypot(p2.lon - p1.lon, p2.lat - p1.lat)
}

/** Siatka południków i równoleżników dla zadanego prostokąta — do rysunku. */
export function siatka({ lonOd, lonDo, latOd, latDo, krokLon = 2, krokLat = 1, gestosc = 12 }) {
  const poludniki = []
  for (let lon = lonOd; lon <= lonDo; lon += krokLon) {
    const linia = []
    for (let i = 0; i <= gestosc; i++) {
      linia.push({ lat: latOd + ((latDo - latOd) * i) / gestosc, lon })
    }
    poludniki.push(linia)
  }
  const rownolezniki = []
  for (let lat = latOd; lat <= latDo; lat += krokLat) {
    const linia = []
    for (let i = 0; i <= gestosc; i++) {
      linia.push({ lat, lon: lonOd + ((lonDo - lonOd) * i) / gestosc })
    }
    rownolezniki.push(linia)
  }
  return { poludniki, rownolezniki }
}
