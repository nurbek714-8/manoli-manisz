import { useMemo } from 'react'
import { Html } from '@react-three/drei'
import { ANATOMICAL_LANDMARKS, DENTAL_TEETH } from '../data/dentalTeethData'
import { DENTAL_MATERIAL_PRESETS } from '../materials/dentalMaterials'
import { getJawArchGeometry } from '../three/toothGeometry'
import { ToothModel } from './ToothModel'

export function JawArchModel({
  selectedToothId,
  onSelectTooth,
  toothTransforms = {},
  toothStatuses = {},
  visibility = {},
  jawOpenAngle = 0.08,
  showLabels = false,
  wireframe = false,
  xrayMode = false,
  clipPlanes = null,
  toothRefs,
}) {
  const {
    maxilla = true,
    mandible = true,
    gingiva = true,
    bone = true,
    enamel = true,
    dentin = false,
    pulp = false,
    roots = true,
    nerveCanal = true,
  } = visibility

  const maxillaGingiva = useMemo(() => getJawArchGeometry('maxilla', 'gingiva'), [])
  const mandibleGingiva = useMemo(() => getJawArchGeometry('mandible', 'gingiva'), [])
  const maxillaBone = useMemo(() => getJawArchGeometry('maxilla', 'bone'), [])
  const mandibleBone = useMemo(() => getJawArchGeometry('mandible', 'bone'), [])

  const upperTeeth = useMemo(() => DENTAL_TEETH.filter((t) => t.arch === 'maxilla'), [])
  const lowerTeeth = useMemo(() => DENTAL_TEETH.filter((t) => t.arch === 'mandible'), [])

  const registerRef = (id) => (el) => {
    if (toothRefs?.current) {
      if (el) toothRefs.current[id] = el
      else delete toothRefs.current[id]
    }
  }

  return (
    <group>
      {/* MAXILLA (UPPER JAW) */}
      {maxilla && (
        <group position={[0, jawOpenAngle * 0.6, 0]}>
          {upperTeeth.map((tooth) => {
            const override = toothTransforms[tooth.id]
            return (
              <ToothModel
                key={tooth.id}
                tooth={tooth}
                meshRef={registerRef(tooth.id)}
                position={override?.position || tooth.basePosition}
                rotation={override?.rotation || tooth.baseRotation}
                scale={override?.scale || [1, 1, 1]}
                selected={selectedToothId === tooth.id}
                toothStatus={toothStatuses[tooth.id] || 'natural'}
                showEnamel={enamel}
                showDentin={dentin}
                showPulp={pulp}
                showRoots={roots}
                xrayMode={xrayMode}
                wireframe={wireframe}
                clipPlanes={clipPlanes}
                onSelect={onSelectTooth}
              />
            )
          })}

          {gingiva && (
            <mesh geometry={maxillaGingiva} receiveShadow>
              <meshPhysicalMaterial
                {...(bone || xrayMode || pulp
                  ? DENTAL_MATERIAL_PRESETS.gingivaTranslucent
                  : DENTAL_MATERIAL_PRESETS.gingiva)}
                wireframe={wireframe}
                clippingPlanes={clipPlanes}
              />
            </mesh>
          )}

          {bone && (
            <mesh geometry={maxillaBone} receiveShadow>
              <meshStandardMaterial
                {...DENTAL_MATERIAL_PRESETS.corticalBone}
                transparent={xrayMode || pulp}
                opacity={xrayMode || pulp ? 0.32 : 0.92}
                wireframe={wireframe}
                clippingPlanes={clipPlanes}
              />
            </mesh>
          )}
        </group>
      )}

      {/* MANDIBLE (LOWER JAW) */}
      {mandible && (
        <group position={[0, -jawOpenAngle, 0]} rotation={[jawOpenAngle * 0.45, 0, 0]}>
          {lowerTeeth.map((tooth) => {
            const override = toothTransforms[tooth.id]
            return (
              <ToothModel
                key={tooth.id}
                tooth={tooth}
                meshRef={registerRef(tooth.id)}
                position={override?.position || tooth.basePosition}
                rotation={override?.rotation || tooth.baseRotation}
                scale={override?.scale || [1, 1, 1]}
                selected={selectedToothId === tooth.id}
                toothStatus={toothStatuses[tooth.id] || 'natural'}
                showEnamel={enamel}
                showDentin={dentin}
                showPulp={pulp}
                showRoots={roots}
                xrayMode={xrayMode}
                wireframe={wireframe}
                clipPlanes={clipPlanes}
                onSelect={onSelectTooth}
              />
            )
          })}

          {gingiva && (
            <mesh geometry={mandibleGingiva} receiveShadow>
              <meshPhysicalMaterial
                {...(bone || xrayMode || pulp
                  ? DENTAL_MATERIAL_PRESETS.gingivaTranslucent
                  : DENTAL_MATERIAL_PRESETS.gingiva)}
                wireframe={wireframe}
                clippingPlanes={clipPlanes}
              />
            </mesh>
          )}

          {bone && (
            <mesh geometry={mandibleBone} receiveShadow>
              <meshStandardMaterial
                {...DENTAL_MATERIAL_PRESETS.corticalBone}
                transparent={xrayMode || pulp}
                opacity={xrayMode || pulp ? 0.32 : 0.92}
                wireframe={wireframe}
                clippingPlanes={clipPlanes}
              />
            </mesh>
          )}

          {/* Bilateral Inferior Alveolar Nerve Canals */}
          {nerveCanal && (
            <group position={[0, -1.42, -0.3]}>
              <mesh position={[-2.25, 0, -0.25]} rotation={[Math.PI / 2, 0, 0.25]}>
                <cylinderGeometry args={[0.045, 0.045, 2.5, 12]} />
                <meshStandardMaterial {...DENTAL_MATERIAL_PRESETS.nerveCanal} clippingPlanes={clipPlanes} />
              </mesh>
              <mesh position={[2.25, 0, -0.25]} rotation={[Math.PI / 2, 0, -0.25]}>
                <cylinderGeometry args={[0.045, 0.045, 2.5, 12]} />
                <meshStandardMaterial {...DENTAL_MATERIAL_PRESETS.nerveCanal} clippingPlanes={clipPlanes} />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* Floating 3D Anatomical Labels */}
      {showLabels &&
        ANATOMICAL_LANDMARKS.map((lm) => (
          <Html key={lm.id} position={lm.position} center distanceFactor={9} zIndexRange={[20, 0]}>
            <div className="pointer-events-none select-none whitespace-nowrap rounded-xl border border-cyan-400/40 bg-[#050914]/90 px-2.5 py-1.5 shadow-lg backdrop-blur-md">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-200">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
                {lm.label}
              </div>
              <div className="text-[10px] font-mono text-slate-400">{lm.detail}</div>
            </div>
          </Html>
        ))}
    </group>
  )
}
