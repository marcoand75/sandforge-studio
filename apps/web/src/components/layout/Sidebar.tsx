import { FolderKanban, HelpCircle, Sparkles, Wrench } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { AppView, useAppStore } from '../../store/appStore'

export default function Sidebar() {
  const { t, i18n } = useTranslation()
  const { language, setLanguage, activeView, setActiveView, wizardComplete } = useAppStore()

  const toggleLang = () => {
    const next = language === 'en' ? 'it' : 'en'
    setLanguage(next)
    void i18n.changeLanguage(next)
  }

  const navItems: { id: AppView; icon: typeof Sparkles; label: string }[] = [
    { id: 'studio', icon: Sparkles, label: t('nav.studio') },
    { id: 'library', icon: FolderKanban, label: t('nav.library') },
    { id: 'help', icon: HelpCircle, label: t('nav.help') },
  ]

  return (
    <aside className="flex flex-col items-center gap-2 border-r border-[var(--border)] bg-[var(--surface)] py-3">
      <button
        type="button"
        onClick={() => setActiveView(wizardComplete ? 'studio' : 'wizard')}
        className="mb-2 rounded-lg p-1 transition-transform hover:scale-105"
        title="SandForge Studio"
        aria-label="SandForge Studio"
      >
        <img src="/icon.svg" alt="SandForge Studio" width="36" height="36" className="rounded-lg" />
      </button>

      <nav className="flex flex-col items-center gap-1.5" aria-label={t('nav.label')}>
        {navItems.map(({ id, icon: Icon, label }) => {
          const active = activeView === id && (id !== 'studio' || wizardComplete)
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveView(id)}
              title={label}
              aria-label={label}
              aria-current={active ? 'page' : undefined}
              className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                active
                  ? 'border-[var(--accent)]/60 bg-[var(--accent)]/15 text-[var(--accent)]'
                  : 'border-transparent text-[var(--muted)] hover:bg-[var(--elevated)] hover:text-[var(--text)]'
              }`}
            >
              <Icon size={18} />
            </button>
          )
        })}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={() => setActiveView('wizard')}
          title={t('wizard.openSetup')}
          aria-label={t('wizard.openSetup')}
          className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
            activeView === 'wizard'
              ? 'border-[var(--cyan)]/60 bg-[var(--cyan)]/15 text-[var(--cyan)]'
              : 'border-transparent text-[var(--muted)] hover:bg-[var(--elevated)] hover:text-[var(--text)]'
          }`}
        >
          <Wrench size={17} />
        </button>

        <button
          type="button"
          onClick={toggleLang}
          className="flex h-9 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-2)] text-[11px] font-bold tracking-wider text-[var(--text-2)] transition-colors hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
          aria-label={t('common.toggleLanguage')}
          title={t('common.toggleLanguage')}
        >
          {language.toUpperCase()}
        </button>
      </div>
    </aside>
  )
}
