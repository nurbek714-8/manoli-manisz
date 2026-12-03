import { OrbitControls } from '@react-three/drei'
import { DENTAL_TEETH } from '../data/dentalTeethData'
import { BridgeCrownModel } from '../models/BridgeCrownModel'
import { ImplantAssembly } from '../models/ImplantAssembly'
import { ToothModel } from '../models/ToothModel'

export function EducationScene({ sceneMode = 'crown', activeStep = 0 }) {
  const molarSpec = DENTAL_TEETH.find((t) => t.fdi === '16') || DENTAL_TEETH[5]

  return (
    <>
      <OrbitControls makeDefault enableDamping dampingFactor={0.07} minDistance={2} maxDistance={12} />

      {sceneMode === 'crown' && (
        <group scale={[1.45, 1.45, 1.45]}>
          <BridgeCrownModel
            mode="crown"
            liftOffset={activeStep === 3 ? 0.0 : 0.48}
            showMarginLine={activeStep >= 2}
          />
        </group>
      )}

      {sceneMode === 'implant' && (
        <group scale={[1.3, 1.3, 1.3]} position={[0, 0.25, 0]}>
          <ImplantAssembly
            showBoneBlock={true}
            showCrown={activeStep >= 3}
            depthOffset={activeStep >= 2 ? 0 : 0.35}
            showLabels={true}
          />
        </group>
      )}

      {sceneMode === 'anatomy' && (
        <group scale={[2.4, 2.4, 2.4]} position={[0, 0.25, 0]}>
          <ToothModel
            tooth={molarSpec}
            position={[0, 0, 0]}
            rotation={[0, 0, 0]}
            showEnamel={true}
            showDentin={activeStep >= 1}
            showPulp={activeStep >= 2}
            showRoots={true}
            xrayMode={activeStep >= 1}
          />
        </group>
      )}
    </>
  )
}
