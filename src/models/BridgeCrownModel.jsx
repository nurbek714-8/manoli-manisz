import { useMemo } from 'react'
import { Html } from '@react-three/drei'
import { DENTAL_MATERIAL_PRESETS } from '../materials/dentalMaterials'
import { getSingleRootGeometry, getToothCrownGeometry } from '../three/toothGeometry'

export function BridgeCrownModel({
  mode = 'crown', // 'crown' | 'bridge' | 'veneer' | 'restoration'
  liftOffset = 0.25,
  showMarginLine = true,
  wireframe = false,
}) {
  const molarGeo = useMemo(() => getToothCrownGeometry('first-molar'), [])
  const premolarGeo = useMemo(() => getToothCrownGeometry('second-premolar'), [])
  const incisorGeo = useMemo(() => getToothCrownGeometry('central-incisor'), [])
  const rootGeo = useMemo(() => getSingleRootGeometry(0.68, 0.14), [])

  if (mode === 'veneer') {
    return (
      <group>
        {[-0.46, 0.46].map((x, idx) => (
          <group key={idx} position={[x, 0, 0]}>
            {/* Prepared enamel base */}
            <mesh geometry={incisorGeo} scale={[1.0, 1.15, 0.85]} castShadow>
              <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.dentin} wireframe={wireframe} />
            </mesh>
            <mesh geometry={rootGeo} position={[0, -0.32, 0]}>
              <meshStandardMaterial {...DENTAL_MATERIAL_PRESETS.rootCementum} />
            </mesh>
            {/* Ultra-thin porcelain laminate veneer floating slightly anteriorly */}
            <mesh
              geometry={incisorGeo}
              position={[0, 0.02, 0.16 + liftOffset * 0.45]}
              scale={[1.03, 1.18, 0.34]}
              castShadow
            >
              <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.veneerPorcelain} wireframe={wireframe} />
            </mesh>
          </group>
        ))}
        <Html position={[0, 0.85, 0.4]} center distanceFactor={6}>
          <div className="whitespace-nowrap rounded-lg border border-amber-400/40 bg-slate-950/90 px-2.5 py-1 text-[10px] text-amber-200">
            0.35 mm E.max Lithium Disilicate Veneers
          </div>
        </Html>
      </group>
    )
  }

  if (mode === 'bridge') {
    return (
      <group>
        {/* Left & Right Prepared Abutment Teeth */}
        {[-1.05, 1.05].map((x, idx) => (
          <group key={idx} position={[x, -0.15, 0]}>
            <mesh scale={[0.82, 0.9, 0.82]}>
              <cylinderGeometry args={[0.28, 0.36, 0.72, 28]} />
              <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.dentin} wireframe={wireframe} />
            </mesh>
            <mesh geometry={rootGeo} position={[0, -0.32, 0]}>
              <meshStandardMaterial {...DENTAL_MATERIAL_PRESETS.rootCementum} />
            </mesh>
          </group>
        ))}

        {/* Edentulous Gingiva Saddle */}
        <mesh position={[0, -0.58, 0]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.38, 2.5, 12, 24]} />
          <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.gingiva} wireframe={wireframe} />
        </mesh>

        {/* 3-Unit Zirconia Bridge Superstructure */}
        <group position={[0, liftOffset, 0]}>
          <mesh geometry={premolarGeo} position={[-1.05, 0.15, 0]} scale={[1.1, 1.1, 1.1]} castShadow>
            <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.zirconiaCrown} wireframe={wireframe} />
          </mesh>
          <mesh geometry={molarGeo} position={[0, 0.15, 0]} scale={[1.05, 1.05, 1.05]} castShadow>
            <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.zirconiaCrown} wireframe={wireframe} />
          </mesh>
          <mesh geometry={molarGeo} position={[1.05, 0.15, 0]} scale={[1.12, 1.12, 1.12]} castShadow>
            <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.zirconiaCrown} wireframe={wireframe} />
          </mesh>
          {/* Hygienic Connectors */}
          {[-0.52, 0.52].map((cx, i) => (
            <mesh key={i} position={[cx, 0.15, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.16, 0.16, 0.45, 16]} />
              <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.cadCeramicHighlight} wireframe={wireframe} />
            </mesh>
          ))}
        </group>
      </group>
    )
  }

  if (mode === 'restoration') {
    return (
      <group>
        {/* Molar Base */}
        <mesh geometry={molarGeo} scale={[1.35, 1.35, 1.35]} castShadow>
          <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.enamel} wireframe={wireframe} />
        </mesh>
        <mesh geometry={rootGeo} position={[-0.16, -0.35, 0]}>
          <meshStandardMaterial {...DENTAL_MATERIAL_PRESETS.rootCementum} />
        </mesh>
        <mesh geometry={rootGeo} position={[0.16, -0.35, 0]}>
          <meshStandardMaterial {...DENTAL_MATERIAL_PRESETS.rootCementum} />
        </mesh>
        {/* Class II Composite Inlay Layer */}
        <mesh position={[0.1, 0.25 + liftOffset * 0.4, 0]}>
          <boxGeometry args={[0.42, 0.26, 0.34]} />
          <meshPhysicalMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={0.35}
            roughness={0.2}
            transparent
            opacity={0.86}
          />
        </mesh>
      </group>
    )
  }

  // Default: Single Crown Prep + Zirconia Crown + Margin Ring
  return (
    <group>
      {/* Tapered 6-degree abutment prep */}
      <mesh position={[0, -0.05, 0]} castShadow>
        <cylinderGeometry args={[0.29, 0.38, 0.78, 32]} />
        <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.dentin} wireframe={wireframe} />
      </mesh>
      <mesh geometry={rootGeo} position={[-0.14, -0.4, 0]}>
        <meshStandardMaterial {...DENTAL_MATERIAL_PRESETS.rootCementum} />
      </mesh>
      <mesh geometry={rootGeo} position={[0.14, -0.4, 0]}>
        <meshStandardMaterial {...DENTAL_MATERIAL_PRESETS.rootCementum} />
      </mesh>

      {/* Chamfer Finish Line Indicator */}
      {showMarginLine && (
        <mesh position={[0, -0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.385, 0.02, 12, 48]} />
          <meshBasicMaterial color="#22d3ee" />
        </mesh>
      )}

      {/* CAD Monolithic Crown */}
      <mesh geometry={molarGeo} position={[0, 0.22 + liftOffset, 0]} scale={[1.18, 1.18, 1.18]} castShadow>
        <meshPhysicalMaterial
          {...DENTAL_MATERIAL_PRESETS.zirconiaCrown}
          transparent
          opacity={0.94}
          wireframe={wireframe}
        />
      </mesh>
    </group>
  )
}
