import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

const MAX_IMAGES = 4

interface FittedImage {
  dataUrl: string
  width: number
  height: number
}

/** Dust contract: flatten transparency on white, sides multiples of 32, w*h <= 512^2. */
function fitImage(file: File): Promise<FittedImage> {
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
      if (!ctx) {
        URL.revokeObjectURL(url)
        return reject(new Error('canvas unavailable'))
      }
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, tw, th)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, tw, th)
      URL.revokeObjectURL(url)
      resolve({
        dataUrl: canvas.toDataURL('image/png'),
        width: tw,
        height: th,
      })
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
  const [sizes, setSizes] = useState<string[]>([])

  const addFiles = async (files: FileList | File[]) => {
    const next = [...images]
    const nextSizes = [...sizes]
    for (const f of Array.from(files)) {
      if (next.length >= MAX_IMAGES || !f.type.startsWith('image/')) continue
      const fitted = await fitImage(f)
      next.push(fitted.dataUrl)
      nextSizes.push(`${fitted.width}×${fitted.height}`)
    }
    setSizes(nextSizes)
    onChange(next)
  }

  const removeAt = (idx: number) => {
    setSizes((prev) => prev.filter((_, j) => j !== idx))
    onChange(images.filter((_, j) => j !== idx))
  }

  return (
    <div>
      <div
        className={`rounded border border-dashed p-3 text-sm transition-colors ${
          dragOver ? 'border-[var(--accent)] bg-[var(--surface)]' : 'border-[var(--border)]'
        }`}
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
        <span className="text-xs text-[var(--muted)]">{t('studio.imagesHint')}</span>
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
        <div className="mt-2 flex flex-wrap gap-2">
          {images.map((src, i) => (
            <div key={i} className="relative flex flex-col items-center">
              <img
                src={src}
                alt={`reference ${i + 1}`}
                className="h-16 w-16 rounded border border-[var(--border)] bg-white object-contain"
              />
              {sizes[i] && (
                <span className="mt-0.5 font-mono text-[10px] text-[var(--muted)]">{sizes[i]}</span>
              )}
              <button
                type="button"
                aria-label={t('studio.removeImage')}
                onClick={() => removeAt(i)}
                disabled={disabled}
                className="absolute -right-1 -top-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-1 text-xs leading-tight"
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
