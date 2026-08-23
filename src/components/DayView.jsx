import { useEffect, useMemo, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useBoardStore } from '../store/boardStore'
import { useUiStore } from '../store/uiStore'
import { computeNudge } from '../lib/engine'
import { todayKey, fmtLong, greeting } from '../lib/date'
import { hexMix } from '../lib/colors'
import MorningInput from './MorningInput'
import StickyNote from './StickyNote'
import NudgeCard from './NudgeCard'
import EndOfDayModal from './EndOfDayModal'

// The daily desk. Its own surface, its own light.
// As items are struck through, the desk warms and lightens.
export default function DayView() {
  const view = useBoardStore((s) => s.view)
  const dayBoards = useBoardStore((s) => s.dayBoards)
  const skillAreas = useBoardStore((s) => s.skillAreas)
  const nudge = useBoardStore((s) => s.nudge)
  const nudgeDismissedOn = useBoardStore((s) => s.nudgeDismissedOn)
  const setNudge = useBoardStore((s) => s.setNudge)
  const openEndOfDay = useUiStore((s) => s.openEndOfDay)

  const today = todayKey()
  const items = dayBoards[today]?.items || []
  const open = items.filter((i) => i.status === 'open')
  const done = items.filter((i) => i.status === 'done')
  const shown = items.filter((i) => i.status === 'open' || i.status === 'done')
  const total = items.length
  const warmth = total ? done.length / total : 0
  const settled = total > 0 && open.length === 0 && done.length === total
  const isDayView = view.level === 'day'
  const isEmpty = total === 0

  const deskColor = useMemo(() => hexMix('#4f4635', '#77694d', warmth), [warmth])

  // The engine checks quietly, once the morning dump is placed.
  const checked = useRef(null)
  useEffect(() => {
    if (!isDayView) return
    if (checked.current === today) return
    if (items.length === 0) return
    if (nudgeDismissedOn === today) return
    checked.current = today
    const result = computeNudge(skillAreas, dayBoards, today)
    if (result) setNudge(result)
  }, [isDayView, items.length, today, nudgeDismissedOn, skillAreas, dayBoards, setNudge])

  // Suggest a close-out after 21:00 if anything is still open.
  const hour = new Date().getHours()
  const suggestEod = hour >= 21 && open.length > 0

  return (
    <motion.div
      className="day-view"
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: isDayView ? 1 : 0, scale: isDayView ? 1 : 0.94 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      style={{ pointerEvents: isDayView ? 'auto' : 'none', visibility: isDayView ? 'visible' : 'hidden' }}
    >
      <div className="desk-bg" style={{ background: deskColor }} />

      <div className="day-head">
        <span className="date">{fmtLong(today)}</span>
        <span className="greet">{greeting()}</span>
        {settled ? (
          <span className="settled">board settled</span>
        ) : (
          <span className="tally">
            {done.length} / {total} struck through
          </span>
        )}
      </div>

      <MorningInput isEmpty={isEmpty} active={isDayView} />

      <div className="notes-field">
        <AnimatePresence>
          {shown.map((item, i) => (
            <StickyNote key={item.id} item={item} index={i} />
          ))}
        </AnimatePresence>
      </div>

      <NudgeCard />

      <button className={`eod-toggle${suggestEod ? ' pulse' : ''}`} onClick={openEndOfDay}>
        {suggestEod ? 'close out the day' : 'end of day'}
      </button>

      <EndOfDayModal />
    </motion.div>
  )
}
