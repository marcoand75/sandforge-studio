import { useTranslation } from 'react-i18next'
import { useGenerationStore } from '../../store/generationStore'

export default function SettingsPanel() {
  const { t } = useTranslation()
  const settings = useGenerationStore((s) => s.settings)
  const setSettings = useGenerationStore((s) => s.setSettings)

  const updateNumber = (key: keyof typeof settings, value: number) => {
    setSettings({ [key]: value })
  }

  const updateString = (key: keyof typeof settings, value: string) => {
    setSettings({ [key]: value })
  }

  const updateBoolean = (key: keyof typeof settings, value: boolean) => {
    setSettings({ [key]: value })
  }

  const slider = (
    key: keyof typeof settings,
    label: string,
    min: number,
    max: number,
    step: number,
    format: (v: number) => string = (v) => v.toString()
  ) => (
    <div className="space-y-1">
      <label className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="font-mono text-[var(--cyan)]">{format(settings[key] as number)}</span>
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={settings[key] as number}
        onChange={(e) => updateNumber(key, Number(e.target.value))}
        className="w-full accent-[var(--accent)]"
      />
    </div>
  )

  const select = (
    key: keyof typeof settings,
    label: string,
    options: { value: string; label: string }[]
  ) => (
    <div className="space-y-1">
      <label className="text-sm">{label}</label>
      <select
        value={settings[key] as string}
        onChange={(e) => updateString(key, e.target.value)}
        className="w-full rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  )

  const checkbox = (key: keyof typeof settings, label: string) => (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={settings[key] as boolean}
        onChange={(e) => updateBoolean(key, e.target.checked)}
        className="w-4 h-4 accent-[var(--accent)] rounded"
      />
      <span>{label}</span>
    </label>
  )

  const applyPreset = (preset: 'default' | 'creative' | 'precise') => {
    const presets = {
      default: {
        temperature: 0.2,
        max_tokens: 2048,
        top_p: 0.95,
        top_k: 40,
        repeat_penalty: 1.1,
        seed: -1,
        form: 'flat' as const,
        joints: false,
        n_gpu_layers: 99,
        context_size: 6144,
        use_mmproj: false,
      },
      creative: {
        temperature: 0.7,
        max_tokens: 3072,
        top_p: 0.9,
        top_k: 50,
        repeat_penalty: 1.05,
        seed: -1,
        form: 'parts' as const,
        joints: true,
        n_gpu_layers: 99,
        context_size: 6144,
        use_mmproj: true,
      },
      precise: {
        temperature: 0.1,
        max_tokens: 4096,
        top_p: 0.98,
        top_k: 20,
        repeat_penalty: 1.15,
        seed: 42,
        form: 'flat' as const,
        joints: false,
        n_gpu_layers: 99,
        context_size: 6144,
        use_mmproj: false,
      },
    }
    setSettings(presets[preset])
  }

  return (
    <div className="space-y-6 p-4 border border-[var(--border)] rounded-lg bg-[var(--surface)]">
      {/* Header with instructions */}
      <div className="p-3 rounded bg-[var(--bg)] border border-[var(--border)]">
        <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
          <span className="text-[var(--cyan)]">⚙</span>
          {t('studio.settings.title')}
        </h3>
        <p className="text-sm text-[var(--muted)] mb-3">
          {t('studio.settings.instructions')}
        </p>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => applyPreset('default')}
            className="rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm hover:bg-[var(--accent)] hover:text-[var(--bg)] transition-colors"
          >
            {t('studio.settings.presetDefault')}
          </button>
          <button
            onClick={() => applyPreset('creative')}
            className="rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm hover:bg-[var(--accent)] hover:text-[var(--bg)] transition-colors"
          >
            {t('studio.settings.presetCreative')}
          </button>
          <button
            onClick={() => applyPreset('precise')}
            className="rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm hover:bg-[var(--accent)] hover:text-[var(--bg)] transition-colors"
          >
            {t('studio.settings.presetPrecise')}
          </button>
        </div>
      </div>

      {/* LLM Sampling - most impactful settings */}
      <fieldset className="space-y-4">
        <legend className="text-sm font-medium text-[var(--cyan)] flex items-center gap-2">
          <span>🎲</span>
          {t('studio.settings.llm')}
        </legend>
        
        <div className="p-3 rounded bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--muted)]">
          {t('studio.settings.llmHint')}
        </div>

        <div className="grid grid-cols-2 gap-4">
          {slider('temperature', t('studio.settings.temperature'), 0, 1, 0.05, (v) => v.toFixed(2))}
          {slider('max_tokens', t('studio.settings.maxTokens'), 256, 4096, 128, (v) => v.toString())}
        </div>

        <div className="grid grid-cols-2 gap-4">
          {slider('top_p', t('studio.settings.topP'), 0.1, 1, 0.05, (v) => v.toFixed(2))}
          {slider('top_k', t('studio.settings.topK'), 1, 100, 1, (v) => v.toString())}
        </div>

        <div className="grid grid-cols-2 gap-4">
          {slider('repeat_penalty', t('studio.settings.repeatPenalty'), 1.0, 1.5, 0.01, (v) => v.toFixed(2))}
          <div className="space-y-1">
            <label className="flex justify-between text-sm">
              <span>{t('studio.settings.seed')}</span>
              <span className="font-mono text-[var(--cyan)]">
                {settings.seed === -1 ? t('studio.settings.random') : (settings.seed as number).toString()}
              </span>
            </label>
            <input
              type="number"
              value={settings.seed === -1 ? '' : settings.seed}
              onChange={(e) => {
                const val = e.target.value === '' ? -1 : Number(e.target.value)
                updateNumber('seed', val)
              }}
              min="-1"
              max="2147483647"
              step="1"
              className="w-full rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
              placeholder={t('studio.settings.random')}
            />
          </div>
        </div>
      </fieldset>

      {/* Dust Contract */}
      <fieldset className="space-y-4">
        <legend className="text-sm font-medium text-[var(--cyan)] flex items-center gap-2">
          <span>📐</span>
          {t('studio.settings.dust')}
        </legend>

        <div className="p-3 rounded bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--muted)]">
          {t('studio.settings.dustHint')}
        </div>

        {select('form', t('studio.settings.form'), [
          { value: 'flat', label: t('studio.settings.formFlat') },
          { value: 'parts', label: t('studio.settings.formParts') },
        ])}

        {checkbox('joints', t('studio.settings.joints'))}
      </fieldset>

      {/* Model Runtime - advanced */}
      <details className="group">
        <summary className="text-sm font-medium text-[var(--cyan)] flex items-center gap-2 cursor-pointer">
          <span>⚡</span>
          {t('studio.settings.runtime')}
        </summary>
        <div className="mt-4 space-y-4 p-3 rounded bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--muted)]">
          {t('studio.settings.runtimeHint')}
        </div>
        <div className="grid grid-cols-2 gap-4">
          {slider('n_gpu_layers', t('studio.settings.nGpuLayers'), 0, 99, 1)}
          {slider('context_size', t('studio.settings.contextSize'), 1024, 8192, 256)}
        </div>
        {checkbox('use_mmproj', t('studio.settings.useMmproj'))}
      </details>
    </div>
  )
}