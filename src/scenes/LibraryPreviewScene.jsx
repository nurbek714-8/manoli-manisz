import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { LibraryAssetPreview } from '../models/LibraryAssetPreview'

export function LibraryPreviewScene({ assetType, autoRotate = true, wireframe = false, xrayMode = false }) {
  const groupRef = useRef()

  useFrame((_, delta) => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.45
    }
  })

  return (
    <>
      <OrbitControls makeDefault enableDamping dampingFactor={0.08} minDistance={1.6} maxDistance={14} />
      <group ref={groupRef}>
        <LibraryAssetPreview assetType={assetType} wireframe={wireframe} xrayMode={xrayMode} />
      </group>
    </>
  )
}
