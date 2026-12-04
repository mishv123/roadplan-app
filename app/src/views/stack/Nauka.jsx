import { useState } from 'react'
import { learningBlocks } from '../../lib/stackDerive.js'
import Outline from './Outline.jsx'
import { LEARNING_TOPICS } from '../../data/learningTracks.js'

export default function Nauka({ onOpenTopic } = {}) {
  const sections = learningBlocks()
  const [selected, setSelected] = useState(sections[0]?.id || '')
  const section = sections.find((item) => item.id === selected) || sections[0]
  if (!section) return null

  return (
    <div className="stack-split">
      <Outline label="Bloki nauki" activeId={section.id} onSelect={setSelected} items={sections.map((item) => ({ id: item.id, name: item.name }))} />
      <div className="stack-main">
        <h2 className="stack-main-title">{section.name}</h2>
        {section.summary ? <p className="stack-meta">{section.summary}</p> : null}
        <ul className="stack-node-list">
          {(section.subjects || []).map((subject) => (
            <li key={subject.id}>
              <div className="stack-node-body">
                <p className="stack-node-label">{subject.name}</p>
                {subject.modeLabel ? <p className="stack-node-line">{subject.modeLabel}</p> : null}
                {onOpenTopic ? <div className="stack-topic-links">{(subject.topicIds || subject.repairTopicIds || []).map((id) => {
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
