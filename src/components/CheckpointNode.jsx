import { useBoardStore } from '../store/boardStore'
import { fmtShort } from '../lib/date'

const CONF_STATES = ['shaky', 'building', 'solid']

export default function CheckpointNode({ checkpoint, color, pos, level, skillAreaId, isFocused }) {
  const setView = useBoardStore((s) => s.setView)
  const setConfidence = useBoardStore((s) => s.setConfidence)
  const conf = checkpoint.confidence || 'building'
  const reflections = checkpoint.reflections || []

  const opacity =
    level === 'year' ? 1 : level === 'month' ? (isFocused ? 1 : 0.28) : 0
  const pointerEvents = opacity > 0.5 ? 'auto' : 'none'
  const isFocusedCp = level === 'month' && isFocused

  return (
    <div
      className="checkpoint-node"
      style={{ left: pos.x, top: pos.y, opacity, pointerEvents }}
      onClick={(e) => {
        e.stopPropagation()
        setView('month', skillAreaId, checkpoint.id)
      }}
    >
      <div
        className={`cp-dot ${conf}`}
        style={{ borderColor: color, transform: isFocusedCp ? 'translate(-50%,-50%) scale(1.5)' : undefined }}
        title={reflections.length ? `${reflections.length} reflection${reflections.length > 1 ? 's' : ''}` : undefined}
      />
      <div className="cp-card">
        <p className="cp-signal">{checkpoint.signal}</p>
        <div className="cp-date">{fmtShort(checkpoint.targetDate)}</div>
        {reflections.length > 0 && (
          <div className="cp-reflections" title={reflections.map((r) => r.text).join('\n')}>
            <span className="dots">
              {reflections.slice(0, 5).map((r, i) => (
                <span key={i} />
              ))}
            </span>
            <span style={{ fontSize: 9, letterSpacing: '0.08em' }}>REFLECTED</span>
          </div>
        )}
        <div className="cp-conf" onClick={(e) => e.stopPropagation()}>
          {CONF_STATES.map((v) => (
            <button
              key={v}
              data-v={v}
              className={conf === v ? 'on' : ''}
              onClick={() => setConfidence(skillAreaId, checkpoint.id, v)}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
