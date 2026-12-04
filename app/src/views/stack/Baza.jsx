import { useState } from 'react'
import { sourceSections } from '../../lib/stackDerive.js'
import Outline from './Outline.jsx'
import { LEARNING_TOPICS } from '../../data/learningTracks.js'
import { TOPIC_LESSONS } from '../../data/topicLessons.js'
import { TOPIC_SOURCES } from '../../data/topicSources.js'

export default function Baza({ onOpenTopic } = {}) {
  const topicSources = Object.values(TOPIC_SOURCES).filter((source) => Object.values(TOPIC_LESSONS).some((lesson) => (lesson.sources || []).includes(source.id))).map((source) => ({
    id: source.id, name: source.title, url: source.url,
    topicIds: Object.entries(TOPIC_LESSONS).filter(([, lesson]) => (lesson.sources || []).includes(source.id)).map(([id]) => id),
  }))
  const sections = [{ id: 'topics', name: 'Materiały tematów', rows: topicSources }, ...sourceSections()]
  const [selected, setSelected] = useState(sections[0]?.id)
  const section = sections.find((item) => item.id === selected) || sections[0]
  if (!section) return null

  return (
    <div className="stack-split">
      <Outline label="Role źródeł" activeId={section.id} onSelect={setSelected} items={sections.map((item) => ({ id: item.id, name: item.name }))} />
      <div className="stack-main">
        <h2 className="stack-main-title">{section.name}</h2>
        <p className="stack-intro">Źródło wspiera przypięty temat; nie ustala kolejności nauki.</p>
        <ul className="stack-node-list">
          {(section.rows || []).map((resource) => (
            <li key={resource.id}>
              <div className="stack-node-body">
                <p className="stack-node-label">{resource.name}</p>
                <p className="stack-node-line">Przypięte tematy: {(resource.topicIds || []).length}</p>
                {onOpenTopic ? <div className="stack-topic-links">{(resource.topicIds || []).map((id) => {
                  const topic = (LEARNING_TOPICS || []).find((entry) => entry?.id === id)
                  return topic ? <button className="stack-open" key={id} type="button" onClick={() => onOpenTopic(id)}>{topic.label}</button> : null
                })}</div> : null}
              </div>
              <div className="stack-node-side">
                {resource.url ? <a className="stack-open" href={resource.url}>Otwórz źródło</a> : <p className="stack-req">Materiał demo</p>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
