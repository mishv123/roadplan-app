// Jeden fikcyjny tor demonstracyjny. Treść jest przykładowa.
export const SKILLS = [
  {
    id: `demo-nauka`,
    name: `Nauka — tor demo`,
    priority: 1,
    hoursWeek: `~3h`,
    tag: `DEMO · TYDZIEŃ`,
    ramp: [{ week: 1, target: 3 }],
    load: `light`,
    accent: `#eab308`,
    accentBg: `rgba(234,179,8,0.08)`,
    accentBorder: `rgba(234,179,8,0.2)`,
    sched: {
      type: `flex`,
      targetHours: 3,
      blockSize: 1,
      allowedDays: [0, 1, 2, 3, 4, 5, 6],
      windows: [{ from: `17:00`, to: `21:00` }],
    },
    realityCheck: `Tor służy wyłącznie do pokazania działania planera. Zastąp go własnym materiałem albo usuń.`,
    fundamentals: [
      {
        name: `Aktywne przypominanie`,
        why: `Po bloku zamknij notatki i wypisz z pamięci to, co ma zostać.`,
      },
      {
        name: `Powtórki rozłożone`,
        why: `Wracaj do materiału w rosnących odstępach zamiast czytać go raz po raz.`,
      },
      {
        name: `Jedno zadanie na raz`,
        why: `Mały, skończony przykład daje więcej niż przegląd całego tematu.`,
      },
    ],
    phases: [
      {
        period: `Tydzień demo`,
        title: `Etap przykładowy`,
        tasks: [
          `Wybierz jeden krótki materiał do przerobienia.`,
          `Zrób jedno ćwiczenie bez podglądania rozwiązania.`,
          `Zapisz wynik i jedno pytanie na następny raz.`,
        ],
        milestone: `Jeden materiał i jedno ćwiczenie zaliczone`,
      },
    ],
    resources: [
      {
        type: `course`,
        name: `Przykładowy materiał`,
        url: `https://developer.mozilla.org/`,
        desc: `Dowolna dokumentacja lub kurs; wpis demonstracyjny.`,
        top: true,
      },
    ],
  },
]
