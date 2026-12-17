import { useState } from 'react'
import { useTranslation } from 'react-i18next'

export default function CodePanel() {
  const { t } = useTranslation()
  const [code, setCode] = useState('')
  const [isEditing, setIsEditing] = useState(false)

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">{t('code.title')}</h3>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="text-sm text-[var(--cyan)]"
        >
          {isEditing ? t('code.viewOnly') : t('code.edit')}
        </button>
      </div>
      <textarea
        className="w-full rounded border border-[var(--border)] bg-[var(--surface)] p-3 font-mono text-sm"
        rows={10}
        value={code}
        onChange={(e) => setCode(e.target.value)}
        readOnly={!isEditing}
      />
    </div>
  )
}