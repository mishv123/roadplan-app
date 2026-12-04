import { create } from 'zustand'
import { openStore } from '../lib/migrate.js'
import { PATH_SCHEMA, PATH_STATUS_VALUES } from './schema.js'

const { state: saved, status: openStatus, save } = openStore(PATH_SCHEMA)

function cleanStatuses(value) {
  return Object.fromEntries(
    Object.entries((value && typeof value === 'object' && value) || {}).map(([id, status]) => [
      id,
      PATH_STATUS_VALUES.includes(status) ? status : 'do_nauki',
    ]),
  )
}

const initial = openStatus === 'newer-refused' ? {} : (saved || {})
const initialStatuses = cleanStatuses(initial.statusById)
const initialLegacyDone = Object.fromEntries(
  Object.entries(initial.legacyDone || {}).filter(([, checked]) => checked === true),
)

export const usePathStore = create((set, get) => ({
  statusById: initialStatuses,
  legacyDone: initialLegacyDone,
  statusOf: (id) => get().statusById?.[id] || 'do_nauki',
  setStatus: (id, status) =>
    set((current) => {
      const nextStatus = PATH_STATUS_VALUES.includes(status) ? status : 'do_nauki'
      return { statusById: { ...(current.statusById || {}), [id]: nextStatus } }
    }),
}))

usePathStore.subscribe((state) => save({
  statusById: state.statusById || {},
  legacyDone: state.legacyDone || {},
}))
