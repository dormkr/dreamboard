import { useEffect } from 'react'
import { useBoardStore } from '../store/boardStore'
import { skillConfidence } from '../lib/engine'
import { fmtShort } from '../lib/date'

export default function SkillNode({ skillArea, index, count, level, pos, threadDelay }) {
  const setView = useBoardStore((s) => s.setView)
  const highlightSkillId = useBoardStore((s) => s.highlightSkillId)
  const conf = skillConfidence(skillArea)
  const cpCount = (skillArea.checkpoints || []).length

  useEffect(() => {
    if (highlightSkillId !== skillArea.id) return
    const t = setTimeout(() => useBoardStore.getState().clearHighlight(), 4500)
    return () => clearTimeout(t)
  }, [highlightSkillId, skillArea.id])

  const visible = level === 'orbit' || level === 'year'
  const opacity = level === 'day' ? 0 : visible ? 1 : 0.35
  const nextDate = [...(skillArea.checkpoints || [])]
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate))
    .map((c) => c.targetDate)
    .find((d) => d >= new Date().toISOString().slice(0, 10))

  return (
    <div
      className={`skill-node${highlightSkillId === skillArea.id ? ' highlight' : ''}`}
      style={{ left: pos.x, top: pos.y, opacity }}
      onClick={(e) => {
        e.stopPropagation()
        setView('year', skillArea.id)
      }}
    >
      <div
        className={`skill-pin ${conf}`}
        style={{ borderColor: skillArea.color, color: skillArea.color }}
      >
        <div className="dot" />
      </div>
      <div className="skill-label">{skillArea.label}</div>
      <div className="skill-meta">
        {cpCount} checkpoint{cpCount === 1 ? '' : 's'}
        {nextDate ? ` · ${fmtShort(nextDate)}` : ''}
      </div>
    </div>
  )
}
