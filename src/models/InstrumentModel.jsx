import { DENTAL_MATERIAL_PRESETS } from '../materials/dentalMaterials'

export function InstrumentModel({ wireframe = false }) {
  return (
    <group rotation={[0.18, -0.45, -0.25]}>
      {/* Main Ergonomic Handpiece Body */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.14, 0.18, 2.8, 28]} />
        <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.titanium} wireframe={wireframe} />
      </mesh>

      {/* Grip Knurling Accent Rings */}
      {[-0.6, -0.4, -0.2, 0].map((x, idx) => (
        <mesh key={idx} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.165, 0.015, 10, 28]} />
          <meshStandardMaterial color="#0ea5e9" metalness={0.7} roughness={0.25} />
        </mesh>
      ))}

      {/* Angled Neck */}
      <mesh position={[1.68, 0.08, 0]} rotation={[0, 0, Math.PI / 2 - 0.24]} castShadow>
        <cylinderGeometry args={[0.1, 0.14, 0.72, 24]} />
        <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.orthoSteel} wireframe={wireframe} />
      </mesh>

      {/* Turbine Head */}
      <mesh position={[2.02, 0.16, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.36, 24]} />
        <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.orthoSteel} wireframe={wireframe} />
      </mesh>

      {/* Tapered Chamfer Diamond Bur */}
      <mesh position={[2.02, -0.26, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.055, 0.56, 18]} />
        <meshStandardMaterial color="#38bdf8" metalness={0.9} roughness={0.35} />
      </mesh>
    </group>
  )
}
