import { useState } from 'react'
import { motion } from 'framer-motion'
import { useBoardStore } from '../store/boardStore'
import { suggestMonthlyIntentions } from '../lib/engine'
import { fmtShort, fmtLong } from '../lib/date'

const CONF_STATES = ['shaky', 'building', 'solid']

export default function MonthPanel() {
  const view = useBoardStore((s) => s.view)
  const skillAreas = useBoardStore((s) => s.skillAreas)
  const updateCheckpoint = useBoardStore((s) => s.updateCheckpoint)
  const setConfidence = useBoardStore((s) => s.setConfidence)
  const setView = useBoardStore((s) => s.setView)

  const skill = skillAreas.find((sa) => sa.id === view.skillAreaId)
  const checkpoint = skill?.checkpoints?.find((c) => c.id === view.checkpointId)

  const [editingIdx, setEditingIdx] = useState(null)
  const [draft, setDraft] = useState('')
  const [adding, setAdding] = useState('')

  if (!skill || !checkpoint) return null
  const conf = checkpoint.confidence || 'building'
  const suggestions = suggestMonthlyIntentions(checkpoint)

  const move = (idx, dir) => {
    const next = [...checkpoint.monthlyIntentions]
    const j = idx + dir
    if (j < 0 || j >= next.length) return
    ;[next[idx], next[j]] = [next[j], next[idx]]
    updateCheckpoint(skill.id, checkpoint.id, { monthlyIntentions: next })
  }

  const removeIntention = (idx) => {
    const next = checkpoint.monthlyIntentions.filter((_, i) => i !== idx)
    updateCheckpoint(skill.id, checkpoint.id, { monthlyIntentions: next })
  }

  const commitEdit = () => {
    if (editingIdx !== null && draft.trim()) {
      const next = [...checkpoint.monthlyIntentions]
      next[editingIdx] = draft.trim()
      updateCheckpoint(skill.id, checkpoint.id, { monthlyIntentions: next })
    }
    setEditingIdx(null)
    setDraft('')
  }

  const addIntention = () => {
    if (!adding.trim()) return
    updateCheckpoint(skill.id, checkpoint.id, {
      monthlyIntentions: [...checkpoint.monthlyIntentions, adding.trim()],
    })
    setAdding('')
  }

  const addSuggestion = (text) => {
    updateCheckpoint(skill.id, checkpoint.id, {
      monthlyIntentions: [...checkpoint.monthlyIntentions, text],
    })
  }

  return (
    <motion.div
      className="month-panel-wrap"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setView('year', skill.id)
      }}
    >
      <motion.div
        className="month-panel"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
      >
        <div className="mp-kicker">
          <span className="swatch" style={{ background: skill.color }} />
          {skill.label}
          <span style={{ marginLeft: 'auto', fontSize: 10 }}>month view</span>
        </div>
        <p className="mp-signal">{checkpoint.signal}</p>
        <div className="mp-meta">
          <span>{fmtLong(checkpoint.targetDate)}</span>
          <div className="mp-conf">
            {CONF_STATES.map((v) => (
              <button
                key={v}
                data-v={v}
                className={conf === v ? 'on' : ''}
                onClick={() => setConfidence(skill.id, checkpoint.id, v)}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <div className="mp-section-title">This month's intentions</div>
        <div className="mp-intentions">
          {checkpoint.monthlyIntentions.length === 0 && (
            <div className="mp-intention" style={{ color: 'var(--ink-faint)', fontStyle: 'italic' }}>
              Nothing set yet — write one direction for the month, or take a suggestion below.
            </div>
          )}
          {checkpoint.monthlyIntentions.map((intent, i) => (
            <div className="mp-intention" key={i}>
              <span className="grip">⋮⋮</span>
              {editingIdx === i ? (
                <input
                  className="field text editing"
                  autoFocus
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onBlur={commitEdit}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitEdit()
                    if (e.key === 'Escape') {
                      setEditingIdx(null)
                      setDraft('')
                    }
                  }}
                />
              ) : (
                <span
                  className="text"
                  onDoubleClick={() => {
                    setEditingIdx(i)
                    setDraft(intent)
                  }}
                >
                  {intent}
                </span>
              )}
              <span style={{ display: 'inline-flex', gap: 3 }}>
                <button className="icon-btn" title="move up" onClick={() => move(i, -1)}>
                  ↑
                </button>
                <button className="icon-btn" title="move down" onClick={() => move(i, 1)}>
                  ↓
                </button>
                <button className="icon-btn rm" title="remove" onClick={() => removeIntention(i)}>
                  ×
                </button>
              </span>
            </div>
          ))}
        </div>

        <div className="mp-add">
          <input
            className="field"
            placeholder="Add an intention…"
            value={adding}
            onChange={(e) => setAdding(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addIntention()}
          />
          <button className="btn primary" onClick={addIntention}>
            add
          </button>
        </div>

        <div className="mp-section-title">The engine suggests</div>
        <div className="mp-suggestions">
          {suggestions.map((s, i) => (
            <button
              key={i}
              className="mp-suggestion"
              onClick={() => addSuggestion(s)}
              title="Add to intentions"
            >
              {s}
            </button>
          ))}
        </div>

        {checkpoint.reflections?.length > 0 && (
          <>
            <div className="mp-section-title">Reflections</div>
            <div className="mp-reflections">
              {checkpoint.reflections.map((r, i) => (
                <div className="mp-reflection" key={i}>
                  <span className="when">{fmtShort(r.date)}</span>
                  {r.text}
                </div>
              ))}
            </div>
          </>
        )}

        <div className="mp-footer">
          <button className="btn ghost" onClick={() => setView('year', skill.id)}>
            ← back to the year
          </button>
          <button className="btn ghost" onClick={() => setView('orbit')}>
            back to the board
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
