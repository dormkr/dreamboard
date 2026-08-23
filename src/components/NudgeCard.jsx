import { motion, AnimatePresence } from 'framer-motion'
import { useBoardStore } from '../store/boardStore'
import { shorten } from '../lib/engine'

// The engine surfaces exactly one nudge — never more. Attach it,
// dismiss it, or let it sit. That is the whole interaction.
export default function NudgeCard() {
  const nudge = useBoardStore((s) => s.nudge)
  const skillAreas = useBoardStore((s) => s.skillAreas)
  const addDayItem = useBoardStore((s) => s.addDayItem)
  const dismissNudge = useBoardStore((s) => s.dismissNudge)

  if (!nudge) return null
  const skill = skillAreas.find((sa) => sa.id === nudge.skillAreaId)
  const color = skill?.color || '#cf9f5e'

  const attach = () => {
    const text =
      nudge.type === 'proximity'
        ? `Make time for: ${shorten(nudge.reason.replace(/^"|" lands.*$/g, ''), 40)}`
        : `One small thing for ${skill?.label || 'a thread'}`
    addDayItem(text, skill?.id || null)
    dismissNudge()
  }

  return (
    <AnimatePresence>
      {nudge && (
        <motion.div
          className="nudge-wrap"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 40 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
        >
          <div className="nudge" style={{ '--nudge-color': color }}>
            <div className="nudge-kicker">
              <span className="dot" />
              the engine notices
            </div>
            <p>{nudge.reason}</p>
            <div className="nudge-actions">
              <button className="btn primary" onClick={attach}>
                add to board
              </button>
              <button className="btn ghost" onClick={dismissNudge}>
                dismiss
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
