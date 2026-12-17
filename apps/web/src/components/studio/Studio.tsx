import { useState } from 'react'
import { useTranslation } from 'react-i18next'

export default function Studio() {
  const { t } = useTranslation()
  const [prompt, setPrompt] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGenerate = async () => {
    setIsGenerating(true)
    // Placeholder: would call /api/generate
    setTimeout(() => setIsGenerating(false), 2000)
  }

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-xl font-semibold">{t('studio.title')}</h2>
      <textarea
        className="w-full rounded border border-[var(--border)] bg-[var(--surface)] p-3"
        placeholder={t('studio.promptPlaceholder')}
        rows={4}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
      />
      <button
        onClick={handleGenerate}
        disabled={isGenerating || !prompt.trim()}
        className="rounded bg-[var(--accent)] px-4 py-2 text-[var(--bg)] disabled:opacity-50"
      >
        {isGenerating ? t('studio.generating') : t('studio.generate')}
      </button>
    </div>
  )
}