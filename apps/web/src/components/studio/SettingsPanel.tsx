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
        <span>{t(`studio.settings.${label}`)}</span>
        <span className="font-mono">{format(settings[key] as number)}</span>
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={settings[key] as number}
        onChange={(e) => updateNumber(key, Number(e.target.value))}
        className="w-full h-2 bg-[var(--surface)] rounded-lg appearance-none accent-[var(--accent)]"
      />
    </div>
  )

  return (
    <div className="space-y-6 p-4 border border-[var(--border)] rounded-lg bg-[var(--surface)]">
      <h3 className="text-lg font-semibold">{t('studio.settings.title')}</h3>

      {/* LLM Sampling */}
      <fieldset className="space-y-4">
        <legend className="font-medium text-[var(--cyan)]">{t('studio.settings.llm')}</legend>
        
        {slider('temperature', 'temperature', 0, 2, 0.05, (v) => v.toFixed(2))}
        {slider('max_tokens', 'maxTokens', 256, 8192, 128, (v) => v.toString())}
        {slider('top_p', 'topP', 0, 1, 0.01, (v) => v.toFixed(2))}
        {slider('top_k', 'topK', 0, 100, 1, (v) => v.toString())}
        {slider('repeat_penalty', 'repeatPenalty', 1.0, 2.0, 0.05, (v) => v.toFixed(2))}
        
        <div className="space-y-1">
          <label className="flex justify-between text-sm">
            <span>{t('studio.settings.seed')}</span>
            <span className="font-mono">{settings.seed === -1 ? t('studio.settings.random') : settings.seed}</span>
          </label>
          <input
            type="number"
            value={settings.seed}
            onChange={(e) => updateNumber('seed', Number(e.target.value))}
            className="w-full rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
            min="-1"
            max={2147483647}
          />
        </div>
      </fieldset>

      {/* Dust Contract */}
      <fieldset className="space-y-4">
        <legend className="font-medium text-[var(--cyan)]">{t('studio.settings.dust')}</legend>
        
        <div className="space-y-1">
          <label className="text-sm">{t('studio.settings.form')}</label>
          <select
            value={settings.form}
            onChange={(e) => updateString('form', e.target.value)}
            className="w-full rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
          >
            <option value="flat">{t('studio.settings.formFlat')}</option>
            <option value="parts">{t('studio.settings.formParts')}</option>
          </select>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={settings.joints}
            onChange={(e) => updateBoolean('joints', e.target.checked)}
            className="rounded border-[var(--border)] accent-[var(--accent)]"
          />
          <span>{t('studio.settings.joints')}</span>
        </label>

        <div className="space-y-1">
          <label className="text-sm">{t('studio.settings.largestDimension')}</label>
          <input
            type="number"
            value={settings.largest_dimension || ''}
            onChange={(e) => updateNumber('largest_dimension', e.target.value ? Number(e.target.value) : 0)}
            placeholder={t('studio.settings.largestDimensionPlaceholder')}
            className="w-full rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
            min="0"
            step="0.1"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm">{t('studio.settings.bbox')}</label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={settings.bbox ? JSON.stringify(settings.bbox) : ''}
              onChange={(e) => {
                try { updateString('bbox', JSON.stringify(JSON.parse(e.target.value))) } catch { /* keep previous */ }
              }}
              placeholder='{"min":[0,0,0],"max":[100,100,100]}'
              className="col-span-2 rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm font-mono text-xs"
            />
          </div>
        </div>
      </fieldset>

      {/* Model Runtime */}
      <fieldset className="space-y-4">
        <legend className="font-medium text-[var(--cyan)]">{t('studio.settings.runtime')}</legend>
        
        {slider('n_gpu_layers', 'nGpuLayers', 0, 99, 1)}
        {slider('context_size', 'contextSize', 512, 32768, 512)}
        
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={settings.use_mmproj}
            onChange={(e) => updateBoolean('use_mmproj', e.target.checked)}
            className="rounded border-[var(--border)] accent-[var(--accent)]"
          />
          <span>{t('studio.settings.useMmproj')}</span>
        </label>
      </fieldset>

      {/* Presets */}
      <div className="pt-4 border-t border-[var(--border)] flex gap-2">
        <button
          onClick={() => setSettings({
            temperature: 0.2, max_tokens: 2048, top_p: 0.95, top_k: 40,
            repeat_penalty: 1.1, seed: -1, form: 'flat', joints: false,
            n_gpu_layers: 99, context_size: 6144, use_mmproj: false,
          })}
          className="flex-1 rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm hover:bg-[var(--elevated)]"
        >
          {t('studio.settings.presetDefault')}
        </button>
        <button
          onClick={() => setSettings({
            temperature: 0.7, max_tokens: 4096, top_p: 0.9, top_k: 50,
            repeat_penalty: 1.05, seed: -1, form: 'parts', joints: true,
            n_gpu_layers: 99, context_size: 8192, use_mmproj: true,
          })}
          className="flex-1 rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm hover:bg-[var(--elevated)]"
        >
          {t('studio.settings.presetCreative')}
        </button>
        <button
          onClick={() => setSettings({
            temperature: 0.05, max_tokens: 4096, top_p: 0.9, top_k: 20,
            repeat_penalty: 1.2, seed: 42, form: 'flat', joints: false,
            n_gpu_layers: 99, context_size: 4096, use_mmproj: false,
          })}
          className="flex-1 rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm hover:bg-[var(--elevated)]"
        >
          {t('studio.settings.presetPrecise')}
        </button>
      </div>
    </div>
  )
}