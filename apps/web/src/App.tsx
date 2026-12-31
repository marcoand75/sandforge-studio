import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Sidebar from './components/layout/Sidebar'
import StatusBar from './components/layout/StatusBar'
import Wizard from './components/wizard/Wizard'
import Studio from './components/studio/Studio'
import Library from './components/library/Library'
import Help from './components/help/Help'
import Viewer3D from './components/viewer/Viewer3D'
import { useAppStore } from './store/appStore'
import { useGenerationStore } from './store/generationStore'

function App() {
  const { t } = useTranslation()
  const wizardComplete = useAppStore((s) => s.wizardComplete)
  const activeView = useAppStore((s) => s.activeView)
  const setWizardComplete = useAppStore((s) => s.setWizardComplete)
  const setActiveView = useAppStore((s) => s.setActiveView)
  const setHardwareDetected = useAppStore((s) => s.setHardwareDetected)
  const setModelsDownloaded = useAppStore((s) => s.setModelsDownloaded)
  const loadHardware = useGenerationStore((s) => s.loadHardware)
  const loadModels = useGenerationStore((s) => s.loadModels)
  const loadVersion = useGenerationStore((s) => s.loadVersion)
  const [booting, setBooting] = useState(true)

  useEffect(() => {
    let active = true
    const checkStartup = async () => {
      try {
        const [hw, models] = await Promise.all([loadHardware(), loadModels(), loadVersion()])
        if (!active) return
        const hasHw = Boolean(hw)
        const hasModels = models.length > 0
        setHardwareDetected(hasHw)
        setModelsDownloaded(hasModels)
        const ready = hasHw && hasModels
        setWizardComplete(ready)
        if (!ready) setActiveView('wizard')
      } catch {
        if (!active) return
        setWizardComplete(false)
        setActiveView('wizard')
      } finally {
        if (active) setBooting(false)
      }
    }
    void checkStartup()
    return () => {
      active = false
    }
  }, [loadHardware, loadModels, loadVersion, setHardwareDetected, setModelsDownloaded, setWizardComplete, setActiveView])

  const renderMain = () => {
    if (booting) {
      return (
        <div className="flex h-full items-center justify-center p-8 text-sm text-[var(--muted)]">
          {t('common.loading')}
        </div>
      )
    }
    if (activeView === 'library') return <Library />
    if (activeView === 'help') return <Help />
    if (activeView === 'wizard' || !wizardComplete) return <Wizard />
    return <Studio />
  }

  return (
    <div className="grid h-screen grid-cols-[60px_1fr_1fr] grid-rows-[1fr_auto] bg-[var(--obsidian)] text-[var(--text)]">
      <Sidebar />
      <main className="overflow-auto border-r border-[var(--border)]">
        {renderMain()}
      </main>
      <Viewer3D />
      <div className="col-span-3">
        <StatusBar />
      </div>
    </div>
  )
}

export default App
