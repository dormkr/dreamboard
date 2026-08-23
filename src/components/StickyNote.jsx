import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useBoardStore } from '../store/boardStore'
import { paperTone, seededFloat } from '../lib/colors'

// A single pinned note on the daily board. Paper, slightly rotated,
// able to be completed, edited, deferred, discarded, and threaded.
export default function StickyNote({ item, index }) {
  const skillAreas = useBoardStore((s) => s.skillAreas)
  const toggleDone = useBoardStore((s) => s.toggleDayItemDone)
  const updateItem = useBoardStore((s) => s.updateDayItem)
  const removeItem = useBoardStore((s) => s.removeDayItem)
  const deferItem = useBoardStore((s) => s.deferDayItem)

  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(item.text)
  const [popOpen, setPopOpen] = useState(false)
  const noteRef = useRef(null)

  const seed = seededFloat(item.id)
  const rot = ((seed - 0.5) * 7).toFixed(2)
  const x = 2 + seed * 84
  const y = 1 + ((seededFloat(item.id + 'y') * 100) % 90)
  const tone = paperTone(Math.floor(seed * 7))

  const done = item.status === 'done'
  const skill = item.skillAreaId ? skillAreas.find((sa) => sa.id === item.skillAreaId) : null

  const commitEdit = () => {
    if (draft.trim()) updateItem(item.id, { text: draft.trim() })
    setEditing(false)
  }

  return (
    <motion.div
      ref={noteRef}
      className={`note${done ? ' done' : ''}`}
      style={{ left: `${x}%`, top: `${y}%`, transform: `rotate(${rot}deg)`, background: tone }}
      initial={{ opacity: 0, scale: 0.4, y: -420, rotate: rot }}
      animate={{ opacity: 1, scale: 1, y: 0, rotate: rot }}
      exit={{ opacity: 0, scale: 0.6, y: -60, transition: { duration: 0.28 } }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: Math.min(index * 0.09, 1.2) }}
    >
      <button
        className="note-check"
        title={done ? 'reopen' : 'complete'}
        onClick={(e) => {
          e.stopPropagation()
          toggleDone(item.id)
        }}
      >
        {done && (
          <svg viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M1 5.2 L3.6 7.8 L9 2.4" />
          </svg>
        )}
      </button>

      <div className="note-actions">
        <button
          className={`pin${skill ? ' on' : ''}`}
          title="attach to a thread"
          onClick={(e) => {
            e.stopPropagation()
            setPopOpen((v) => !v)
          }}
        >
          ⚇
        </button>
        <button title="defer to tomorrow" onClick={(e) => { e.stopPropagation(); deferItem(item.id) }}>
          →
        </button>
        <button title="discard" onClick={(e) => { e.stopPropagation(); removeItem(item.id) }}>
          ×
        </button>
      </div>

      {popOpen && (
        <div className="thread-pop" onClick={(e) => e.stopPropagation()}>
          <div className="tp-title">Attach a thread</div>
          {skillAreas.map((sa) => (
            <button
              key={sa.id}
              onClick={() => {
                updateItem(item.id, { skillAreaId: sa.id })
                setPopOpen(false)
              }}
            >
              <span className="tp-dot" style={{ background: sa.color }} />
              {sa.label}
            </button>
          ))}
          <button className="clear" onClick={() => { updateItem(item.id, { skillAreaId: null }); setPopOpen(false) }}>
            clear thread
          </button>
        </div>
      )}

      <div className="note-text" onDoubleClick={(e) => { e.stopPropagation(); setEditing(true); setDraft(item.text) }}>
        {editing ? (
          <textarea
            autoFocus
            rows={Math.max(2, Math.ceil(item.text.length / 30))}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) commitEdit()
              if (e.key === 'Escape') { setEditing(false); setDraft(item.text) }
            }}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          item.text
        )}
      </div>

      {done && (
        <svg className="strike" viewBox="0 0 100 12" preserveAspectRatio="none" style={{ height: 10 }}>
          <motion.path
            d="M1 8 C 20 4, 35 10, 50 7 S 80 4, 99 8"
            fill="none"
            stroke="rgba(70,50,20,0.75)"
            strokeWidth="1.6"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          />
        </svg>
      )}

      {item.status === 'deferred' && <div className="note-fold" title="deferred" />}
      {item.status === 'dropped' && item.reflection && <div className="note-reflect-mark" title="reflected on" />}

      {skill && (
        <div className="note-tag">
          <svg viewBox="0 0 26 7" fill="none">
            <path d="M1 3.5 C 8 1, 18 6, 25 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
          <span className="tag-dot" style={{ background: skill.color }} />
          {skill.label}
        </div>
      )}
    </motion.div>
  )
}
