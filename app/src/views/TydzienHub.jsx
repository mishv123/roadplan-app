import { useAppStore } from '../store/appStore.js'
import { SKILLS } from '../data/skills.js'
import { pickDirective, todayEvents, nextSession } from '../lib/derive.js'
import Directive from './home/Directive.jsx'
import DayPlan from './home/DayPlan.jsx'
import Tydzien from './Tydzien.jsx'
import './home/home.css'

// Hub dnia: dyrektywa + plan dziś + planer tygodnia.
// BEZ Gauges i ActivityGrid: liczniki "z rzędu" i heatmapa wypadły z UI
// (Global Constraints 1, heatmapa Postępów nie wraca). Pliki leżą na dysku.
export default function TydzienHub() {
  const state = useAppStore()
  const skills = state.skills && state.skills.length ? state.skills : SKILLS

  const directive = pickDirective(state, skills)
  const events = todayEvents(state.events || [])
  const queue = nextSession(skills, state.taskChecked || {})

  function onToggle(id) {
    const evs = useAppStore.getState().events || []
    useAppStore.getState().setState({
      events: evs.map((e) => (e.id === id ? { ...e, completed: !e.completed } : e)),
    })
  }

  return (
    <div className="home">
      <Directive directive={directive} />
      <div className="home-grid">
        <DayPlan events={events} onToggle={onToggle} queue={queue} />
      </div>
      <Tydzien />
    </div>
  )
}
