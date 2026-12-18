import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

const MAX_IMAGES = 4

/** Dust contract: flatten transparency on white, sides multiples of 32, w*h <= 512^2. */
function fitImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const w = img.width
      const h = img.height
      let tw = Math.max(32, Math.round(w / 32) * 32)
      let th = Math.max(32, Math.round(h / 32) * 32)
      if (tw * th > 512 * 512) {
        const beta = Math.sqrt((w * h) / (512 * 512))
        tw = Math.max(32, Math.floor(w / beta / 32) * 32)
        th = Math.max(32, Math.floor(h / beta / 32) * 32)
      }
      const canvas = document.createElement('canvas')
      canvas.width = tw
      canvas.height = th
      const ctx = canvas.getContext('2d')
      if (!ctx) return reject(new Error('canvas unavailable'))
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, tw, th)
      ctx.drawImage(img, 0, 0, tw, th)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.92))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('unreadable image'))
    }
    img.src = url
  })
}

interface Props {
  images: string[]
  onChange: (images: string[]) => void
  disabled?: boolean
}

export default function Dropzone({ images, onChange, disabled }: Props) {
  const { t } = useTranslation()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)

  const addFiles = async (files: FileList | File[]) => {
    const next = [...images]
    for (const f of Array.from(files)) {
      if (next.length >= MAX_IMAGES || !f.type.startsWith('image/')) continue
      next.push(await fitImage(f))
    }
    onChange(next)
  }

  return (
    <div>
      <div
        className={`rounded border border-dashed p-3 text-sm ${dragOver ? 'border-[var(--accent)]' : 'border-[var(--border)]'}`}
        onDragOver={(e) => {
          e.preventDefault()
          if (!disabled) setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          if (!disabled) void addFiles(e.dataTransfer.files)
        }}
      >
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={disabled || images.length >= MAX_IMAGES}
          className="rounded border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm disabled:opacity-50"
        >
          {t('studio.addImages')}
        </button>{' '}
        <span className="text-xs">{t('studio.imagesHint')}</span>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files) void addFiles(e.target.files)
            e.target.value = ''
          }}
        />
      </div>
      {images.length > 0 && (
        <div className="mt-2 flex gap-2">
          {images.map((src, i) => (
            <div key={i} className="relative">
              <img
                src={src}
                alt={`reference ${i + 1}`}
                className="h-16 w-16 rounded border border-[var(--border)] object-cover"
              />
              <button
                type="button"
                aria-label={t('studio.removeImage')}
                onClick={() => onChange(images.filter((_, j) => j !== i))}
                disabled={disabled}
                className="absolute -right-1 -top-1 rounded-full bg-[var(--surface)] border border-[var(--border)] px-1 text-xs"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}