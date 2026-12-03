import { useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html, Line, OrbitControls, TransformControls } from '@react-three/drei'
import * as THREE from 'three'
import { DENTAL_TEETH } from '../data/dentalTeethData'
import { getPatientSocketWorldPos } from '../data/practiceData'
import { createSectionClipPlane, DENTAL_MATERIAL_PRESETS } from '../materials/dentalMaterials'
import { JawArchModel } from '../models/JawArchModel'
import { ToothModel } from '../models/ToothModel'
import { getSingleRootGeometry, getToothCrownGeometry } from '../three/toothGeometry'

// Deterministic caries target coordinates on the molar occlusal fossa
export const INITIAL_CARIES_NODULES = [
  { id: 'c1', pos: [0.0, 0.92, 0.0], r: 0.14 },
  { id: 'c2', pos: [0.18, 0.9, 0.08], r: 0.12 },
  { id: 'c3', pos: [-0.18, 0.91, -0.05], r: 0.13 },
  { id: 'c4', pos: [0.08, 0.89, -0.18], r: 0.12 },
  { id: 'c5', pos: [-0.1, 0.9, 0.16], r: 0.12 },
  { id: 'c6', pos: [0.3, 0.87, -0.04], r: 0.11 },
  { id: 'c7', pos: [-0.28, 0.88, 0.1], r: 0.11 },
  { id: 'c8', pos: [0.02, 0.84, 0.02], r: 0.15 },
  { id: 'c9', pos: [0.16, 0.85, -0.12], r: 0.11 },
  { id: 'c10', pos: [-0.15, 0.85, 0.12], r: 0.11 },
  { id: 'c11', pos: [0.38, 0.86, 0.08], r: 0.1 },
  { id: 'c12', pos: [-0.36, 0.87, -0.08], r: 0.1 },
]

const HEALTHY_MARGIN_ZONES = [
  { id: 'h1', pos: [0.68, 0.95, 0.55] },
  { id: 'h2', pos: [-0.68, 0.95, 0.55] },
  { id: 'h3', pos: [0.68, 0.95, -0.55] },
  { id: 'h4', pos: [-0.68, 0.95, -0.55] },
]

export const INITIAL_ORAL_DEPOSITS = [
  { id: 'd1', fdi: '42', type: 'tartar', offset: [0, -0.18, 0.22], r: 0.14 },
  { id: 'd2', fdi: '41', type: 'tartar', offset: [0.05, -0.2, 0.22], r: 0.14 },
  { id: 'd3', fdi: '31', type: 'tartar', offset: [-0.04, -0.2, 0.22], r: 0.14 },
  { id: 'd4', fdi: '32', type: 'tartar', offset: [0, -0.18, 0.22], r: 0.14 },
  { id: 'd5', fdi: '36', type: 'tartar', offset: [-0.15, -0.16, 0.26], r: 0.17 },
  { id: 'd6', fdi: '46', type: 'tartar', offset: [0.15, -0.16, 0.26], r: 0.17 },
  { id: 'd7', fdi: '16', type: 'tartar', offset: [0.15, 0.18, 0.26], r: 0.17 },
  { id: 'd8', fdi: '11', type: 'plaque', offset: [0.02, 0.1, 0.24], r: 0.15 },
  { id: 'd9', fdi: '21', type: 'plaque', offset: [-0.02, 0.1, 0.24], r: 0.15 },
  { id: 'd10', fdi: '13', type: 'plaque', offset: [0.08, 0.12, 0.23], r: 0.14 },
  { id: 'd11', fdi: '23', type: 'plaque', offset: [-0.08, 0.12, 0.23], r: 0.14 },
  { id: 'd12', fdi: '26', type: 'plaque', offset: [-0.15, 0.14, 0.26], r: 0.16 },
  { id: 'd13', fdi: '44', type: 'plaque', offset: [0.08, -0.12, 0.23], r: 0.14 },
  { id: 'd14', fdi: '34', type: 'plaque', offset: [-0.08, -0.12, 0.23], r: 0.14 },
]

export function PracticeScene({
  exerciseId,
  // Exercise 1: Caries prep
  cariesState,
  onDrillCaries,
  onHitHealthyEnamel,
  // Exercise 2 & 3: Transform gizmo mode & live transform state
  gizmoMode = 'translate',
  crownTransform,
  onCrownTransformChange,
  implantTransform,
  onImplantTransformChange,
  implantCrownSeated = false,
  // Exercise 4: Composite layering
  compositeStage = 0,
  onAdvanceComposite,
  curingProgress = 0,
  isCuring = false,
  onCuringTick,
  onSetCuring,
  // Exercise 5: Human patient jaw tooth insertion
  patientTargetFdi = '11',
  patientReplacementType = 'implant',
  patientToothTransform,
  onPatientToothTransformChange,
  patientJawOpen = 0.28,
  patientToothLocked = false,
  patientControlMode = 'freehand', // 'freehand' | 'gizmo'
  // Exercise 6: Tooth cutting & crown preparation
  cutZones = {},
  onCutToothZone,
  cuttingToolType = 'disc', // 'disc' | 'bur'
  cuttingSliceEnabled = false,
  cuttingSliceOffset = 0,
  // Exercise 7: Oral cavity cleaning & scaling instruments
  oralDeposits = {},
  onCleanDeposit,
  cleaningTool = 'ultrasonic', // 'ultrasonic' | 'airflow' | 'curette' | 'polisher'
  mouthOpenAngle = 0.34,
  polishedCount = 0,
}) {
  const { camera } = useThree()
  const [isDraggingGizmo, setIsDraggingGizmo] = useState(false)
  const [isFreehandDragging, setIsFreehandDragging] = useState(false)
  const dragPlaneRef = useRef(new THREE.Plane())
  const dragOffsetRef = useRef(new THREE.Vector3())
  const dragHitRef = useRef(new THREE.Vector3())
  const [handpiecePos, setHandpiecePos] = useState([0.2, 1.35, 0.2])
  const [isDrilling, setIsDrilling] = useState(false)
  const [crownObj, setCrownObj] = useState(null)
  const [implantObj, setImplantObj] = useState(null)
  const [patientToothObj, setPatientToothObj] = useState(null)

  const burRef = useRef()
  const sprayRef = useRef()
  const curingBeamRef = useRef()

  const molarGeo = useMemo(() => getToothCrownGeometry('first-molar'), [])
  const rootGeo = useMemo(() => getSingleRootGeometry(0.75, 0.13), [])
  const threadRings = useMemo(() => Array.from({ length: 10 }, (_, i) => -0.22 - i * 0.115), [])
  const cutClipPlanes = useMemo(() => {
    if (!cuttingSliceEnabled) return null
    return [createSectionClipPlane('x', cuttingSliceOffset)]
  }, [cuttingSliceEnabled, cuttingSliceOffset])

  useFrame((_, delta) => {
    // Spin diamond bur fast when drilling
    if (burRef.current) {
      burRef.current.rotation.y += delta * (isDrilling ? 38 : 6)
    }
    if (sprayRef.current) {
      sprayRef.current.visible = isDrilling
      if (isDrilling) {
        sprayRef.current.rotation.z += delta * 12
      }
    }
    if (exerciseId === 'composite-layering' && isCuring && compositeStage === 3 && curingProgress < 100) {
      onCuringTick?.(delta * 48)
    }
    if (curingBeamRef.current) {
      curingBeamRef.current.visible = isCuring && compositeStage === 3
    }
  })

  return (
    <>
      <OrbitControls
        makeDefault
        enabled={!isDraggingGizmo && !isDrilling && !isFreehandDragging}
        enableDamping
        dampingFactor={0.08}
        minDistance={2.4}
        maxDistance={12}
      />

      {/* EXERCISE 1: HANDPIECE CARIES EXCAVATION */}
      {exerciseId === 'caries-prep' && (
        <group
          onPointerUp={() => setIsDrilling(false)}
          onPointerLeave={() => setIsDrilling(false)}
        >
          {/* Molar Specimen */}
          <group scale={[2.6, 2.6, 2.6]} position={[0, 0.05, 0]}>
            <mesh
              geometry={molarGeo}
              castShadow
              receiveShadow
              onPointerMove={(e) => {
                e.stopPropagation()
                setHandpiecePos([e.point.x, e.point.y + 0.12, e.point.z])
              }}
              onPointerDown={(e) => {
                e.stopPropagation()
                setIsDrilling(true)
              }}
            >
              <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.enamel} />
            </mesh>
            <mesh geometry={rootGeo} position={[-0.16, -0.32, 0]}>
              <meshStandardMaterial {...DENTAL_MATERIAL_PRESETS.rootCementum} />
            </mesh>
            <mesh geometry={rootGeo} position={[0.16, -0.32, 0]}>
              <meshStandardMaterial {...DENTAL_MATERIAL_PRESETS.rootCementum} />
            </mesh>
          </group>

          {/* Interactive Carious Lesion Targets */}
          {INITIAL_CARIES_NODULES.map((nodule) => {
            const hp = cariesState[nodule.id] ?? 100
            if (hp <= 0) return null
            const scale = 0.4 + (hp / 100) * 0.6
            return (
              <mesh
                key={nodule.id}
                position={nodule.pos}
                scale={[scale, scale * 0.75, scale]}
                onPointerDown={(e) => {
                  e.stopPropagation()
                  setIsDrilling(true)
                  setHandpiecePos([e.point.x, e.point.y + 0.12, e.point.z])
                  onDrillCaries(nodule.id, 55)
                }}
                onPointerOver={(e) => {
                  e.stopPropagation()
                  setHandpiecePos([e.point.x, e.point.y + 0.12, e.point.z])
                  if (isDrilling) {
                    onDrillCaries(nodule.id, 55)
                  }
                }}
              >
                <sphereGeometry args={[nodule.r, 16, 16]} />
                <meshStandardMaterial
                  color={hp > 50 ? '#3b2314' : '#78350f'}
                  roughness={0.85}
                  emissive="#451a03"
                  emissiveIntensity={0.25}
                />
              </mesh>
            )
          })}

          {/* Healthy Cusp Margin Guard Zones */}
          {HEALTHY_MARGIN_ZONES.map((hz) => (
            <mesh
              key={hz.id}
              position={hz.pos}
              onPointerDown={(e) => {
                e.stopPropagation()
                setIsDrilling(true)
                onHitHealthyEnamel()
              }}
            >
              <sphereGeometry args={[0.18, 12, 12]} />
              <meshBasicMaterial transparent opacity={0.0} depthWrite={false} />
            </mesh>
          ))}

          {/* Interactive 3D High-Speed Dental Handpiece Following Pointer */}
          <group position={handpiecePos} rotation={[0.25, 0, -0.32]}>
            {/* Diamond Bur Tip */}
            <mesh ref={burRef} position={[0, 0.15, 0]} castShadow>
              <cylinderGeometry args={[0.045, 0.025, 0.36, 16]} />
              <meshStandardMaterial
                color={isDrilling ? '#22d3ee' : '#cbd5e1'}
                metalness={0.9}
                roughness={0.25}
                emissive={isDrilling ? '#0891b2' : '#000000'}
              />
            </mesh>
            {/* Water Coolant Mist Ring */}
            <mesh ref={sprayRef} position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.08, 0.22, 24]} />
              <meshBasicMaterial color="#38bdf8" transparent opacity={0.6} side={THREE.DoubleSide} />
            </mesh>
            {/* Turbine Head */}
            <mesh position={[0, 0.44, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.14, 0.3, 20]} />
              <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.orthoSteel} />
            </mesh>
            {/* Handpiece Shaft */}
            <mesh position={[0.92, 0.58, 0]} rotation={[0, 0, Math.PI / 2 - 0.16]} castShadow>
              <cylinderGeometry args={[0.11, 0.14, 1.9, 24]} />
              <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.titanium} />
            </mesh>
          </group>
        </group>
      )}

      {/* EXERCISE 2: FREEHAND CROWN SEATING */}
      {exerciseId === 'crown-seating' && (
        <group scale={[1.4, 1.4, 1.4]}>
          {/* Fixed Prepared Abutment */}
          <mesh position={[0, -0.08, 0]} castShadow>
            <cylinderGeometry args={[0.31, 0.4, 0.82, 32]} />
            <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.dentin} />
          </mesh>
          <mesh geometry={rootGeo} position={[-0.15, -0.45, 0]}>
            <meshStandardMaterial {...DENTAL_MATERIAL_PRESETS.rootCementum} />
          </mesh>
          <mesh geometry={rootGeo} position={[0.15, -0.45, 0]}>
            <meshStandardMaterial {...DENTAL_MATERIAL_PRESETS.rootCementum} />
          </mesh>

          {/* Chamfer Finish Line Ring (Turns Emerald when seated < 50um!) */}
          {(() => {
            const dx = crownTransform.position[0]
            const dy = crownTransform.position[1] - 0.22
            const dz = crownTransform.position[2]
            const dist = Math.hypot(dx, dy, dz)
            const tilt =
              (Math.abs(crownTransform.rotation[0]) + Math.abs(crownTransform.rotation[2])) *
              (180 / Math.PI)
            const seated = dist < 0.11 && tilt < 3.5
            return (
              <mesh position={[0, -0.46, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.41, 0.024, 12, 48]} />
                <meshBasicMaterial color={seated ? '#10b981' : '#22d3ee'} />
              </mesh>
            )
          })()}

          {/* Student-Controlled 3D Zirconia Crown */}
          <group
            ref={setCrownObj}
            position={crownTransform.position}
            rotation={crownTransform.rotation}
          >
            <mesh geometry={molarGeo} scale={[1.22, 1.22, 1.22]} castShadow>
              <meshPhysicalMaterial
                {...DENTAL_MATERIAL_PRESETS.zirconiaCrown}
                transparent
                opacity={0.92}
              />
            </mesh>
          </group>

          {crownObj && (
            <TransformControls
              object={crownObj}
              mode={gizmoMode}
              size={0.78}
              onMouseDown={() => setIsDraggingGizmo(true)}
              onMouseUp={() => {
                setIsDraggingGizmo(false)
                onCrownTransformChange({
                  position: [crownObj.position.x, crownObj.position.y, crownObj.position.z],
                  rotation: [crownObj.rotation.x, crownObj.rotation.y, crownObj.rotation.z],
                })
              }}
              onObjectChange={() => {
                if (crownObj) {
                  onCrownTransformChange({
                    position: [crownObj.position.x, crownObj.position.y, crownObj.position.z],
                    rotation: [crownObj.rotation.x, crownObj.rotation.y, crownObj.rotation.z],
                  })
                }
              }}
            />
          )}
        </group>
      )}

      {/* EXERCISE 3: FREEHAND GUIDED IMPLANT PLACEMENT */}
      {exerciseId === 'implant-guided' && (
        <group scale={[1.25, 1.25, 1.25]} position={[0, 0.25, 0]}>
          {/* Alveolar Bone Block */}
          <group position={[0, -0.88, 0]}>
            <mesh receiveShadow>
              <boxGeometry args={[2.2, 1.55, 1.5]} />
              <meshStandardMaterial
                {...DENTAL_MATERIAL_PRESETS.corticalBone}
                transparent
                opacity={0.32}
              />
            </mesh>
            <mesh position={[0, 0.85, 0]}>
              <boxGeometry args={[2.24, 0.22, 1.54]} />
              <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.gingivaTranslucent} />
            </mesh>
            {/* Inferior Alveolar Nerve Canal */}
            <mesh position={[0, -0.45, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.11, 0.11, 2.4, 18]} />
              <meshStandardMaterial
                color={implantTransform.position[1] < -0.15 ? '#f43f5e' : '#f59e0b'}
                emissive={implantTransform.position[1] < -0.15 ? '#be123c' : '#b45309'}
                emissiveIntensity={0.65}
              />
            </mesh>
            {/* Prosthetic Target Axis Guide Line */}
            <mesh position={[0, 0.88, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 1.9, 10]} />
              <meshBasicMaterial color="#22d3ee" transparent opacity={0.45} />
            </mesh>
          </group>

          {/* Student-Controlled Implant Fixture */}
          <group
            ref={setImplantObj}
            position={implantTransform.position}
            rotation={implantTransform.rotation}
          >
            <mesh position={[0, -0.78, 0]} castShadow>
              <cylinderGeometry args={[0.24, 0.16, 1.25, 28]} />
              <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.titanium} />
            </mesh>
            {threadRings.map((y, idx) => (
              <mesh key={idx} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.25 - idx * 0.007, 0.023, 10, 26]} />
                <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.titanium} />
              </mesh>
            ))}
            <mesh position={[0, 0.08, 0]} castShadow>
              <cylinderGeometry args={[0.18, 0.25, 0.44, 24]} />
              <meshPhysicalMaterial color="#d4af37" metalness={0.88} roughness={0.22} />
            </mesh>

            {implantCrownSeated && (
              <mesh geometry={molarGeo} position={[0, 0.6, 0]} scale={[1.15, 1.1, 1.15]} castShadow>
                <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.zirconiaCrown} />
              </mesh>
            )}
          </group>

          {implantObj && (
            <TransformControls
              object={implantObj}
              mode={gizmoMode}
              size={0.78}
              onMouseDown={() => setIsDraggingGizmo(true)}
              onMouseUp={() => {
                setIsDraggingGizmo(false)
                onImplantTransformChange({
                  position: [implantObj.position.x, implantObj.position.y, implantObj.position.z],
                  rotation: [implantObj.rotation.x, implantObj.rotation.y, implantObj.rotation.z],
                })
              }}
              onObjectChange={() => {
                if (implantObj) {
                  onImplantTransformChange({
                    position: [implantObj.position.x, implantObj.position.y, implantObj.position.z],
                    rotation: [implantObj.rotation.x, implantObj.rotation.y, implantObj.rotation.z],
                  })
                }
              }}
            />
          )}
        </group>
      )}

      {/* EXERCISE 4: COMPOSITE LAYERING & LED CURING */}
      {exerciseId === 'composite-layering' && (
        <group scale={[2.3, 2.3, 2.3]}>
          <mesh
            geometry={molarGeo}
            castShadow
            onClick={(e) => {
              e.stopPropagation()
              if (compositeStage < 3) onAdvanceComposite()
            }}
            onPointerDown={(e) => {
              e.stopPropagation()
              if (compositeStage === 3) onSetCuring(true)
            }}
            onPointerUp={() => onSetCuring(false)}
            onPointerLeave={() => onSetCuring(false)}
          >
            <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.enamel} />
          </mesh>
          <mesh geometry={rootGeo} position={[-0.16, -0.32, 0]}>
            <meshStandardMaterial {...DENTAL_MATERIAL_PRESETS.rootCementum} />
          </mesh>
          <mesh geometry={rootGeo} position={[0.16, -0.32, 0]}>
            <meshStandardMaterial {...DENTAL_MATERIAL_PRESETS.rootCementum} />
          </mesh>

          {/* Interactive Cavity Box Indicator */}
          <mesh
            position={[0.08, 0.25, 0]}
            onClick={(e) => {
              e.stopPropagation()
              if (compositeStage < 3) onAdvanceComposite()
            }}
          >
            <boxGeometry args={[0.42, 0.16, 0.34]} />
            <meshStandardMaterial color="#1e293b" transparent opacity={0.45} />
          </mesh>

          {/* Step 1: Adhesive Bond Coat */}
          {compositeStage >= 1 && (
            <mesh position={[0.08, 0.2, 0]}>
              <boxGeometry args={[0.38, 0.04, 0.3]} />
              <meshPhysicalMaterial color="#f59e0b" roughness={0.1} clearcoat={1} />
            </mesh>
          )}

          {/* Step 2: Dentin Core Incremental Layer */}
          {compositeStage >= 2 && (
            <mesh position={[0.08, 0.26, 0]}>
              <boxGeometry args={[0.38, 0.1, 0.3]} />
              <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.dentin} />
            </mesh>
          )}

          {/* Step 3: Enamel Sculpted Layer */}
          {compositeStage >= 3 && (
            <mesh
              position={[0.08, 0.33, 0]}
              onPointerDown={(e) => {
                e.stopPropagation()
                onSetCuring(true)
              }}
              onPointerUp={() => onSetCuring(false)}
            >
              <boxGeometry args={[0.4, 0.09, 0.32]} />
              <meshPhysicalMaterial
                color={curingProgress >= 100 ? '#f8fafc' : '#bae6fd'}
                roughness={0.12}
                clearcoat={1}
              />
            </mesh>
          )}

          {/* Step 4: 460nm Blue LED Curing Wand */}
          {compositeStage === 3 && (
            <group position={[0.12, 0.92, 0.05]}>
              <mesh rotation={[0.25, 0, 0]}>
                <cylinderGeometry args={[0.07, 0.09, 0.65, 16]} />
                <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.titanium} />
              </mesh>
              <mesh ref={curingBeamRef} position={[0, -0.45, -0.05]}>
                <coneGeometry args={[0.34, 0.65, 24]} />
                <meshBasicMaterial color="#2563eb" transparent opacity={0.48} />
              </mesh>
            </group>
          )}

          <Html position={[0, 0.65, 0]} center distanceFactor={5.5}>
            <div className="pointer-events-none whitespace-nowrap rounded-lg border border-cyan-400/40 bg-slate-950/90 px-2.5 py-1 text-[10px] font-medium text-cyan-200">
              {compositeStage === 0 && 'Click cavity floor to apply Adhesive Bond'}
              {compositeStage === 1 && 'Click cavity to place Dentin Core Layer'}
              {compositeStage === 2 && 'Click to sculpt Enamel Occlusal Layer'}
              {compositeStage === 3 &&
                (curingProgress >= 100
                  ? 'Polymerized & Cured (100%)'
                  : `Hold Click on Tooth to Light-Cure (${Math.round(curingProgress)}%)`)}
            </div>
          </Html>
        </group>
      )}

      {/* EXERCISE 5: HUMAN PATIENT JAW TOOTH PLACEMENT */}
      {exerciseId === 'patient-tooth-insertion' &&
        (() => {
          const targetTooth =
            DENTAL_TEETH.find((t) => t.fdi === patientTargetFdi) || DENTAL_TEETH[0]
          const isUpper = targetTooth.arch === 'maxilla'
          const targetWorldPos = getPatientSocketWorldPos(targetTooth, patientJawOpen)

          const dx = patientToothTransform.position[0] - targetWorldPos[0]
          const dy = patientToothTransform.position[1] - targetWorldPos[1]
          const dz = patientToothTransform.position[2] - targetWorldPos[2]
          const dist = Math.hypot(dx, dy, dz)
          const seated = dist < 0.18

          const startFreehandDrag = (e) => {
            if (patientToothLocked || patientControlMode !== 'freehand') return
            e.stopPropagation()
            const camDir = new THREE.Vector3()
            camera.getWorldDirection(camDir)
            const currentPos = new THREE.Vector3(...patientToothTransform.position)
            dragPlaneRef.current.setFromNormalAndCoplanarPoint(camDir.negate(), currentPos)
            if (e.ray.intersectPlane(dragPlaneRef.current, dragHitRef.current)) {
              dragOffsetRef.current.copy(currentPos).sub(dragHitRef.current)
            } else {
              dragOffsetRef.current.set(0, 0, 0)
            }
            setIsFreehandDragging(true)
            e.target?.setPointerCapture?.(e.pointerId)
            document.body.style.cursor = 'grabbing'
          }

          const moveFreehandDrag = (e) => {
            if (!isFreehandDragging || patientToothLocked) return
            e.stopPropagation()
            if (e.ray.intersectPlane(dragPlaneRef.current, dragHitRef.current)) {
              const nextPos = dragHitRef.current.clone().add(dragOffsetRef.current)
              onPatientToothTransformChange({
                position: [
                  THREE.MathUtils.clamp(nextPos.x, -4, 4),
                  THREE.MathUtils.clamp(nextPos.y, -3.5, 3.5),
                  THREE.MathUtils.clamp(nextPos.z, -3, 4.5),
                ],
                rotation: patientToothTransform.rotation,
              })
            }
          }

          const endFreehandDrag = (e) => {
            if (!isFreehandDragging) return
            e.stopPropagation()
            setIsFreehandDragging(false)
            document.body.style.cursor = 'auto'
          }

          return (
            <group
              onPointerMove={moveFreehandDrag}
              onPointerUp={endFreehandDrag}
            >
              {/* Full Human Jaw with Missing Target Socket */}
              <JawArchModel
                jawOpenAngle={patientJawOpen}
                toothStatuses={{ [`tooth-${patientTargetFdi}`]: 'missing' }}
                visibility={{
                  maxilla: true,
                  mandible: true,
                  gingiva: true,
                  bone: true,
                  enamel: true,
                  roots: true,
                  nerveCanal: true,
                }}
              />

              {/* Laser Guide Line from Held Tooth to Empty Socket */}
              {!patientToothLocked && (
                <Line
                  points={[patientToothTransform.position, targetWorldPos]}
                  color={seated ? '#10b981' : '#22d3ee'}
                  lineWidth={1.5}
                  dashed
                  dashSize={0.12}
                  gapSize={0.08}
                />
              )}

              {/* Glowing Alignment Target Ring at the Empty Human Jaw Socket */}
              <mesh
                position={[
                  targetWorldPos[0],
                  targetWorldPos[1] + (isUpper ? 0.18 : -0.18),
                  targetWorldPos[2],
                ]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <ringGeometry args={[0.22, 0.36, 28]} />
                <meshBasicMaterial
                  color={seated || patientToothLocked ? '#10b981' : '#22d3ee'}
                  transparent
                  opacity={0.85}
                  side={THREE.DoubleSide}
                />
              </mesh>

              {/* Student-Controlled Replacement Tooth + 3D Dental Forceps (Pinset) */}
              <group
                ref={setPatientToothObj}
                position={patientToothLocked ? targetWorldPos : patientToothTransform.position}
                rotation={
                  patientToothLocked ? targetTooth.baseRotation : patientToothTransform.rotation
                }
                onPointerDown={startFreehandDrag}
                onPointerOver={(e) => {
                  if (!patientToothLocked && patientControlMode === 'freehand') {
                    e.stopPropagation()
                    document.body.style.cursor = isFreehandDragging ? 'grabbing' : 'grab'
                  }
                }}
                onPointerOut={() => {
                  if (!isFreehandDragging) document.body.style.cursor = 'auto'
                }}
              >
                <ToothModel
                  tooth={targetTooth}
                  position={[0, 0, 0]}
                  rotation={[0, 0, 0]}
                  toothStatus={patientReplacementType}
                  selected={seated && !patientToothLocked}
                  showEnamel
                  showRoots
                />

                {/* 3D Dental Forceps / Tweezers Holding the Tooth */}
                {!patientToothLocked && (
                  <group position={[0, 0.05, 0.72]} rotation={[0.15, 0, 0]}>
                    {/* Left & Right Forceps Tips gripping tooth */}
                    <mesh position={[-0.14, 0, -0.35]} rotation={[0, -0.18, 0]}>
                      <boxGeometry args={[0.04, 0.06, 0.75]} />
                      <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.orthoSteel} />
                    </mesh>
                    <mesh position={[0.14, 0, -0.35]} rotation={[0, 0.18, 0]}>
                      <boxGeometry args={[0.04, 0.06, 0.75]} />
                      <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.orthoSteel} />
                    </mesh>
                    {/* Forceps Handle extending toward student */}
                    <mesh position={[0, 0.04, 0.55]} rotation={[Math.PI / 2 - 0.1, 0, 0]}>
                      <cylinderGeometry args={[0.055, 0.045, 1.25, 16]} />
                      <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.titanium} />
                    </mesh>
                    {/* Cyan grip indicator collar */}
                    <mesh position={[0, 0.08, 0.85]} rotation={[Math.PI / 2 - 0.1, 0, 0]}>
                      <cylinderGeometry args={[0.07, 0.07, 0.25, 16]} />
                      <meshStandardMaterial color="#22d3ee" emissive="#0891b2" emissiveIntensity={0.4} />
                    </mesh>
                  </group>
                )}
              </group>

              {/* Invisible large capture plane while dragging so pointer never slips off the tooth */}
              {isFreehandDragging && (
                <mesh
                  position={patientToothTransform.position}
                  onPointerMove={moveFreehandDrag}
                  onPointerUp={endFreehandDrag}
                >
                  <sphereGeometry args={[12, 8, 8]} />
                  <meshBasicMaterial transparent opacity={0} side={THREE.BackSide} depthWrite={false} />
                </mesh>
              )}

              {patientToothObj && !patientToothLocked && patientControlMode === 'gizmo' && (
                <TransformControls
                  object={patientToothObj}
                  mode={gizmoMode}
                  size={0.68}
                  onMouseDown={() => setIsDraggingGizmo(true)}
                  onMouseUp={() => {
                    setIsDraggingGizmo(false)
                    onPatientToothTransformChange({
                      position: [
                        patientToothObj.position.x,
                        patientToothObj.position.y,
                        patientToothObj.position.z,
                      ],
                      rotation: [
                        patientToothObj.rotation.x,
                        patientToothObj.rotation.y,
                        patientToothObj.rotation.z,
                      ],
                    })
                  }}
                  onObjectChange={() => {
                    if (patientToothObj) {
                      onPatientToothTransformChange({
                        position: [
                          patientToothObj.position.x,
                          patientToothObj.position.y,
                          patientToothObj.position.z,
                        ],
                        rotation: [
                          patientToothObj.rotation.x,
                          patientToothObj.rotation.y,
                          patientToothObj.rotation.z,
                        ],
                      })
                    }
                  }}
                />
              )}

              <Html
                position={[targetWorldPos[0], targetWorldPos[1] + (isUpper ? 0.8 : -0.8), targetWorldPos[2]]}
                center
                distanceFactor={7.5}
              >
                <div className="pointer-events-none whitespace-nowrap rounded-lg border border-cyan-400/40 bg-slate-950/90 px-2.5 py-1 text-[10px] font-medium text-cyan-200">
                  {patientToothLocked
                    ? `FDI #${patientTargetFdi} Jag‘ga O‘rnatildi ✓`
                    : seated
                    ? `Joyiga tushdi! (${(dist * 10).toFixed(1)} mm) — Qotiring`
                    : `Bo‘sh Uya: FDI #${patientTargetFdi} (${(dist * 10).toFixed(1)} mm uzoqda)`}
                </div>
              </Html>
            </group>
          )
        })()}

      {/* EXERCISE 6: TOOTH CUTTING & CROWN PREPARATION */}
      {exerciseId === 'tooth-cutting' && (
        <group
          onPointerUp={() => setIsDrilling(false)}
          onPointerLeave={() => setIsDrilling(false)}
        >
          <group scale={[1.55, 1.55, 1.55]} position={[0, -0.1, 0]}>
            {/* Inner Prepared 6° Tapered Dentin Abutment Core */}
            <mesh
              position={[0, 0.05, 0]}
              castShadow
              receiveShadow
              onPointerMove={(e) => {
                e.stopPropagation()
                setHandpiecePos([e.point.x, e.point.y + 0.14, e.point.z])
              }}
            >
              <cylinderGeometry args={[0.38, 0.5, 0.92, 32]} />
              <meshPhysicalMaterial
                {...DENTAL_MATERIAL_PRESETS.dentin}
                clippingPlanes={cutClipPlanes}
                clipShadows
              />
            </mesh>

            {/* Internal Red Pulp Chamber (Visible when sliced with Section Cut) */}
            <mesh position={[0, -0.05, 0]}>
              <cylinderGeometry args={[0.14, 0.18, 0.65, 20]} />
              <meshStandardMaterial {...DENTAL_MATERIAL_PRESETS.pulp} clippingPlanes={cutClipPlanes} />
            </mesh>

            {/* Anatomical Roots */}
            <mesh geometry={rootGeo} position={[-0.2, -0.45, 0]}>
              <meshStandardMaterial
                {...DENTAL_MATERIAL_PRESETS.rootCementum}
                clippingPlanes={cutClipPlanes}
              />
            </mesh>
            <mesh geometry={rootGeo} position={[0.2, -0.45, 0]}>
              <meshStandardMaterial
                {...DENTAL_MATERIAL_PRESETS.rootCementum}
                clippingPlanes={cutClipPlanes}
              />
            </mesh>

            {/* Gingiva Base Collar */}
            <mesh position={[0, -0.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.62, 0.14, 16, 36]} />
              <meshPhysicalMaterial
                {...DENTAL_MATERIAL_PRESETS.gingiva}
                clippingPlanes={cutClipPlanes}
              />
            </mesh>

            {/* Chamfer Finish Line Ring (Turns Emerald when all 5 zones prepared!) */}
            {(() => {
              const allPrepared = Object.values(cutZones).every((v) => v <= 15)
              return (
                <mesh position={[0, -0.39, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.51, 0.022, 12, 48]} />
                  <meshBasicMaterial color={allPrepared ? '#10b981' : '#22d3ee'} />
                </mesh>
              )
            })()}

            {/* 5 Cuttable Enamel Walls Surrounding the Dentin Core */}
            {[
              { id: 'occlusal', pos: [0, 0.58, 0], args: [0.96, 0.24, 0.96], shrinkAxis: 'y' },
              { id: 'buccal', pos: [0, 0.08, 0.48], args: [0.94, 0.88, 0.22], shrinkAxis: 'z' },
              { id: 'lingual', pos: [0, 0.08, -0.48], args: [0.94, 0.88, 0.22], shrinkAxis: 'z' },
              { id: 'mesial', pos: [-0.48, 0.08, 0], args: [0.22, 0.88, 0.94], shrinkAxis: 'x' },
              { id: 'distal', pos: [0.48, 0.08, 0], args: [0.22, 0.88, 0.94], shrinkAxis: 'x' },
            ].map((zone) => {
              const rem = cutZones[zone.id] ?? 100
              if (rem <= 0) return null
              const f = 0.15 + (rem / 100) * 0.85
              const scale = [
                zone.shrinkAxis === 'x' ? f : 1,
                zone.shrinkAxis === 'y' ? f : 1,
                zone.shrinkAxis === 'z' ? f : 1,
              ]
              return (
                <mesh
                  key={zone.id}
                  position={zone.pos}
                  scale={scale}
                  castShadow
                  receiveShadow
                  onPointerDown={(e) => {
                    e.stopPropagation()
                    setIsDrilling(true)
                    setHandpiecePos([e.point.x, e.point.y + 0.14, e.point.z])
                    onCutToothZone?.(zone.id, 35)
                  }}
                  onPointerOver={(e) => {
                    e.stopPropagation()
                    setHandpiecePos([e.point.x, e.point.y + 0.14, e.point.z])
                    if (isDrilling) {
                      onCutToothZone?.(zone.id, 35)
                    }
                  }}
                >
                  <boxGeometry args={zone.args} />
                  <meshPhysicalMaterial
                    {...DENTAL_MATERIAL_PRESETS.enamel}
                    color={rem < 40 ? '#bae6fd' : DENTAL_MATERIAL_PRESETS.enamel.color}
                    clippingPlanes={cutClipPlanes}
                    clipShadows
                  />
                </mesh>
              )
            })}
          </group>

          {/* Section Cut Laser Plane Visual */}
          {cuttingSliceEnabled && (
            <mesh position={[cuttingSliceOffset, 0.1, 0]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[3.2, 3.2]} />
              <meshBasicMaterial
                color="#22d3ee"
                transparent
                opacity={0.14}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          )}

          {/* 3D Cutting Tool (Diamond Disc or Tapered Bur) Following Pointer */}
          <group position={handpiecePos} rotation={[0.2, 0, -0.3]}>
            {cuttingToolType === 'disc' ? (
              <mesh ref={burRef} position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.24, 0.24, 0.025, 28]} />
                <meshStandardMaterial
                  color={isDrilling ? '#38bdf8' : '#e2e8f0'}
                  metalness={0.95}
                  roughness={0.18}
                  emissive={isDrilling ? '#0284c7' : '#000000'}
                />
              </mesh>
            ) : (
              <mesh ref={burRef} position={[0, 0.15, 0]} castShadow>
                <cylinderGeometry args={[0.05, 0.03, 0.42, 16]} />
                <meshStandardMaterial
                  color={isDrilling ? '#22d3ee' : '#cbd5e1'}
                  metalness={0.9}
                  roughness={0.25}
                />
              </mesh>
            )}
            <mesh ref={sprayRef} position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.09, 0.26, 24]} />
              <meshBasicMaterial color="#38bdf8" transparent opacity={0.6} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 0.44, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.14, 0.3, 20]} />
              <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.orthoSteel} />
            </mesh>
            <mesh position={[0.92, 0.58, 0]} rotation={[0, 0, Math.PI / 2 - 0.16]} castShadow>
              <cylinderGeometry args={[0.11, 0.14, 1.9, 24]} />
              <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.titanium} />
            </mesh>
          </group>
        </group>
      )}

      {/* EXERCISE 7: ORAL CAVITY CLEANING WITH DENTAL APPARATS */}
      {exerciseId === 'oral-cleaning' && (
        <group
          onPointerUp={() => setIsDrilling(false)}
          onPointerLeave={() => setIsDrilling(false)}
        >
          {/* Full Human Oral Cavity (Upper + Lower Jaw) */}
          <group
            onPointerMove={(e) => {
              e.stopPropagation()
              setHandpiecePos([e.point.x, e.point.y + 0.05, e.point.z + 0.35])
            }}
            onPointerDown={(e) => {
              e.stopPropagation()
              setIsDrilling(true)
            }}
          >
            <JawArchModel
              jawOpenAngle={mouthOpenAngle}
              visibility={{
                maxilla: true,
                mandible: true,
                gingiva: true,
                bone: false,
                enamel: true,
                roots: false,
                nerveCanal: false,
              }}
            />

            {/* Anatomical Tongue & Soft Oral Cavity Floor */}
            <mesh position={[0, -0.82 - mouthOpenAngle * 0.85, -0.3]} scale={[1.45, 0.42, 1.8]}>
              <sphereGeometry args={[1.05, 24, 18]} />
              <meshPhysicalMaterial color="#c95b72" roughness={0.55} clearcoat={0.35} />
            </mesh>
            {/* Upper Palate Arch Vault */}
            <mesh position={[0, 1.15 + mouthOpenAngle * 0.5, -0.35]} scale={[1.55, 0.35, 1.9]}>
              <sphereGeometry args={[1.05, 24, 18]} />
              <meshPhysicalMaterial color="#d46b80" roughness={0.48} transparent opacity={0.78} />
            </mesh>
          </group>

          {/* Interactive Tartar (Tish Toshi) & Plaque (Blyashka) Deposits */}
          {INITIAL_ORAL_DEPOSITS.map((dep) => {
            const hp = oralDeposits[dep.id] ?? 100
            if (hp <= 0) return null
            const tooth = DENTAL_TEETH.find((t) => t.fdi === dep.fdi)
            if (!tooth) return null
            const baseWorld = getPatientSocketWorldPos(tooth, mouthOpenAngle)
            const pos = [
              baseWorld[0] + dep.offset[0],
              baseWorld[1] + dep.offset[1],
              baseWorld[2] + dep.offset[2],
            ]
            const sc = 0.38 + (hp / 100) * 0.62
            const isTartar = dep.type === 'tartar'

            return (
              <mesh
                key={dep.id}
                position={pos}
                scale={[sc * 1.15, sc * 0.72, sc * 0.85]}
                onPointerDown={(e) => {
                  e.stopPropagation()
                  setIsDrilling(true)
                  setHandpiecePos([e.point.x, e.point.y + 0.05, e.point.z + 0.35])
                  onCleanDeposit?.(dep)
                }}
                onPointerOver={(e) => {
                  e.stopPropagation()
                  setHandpiecePos([e.point.x, e.point.y + 0.05, e.point.z + 0.35])
                  if (isDrilling) {
                    onCleanDeposit?.(dep)
                  }
                }}
              >
                <dodecahedronGeometry args={[dep.r, 1]} />
                <meshStandardMaterial
                  color={isTartar ? '#78350f' : '#eab308'}
                  roughness={isTartar ? 0.92 : 0.68}
                  emissive={isTartar ? '#451a03' : '#713f12'}
                  emissiveIntensity={0.22}
                />
              </mesh>
            )
          })}

          {/* 3D Selected Dental Cleaning Apparat Following Pointer */}
          <group position={handpiecePos} rotation={[0.35, -0.25, -0.18]}>
            {/* Active Tip based on Apparat Type */}
            {cleaningTool === 'ultrasonic' && (
              <group>
                {/* Curved Piezo Ultrasonic Tip */}
                <mesh position={[0, -0.05, -0.38]} rotation={[Math.PI / 2 + 0.35, 0, 0]}>
                  <coneGeometry args={[0.028, 0.36, 12]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.15} />
                </mesh>
                {/* Ultrasonic Mist Spray Cone */}
                <mesh ref={sprayRef} position={[0, -0.1, -0.55]} rotation={[Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[0.06, 0.25, 24]} />
                  <meshBasicMaterial color="#22d3ee" transparent opacity={0.62} side={THREE.DoubleSide} />
                </mesh>
                {/* Ergonomic White-Cyan Piezo Body */}
                <mesh position={[0, 0.08, 0.45]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <cylinderGeometry args={[0.09, 0.11, 1.5, 20]} />
                  <meshPhysicalMaterial color="#f1f5f9" roughness={0.2} clearcoat={0.8} />
                </mesh>
                <mesh position={[0, 0.08, -0.1]}>
                  <torusGeometry args={[0.095, 0.015, 10, 24]} />
                  <meshBasicMaterial color="#06b6d4" />
                </mesh>
              </group>
            )}

            {cleaningTool === 'airflow' && (
              <group>
                {/* Air-Flow Nozzle Tip */}
                <mesh position={[0, -0.04, -0.4]} rotation={[Math.PI / 2 + 0.25, 0, 0]}>
                  <cylinderGeometry args={[0.02, 0.038, 0.38, 14]} />
                  <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.titanium} />
                </mesh>
                {/* Powder-Water Jet Cone */}
                <mesh ref={sprayRef} position={[0, -0.12, -0.68]} rotation={[-Math.PI / 2, 0, 0]}>
                  <coneGeometry args={[0.24, 0.42, 20]} />
                  <meshBasicMaterial color="#bae6fd" transparent opacity={0.48} />
                </mesh>
                {/* Sleek Dark-Navy Air-Flow Handpiece */}
                <mesh position={[0, 0.08, 0.48]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <cylinderGeometry args={[0.1, 0.12, 1.55, 20]} />
                  <meshPhysicalMaterial color="#0f172a" roughness={0.25} metalness={0.5} />
                </mesh>
                <mesh position={[0, 0.08, 0.05]}>
                  <torusGeometry args={[0.105, 0.018, 10, 24]} />
                  <meshBasicMaterial color="#3b82f6" />
                </mesh>
              </group>
            )}

            {cleaningTool === 'curette' && (
              <group>
                {/* Gracey Curette Curved Blade */}
                <mesh position={[0, -0.06, -0.42]} rotation={[Math.PI / 2 + 0.45, 0, 0]}>
                  <coneGeometry args={[0.022, 0.32, 10]} />
                  <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.orthoSteel} />
                </mesh>
                <mesh ref={sprayRef} position={[0, -0.06, -0.45]} rotation={[Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[0.04, 0.14, 16]} />
                  <meshBasicMaterial color="#10b981" transparent opacity={0.5} side={THREE.DoubleSide} />
                </mesh>
                {/* Knurled Stainless Steel Scaler Handle */}
                <mesh position={[0, 0.06, 0.42]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <cylinderGeometry args={[0.065, 0.065, 1.65, 18]} />
                  <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.orthoSteel} />
                </mesh>
              </group>
            )}

            {cleaningTool === 'polisher' && (
              <group>
                {/* Rotating Prophy Rubber Cup */}
                <mesh ref={burRef} position={[0, -0.06, -0.35]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.09, 0.05, 0.16, 18]} />
                  <meshStandardMaterial color="#14b8a6" roughness={0.4} />
                </mesh>
                <mesh ref={sprayRef} position={[0, -0.06, -0.42]} rotation={[Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[0.08, 0.19, 20]} />
                  <meshBasicMaterial color="#5eead4" transparent opacity={0.55} side={THREE.DoubleSide} />
                </mesh>
                {/* Prophy Contra-Angle Handpiece */}
                <mesh position={[0, 0.08, 0.46]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <cylinderGeometry args={[0.095, 0.11, 1.5, 20]} />
                  <meshPhysicalMaterial {...DENTAL_MATERIAL_PRESETS.titanium} />
                </mesh>
              </group>
            )}
          </group>

          <Html position={[0, 1.85, 0]} center distanceFactor={8}>
            <div className="pointer-events-none whitespace-nowrap rounded-lg border border-cyan-400/40 bg-slate-950/90 px-3 py-1 text-[11px] font-medium text-cyan-200">
              Faol Apparat:{' '}
              <strong className="text-white">
                {cleaningTool === 'ultrasonic'
                  ? 'Ultratovushli Skaler'
                  : cleaningTool === 'airflow'
                  ? 'Air-Flow Purkagich'
                  : cleaningTool === 'curette'
                  ? 'Gracey Kiretka'
                  : `Polishing Cho‘tka (${polishedCount > 0 ? 'Silliqlandi' : 'Silliqlash'})`}
              </strong>
            </div>
          </Html>
        </group>
      )}
    </>
  )
}
