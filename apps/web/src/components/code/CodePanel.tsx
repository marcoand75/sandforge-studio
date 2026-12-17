import { useTranslation } from 'react-i18next'
import { useGenerationStore } from '../../store/generationStore'

export default function CodePanel() {
  const { t } = useTranslation()
  const job = useGenerationStore((s) => s.job)
  const code = job?.code ?? ''
  const params = job?.params ?? []

  return (
    <div className="space-y-2">
      <h3 className="font-semibold">{t('code.title')}</h3>
      {code ? (
        <>
          <pre className="max-h-64 w-full overflow-auto whitespace-pre-wrap rounded border border-[var(--border)] bg-[var(--surface)] p-3 font-mono text-sm">
            {code}
          </pre>
          {params.length > 0 && (
            <div>
              <p className="mb-1 text-sm text-[var(--muted)]">{t('code.params')}</p>
              <div className="flex flex-wrap gap-2">
                {params.map((p) => (
                  <span
                    key={p.name}
                    className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-xs"
                  >
                    {p.name}: {String(p.default)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <p className="text-sm text-[var(--muted)]">{t('code.empty')}</p>
      )}
    </div>
  )
}