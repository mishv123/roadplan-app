// [S-T02–S-T07, S-T19] Technika ze źródeł; kolejność, wersje i czas przejścia
// to autorski układ startowy, nie dawka leczenia.
// seconds obejmuje ruch, zmiany strony i krótki odpoczynek. transition = przygotowanie.
export const MOBILITY_EXERCISES = {
  walk: { name: 'Spokojny marsz', area: 'Całe ciało', dose: '90 s', seconds: 90, transition: 10, sources: ['S-T02'],
    setup: 'Wstań i wybierz wolny od przeszkód odcinek.', how: 'Idź swobodnie, poruszając ramionami. Tempo pozwala mówić pełnymi zdaniami.', breath: 'Oddychaj swobodnie.', feel: 'Łagodne rozruszanie.', avoid: 'Nie zamieniaj przerwy w sprint.', easier: 'Skróć spacer; w razie trudności usiądź.', stop: 'Przerwij przy zawrotach głowy lub nietypowej duszności.' },
  twist: { name: 'Skręt tułowia w siadzie', area: 'Odcinek piersiowy', dose: '5 razy na stronę · przytrzymaj 5 s', seconds: 80, transition: 15, sources: ['S-T03'],
    setup: 'Stabilne krzesło, stopy na podłodze, ręce skrzyżowane.', how: 'Obróć klatkę w wygodnym zakresie. Miednica pozostaje spokojna; głowa podąża za tułowiem.', breath: 'Bez zatrzymywania oddechu.', feel: 'Łagodny ruch górnej części pleców.', avoid: 'Nie dokręcaj szyi.', easier: 'Mniejszy skręt.', stop: 'Ból szyi lub pleców — pomiń.' },
  slides: { name: 'Ślizg dłoni po ścianie', area: 'Barki i łopatki', dose: '8 spokojnych powtórzeń', seconds: 50, transition: 15, sources: ['S-T06'],
    setup: 'Stań twarzą do ściany. Oprzyj dłonie na ręczniku.', how: 'Przesuń dłonie w górę do wygodnej wysokości, potem powoli wróć.', breath: 'Wydech przy unoszeniu.', feel: 'Praca obręczy barkowej.', avoid: 'Nie unoś brody ani nie wyginaj lędźwi, by sięgnąć wyżej. Nie dociskaj głowy do ściany.', easier: 'Krótszy ślizg, mniejsza wysokość.', stop: 'Ból lub mrowienie — przerwij.' },
  march: { name: 'Unoszenie kolan w siadzie', area: 'Biodra', dose: '5 razy na nogę', seconds: 40, transition: 15, sources: ['S-T03'],
    setup: 'Usiądź stabilnie, przytrzymaj siedzisko.', how: 'Unieś kolano, odstaw stopę. Zmień nogę.', breath: 'Wydech przy unoszeniu.', feel: 'Praca przodu biodra.', avoid: 'Nie odchylaj tułowia.', easier: 'Niższe uniesienie.', stop: 'Kłucie w pachwinie — pomiń.' },
  ankles: { name: 'Ruch stopy w siadzie', area: 'Kostki', dose: '2 serie po 5 ruchów na stopę', seconds: 70, transition: 15, sources: ['S-T03'],
    setup: 'Siedząc, wyprostuj nogę nad podłogą.', how: 'Kieruj palce od siebie i do siebie. Powtórz drugą stopą.', breath: 'Swobodny.', feel: 'Ruch stawu skokowego.', avoid: 'Bez szarpania.', easier: 'Podeprzyj nogę.', stop: 'Ból stawu — przerwij.' },
  chest: { name: 'Otwieranie klatki w siadzie', area: 'Klatka i barki', dose: '5 razy · przytrzymaj 10 s', seconds: 70, transition: 15, sources: ['S-T03'],
    setup: 'Usiądź bez opierania pleców.', how: 'Rozłóż ręce, łagodnie otwórz klatkę. Wróć.', breath: 'Oddychaj podczas przytrzymania.', feel: 'Lekkie rozciąganie klatki.', avoid: 'Nie zadzieraj brody.', easier: 'Ręce niżej.', stop: 'Ból barku — pomiń.' },
  hip: { name: 'Rozciąganie przodu biodra', area: 'Zginacze biodra', dose: '30 s na stronę', seconds: 75, transition: 20, sources: ['S-T05'],
    setup: 'Klęk na miękkim podłożu, druga stopa przed sobą. Oprzyj rękę o stabilną ławkę.', how: 'Delikatnie podwiń miednicę i przenieś ją do przodu. Zmień stronę.', breath: 'Spokojny, bez parcia.', feel: 'Rozciąganie z przodu biodra nogi klęczącej.', avoid: 'Nie pogłębiaj wygięcia lędźwi.', easier: 'Mniejszy wykrok z podparciem.', stop: 'Ból kolana lub szczypanie w pachwinie — pomiń.' },
  hamstring: { name: 'Rozciąganie tyłu uda', area: 'Tył uda', dose: '20 s na stronę', seconds: 55, transition: 20, sources: ['S-T04'],
    setup: 'Leżenie, głowa podparta, jedna stopa na ziemi.', how: 'Chwyć uniesione udo od tyłu, łagodnie prostuj kolano. Zmień stronę.', breath: 'Swobodny.', feel: 'Tył uda.', avoid: 'Nie ciągnij głowy do kolana.', easier: 'Zegnij kolano.', stop: 'Mrowienie — przerwij.' },
  glute: { name: 'Rozciąganie pośladka', area: 'Pośladki', dose: '20 s na stronę', seconds: 55, transition: 15, sources: ['S-T04'],
    setup: 'Leżenie na plecach, głowa podparta.', how: 'Oprzyj kostkę na drugim udzie. Przyciągnij udo ku sobie. Zmień stronę.', breath: 'Spokojny.', feel: 'Pośladek.', avoid: 'Nie naciskaj kolana.', easier: 'Nie przyciągaj uda.', stop: 'Ból biodra — pomiń.' },
  calf: { name: 'Rozciąganie łydki', area: 'Łydki', dose: '20 s na stronę', seconds: 55, transition: 15, sources: ['S-T04'],
    setup: 'Wykrok, dłonie na ścianie.', how: 'Tylna noga prosta, pięta na ziemi. Przesuń ciało lekko do przodu. Zmień stronę.', breath: 'Swobodny.', feel: 'Łydka tylnej nogi.', avoid: 'Nie odrywaj pięty.', easier: 'Krótszy wykrok.', stop: 'Ból ścięgna — przerwij.' },
}

export const ROUTINES = [
  { id: 'morning', name: 'Rano', purpose: 'Rozruszanie po nocy', full: ['walk', 'twist', 'slides', 'march', 'ankles'], short: ['walk', 'slides', 'march'] },
  { id: 'evening', name: 'Wieczorem', purpose: 'Spokojny zakres ruchu', full: ['walk', 'chest', 'hip', 'hamstring', 'glute', 'calf'], short: ['walk', 'hip', 'chest'] },
  { id: 'break', name: 'Przerwa od siedzenia', purpose: 'Wstań po skończonym bloku pracy', full: ['walk', 'slides'], short: ['walk'] },
]

export function routineExercises(id, variant = 'full') {
  const routine = ROUTINES.find((r) => r.id === id)
  return (routine?.[variant] || []).map((key) => ({ id: key, ...MOBILITY_EXERCISES[key] }))
}

export function routineSeconds(id, variant = 'full') {
  return routineExercises(id, variant).reduce((sum, ex) => sum + ex.seconds + ex.transition, 0)
}

export function routineTime(id, variant = 'full') {
  return `około ${Math.ceil(routineSeconds(id, variant) / 60)} min`
}

// Ogólna wskazówka o ruchu i przerwach; nie jest notatką medyczną.
export const POSTURE_TIP = {
  title: 'Postawa i przerwy w ruchu',
  text: 'Rutyny powyżej obejmują całe ciało. W ciągu dnia rób krótkie przerwy i zmieniaj pozycję.',
  proposal: 'Wybierz jeden spokojny ruch na górną część pleców i jeden na biodra. Wykonuj je w wygodnym zakresie.',
  stop: 'Przy bólu, drętwieniu lub zawrotach głowy przerwij ćwiczenie.',
  sources: ['S-T07', 'S-T08'],
}
