export const BALANCE_PRIORITY_LABELS = {
  primary: 'Główne',
  secondary: 'Drugie',
  light: 'Lekko',
  parked: 'Zaparkowane',
}

export const BALANCE_PRIORITIES = ['primary', 'secondary', 'light', 'parked']

export const BALANCE_DEFAULT_PRIORITIES = {
  czytanie: 'primary',
  humanistyka: 'parked',
  film: 'light',
  fotografia: 'light',
  muzyka: 'secondary',
  komunikacja: 'parked',
  eksploracja: 'parked',
}

export const BALANCE_AREAS = [
  { id: 'czytanie', name: 'Czytanie', description: 'Książka, esej lub reportaż.' },
  { id: 'humanistyka', name: 'Humanistyka', description: 'Filozofia, historia idei, sztuka i kultura.' },
  { id: 'film', name: 'Film', description: 'Oglądanie z krótką refleksją.' },
  { id: 'fotografia', name: 'Fotografia', description: 'Ćwiczenie patrzenia i jeden mały kadr.' },
  { id: 'muzyka', name: 'Muzyka', description: 'Słuchanie, klawiatura albo krótki szkic.' },
  { id: 'komunikacja', name: 'Komunikacja', description: 'Pisanie, mówienie i praca nad wyjaśnianiem.' },
  { id: 'eksploracja', name: 'Eksploracja', description: 'Rzeczy ciekawe, ale bez bieżącego obowiązku.' },
]
