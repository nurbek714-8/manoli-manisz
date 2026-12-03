import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, GizmoHelper, GizmoViewport, Grid, Lightformer } from '@react-three/drei'

function CanvasLoaderOverlay({ ready }) {
  if (ready) return null
  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#050914]/90 backdrop-blur-md transition-opacity duration-500">
      <div className="relative h-16 w-16">
        <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-cyan-400 border-r-blue-500" />
        <div className="absolute inset-3 animate-pulse rounded-full bg-cyan-400/20" />
      </div>
      <p className="mt-4 font-display text-sm font-semibold tracking-wider text-cyan-200 uppercase">
        Initializing 3D Dental Mesh Engine
      </p>
      <p className="mt-1 font-mono-tech text-[11px] text-slate-400">
        Calibrating PBR enamel shaders &amp; occlusion space...
      </p>
    </div>
  )
}

export function DentalCanvas({
  children,
  cameraPosition = [0, 3.2, 7.6],
  fov = 40,
  showGrid = true,
  showAxes = true,
  gizmoMargin = [64, 64],
  className = 'w-full h-full',
  onPointerMissed,
}) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 320)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <CanvasLoaderOverlay ready={ready} />
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: cameraPosition, fov, near: 0.1, far: 120 }}
        gl={{ antialias: true, localClippingEnabled: true, powerPreference: 'high-performance' }}
        onPointerMissed={onPointerMissed}
        onCreated={() => setReady(true)}
      >
        <color attach="background" args={['#050a16']} />
        <fog attach="fog" args={['#050a16', 16, 42]} />

        {/* Studio Medical Lighting */}
        <ambientLight intensity={0.42} />
        <directionalLight
          position={[5, 9, 7]}
          intensity={1.6}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
        <directionalLight position={[-6, 4, -5]} intensity={0.75} color="#7dd3fc" />
        <pointLight position={[0, -4, 4]} intensity={0.55} color="#38bdf8" />

        {/* Procedural Studio Softbox Environment (100% offline, zero external HDR fetch) */}
        <Environment resolution={256}>
          <group rotation={[-Math.PI / 3, 0, 1]}>
            <Lightformer form="rect" intensity={2.2} position={[0, 5, -9]} scale={[10, 5, 1]} color="#ffffff" />
            <Lightformer form="circle" intensity={1.6} position={[6, 2, 4]} scale={[3, 3, 1]} color="#bae6fd" />
            <Lightformer form="rect" intensity={1.3} position={[-6, -2, 3]} scale={[6, 3, 1]} color="#38bdf8" />
          </group>
        </Environment>

        <Suspense fallback={null}>
          {children}

          {showGrid && (
            <Grid
              position={[0, -2.25, 0]}
              args={[24, 24]}
              cellSize={0.5}
              cellThickness={0.5}
              cellColor="#0f2942"
              sectionSize={2}
              sectionThickness={1}
              sectionColor="#0ea5e9"
              fadeDistance={22}
              fadeStrength={1.2}
              infiniteGrid
            />
          )}

          {showAxes && <axesHelper args={[2.5]} position={[0, -2.24, 0]} />}

          <ContactShadows
            position={[0, -2.23, 0]}
            opacity={0.45}
            scale={14}
            blur={2.2}
            far={6}
            color="#000000"
          />

          <GizmoHelper alignment="bottom-right" margin={gizmoMargin}>
            <GizmoViewport
              axisColors={['#f43f5e', '#22d3ee', '#3b82f6']}
              labelColor="white"
            />
          </GizmoHelper>
        </Suspense>
      </Canvas>
    </div>
  )
}
