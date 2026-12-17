import { useState } from 'react'
import { useTranslation } from 'react-i18next'

export default function Help() {
  const { t } = useTranslation()
  const [showDiagnostics, setShowDiagnostics] = useState(false)

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-xl font-semibold">{t('help.title')}</h2>
      <button
        onClick={() => setShowDiagnostics(true)}
        className="rounded bg-[var(--surface)] border border-[var(--border)] px-4 py-2"
      >
        {t('help.diagnostics')}
      </button>
      {showDiagnostics && (
        <div className="rounded border border-[var(--border)] bg-[var(--surface)] p-4">
          <p>{t('help.diagnosticsInfo')}</p>
        </div>
      )}
    </div>
  )
}