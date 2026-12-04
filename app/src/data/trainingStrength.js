import { PPL_STRENGTH } from './bodyPlans.js'

// Wariant startowy ma dwie serie, regularny trzy. Nazwy ćwiczeń są przykładowe.
const names = {
  fa1: 'Przysiad z hantlem', fa2: 'Wyciskanie hantli leżąc', fa3: 'Wiosłowanie hantlą', fa4: 'Rumuński martwy ciąg z hantlami',
  fa5: 'Przyciąganie gumy do twarzy', fa6: 'Deska',
  fb1: 'Przysiad bułgarski', fb2: 'Wyciskanie hantli nad głowę', fb3: 'Ściąganie gumy z góry', fb4: 'Unoszenie bioder z ławką',
  fb5: 'Martwy robak',
}

export function strengthPlans(phase = 'start') {
  return PPL_STRENGTH.map((p) => ({
    ...p,
    ex: p.ex.map((ex) => ({
      ...ex,
      n: names[ex.id] || ex.n,
      dose: `${phase === 'regular' ? 3 : 2} × ${(ex.dose || '').split('×').slice(1).join('×').trim()}`,
      coreRef: undefined,
    })),
  }))
}

export const STRENGTH_RULES = [
  'Zostaw 1–3 powtórzenia w zapasie; kończ serię, zanim tracisz kontrolę ruchu.',
  'Zacznij od spokojnej rozgrzewki i lekkiej serii próbnej nowego ćwiczenia.',
  'Odpoczywaj około 2 min między seriami; dłużej, jeśli oddech nie wrócił do normy.',
  'Gdy wszystkie serie osiągają górę zakresu z zapasem i bez pogorszenia techniki, dodaj najmniejszy dostępny ciężar.',
  'Zapisuj ciężar jednej sztuki i liczbę powtórzeń.',
]

const stop = 'Przerwij przy bólu, drętwieniu, zawrotach głowy albo utracie kontroli ruchu.'
const base = { breath: 'Wydech przy wysiłku, wdech podczas powrotu. Nie wstrzymuj oddechu.', stop }

// Instrukcje skrócone i regresje są redakcją przykładową.
export const STRENGTH_GUIDES = {
  fa1: { ...base, sources: ['S-T11', 'S-T19'], setup: 'Stopy stabilnie, hantel przy mostku.', how: 'Ugnij biodra i kolana. Zejdź do kontrolowanej głębokości, następnie wstań.', feel: 'Uda i pośladki.', avoid: 'Kolana prowadź zgodnie ze stopami. Nie wymuszaj głębokości kosztem równowagi.', easier: 'Wstawanie ze stabilnego krzesła bez hantla.' },
  fa2: { ...base, sources: ['S-T13'], setup: 'Połóż się na ławce z podpartą głową, stopy stabilnie na ziemi.', how: 'Opuść hantle po bokach klatki i wyciśnij je w górę. Kontroluj oba kierunki.', feel: 'Klatka i ramiona.', avoid: 'Nie wciskaj głowy w ławkę i nie rozsuwaj łokci skrajnie na boki.', easier: 'Lżejsze hantle lub mniejszy, bezbolesny zakres.' },
  fa3: { ...base, sources: ['S-T20'], setup: 'Podeprzyj wolną dłoń o stabilną ławkę. Hantel zwisa pod barkiem.', how: 'Prowadź łokieć w stronę biodra, następnie opuść hantel. Powtórz drugą ręką.', feel: 'Plecy i ramię.', avoid: 'Nie skręcaj tułowia ani nie patrz w górę przez unoszenie brody.', easier: 'Lżejszy hantel, mocniejsze podparcie.' },
  fa4: { ...base, sources: ['S-T12'], setup: 'Stań z hantlami blisko ud, kolana lekko ugięte.', how: 'Cofaj biodra, prowadząc hantle blisko nóg. Wstań przez wyprost bioder.', feel: 'Tył uda i pośladki.', avoid: 'Koniec opuszczania wynika z kontroli bioder, nie z dotknięcia podłogi.', easier: 'Przećwicz cofnięcie bioder bez ciężaru.' },
  fa5: { ...base, sources: ['S-T17'], setup: 'Sprawdź stan gumy i kotwicę przeznaczoną do ćwiczeń. Ustaw ją na wysokości twarzy.', how: 'Przyciągnij gumę, rozchodząc dłońmi na boki. Powoli wróć.', feel: 'Tył barków i okolica łopatek.', avoid: 'Nie wysuwaj głowy do gumy. Nie używaj prowizorycznego zaczepu.', easier: 'Lżejszy opór. Bez pewnej kotwicy pomiń ćwiczenie.' },
  fa6: { ...base, sources: ['S-T15'], setup: 'Przedramiona pod barkami, kolana lub palce stóp na macie.', how: 'Utrzymaj tułów stabilnie. Zakończ podporę, zanim opadną biodra.', breath: 'Oddychaj przez cały czas.', feel: 'Brzuch i obręcz barkowa.', avoid: 'Nie ścigaj czasu kosztem pozycji.', easier: 'Oprzyj kolana i skróć przytrzymanie.' },
  fb1: { ...base, sources: ['S-T16'], setup: 'Przednia stopa stabilnie, tylna na niskim podparciu. Zacznij bez ciężaru.', how: 'Uginaj nogę z przodu, opuszczając biodra, potem wstań. Wykonaj obie strony.', feel: 'Przednie udo i pośladek.', avoid: 'Nie wybieraj wysokości ławki kosztem równowagi.', easier: 'Tylna stopa na podłodze, ręka na podporze.' },
  fb2: { ...base, sources: ['S-T21'], setup: 'Usiądź stabilnie, hantle przy barkach.', how: 'Wyciśnij hantle nad głowę tylko w wygodnym zakresie. Opuść kontrolowanie.', feel: 'Barki i ramiona.', avoid: 'Nie odchylaj szyi i nie wyginaj lędźwi, by dokończyć ruch.', easier: 'Lżejszy ciężar.' },
  fb3: { ...base, sources: ['S-T20'], setup: 'Sprawdź gumę i pewną kotwicę wysoko nad głową.', how: 'Przyciągnij łokcie do tułowia, kontroluj powrót.', feel: 'Plecy i ramiona.', avoid: 'Nie szarp ani nie odchylaj głowy.', easier: 'Lżejsza guma.' },
  fb4: { ...base, sources: ['S-T18'], setup: 'Oprzyj górę pleców o nieruchomą ławkę; stopy płasko. Hantel zabezpiecz na biodrach.', how: 'Unieś biodra, następnie je opuść. Zakres kończy się przed przeprostem pleców.', feel: 'Pośladki.', avoid: 'Nie uciskaj karku krawędzią ławki.', easier: 'Most na podłodze bez ciężaru.' },
  fb5: { ...base, sources: ['S-T14'], setup: 'Leżenie na plecach z podpartą głową, nogi ugięte.', how: 'Powoli oddal przeciwną rękę i nogę od tułowia, wróć i zmień stronę.', breath: 'Wydech podczas oddalania kończyn.', feel: 'Praca brzucha.', avoid: 'Nie zwiększaj zasięgu, gdy tracisz kontrolę tułowia.', easier: 'Ręce zostają na macie, przesuwaj jedną piętę po podłożu.' },
}
