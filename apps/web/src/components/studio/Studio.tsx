import { useEffect, useState } from 'react'
import { SlidersHorizontal, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import CodePanel from '../code/CodePanel'
import Dropzone from './Dropzone'
import SettingsPanel from './SettingsPanel'
import ModelManager from './ModelManager'
import { PresetId, SETTING_PRESETS, useGenerationStore } from '../../store/generationStore'

const EXAMPLE_PROMPTS = [
  { key: 'mug', text: 'Minimalist ceramic coffee mug with curved handle, matte white glaze' },
  { key: 'gear', text: 'Precision spur gear with 16 teeth, central shaft bore, chamfered edges' },
  { key: 'lamp', text: 'Modern desk lamp with weighted round base, articulated arm, conical shade' },
]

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
  const settings = useGenerationStore((s) => s.settings)
  const loadModels = useGenerationStore((s) => s.loadModels)
  const generate = useGenerationStore((s) => s.generate)

  useEffect(() => {
    void loadModels()
  }, [loadModels])

  const runningStage = job?.stages.find((s) => s.status === 'running')
  const selectedModelObj = models.find((m) => m.tag === selectedModel)
  const missingMmproj = images.length > 0 && !selectedModelObj?.has_mmproj
  const canGenerate = !busy && (prompt.trim().length > 0 || images.length > 0) && !missingMmproj

  const activePreset = ((): PresetId | 'custom' => {
    for (const id of Object.keys(SETTING_PRESETS) as PresetId[]) {
      const p = SETTING_PRESETS[id]
      if ((Object.keys(p) as Array<keyof typeof p>).every((k) => settings[k] === p[k])) {
        return id
      }
    }
    return 'custom'
  })()

  return (
    <div className="space-y-4 p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Sparkles size={18} className="text-[var(--accent)]" />
          <span>{t('studio.title')}</span>
        </h2>
        <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-[var(--cyan)]">
          {activePreset === 'custom'
            ? t('studio.settings.presetCustom')
            : t(`studio.settings.preset${activePreset[0].toUpperCase()}${activePreset.slice(1)}`)}
        </span>
      </div>

      {/* Prompt */}
      <div className="space-y-2">
        <textarea
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 text-sm leading-relaxed placeholder:text-[var(--muted)] focus:border-[var(--cyan)] focus:outline-none"
          placeholder={t('studio.promptPlaceholder')}
          rows={4}
          value={prompt}
          disabled={busy}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && canGenerate) {
              void generate(prompt, images)
            }
          }}
        />
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-[var(--muted)]">{t('studio.examples')}:</span>
          {EXAMPLE_PROMPTS.map((ex) => (
            <button
              key={ex.key}
              type="button"
              disabled={busy}
              onClick={() => setPrompt(ex.text)}
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 text-[11px] text-[var(--text-2)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-50"
            >
              {t(`studio.example_${ex.key}`)}
            </button>
          ))}
        </div>
      </div>

      <Dropzone images={images} onChange={setImages} disabled={busy} />
      {images.length > 0 && (
        missingMmproj ? (
          <p className="text-xs text-[var(--error)]">{t('studio.noMmproj')}</p>
        ) : (
          <p className="text-xs text-[var(--success)]">{t('studio.mmprojReady')}</p>
        )
      )}

      {/* Action bar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <select
          aria-label={t('studio.selectModel')}
          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
          value={selectedModel}
          disabled={busy || models.length === 0}
          onChange={(e) => setSelectedModel(e.target.value)}
        >
          {models.map((m) => (
            <option key={m.tag} value={m.tag}>
              {m.tag.toUpperCase()} · {m.size_mb} MB{m.has_mmproj ? ' · Vision' : ''}
            </option>
          ))}
        </select>
        <button
          onClick={() => void generate(prompt, images)}
          disabled={!canGenerate}
          className="rounded-lg bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90 disabled:opacity-45"
        >
          {busy ? t('studio.generating') : t('studio.generate')}
        </button>
        <button
          type="button"
          onClick={() => setShowSettings((v) => !v)}
          className={`ml-auto flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
            showSettings
              ? 'border-[var(--cyan)]/60 bg-[var(--cyan)]/15 text-[var(--cyan)]'
              : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-2)] hover:border-[var(--cyan)]'
          }`}
        >
          <SlidersHorizontal size={14} />
          <span>{showSettings ? t('common.hide') : t('common.settings')}</span>
        </button>
      </div>

      {busy && runningStage && (
        <div className="flex items-center gap-2 rounded-lg border border-[var(--cyan)]/30 bg-[var(--cyan)]/10 px-3 py-2 text-xs text-[var(--cyan)]">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--cyan)]" />
          <span>{t(`studio.stages.${runningStage.name}`, runningStage.name)}</span>
        </div>
      )}

      {job?.status === 'failed' && (
        <div className="rounded-lg border border-[var(--error)]/50 bg-[var(--error)]/10 p-3 text-xs text-[var(--error)]">
          <p className="font-medium">
            {t('studio.failed')}: {job.error}
          </p>
          {job.truncated && (
            <p className="mt-1 text-[var(--warning)]">{t('studio.truncatedHint')}</p>
          )}
        </div>
      )}

      {showSettings && <SettingsPanel />}
      <ModelManager />
      <CodePanel />
    </div>
  )
}
