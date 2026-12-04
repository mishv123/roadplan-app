// Ciało — generyczny plan dwóch sesji (A/B). Ćwiczenia są przykładowe;
// brak profilu żywienia, notatki medycznej i osobistych nagród.
export const GYM_AB = [
  {
    id: `A`,
    name: `Sesja A`,
    ex: [
      { id: `fa1`, n: `Przysiad z hantlem`, dose: `3×8–12`, ref: `la1`, prog: `gdy 12 powtórzeń idzie czysto, dodaj najmniejszy ciężar` },
      { id: `fa2`, n: `Wyciskanie hantli leżąc`, dose: `3×8–12`, ref: `ua1`, prog: `gdy 12 powtórzeń idzie czysto, dodaj najmniejszy ciężar` },
      { id: `fa3`, n: `Wiosłowanie hantlą`, dose: `3×10–12`, ref: `ua2`, prog: `gdy 12 powtórzeń idzie czysto, dodaj najmniejszy ciężar` },
      { id: `fa4`, n: `Rumuński martwy ciąg z hantlami`, dose: `3×10–12`, ref: `la2`, prog: `gdy 12 powtórzeń idzie czysto, dodaj najmniejszy ciężar` },
      { id: `fa5`, n: `Przyciąganie gumy do twarzy`, dose: `3×15`, ref: `ub7`, prog: `grubsza guma albo wolniejsze tempo` },
      { id: `fa6`, n: `Deska`, dose: `3×30–45 s`, ref: `la6`, prog: `wydłuż czas, potem utrudnij wariant`, coreRef: `plank` },
    ],
  },
  {
    id: `B`,
    name: `Sesja B`,
    ex: [
      { id: `fb1`, n: `Przysiad bułgarski`, dose: `3×8–10 / strona`, ref: `lb1`, prog: `gdy 10 powtórzeń idzie czysto, dodaj najmniejszy ciężar` },
      { id: `fb2`, n: `Wyciskanie hantli nad głowę`, dose: `3×8–12`, ref: `ua3`, prog: `gdy 12 powtórzeń idzie czysto, dodaj najmniejszy ciężar` },
      { id: `fb3`, n: `Ściąganie gumy z góry`, dose: `3×12–15`, ref: `ub4`, prog: `mocniejsza guma albo dalszy zaczep` },
      { id: `fb4`, n: `Unoszenie bioder z ławką`, dose: `3×10–15`, ref: `la4`, prog: `gdy 15 powtórzeń idzie czysto, dodaj najmniejszy ciężar` },
      { id: `fb5`, n: `Martwy robak`, dose: `3×8 / strona`, ref: `la6`, prog: `wolniejsze tempo i dłuższy zasięg`, coreRef: `deadbug` },
    ],
  },
]

// Aktywna rotacja to te same dwie sesje; identyfikatory a/b pozwalają
// odróżnić je w harmonogramie treningów.
export const PPL_STRENGTH = [
  { id: `a`, name: `Sesja A`, ex: GYM_AB[0].ex },
  { id: `b`, name: `Sesja B`, ex: GYM_AB[1].ex },
]

// Dodatkowe instrukcje nie są potrzebne w planie demo.
export const COACH_EXTRA = {}
export const MUSCLES_EXTRA = {}

export const GYM_RULES = [
  `Zostaw 1–3 powtórzenia w zapasie; kończ serię przed utratą kontroli ruchu.`,
  `Zacznij od krótkiej rozgrzewki i lekkiej serii próbnej nowego ćwiczenia.`,
  `Odpoczywaj około 2 minut między seriami.`,
  `Gdy wszystkie serie osiągają górę zakresu z zapasem, dodaj najmniejszy dostępny ciężar.`,
  `Zapisuj ciężar jednej sztuki i liczbę powtórzeń.`,
]
