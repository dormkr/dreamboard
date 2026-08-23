import { useState } from 'react'
import { useBoardStore } from '../store/boardStore'

// The morning ritual. Blank board → a single prompt → free-dump →
// notes animate onto the desk. Once something is pinned, the input
// becomes a slim add-line at the top of the desk.
export default function MorningInput({ isEmpty, active }) {
  const addDayItem = useBoardStore((s) => s.addDayItem)
  const [value, setValue] = useState('')

  const submit = () => {
    const text = value.trim()
    if (!text) return
    addDayItem(text)
    setValue('')
  }

  return (
    <div className={`morning-input${isEmpty ? ' wide' : ''}`}>
      <div className="mi-inner">
        {isEmpty ? (
          <>
            <div className="mi-prompt">What's on your mind today?</div>
            <input
              className="mi-field"
              autoFocus={active}
              placeholder="Dump everything. No structure, no categories — just what's in the way or on the way."
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
            />
            <div className="mi-hint">press enter to pin · keep going as long as you like</div>
          </>
        ) : (
          <input
            className="mi-field slim"
            autoFocus={active}
            placeholder="Add to today's board…"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
          />
        )}
      </div>
    </div>
  )
}
