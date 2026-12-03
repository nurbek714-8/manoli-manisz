import { useMemo } from 'react'
import { Html } from '@react-three/drei'
import { DENTAL_MATERIAL_PRESETS } from '../materials/dentalMaterials'
import { getToothCrownGeometry } from '../three/toothGeometry'

export function ImplantAssembly({
  tiltDeg = 0,
  depthOffset = 0,
  showBoneBlock = true,
  showCrown = true,
  showLabels = false,
  wireframe = false,
}) {
  const crownGeo = useMemo(() => getToothCrownGeometry('first-molar'), [])
  const threadRings = useMemo(() => Array.from({ length: 11 }, (_, i) => -0.25 - i * 0.115), [])
  const tiltRad = (tiltDeg * Math.PI) / 180

  return (
    <group>
      {/* Translucent Alveolar Bone Housing & Gingival Collar */}
      {showBoneBlock && (
        <group position={[0, -0.88, 0]}>
          <mesh receiveShadow>
            <boxGeometry args={[2.1, 1.55, 1.5]} />
            <meshStandardMaterial
              {...DENTAL_MATERIAL_PRESETS.corticalBone}
              transparent
              opacity={0.34}
              wireframe={wireframe}
            />
          </mesh>
          {/* Gingiva collar */}
          <mesh position={[0, 0.85, 0]}>
            <boxGeometry args={[2.14, 0.24, 1.54]} />
            <meshPhysicalMaterial
              {...DENTAL_MATERIAL_PRESETS.gingivaTranslucent}
              wireframe={wireframe}
            />
          </mesh>
          {/* Inferior Alveolar Nerve Canal */}
          <mesh position={[0, -0.45, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.11, 0.11, 2.3, 18]} />
            <meshStandardMaterial {...DENTAL_MATERIAL_PRESETS.nerveCanal} />
          </mesh>
          {showLabels && (
            <Html position={[0.9, -0.45, 0.6]} center distanceFactor={6}>
              <div className="whitespace-nowrap rounded-lg border border-amber-400/40 bg-slate-950/90 px-2 py-1 text-[10px] text-amber-300">
                Inferior Alveolar Canal (2.4 mm clearance)
              </div>
            </Html>
          )}
        </group>
      )}

      {/* Titanium Fixture + Abutment + Crown */}
      <group position={[0, depthOffset, 0]} rotation={[0, 0, tiltRad]}>
        {/* Machined Implant Core */}
        <mesh position={[0, -0.82, 0]} castShadow>
          <cylinderGeometry args={[0.25, 0.17, 1.32, 28]} />
          <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.titanium} wireframe={wireframe} />
        </mesh>

        {/* Helical Micro-Threads */}
        {threadRings.map((y, idx) => {
          const r = 0.26 - idx * 0.0075
          return (
            <mesh key={idx} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[r, 0.025, 10, 28]} />
              <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.titanium} wireframe={wireframe} />
            </mesh>
          )
        })}

        {/* Custom Titanium Abutment */}
        <mesh position={[0, 0.08, 0]} castShadow>
          <cylinderGeometry args={[0.19, 0.26, 0.48, 24]} />
          <meshPhysicalMaterial
            color="#d4af37"
            metalness={0.88}
            roughness={0.22}
            wireframe={wireframe}
          />
        </mesh>

        {/* Screw-Retained Monolithic Zirconia Crown */}
        {showCrown && (
          <mesh geometry={crownGeo} position={[0, 0.62, 0]} scale={[1.15, 1.1, 1.15]} castShadow>
            <meshPhysicalMaterial
              {...DENTAL_MATERIAL_PRESETS.zirconiaCrown}
              transparent
              opacity={0.92}
              wireframe={wireframe}
            />
          </mesh>
        )}

        {showLabels && (
          <Html position={[0.48, -0.6, 0]} center distanceFactor={6}>
            <div className="whitespace-nowrap rounded-lg border border-cyan-400/40 bg-slate-950/90 px-2 py-1 text-[10px] text-cyan-200">
              Grade-5 Ti Fixture · Ø4.1 × 10 mm
            </div>
          </Html>
        )}
      </group>
    </group>
  )
}
