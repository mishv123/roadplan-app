// Ciało — przykładowe progresje core. Bez osobistych celów i nagród.
export const CORE_DRILLS = [
  { id: `plank`, n: `Deska`, steps: [
    { dose: `3×30 s`, label: `start` },
    { dose: `3×45 s`, label: `cel przejścia` },
    { dose: `deska z uniesieniem nogi`, label: `następny krok` },
  ] },
  { id: `deadbug`, n: `Martwy robak`, steps: [
    { dose: `3×8 / str`, label: `start` },
    { dose: `3×12 / str`, label: `cel przejścia` },
    { dose: `wolniejsze tempo`, label: `następny krok` },
  ] },
  { id: `birddog`, n: `Bird dog`, steps: [
    { dose: `3×8 / str`, label: `start` },
    { dose: `3×12 / str`, label: `cel przejścia` },
    { dose: `hold 5 s w szczycie`, label: `następny krok` },
  ] },
]

export const MILESTONES = [
  { id: `plank60`, label: `3×60 s deski` },
  { id: `pushups15`, label: `15 pompek z rzędu` },
  { id: `run5k`, label: `5 km biegu bez przerwy` },
]
