import { useTranslation } from 'react-i18next'
import { useAppStore } from '../../store/appStore'

export default function StatusBar() {
  const { t } = useTranslation()
  const { language } = useAppStore()

  return (
    <footer className="flex items-center gap-4 border-t border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm">
      <span>{t('status.ready')}</span>
      <span className="text-[var(--muted)]">|</span>
      <span>{language.toUpperCase()}</span>
    </footer>
  )
}