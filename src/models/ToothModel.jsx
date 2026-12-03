import { useMemo, useState } from 'react'
import { DENTAL_MATERIAL_PRESETS } from '../materials/dentalMaterials'
import { getSingleRootGeometry, getToothCrownGeometry } from '../three/toothGeometry'

export function ToothModel({
  tooth,
  position,
  rotation,
  scale = [1, 1, 1],
  selected = false,
  toothStatus = 'natural', // 'natural' | 'missing' | 'zirconia' | 'implant'
  showEnamel = true,
  showDentin = false,
  showPulp = false,
  showRoots = true,
  xrayMode = false,
  wireframe = false,
  clipPlanes = null,
  onSelect,
  meshRef,
}) {
  const [hovered, setHovered] = useState(false)

  const crownGeo = useMemo(() => getToothCrownGeometry(tooth.type), [tooth.type])
  const rootGeo = useMemo(
    () => getSingleRootGeometry(tooth.type === 'canine' ? 0.78 : 0.62, tooth.roots >= 3 ? 0.1 : 0.13),
    [tooth.type, tooth.roots]
  )

  const rootOffsets = useMemo(() => {
    if (tooth.roots === 1) return [[0, -0.22, 0, 0, 0]]
    if (tooth.roots === 2) {
      return [
        [0.11, -0.22, 0.04, 0, -0.14],
        [-0.11, -0.22, -0.04, 0, 0.14],
      ]
    }
    return [
      [0.12, -0.2, 0.11, 0.14, -0.14],
      [-0.12, -0.2, 0.11, 0.14, 0.14],
      [0, -0.2, -0.14, -0.18, 0],
    ]
  }, [tooth.roots])

  const enamelProps = useMemo(() => {
    if (selected) return DENTAL_MATERIAL_PRESETS.selectedGlow
    if (xrayMode || showDentin || showPulp) return DENTAL_MATERIAL_PRESETS.enamelTranslucent
    if (toothStatus === 'zirconia' || toothStatus === 'implant') return DENTAL_MATERIAL_PRESETS.zirconiaCrown
    return DENTAL_MATERIAL_PRESETS.enamel
  }, [selected, xrayMode, showDentin, showPulp, toothStatus])

  // Empty alveolar socket when tooth is extracted/missing
  if (toothStatus === 'missing') {
    return (
      <group
        ref={meshRef}
        name={tooth.id}
        position={position || tooth.basePosition}
        rotation={rotation || tooth.baseRotation}
        scale={scale}
        onClick={(e) => {
          e.stopPropagation()
          onSelect?.(tooth, e.object)
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = 'auto'
        }}
      >
        <mesh position={[0, -0.28, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.14, 0.34, 24]} />
          <meshBasicMaterial
            color={selected ? '#22d3ee' : hovered ? '#38bdf8' : '#f43f5e'}
            transparent
            opacity={0.78}
            side={2}
          />
        </mesh>
        <mesh position={[0, -0.35, 0]}>
          <cylinderGeometry args={[0.16, 0.08, 0.25, 16]} />
          <meshStandardMaterial color="#4c0519" roughness={0.7} />
        </mesh>
      </group>
    )
  }

  return (
    <group
      ref={meshRef}
      name={tooth.id}
      position={position || tooth.basePosition}
      rotation={rotation || tooth.baseRotation}
      scale={scale}
      onClick={(e) => {
        e.stopPropagation()
        onSelect?.(tooth, e.object)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = 'auto'
      }}
    >
      {/* Enamel Crown */}
      {showEnamel && (
        <mesh geometry={crownGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            {...enamelProps}
            color={hovered && !selected ? '#bae6fd' : enamelProps.color}
            wireframe={wireframe}
            clippingPlanes={clipPlanes}
            clipShadows
          />
        </mesh>
      )}

      {/* Dentin Core */}
      {(showDentin || xrayMode) && (
        <mesh geometry={crownGeo} scale={[0.78, 0.82, 0.78]} position={[0, -0.03, 0]}>
          <meshPhysicalMaterial
            {...DENTAL_MATERIAL_PRESETS.dentin}
            transparent={showPulp}
            opacity={showPulp ? 0.55 : 1}
            wireframe={wireframe}
            clippingPlanes={clipPlanes}
          />
        </mesh>
      )}

      {/* Pulp Chamber & Root Canal Filaments */}
      {showPulp && (
        <group>
          <mesh geometry={crownGeo} scale={[0.38, 0.45, 0.36]} position={[0, -0.08, 0]}>
            <meshStandardMaterial {...DENTAL_MATERIAL_PRESETS.pulp} clippingPlanes={clipPlanes} />
          </mesh>
          {rootOffsets.map(([rx, ry, rz, rotX, rotZ], idx) => (
            <mesh
              key={`canal-${idx}`}
              geometry={rootGeo}
              position={[rx, ry, rz]}
              rotation={[rotX, 0, rotZ]}
              scale={[0.34, 0.86, 0.34]}
            >
              <meshStandardMaterial {...DENTAL_MATERIAL_PRESETS.pulp} clippingPlanes={clipPlanes} />
            </mesh>
          ))}
        </group>
      )}

      {/* Anatomical Roots or Titanium Implant Fixture */}
      {showRoots && toothStatus === 'implant' ? (
        <group position={[0, -0.45, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.14, 0.1, 0.65, 20]} />
            <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.titanium} wireframe={wireframe} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.13, 0.16, 0.2, 18]} />
            <meshPhysicalMaterial color="#d4af37" metalness={0.88} roughness={0.22} />
          </mesh>
        </group>
      ) : (
        showRoots &&
        rootOffsets.map(([rx, ry, rz, rotX, rotZ], idx) => (
          <mesh
            key={`root-${idx}`}
            geometry={rootGeo}
            position={[rx, ry, rz]}
            rotation={[rotX, 0, rotZ]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              {...DENTAL_MATERIAL_PRESETS.rootCementum}
              transparent={xrayMode}
              opacity={xrayMode ? 0.45 : 1}
              wireframe={wireframe}
              clippingPlanes={clipPlanes}
            />
          </mesh>
        ))
      )}

      {/* Selection ring indicator */}
      {selected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.28, 0]}>
          <ringGeometry args={[0.42, 0.48, 32]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.85} side={2} />
        </mesh>
      )}
    </group>
  )
}
