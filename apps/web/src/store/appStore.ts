import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AppState {
  wizardComplete: boolean
  language: 'en' | 'it'
  setWizardComplete: (complete: boolean) => void
  setLanguage: (lang: 'en' | 'it') => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      wizardComplete: false,
      language: 'en',
      setWizardComplete: (complete) => set({ wizardComplete: complete }),
      setLanguage: (lang) => set({ language: lang })
    }),
    {
      name: 'sandforge-app'
    }
  )
)