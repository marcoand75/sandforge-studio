import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type AppView = 'studio' | 'library' | 'help' | 'wizard'

interface AppState {
  wizardComplete: boolean
  activeView: AppView
  language: 'en' | 'it'
  modelsDownloaded: boolean
  hardwareDetected: boolean
  setWizardComplete: (complete: boolean) => void
  setActiveView: (view: AppView) => void
  setLanguage: (lang: 'en' | 'it') => void
  setModelsDownloaded: (downloaded: boolean) => void
  setHardwareDetected: (detected: boolean) => void
  checkSystemReady: () => boolean
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      wizardComplete: false,
      activeView: 'studio',
      language: 'en',
      modelsDownloaded: false,
      hardwareDetected: false,
      setWizardComplete: (complete) =>
        set((state) => ({
          wizardComplete: complete,
          activeView: complete && state.activeView === 'wizard' ? 'studio' : state.activeView,
        })),
      setActiveView: (view) => set({ activeView: view }),
      setLanguage: (lang) => set({ language: lang }),
      setModelsDownloaded: (downloaded) => set({ modelsDownloaded: downloaded }),
      setHardwareDetected: (detected) => set({ hardwareDetected: detected }),
      checkSystemReady: () => {
        const state = get()
        return state.modelsDownloaded && state.hardwareDetected
      },
    }),
    {
      name: 'sandforge-app',
    }
  )
)
