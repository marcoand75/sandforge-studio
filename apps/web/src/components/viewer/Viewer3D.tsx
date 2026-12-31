import { Component, ComponentRef, ErrorInfo, ReactNode, Suspense, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Grid, OrbitControls, useGLTF, useProgress } from '@react-three/drei'
import { Box, Download, Grid3x3, RotateCcw, RotateCw } from 'lucide-react'
import * as THREE from 'three'
import { useTranslation } from 'react-i18next'
import { useGenerationStore } from '../../store/generationStore'

const EDGE_COLOR = '#cbd5e1'

class ViewerErrorBoundary extends Component<
  { children: ReactNode; resetKey: string | null },
  { error: string | null }
> {
  state = { error: null as string | null }

  static getDerivedStateFromError(error: Error) {
    return { error: error.message || 'Failed to render 3D model' }
  }

  componentDidUpdate(prevProps: { resetKey: string | null }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null })
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Viewer3D error:', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-[var(--error)]">
          {this.state.error}
        </div>
      )
    }
    return this.props.children
  }
}

function Model({ url, showEdges }: { url: string; showEdges: boolean }) {
  const gltf = useGLTF(url)
  const scene = gltf.scene
  const { position, scale, edges } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const maxDim = Math.max(size.x, size.y, size.z) || 1
    const s = 2 / maxDim

    const edgeGroup = new THREE.Group()
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh
      if (!mesh.isMesh || !mesh.geometry) return
      const line = new THREE.LineSegments(
        new THREE.EdgesGeometry(mesh.geometry, 25),
        new THREE.LineBasicMaterial({ color: EDGE_COLOR, transparent: true, opacity: 0.45 }),
      )
      line.position.copy(mesh.position)
      line.rotation.copy(mesh.rotation)
      line.scale.copy(mesh.scale)
      edgeGroup.add(line)
    })

    return { position: center.clone().multiplyScalar(-s), scale: s, edges: edgeGroup }
  }, [scene])

  return (
    <>
      <primitive object={scene} position={position} scale={scale} />
      {showEdges && <primitive object={edges} position={position} scale={scale} />}
    </>
  )
}

export default function Viewer3D() {
  const { t } = useTranslation()
  const job = useGenerationStore((s) => s.job)
  const busy = useGenerationStore((s) => s.busy)
  const glbUrl = job && job.status === 'complete' ? job.glb_url : null
  const runningStage = job?.stages.find((s) => s.status === 'running')
  const { active, progress } = useProgress()

  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null)
  const [autoRotate, setAutoRotate] = useState(true)
  const [showEdges, setShowEdges] = useState(true)
  const [showGrid, setShowGrid] = useState(true)

  const handleReset = () => {
    if (controlsRef.current) {
      controlsRef.current.reset()
    }
  }

  const toolBtn = (on: boolean) =>
    `flex h-8 w-8 items-center justify-center rounded-md border text-xs transition-colors ${
      on
        ? 'border-[var(--cyan)]/60 bg-[var(--cyan)]/15 text-[var(--cyan)]'
        : 'border-[var(--border)] bg-[var(--surface)]/85 text-[var(--muted)] hover:border-[var(--line-2)] hover:text-[var(--text)]'
    }`

  return (
    <div className="relative bg-[var(--elevated)]">
      {/* Subtle radial studio backdrop */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 38%, rgba(56,189,248,0.08), transparent 62%), radial-gradient(circle at 80% 85%, rgba(255,169,64,0.06), transparent 55%)',
        }}
      />

      <ViewerErrorBoundary resetKey={glbUrl}>
        <Canvas dpr={[1, 2]} camera={{ position: [3, 2.5, 3], fov: 45 }}>
          <ambientLight intensity={0.4} />
          <directionalLight position={[4, 6, 4]} intensity={1.7} />
          <directionalLight position={[-5, 2, -3]} intensity={0.55} color="#bfdbfe" />
          <directionalLight position={[0, 3, -6]} intensity={0.9} />
          {showGrid && (
            <Grid
              position={[0, -1.06, 0]}
              args={[12, 12]}
              cellSize={0.5}
              cellThickness={0.5}
              cellColor="#272136"
              sectionSize={2}
              sectionThickness={1}
              sectionColor="#332b4a"
              fadeDistance={10}
              fadeStrength={1}
            />
          )}
          {glbUrl && (
            <Suspense fallback={null}>
              <Model key={glbUrl} url={glbUrl} showEdges={showEdges} />
            </Suspense>
          )}
          {glbUrl && (
            <ContactShadows position={[0, -1.05, 0]} opacity={0.45} scale={6} blur={2.4} far={2.2} />
          )}
          <OrbitControls
            ref={controlsRef}
            makeDefault
            autoRotate={autoRotate && Boolean(glbUrl)}
            autoRotateSpeed={1.6}
          />
        </Canvas>
      </ViewerErrorBoundary>

      {/* Floating Toolbar */}
      <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--obsidian)]/80 p-1 backdrop-blur">
        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          title={t('viewer.turntable')}
          aria-label={t('viewer.turntable')}
          className={toolBtn(autoRotate)}
        >
          <RotateCw size={14} />
        </button>
        <button
          type="button"
          onClick={() => setShowEdges((v) => !v)}
          title={t('viewer.edges')}
          aria-label={t('viewer.edges')}
          className={toolBtn(showEdges)}
        >
          <Box size={14} />
        </button>
        <button
          type="button"
          onClick={() => setShowGrid((v) => !v)}
          title={t('viewer.grid')}
          aria-label={t('viewer.grid')}
          className={toolBtn(showGrid)}
        >
          <Grid3x3 size={14} />
        </button>
        <button
          type="button"
          onClick={handleReset}
          title={t('viewer.resetCamera')}
          aria-label={t('viewer.resetCamera')}
          className={toolBtn(false)}
        >
          <RotateCcw size={14} />
        </button>
        {glbUrl && (
          <a
            href={glbUrl}
            download={`sandforge-${job?.id || 'model'}.glb`}
            title={t('viewer.downloadGlb')}
            aria-label={t('viewer.downloadGlb')}
            className="flex h-8 items-center gap-1 rounded-md border border-[var(--accent)]/60 bg-[var(--accent)]/15 px-2.5 text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent)]/25"
          >
            <Download size={13} />
            <span>GLB</span>
          </a>
        )}
      </div>

      {busy && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[var(--obsidian)]/45 backdrop-blur-[1px]">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--cyan)]" />
          <p className="text-sm font-medium text-[var(--cyan)]">
            {runningStage
              ? t(`studio.stages.${runningStage.name}`, runningStage.name)
              : t('studio.generating')}
          </p>
        </div>
      )}

      {!glbUrl && !busy && (
        <div className="pointer-events-none absolute bottom-4 left-4 text-xs text-[var(--muted)]">
          {job?.status === 'failed' ? t('studio.failed') : t('viewer.noModel')}
        </div>
      )}

      {active && (
        <div className="pointer-events-none absolute left-4 top-4 text-xs font-mono text-[var(--cyan)]">
          {t('viewer.loading')} {Math.round(progress)}%
        </div>
      )}
    </div>
  )
}
