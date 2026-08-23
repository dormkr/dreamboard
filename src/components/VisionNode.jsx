import { useBoardStore } from '../store/boardStore'
import { useUiStore } from '../store/uiStore'
import { VISION } from '../lib/boardGeometry'

export default function VisionNode({ level }) {
  const vision = useBoardStore((s) => s.vision)
  const openEditVision = useUiStore((s) => s.openEditVision)
  if (!vision) return null

  return (
    <div
      className="vision-node"
      style={{ left: VISION.x, top: VISION.y, opacity: level === 'day' ? 0 : 1 }}
    >
      <div className="vision-orb">
        <div className="core" />
      </div>
      <div className="vision-label">{vision.label}</div>
      {vision.description && <div className="vision-desc">{vision.description}</div>}
      <button
        className="vision-edit"
        onClick={(e) => {
          e.stopPropagation()
          openEditVision()
        }}
      >
        edit vision
      </button>
    </div>
  )
}
