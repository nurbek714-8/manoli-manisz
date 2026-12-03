import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Hand, Layers, PanelRightClose, PanelRightOpen, Ruler, Sparkles, Trash2 } from 'lucide-react'
import { Badge } from '../components/ui/Badge'
import { CameraPresetBar } from '../controls/CameraPresetBar'
import { ModelVisibilityPanel } from '../controls/ModelVisibilityPanel'
import { StudioToolbar } from '../controls/StudioToolbar'
import { TransformInspector } from '../controls/TransformInspector'
import { DENTAL_TEETH } from '../data/dentalTeethData'
import { usePlatform } from '../features/PlatformContext'
import { DentalCanvas } from '../scenes/DentalCanvas'
import { StudioScene } from '../scenes/StudioScene'
import { cn } from '../utils/cn'

export function StudioPage() {
  const { notify } = usePlatform()
  const [activeTool, setActiveTool] = useState('select')
  const [selectedToothId, setSelectedToothId] = useState('tooth-16')
  const [toothTransforms, setToothTransforms] = useState({})
  const [toothStatuses, setToothStatuses] = useState({})
  const [rightTab, setRightTab] = useState('inspector') // 'inspector' | 'layers'
  const [inspectorOpen, setInspectorOpen] = useState(false)

  const [visibility, setVisibility] = useState({
    maxilla: true,
    mandible: true,
    gingiva: true,
    bone: true,
    enamel: true,
    dentin: false,
    pulp: false,
    roots: true,
    nerveCanal: true,
  })

  const [jawOpenAngle, setJawOpenAngle] = useState(0.08)
  const [showGrid, setShowGrid] = useState(true)
  const [showAxes, setShowAxes] = useState(true)
  const [showLabels, setShowLabels] = useState(true)
  const [xrayMode, setXrayMode] = useState(false)
  const [wireframe, setWireframe] = useState(false)
  const [sectionConfig, setSectionConfig] = useState({ enabled: false, axis: 'x', offset: 0 })

  const [cameraPreset, setCameraPreset] = useState('isometric')
  const [cameraTrigger, setCameraTrigger] = useState(0)
  const [zoomCommand, setZoomCommand] = useState(null)

  const [measurePoints, setMeasurePoints] = useState([])

  // Keyboard shortcuts for CAD tools
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
      const key = e.key.toLowerCase()
      if (key === 'v') setActiveTool('select')
      if (key === 'g') setActiveTool('move')
      if (key === 'r') setActiveTool('rotate')
      if (key === 's') setActiveTool('scale')
      if (key === 'm') setActiveTool('measure')
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const selectedTooth = useMemo(
    () => DENTAL_TEETH.find((t) => t.id === selectedToothId) || null,
    [selectedToothId]
  )

  const handleToggleLayer = (key) => {
    setVisibility((prev) => {
      const nextVal = !prev[key]
      if (!nextVal && selectedTooth && selectedTooth.arch === key) {
        setSelectedToothId(null)
      }
      return { ...prev, [key]: nextVal }
    })
  }

  const handleUpdateToothTransform = (toothId, nextTransform) => {
    setToothTransforms((prev) => ({ ...prev, [toothId]: nextTransform }))
  }

  const handleChangeToothStatus = (toothId, status) => {
    setToothStatuses((prev) => ({ ...prev, [toothId]: status }))
    const fdi = toothId.replace('tooth-', '')
    const labelMap = {
      natural: 'Tabiiy tish o‘rnatildi',
      zirconia: 'Tsirkon tish toji o‘rnatildi',
      implant: 'Titan implant + toj o‘rnatildi',
      missing: 'Tish olindi (bo‘sh alveola o‘rni)',
    }
    notify(`FDI #${fdi}`, labelMap[status] || status, status === 'missing' ? 'info' : 'success')
  }

  const handleStartManualPlacement = (tooth, replacementType = 'implant') => {
    setToothStatuses((prev) => ({ ...prev, [tooth.id]: replacementType }))
    setToothTransforms((prev) => ({
      ...prev,
      [tooth.id]: {
        position: [
          tooth.basePosition[0] + (tooth.side === 'right' ? -0.45 : 0.45),
          tooth.basePosition[1] + (tooth.arch === 'maxilla' ? 0.35 : -0.35),
          tooth.basePosition[2] + 0.95,
        ],
        rotation: [
          tooth.baseRotation[0] + 0.16,
          tooth.baseRotation[1] - 0.2,
          tooth.baseRotation[2],
        ],
        scale: [1, 1, 1],
      },
    }))
    setActiveTool('move')
    notify(
      `Qo‘lda O‘rnatish: FDI #${tooth.fdi}`,
      '3D o‘qlar (Move / Rotate) yordamida tishni o‘z o‘rniga surib joylashtiring!',
      'info'
    )
  }

  const handleResetToothTransform = (toothId) => {
    setToothTransforms((prev) => {
      const next = { ...prev }
      delete next[toothId]
      return next
    })
    notify('Tooth Transform Reset', `Restored anatomical occlusion for #${toothId.replace('tooth-', '')}`)
  }

  const handleAddMeasurePoint = (pt) => {
    setMeasurePoints((prev) => (prev.length >= 2 ? [pt] : [...prev, pt]))
  }

  const handleResetCamera = () => {
    setCameraPreset('isometric')
    setCameraTrigger((c) => c + 1)
  }

  return (
    <div className="relative flex h-[calc(100vh-4.25rem)] w-full flex-col overflow-hidden bg-[#040812]">
      {/* Top Studio Bar */}
      <div className="z-20 flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/15 bg-[#060c1b]/85 px-4 py-2 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <Badge tone="cyan">
            <Sparkles className="h-3 w-3" /> 3D Dental Design Studio
          </Badge>
          <Link
            to="/practice"
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
          >
            <Hand className="h-3 w-3" /> Hands-On Practice
          </Link>
          <span className="hidden text-xs text-slate-400 xl:inline">
            Full 32-Tooth FDI Articulated Typodont
          </span>
        </div>

        <CameraPresetBar
          activePreset={cameraPreset}
          onSelectPreset={(p) => {
            setCameraPreset(p)
            setCameraTrigger((c) => c + 1)
          }}
          onZoomIn={() => setZoomCommand({ type: 'in', ts: Date.now() })}
          onZoomOut={() => setZoomCommand({ type: 'out', ts: Date.now() })}
          onReset={handleResetCamera}
          jawOpenAngle={jawOpenAngle}
          onJawOpenChange={setJawOpenAngle}
        />
      </div>

      {/* Main Full-Screen 3D Workspace */}
      <div className="relative flex-1 overflow-hidden">
        <DentalCanvas
          cameraPosition={[4.6, 3.2, 6.2]}
          showGrid={showGrid}
          showAxes={showAxes}
          gizmoMargin={[356, 108]}
          onPointerMissed={() => {
            if (activeTool === 'select') setSelectedToothId(null)
          }}
        >
          <StudioScene
            activeTool={activeTool}
            selectedToothId={selectedToothId}
            onSelectTooth={(tooth) => {
              setSelectedToothId(tooth.id)
              setRightTab('inspector')
            }}
            toothTransforms={toothTransforms}
            toothStatuses={toothStatuses}
            onUpdateToothTransform={handleUpdateToothTransform}
            visibility={visibility}
            jawOpenAngle={jawOpenAngle}
            showLabels={showLabels}
            wireframe={wireframe}
            xrayMode={xrayMode}
            sectionConfig={sectionConfig}
            cameraPresetKey={cameraPreset}
            cameraTrigger={cameraTrigger}
            measurePoints={measurePoints}
            onAddMeasurePoint={handleAddMeasurePoint}
            zoomCommand={zoomCommand}
          />
        </DentalCanvas>

        {/* Left CAD Tool Dock */}
        <div className="absolute left-3 top-3 z-20">
          <StudioToolbar
            activeTool={activeTool}
            onSelectTool={(t) => {
              setActiveTool(t)
              if (t === 'measure') {
                notify('3D Caliper Active', 'Click any two points on the jaw to measure distance in mm.')
              }
            }}
            sectionEnabled={sectionConfig.enabled}
            onToggleSection={() =>
              setSectionConfig((prev) => ({ ...prev, enabled: !prev.enabled }))
            }
            showGrid={showGrid}
            onToggleGrid={() => setShowGrid((v) => !v)}
            showAxes={showAxes}
            onToggleAxes={() => setShowAxes((v) => !v)}
            showLabels={showLabels}
            onToggleLabels={() => setShowLabels((v) => !v)}
            xrayMode={xrayMode}
            onToggleXray={() => setXrayMode((v) => !v)}
            wireframe={wireframe}
            onToggleWireframe={() => setWireframe((v) => !v)}
            onResetCamera={handleResetCamera}
          />
        </div>

        {/* Active Tool Status Banner */}
        {activeTool === 'measure' && (
          <div className="glass-panel absolute left-20 top-3 z-20 flex items-center gap-3 rounded-xl px-3 py-2 text-xs">
            <Ruler className="h-4 w-4 text-cyan-300" />
            <span className="text-slate-200">
              Caliper Points: <strong className="text-cyan-300">{measurePoints.length}/2</strong>
            </span>
            {measurePoints.length > 0 && (
              <button
                onClick={() => setMeasurePoints([])}
                className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-0.5 text-slate-300 hover:text-rose-300"
              >
                <Trash2 className="h-3 w-3" /> Clear
              </button>
            )}
          </div>
        )}

        {/* Quick FDI Tooth Selector Strip (Bottom Left) */}
        <div className="glass-panel absolute bottom-3 left-3 right-3 z-20 hidden rounded-2xl p-2 md:block lg:right-[22rem]">
          <div className="mb-1 flex items-center justify-between px-1 text-[10px] text-slate-400">
            <span className="font-semibold uppercase tracking-wider text-cyan-300">
              Quick FDI Odontogram Selector
            </span>
            <span>Orbit: Left Drag · Pan: Right Drag · Zoom: Scroll</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {DENTAL_TEETH.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setSelectedToothId(t.id)
                  setRightTab('inspector')
                }}
                className={cn(
                  'rounded-md px-1.5 py-0.5 font-mono-tech text-[10px] transition-all',
                  selectedToothId === t.id
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-[0_0_10px_rgba(34,211,238,0.6)]'
                    : 'bg-slate-900/80 text-slate-400 hover:bg-slate-800 hover:text-cyan-200'
                )}
              >
                {t.fdi}
              </button>
            ))}
          </div>
        </div>

        {/* Tablet / Mobile Inspector Toggle Button */}
        <button
          onClick={() => setInspectorOpen((v) => !v)}
          className="glass-panel absolute right-3 top-3 z-30 flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-cyan-200 lg:hidden"
        >
          {inspectorOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
          <span>{inspectorOpen ? 'Hide Inspector' : 'Inspector'}</span>
        </button>

        {/* Right Anatomy & Visibility Inspector */}
        <div
          className={cn(
            'glass-panel absolute bottom-3 right-3 top-14 z-20 w-80 flex-col overflow-hidden rounded-2xl lg:top-3 lg:flex',
            inspectorOpen ? 'flex' : 'hidden'
          )}
        >
          <div className="flex border-b border-slate-800/80 p-1.5">
            <button
              onClick={() => setRightTab('inspector')}
              className={cn(
                'flex-1 rounded-xl py-2 text-xs font-semibold transition-all',
                rightTab === 'inspector'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30'
                  : 'text-slate-400 hover:text-slate-200'
              )}
            >
              Tooth Anatomy
            </button>
            <button
              onClick={() => setRightTab('layers')}
              className={cn(
                'flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all',
                rightTab === 'layers'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30'
                  : 'text-slate-400 hover:text-slate-200'
              )}
            >
              <Layers className="h-3.5 w-3.5" /> Visibility &amp; Slice
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5">
            {rightTab === 'inspector' ? (
              <TransformInspector
                tooth={selectedTooth}
                transform={selectedTooth ? toothTransforms[selectedTooth.id] : null}
                toothStatus={selectedTooth ? toothStatuses[selectedTooth.id] || 'natural' : 'natural'}
                onChangeToothStatus={handleChangeToothStatus}
                onStartManualPlacement={handleStartManualPlacement}
                onUpdateTransform={handleUpdateToothTransform}
                onResetTransform={handleResetToothTransform}
              />
            ) : (
              <ModelVisibilityPanel
                visibility={visibility}
                onToggleLayer={handleToggleLayer}
                sectionConfig={sectionConfig}
                onChangeSection={setSectionConfig}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
