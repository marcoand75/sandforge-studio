import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import CodePanel from '../code/CodePanel'
import Dropzone from './Dropzone'
import SettingsPanel from './SettingsPanel'
import ModelManager from './ModelManager'
import { useGenerationStore } from '../../store/generationStore'

export default function Studio() {
  const { t } = useTranslation()
  const [prompt, setPrompt] = useState('')
  const [images, setImages] = useState<string[]>([])
  const [showSettings, setShowSettings] = useState(false)
  const models = useGenerationStore((s) => s.models)
  const selectedModel = useGenerationStore((s) => s.selectedModel)
  const setSelectedModel = useGenerationStore((s) => s.setSelectedModel)
  const job = useGenerationStore((s) => s.job)
  const busy = useGenerationStore((s) => s.busy)
  const loadModels = useGenerationStore((s) => s.loadModels)
  const generate = useGenerationStore((s) => s.generate)

  useEffect(() => {
    loadModels()
  }, [loadModels])

  const runningStage = job?.stages.find((s) => s.status === 'running')

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-xl font-semibold">{t('studio.title')}</h2>
      <textarea
        className="w-full rounded border border-[var(--border)] bg-[var(--surface)] p-3"
        placeholder={t('studio.promptPlaceholder')}
        rows={4}
        value={prompt}
        disabled={busy}
        onChange={(e) => setPrompt(e.target.value)}
      />
      <Dropzone images={images} onChange={setImages} disabled={busy} />
      {images.length > 0 && !models.find((m) => m.tag === selectedModel)?.has_mmproj && (
        <p className="text-sm text-red-400">{t('studio.noMmproj')}</p>
      )}
      <div className="flex items-center gap-3">
        <select
          aria-label={t('studio.selectModel')}
          className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-sm"
          value={selectedModel}
          disabled={busy || models.length === 0}
          onChange={(e) => setSelectedModel(e.target.value)}
        >
          {models.map((m) => (
            <option key={m.tag} value={m.tag}>
              {m.tag} · {m.size_mb} MB
            </option>
          ))}
        </select>
        <button
          onClick={() => generate(prompt, images)}
          disabled={busy || (!prompt.trim() && images.length === 0)}
          className="rounded bg-[var(--accent)] px-4 py-2 text-[var(--bg)] disabled:opacity-50"
        >
          {busy ? t('studio.generating') : t('studio.generate')}
        </button>
      </div>
      {busy && runningStage && (
        <p className="text-sm text-[var(--cyan)]">{t(`studio.stages.${runningStage.name}`)}</p>
      )}
      {job?.status === 'failed' && (
        <p className="text-sm text-red-400">
          {t('studio.failed')}: {job.error}
        </p>
      )}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="text-sm text-[var(--cyan)] hover:underline"
        >
          {showSettings ? t('common.hide') : t('common.settings')} {t('studio.settings.title')}
        </button>
      </div>
      {showSettings && <SettingsPanel />}
      <ModelManager />
      <CodePanel />
    </div>
  )
}