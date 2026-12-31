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
  vram_free_gb?: number
  vram_estimate_gb?: number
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

export type PresetId = 'official' | 'precise' | 'parts' | 'creative'

export const SETTING_PRESETS: Record<PresetId, Required<Pick<GenerationSettings,
  'temperature' | 'max_tokens' | 'top_p' | 'top_k' | 'repeat_penalty' | 'seed' | 'form' | 'joints' | 'n_gpu_layers' | 'context_size'
>>> = {
  official: {
    temperature: 0.0,
    max_tokens: 15000,
    top_p: 1.0,
    top_k: 40,
    repeat_penalty: 1.05,
    seed: -1,
    form: 'flat',
    joints: false,
    n_gpu_layers: 99,
    context_size: 16384,
  },
  precise: {
    temperature: 0.0,
    max_tokens: 15000,
    top_p: 0.95,
    top_k: 20,
    repeat_penalty: 1.1,
    seed: 42,
    form: 'flat',
    joints: false,
    n_gpu_layers: 99,
    context_size: 16384,
  },
  parts: {
    temperature: 0.1,
    max_tokens: 15000,
    top_p: 0.95,
    top_k: 40,
    repeat_penalty: 1.05,
    seed: -1,
    form: 'parts',
    joints: true,
    n_gpu_layers: 99,
    context_size: 16384,
  },
  creative: {
    temperature: 0.5,
    max_tokens: 12000,
    top_p: 0.9,
    top_k: 50,
    repeat_penalty: 1.05,
    seed: -1,
    form: 'flat',
    joints: false,
    n_gpu_layers: 99,
    context_size: 16384,
  },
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
  truncated?: boolean
}

interface GenerationState {
  models: ModelOption[]
  selectedModel: string
  job: JobSnapshot | null
  busy: boolean
  hardware: HardwareInfo | null
  appVersion: string
  loadModels: () => Promise<ModelOption[]>
  loadHardware: () => Promise<HardwareInfo | null>
  loadVersion: () => Promise<string>
  setSelectedModel: (tag: string) => void
  setJob: (job: JobSnapshot | null) => void
  generate: (prompt: string, images?: string[], settings?: GenerationSettings) => Promise<void>
  setSettings: (settings: GenerationSettings) => void
  settings: GenerationSettings
}

export const useGenerationStore = create<GenerationState>((set, get) => ({
  models: [],
  selectedModel: '',
  job: null,
  busy: false,
  appVersion: '0.2.0',

  loadModels: async () => {
    try {
      const res = await fetch('/api/models')
      if (!res.ok) return []
      const models: ModelOption[] = await res.json()
      const current = get().selectedModel
      const stillValid = models.some((m) => m.tag === current)
      const preferred = models.find((m) => m.recommended)?.tag ?? models[0]?.tag ?? ''
      set({ models, selectedModel: stillValid ? current : preferred })
      return models
    } catch {
      /* backend offline: selector stays empty */
      return []
    }
  },

  setSelectedModel: (tag) => set({ selectedModel: tag }),

  setJob: (job) => set({ job }),

  loadVersion: async () => {
    try {
      const res = await fetch('/api/version')
      if (!res.ok) return get().appVersion
      const data = await res.json()
      const version = String(data.version || get().appVersion)
      set({ appVersion: version })
      return version
    } catch {
      return get().appVersion
    }
  },

  setSettings: (settings) => set((state) => ({ settings: { ...state.settings, ...settings } })),

  loadHardware: async () => {
    try {
      const res = await fetch('/api/hardware')
      if (!res.ok) return null
      const hardware: HardwareInfo = await res.json()
      set({ hardware })
      return hardware
    } catch {
      /* backend offline */
      return null
    }
  },

  settings: {
    ...SETTING_PRESETS.official,
    use_mmproj: false,
  },

  hardware: null,

  generate: async (prompt, images, settings) => {
    set({ busy: true, job: null })
    const hasImages = Boolean(images && images.length > 0)
    const basePayload = {
      prompt,
      model: get().selectedModel || undefined,
      images: hasImages ? images : undefined,
      ...get().settings,
      ...settings,
      // Automatically enable mmproj when images are attached
      use_mmproj: hasImages ? true : (settings?.use_mmproj ?? get().settings.use_mmproj),
    }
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
