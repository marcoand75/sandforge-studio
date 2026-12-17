import Sidebar from './components/layout/Sidebar'
import StatusBar from './components/layout/StatusBar'
import Wizard from './components/wizard/Wizard'
import Studio from './components/studio/Studio'
import Viewer3D from './components/viewer/Viewer3D'
import { useAppStore } from './store/appStore'

function App() {
  const { wizardComplete } = useAppStore()

  return (
    <div className="grid h-screen grid-cols-[64px_1fr_1fr] bg-[var(--obsidian)] text-[var(--text)]">
      <Sidebar />
      <main className="overflow-auto">
        {!wizardComplete ? <Wizard /> : <Studio />}
      </main>
      <Viewer3D />
      <div className="col-span-3">
        <StatusBar />
      </div>
    </div>
  )
}

export default App