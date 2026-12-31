import { useState } from 'react'
import { Check, Copy, Download } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useGenerationStore } from '../../store/generationStore'

export default function CodePanel() {
  const { t } = useTranslation()
  const job = useGenerationStore((s) => s.job)
  const [copied, setCopied] = useState(false)
  const code = job?.code ?? ''
  const params = job?.params ?? []
  const lineCount = code ? code.split('\n').length : 0

  const handleCopy = async () => {
    if (!code) return
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard unavailable */
    }
  }

  const handleDownload = () => {
    if (!code) return
    const blob = new Blob([code], { type: 'text/x-python' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sandforge-${job?.id || 'model'}.py`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <span>{t('code.title')}</span>
          {lineCount > 0 && (
            <span className="rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted)]">
              {lineCount} {t('code.lines')}
            </span>
          )}
        </h3>
        {code && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="flex items-center gap-1 rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs text-[var(--text-2)] transition-colors hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
            >
              {copied ? <Check size={13} className="text-[var(--success)]" /> : <Copy size={13} />}
              <span>{copied ? t('code.copied') : t('code.copy')}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center gap-1 rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs text-[var(--text-2)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Download size={13} />
              <span>.py</span>
            </button>
          </div>
        )}
      </div>

      {code ? (
        <>
          <pre className="max-h-64 w-full overflow-auto whitespace-pre-wrap rounded border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-xs leading-relaxed text-[var(--text-2)]">
            {code}
          </pre>
          {params.length > 0 && (
            <div className="pt-1">
              <p className="mb-1.5 text-xs text-[var(--muted)]">{t('code.params')}</p>
              <div className="flex flex-wrap gap-1.5">
                {params.map((p) => (
                  <span
                    key={p.name}
                    className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--cyan)]"
                  >
                    {p.name}: {String(p.default)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <p className="text-xs text-[var(--muted)]">{t('code.empty')}</p>
      )}
    </div>
  )
}
