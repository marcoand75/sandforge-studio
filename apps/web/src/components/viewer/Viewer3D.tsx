import { useMemo, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, OrbitControls, useProgress, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { useTranslation } from 'react-i18next'
import { useGenerationStore } from '../../store/generationStore'

const EDGE_COLOR = '#cbd5e1'

function Model({ url }: { url: string }) {
  const gltf = useGLTF(url)
  const scene = gltf.scene
  const { position, scale, edges } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const maxDim = Math.max(size.x, size.y, size.z) || 1
    const s = 2 / maxDim

    // Edge overlay: sharp edges only (threshold angle), so flat faces read clearly.
    const edgeGroup = new THREE.Group()
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh
      if (!mesh.isMesh || !mesh.geometry) return
      const line = new THREE.LineSegments(
        new THREE.EdgesGeometry(mesh.geometry, 25),
        new THREE.LineBasicMaterial({ color: EDGE_COLOR, transparent: true, opacity: 0.55 }),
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
      <primitive object={edges} position={position} scale={scale} />
    </>
  )
}

export default function Viewer3D() {
  const { t } = useTranslation()
  const job = useGenerationStore((s) => s.job)
  const glbUrl = job && job.status === 'complete' ? job.glb_url : null
  const { active, progress } = useProgress()

  return (
    <div className="relative bg-[var(--elevated)]">
      <Canvas dpr={[1, 2]} camera={{ position: [3, 2.5, 3], fov: 45 }}>
        {/* Three-point lighting: warm key, cool fill, rim — surfaces get distinct shading. */}
        <ambientLight intensity={0.35} />
        <directionalLight position={[4, 6, 4]} intensity={1.7} />
        <directionalLight position={[-5, 2, -3]} intensity={0.55} color="#bfdbfe" />
        <directionalLight position={[0, 3, -6]} intensity={0.9} />
        {glbUrl && (
          <Suspense fallback={null}>
            <Model url={glbUrl} />
          </Suspense>
        )}
        {glbUrl && <ContactShadows position={[0, -1.05, 0]} opacity={0.45} scale={6} blur={2.4} far={2.2} />}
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