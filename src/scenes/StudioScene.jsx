import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html, Line, OrbitControls, TransformControls } from '@react-three/drei'
import * as THREE from 'three'
import { JawArchModel } from '../models/JawArchModel'
import { createSectionClipPlane } from '../materials/dentalMaterials'
import { CAMERA_PRESETS } from '../controls/cameraPresets'

export function StudioScene({
  activeTool,
  selectedToothId,
  onSelectTooth,
  toothTransforms,
  toothStatuses,
  onUpdateToothTransform,
  visibility,
  jawOpenAngle,
  showLabels,
  wireframe,
  xrayMode,
  sectionConfig,
  cameraPresetKey,
  cameraTrigger,
  measurePoints,
  onAddMeasurePoint,
  zoomCommand,
}) {
  const orbitRef = useRef()
  const toothRefs = useRef({})
  const [isDraggingGizmo, setIsDraggingGizmo] = useState(false)
  const [selectedObj, setSelectedObj] = useState(null)
  const { camera, scene } = useThree()

  useEffect(() => {
    if (!selectedToothId) {
      setSelectedObj(null)
      return
    }
    const obj = toothRefs.current[selectedToothId] || scene.getObjectByName(selectedToothId) || null
    setSelectedObj(obj)
  }, [selectedToothId, visibility, toothStatuses, scene])

  // Smooth camera animation state
  const animState = useRef({ active: false, goalPos: new THREE.Vector3(), goalTarget: new THREE.Vector3() })

  useEffect(() => {
    const preset = CAMERA_PRESETS[cameraPresetKey] || CAMERA_PRESETS.isometric
    animState.current = {
      active: true,
      goalPos: new THREE.Vector3(...preset.pos),
      goalTarget: new THREE.Vector3(...preset.target),
    }
  }, [cameraPresetKey, cameraTrigger])

  // Handle explicit zoom in / zoom out button commands
  useEffect(() => {
    if (!zoomCommand || !orbitRef.current) return
    const target = orbitRef.current.target
    const dir = camera.position.clone().sub(target)
    const factor = zoomCommand.type === 'in' ? 0.8 : 1.25
    const nextLen = THREE.MathUtils.clamp(dir.length() * factor, 2.2, 16)
    dir.setLength(nextLen)
    animState.current = {
      active: true,
      goalPos: target.clone().add(dir),
      goalTarget: target.clone(),
    }
  }, [zoomCommand, camera])

  useFrame((_, delta) => {
    if (animState.current.active && orbitRef.current) {
      const step = Math.min(1, delta * 6.5)
      camera.position.lerp(animState.current.goalPos, step)
      orbitRef.current.target.lerp(animState.current.goalTarget, step)
      orbitRef.current.update()
      if (camera.position.distanceTo(animState.current.goalPos) < 0.03) {
        animState.current.active = false
      }
    }
  })

  const sectionEnabled = Boolean(sectionConfig?.enabled)
  const sectionAxis = sectionConfig?.axis || 'x'
  const sectionOffset = sectionConfig?.offset || 0

  const clipPlanes = useMemo(() => {
    if (!sectionEnabled) return null
    return [createSectionClipPlane(sectionAxis, sectionOffset)]
  }, [sectionEnabled, sectionAxis, sectionOffset])

  const isTransformTool = activeTool === 'move' || activeTool === 'rotate' || activeTool === 'scale'
  const transformMode = activeTool === 'move' ? 'translate' : activeTool === 'rotate' ? 'rotate' : 'scale'

  const handleJawClick = (e) => {
    if (activeTool === 'measure') {
      e.stopPropagation()
      onAddMeasurePoint([e.point.x, e.point.y, e.point.z])
    }
  }

  const measureDistanceMm = useMemo(() => {
    if (measurePoints.length < 2) return null
    const a = new THREE.Vector3(...measurePoints[0])
    const b = new THREE.Vector3(...measurePoints[1])
    return (a.distanceTo(b) * 10).toFixed(2) // 1 unit = 10 mm
  }, [measurePoints])

  return (
    <>
      <OrbitControls
        ref={orbitRef}
        makeDefault
        enabled={!isDraggingGizmo}
        enableDamping
        dampingFactor={0.07}
        minDistance={2.2}
        maxDistance={18}
      />

      <group onClick={handleJawClick}>
        <JawArchModel
          selectedToothId={selectedToothId}
          onSelectTooth={(tooth) => {
            if (activeTool === 'measure') return
            onSelectTooth(tooth)
          }}
          toothTransforms={toothTransforms}
          toothStatuses={toothStatuses}
          visibility={visibility}
          jawOpenAngle={jawOpenAngle}
          showLabels={showLabels}
          wireframe={wireframe}
          xrayMode={xrayMode}
          clipPlanes={clipPlanes}
          toothRefs={toothRefs}
        />
      </group>

      {/* Transform Gizmo for Move / Rotate / Scale */}
      {isTransformTool && selectedObj && selectedToothId && (
        <TransformControls
          object={selectedObj}
          mode={transformMode}
          size={0.72}
          onMouseDown={() => setIsDraggingGizmo(true)}
          onMouseUp={() => {
            setIsDraggingGizmo(false)
            if (selectedObj) {
              onUpdateToothTransform(selectedToothId, {
                position: [selectedObj.position.x, selectedObj.position.y, selectedObj.position.z],
                rotation: [selectedObj.rotation.x, selectedObj.rotation.y, selectedObj.rotation.z],
                scale: [selectedObj.scale.x, selectedObj.scale.y, selectedObj.scale.z],
              })
            }
          }}
        />
      )}

      {/* Section View Laser Plane Indicator */}
      {sectionConfig?.enabled && (
        <mesh
          position={[
            sectionConfig.axis === 'x' ? sectionConfig.offset : 0,
            sectionConfig.axis === 'y' ? sectionConfig.offset : 0,
            sectionConfig.axis === 'z' ? sectionConfig.offset : 0,
          ]}
          rotation={[
            sectionConfig.axis === 'y' ? Math.PI / 2 : 0,
            sectionConfig.axis === 'x' ? Math.PI / 2 : 0,
            0,
          ]}
        >
          <planeGeometry args={[8.5, 5.5]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.12} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}

      {/* 3D Caliper Measurement Overlay */}
      {measurePoints.map((pt, i) => (
        <mesh key={i} position={pt}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshBasicMaterial color="#22d3ee" />
        </mesh>
      ))}
      {measurePoints.length === 2 && (
        <>
          <Line points={measurePoints} color="#22d3ee" lineWidth={2.5} />
          <Html
            position={[
              (measurePoints[0][0] + measurePoints[1][0]) / 2,
              (measurePoints[0][1] + measurePoints[1][1]) / 2 + 0.25,
              (measurePoints[0][2] + measurePoints[1][2]) / 2,
            ]}
            center
          >
            <div className="whitespace-nowrap rounded-lg border border-cyan-400/50 bg-[#050914]/95 px-2.5 py-1 font-mono text-xs font-semibold text-cyan-300 shadow-lg">
              Δ {measureDistanceMm} mm
            </div>
          </Html>
        </>
      )}
    </>
  )
}
