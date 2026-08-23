import { motion } from 'framer-motion'

// ============================================================
// ThreadLine — the signature element.
//
// A literal thread: it draws itself in when the board loads,
// breathes slowly, and its state responds to confidence.
//   solid    → taut, warm glow
//   building → normal tension
//   shaky    → looser, dashed, slightly frayed
// ============================================================

export default function ThreadLine({ d, color, confidence = 'building', delay = 0 }) {
  const isShaky = confidence === 'shaky'
  const isSolid = confidence === 'solid'

  return (
    <g>
      {isSolid && (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={5}
          strokeLinecap="round"
          opacity={0.16}
          style={{ filter: 'blur(3px)' }}
        />
      )}
      <motion.path
        key={d}
        d={d}
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={isSolid ? 2.6 : isShaky ? 1.5 : 2}
        strokeDasharray={isShaky ? '1 7 4 5' : undefined}
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: isShaky ? 0.85 : 1 }}
        transition={{ duration: 1.4, ease: 'easeInOut', delay }}
        style={{ transition: 'stroke-width 2.2s ease, stroke-dasharray 2.2s ease, opacity 2.2s ease' }}
      />
      {isShaky && (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={1}
          opacity={0.45}
          strokeLinecap="round"
          strokeDasharray="3 6"
          style={{ transition: 'opacity 2.2s ease' }}
        />
      )}
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={1.1}
        opacity={0.32}
        strokeLinecap="round"
        strokeDasharray="1.5 13"
        className="thread-breathe"
      />
    </g>
  )
}
