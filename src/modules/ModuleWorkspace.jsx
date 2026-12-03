import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Download, Play, RotateCcw, Sliders, Waypoints } from 'lucide-react'
import { Badge } from '../components/ui/Badge'
import { GlassCard } from '../components/ui/GlassCard'
import { usePlatform } from '../features/PlatformContext'
import { DentalCanvas } from '../scenes/DentalCanvas'
import { ModuleScene } from '../scenes/ModuleScene'
import { cn } from '../utils/cn'

export function ModuleWorkspace({ module }) {
  const { notify } = usePlatform()
  const [wireframe, setWireframe] = useState(false)
  const [completedSteps, setCompletedSteps] = useState([0])
  const [params, setParams] = useState({
    showEnamel: true,
    showDentin: true,
    showPulp: true,
    showRoots: true,
    xrayMode: true,
    prosthesisType: 'bridge',
    liftOffset: 0.28,
    showMargin: true,
    tiltDeg: 0,
    depthOffset: 0,
    showBone: true,
    showCrown: true,
    orthoStage: 14,
    millingActive: true,
    sinterScale: 1.24,
    showLower: true,
    heatmapMode: false,
    scanWireframe: false,
    compositeStep: 0.22,
  })

  const updateParam = (key, val) => setParams((p) => ({ ...p, [key]: val }))

  const toggleStep = (idx) => {
    setCompletedSteps((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    )
  }

  return (
    <div className="space-y-4 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/modules"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-cyan-400/40 hover:text-cyan-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All Labs
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-xl font-bold text-white sm:text-2xl">{module.title}</h1>
              <Badge tone="cyan">{module.category}</Badge>
            </div>
            <p className="text-xs text-slate-400">{module.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setWireframe((w) => !w)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all',
              wireframe
                ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:text-white'
            )}
          >
            <Waypoints className="h-3.5 w-3.5" /> Wireframe
          </button>
          <button
            onClick={() =>
              notify('CAD Lab Case Saved', `${module.shortTitle} parameters exported to your portfolio.`, 'success')
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-cyan-500/20 hover:brightness-110"
          >
            <Download className="h-3.5 w-3.5" /> Save Lab Checkpoint
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Interactive 3D Canvas */}
        <GlassCard className="relative h-[460px] overflow-hidden xl:col-span-8 xl:h-[600px]">
          <DentalCanvas cameraPosition={[0, 2.2, 5.6]}>
            <ModuleScene moduleId={module.id} params={params} wireframe={wireframe} />
          </DentalCanvas>

          {/* Metrics Overlay */}
          <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
            {module.metrics.map((m) => (
              <div
                key={m.label}
                className="rounded-xl border border-cyan-500/25 bg-[#050914]/85 px-3 py-1.5 backdrop-blur-md"
              >
                <div className="text-[10px] text-slate-400">{m.label}</div>
                <div className="font-mono-tech text-xs font-semibold text-cyan-300">{m.value}</div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Dedicated Module Parameters & Clinical Steps */}
        <div className="space-y-4 xl:col-span-4">
          <GlassCard className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-white">
                <Sliders className="h-4 w-4 text-cyan-300" /> Module Controls
              </h2>
              <Badge tone="blue">{module.difficulty}</Badge>
            </div>

            {module.id === 'dental-anatomy' && (
              <div className="space-y-2.5 text-xs">
                {[
                  ['showEnamel', 'Outer Enamel Shell'],
                  ['xrayMode', 'Translucent Enamel (X-Ray)'],
                  ['showDentin', 'Dentin Core Layer'],
                  ['showPulp', 'Pulp Horns & Root Canals'],
                  ['showRoots', 'Radicular Cementum Roots'],
                ].map(([key, label]) => (
                  <ToggleRow
                    key={key}
                    label={label}
                    checked={params[key]}
                    onChange={(v) => updateParam(key, v)}
                  />
                ))}
              </div>
            )}

            {module.id === 'crown-bridge' && (
              <div className="space-y-3 text-xs">
                <div className="flex gap-2">
                  {['crown', 'bridge'].map((t) => (
                    <button
                      key={t}
                      onClick={() => updateParam('prosthesisType', t)}
                      className={cn(
                        'flex-1 rounded-xl border py-2 font-semibold capitalize',
                        params.prosthesisType === t
                          ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                          : 'border-slate-800 bg-slate-900/60 text-slate-400'
                      )}
                    >
                      {t === 'crown' ? 'Single Crown' : '3-Unit Bridge'}
                    </button>
                  ))}
                </div>
                <SliderControl
                  label="Path of Insertion Lift"
                  value={params.liftOffset}
                  min={0}
                  max={0.8}
                  step={0.02}
                  unit="mm"
                  display={(v) => `${(v * 10).toFixed(1)} mm`}
                  onChange={(v) => updateParam('liftOffset', v)}
                />
                <ToggleRow
                  label="Chamfer Margin Line Overlay"
                  checked={params.showMargin}
                  onChange={(v) => updateParam('showMargin', v)}
                />
              </div>
            )}

            {module.id === 'implant-planning' && (
              <div className="space-y-3 text-xs">
                <SliderControl
                  label="Buccolingual Fixture Tilt"
                  value={params.tiltDeg}
                  min={-18}
                  max={18}
                  step={1}
                  display={(v) => `${v > 0 ? '+' : ''}${v}°`}
                  onChange={(v) => updateParam('tiltDeg', v)}
                />
                <SliderControl
                  label="Osteotomy Depth Offset"
                  value={params.depthOffset}
                  min={-0.25}
                  max={0.45}
                  step={0.02}
                  display={(v) => `${(v * 10).toFixed(1)} mm`}
                  onChange={(v) => updateParam('depthOffset', v)}
                />
                <ToggleRow
                  label="Alveolar Bone & Nerve Canal"
                  checked={params.showBone}
                  onChange={(v) => updateParam('showBone', v)}
                />
                <ToggleRow
                  label="Prosthetic Zirconia Crown"
                  checked={params.showCrown}
                  onChange={(v) => updateParam('showCrown', v)}
                />
              </div>
            )}

            {module.id === 'orthodontic-simulation' && (
              <div className="space-y-3 text-xs">
                <SliderControl
                  label="Treatment Stage Progression"
                  value={params.orthoStage}
                  min={0}
                  max={24}
                  step={1}
                  display={(v) => `Stage ${v} / 24`}
                  onChange={(v) => updateParam('orthoStage', v)}
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => updateParam('orthoStage', 0)}
                    className="flex-1 rounded-xl border border-slate-800 bg-slate-900 py-1.5 text-slate-300 hover:border-cyan-400/40"
                  >
                    <RotateCcw className="mr-1 inline h-3 w-3" /> Initial Crowding
                  </button>
                  <button
                    onClick={() => updateParam('orthoStage', 24)}
                    className="flex-1 rounded-xl border border-cyan-500/40 bg-cyan-500/15 py-1.5 text-cyan-200"
                  >
                    <Play className="mr-1 inline h-3 w-3" /> Final Class I
                  </button>
                </div>
              </div>
            )}

            {module.id === 'veneer-design' && (
              <div className="space-y-3 text-xs">
                <SliderControl
                  label="Labial Veneer Seating Offset"
                  value={params.liftOffset}
                  min={0}
                  max={0.75}
                  step={0.02}
                  display={(v) => `${(v * 10).toFixed(1)} mm`}
                  onChange={(v) => updateParam('liftOffset', v)}
                />
              </div>
            )}

            {module.id === 'cad-cam-lab' && (
              <div className="space-y-3 text-xs">
                <ToggleRow
                  label="5-Axis Spindle Turntable Simulation"
                  checked={params.millingActive}
                  onChange={(v) => updateParam('millingActive', v)}
                />
                <SliderControl
                  label="Zirconia Sintering Shrinkage Compensation"
                  value={params.sinterScale}
                  min={1.0}
                  max={1.32}
                  step={0.01}
                  display={(v) => `${v.toFixed(2)}×`}
                  onChange={(v) => updateParam('sinterScale', v)}
                />
              </div>
            )}

            {module.id === 'digital-impression' && (
              <div className="space-y-2.5 text-xs">
                <ToggleRow
                  label="Articulated Lower Arch Scan"
                  checked={params.showLower}
                  onChange={(v) => updateParam('showLower', v)}
                />
                <ToggleRow
                  label="Undercut & Translucency Map"
                  checked={params.heatmapMode}
                  onChange={(v) => updateParam('heatmapMode', v)}
                />
                <ToggleRow
                  label="Raw Triangle Mesh View"
                  checked={params.scanWireframe}
                  onChange={(v) => updateParam('scanWireframe', v)}
                />
              </div>
            )}

            {module.id === 'tooth-restoration' && (
              <div className="space-y-3 text-xs">
                <SliderControl
                  label="Incremental Composite Seating"
                  value={params.compositeStep}
                  min={0}
                  max={0.65}
                  step={0.02}
                  display={(v) => (v < 0.05 ? 'Seated & Cured' : `Layer +${(v * 10).toFixed(1)} mm`)}
                  onChange={(v) => updateParam('compositeStep', v)}
                />
              </div>
            )}
          </GlassCard>

          {/* Procedure Checklist */}
          <GlassCard className="p-4">
            <h3 className="mb-3 font-display text-sm font-semibold text-white">
              Laboratory Workflow Steps
            </h3>
            <div className="space-y-2">
              {module.steps.map((step, idx) => {
                const done = completedSteps.includes(idx)
                return (
                  <button
                    key={idx}
                    onClick={() => toggleStep(idx)}
                    className={cn(
                      'flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left text-xs transition-all',
                      done
                        ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-100'
                        : 'border-slate-800 bg-slate-900/50 text-slate-300 hover:border-cyan-500/30'
                    )}
                  >
                    <CheckCircle2
                      className={cn(
                        'mt-0.5 h-4 w-4 shrink-0',
                        done ? 'text-emerald-400' : 'text-slate-500'
                      )}
                    />
                    <span>{step}</span>
                  </button>
                )
              })}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}

function ToggleRow({ label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-900/50 px-3 py-2">
      <span className="text-slate-200">{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-cyan-400"
      />
    </label>
  )
}

function SliderControl({ label, value, min, max, step, display, onChange }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
      <div className="flex justify-between text-xs">
        <span className="text-slate-300">{label}</span>
        <span className="font-mono-tech font-semibold text-cyan-300">{display(value)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="mt-2 h-1.5 w-full cursor-pointer accent-cyan-400"
      />
    </div>
  )
}
