import { useEffect, useRef, useState } from 'react'
import { LEARNING_RESOURCES, LEARNING_TOPICS, LEARNING_TRACKS } from '../../data/learningTracks.js'
import { TOPIC_LESSONS } from '../../data/topicLessons.js'
import { TOPIC_SOURCES } from '../../data/topicSources.js'
import { hasCompendium } from '../../lib/compendium.js'
import { usePathStore } from '../../store/pathStore.js'
import { statusOf } from '../../lib/stackDerive.js'
import Kompendium from './Kompendium.jsx'

export default function TopicView({ topicId, onClose, onOpenTopic }) {
  const topic = (LEARNING_TOPICS || []).find((item) => item?.id === topicId)
  const lesson = (TOPIC_LESSONS || {})[topicId]
  const track = (LEARNING_TRACKS || []).find((item) => item?.id === topic?.trackId)
  const statusById = usePathStore((state) => state.statusById)
  const setStatus = usePathStore((state) => state.setStatus)
  const [book, setBook] = useState(null)
  const titleRef = useRef(null)
  useEffect(() => { titleRef.current?.focus() }, [])
  if (!topic || !lesson) return <div className="stack-topic"><p>Nie znaleziono tematu.</p><button onClick={onClose}>Wróć</button></div>
  if (book) return <div className="stack-topic-book"><Kompendium key={`${book.category}:${book.atom || 'map'}`} categoryId={book.category} initialAtomId={book.atom} name={topic.label} onClose={() => setBook(null)} /></div>
  const sources = (lesson.sources || []).map((id) => TOPIC_SOURCES[id]).filter(Boolean)
  const topicResourceTracks = ['programming', 'statistics', 'databases']
  const resourceDisplayRoles = { CORE: 'PRIMARY', BRIDGE: 'PRIMARY', PRACTICE: 'SUPPORT', REFERENCE: 'REFERENCE' }
  const resourceIds = topic.resourceIds || []
  const topicResources = topicResourceTracks.includes(topic.trackId) && resourceIds.length
    ? resourceIds.map((id) => (LEARNING_RESOURCES || []).find((resource) => resource?.id === id)).filter((resource) => resource && resourceDisplayRoles[resource.role])
      .filter((resource, index, all) => resourceDisplayRoles[resource.role] === 'PRIMARY'
        ? all.findIndex((candidate) => resourceDisplayRoles[candidate.role] === 'PRIMARY') === index
        : resourceDisplayRoles[resource.role] !== 'SUPPORT' || all.findIndex((candidate) => resourceDisplayRoles[candidate.role] === 'SUPPORT') === index)
    : []
  const footerResources = topicResources.length ? topicResources : sources
  const category = lesson.section?.category || topic.compendiumId
  return (
    <article className="stack-topic">
      <header className="stack-topic-header">
        <div><p className="stack-kicker">{track?.name}</p><h2 ref={titleRef} tabIndex={-1}>{topic.label}</h2></div>
        <button className="stack-open" type="button" onClick={onClose}>Wróć do listy</button>
      </header>
      <p className="stack-intro">{topic.why}</p>
      <section aria-label="Zakres">
        <h3>Zakres</h3>
        <ul>{(topic.understand || []).slice(0, 7).map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
      <section aria-label="Zrób teraz">
        <h3>Zrób teraz</h3><p>{topic.task}</p>
      </section>
      <section aria-label="Dowód">
        <h3>Dowód</h3><p>{topic.proof}</p>
        <label>Status tematu <select aria-label={`Status: ${topic.label}`} value={statusOf(statusById, topic.id)} onChange={(event) => setStatus(topic.id, event.target.value)}>
          <option value="do_nauki">Do nauki</option><option value="w_toku">W toku</option><option value="sprawdzone_zadaniem">Sprawdzone zadaniem</option>
        </select></label>
      </section>
      <details>
        <summary>Pomoc: wyjaśnienie, przykład i pułapka</summary>
        {(lesson.explanation || []).map((text) => <p key={text}>{text}</p>)}
        <h3>Przykład</h3><pre className="stack-topic-example">{lesson.example}</pre>
        <h3>Uważaj na</h3><p>{lesson.trap}</p>
        <p>{lesson.question}</p><p>{lesson.answer}</p>
        {lesson.section ? <button className="stack-open" type="button" onClick={() => setBook(lesson.section)}>Otwórz powiązaną podsekcję</button> : null}
        {category && hasCompendium(category) ? <button className="stack-open" type="button" onClick={() => setBook({ category })}>Otwórz całą kategorię</button> : null}
      </details>
      <footer className="stack-topic-sources"><h3>Materiały</h3><ul>
        {footerResources.map((source) => {
          const label = topicResources.length ? resourceDisplayRoles[source.role] : null
          const name = topicResources.length ? source.name : source.title
          return <li key={source.id}>{source.url ? <a href={source.url} target="_blank" rel="noreferrer">{name}</a> : <span>{name}</span>}{label ? <span className="stack-meta"> · {label}</span> : null}</li>
        })}
      </ul><p className="stack-meta">Źródła i wskazówka: kolejność nauki jest propozycją autorską; sprawdź zakres w materiale przed wykonaniem zadania.</p></footer>
    </article>
  )
}
