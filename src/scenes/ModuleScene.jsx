import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { DENTAL_TEETH } from '../data/dentalTeethData'
import { BridgeCrownModel } from '../models/BridgeCrownModel'
import { ImplantAssembly } from '../models/ImplantAssembly'
import { OrthoSystemModel } from '../models/OrthoSystemModel'
import { ToothModel } from '../models/ToothModel'
import { JawArchModel } from '../models/JawArchModel'

export function ModuleScene({ moduleId, params = {}, wireframe = false }) {
  const millGroupRef = useRef()
  const molarSpec = DENTAL_TEETH.find((t) => t.fdi === '16') || DENTAL_TEETH[5]

  useFrame((_, delta) => {
    if (moduleId === 'cad-cam-lab' && millGroupRef.current && params.millingActive) {
      millGroupRef.current.rotation.y += delta * 0.9
    }
  })

  return (
    <>
      <OrbitControls makeDefault enableDamping dampingFactor={0.07} minDistance={1.8} maxDistance={14} />

      {moduleId === 'dental-anatomy' && (
        <group scale={[2.3, 2.3, 2.3]} position={[0, 0.25, 0]}>
          <ToothModel
            tooth={molarSpec}
            position={[0, 0, 0]}
            rotation={[0, 0, 0]}
            showEnamel={params.showEnamel ?? true}
            showDentin={params.showDentin ?? true}
            showPulp={params.showPulp ?? true}
            showRoots={params.showRoots ?? true}
            xrayMode={params.xrayMode ?? true}
            wireframe={wireframe}
          />
        </group>
      )}

      {moduleId === 'crown-bridge' && (
        <group scale={[1.35, 1.35, 1.35]}>
          <BridgeCrownModel
            mode={params.prosthesisType || 'bridge'}
            liftOffset={params.liftOffset ?? 0.28}
            showMarginLine={params.showMargin ?? true}
            wireframe={wireframe}
          />
        </group>
      )}

      {moduleId === 'implant-planning' && (
        <group scale={[1.25, 1.25, 1.25]} position={[0, 0.3, 0]}>
          <ImplantAssembly
            tiltDeg={params.tiltDeg ?? 0}
            depthOffset={params.depthOffset ?? 0}
            showBoneBlock={params.showBone ?? true}
            showCrown={params.showCrown ?? true}
            showLabels={true}
            wireframe={wireframe}
          />
        </group>
      )}

      {moduleId === 'orthodontic-simulation' && (
        <group scale={[1.35, 1.35, 1.35]} position={[0, 0.2, -0.5]}>
          <OrthoSystemModel alignmentProgress={(params.orthoStage ?? 14) / 24} wireframe={wireframe} />
        </group>
      )}

      {moduleId === 'veneer-design' && (
        <group scale={[1.65, 1.65, 1.65]}>
          <BridgeCrownModel
            mode="veneer"
            liftOffset={params.liftOffset ?? 0.22}
            wireframe={wireframe}
          />
        </group>
      )}

      {moduleId === 'cad-cam-lab' && (
        <group ref={millGroupRef}>
          {/* 98mm Zirconia Milling Puck Ring */}
          <mesh position={[0, -0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.95, 0.14, 16, 48]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.3} />
          </mesh>
          {/* Stabilizing Sprues */}
          <mesh position={[-1.4, -0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, 0.9, 12]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
          <mesh position={[1.4, -0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, 0.9, 12]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
          {/* Nested Crown Scaled by Sinter Factor */}
          <group scale={[params.sinterScale ?? 1.24, params.sinterScale ?? 1.24, params.sinterScale ?? 1.24]}>
            <BridgeCrownModel mode="crown" liftOffset={0.18} wireframe={wireframe} />
          </group>
        </group>
      )}

      {moduleId === 'digital-impression' && (
        <group scale={[0.78, 0.78, 0.78]}>
          <JawArchModel
            visibility={{
              maxilla: true,
              mandible: params.showLower ?? true,
              gingiva: true,
              bone: false,
              roots: false,
              nerveCanal: false,
            }}
            xrayMode={params.heatmapMode ?? false}
            wireframe={params.scanWireframe ?? wireframe}
            jawOpenAngle={0.18}
          />
        </group>
      )}

      {moduleId === 'tooth-restoration' && (
        <group scale={[1.65, 1.65, 1.65]}>
          <BridgeCrownModel
            mode="restoration"
            liftOffset={params.compositeStep ?? 0.25}
            wireframe={wireframe}
          />
        </group>
      )}
    </>
  )
}
