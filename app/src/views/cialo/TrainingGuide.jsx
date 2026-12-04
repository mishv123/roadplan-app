import { TRAINING_SOURCES } from '../../data/trainingSources.js'

export function SourceLinks({ ids = [] }) {
  return <div className="training-sources">{ids.map((id) => {
    const source = TRAINING_SOURCES[id]
    return source ? <a key={id} href={source.url} target="_blank" rel="noreferrer">{source.title}</a> : null
  })}</div>
}

export default function TrainingGuide({ exercise }) {
  if (!exercise) return null
  const fields = [
    ['Ustawienie', exercise.setup], ['Ruch', exercise.how], ['Oddech', exercise.breath],
    ['Co powinieneś czuć', exercise.feel], ['Zwróć uwagę', exercise.avoid],
    ['Łatwiej', exercise.easier], ['Kiedy przerwać', exercise.stop],
  ]
  return <div className="training-guide">
    <dl>{fields.filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    {exercise.demo ? <a href={exercise.demo} target="_blank" rel="noreferrer">Zobacz demonstrację u źródła</a> : null}
    <SourceLinks ids={exercise.sources} />
  </div>
}
