import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGenerationStore } from '../../store/generationStore'

interface ModelStatus {
  loaded: boolean
  model_tag: string | null
  has_mmproj?: boolean
  context_size?: number | null
  n_gpu_layers?: number | null
}

export default function ModelManager() {
  const { t } = useTranslation()
  const { models, selectedModel, setSelectedModel, settings } = useGenerationStore()
  const [status, setStatus] = useState<ModelStatus>({ loaded: false, model_tag: null, has_mmproj: false })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/model/status')
      if (res.ok) {
        const data: ModelStatus = await res.json()
        setStatus(data)
      }
    } catch {
      /* backend offline */
    }
  }

  useEffect(() => {
    void fetchStatus()
    const interval = setInterval(() => void fetchStatus(), 5000)
    return () => clearInterval(interval)
  }, [])

  const currentModel = models.find((m) => m.tag === selectedModel)
  const targetCtx = settings.context_size ?? 16384
  const targetNgl = settings.n_gpu_layers ?? 99
  const matchesLoaded =
    status.loaded &&
    status.model_tag === selectedModel &&
    (status.context_size == null || status.context_size === targetCtx) &&
    (status.n_gpu_layers == null || status.n_gpu_layers === targetNgl) &&
    (!settings.use_mmproj || status.has_mmproj)

  const handleLoad = async () => {
    if (!selectedModel || loading) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/model/load', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: selectedModel,
          use_mmproj: settings.use_mmproj ? true : undefined,
          n_gpu_layers: targetNgl,
          context_size: targetCtx,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.detail || `load failed (${res.status})`)
        return
      }
      if (data.status === 'loaded' || data.status === 'already_loaded') {
        setStatus({
          loaded: true,
          model_tag: data.model_tag,
          has_mmproj: data.has_mmproj,
          context_size: data.context_size,
          n_gpu_layers: data.n_gpu_layers,
        })
      }
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }

  const handleUnload = async () => {
    if (loading) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/model/unload', { method: 'POST' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.detail || `unload failed (${res.status})`)
        return
      }
      if (data.status === 'unloaded' || data.status === 'already_unloaded') {
        setStatus({ loaded: false, model_tag: null, has_mmproj: false, context_size: null, n_gpu_layers: null })
      }
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }

  const modelCapabilities: Record<string, { text: string[]; image: boolean; notes: string }> = {
    '2b': {
      text: ['Simple primitives (cubes, cylinders)', 'Basic boolean operations'],
      image: false,
      notes: 'Fast & lightweight. Best for simple geometry.',
    },
    '4b': {
      text: ['All CAD operations', 'Complex bolts, threads, assemblies'],
      image: true,
      notes: 'Balanced quality/speed. Recommended for images & daily use.',
    },
    '9b': {
      text: ['Maximum quality', 'Complex shapes & fine details'],
      image: true,
      notes: 'Highest quality, slower. Best for complex final models.',
    },
  }

  const caps = modelCapabilities[selectedModel] || { text: [], image: Boolean(currentModel?.has_mmproj), notes: '' }

  return (
    <div className="space-y-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
      <h3 className="text-base font-semibold">{t('studio.modelManager.title')}</h3>

      <div className="space-y-1.5">
        <label className="text-sm">{t('studio.modelManager.selectModel')}</label>
        <select
          value={selectedModel}
          onChange={(e) => setSelectedModel(e.target.value)}
          className="w-full rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
        >
          {models.map((m) => (
            <option key={m.tag} value={m.tag}>
              {m.name} ({m.size_mb} MB){m.recommended ? ' ★' : ''}{m.has_mmproj ? ' · Vision' : ''}
            </option>
          ))}
        </select>
        {currentModel && !currentModel.has_mmproj && (
          <p className="text-xs text-yellow-400">{t('studio.modelManager.noMmproj')}</p>
        )}
      </div>

      {caps.notes && (
        <div className="rounded border border-[var(--border)] bg-[var(--bg)] p-3">
          <p className="mb-2 text-xs text-[var(--muted)]">{caps.notes}</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="font-medium text-[var(--cyan)]">{t('studio.modelManager.textCap')}</span>
              <ul className="ml-4 list-disc space-y-0.5">
                {caps.text.map((txt, i) => (
                  <li key={i}>{txt}</li>
                ))}
              </ul>
            </div>
            <div>
              <span className="font-medium text-[var(--cyan)]">{t('studio.modelManager.imageCap')}</span>
              <p className="ml-1">
                {currentModel?.has_mmproj ? t('studio.modelManager.yes') : t('studio.modelManager.no')}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 rounded bg-[var(--bg)] p-3 text-sm">
        <span className={`h-2.5 w-2.5 rounded-full ${status.loaded ? 'bg-green-500' : 'bg-gray-500'}`} />
        <span>
          {status.loaded
            ? `${t('studio.modelManager.loaded')} (${status.model_tag})`
            : t('studio.modelManager.unloaded')}
        </span>
        {status.loaded && (
          <>
            <span className="rounded border border-[var(--border)] px-1.5 py-0.5 text-[11px] font-mono text-[var(--cyan)]">
              {status.has_mmproj ? t('studio.modelManager.visionOn') : t('studio.modelManager.visionOff')}
            </span>
            {status.context_size && (
              <span className="rounded border border-[var(--border)] px-1.5 py-0.5 text-[11px] font-mono text-[var(--muted)]">
                ctx {status.context_size}
              </span>
            )}
          </>
        )}
      </div>

      {error && (
        <p className="rounded border border-red-500/60 bg-red-900/20 px-3 py-2 text-xs text-red-300">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <button
          onClick={handleLoad}
          disabled={loading || !selectedModel || matchesLoaded}
          className="flex-1 rounded border border-[var(--border)] bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--bg)] disabled:opacity-50"
        >
          {loading
            ? t('common.loading')
            : status.loaded && !matchesLoaded
              ? t('studio.modelManager.reload')
              : t('studio.modelManager.load')}
        </button>
        <button
          onClick={handleUnload}
          disabled={loading || !status.loaded}
          className="flex-1 rounded border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm disabled:opacity-50"
        >
          {t('studio.modelManager.unload')}
        </button>
      </div>

      <p className="text-xs text-[var(--muted)]">{t('studio.modelManager.vramHint')}</p>
    </div>
  )
}
