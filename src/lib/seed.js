// First-run seed data. The vision and skill threads come pre-strung so the
// board feels alive the moment it opens; today's daily board is left blank —
// the morning ritual starts empty by design.

import { uid } from './id'
import { addDays, todayKey } from './date'
import { threadColor } from './colors'

const d = (months, days = 0) => addDays(todayKey(), Math.round(months * 30.44) + days)

export function seedData() {
  const today = todayKey()
  return {
    vision: {
      id: uid(),
      label: 'The designer I want to be by 2027',
      description:
        'Someone who drafts original garments from their own blocks, runs a small independent studio, and has the energy to sustain it. Confident, deliberate, unhurried.',
      createdAt: today,
    },
    skillAreas: [
      {
        id: uid(),
        label: 'Pattern Making',
        color: threadColor(0),
        checkpoints: [
          {
            id: uid(),
            signal: 'I can draft a bodice block without referencing a guide',
            targetDate: d(2),
            confidence: 'building',
            monthlyIntentions: [
              'Spend most time this month on draping fundamentals',
              'Sketch one block variation every weekend',
              'Keep a corrections log after every toile',
            ],
            reflections: [],
          },
          {
            id: uid(),
            signal: 'I can draft a full trouser block with a clean crotch curve',
            targetDate: d(5),
            confidence: 'shaky',
            monthlyIntentions: [],
            reflections: [],
          },
          {
            id: uid(),
            signal: 'A friend wears a garment made from my own blocks, unprompted',
            targetDate: d(8),
            confidence: 'building',
            monthlyIntentions: [],
            reflections: [
              {
                id: uid(),
                date: addDays(today, -11),
                text: 'Kept second-guessing the seam allowance and stalled. The next session needs to just start cutting.',
              },
            ],
          },
        ],
      },
      {
        id: uid(),
        label: 'Business Acumen',
        color: threadColor(1),
        checkpoints: [
          {
            id: uid(),
            signal: 'I know my cost per garment to the cent',
            targetDate: d(2),
            confidence: 'building',
            monthlyIntentions: [],
            reflections: [],
          },
          {
            id: uid(),
            signal: 'I have published a pricing page for a first product',
            targetDate: d(6),
            confidence: 'shaky',
            monthlyIntentions: [],
            reflections: [],
          },
          {
            id: uid(),
            signal: 'First sale from a stranger',
            targetDate: d(10),
            confidence: 'shaky',
            monthlyIntentions: [],
            reflections: [],
          },
        ],
      },
      {
        id: uid(),
        label: 'Physical Health',
        color: threadColor(2),
        checkpoints: [
          {
            id: uid(),
            signal: 'Three deliberate sessions a week for a full month',
            targetDate: d(1.5),
            confidence: 'building',
            monthlyIntentions: [],
            reflections: [],
          },
          {
            id: uid(),
            signal: 'I can run 5k without stopping',
            targetDate: d(4),
            confidence: 'shaky',
            monthlyIntentions: [],
            reflections: [],
          },
          {
            id: uid(),
            signal: 'Resting heart rate down 5 bpm from baseline',
            targetDate: d(7),
            confidence: 'building',
            monthlyIntentions: [],
            reflections: [],
          },
        ],
      },
    ],
    dayBoards: {
      [addDays(today, -1)]: {
        date: addDays(today, -1),
        items: [
          { id: uid(), text: 'Bodice toile — fitting notes', status: 'done', skillAreaId: null, deferredTo: null, reflection: null },
          { id: uid(), text: 'Evening walk, 40 minutes', status: 'done', skillAreaId: null, deferredTo: null, reflection: null },
        ],
      },
      [addDays(today, -3)]: {
        date: addDays(today, -3),
        items: [
          { id: uid(), text: 'Strength session — legs', status: 'done', skillAreaId: null, deferredTo: null, reflection: null },
        ],
      },
      [addDays(today, -9)]: {
        date: addDays(today, -9),
        items: [
          { id: uid(), text: 'Draft skirt block from scratch', status: 'done', skillAreaId: null, deferredTo: null, reflection: null },
        ],
      },
    },
  }
}
