import { useTranslation } from 'react-i18next'
import { useAppStore } from '../../store/appStore'

const REPO_URL = 'https://github.com/marcoand75/sandforge-studio'

export default function StatusBar() {
  const { t } = useTranslation()
  const { language } = useAppStore()

  return (
    <footer className="flex items-center gap-4 border-t border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm">
      <span>{t('status.ready')}</span>
      <span className="text-[var(--muted)]">|</span>
      <span>{language.toUpperCase()}</span>
      <span className="ml-auto flex items-center gap-3 text-xs text-[var(--muted)]">
        <span>© {t('credits.author')}</span>
        <span>{t('credits.license')}</span>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="text-[var(--cyan)] hover:underline"
        >
          {t('credits.source')}
        </a>
      </span>
    </footer>
  )
}