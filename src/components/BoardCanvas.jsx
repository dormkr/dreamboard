import { useBoardStore } from '../store/boardStore'
import {
  CANVAS_W,
  CANVAS_H,
  VISION,
  skillPositions,
  visionThreadPath,
  checkpointCurve,
  checkpointPosition,
  curvePath,
} from '../lib/boardGeometry'
import { skillConfidence } from '../lib/engine'
import ThreadLine from './ThreadLine'
import VisionNode from './VisionNode'
import SkillNode from './SkillNode'
import CheckpointNode from './CheckpointNode'

// The one continuous space: vision at the top, skill threads fanning
// downward, checkpoint timelines plotted along each thread. The parent
// camera applies the transform; this content lives in canvas coordinates.
export default function BoardCanvas() {
  const skillAreas = useBoardStore((s) => s.skillAreas)
  const view = useBoardStore((s) => s.view)
  const level = view.level
  const positions = skillPositions(skillAreas.length)

  return (
    <>
      <svg className="thread-svg" width={CANVAS_W} height={CANVAS_H}>
        {skillAreas.map((sa, i) => {
          const sp = positions[i]
          const conf = skillConfidence(sa)
          const cpCount = Math.max(1, (sa.checkpoints || []).length)
          const curve = checkpointCurve(sp, cpCount)
          const isFocusedSkill = view.skillAreaId === sa.id
          const cpOpacity =
            level === 'day' ? 0 : isFocusedSkill ? 1 : level === 'year' ? 1 : 0.14

          return (
            <g key={sa.id}>
              {/* vision → skill area thread */}
              <ThreadLine
                d={visionThreadPath(sp)}
                color={sa.color}
                confidence={conf}
                delay={i * 0.12}
              />
              {/* the thread continues downward; checkpoints plot along it */}
              <g style={{ opacity: cpOpacity, transition: 'opacity 0.8s ease' }}>
                <path
                  d={curvePath(curve)}
                  fill="none"
                  stroke={sa.color}
                  strokeWidth={conf === 'shaky' ? 1.3 : 1.8}
                  strokeDasharray={conf === 'shaky' ? '1 7 4 5' : undefined}
                  strokeLinecap="round"
                />
                <path
                  d={curvePath(curve)}
                  fill="none"
                  stroke={sa.color}
                  strokeWidth={1}
                  opacity={0.3}
                  strokeLinecap="round"
                  strokeDasharray="1.5 13"
                  className="thread-breathe"
                />
                {/* pinned end of the thread */}
                <circle cx={curve.p3.x} cy={curve.p3.y} r={5} fill="#1b1815" stroke={sa.color} strokeWidth={1.6} />
                <circle cx={curve.p3.x} cy={curve.p3.y} r={1.6} fill={sa.color} />
              </g>
            </g>
          )
        })}
      </svg>

      <VisionNode level={level} />

      {skillAreas.map((sa, i) => (
        <SkillNode
          key={sa.id}
          skillArea={sa}
          index={i}
          count={skillAreas.length}
          level={level}
          pos={positions[i]}
          threadDelay={i * 0.12}
        />
      ))}

      {skillAreas.map((sa, i) => {
        const sp = positions[i]
        const cps = sa.checkpoints || []
        const cpCount = Math.max(1, cps.length)
        const curve = checkpointCurve(sp, cpCount)
        return cps.map((cp, ci) => (
          <CheckpointNode
            key={cp.id}
            checkpoint={cp}
            color={sa.color}
            pos={checkpointPosition(curve, ci, cpCount)}
            level={level}
            skillAreaId={sa.id}
            isFocused={view.checkpointId === cp.id}
          />
        ))
      })}

      {skillAreas.length === 0 && level !== 'day' && (
        <div className="board-empty">
          <div className="big">The board is waiting for its first thread.</div>
          <div>Add a skill area to begin the map.</div>
        </div>
      )}
    </>
  )
}

