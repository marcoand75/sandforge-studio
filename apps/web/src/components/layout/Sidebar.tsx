import { useAppStore } from '../../store/appStore'
import { useTranslation } from 'react-i18next'

export default function Sidebar() {
  const { t } = useTranslation()
  const { language, setLanguage } = useAppStore()

  return (
    <aside className="flex flex-col items-center gap-4 border-r border-[var(--border)] bg-[var(--surface)] py-4">
      <div className="text-[var(--accent)] text-lg font-bold">SF</div>
      <button
        onClick={() => setLanguage(language === 'en' ? 'it' : 'en')}
        className="rounded p-2 hover:bg-[var(--elevated)]"
        aria-label={t('common.toggleLanguage')}
      >
        {language.toUpperCase()}
      </button>
    </aside>
  )
}