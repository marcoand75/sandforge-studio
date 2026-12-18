import { create } from 'zustand'

export interface ParamDef {
  name: string
  type: string
  default: number | string | boolean
  min?: number
  max?: number
  step?: number
  label?: string
}

export interface ModelOption {
  tag: string
  name: string
  size_mb: number
  recommended?: boolean
  has_mmproj?: boolean
}

interface JobStage {
  name: string
  status: 'running' | 'complete' | 'failed'
  progress: number
}

export interface JobSnapshot {
  id: string
  status: 'queued' | 'running' | 'complete' | 'failed'
  stages: JobStage[]
  code: string | null
  params: ParamDef[]
  glb_url: string | null
  error: string | null
}

interface GenerationState {
  models: ModelOption[]
  selectedModel: string
  job: JobSnapshot | null
  busy: boolean
  loadModels: () => Promise<void>
  setSelectedModel: (tag: string) => void
  generate: (prompt: string, images?: string[]) => Promise<void>
}

export const useGenerationStore = create<GenerationState>((set, get) => ({
  models: [],
  selectedModel: '',
  job: null,
  busy: false,

  loadModels: async () => {
    try {
      const res = await fetch('/api/models')
      if (!res.ok) return
      const models: ModelOption[] = await res.json()
      const preferred = models.find((m) => m.recommended)?.tag ?? models[0]?.tag ?? ''
      set({ models, selectedModel: get().selectedModel || preferred })
    } catch {
      /* backend offline: selector stays empty */
    }
  },

  setSelectedModel: (tag) => set({ selectedModel: tag }),

  generate: async (prompt, images) => {
    set({ busy: true, job: null })
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, model: get().selectedModel || undefined, images: images?.length ? images : undefined }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.detail || `generate failed (${res.status})`)
      }
      const { job_id } = await res.json()
      for (;;) {
        await new Promise((r) => setTimeout(r, 1000))
        const jr = await fetch(`/api/jobs/${job_id}`)
        if (!jr.ok) continue
        const job: JobSnapshot = await jr.json()
        set({ job })
        if (job.status === 'complete' || job.status === 'failed') break
      }
    } catch (err) {
      set({
        job: { id: '', status: 'failed', stages: [], code: null, params: [], glb_url: null, error: String(err) },
      })
    } finally {
      set({ busy: false })
    }
  },
}))