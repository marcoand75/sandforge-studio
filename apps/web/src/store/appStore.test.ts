import { describe, it, expect } from 'vitest'
import { useAppStore } from './appStore'

describe('appStore', () => {
  it('has sensible defaults', () => {
    const s = useAppStore.getState()
    expect(s.language).toBe('en')
    expect(s.wizardComplete).toBe(false)
  })

  it('setLanguage switches locale', () => {
    useAppStore.getState().setLanguage('it')
    expect(useAppStore.getState().language).toBe('it')
    useAppStore.getState().setLanguage('en')
    expect(useAppStore.getState().language).toBe('en')
  })

  it('setWizardComplete flips the flag', () => {
    useAppStore.getState().setWizardComplete(true)
    expect(useAppStore.getState().wizardComplete).toBe(true)
  })
})