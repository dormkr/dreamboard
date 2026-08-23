// ============================================================
// The board store — single source of truth for the whole world.
// Persisted to localStorage via zustand/middleware.
// ============================================================

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { uid } from '../lib/id'
import { addDays, todayKey } from '../lib/date'
import { seedData } from '../lib/seed'

const seed = seedData()

const ensureBoard = (dayBoards, date) => {
  if (dayBoards[date]) return dayBoards
  return { ...dayBoards, [date]: { date, items: [] } }
}

export const useBoardStore = create(
  persist(
    (set, get) => ({
      vision: seed.vision,
      skillAreas: seed.skillAreas,
      dayBoards: seed.dayBoards,
      view: { level: 'day', skillAreaId: null, checkpointId: null },
      nudge: null,
      nudgeDismissedOn: null,
      highlightSkillId: null,

      // ---------- vision ----------
      updateVision: (patch) => set((s) => ({ vision: { ...s.vision, ...patch } })),

      // ---------- skill areas ----------
      addSkillArea: (data) => {
        const id = uid()
        const checkpoints = (data.checkpoints || []).map((cp) => ({
          id: uid(),
          skillAreaId: id,
          signal: cp.signal,
          targetDate: cp.targetDate,
          confidence: cp.confidence || 'building',
          monthlyIntentions: cp.monthlyIntentions || [],
          reflections: [],
        }))
        set((s) => ({
          skillAreas: [
            ...s.skillAreas,
            { id, label: data.label, color: data.color, createdAt: todayKey(), checkpoints },
          ],
          highlightSkillId: id,
        }))
        return id
      },
      updateSkillArea: (id, patch) =>
        set((s) => ({ skillAreas: s.skillAreas.map((sa) => (sa.id === id ? { ...sa, ...patch } : sa)) })),
      removeSkillArea: (id) =>
        set((s) => ({ skillAreas: s.skillAreas.filter((sa) => sa.id !== id) })),
      clearHighlight: () => set({ highlightSkillId: null }),

      addCheckpoint: (skillAreaId, cp) =>
        set((s) => ({
          skillAreas: s.skillAreas.map((sa) =>
            sa.id === skillAreaId
              ? {
                  ...sa,
                  checkpoints: [
                    ...sa.checkpoints,
                    {
                      id: uid(),
                      skillAreaId,
                      signal: cp.signal,
                      targetDate: cp.targetDate,
                      confidence: cp.confidence || 'building',
                      monthlyIntentions: cp.monthlyIntentions || [],
                      reflections: [],
                    },
                  ],
                }
              : sa
          ),
        })),
      updateCheckpoint: (skillAreaId, checkpointId, patch) =>
        set((s) => ({
          skillAreas: s.skillAreas.map((sa) =>
            sa.id === skillAreaId
              ? {
                  ...sa,
                  checkpoints: sa.checkpoints.map((cp) => (cp.id === checkpointId ? { ...cp, ...patch } : cp)),
                }
              : sa
          ),
        })),
      removeCheckpoint: (skillAreaId, checkpointId) =>
        set((s) => ({
          skillAreas: s.skillAreas.map((sa) =>
            sa.id === skillAreaId
              ? { ...sa, checkpoints: sa.checkpoints.filter((cp) => cp.id !== checkpointId) }
              : sa
          ),
        })),
      addReflection: (checkpointId, text) =>
        set((s) => ({
          skillAreas: s.skillAreas.map((sa) => ({
            ...sa,
            checkpoints: sa.checkpoints.map((cp) =>
              cp.id === checkpointId
                ? { ...cp, reflections: [...cp.reflections, { id: uid(), date: todayKey(), text }] }
                : cp
            ),
          })),
        })),
      setConfidence: (skillAreaId, checkpointId, confidence) =>
        set((s) => ({
          skillAreas: s.skillAreas.map((sa) =>
            sa.id === skillAreaId
              ? {
                  ...sa,
                  checkpoints: sa.checkpoints.map((cp) =>
                    cp.id === checkpointId ? { ...cp, confidence } : cp
                  ),
                }
              : sa
          ),
        })),

      // ---------- view ----------
      setView: (level, skillAreaId = null, checkpointId = null) =>
        set({ view: { level, skillAreaId, checkpointId } }),
      goBack: () => {
        const { view } = get()
        if (view.level === 'month') {
          set({ view: { level: 'year', skillAreaId: view.skillAreaId, checkpointId: null } })
        } else if (view.level === 'year') {
          set({ view: { level: 'orbit', skillAreaId: null, checkpointId: null } })
        }
      },

      // ---------- daily board ----------
      addDayItem: (text, skillAreaId = null) => {
        const today = todayKey()
        const item = {
          id: uid(),
          text,
          status: 'open',
          skillAreaId,
          deferredTo: null,
          reflection: null,
        }
        set((s) => {
          const boards = ensureBoard(s.dayBoards, today)
          return {
            dayBoards: {
              ...boards,
              [today]: { date: today, items: [...(boards[today]?.items || []), item] },
            },
          }
        })
      },
      updateDayItem: (id, patch) => {
        const today = todayKey()
        set((s) => ({
          dayBoards: {
            ...s.dayBoards,
            [today]: {
              date: today,
              items: (s.dayBoards[today]?.items || []).map((it) =>
                it.id === id ? { ...it, ...patch } : it
              ),
            },
          },
        }))
      },
      toggleDayItemDone: (id) => {
        const today = todayKey()
        set((s) => ({
          dayBoards: {
            ...s.dayBoards,
            [today]: {
              date: today,
              items: (s.dayBoards[today]?.items || []).map((it) =>
                it.id === id ? { ...it, status: it.status === 'done' ? 'open' : 'done' } : it
              ),
            },
          },
        }))
      },
      removeDayItem: (id) => {
        const today = todayKey()
        set((s) => ({
          dayBoards: {
            ...s.dayBoards,
            [today]: {
              date: today,
              items: (s.dayBoards[today]?.items || []).filter((it) => it.id !== id),
            },
          },
        }))
      },
      deferDayItem: (id) => {
        const today = todayKey()
        const tomorrow = addDays(today, 1)
        set((s) => {
          const items = s.dayBoards[today]?.items || []
          const item = items.find((it) => it.id === id)
          if (!item) return s
          const newItem = {
            ...item,
            id: uid(),
            status: 'deferred',
            deferredTo: tomorrow,
            deferredFrom: today,
          }
          const rest = items.filter((it) => it.id !== id)
          const boards = ensureBoard({ ...s.dayBoards, [today]: { date: today, items: rest } }, tomorrow)
          return {
            dayBoards: {
              ...boards,
              [tomorrow]: { date: tomorrow, items: [...(boards[tomorrow]?.items || []), newItem] },
            },
          }
        })
      },
      rollDayItemForward: (id) => {
        const today = todayKey()
        const tomorrow = addDays(today, 1)
        set((s) => {
          const items = s.dayBoards[today]?.items || []
          const item = items.find((it) => it.id === id)
          if (!item) return s
          const newItem = { ...item, id: uid(), status: 'open', rolledFrom: today, reflection: null }
          const rest = items.filter((it) => it.id !== id)
          const boards = ensureBoard({ ...s.dayBoards, [today]: { date: today, items: rest } }, tomorrow)
          return {
            dayBoards: {
              ...boards,
              [tomorrow]: { date: tomorrow, items: [...(boards[tomorrow]?.items || []), newItem] },
            },
          }
        })
      },
      reflectDayItem: (id, text) => {
        const today = todayKey()
        set((s) => ({
          dayBoards: {
            ...s.dayBoards,
            [today]: {
              date: today,
              items: (s.dayBoards[today]?.items || []).map((it) =>
                it.id === id ? { ...it, status: 'dropped', reflection: text } : it
              ),
            },
          },
        }))
      },
      dropDayItem: (id) => {
        const today = todayKey()
        set((s) => ({
          dayBoards: {
            ...s.dayBoards,
            [today]: {
              date: today,
              items: (s.dayBoards[today]?.items || []).map((it) =>
                it.id === id ? { ...it, status: 'dropped' } : it
              ),
            },
          },
        }))
      },

      // ---------- engine nudge ----------
      setNudge: (nudge) => set({ nudge }),
      dismissNudge: () => set({ nudge: null, nudgeDismissedOn: todayKey() }),
    }),
    { name: 'threadboard-v1' }
  )
)
