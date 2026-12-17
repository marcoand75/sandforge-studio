import { useTranslation } from 'react-i18next'

export default function Library() {
  const { t } = useTranslation()
  
  return (
    <div className="p-6 space-y-4">
      <h2 className="text-xl font-semibold">{t('library.title')}</h2>
      <div className="grid grid-cols-3 gap-4">
        <p className="text-[var(--muted)]">{t('library.empty')}</p>
      </div>
    </div>
  )
}