// ============================================================
// Board geometry — the one continuous space.
//
// Everything on the board (vision, skill nodes, checkpoint
// timelines) lives in a single 2400×1600 coordinate world. The
// camera scales and translates over it; zooming is a transform,
// never a navigation.
// ============================================================

export const CANVAS_W = 2400
export const CANVAS_H = 1600
export const VISION = { x: 1200, y: 190 }

export function cubicPoint(p0, p1, p2, p3, t) {
  const u = 1 - t
  const x = u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x
  const y = u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y
  return { x, y }
}

// Skill nodes fan out beneath the vision node.
export function skillPositions(count) {
  const arr = []
  for (let i = 0; i < count; i++) {
    const half = count <= 1 ? 0 : Math.min(0.55, (count - 1) * 0.16)
    const t = count <= 1 ? 0 : (i / (count - 1)) * 2 - 1 // -1..1
    const a = t * half
    const r = 400
    arr.push({
      x: VISION.x + Math.sin(a) * r,
      y: VISION.y + Math.cos(a) * r * 0.92,
    })
  }
  return arr
}

// The thread from the vision node down to a skill area — a soft droop.
export function visionThreadPath(skillPos) {
  const dx = skillPos.x - VISION.x
  return `M ${VISION.x} ${VISION.y} C ${VISION.x + dx * 0.4} ${VISION.y + 90}, ${
    skillPos.x - dx * 0.4
  } ${skillPos.y - 90}, ${skillPos.x} ${skillPos.y}`
}

// The thread that continues below a skill area, where checkpoints plot.
// A cubic bezier with a lateral sway; nodes sit exactly on it.
export function checkpointCurve(skillPos, cpCount) {
  const endY = CANVAS_H - 320
  const dir = (skillPos.x >= VISION.x ? 1 : -1) * (cpCount % 2 ? 1 : -1)
  const p0 = skillPos
  const p1 = { x: skillPos.x + dir * 130, y: skillPos.y + 170 }
  const p2 = { x: skillPos.x + dir * 330, y: endY - 210 }
  const p3 = { x: skillPos.x + dir * 50, y: endY }
  return { p0, p1, p2, p3, dir }
}

export function checkpointPosition(curve, i, count) {
  const t = count <= 1 ? 0.55 : 0.32 + (i / (count - 1)) * 0.62
  return cubicPoint(curve.p0, curve.p1, curve.p2, curve.p3, Math.min(1, Math.max(0, t)))
}

export function curvePath(curve, samples = 40) {
  let d = `M ${curve.p0.x} ${curve.p0.y}`
  for (let i = 1; i <= samples; i++) {
    const p = cubicPoint(curve.p0, curve.p1, curve.p2, curve.p3, i / samples)
    d += ` L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`
  }
  return d
}

// ---------- camera ----------

export function cameraFor(view, w, h, skillAreas) {
  const level = view.level
  if (level === 'day') return { scale: 1, x: 0, y: 0 }

  if (level === 'orbit') {
    const scale = Math.min(w / 2050, h / 900)
    const cx = VISION.x
    const cy = 500
    return { scale, x: w / 2 - cx * scale, y: h / 2 - cy * scale }
  }

  const idx = Math.max(0, skillAreas.findIndex((sa) => sa.id === view.skillAreaId))
  const skillArea = skillAreas[idx]
  const positions = skillPositions(skillAreas.length)
  const sp = positions[Math.min(idx, positions.length - 1)] || VISION
  const cpCount = Math.max(1, (skillArea?.checkpoints || []).length)
  const curve = checkpointCurve(sp, cpCount)

  if (level === 'year') {
    const scale = 1.6
    const cy = sp.y + 210
    return { scale, x: w / 2 - sp.x * scale, y: h / 2 - cy * scale }
  }

  if (level === 'month') {
    const cpi = Math.max(0, (skillArea?.checkpoints || []).findIndex((c) => c.id === view.checkpointId))
    const cp = checkpointPosition(curve, Math.min(cpi, cpCount - 1), cpCount)
    const scale = 2.3
    return { scale, x: w / 2 - cp.x * scale, y: h / 2 - (cp.y - 70) * scale }
  }

  return { scale: 1, x: 0, y: 0 }
}
