import { useState, useEffect } from 'react'
import { useBoardStore } from '../store/boardStore'
import { useUiStore } from '../store/uiStore'
import Modal from './Modal'

export default function EditVisionModal() {
  const open = useUiStore((s) => s.editVisionOpen)
  const close = useUiStore((s) => s.closeEditVision)
  const vision = useBoardStore((s) => s.vision)
  const updateVision = useBoardStore((s) => s.updateVision)

  const [label, setLabel] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    if (open && vision) {
      setLabel(vision.label || '')
      setDescription(vision.description || '')
    }
  }, [open, vision])

  const save = () => {
    updateVision({ label: label.trim() || vision.label, description: description.trim() })
    close()
  }

  return (
    <Modal open={open} onClose={close}>
      <h2 className="modal-title">Edit vision</h2>
      <div className="modal-sub">The future self is the case. Everything else is a thread toward it.</div>
      <div className="modal-row">
        <label>Identity</label>
        <input
          className="field"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="The designer I want to be by 2027"
        />
      </div>
      <div className="modal-row" style={{ alignItems: 'flex-start' }}>
        <label style={{ marginTop: 8 }}>Describe them</label>
        <textarea
          className="field"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Who is this person? What do they do, how do they feel, what do their days look like?"
        />
      </div>
      <div className="modal-actions">
        <button className="btn ghost" onClick={close}>
          cancel
        </button>
        <button className="btn primary" onClick={save}>
          save vision
        </button>
      </div>
    </Modal>
  )
}
