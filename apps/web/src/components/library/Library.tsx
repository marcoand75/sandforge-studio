import { useEffect, useState } from 'react'
import { Download, Eye, RefreshCw, Search, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAppStore } from '../../store/appStore'
import { ParamDef, useGenerationStore } from '../../store/generationStore'

interface ProjectSummary {
  id: string
  prompt?: string
  model?: string
  created?: string
  params?: ParamDef[]
  has_glb?: boolean
  glb_url?: string | null
}

export default function Library() {
  const { t } = useTranslation()
  const setJob = useGenerationStore((s) => s.setJob)
  const setActiveView = useAppStore((s) => s.setActiveView)
  const [projects, setProjects] = useState<ProjectSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [error, setError] = useState<string | null>(null)

  const fetchProjects = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/projects')
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data: ProjectSummary[] = await res.json()
      setProjects(data)
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void fetchProjects()
  }, [])

  const handleOpen = async (proj: ProjectSummary) => {
    try {
      const res = await fetch(`/api/projects/${proj.id}`)
      if (!res.ok) return
      const full = await res.json()
      setJob({
        id: full.id,
        status: full.has_glb ? 'complete' : 'failed',
        stages: [],
        code: full.code || null,
        params: full.params || [],
        glb_url: full.glb_url || null,
        error: full.has_glb ? null : t('library.noGlb'),
      })
      setActiveView('studio')
    } catch (e) {
      setError(String(e))
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm(t('library.confirmDelete'))) return
    try {
      const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setProjects((prev) => prev.filter((p) => p.id !== id))
    } catch (e) {
      setError(String(e))
    }
  }

  const filtered = projects.filter((p) => {
    if (!query.trim()) return true
    const q = query.toLowerCase()
    return (
      (p.prompt || '').toLowerCase().includes(q) ||
      (p.model || '').toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{t('library.title')}</h2>
          <p className="text-xs text-[var(--muted)]">
            {projects.length} {t('library.count')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void fetchProjects()}
          className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          <span>{t('common.refresh')}</span>
        </button>
      </div>

      <div className="relative">
        <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('library.searchPlaceholder')}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] py-2 pl-9 pr-3 text-sm"
        />
      </div>

      {error && (
        <div className="rounded-lg border border-[var(--error)]/50 bg-[var(--error)]/10 p-3 text-xs text-[var(--error)]">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[var(--muted)]">{t('common.loading')}</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">
          {t('library.empty')}
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="flex flex-col gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3.5 transition-colors hover:border-[var(--line-2)]"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="line-clamp-2 text-sm text-[var(--text)]">
                  {p.prompt || <span className="italic text-[var(--muted)]">{t('library.imageOnly')}</span>}
                </p>
                <span className="shrink-0 rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[11px] uppercase text-[var(--accent)]">
                  {p.model || '?'}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--muted)]">
                <span className="font-mono">
                  {p.id} · {(p.created || '').replace('T', ' ').slice(0, 16)}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleOpen(p)}
                    className="flex items-center gap-1 rounded border border-[var(--cyan)]/40 bg-[var(--cyan)]/10 px-2.5 py-1 text-xs font-medium text-[var(--cyan)] hover:bg-[var(--cyan)]/20"
                  >
                    <Eye size={13} />
                    <span>{t('library.open')}</span>
                  </button>
                  {p.glb_url && (
                    <a
                      href={p.glb_url}
                      download={`${p.id}.glb`}
                      className="flex items-center gap-1 rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <Download size={13} />
                      <span>GLB</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleDelete(p.id)}
                    aria-label={t('library.delete')}
                    title={t('library.delete')}
                    className="flex items-center rounded border border-[var(--border)] bg-[var(--bg)] p-1 text-[var(--muted)] hover:border-[var(--error)] hover:text-[var(--error)]"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
