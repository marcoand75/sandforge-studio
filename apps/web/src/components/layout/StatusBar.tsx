import { useTranslation } from 'react-i18next'
import { useAppStore } from '../../store/appStore'
import { useGenerationStore } from '../../store/generationStore'

const REPO_URL = 'https://github.com/marcoand75/sandforge-studio'
const HUB_URL = 'https://marcoand75.github.io/'
const SITE_URL = 'https://marcoand75.github.io/sandforge-studio/'

export default function StatusBar() {
  const { t } = useTranslation()
  const { language } = useAppStore()
  const appVersion = useGenerationStore((s) => s.appVersion)
  const busy = useGenerationStore((s) => s.busy)
  const hardware = useGenerationStore((s) => s.hardware)

  return (
    <footer className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-xs text-[var(--text-2)]">
      <span className="flex items-center gap-1.5">
        <span
          className={`h-2 w-2 rounded-full ${
            busy ? 'animate-pulse bg-[var(--accent)]' : hardware ? 'bg-[var(--success)]' : 'bg-[var(--muted)]'
          }`}
        />
        <span className="font-medium">{busy ? t('studio.generating') : t('status.ready')}</span>
      </span>
      <span className="text-[var(--border)]">|</span>
      <span className="font-mono text-[var(--muted)]">v{appVersion}</span>
      <span className="text-[var(--border)]">|</span>
      <span className="font-mono uppercase text-[var(--muted)]">{language}</span>
      {hardware && hardware.gpu_name && hardware.gpu_name !== 'Unknown' && (
        <>
          <span className="hidden text-[var(--border)] sm:inline">|</span>
          <span className="hidden font-mono text-[var(--muted)] sm:inline">
            {hardware.gpu_name} · {hardware.vram_gb.toFixed(1)} GB
          </span>
        </>
      )}
      <span className="ml-auto flex flex-wrap items-center gap-3 text-[11px] text-[var(--muted)]">
        <a href={HUB_URL} target="_blank" rel="noreferrer" className="hover:text-[var(--accent)] hover:underline">
          © {t('credits.author')}
        </a>
        <span>{t('credits.license')}</span>
        <a href={SITE_URL} target="_blank" rel="noreferrer" className="hover:text-[var(--cyan)] hover:underline">
          {t('credits.docs')}
        </a>
        <a href={REPO_URL} target="_blank" rel="noreferrer" className="text-[var(--cyan)] hover:underline">
          {t('credits.source')}
        </a>
      </span>
    </footer>
  )
}
