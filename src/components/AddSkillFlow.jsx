import { useState } from 'react'
import { useBoardStore } from '../store/boardStore'
import { useUiStore } from '../store/uiStore'
import { THREAD_PALETTE, threadColor } from '../lib/colors'
import { suggestCheckpoints } from '../lib/engine'
import { addMonths, todayKey } from '../lib/date'
import Modal from './Modal'

const defaultDate = () => addMonths(todayKey(), 2)

// Adding a skill area. The user is asked whether they know how the
// skill breaks down into stages, or want a starting point. Both paths
// produce identical data; the engine treats them the same downstream.
export default function AddSkillFlow() {
  const open = useUiStore((s) => s.addSkillOpen)
  const close = useUiStore((s) => s.closeAddSkill)
  const skillAreas = useBoardStore((s) => s.skillAreas)
  const addSkillArea = useBoardStore((s) => s.addSkillArea)
  const setView = useBoardStore((s) => s.setView)

  const [step, setStep] = useState('name')
  const [name, setName] = useState('')
  const [color, setColor] = useState(threadColor(skillAreas.length))
  const [rows, setRows] = useState([{ signal: '', targetDate: defaultDate() }])
  const [loading, setLoading] = useState(false)

  const reset = () => {
    setStep('name')
    setName('')
    setColor(threadColor(skillAreas.length))
    setRows([{ signal: '', targetDate: defaultDate() }])
    setLoading(false)
  }

  const closeFlow = () => {
    reset()
    close()
  }

  const setRow = (i, patch) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)))

  const moveRow = (i, dir) => {
    const j = i + dir
    if (j < 0 || j >= rows.length) return
    setRows((rs) => {
      const next = [...rs]
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })
  }

  const choosePathB = () => {
    setLoading(true)
    setStep('draft')
    // A short pause — the engine "thinks". Everything it returns is a
    // fully editable draft.
    setTimeout(() => {
      setRows(suggestCheckpoints(name.trim() || 'this skill'))
      setLoading(false)
    }, 900)
  }

  const choosePathA = () => {
    setRows([{ signal: '', targetDate: defaultDate() }])
    setStep('draft')
  }

  const confirm = () => {
    const clean = rows
      .map((r) => ({ signal: r.signal.trim(), targetDate: r.targetDate }))
      .filter((r) => r.signal && r.targetDate)
    if (!name.trim() || clean.length === 0) return
    const id = addSkillArea({ label: name.trim(), color, checkpoints: clean })
    closeFlow()
    setView('year', id)
  }

  const valid = name.trim() && rows.filter((r) => r.signal.trim()).length > 0

  return (
    <Modal open={open} onClose={closeFlow}>
      {step === 'name' && (
        <>
          <h2 className="modal-title">Add a skill thread</h2>
          <div className="modal-sub">A broad domain of growth — pattern making, business acumen, physical health.</div>
          <div className="modal-row">
            <label>Name</label>
            <input
              className="field"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Pattern Making"
              onKeyDown={(e) => e.key === 'Enter' && name.trim() && setStep('path')}
            />
          </div>
          <div className="modal-sub" style={{ marginBottom: 8 }}>
            Thread color
          </div>
          <div className="skill-color-row">
            {THREAD_PALETTE.map((c) => (
              <span
                key={c}
                className={`swatch${color === c ? ' on' : ''}`}
                style={{ background: c }}
                onClick={() => setColor(c)}
              />
            ))}
          </div>
          <div className="modal-actions">
            <button className="btn ghost" onClick={closeFlow}>
              cancel
            </button>
            <button className="btn primary" disabled={!name.trim()} onClick={() => setStep('path')}>
              continue
            </button>
          </div>
        </>
      )}

      {step === 'path' && (
        <>
          <h2 className="modal-title">How will {name.trim()} unfold?</h2>
          <div className="modal-sub">
            Do you know how this skill breaks down into stages, or would you like a starting point?
          </div>
          <div className="choice-grid">
            <div className="choice-card" onClick={choosePathA}>
              <div className="t">I know the stages</div>
              <div className="d">
                You type each checkpoint signal and a rough target date. Captured exactly as you mean it.
              </div>
            </div>
            <div className="choice-card" onClick={choosePathB}>
              <div className="t">Suggest a breakdown</div>
              <div className="d">
                The engine proposes 4–6 checkpoints. You keep what fits — edit, reorder, delete before confirming.
              </div>
            </div>
          </div>
          <div className="modal-actions">
            <button className="btn ghost" onClick={() => setStep('name')}>
              back
            </button>
          </div>
        </>
      )}

      {step === 'draft' && (
        <>
          <h2 className="modal-title">{name.trim()} — checkpoint timeline</h2>
          <div className="modal-sub">
            Signals are observable outcomes — how you'll know you've reached them. Everything here is yours to shape.
          </div>
          {loading ? (
            <div className="suggest-loading">
              <span className="throbber" />
              the engine is working out a breakdown…
            </div>
          ) : (
            rows.map((r, i) => (
              <div className="cp-edit-row" key={i}>
                <input
                  className="field signal"
                  placeholder={`Checkpoint signal ${i + 1} — e.g. "I can …"`}
                  value={r.signal}
                  onChange={(e) => setRow(i, { signal: e.target.value })}
                />
                <input
                  className="field date"
                  type="date"
                  value={r.targetDate}
                  onChange={(e) => setRow(i, { targetDate: e.target.value })}
                />
                <span style={{ display: 'inline-flex', gap: 2 }}>
                  <button className="icon-btn" title="move up" onClick={() => moveRow(i, -1)}>
                    ↑
                  </button>
                  <button className="icon-btn" title="move down" onClick={() => moveRow(i, 1)}>
                    ↓
                  </button>
                  <button
                    className="icon-btn rm"
                    title="remove"
                    onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))}
                  >
                    ×
                  </button>
                </span>
              </div>
            ))
          )}
          {!loading && (
            <button
              className="btn ghost"
              onClick={() => setRows((rs) => [...rs, { signal: '', targetDate: defaultDate() }])}
            >
              + add checkpoint
            </button>
          )}
          <div className="modal-actions">
            <button className="btn ghost" onClick={() => setStep('path')}>
              back
            </button>
            <button className="btn primary" disabled={!valid} onClick={confirm}>
              string the thread
            </button>
          </div>
        </>
      )}
    </Modal>
  )
}
