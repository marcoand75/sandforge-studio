import { useAppStore } from '../../store/appStore'
import { useTranslation } from 'react-i18next'

export default function Sidebar() {
  const { t, i18n } = useTranslation()
  const { language, setLanguage } = useAppStore()

  const toggle = () => {
    const next = language === 'en' ? 'it' : 'en'
    setLanguage(next)
    i18n.changeLanguage(next)
  }

  return (
    <aside className="flex flex-col items-center gap-4 border-r border-[var(--border)] bg-[var(--surface)] py-4">
      <img src="/icon.svg" alt="SandForge Studio" width="36" height="36" className="rounded-lg" />
      <button
        onClick={toggle}
        className="rounded p-2 hover:bg-[var(--elevated)]"
        aria-label={t('common.toggleLanguage')}
      >
        {language.toUpperCase()}
      </button>
    </aside>
  )
}