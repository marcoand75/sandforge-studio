import { Canvas } from '@react-three/fiber'
import { useTranslation } from 'react-i18next'

export default function Viewer3D() {
  const { t } = useTranslation()
  return (
    <div className="relative bg-[var(--elevated)]">
      <Canvas>
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        <mesh>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="orange" />
        </mesh>
      </Canvas>
      <div className="absolute bottom-4 left-4 text-sm text-[var(--muted)]">
        {t('viewer.noModel')}
      </div>
    </div>
  )
}