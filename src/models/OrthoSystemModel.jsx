import { useMemo } from 'react'
import * as THREE from 'three'
import { DENTAL_MATERIAL_PRESETS } from '../materials/dentalMaterials'
import { getToothCrownGeometry } from '../three/toothGeometry'

export function OrthoSystemModel({ alignmentProgress = 0.65, wireframe = false }) {
  const teethSpecs = useMemo(
    () => [
      { id: '13', type: 'canine', x: -1.42, z: 0.42, yaw: -0.42, initialRot: 0.28, initialY: 0.14 },
      { id: '12', type: 'lateral-incisor', x: -0.82, z: 0.78, yaw: -0.22, initialRot: -0.35, initialY: -0.1 },
      { id: '11', type: 'central-incisor', x: -0.28, z: 0.96, yaw: -0.06, initialRot: 0.22, initialY: 0.08 },
      { id: '21', type: 'central-incisor', x: 0.28, z: 0.96, yaw: 0.06, initialRot: -0.2, initialY: -0.06 },
      { id: '22', type: 'lateral-incisor', x: 0.82, z: 0.78, yaw: 0.22, initialRot: 0.34, initialY: 0.12 },
      { id: '23', type: 'canine', x: 1.42, z: 0.42, yaw: 0.42, initialRot: -0.24, initialY: -0.09 },
    ],
    []
  )

  const wireGeo = useMemo(() => {
    const remaining = 1 - alignmentProgress
    const pts = teethSpecs.map(
      (t) =>
        new THREE.Vector3(
          t.x,
          t.initialY * remaining,
          t.z + 0.26 + Math.sin(t.x * 2) * remaining * 0.08
        )
    )
    const curve = new THREE.CatmullRomCurve3(pts)
    return new THREE.TubeGeometry(curve, 48, 0.025, 10, false)
  }, [alignmentProgress, teethSpecs])

  return (
    <group>
      {/* Gingiva Base Segment */}
      <mesh position={[0, -0.48, 0.52]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.45, 0.34, 16, 40, Math.PI * 0.78]} />
        <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.gingiva} wireframe={wireframe} />
      </mesh>

      {teethSpecs.map((spec) => {
        const geo = getToothCrownGeometry(spec.type)
        const remaining = 1 - alignmentProgress
        const rotY = spec.yaw + spec.initialRot * remaining
        const posY = spec.initialY * remaining
        return (
          <group key={spec.id} position={[spec.x, posY, spec.z]} rotation={[0, rotY, 0]}>
            <mesh geometry={geo} scale={[0.92, 0.98, 0.88]} castShadow>
              <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.enamel} wireframe={wireframe} />
            </mesh>
            {/* Self-ligating orthodontic bracket */}
            <mesh position={[0, 0.02, 0.23]} castShadow>
              <boxGeometry args={[0.16, 0.14, 0.08]} />
              <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.orthoSteel} wireframe={wireframe} />
            </mesh>
            {/* Cyan ceramic tie-wing */}
            <mesh position={[0, 0.02, 0.275]}>
              <boxGeometry args={[0.09, 0.05, 0.02]} />
              <meshBasicMaterial color="#22d3ee" />
            </mesh>
          </group>
        )
      })}

      {/* Continuous Thermal NiTi Archwire */}
      <mesh geometry={wireGeo}>
        <meshPhysicalMaterial color="#38bdf8" metalness={0.85} roughness={0.18} />
      </mesh>
    </group>
  )
}
