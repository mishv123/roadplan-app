// Drzewo containment — co jest większe i zawiera co. Krawędzie z korpusu, nie z wyczucia.
// `card` = id atomu z karty.js; klik w mapie otwiera tę kartę.

import { kluczAtomu } from './karty.js'

const term = (cat, nazwa) => `${cat}:terminy:${kluczAtomu(nazwa)}`

const PYTHON = {
  id: 'projekt',
  label: 'projekt',
  children: [
    {
      id: 'venv',
      label: 'venv',
      card: term('python', 'środowisko wirtualne'),
      children: [
        {
          id: 'pakiet',
          label: 'pakiet / moduł',
          card: term('python', 'moduł i pakiet'),
          children: [
            {
              id: 'ns',
              label: 'przestrzeń nazw',
              card: term('python', 'przestrzeń nazw'),
              children: [
                {
                  id: 'nazwa',
                  label: 'nazwa',
                  card: term('python', 'zmienna'),
                  children: [
                    { id: 'mut', label: 'mutowalność', card: term('python', 'mutowalność') },
                    { id: 'typ', label: 'typ', card: term('python', 'typ') },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'ndarray',
      label: 'ndarray',
      card: term('python', 'ndarray'),
    },
    {
      id: 'df',
      label: 'DataFrame',
      card: term('python', 'DataFrame'),
    },
  ],
}

const SQL = {
  id: 'relacja',
  label: 'relacja',
  card: term('sql', 'relacja'),
  children: [
    { id: 'pk', label: 'klucz główny', card: term('sql', 'klucz główny') },
    { id: 'fk', label: 'klucz obcy', card: term('sql', 'klucz obcy') },
    { id: 'idx', label: 'indeks', card: term('sql', 'indeks') },
    { id: 'null', label: 'NULL', card: term('sql', 'NULL') },
    {
      id: 'geom',
      label: 'geometry / geography',
      card: term('sql', 'geometry i geography'),
      children: [
        { id: 'srid', label: 'SRID', card: term('sql', 'SRID') },
        { id: 'pred', label: 'predykat przestrzenny', card: term('sql', 'predykat przestrzenny') },
      ],
    },
  ],
}

const GIS = {
  id: 'projekt-qgis',
  label: 'projekt QGIS',
  card: term('gis', 'projekt QGIS'),
  children: [
    {
      id: 'warstwa',
      label: 'warstwa',
      card: term('gis', 'warstwa'),
      children: [
        { id: 'obiekt', label: 'obiekt', card: term('gis', 'obiekt') },
        {
          id: 'geom',
          label: 'geometria',
          card: term('gis', 'geometria — model Simple Features'),
        },
      ],
    },
    {
      id: 'crs',
      label: 'układ współrzędnych',
      card: term('gis', 'układ współrzędnych'),
      children: [
        { id: 'proj', label: 'odwzorowanie', card: term('gis', 'odwzorowanie') },
        { id: 'epsg', label: 'EPSG', card: term('gis', 'EPSG') },
      ],
    },
    {
      id: 'wr',
      label: 'wektor i raster',
      card: term('gis', 'wektor i raster'),
      children: [{ id: 'drv', label: 'sterownik', card: term('gis', 'sterownik') }],
    },
  ],
}

export const CONTAINS = { sql: SQL, gis: GIS }

export function drzewoKategorii(category) {
  return CONTAINS[category] || null
}

export function zbierzKarty(wezel, acc = []) {
  if (wezel.card) acc.push(wezel.card)
  for (const d of wezel.children || []) zbierzKarty(d, acc)
  return acc
}
