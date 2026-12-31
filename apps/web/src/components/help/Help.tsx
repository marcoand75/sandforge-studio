import { useEffect, useState } from 'react'
import { ExternalLink, RefreshCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useGenerationStore } from '../../store/generationStore'

interface DiagnosticsData {
  version: string
  python: string
  platform: string
  gpu_name: string
  vram_gb: number
  vram_free_gb: number
  system_ram_gb: number
  disk_free_gb: number
  profile: string
  recommended_model: string
  models_dir: string
  models_count: number
  mmproj_count: number
  llama_server_ready: boolean
  sand3d_venv_ready: boolean
  projects_count: number
  model_loaded: boolean
}

const LINKS = {
  hub: 'https://marcoand75.github.io/',
  site: 'https://marcoand75.github.io/sandforge-studio/',
  repo: 'https://github.com/marcoand75/sandforge-studio',
  releases: 'https://github.com/marcoand75/sandforge-studio/releases',
  email: 'mailto:marcoand75@gmail.com',
}

export default function Help() {
  const { t } = useTranslation()
  const appVersion = useGenerationStore((s) => s.appVersion)
  const [diag, setDiag] = useState<DiagnosticsData | null>(null)
  const [loading, setLoading] = useState(false)

  const fetchDiagnostics = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/diagnostics')
      if (res.ok) setDiag(await res.json())
    } catch {
      /* backend offline */
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void fetchDiagnostics()
  }, [])

  const statusPill = (ok: boolean, yesLabel: string, noLabel: string) => (
    <span
      className={`rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
        ok
          ? 'bg-[var(--success)]/15 text-[var(--success)]'
          : 'bg-[var(--error)]/15 text-[var(--error)]'
      }`}
    >
      {ok ? yesLabel : noLabel}
    </span>
  )

  return (
    <div className="space-y-5 p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">{t('help.title')}</h2>
        <span className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-xs text-[var(--cyan)]">
          v{diag?.version || appVersion}
        </span>
      </div>

      {/* Diagnostics */}
      <section className="space-y-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--cyan)]">{t('help.diagnostics')}</h3>
          <button
            type="button"
            onClick={() => void fetchDiagnostics()}
            className="flex items-center gap-1 rounded border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs hover:border-[var(--cyan)]"
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            <span>{t('common.refresh')}</span>
          </button>
        </div>

        {diag ? (
          <dl className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
            <div className="rounded border border-[var(--border)] bg-[var(--bg)] p-2.5">
              <dt className="text-[var(--muted)]">GPU / VRAM</dt>
              <dd className="mt-0.5 font-mono">{diag.gpu_name} · {diag.vram_gb} GB</dd>
            </div>
            <div className="rounded border border-[var(--border)] bg-[var(--bg)] p-2.5">
              <dt className="text-[var(--muted)]">RAM / Disk Free</dt>
              <dd className="mt-0.5 font-mono">{diag.system_ram_gb} GB / {diag.disk_free_gb} GB</dd>
            </div>
            <div className="rounded border border-[var(--border)] bg-[var(--bg)] p-2.5">
              <dt className="text-[var(--muted)]">{t('help.modelsFound')}</dt>
              <dd className="mt-0.5 font-mono">{diag.models_count} ({diag.mmproj_count} mmproj)</dd>
            </div>
            <div className="rounded border border-[var(--border)] bg-[var(--bg)] p-2.5">
              <dt className="text-[var(--muted)]">{t('help.profileRec')}</dt>
              <dd className="mt-0.5 font-mono">{diag.profile} → {diag.recommended_model.toUpperCase()}</dd>
            </div>
            <div className="flex items-center justify-between rounded border border-[var(--border)] bg-[var(--bg)] p-2.5">
              <dt className="text-[var(--muted)]">llama-server</dt>
              <dd>{statusPill(diag.llama_server_ready, 'OK', 'MISSING')}</dd>
            </div>
            <div className="flex items-center justify-between rounded border border-[var(--border)] bg-[var(--bg)] p-2.5">
              <dt className="text-[var(--muted)]">sand3d-venv</dt>
              <dd>{statusPill(diag.sand3d_venv_ready, 'OK', 'MISSING')}</dd>
            </div>
            <div className="rounded border border-[var(--border)] bg-[var(--bg)] p-2.5 sm:col-span-2">
              <dt className="text-[var(--muted)]">MODELS_DIR</dt>
              <dd className="mt-0.5 break-all font-mono text-[11px]">{diag.models_dir}</dd>
            </div>
          </dl>
        ) : (
          <p className="text-xs text-[var(--muted)]">{t('help.diagnosticsOffline')}</p>
        )}
      </section>

      {/* About & Author */}
      <section className="space-y-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
        <h3 className="text-sm font-semibold text-[var(--accent)]">{t('help.aboutTitle')}</h3>
        <p className="text-xs leading-relaxed text-[var(--text-2)]">{t('help.aboutDesc')}</p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <a
            href={LINKS.site}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-2 hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
          >
            <span>{t('credits.docs')}</span>
            <ExternalLink size={12} />
          </a>
          <a
            href={LINKS.repo}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-2 hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
          >
            <span>GitHub Repo</span>
            <ExternalLink size={12} />
          </a>
          <a
            href={LINKS.hub}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-2 hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <span>marcoand75.github.io</span>
            <ExternalLink size={12} />
          </a>
          <a
            href={LINKS.releases}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-2 hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <span>Releases</span>
            <ExternalLink size={12} />
          </a>
        </div>
        <p className="text-[11px] text-[var(--muted)]">
          © 2026 Marco Andreacchio (marcoand75) · MIT License ·{' '}
          <a href={LINKS.email} className="text-[var(--cyan)] hover:underline">
            marcoand75@gmail.com
          </a>
        </p>
      </section>

      {/* Third-party attributions */}
      <section className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 text-xs">
        <h3 className="text-sm font-semibold">{t('help.creditsTitle')}</h3>
        <ul className="space-y-1 text-[var(--text-2)]">
          <li>• <strong>Dust Research (`dust-research-v1`)</strong> — Sandflow (2B / 4B / 9B)</li>
          <li>• <strong>Sand3D</strong> — Parametric Python-to-3D CAD engine</li>
          <li>• <strong>llama.cpp</strong> — Local GGUF inference server (MIT)</li>
          <li>• <strong>React Three Fiber / Three.js / FastAPI</strong> — MIT</li>
        </ul>
      </section>
    </div>
  )
}
