import { STUDY_PLAN } from '../data/studyPlan.js'
import {
  CAREER_MODULES,
  EVIDENCE_REQUIREMENTS,
  LEARNING_RESOURCES,
  LEARNING_TOPICS,
  LEARNING_TRACKS,
  SPECIALIZATIONS,
} from '../data/learningTracks.js'
import { DEMO_LINE, DEMO_URL } from './dayDerive.js'

export const PATH_STATUSES = ['do_nauki', 'w_toku', 'sprawdzone_zadaniem']
export const PILLAR_IDS = ['programming']
const ROLE_ORDER = ['PROGRAM', 'CORE', 'PRACTICE', 'BRIDGE', 'HORIZON', 'REFERENCE']

export function firstSentence(text) {
  if (!text) return ''
  const normalized = String(text).replace(/\s+/g, ' ').trim()
  const match = normalized.match(/^.+?[!?…](?=\s+[A-ZŁŚŻŹĆÓĄĘŃ]|$)|^.+?\.(?=\s+[A-ZŁŚŻŹĆÓĄĘŃ]|$)/)
  return (match ? match[0] : normalized).trim()
}

export function primaryLink(node) {
  const resource = ((node && node.resources) || []).find((item) => item?.url)
  return resource ? { name: resource.name, url: resource.url } : null
}

export function topicById(id, topics = LEARNING_TOPICS) {
  return (topics || []).find((topic) => topic?.id === id) || null
}

export function statusOf(statusById = {}, id) {
  const status = (statusById || {})[id]
  return PATH_STATUSES.includes(status) ? status : 'do_nauki'
}

export function isVerified(statusById = {}, id) {
  return statusOf(statusById, id) === 'sprawdzone_zadaniem'
}

export function hardBlockers(topic, statusById = {}, topics = LEARNING_TOPICS) {
  return ((topic && topic.prerequisites) || [])
    .filter((prerequisite) => prerequisite?.strength === 'hard' && !isVerified(statusById, prerequisite.id))
    .map((prerequisite) => topicById(prerequisite.id, topics))
    .filter(Boolean)
}

export function helpfulHints(topic, statusById = {}, topics = LEARNING_TOPICS) {
  return ((topic && topic.prerequisites) || [])
    .filter((prerequisite) => prerequisite?.strength === 'helpful' && !isVerified(statusById, prerequisite.id))
    .map((prerequisite) => topicById(prerequisite.id, topics))
    .filter(Boolean)
}

export function isUnlocked(topic, statusById = {}, topics = LEARNING_TOPICS) {
  return !!topic && hardBlockers(topic, statusById, topics).length === 0
}

function activeTopicsOf(trackId, topics = LEARNING_TOPICS) {
  return (topics || []).filter((topic) => topic?.trackId === trackId && topic?.horizon === 'now')
}

function firstUnverified(trackId, statusById, topics) {
  return activeTopicsOf(trackId, topics).find((topic) => !isVerified(statusById, topic.id)) || null
}

function firstActionablePrerequisite(topic, statusById, topics, seen = new Set()) {
  if (!topic || seen.has(topic.id)) return topic
  seen.add(topic.id)
  const blocker = hardBlockers(topic, statusById, topics)[0]
  return blocker ? firstActionablePrerequisite(blocker, statusById, topics, seen) : topic
}

export function pillarNow(statusById = {}, topics = LEARNING_TOPICS) {
  return PILLAR_IDS.map((trackId) => {
    const track = (LEARNING_TRACKS || []).find((item) => item?.id === trackId)
    const target = firstUnverified(trackId, statusById, topics)
    const actionable = firstActionablePrerequisite(target, statusById, topics)
    const blockers = target ? hardBlockers(target, statusById, topics) : []
    return {
      id: trackId,
      name: track?.name || trackId,
      target,
      topic: actionable,
      blocker: actionable?.id !== target?.id ? blockers[0] || null : null,
      helpful: helpfulHints(actionable, statusById, topics),
      complete: !target,
    }
  })
}

/** Jedna linia Stack na Dziś: pierwszy nieukończony filar. Link do materiałów tematu. */
export function dzienStackLine(statusById = {}, topics = LEARNING_TOPICS) {
  const open = pillarNow(statusById, topics).find((pillar) => !pillar.complete && pillar.topic)
  if (!open) return { id: null, text: 'Bieżący zakres filarów ma dowody.', href: '/stack', label: 'Stack' }
  const topic = open.topic
  const task = firstSentence(topic.task)
  return {
    id: topic.id,
    text: task || topic.label,
    href: `/stack?topic=${encodeURIComponent(topic.id)}`,
    label: topic.label,
  }
}

export function pathSections(statusById = {}, topics = LEARNING_TOPICS) {
  const core = (LEARNING_TRACKS || []).map((track) => ({
    ...track,
    topics: (topics || [])
      .filter((topic) => topic?.trackId === track.id)
      .map((topic) => ({
        ...topic,
        status: statusOf(statusById, topic.id),
        blockedBy: hardBlockers(topic, statusById, topics),
        helpful: helpfulHints(topic, statusById, topics),
      })),
  }))
  const laterCore = core.map((track) => ({ ...track, topics: track.topics.filter((topic) => ['next-block', 'later', 'reference'].includes(topic.horizon)) })).filter((track) => track.topics.length)
  return [
    { id: 'core', name: 'Rdzeń', items: core },
    { id: 'later', name: 'Później', items: laterCore },
  ]
}

export function learningBlocks(plan = STUDY_PLAN) {
  return (plan || []).map((block) => ({ ...block, subjects: block?.subjects || [] }))
}

export function sourceSections(resources = LEARNING_RESOURCES, topics = LEARNING_TOPICS) {
  const topicIds = new Set((topics || []).map((topic) => topic?.id).filter(Boolean))
  return ROLE_ORDER.map((role) => ({
    id: role.toLowerCase(),
    name: role,
    rows: (resources || []).filter(
      (resource) => resource?.role === role && (resource?.topicIds || []).some((id) => topicIds.has(id)),
    ),
  })).filter((section) => section.rows.length)
}

export function evidenceSections(requirements = EVIDENCE_REQUIREMENTS, topics = LEARNING_TOPICS) {
  const standalone = (requirements || []).filter((item) => item?.kind === 'benchmark')
  const projects = (requirements || []).filter((item) => item?.kind !== 'benchmark')
  const topicProofs = (topics || [])
    .filter((topic) => topic?.proof)
    .map((topic) => ({ id: `proof-${topic.id}`, name: topic.label, description: topic.proof, topicIds: [topic.id] }))
  return [
    { id: 'benchmarks', name: 'Benchmarki', items: standalone },
    { id: 'topic-proofs', name: 'Dowody tematów', items: topicProofs },
    { id: 'projects', name: 'Fragmenty projektów', items: projects },
  ].filter((section) => section.items.length)
}

// Zgodność tylko dla niezmienianego widoku Dziś i historycznego kompendium.
// Nowy Stack nie korzysta z CAREER_GRAPH ani globalnego kursora.
export function cursorOf(graph, done = {}) {
  const groups = ['python', 'sql', 'gis', 'math', 'devtools']
  const nodes = ((graph && graph.nodes) || [])
    .filter((node) => ['foundation', 'tech', 'niche'].includes(node?.kind) && groups.includes(node?.group))
    .sort((a, b) => {
      const groupDifference = groups.indexOf(a.group) - groups.indexOf(b.group)
      if (groupDifference) return groupDifference
      return (a.startStep ?? 999) - (b.startStep ?? 999)
    })
  const ids = new Set(nodes.map((node) => node.id))
  const prerequisites = ((graph && graph.edges) || []).filter((edge) => edge?.rel === 'prereq' && ids.has(edge.from) && ids.has(edge.to))
  return nodes.find((node) => !done?.[node.id] && !prerequisites.some((edge) => edge.to === node.id && !done?.[edge.from])) || null
}

export function nowCopy(node) {
  if (!node) return { text: DEMO_LINE, href: DEMO_URL, label: 'Materiał demo' }
  const resource = primaryLink(node)
  const href = resource?.url || DEMO_URL
  return { text: firstSentence(node.how || node.desc) || node.label, href, label: node.label }
}
