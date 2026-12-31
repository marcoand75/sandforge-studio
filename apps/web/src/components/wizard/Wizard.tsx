import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppStore } from '../../store/appStore'
import { useGenerationStore } from '../../store/generationStore'

export default function Wizard() {
  const { t } = useTranslation()
  const { setWizardComplete, setModelsDownloaded, setHardwareDetected } = useAppStore()
  const { loadModels, loadHardware, models, hardware } = useGenerationStore()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void (async () => {
      const [hw, foundModels] = await Promise.all([loadHardware(), loadModels()])
      if (hw) {
        setHardwareDetected(true)
        if (foundModels.length > 0) {
          setModelsDownloaded(true)
          setWizardComplete(true)
        } else {
          setModelsDownloaded(false)
          setStep(2)
        }
      }
    })()
  }, [loadHardware, loadModels, setHardwareDetected, setModelsDownloaded, setWizardComplete])

  const handleHardwareDetect = async () => {
    setLoading(true)
    setError(null)
    try {
      const [hw, foundModels] = await Promise.all([loadHardware(), loadModels()])
      if (!hw) {
        setError(t('wizard.hardwareError'))
        return
      }
      setHardwareDetected(true)
      if (foundModels.length > 0) {
        setModelsDownloaded(true)
        setStep(3)
      } else {
        setModelsDownloaded(false)
        setStep(2)
      }
    } catch {
      setError(t('wizard.hardwareError'))
    } finally {
      setLoading(false)
    }
  }

  const handleCheckModels = async () => {
    setLoading(true)
    setError(null)
    try {
      const foundModels = await loadModels()
      const hasModels = foundModels.length > 0
      setModelsDownloaded(hasModels)
      if (hasModels) {
        setStep(3)
      } else {
        setStep(4)
      }
    } catch {
      setError(t('wizard.modelsError'))
    } finally {
      setLoading(false)
    }
  }

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold">{t('wizard.welcome')}</h2>
              <p className="text-[var(--muted)] mt-2">{t('wizard.welcomeDesc')}</p>
            </div>
            <div className="p-4 rounded-lg border border-[var(--border)] bg-[var(--surface)]">
              <h3 className="font-semibold mb-3">{t('wizard.steps')}</h3>
              <ol className="space-y-2 text-sm">
                <li className="flex items-center gap-2"><span className="w-6 h-6 rounded-full bg-[var(--accent)] text-[var(--bg)] flex items-center justify-center text-xs">1</span>{t('wizard.step1')}</li>
                <li className="flex items-center gap-2"><span className="w-6 h-6 rounded-full bg-[var(--bg)] text-[var(--muted)] flex items-center justify-center text-xs">2</span>{t('wizard.step2')}</li>
                <li className="flex items-center gap-2"><span className="w-6 h-6 rounded-full bg-[var(--bg)] text-[var(--muted)] flex items-center justify-center text-xs">3</span>{t('wizard.step3')}</li>
              </ol>
            </div>
            <button
              onClick={handleHardwareDetect}
              disabled={loading}
              className="w-full rounded bg-[var(--accent)] px-4 py-3 text-[var(--bg)] font-medium disabled:opacity-50"
            >
              {loading ? t('common.loading') : t('wizard.startDetection')}
            </button>
          </div>
        )
      case 2:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">{t('wizard.hardwareDetected')}</h3>
            {hardware && (
              <div className="space-y-2 p-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm">
                <p><span className="font-medium">{t('wizard.gpu')}:</span> {hardware.gpu_name || t('common.unknown')}</p>
                <p><span className="font-medium">{t('wizard.vram')}:</span> {typeof hardware.vram_gb === 'number' ? hardware.vram_gb.toFixed(1) : '?'} GB</p>
                <p><span className="font-medium">{t('wizard.profileLabel')}:</span> {t(`wizard.profile.${hardware.profile}`, hardware.profile)}</p>
                <p><span className="font-medium">{t('wizard.recommended')}:</span> {hardware.recommended_model.toUpperCase()}</p>
              </div>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 rounded border border-[var(--border)] bg-[var(--bg)] px-4 py-2"
              >
                {t('common.back')}
              </button>
              <button
                onClick={handleCheckModels}
                disabled={loading}
                className="flex-1 rounded bg-[var(--accent)] px-4 py-2 text-[var(--bg)] disabled:opacity-50"
              >
                {loading ? t('common.loading') : t('wizard.checkModels')}
              </button>
            </div>
          </div>
        )
      case 3:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">{t('wizard.modelsFound')}</h3>
            {models.length > 0 ? (
              <div className="space-y-2 max-h-60 overflow-auto p-4 rounded-lg border border-[var(--border)] bg-[var(--surface)]">
                {models.map((m) => (
                  <div key={m.tag} className="flex items-center justify-between p-2 rounded bg-[var(--bg)] text-sm">
                    <span>
                      {m.name}{' '}
                      <span className="text-xs text-[var(--muted)]">({m.size_mb} MB)</span>
                      {m.has_mmproj && <span className="ml-2 text-xs text-[var(--cyan)]">Vision</span>}
                    </span>
                    {m.recommended && <span className="text-xs text-[var(--success)]">★ {t('wizard.recommended')}</span>}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[var(--muted)]">{t('wizard.noModels')}</p>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => setStep(2)}
                className="flex-1 rounded border border-[var(--border)] bg-[var(--bg)] px-4 py-2"
              >
                {t('common.back')}
              </button>
              <button
                onClick={() => setWizardComplete(true)}
                disabled={models.length === 0}
                className="flex-1 rounded bg-[var(--success)] px-4 py-2 text-[var(--bg)] font-medium disabled:opacity-50"
              >
                {t('wizard.complete')}
              </button>
            </div>
          </div>
        )
      case 4:
        return (
          <div className="space-y-6 text-center">
            <h3 className="text-lg font-semibold">{t('wizard.noModelsTitle')}</h3>
            <p className="text-[var(--muted)]">{t('wizard.noModelsDesc')}</p>
            <div className="p-4 rounded-lg border border-[var(--warning)] bg-[var(--surface)] text-sm">
              <p className="font-medium mb-2">{t('wizard.downloadManual')}</p>
              <pre className="text-left font-mono text-xs overflow-auto whitespace-pre-wrap">{t('wizard.downloadCmd')}</pre>
            </div>
            <button
              onClick={handleCheckModels}
              disabled={loading}
              className="rounded bg-[var(--accent)] px-6 py-2 text-[var(--bg)] disabled:opacity-50"
            >
              {loading ? t('common.loading') : t('wizard.retryCheck')}
            </button>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="flex h-full items-center justify-center p-8">
      <div className="max-w-md w-full space-y-4">
        {error && (
          <div className="p-3 rounded bg-red-900/30 border border-red-500 text-red-300 text-sm">
            {error}
          </div>
        )}
        {renderStep()}
      </div>
    </div>
  )
}
