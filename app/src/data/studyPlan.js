// Jeden przykładowy blok nauki. Bez nazw uczelni, semestrów i przedmiotów.
export const STUDY_PLAN = [
  {
    id: 'DEMO',
    name: 'Blok demo',
    mode: 'current',
    summary: 'Przykładowy blok pokazujący układ materiału. Zastąp go własnym planem.',
    subjects: [
      {
        id: 'demo-subject',
        name: 'Materiał przykładowy',
        academicClass: 'core',
        prerequisiteLeverage: 'medium',
        careerLeverage: 'medium',
        modeLabel: 'Temat demonstracyjny',
        topicIds: ['prog-python-basics'],
      },
    ],
  },
]
