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

export interface HardwareInfo {
  gpu_name: string
  vram_gb: number
  profile: string
  recommended_model: string
}

export interface GenerationSettings {
  // LLM sampling
  temperature?: number
  max_tokens?: number
  top_p?: number
  top_k?: number
  repeat_penalty?: number
  seed?: number
  // Dust contract
  form?: 'flat' | 'parts'
  joints?: boolean
  bbox?: { min: number[]; max: number[] }
  largest_dimension?: number
  // Model runtime
  n_gpu_layers?: number
  context_size?: number
  use_mmproj?: boolean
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
  hardware: HardwareInfo | null
  loadModels: () => Promise<void>
  loadHardware: () => Promise<void>
  setSelectedModel: (tag: string) => void
  generate: (prompt: string, images?: string[], settings?: GenerationSettings) => Promise<void>
  setSettings: (settings: GenerationSettings) => void
  settings: GenerationSettings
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

  setSettings: (settings) => set((state) => ({ settings: { ...state.settings, ...settings } })),

  loadHardware: async () => {
    try {
      const res = await fetch('/api/hardware')
      if (!res.ok) return
      const hardware: HardwareInfo = await res.json()
      set({ hardware })
    } catch {
      /* backend offline */
    }
  },

  settings: {
    temperature: 0.2,
    max_tokens: 2048,
    top_p: 0.95,
    top_k: 40,
    repeat_penalty: 1.1,
    seed: -1,
    form: 'flat',
    joints: false,
    n_gpu_layers: 99,
    context_size: 6144,
    use_mmproj: false,
  },

  hardware: null,

  generate: async (prompt, images, settings) => {
    set({ busy: true, job: null })
    const basePayload = { 
      prompt, 
      model: get().selectedModel || undefined, 
      images: images?.length ? images : undefined,
      ...get().settings,
      ...settings,
    }
    // Clean undefined values
    const payload = Object.fromEntries(
      Object.entries(basePayload).filter(([, v]) => v !== undefined)
    )
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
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