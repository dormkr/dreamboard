import { useBoardStore } from '../store/boardStore'

// A quiet trail showing where you are in the world.
export default function Breadcrumb() {
  const view = useBoardStore((s) => s.view)
  const skillAreas = useBoardStore((s) => s.skillAreas)
  const setView = useBoardStore((s) => s.setView)

  const skill = skillAreas.find((sa) => sa.id === view.skillAreaId)
  const checkpoint = skill?.checkpoints?.find((c) => c.id === view.checkpointId)

  const crumb = (label, onClick, current) => (
    <span
      className={`crumb${current ? ' current' : ''}`}
      onClick={onClick}
      title={label}
    >
      {label}
    </span>
  )

  return (
    <div className="breadcrumb">
      {crumb('Orbit', () => setView('orbit'), view.level === 'orbit')}
      {skill && (
        <>
          <span className="slash">›</span>
          {crumb(skill.label, () => setView('year', skill.id), view.level === 'year')}
        </>
      )}
      {checkpoint && (
        <>
          <span className="slash">›</span>
          {crumb(checkpoint.signal, () => setView('month', skill.id, checkpoint.id), true)}
        </>
      )}
    </div>
  )
}
