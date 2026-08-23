import { motion } from 'framer-motion'
import { useBoardStore } from '../store/boardStore'
import { useWindowSize } from '../hooks/useWindowSize'
import { cameraFor, CANVAS_W, CANVAS_H } from '../lib/boardGeometry'
import BoardCanvas from './BoardCanvas'
import MonthPanel from './MonthPanel'

// The camera. The whole board world lives inside one transformed div;
// changing zoom level animates scale + translate. No pages, no navigation —
// just altitude.
export default function CameraStage() {
  const { w, h } = useWindowSize()
  const view = useBoardStore((s) => s.view)
  const skillAreas = useBoardStore((s) => s.skillAreas)
  const goBack = useBoardStore((s) => s.goBack)

  const cam = cameraFor(view, w, h, skillAreas)
  const inDay = view.level === 'day'

  return (
    <div
      className="stage"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'radial-gradient(ellipse 80% 60% at 50% 30%, #26211b, #1b1815 75%)',
        overflow: 'hidden',
      }}
      onClick={inDay ? undefined : () => goBack()}
    >
      <motion.div
        className="canvas-world"
        style={{ width: CANVAS_W, height: CANVAS_H }}
        initial={{ x: cam.x, y: cam.y, scale: cam.scale, opacity: 0 }}
        animate={{ x: cam.x, y: cam.y, scale: cam.scale, opacity: inDay ? 0 : 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <BoardCanvas />
      </motion.div>

      {view.level === 'month' && <MonthPanel />}
    </div>
  )
}
