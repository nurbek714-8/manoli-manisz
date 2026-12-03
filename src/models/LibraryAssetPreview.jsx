import { DENTAL_TEETH } from '../data/dentalTeethData'
import { DENTAL_MATERIAL_PRESETS } from '../materials/dentalMaterials'
import { BridgeCrownModel } from './BridgeCrownModel'
import { ImplantAssembly } from './ImplantAssembly'
import { InstrumentModel } from './InstrumentModel'
import { JawArchModel } from './JawArchModel'
import { OrthoSystemModel } from './OrthoSystemModel'
import { ToothModel } from './ToothModel'

export function LibraryAssetPreview({ assetType, wireframe = false, xrayMode = false }) {
  const molarSpec = DENTAL_TEETH.find((t) => t.fdi === '16') || DENTAL_TEETH[5]
  const incisorSpec = DENTAL_TEETH.find((t) => t.fdi === '11') || DENTAL_TEETH[0]

  switch (assetType) {
    case 'tooth-molar':
      return (
        <group scale={[2.2, 2.2, 2.2]} position={[0, 0.2, 0]}>
          <ToothModel
            tooth={molarSpec}
            position={[0, 0, 0]}
            rotation={[0, 0, 0]}
            showDentin={xrayMode}
            showPulp={xrayMode}
            xrayMode={xrayMode}
            wireframe={wireframe}
          />
        </group>
      )
    case 'tooth-incisor':
      return (
        <group scale={[2.3, 2.3, 2.3]} position={[0, 0.25, 0]}>
          <ToothModel
            tooth={incisorSpec}
            position={[0, 0, 0]}
            rotation={[0, 0, 0]}
            showDentin={xrayMode}
            showPulp={xrayMode}
            xrayMode={xrayMode}
            wireframe={wireframe}
          />
        </group>
      )
    case 'jaw-full':
      return (
        <group scale={[0.62, 0.62, 0.62]}>
          <JawArchModel
            visibility={{ maxilla: true, mandible: true, gingiva: true, bone: xrayMode, roots: true, pulp: xrayMode }}
            xrayMode={xrayMode}
            wireframe={wireframe}
          />
        </group>
      )
    case 'implant':
      return (
        <group scale={[1.15, 1.15, 1.15]} position={[0, 0.25, 0]}>
          <ImplantAssembly showLabels={false} wireframe={wireframe} />
        </group>
      )
    case 'crown':
      return (
        <group scale={[1.45, 1.45, 1.45]}>
          <BridgeCrownModel mode="crown" liftOffset={0.3} wireframe={wireframe} />
        </group>
      )
    case 'bridge':
      return (
        <group scale={[1.05, 1.05, 1.05]}>
          <BridgeCrownModel mode="bridge" liftOffset={0.28} wireframe={wireframe} />
        </group>
      )
    case 'veneer':
      return (
        <group scale={[1.5, 1.5, 1.5]}>
          <BridgeCrownModel mode="veneer" liftOffset={0.28} wireframe={wireframe} />
        </group>
      )
    case 'ortho':
      return (
        <group scale={[1.15, 1.15, 1.15]}>
          <OrthoSystemModel alignmentProgress={0.7} wireframe={wireframe} />
        </group>
      )
    case 'instrument':
      return (
        <group scale={[1.05, 1.05, 1.05]} position={[-0.6, 0, 0]}>
          <InstrumentModel wireframe={wireframe} />
        </group>
      )
    case 'bone':
      return (
        <group scale={[1.25, 1.25, 1.25]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.2, 1.3, 1.2]} />
            <meshStandardMaterial
              {...DENTAL_MATERIAL_PRESETS.corticalBone}
              transparent={xrayMode}
              opacity={xrayMode ? 0.38 : 0.95}
              wireframe={wireframe}
            />
          </mesh>
          <mesh position={[0, -0.25, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.1, 0.1, 2.35, 16]} />
            <meshStandardMaterial {...DENTAL_MATERIAL_PRESETS.nerveCanal} />
          </mesh>
        </group>
      )
    default:
      return <BridgeCrownModel mode="crown" wireframe={wireframe} />
  }
}
