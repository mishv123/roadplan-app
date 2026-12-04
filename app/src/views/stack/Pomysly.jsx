import { useState } from 'react'
import { evidenceSections } from '../../lib/stackDerive.js'
import Outline from './Outline.jsx'
import { LEARNING_TOPICS } from '../../data/learningTracks.js'

export default function Pomysly({ onOpenTopic } = {}) {
  const sections = evidenceSections()
  const [selected, setSelected] = useState(sections[0]?.id)
  const section = sections.find((item) => item.id === selected) || sections[0]
  if (!section) return null

  return (
    <div className="stack-split">
      <Outline label="Rodzaje dowodów" activeId={section.id} onSelect={setSelected} items={sections.map((item) => ({ id: item.id, name: item.name }))} />
      <div className="stack-main">
        <h2 className="stack-main-title">{section.name}</h2>
        <ul className="stack-node-list">
          {(section.items || []).map((item) => (
            <li key={item.id}>
              <div className="stack-node-body">
                <p className="stack-node-label">{item.name}</p>
                <p className="stack-node-line">{item.description}</p>
                {onOpenTopic ? <div className="stack-topic-links">{(item.topicIds || []).map((id) => {
                  const topic = (LEARNING_TOPICS || []).find((entry) => entry?.id === id)
                  return topic ? <button className="stack-open" key={id} type="button" onClick={() => onOpenTopic(id)}>{topic.label}</button> : null
                })}</div> : null}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
