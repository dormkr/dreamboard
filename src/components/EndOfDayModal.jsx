import { useState } from 'react'
import { useBoardStore } from '../store/boardStore'
import { useUiStore } from '../store/uiStore'
import { todayKey } from '../lib/date'
import Modal from './Modal'

// End of day: a gentle review. Incomplete items are shown grouped.
// The user decides for each: roll forward, drop, or reflect.
export default function EndOfDayModal() {
  const open = useUiStore((s) => s.endOfDayOpen)
  const close = useUiStore((s) => s.closeEndOfDay)
  const dayBoards = useBoardStore((s) => s.dayBoards)
  const skillAreas = useBoardStore((s) => s.skillAreas)
  const roll = useBoardStore((s) => s.rollDayItemForward)
  const drop = useBoardStore((s) => s.dropDayItem)
  const reflect = useBoardStore((s) => s.reflectDayItem)

  const [reflectFor, setReflectFor] = useState(null)
  const [reflectText, setReflectText] = useState('')

  const today = todayKey()
  const board = dayBoards[today]
  const openItems = (board?.items || []).filter((i) => i.status === 'open')
  const total = (board?.items || []).length
  const done = (board?.items || []).filter((i) => i.status === 'done').length

  const labelFor = (item) => {
    const sa = skillAreas.find((s) => s.id === item.skillAreaId)
    return sa ? sa.label : null
  }

  const saveReflect = (item) => {
    if (reflectText.trim()) reflect(item.id, reflectText.trim())
    setReflectFor(null)
    setReflectText('')
  }

  return (
    <Modal open={open} onClose={close}>
      <h2 className="modal-title">Closing out the day</h2>
      <div className="modal-sub">
        {today} — {done} of {total} done.
      </div>
      <div className="eod-summary">
        {openItems.length === 0
          ? 'Nothing left unfinished. Let it settle.'
          : `${openItems.length} item${openItems.length === 1 ? '' : 's'} left on the board. Roll them forward, drop them quietly, or leave a note about why they didn't happen — reflections stay in the threads as texture.`}
      </div>

      {openItems.length === 0 ? (
        <div className="eod-empty">Board settled.</div>
      ) : (
        openItems.map((item) => (
          <div className={`eod-row${reflectFor === item.id ? ' reflect-open' : ''}`} key={item.id}>
            <div className="txt">
              {item.text}
              {labelFor(item) && <span className="tagged">thread: {labelFor(item)}</span>}
            </div>
            {reflectFor === item.id ? (
              <div className="reflect-box">
                <textarea
                  className="field"
                  rows={3}
                  autoFocus
                  placeholder="Why didn't it happen? No judgement — just the truth."
                  value={reflectText}
                  onChange={(e) => setReflectText(e.target.value)}
                />
                <div className="modal-actions" style={{ marginTop: 8 }}>
                  <button className="btn ghost" onClick={() => setReflectFor(null)}>
                    cancel
                  </button>
                  <button className="btn primary" onClick={() => saveReflect(item)}>
                    save reflection
                  </button>
                </div>
              </div>
            ) : (
              <div className="acts">
                <button className="btn" onClick={() => roll(item.id)}>
                  → roll forward
                </button>
                <button
                  className="btn"
                  onClick={() => {
                    setReflectFor(item.id)
                    setReflectText('')
                  }}
                >
                  ✎ reflect
                </button>
                <button className="btn ghost" onClick={() => drop(item.id)}>
                  drop
                </button>
              </div>
            )}
          </div>
        ))
      )}

      <div className="modal-actions">
        <button className="btn" onClick={close}>
          back to the desk
        </button>
      </div>
    </Modal>
  )
}
