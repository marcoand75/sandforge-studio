import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AppState {
  wizardComplete: boolean
  language: 'en' | 'it'
  modelsDownloaded: boolean
  hardwareDetected: boolean
  setWizardComplete: (complete: boolean) => void
  setLanguage: (lang: 'en' | 'it') => void
  setModelsDownloaded: (downloaded: boolean) => void
  setHardwareDetected: (detected: boolean) => void
  checkSystemReady: () => boolean
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      wizardComplete: false,
      language: 'en',
      modelsDownloaded: false,
      hardwareDetected: false,
      setWizardComplete: (complete) => set({ wizardComplete: complete }),
      setLanguage: (lang) => set({ language: lang }),
      setModelsDownloaded: (downloaded) => set({ modelsDownloaded: downloaded }),
      setHardwareDetected: (detected) => set({ hardwareDetected: detected }),
      checkSystemReady: () => {
        const state = get()
        return state.modelsDownloaded && state.hardwareDetected
      }
    }),
    {
      name: 'sandforge-app'
    }
  )
)