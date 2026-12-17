import { useTranslation } from 'react-i18next'

export default function TopBar() {
  const { t } = useTranslation()
  return (
    <header className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2">
      <h1 className="text-lg font-semibold">{t('app.title')}</h1>
    </header>
  )
}