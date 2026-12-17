import { useMemo, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, useProgress, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { useTranslation } from 'react-i18next'
import { useGenerationStore } from '../../store/generationStore'

function Model({ url }: { url: string }) {
  const gltf = useGLTF(url)
  const scene = gltf.scene
  const { position, scale } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const maxDim = Math.max(size.x, size.y, size.z) || 1
    const s = 2 / maxDim
    return { position: center.clone().multiplyScalar(-s), scale: s }
  }, [scene])
  return <primitive object={scene} position={position} scale={scale} />
}

export default function Viewer3D() {
  const { t } = useTranslation()
  const job = useGenerationStore((s) => s.job)
  const glbUrl = job && job.status === 'complete' ? job.glb_url : null
  const { active, progress } = useProgress()

  return (
    <div className="relative bg-[var(--elevated)]">
      <Canvas camera={{ position: [3, 2.5, 3], fov: 50 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        {glbUrl && (
          <Suspense fallback={null}>
            <Model url={glbUrl} />
          </Suspense>
        )}
        <OrbitControls makeDefault />
      </Canvas>
      {!glbUrl && (
        <div className="absolute bottom-4 left-4 text-sm text-[var(--muted)]">
          {t('viewer.noModel')}
        </div>
      )}
      {active && (
        <div className="absolute top-4 right-4 text-sm text-[var(--cyan)]">
          {t('viewer.loading')} {Math.round(progress)}%
        </div>
      )}
    </div>
  )
}