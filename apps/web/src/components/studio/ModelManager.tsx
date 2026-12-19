import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGenerationStore } from '../../store/generationStore'

export default function ModelManager() {
  const { t } = useTranslation()
  const { models, selectedModel, setSelectedModel, settings } = useGenerationStore()
  const [status, setStatus] = useState<{ loaded: boolean; model_tag: string | null }>({ loaded: false, model_tag: null })
  const [loading, setLoading] = useState(false)

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/model/status')
      if (res.ok) {
        const data = await res.json()
        setStatus(data)
      }
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    fetchStatus()
    const interval = setInterval(fetchStatus, 5000)
    return () => clearInterval(interval)
  }, [])

  const handleLoad = async () => {
    if (!selectedModel || loading) return
    setLoading(true)
    try {
      const res = await fetch('/api/model/load', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: selectedModel,
          use_mmproj: settings.use_mmproj,
          n_gpu_layers: settings.n_gpu_layers,
          context_size: settings.context_size,
        }),
      })
      const data = await res.json()
      if (data.status === 'loaded' || data.status === 'already_loaded') {
        setStatus({ loaded: true, model_tag: data.model_tag })
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const handleUnload = async () => {
    if (loading) return
    setLoading(true)
    try {
      const res = await fetch('/api/model/unload', { method: 'POST' })
      const data = await res.json()
      if (data.status === 'unloaded' || data.status === 'already_unloaded') {
        setStatus({ loaded: false, model_tag: null })
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const currentModel = models.find((m) => m.tag === selectedModel)

  // Model capability info
  const modelCapabilities: Record<string, { text: string[]; image: boolean; notes: string }> = {
    '2b': {
      text: ['Simple primitives (cubes, cylinders)', 'Basic boolean operations'],
      image: false,
      notes: 'Limited to simple geometry. Fails on complex operations (revolve, bolts, image-to-3D).'
    },
    '4b': {
      text: ['All CAD operations', 'Complex bolts, threads, assemblies'],
      image: true,
      notes: 'Balanced quality/speed. Best for most use cases. Recommended for images.'
    },
    '9b': {
      text: ['Maximum quality', 'Complex organic shapes, fine details'],
      image: true,
      notes: 'Highest quality. Slower. Best for final production models.'
    }
  }

  const caps = modelCapabilities[selectedModel] || { text: [], image: false, notes: '' }

  return (
    <div className="space-y-3 p-4 border border-[var(--border)] rounded-lg bg-[var(--surface)]">
      <h3 className="text-lg font-semibold">{t('studio.modelManager.title')}</h3>

      {/* Model Selector */}
      <div className="space-y-2">
        <label className="text-sm">{t('studio.modelManager.selectModel')}</label>
        <select
          value={selectedModel}
          onChange={(e) => setSelectedModel(e.target.value)}
          className="w-full rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
        >
          {models.map((m) => (
            <option key={m.tag} value={m.tag}>
              {m.name} ({m.size_mb} MB){m.recommended && ' ★'}
            </option>
          ))}
        </select>
        {currentModel && !currentModel.has_mmproj && (
          <p className="text-xs text-yellow-400">{t('studio.modelManager.noMmproj')}</p>
        )}
      </div>

      {/* Capability Info */}
      <div className="p-3 rounded bg-[var(--bg)] border border-[var(--border)]">
        <p className="text-xs text-[var(--muted)] mb-2">{caps.notes}</p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="font-medium text-[var(--cyan)]">{t('studio.modelManager.textCap')}</span>
            <ul className="ml-4 list-disc space-y-1">
              {caps.text.map((txt, i) => <li key={i}>{txt}</li>)}
            </ul>
          </div>
          <div>
            <span className="font-medium text-[var(--cyan)]">{t('studio.modelManager.imageCap')}</span>
            <p className="ml-4">{caps.image ? t('studio.modelManager.yes') : t('studio.model.modelManager.no')}</p>
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="flex items-center gap-3 p-3 rounded bg-[var(--bg)]">
        <span className={`w-3 h-3 rounded-full ${status.loaded ? 'bg-green-500' : 'bg-gray-500'}`} />
        <span className="text-sm">
          {status.loaded
            ? t('studio.modelManager.loaded', { model: status.model_tag || '' })
            : t('studio.modelManager.unloaded')}
        </span>
        {status.model_tag && (
          <span className="text-xs text-[var(--muted)]">({status.model_tag})</span>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={handleLoad}
          disabled={loading || status.loaded || !selectedModel}
          className="flex-1 rounded border border-[var(--border)] bg-[var(--accent)] text-[var(--bg)] px-4 py-2 disabled:opacity-50"
        >
          {loading ? t('common.loading') : t('studio.modelManager.load')}
        </button>
        <button
          onClick={handleUnload}
          disabled={loading || !status.loaded}
          className="flex-1 rounded border border-[var(--border)] bg-[var(--bg)] px-4 py-2 disabled:opacity-50"
        >
          {t('studio.modelManager.unload')}
        </button>
      </div>

      {/* VRAM Hint */}
      <p className="text-xs text-[var(--muted)]">
        {t('studio.modelManager.vramHint')}
      </p>
    </div>
  )
}