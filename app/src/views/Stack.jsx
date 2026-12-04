import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import DayBar from '../components/DayBar.jsx'
import Teraz from './stack/Teraz.jsx'
import Sciezka from './stack/Sciezka.jsx'
import Nauka from './stack/Nauka.jsx'
import TopicView from './stack/TopicView.jsx'
import './stack/stack.css'

const TABS = [
  { id: 'teraz', label: 'Teraz' },
  { id: 'nauka', label: 'Nauka' },
  { id: 'sciezka', label: 'Później' },
]

export default function Stack() {
  const [params] = useSearchParams()
  const [tab, setTab] = useState('teraz')
  const [topicId, setTopicId] = useState(() => params.get('topic'))

  return (
    <div className="stack stack-fill">
      <header className="stack-top">
        <div className="stack-top-row">
          <h1 className="stack-title">Stack</h1>
          <DayBar />
        </div>
        <nav className="stack-tabs" aria-label="Zakładki stacku">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`stack-tab${t.id === tab ? ' active' : ''}`}
              aria-pressed={t.id === tab}
              onClick={() => { setTab(t.id); setTopicId(null) }}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>
      <div className="stack-panel">
        {topicId ? <TopicView key={topicId} topicId={topicId} onClose={() => setTopicId(null)} onOpenTopic={setTopicId} /> : null}
        <div className="stack-tab-content" hidden={Boolean(topicId)}>
          {tab === 'teraz' ? <Teraz onOpenTopic={setTopicId} /> : null}
          {tab === 'sciezka' ? <Sciezka onOpenTopic={setTopicId} initialSection="later" /> : null}
          {tab === 'nauka' ? <Nauka onOpenTopic={setTopicId} /> : null}
        </div>
      </div>
    </div>
  )
}
