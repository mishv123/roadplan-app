// Mapper kompendium → atomy. Python = ściąga (artykul). SQL/GIS = karty (glossary/eighty).
// Id: `${kategoria}:${rozdzial}:${klucz}` — stabilny.

import { jestSciaga } from './sciagaShape.js'

export const ROZDZIALY = [
  { id: 'mapa', label: 'Mapa' },
  { id: 'terminy', label: 'Terminy' },
  { id: 'skladnia', label: 'Składnia' },
  { id: 'praktyka', label: 'Zrób' },
  { id: 'pulapki', label: 'Nie rób' },
  { id: 'fiszki', label: 'Fiszki' },
  { id: 'zobacz', label: 'Zobacz' },
  { id: 'zrodla', label: 'Skąd to wiadomo' },
]

/** Rozdziały renderowane inaczej niż talia kart. */
export const ROZDZIALY_SPECJALNE = ['mapa', 'zrodla']

export function kluczAtomu(s) {
  return String(s)
    .toLowerCase()
    .normalize('NFC')
    .replace(/\s+/g, '-')
    .replace(/[^\p{L}\p{N}-]+/gu, '')
}

function atom({
  category,
  rozdzial,
  klucz,
  haslo,
  skladnia,
  mechanizm,
  hook,
  zrob,
  nieRob,
  zrodla,
  eli5,
  fiszka,
  proza,
  meta,
  artykul,
}) {
  return {
    id: `${category}:${rozdzial}:${kluczAtomu(klucz)}`,
    category,
    rozdzial,
    haslo,
    skladnia: skladnia || null,
    mechanizm: mechanizm || null,
    hook: hook || null,
    zrob: zrob || null,
    nieRob: nieRob || null,
    zrodla: zrodla || [],
    eli5: eli5 || null,
    fiszka: fiszka || null,
    proza: proza || null,
    meta: meta || null,
    artykul: artykul || null,
  }
}

function atomySciagi(k, category) {
  const out = []
  const bloki = [
    ['terminy', k.terminy],
    ['skladnia', k.skladnia],
    ['praktyka', k.praktyka],
  ]
  for (const [rozdzial, lista] of bloki) {
    for (const s of lista || []) {
      out.push(
        atom({
          category,
          rozdzial,
          klucz: s.id,
          haslo: s.haslo,
          zrodla: s.zrodla,
          artykul: s,
        }),
      )
    }
  }
  for (const s of [...(k.terminy || []), ...(k.skladnia || []), ...(k.praktyka || [])]) {
    if (!s.fiszka) continue
    out.push(
      atom({
        category,
        rozdzial: 'fiszki',
        klucz: s.id,
        haslo: s.pytanie,
        mechanizm: s.jednymZdaniem,
        zrodla: s.zrodla,
        fiszka: { q: s.pytanie, hint: s.pulapka || null, a: s.jednymZdaniem },
      }),
    )
  }
  for (const e of k.eli5 || []) {
    out.push(
      atom({
        category,
        rozdzial: 'zobacz',
        klucz: e.kind || e.title,
        haslo: e.title,
        mechanizm: e.caption,
        zrodla: e.zrodla,
        eli5: e,
      }),
    )
  }
  return out
}

function atomyKart(k, category) {
  const out = []
  for (const g of k.glossary || []) {
    out.push(
      atom({
        category,
        rozdzial: 'terminy',
        klucz: g.term,
        haslo: g.term,
        mechanizm: g.def,
        hook: g.hook,
        zrodla: g.zrodla,
      }),
    )
  }
  for (const e of k.eighty || []) {
    out.push(
      atom({
        category,
        rozdzial: 'skladnia',
        klucz: e.thing,
        haslo: e.thing,
        skladnia: e.code,
        mechanizm: e.why,
        zrodla: e.zrodla,
      }),
    )
  }
  for (const p of k.patterns || []) {
    out.push(
      atom({
        category,
        rozdzial: 'praktyka',
        klucz: p.name,
        haslo: p.name,
        mechanizm: (p.steps || []).join(' '),
        zrob: (p.steps || []).join('\n'),
        nieRob: p.fails,
        zrodla: p.zrodla,
      }),
    )
  }
  for (const t of k.traps || []) {
    out.push(
      atom({
        category,
        rozdzial: 'pulapki',
        klucz: t.think,
        haslo: t.real,
        mechanizm: t.why,
        zrob: t.real,
        nieRob: t.think,
        zrodla: t.zrodla,
      }),
    )
  }
  for (const s of k.socratic || []) {
    out.push(
      atom({
        category,
        rozdzial: 'fiszki',
        klucz: s.q,
        haslo: s.q,
        mechanizm: s.a,
        zrodla: s.zrodla,
        fiszka: { q: s.q, hint: s.hint, a: s.a },
      }),
    )
  }
  const wiz = Array.isArray(k.eli5) ? k.eli5 : k.eli5 ? [k.eli5] : []
  for (const e of wiz) {
    out.push(
      atom({
        category,
        rozdzial: 'zobacz',
        klucz: e.kind || e.title,
        haslo: e.title,
        mechanizm: e.caption,
        zrodla: e.zrodla,
        eli5: e,
      }),
    )
  }
  return out
}

/** Atomy jednej kategorii, w kolejności rozdziałów (bez mapy). */
export function atomyZ(k, category) {
  if (!k) return []
  return jestSciaga(k) ? atomySciagi(k, category) : atomyKart(k, category)
}

export function atomyRozdzialu(atomy, rozdzial) {
  return atomy.filter((a) => a.rozdzial === rozdzial)
}

export function rozdzialyZTrescia(atomy) {
  const sciaga = atomy.some((a) => a.artykul)
  return ROZDZIALY.filter((r) => ROZDZIALY_SPECJALNE.includes(r.id) || atomy.some((a) => a.rozdzial === r.id)).map((r) =>
    r.id === 'praktyka' && sciaga ? { ...r, label: 'Praktyka' } : r,
  )
}
