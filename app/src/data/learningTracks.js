const link = (block, subjectId, scope = 'required') => ({ block, subjectId, scope })

export const LEARNING_TRACKS = [
  { id: 'programming', name: 'Programowanie', section: 'core', pillar: true },
]

export const LEARNING_TOPICS = [
  {
    id: 'prog-python-basics',
    trackId: 'programming',
    label: 'Python — podstawy (demo)',
    why: 'Przykładowy temat pokazujący, jak działa ścieżka nauki.',
    prerequisites: [],
    studyLinks: [link('DEMO', 'demo-subject', 'supports')],
    careerLinks: [],
    understand: [
      'warunek i pętla w małym skrypcie',
      'odczyt wyniku przed uruchomieniem kodu',
      'jeden krok zapisany jako powtarzalne zadanie',
    ],
    task: 'Napisz krótki skrypt, który wypisuje sumę liczb parzystych z podanej listy. Sprawdź wynik na dwóch przykładach.',
    proof: 'Skrypt działa na dwóch listach, a wynik pierwszego przykładu został przewidziany przed uruchomieniem.',
    unlocks: [],
    horizon: 'now',
    sourceStatus: 'accepted-synthesis',
    resourceIds: ['demo-python-docs', 'demo-python-practice'],
    compendiumId: 'python',
  },
]

export const CAREER_MODULES = [
  { id: 'demo-module', name: 'Moduł demo', section: 'extensions', topicIds: ['prog-python-basics'] },
]

export const SPECIALIZATIONS = [
  { id: 'demo-specialization', name: 'Specjalizacja demo', section: 'later', topicIds: ['prog-python-basics'] },
]

export const LEARNING_RESOURCES = [
  {
    id: 'demo-python-docs',
    name: 'Dokumentacja języka',
    role: 'CORE',
    url: 'https://docs.python.org/3/',
    topicIds: ['prog-python-basics'],
  },
  {
    id: 'demo-python-practice',
    name: 'Zestaw krótkich ćwiczeń',
    role: 'PRACTICE',
    url: 'https://exercism.org/tracks/python',
    topicIds: ['prog-python-basics'],
  },
  {
    id: 'demo-python-reference',
    name: 'Ściąga składni',
    role: 'REFERENCE',
    url: 'https://docs.python.org/3/reference/',
    topicIds: ['prog-python-basics'],
  },
]

export const EVIDENCE_REQUIREMENTS = [
  {
    id: 'demo-fragment',
    name: 'Fragment demo',
    kind: 'project-fragment',
    topicIds: ['prog-python-basics'],
    description: 'Mały, samodzielny fragment kodu z krótkim opisem wyniku i ograniczeń.',
  },
]
