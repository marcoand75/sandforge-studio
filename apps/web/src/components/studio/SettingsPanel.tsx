import { useTranslation } from 'react-i18next'
import { PresetId, SETTING_PRESETS, useGenerationStore } from '../../store/generationStore'

const TEMP_QUICK = [0.0, 0.2, 0.5, 0.7]
const MAX_TOKENS_QUICK = [4096, 8192, 12000, 15000]
const CTX_QUICK = [6144, 8192, 12288, 16384]

export default function SettingsPanel() {
  const { t } = useTranslation()
  const settings = useGenerationStore((s) => s.settings)
  const setSettings = useGenerationStore((s) => s.setSettings)

  const detectActivePreset = (): PresetId | 'custom' => {
    for (const id of Object.keys(SETTING_PRESETS) as PresetId[]) {
      const p = SETTING_PRESETS[id]
      const matches = (Object.keys(p) as Array<keyof typeof p>).every(
        (k) => settings[k] === p[k]
      )
      if (matches) return id
    }
    return 'custom'
  }

  const activePreset = detectActivePreset()

  const applyPreset = (id: PresetId) => {
    setSettings({ ...SETTING_PRESETS[id] })
  }

  const slider = (
    key: keyof typeof settings,
    label: string,
    min: number,
    max: number,
    step: number,
    format: (v: number) => string = (v) => v.toString(),
    quickOptions?: number[]
  ) => {
    const val = Number(settings[key] ?? min)
    return (
      <div className="space-y-1.5">
        <label className="flex justify-between text-sm">
          <span>{label}</span>
          <span className="font-mono text-[var(--cyan)]">{format(val)}</span>
        </label>
        {quickOptions && (
          <div className="flex flex-wrap gap-1.5">
            {quickOptions.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSettings({ [key]: opt })}
                className={`rounded border px-2 py-0.5 text-xs font-mono transition-colors ${
                  val === opt
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--bg)] font-semibold'
                    : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--cyan)]'
                }`}
              >
                {format(opt)}
              </button>
            ))}
          </div>
        )}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={val}
          onChange={(e) => setSettings({ [key]: Number(e.target.value) })}
          className="w-full accent-[var(--accent)]"
        />
      </div>
    )
  }

  const presetButton = (id: PresetId, labelKey: string, desc: string) => {
    const active = activePreset === id
    return (
      <button
        type="button"
        onClick={() => applyPreset(id)}
        className={`rounded border px-3 py-2 text-left transition-colors ${
          active
            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--bg)]'
            : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--cyan)]'
        }`}
      >
        <div className="text-sm font-semibold">{t(labelKey)}</div>
        <div className={`text-[11px] font-mono ${active ? 'opacity-85' : 'text-[var(--muted)]'}`}>
          {desc}
        </div>
      </button>
    )
  }

  return (
    <div className="space-y-5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
      {/* Presets */}
      <div className="space-y-3 rounded border border-[var(--border)] bg-[var(--bg)] p-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-base font-semibold">
            <span className="text-[var(--cyan)]">⚙</span>
            {t('studio.settings.title')}
          </h3>
          <span className="rounded border border-[var(--border)] px-2 py-0.5 text-xs font-mono text-[var(--cyan)]">
            {activePreset === 'custom'
              ? t('studio.settings.presetCustom')
              : t(`studio.settings.preset${activePreset[0].toUpperCase()}${activePreset.slice(1)}`)}
          </span>
        </div>
        <p className="text-xs text-[var(--muted)]">{t('studio.settings.instructions')}</p>
        <div className="grid grid-cols-2 gap-2">
          {presetButton('official', 'studio.settings.presetOfficial', 'T=0 · 15k · flat')}
          {presetButton('precise', 'studio.settings.presetPrecise', 'T=0 · seed 42 · flat')}
          {presetButton('parts', 'studio.settings.presetParts', 'T=0.1 · 15k · parts')}
          {presetButton('creative', 'studio.settings.presetCreative', 'T=0.5 · 12k · flat')}
        </div>
      </div>

      {/* LLM Sampling */}
      <fieldset className="space-y-4">
        <legend className="flex items-center gap-2 text-sm font-medium text-[var(--cyan)]">
          <span>🎲</span>
          {t('studio.settings.llm')}
        </legend>
        <p className="rounded border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs text-[var(--muted)]">
          {t('studio.settings.llmHint')}
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {slider(
            'temperature',
            t('studio.settings.temperature'),
            0,
            1,
            0.05,
            (v) => v.toFixed(2),
            TEMP_QUICK
          )}
          {slider(
            'max_tokens',
            t('studio.settings.maxTokens'),
            1024,
            16384,
            256,
            (v) => v.toString(),
            MAX_TOKENS_QUICK
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          {slider('top_p', t('studio.settings.topP'), 0.1, 1, 0.05, (v) => v.toFixed(2))}
          {slider('top_k', t('studio.settings.topK'), 1, 100, 1, (v) => v.toString())}
        </div>

        <div className="grid grid-cols-2 gap-4">
          {slider('repeat_penalty', t('studio.settings.repeatPenalty'), 1.0, 1.5, 0.01, (v) => v.toFixed(2))}
          <div className="space-y-1.5">
            <label className="flex justify-between text-sm">
              <span>{t('studio.settings.seed')}</span>
              <span className="font-mono text-[var(--cyan)]">
                {settings.seed === -1 ? t('studio.settings.random') : String(settings.seed)}
              </span>
            </label>
            <input
              type="number"
              value={settings.seed === -1 ? '' : settings.seed}
              onChange={(e) => {
                const val = e.target.value === '' ? -1 : Number(e.target.value)
                setSettings({ seed: val })
              }}
              min="-1"
              max="2147483647"
              step="1"
              className="w-full rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm"
              placeholder={t('studio.settings.random')}
            />
          </div>
        </div>
      </fieldset>

      {/* Dust Contract */}
      <fieldset className="space-y-3">
        <legend className="flex items-center gap-2 text-sm font-medium text-[var(--cyan)]">
          <span>📐</span>
          {t('studio.settings.dust')}
        </legend>
        <p className="rounded border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs text-[var(--muted)]">
          {t('studio.settings.dustHint')}
        </p>

        <div className="grid grid-cols-2 gap-2">
          {(['flat', 'parts'] as const).map((form) => {
            const active = (settings.form ?? 'flat') === form
            return (
              <button
                key={form}
                type="button"
                onClick={() => setSettings({ form })}
                className={`rounded border px-3 py-2 text-sm transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--bg)] font-semibold'
                    : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--cyan)]'
                }`}
              >
                {form === 'flat' ? t('studio.settings.formFlat') : t('studio.settings.formParts')}
              </button>
            )
          })}
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={Boolean(settings.joints)}
            onChange={(e) => setSettings({ joints: e.target.checked })}
            className="h-4 w-4 rounded accent-[var(--accent)]"
          />
          <span>{t('studio.settings.joints')}</span>
        </label>
      </fieldset>

      {/* Runtime (advanced) */}
      <details className="space-y-3">
        <summary className="flex cursor-pointer items-center gap-2 text-sm font-medium text-[var(--cyan)]">
          <span>⚡</span>
          {t('studio.settings.runtime')}
        </summary>
        <div className="mt-3 space-y-4">
          <p className="rounded border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs text-[var(--muted)]">
            {t('studio.settings.runtimeHint')}
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {slider('n_gpu_layers', t('studio.settings.nGpuLayers'), 0, 99, 1)}
            {slider(
              'context_size',
              t('studio.settings.contextSize'),
              2048,
              16384,
              512,
              (v) => v.toString(),
              CTX_QUICK
            )}
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(settings.use_mmproj)}
              onChange={(e) => setSettings({ use_mmproj: e.target.checked })}
              className="h-4 w-4 rounded accent-[var(--accent)]"
            />
            <span>{t('studio.settings.useMmproj')}</span>
          </label>
        </div>
      </details>
    </div>
  )
}
