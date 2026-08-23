import { useEffect } from 'react'
import { useBoardStore } from './store/boardStore'
import CameraStage from './components/CameraStage'
import DayView from './components/DayView'
import NavDock from './components/NavDock'
import Breadcrumb from './components/Breadcrumb'
import AddSkillFlow from './components/AddSkillFlow'
import EditVisionModal from './components/EditVisionModal'

export default function App() {
  const goBack = useBoardStore((s) => s.goBack)

  // Esc zooms out one altitude.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') goBack()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goBack])

  return (
    <div className="app">
      <CameraStage />
      <DayView />
      <NavDock />
      <Breadcrumb />
      <AddSkillFlow />
      <EditVisionModal />
    </div>
  )
}
