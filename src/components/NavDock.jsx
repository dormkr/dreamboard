import { useBoardStore } from '../store/boardStore'
import { useUiStore } from '../store/uiStore'

const OrbitIcon = () => (
  <svg viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="2.5" />
    <circle cx="12" cy="12" r="6.5" />
    <circle cx="12" cy="12" r="10" />
  </svg>
)
const YearIcon = () => (
  <svg viewBox="0 0 24 24">
    <path d="M12 21 C 7 16, 4 13, 4 9 A 8 8 0 0 1 20 9 C 20 13, 17 16, 12 21 Z" />
    <path d="M12 13 L 12 9" />
  </svg>
)
const MonthIcon = () => (
  <svg viewBox="0 0 24 24">
    <path d="M20 13.5 A 8 8 0 1 1 10.5 4 A 6.5 6.5 0 0 0 20 13.5 Z" />
  </svg>
)
const DayIcon = () => (
  <svg viewBox="0 0 24 24">
    <path d="M6 3 H18 V21 H6 Z" />
    <path d="M9 7 H15" />
    <path d="M9 11 H15" />
    <path d="M9 15 H13" />
  </svg>
)
const PlusIcon = () => (
  <svg viewBox="0 0 24 24">
    <path d="M12 5 V19 M5 12 H19" />
  </svg>
)
const PenIcon = () => (
  <svg viewBox="0 0 24 24">
    <path d="M4 20 L5 15 L16 4 L20 8 L9 19 Z" />
    <path d="M14 6 L18 10" />
  </svg>
)

export default function NavDock() {
  const view = useBoardStore((s) => s.view)
  const setView = useBoardStore((s) => s.setView)
  const openAddSkill = useUiStore((s) => s.openAddSkill)
  const openEditVision = useUiStore((s) => s.openEditVision)

  const level = view.level

  const buttons = [
    { id: 'orbit', label: 'orbit', icon: <OrbitIcon />, onClick: () => setView('orbit') },
    {
      id: 'year',
      label: 'year',
      icon: <YearIcon />,
      onClick: () => view.skillAreaId && setView('year', view.skillAreaId),
      disabled: !view.skillAreaId,
    },
    {
      id: 'month',
      label: 'month',
      icon: <MonthIcon />,
      onClick: () => view.skillAreaId && setView('month', view.skillAreaId, view.checkpointId),
      disabled: !view.skillAreaId,
    },
    { id: 'day', label: 'day', icon: <DayIcon />, onClick: () => setView('day') },
  ]

  return (
    <div className="nav-dock">
      {buttons.map((b) => (
        <button
          key={b.id}
          className={level === b.id ? 'active' : ''}
          disabled={b.disabled}
          onClick={b.onClick}
          title={b.label}
        >
          {b.icon}
          {b.label}
        </button>
      ))}
      <div className="sep" />
      <button className="action" title="add a skill thread" onClick={openAddSkill}>
        <PlusIcon />
      </button>
      <button className="action" title="edit vision" onClick={openEditVision}>
        <PenIcon />
      </button>
    </div>
  )
}
