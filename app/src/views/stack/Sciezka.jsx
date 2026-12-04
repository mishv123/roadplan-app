import { useState } from 'react'
import { pathSections } from '../../lib/stackDerive.js'
import { hasCompendium } from '../../lib/compendium.js'
import { usePathStore } from '../../store/pathStore.js'
import Kompendium from './Kompendium.jsx'
import Outline from './Outline.jsx'
import { LEARNING_TOPICS } from '../../data/learningTracks.js'

const HORIZON_LABELS = {
  now: 'teraz',
  'next-block': 'następny etap',
  later: 'później',
  reference: 'referencja',
}

export default function Sciezka({ onOpenTopic, initialSection = 'core' } = {}) {
  const statusById = usePathStore((state) => state.statusById)
  const setStatus = usePathStore((state) => state.setStatus)
  const sections = pathSections(statusById)
  const [selected, setSelected] = useState(initialSection)
  const [openCompendium, setOpenCompendium] = useState(null)
  const section = sections.find((item) => item.id === selected) || sections[0]
  if (!section) return null

  return (
    <div className="stack-split">
      <Outline
        label="Warstwy ścieżek"
        activeId={section.id}
        onSelect={(id) => {
          setSelected(id)
          setOpenCompendium(null)
        }}
        items={sections.map((item) => ({ id: item.id, name: item.name }))}
      />
      <div className={openCompendium ? 'stack-main stack-main-book' : 'stack-main'}>
        {openCompendium ? (
          <Kompendium categoryId={openCompendium.id} name={openCompendium.name} onClose={() => setOpenCompendium(null)} />
        ) : (
          <>
        <h2 className="stack-main-title">{section.name}</h2>
        {section.id === 'core' ? (
          <div className="stack-track-list">
            {(section.items || []).map((track) => (
              <section key={track.id} className="stack-track">
                <h3>{track.name}</h3>
                <ul className="stack-node-list">
                  {(track.topics || []).map((topic) => (
                    <li key={topic.id} className={topic.blockedBy?.length ? 'is-blocked' : ''}>
                      <div className="stack-node-body">
                        <p className="stack-node-label">{topic.label}</p>
                        <p className="stack-node-line">{topic.why}</p>
                        <p className="stack-meta">{HORIZON_LABELS[topic.horizon] || topic.horizon}</p>
                      </div>
                      <div className="stack-node-side">
                        {topic.blockedBy?.length ? <p className="stack-req">wymaga: {topic.blockedBy.map((item) => item.label).join(', ')}</p> : null}
                        {topic.helpful?.length ? <p className="stack-hint">pomocne: {topic.helpful.map((item) => item.label).join(', ')}</p> : null}
                        {onOpenTopic ? <button className="stack-done" type="button" onClick={() => onOpenTopic(topic.id)}>Otwórz temat</button> : topic.compendiumId && hasCompendium(topic.compendiumId) ? (
                          <button type="button" className="stack-done" onClick={() => setOpenCompendium({ id: topic.compendiumId, name: topic.label })}>
                            Otwórz kompendium
                          </button>
                        ) : null}
                        <select aria-label={`Status: ${topic.label}`} value={topic.status} onChange={(event) => setStatus(topic.id, event.target.value)}>
                          <option value="do_nauki">Do nauki</option>
                          <option value="w_toku">W toku</option>
                          <option value="sprawdzone_zadaniem">Sprawdzone zadaniem</option>
                        </select>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          section.id === 'later' ? (
          <div className="stack-track-list">
            {(section.items || []).map((track) => (
              <section key={track.id} className="stack-track">
                <h3>{track.name}</h3>
                <ul className="stack-node-list">{(track.topics || []).map((topic) => <li key={topic.id}>
                  <div className="stack-node-body"><p className="stack-node-label">{topic.label}</p><p className="stack-node-line">{topic.why}</p><p className="stack-meta">{HORIZON_LABELS[topic.horizon] || topic.horizon}</p></div>
                  <div className="stack-node-side">{onOpenTopic ? <button className="stack-done" type="button" onClick={() => onOpenTopic(topic.id)}>Otwórz temat</button> : null}</div>
                </li>)}</ul>
              </section>
            ))}
          </div>
          ) : (
          <ul className="stack-node-list">
            {(section.items || []).map((item) => (
              <li key={item.id}>
                <div className="stack-node-body">
                  <p className="stack-node-label">{item.name}</p>
                  {item.topicIds?.length ? <p className="stack-node-line">Łączy istniejące tematy zamiast je kopiować.</p> : <p className="stack-node-line">Horyzont specjalizacji — nie wchodzi do bieżącego backlogu.</p>}
                  {onOpenTopic ? <div className="stack-topic-links">{(item.topicIds || []).map((id) => {
                    const topic = (LEARNING_TOPICS || []).find((entry) => entry?.id === id)
                    return topic ? <button key={id} type="button" className="stack-open" onClick={() => onOpenTopic(id)}>{topic.label}</button> : null
                  })}</div> : null}
                </div>
              </li>
            ))}
          </ul>
          )
        )}
          </>
        )}
      </div>
    </div>
  )
}
