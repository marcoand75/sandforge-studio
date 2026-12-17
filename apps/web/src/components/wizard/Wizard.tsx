import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppStore } from '../../store/appStore'

export default function Wizard() {
  const { t } = useTranslation()
  const { setWizardComplete } = useAppStore()
  const [step, setStep] = useState(1)

  return (
    <div className="flex h-full items-center justify-center p-8">
      <div className="max-w-md space-y-4">
        <h2 className="text-2xl font-bold">{t('wizard.title')}</h2>
        {step === 1 && (
          <div className="space-y-4">
            <p className="text-[var(--muted)]">{t('wizard.description')}</p>
            <button
              onClick={() => setStep(2)}
              className="rounded bg-[var(--accent)] px-4 py-2 text-[var(--bg)]"
            >
              {t('wizard.next')}
            </button>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            <p>{t('wizard.hardwareDetection')}</p>
            <button
              onClick={() => setStep(3)}
              className="rounded bg-[var(--accent)] px-4 py-2 text-[var(--bg)]"
            >
              {t('wizard.next')}
            </button>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-4">
            <p>{t('wizard.downloadModels')}</p>
            <button
              onClick={() => setStep(4)}
              className="rounded bg-[var(--accent)] px-4 py-2 text-[var(--bg)]"
            >
              {t('wizard.next')}
            </button>
          </div>
        )}
        {step === 4 && (
          <div className="space-y-4">
            <p>{t('wizard.testGeneration')}</p>
            <button
              onClick={() => setWizardComplete(true)}
              className="rounded bg-[var(--success)] px-4 py-2 text-[var(--bg)]"
            >
              {t('wizard.complete')}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}