import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Hand,
  Move,
  RotateCcw,
  RotateCw,
  Scissors,
  Send,
  Sparkles,
  Zap,
} from 'lucide-react'
import { Badge } from '../components/ui/Badge'
import { GlassCard } from '../components/ui/GlassCard'
import { DENTAL_TEETH } from '../data/dentalTeethData'
import {
  CLEANING_INSTRUMENTS,
  getPatientSocketWorldPos,
  PATIENT_SOCKET_TARGETS,
  PRACTICE_EXERCISES,
  TOOTH_CUT_ZONES,
} from '../data/practiceData'
import { usePlatform } from '../features/PlatformContext'
import { DentalCanvas } from '../scenes/DentalCanvas'
import {
  INITIAL_CARIES_NODULES,
  INITIAL_ORAL_DEPOSITS,
  PracticeScene,
} from '../scenes/PracticeScene'
import { cn } from '../utils/cn'

const INITIAL_CROWN = { position: [0.68, 0.96, 0.32], rotation: [0.16, 0.24, -0.22] }
const INITIAL_IMPLANT = { position: [0.58, 0.26, -0.22], rotation: [0.14, 0, 0.26] }

function buildInitialCaries() {
  return Object.fromEntries(INITIAL_CARIES_NODULES.map((n) => [n.id, 100]))
}

function buildInitialCutZones() {
  return Object.fromEntries(TOOTH_CUT_ZONES.map((z) => [z.id, 100]))
}

function buildInitialDeposits() {
  return Object.fromEntries(INITIAL_ORAL_DEPOSITS.map((d) => [d.id, 100]))
}

export function PracticePage() {
  const { recordPracticeResult, notify } = usePlatform()
  const [activeId, setActiveId] = useState('patient-tooth-insertion')
  const [gizmoMode, setGizmoMode] = useState('translate')
  const [patientControlMode, setPatientControlMode] = useState('freehand') // 'freehand' | 'gizmo'

  // Ex 1: Caries Excavation
  const [cariesState, setCariesState] = useState(buildInitialCaries)
  const [enamelMistakes, setEnamelMistakes] = useState(0)

  // Ex 2: Crown Seating
  const [crownTransform, setCrownTransform] = useState(INITIAL_CROWN)

  // Ex 3: Implant Placement
  const [implantTransform, setImplantTransform] = useState(INITIAL_IMPLANT)
  const [implantCrownSeated, setImplantCrownSeated] = useState(false)

  // Ex 4: Composite Layering
  const [compositeStage, setCompositeStage] = useState(0)
  const [curingProgress, setCuringProgress] = useState(0)
  const [isCuring, setIsCuring] = useState(false)

  // Ex 5: Human Patient Jaw Tooth Placement
  const [patientTargetFdi, setPatientTargetFdi] = useState('11')
  const [patientReplacementType, setPatientReplacementType] = useState('implant')
  const [patientJawOpen, setPatientJawOpen] = useState(0.28)
  const [patientToothLocked, setPatientToothLocked] = useState(false)
  const [patientToothTransform, setPatientToothTransform] = useState(() => {
    const t = DENTAL_TEETH.find((item) => item.fdi === '11') || DENTAL_TEETH[0]
    return {
      position: [t.basePosition[0] + 0.85, t.basePosition[1] + 0.55, t.basePosition[2] + 1.15],
      rotation: [t.baseRotation[0] + 0.18, t.baseRotation[1] - 0.25, t.baseRotation[2]],
    }
  })

  // Ex 6: Tooth Cutting & Crown Prep
  const [cutZones, setCutZones] = useState(buildInitialCutZones)
  const [cuttingToolType, setCuttingToolType] = useState('disc')
  const [cuttingSliceEnabled, setCuttingSliceEnabled] = useState(false)
  const [cuttingSliceOffset, setCuttingSliceOffset] = useState(0)

  const handleCutToothZone = (zoneId, amount) => {
    setCutZones((prev) => ({
      ...prev,
      [zoneId]: Math.max(0, (prev[zoneId] ?? 100) - amount),
    }))
  }

  // Ex 7: Oral Cavity Cleaning with Apparats
  const [oralDeposits, setOralDeposits] = useState(buildInitialDeposits)
  const [cleaningTool, setCleaningTool] = useState('ultrasonic')
  const [mouthOpenAngle, setMouthOpenAngle] = useState(0.34)
  const [polishedCount, setPolishedCount] = useState(0)

  const handleCleanDeposit = (dep) => {
    let effectiveness = 35
    if (cleaningTool === 'ultrasonic') {
      effectiveness = dep.type === 'tartar' ? 55 : 25
    } else if (cleaningTool === 'airflow') {
      effectiveness = dep.type === 'plaque' ? 60 : 15
    } else if (cleaningTool === 'curette') {
      effectiveness = 45
    } else if (cleaningTool === 'polisher') {
      effectiveness = dep.type === 'plaque' ? 28 : 5
      setPolishedCount((c) => Math.min(10, c + 1))
    }

    setOralDeposits((prev) => ({
      ...prev,
      [dep.id]: Math.max(0, (prev[dep.id] ?? 100) - effectiveness),
    }))
  }

  const selectPatientTarget = (fdi) => {
    const t = DENTAL_TEETH.find((item) => item.fdi === fdi) || DENTAL_TEETH[0]
    setPatientTargetFdi(fdi)
    setPatientToothLocked(false)
    setPatientToothTransform({
      position: [
        t.basePosition[0] + (t.side === 'right' ? -0.75 : 0.75),
        t.basePosition[1] + (t.arch === 'maxilla' ? 0.45 : -0.45),
        t.basePosition[2] + 1.1,
      ],
      rotation: [t.baseRotation[0] + 0.16, t.baseRotation[1] - 0.22, t.baseRotation[2]],
    })
  }

  // Keyboard hand-steering (WASD / QE / R) for patient tooth placement
  useEffect(() => {
    if (activeId !== 'patient-tooth-insertion' || patientToothLocked) return
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
      const step = 0.08
      const rotStep = 0.08
      const k = e.key.toLowerCase()
      if (['w', 's', 'a', 'd', 'q', 'e', 'r', 'f'].includes(k)) {
        setPatientToothTransform((prev) => {
          const pos = [...prev.position]
          const rot = [...prev.rotation]
          if (k === 'a') pos[0] -= step
          if (k === 'd') pos[0] += step
          if (k === 'w') pos[2] -= step
          if (k === 's') pos[2] += step
          if (k === 'q') pos[1] += step
          if (k === 'e') pos[1] -= step
          if (k === 'r') rot[1] += rotStep
          if (k === 'f') rot[1] -= rotStep
          return { position: pos, rotation: rot }
        })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeId, patientToothLocked])

  const exercise = PRACTICE_EXERCISES.find((e) => e.id === activeId) || PRACTICE_EXERCISES[0]

  const handleDrillCaries = (id, dmg) => {
    setCariesState((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] ?? 100) - dmg),
    }))
  }

  const handleReset = () => {
    setCariesState(buildInitialCaries())
    setEnamelMistakes(0)
    setCrownTransform(INITIAL_CROWN)
    setImplantTransform(INITIAL_IMPLANT)
    setImplantCrownSeated(false)
    setCompositeStage(0)
    setCuringProgress(0)
    setIsCuring(false)
    setCutZones(buildInitialCutZones())
    setCuttingSliceEnabled(false)
    setCuttingSliceOffset(0)
    setOralDeposits(buildInitialDeposits())
    setPolishedCount(0)
    selectPatientTarget(patientTargetFdi)
    notify('Practice Reset', `Restarted ${exercise.shortTitle} exercise`)
  }

  // Live Telemetry & Scoring Calculations
  const telemetry = useMemo(() => {
    if (activeId === 'caries-prep') {
      const total = INITIAL_CARIES_NODULES.length
      const cleared = INITIAL_CARIES_NODULES.filter((n) => (cariesState[n.id] ?? 100) <= 0).length
      const removedPct = Math.round((cleared / total) * 100)
      const enamelPct = Math.max(55, 100 - enamelMistakes * 5)
      const score = Math.max(0, Math.min(100, Math.round(removedPct * 0.8 + enamelPct * 0.2)))
      return {
        score,
        passed: removedPct >= 90 && enamelPct >= 85,
        metrics: [
          { label: 'Caries Excavated', value: `${removedPct}%`, ok: removedPct >= 90 },
          { label: 'Healthy Enamel', value: `${enamelPct}%`, ok: enamelPct >= 85 },
          { label: 'Margin Alerts', value: `${enamelMistakes}`, ok: enamelMistakes <= 2 },
        ],
        summary: `Caries Removed ${removedPct}% · Enamel Preserved ${enamelPct}%`,
      }
    }

    if (activeId === 'crown-seating') {
      const dx = crownTransform.position[0]
      const dy = crownTransform.position[1] - 0.22
      const dz = crownTransform.position[2]
      const dist = Math.hypot(dx, dy, dz)
      const tiltDeg =
        (Math.abs(crownTransform.rotation[0]) + Math.abs(crownTransform.rotation[2])) *
        (180 / Math.PI)
      const gapUm = Math.round(dist * 340 + tiltDeg * 9)
      const score = Math.max(15, Math.min(100, Math.round(100 - gapUm * 0.18 - tiltDeg * 1.4)))
      return {
        score,
        passed: gapUm <= 55 && tiltDeg <= 3.5,
        metrics: [
          { label: 'Marginal Gap', value: `${gapUm} µm`, ok: gapUm <= 55 },
          { label: 'Axial Tilt Error', value: `${tiltDeg.toFixed(1)}°`, ok: tiltDeg <= 3.5 },
          { label: 'Seating Seal', value: gapUm <= 55 ? 'Optimal' : 'Unseated', ok: gapUm <= 55 },
        ],
        summary: `Marginal Gap ${gapUm} µm · Tilt ${tiltDeg.toFixed(1)}°`,
      }
    }

    if (activeId === 'implant-guided') {
      const lateralErrMm = Math.hypot(implantTransform.position[0], implantTransform.position[2]) * 10
      // Apex at y - 1.4, Nerve roof at y = -1.22 -> clearance in mm
      const nerveClearanceMm = Number(
        ((implantTransform.position[1] - 1.4 - -1.22) * 10 + 3.8).toFixed(1)
      )
      const tiltDeg =
        (Math.abs(implantTransform.rotation[0]) + Math.abs(implantTransform.rotation[2])) *
        (180 / Math.PI)
      const safeNerve = nerveClearanceMm >= 2.0
      const score = Math.max(
        10,
        Math.min(
          100,
          Math.round(
            100 - lateralErrMm * 4.5 - tiltDeg * 1.8 - (safeNerve ? 0 : 35)
          )
        )
      )
      return {
        score,
        passed: safeNerve && lateralErrMm <= 1.8 && tiltDeg <= 4.5,
        metrics: [
          { label: 'Nerve Clearance', value: `${nerveClearanceMm} mm`, ok: safeNerve },
          { label: 'Axis Tilt Error', value: `${tiltDeg.toFixed(1)}°`, ok: tiltDeg <= 4.5 },
          { label: 'Ridge Offset', value: `${lateralErrMm.toFixed(1)} mm`, ok: lateralErrMm <= 1.8 },
        ],
        summary: `Nerve Clearance ${nerveClearanceMm} mm · Tilt ${tiltDeg.toFixed(1)}°`,
        dangerWarning: !safeNerve ? 'DANGER: Approaching Inferior Alveolar Nerve (< 2.0 mm)!' : null,
      }
    }

    if (activeId === 'composite-layering') {
      const stageScore = compositeStage * 22 + Math.round(curingProgress * 0.34)
      const score = Math.min(100, stageScore)
      return {
        score,
        passed: compositeStage === 3 && curingProgress >= 98,
        metrics: [
          { label: 'Layer Stage', value: `${compositeStage}/3`, ok: compositeStage === 3 },
          { label: 'LED Cure (460nm)', value: `${Math.round(curingProgress)}%`, ok: curingProgress >= 98 },
          { label: 'Marginal Seal', value: curingProgress >= 98 ? 'Polymerized' : 'Uncured', ok: curingProgress >= 98 },
        ],
        summary: `Layers ${compositeStage}/3 · Polymerization ${Math.round(curingProgress)}%`,
      }
    }

    if (activeId === 'tooth-cutting') {
      const vals = TOOTH_CUT_ZONES.map((z) => cutZones[z.id] ?? 100)
      const preparedCount = vals.filter((v) => v <= 15).length
      const avgCutPct = Math.round(vals.reduce((acc, v) => acc + (100 - v), 0) / vals.length)
      const score = Math.min(100, Math.round(avgCutPct * 0.85 + (preparedCount === 5 ? 15 : preparedCount * 2.5)))
      return {
        score,
        passed: preparedCount >= 4 && avgCutPct >= 85,
        metrics: [
          { label: 'Tayyor Devorlar', value: `${preparedCount}/5`, ok: preparedCount >= 4 },
          { label: 'Kesish Foizi', value: `${avgCutPct}%`, ok: avgCutPct >= 85 },
          { label: 'Konus Burchagi', value: preparedCount === 5 ? '6.0° Ideal' : 'Kesilmoqda', ok: preparedCount === 5 },
        ],
        summary: `Tooth Cutting Prep ${preparedCount}/5 walls (${avgCutPct}%)`,
      }
    }

    if (activeId === 'oral-cleaning') {
      const tartarList = INITIAL_ORAL_DEPOSITS.filter((d) => d.type === 'tartar')
      const plaqueList = INITIAL_ORAL_DEPOSITS.filter((d) => d.type === 'plaque')
      const tartarCleaned = Math.round(
        (tartarList.filter((d) => (oralDeposits[d.id] ?? 100) <= 0).length / tartarList.length) * 100
      )
      const plaqueCleaned = Math.round(
        (plaqueList.filter((d) => (oralDeposits[d.id] ?? 100) <= 0).length / plaqueList.length) * 100
      )
      const polishDone = polishedCount >= 3 || (tartarCleaned >= 85 && plaqueCleaned >= 85)
      const score = Math.min(
        100,
        Math.round(tartarCleaned * 0.45 + plaqueCleaned * 0.45 + (polishedCount >= 2 ? 10 : polishedCount * 4))
      )
      return {
        score,
        passed: tartarCleaned >= 85 && plaqueCleaned >= 85,
        metrics: [
          { label: 'Tish Toshi', value: `${tartarCleaned}%`, ok: tartarCleaned >= 85 },
          { label: 'Blyashka & Dog‘', value: `${plaqueCleaned}%`, ok: plaqueCleaned >= 85 },
          { label: 'Silliqlash', value: polishDone ? 'Tayyor' : `${polishedCount}/3`, ok: polishDone },
        ],
        summary: `Scaling ${tartarCleaned}% · Air-Flow ${plaqueCleaned}%`,
      }
    }

    // Exercise 5: Human Patient Jaw Tooth Placement
    const targetTooth = DENTAL_TEETH.find((t) => t.fdi === patientTargetFdi) || DENTAL_TEETH[0]
    const targetPos = getPatientSocketWorldPos(targetTooth, patientJawOpen)
    const dist = patientToothLocked
      ? 0
      : Math.hypot(
          patientToothTransform.position[0] - targetPos[0],
          patientToothTransform.position[1] - targetPos[1],
          patientToothTransform.position[2] - targetPos[2]
        )
    const distMm = Number((dist * 10).toFixed(1))
    const rotErrDeg = patientToothLocked
      ? 0
      : Number(
          (
            (Math.abs(patientToothTransform.rotation[0] - targetTooth.baseRotation[0]) +
              Math.abs(patientToothTransform.rotation[1] - targetTooth.baseRotation[1])) *
            (180 / Math.PI)
          ).toFixed(1)
        )
    const socketFit = Math.max(0, Math.min(100, Math.round(100 - distMm * 6.2 - rotErrDeg * 0.45)))
    const inSocket = dist < 0.18 || patientToothLocked
    return {
      score: patientToothLocked ? Math.max(94, socketFit) : socketFit,
      passed: inSocket && rotErrDeg <= 12,
      inSocket,
      distMm,
      metrics: [
        { label: 'Uya Mosligi', value: `${socketFit}%`, ok: inSocket },
        { label: 'Masofa (X/Y/Z)', value: `${distMm} mm`, ok: distMm <= 1.8 },
        { label: 'Og‘ish Burchagi', value: `${rotErrDeg}°`, ok: rotErrDeg <= 12 },
      ],
      summary: `Patient FDI #${patientTargetFdi} (${patientReplacementType}) · Fit ${socketFit}%`,
    }
  }, [
    activeId,
    cariesState,
    enamelMistakes,
    crownTransform,
    implantTransform,
    compositeStage,
    curingProgress,
    patientTargetFdi,
    patientJawOpen,
    patientToothLocked,
    patientToothTransform,
    patientReplacementType,
    cutZones,
    oralDeposits,
    polishedCount,
  ])

  const nudgeTransform = (setter, axis, delta, isRot = false) => {
    setter((prev) => {
      const next = {
        position: [...prev.position],
        rotation: [...prev.rotation],
      }
      if (isRot) next.rotation[axis] += delta
      else next.position[axis] += delta
      return next
    })
  }

  return (
    <div className="space-y-4 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge tone="cyan">
            <Hand className="h-3 w-3" /> Hands-On Student 3D Practice Mode
          </Badge>
          <h1 className="mt-1.5 font-display text-2xl font-bold text-white sm:text-3xl">
            Interactive Clinical Practical Sandbox
          </h1>
          <p className="text-xs text-slate-400">
            Control 3D dental instruments, crowns, implants, and restorative layers directly with
            your own hand/pointer and receive instant clinical precision grading.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs font-medium text-slate-300 hover:border-cyan-400/50 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Practice
          </button>
          <button
            onClick={() =>
              recordPracticeResult({
                exerciseTitle: exercise.shortTitle,
                module: exercise.module,
                score: telemetry.score,
                metricsSummary: telemetry.summary,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-cyan-500/20 hover:brightness-110"
          >
            <Send className="h-3.5 w-3.5" /> Submit Practical Score
          </button>
        </div>
      </div>

      {/* Exercise Selector Bar */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {PRACTICE_EXERCISES.map((ex) => {
          const active = ex.id === activeId
          return (
            <button
              key={ex.id}
              onClick={() => setActiveId(ex.id)}
              className={cn(
                'glass-panel rounded-2xl p-3.5 text-left transition-all',
                active
                  ? 'border-cyan-400/70 bg-cyan-500/15 shadow-[0_0_20px_rgba(34,211,238,0.18)]'
                  : 'hover:border-cyan-500/35'
              )}
            >
              <div className="flex items-center justify-between">
                <Badge tone={active ? 'cyan' : 'slate'}>FDI #{ex.toothFdi}</Badge>
                <span className="font-mono-tech text-[10px] text-slate-400">{ex.difficulty}</span>
              </div>
              <div className="mt-2 font-display text-sm font-bold text-white">{ex.title}</div>
            </button>
          )
        })}
      </div>

      {/* Main Interactive 3D Workspace + Live Telemetry */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* 3D Interactive Canvas */}
        <GlassCard className="relative h-[480px] overflow-hidden xl:col-span-8 xl:h-[580px]">
          <DentalCanvas cameraPosition={[0, 2.8, 5.2]}>
            <PracticeScene
              exerciseId={activeId}
              cariesState={cariesState}
              onDrillCaries={handleDrillCaries}
              onHitHealthyEnamel={() => setEnamelMistakes((m) => m + 1)}
              gizmoMode={gizmoMode}
              crownTransform={crownTransform}
              onCrownTransformChange={setCrownTransform}
              implantTransform={implantTransform}
              onImplantTransformChange={setImplantTransform}
              implantCrownSeated={implantCrownSeated}
              compositeStage={compositeStage}
              onAdvanceComposite={() => setCompositeStage((s) => Math.min(3, s + 1))}
              curingProgress={curingProgress}
              isCuring={isCuring}
              onSetCuring={setIsCuring}
              onCuringTick={(inc) => setCuringProgress((p) => Math.min(100, p + inc))}
              patientTargetFdi={patientTargetFdi}
              patientReplacementType={patientReplacementType}
              patientToothTransform={patientToothTransform}
              onPatientToothTransformChange={setPatientToothTransform}
              patientJawOpen={patientJawOpen}
              patientToothLocked={patientToothLocked}
              patientControlMode={patientControlMode}
              cutZones={cutZones}
              onCutToothZone={handleCutToothZone}
              cuttingToolType={cuttingToolType}
              cuttingSliceEnabled={cuttingSliceEnabled}
              cuttingSliceOffset={cuttingSliceOffset}
              oralDeposits={oralDeposits}
              onCleanDeposit={handleCleanDeposit}
              cleaningTool={cleaningTool}
              mouthOpenAngle={mouthOpenAngle}
              polishedCount={polishedCount}
            />
          </DentalCanvas>

          {/* Top Floating Controls Hint */}
          <div className="pointer-events-none absolute left-3 top-3 right-3 flex flex-wrap items-center justify-between gap-2">
            <div className="rounded-xl border border-cyan-500/30 bg-[#050914]/90 px-3 py-1.5 text-[11px] text-cyan-200 backdrop-blur-md">
              <Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-cyan-400" />
              {exercise.controlsHint}
            </div>

            {telemetry.dangerWarning && (
              <div className="flex items-center gap-1.5 rounded-xl border border-rose-500/60 bg-rose-950/90 px-3 py-1.5 text-xs font-semibold text-rose-200 animate-pulse">
                <AlertTriangle className="h-4 w-4 text-rose-400" />
                {telemetry.dangerWarning}
              </div>
            )}
          </div>

          {/* Bottom Control Switcher for Crown, Implant & Patient Tooth */}
          {activeId === 'patient-tooth-insertion' && (
            <div className="glass-panel absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-xl p-1.5 sm:right-auto">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPatientControlMode('freehand')}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold',
                    patientControlMode === 'freehand'
                      ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                      : 'text-slate-400 hover:text-white'
                  )}
                >
                  <Hand className="h-3.5 w-3.5" /> Pinset bilan Qo‘lda Tortish
                </button>
                <button
                  onClick={() => {
                    setPatientControlMode('gizmo')
                    setGizmoMode('translate')
                  }}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold',
                    patientControlMode === 'gizmo' && gizmoMode === 'translate'
                      ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                      : 'text-slate-400 hover:text-white'
                  )}
                >
                  <Move className="h-3.5 w-3.5" /> 3D Move
                </button>
                <button
                  onClick={() => {
                    setPatientControlMode('gizmo')
                    setGizmoMode('rotate')
                  }}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold',
                    patientControlMode === 'gizmo' && gizmoMode === 'rotate'
                      ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                      : 'text-slate-400 hover:text-white'
                  )}
                >
                  <RotateCw className="h-3.5 w-3.5" /> 3D Rotate
                </button>
              </div>
              <span className="hidden px-2 font-mono-tech text-[10px] text-slate-400 md:inline">
                Klaviatura: W/A/S/D · Q/E (balandlik) · R/F (burish)
              </span>
            </div>
          )}

          {(activeId === 'crown-seating' || activeId === 'implant-guided') && (
            <div className="glass-panel absolute bottom-3 left-3 flex items-center gap-1.5 rounded-xl p-1.5">
              <button
                onClick={() => setGizmoMode('translate')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold',
                  gizmoMode === 'translate'
                    ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                    : 'text-slate-400 hover:text-white'
                )}
              >
                <Move className="h-3.5 w-3.5" /> Move Gizmo
              </button>
              <button
                onClick={() => setGizmoMode('rotate')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold',
                  gizmoMode === 'rotate'
                    ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                    : 'text-slate-400 hover:text-white'
                )}
              >
                <RotateCw className="h-3.5 w-3.5" /> Rotate Gizmo
              </button>
            </div>
          )}
        </GlassCard>

        {/* Right Instructions, Manual Precision Controls & Live Grade */}
        <div className="space-y-4 xl:col-span-4">
          {/* Live Score Card */}
          <GlassCard className="p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                <Award className="h-4 w-4" /> Real-Time Practical Score
              </span>
              <Badge tone={telemetry.passed ? 'emerald' : 'amber'}>
                {telemetry.passed ? 'Clinical Pass' : 'In Progress'}
              </Badge>
            </div>

            <div className="mt-3 flex items-end justify-between">
              <div className="font-display text-4xl font-bold text-white">
                {telemetry.score}
                <span className="text-lg text-slate-400">/100</span>
              </div>
              <Link to="/student" className="text-xs font-medium text-cyan-300 hover:underline">
                View Student Grades →
              </Link>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {telemetry.metrics.map((m) => (
                <div
                  key={m.label}
                  className={cn(
                    'rounded-xl border p-2.5 text-center',
                    m.ok
                      ? 'border-emerald-500/35 bg-emerald-500/10'
                      : 'border-slate-800 bg-slate-900/60'
                  )}
                >
                  <div className="text-[10px] text-slate-400">{m.label}</div>
                  <div
                    className={cn(
                      'mt-0.5 font-mono-tech text-xs font-bold',
                      m.ok ? 'text-emerald-300' : 'text-amber-300'
                    )}
                  >
                    {m.value}
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Instructions */}
          <GlassCard className="p-4">
            <h2 className="font-display text-sm font-bold text-white">Clinical Objective</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{exercise.instructions}</p>
          </GlassCard>

          {/* Exercise-Specific Manual Precision Controls */}
          {(activeId === 'crown-seating' ||
            activeId === 'implant-guided' ||
            activeId === 'patient-tooth-insertion') && (
            <GlassCard className="space-y-3 p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-cyan-300">
                  {activeId === 'patient-tooth-insertion'
                    ? 'Bemor Jag‘iga Tish O‘rnatish Boshqaruvi'
                    : 'Manual Precision Nudge Controls'}
                </span>
                <span className="text-[10px] text-slate-400">Fine-tune alongside 3D gizmo</span>
              </div>

              {activeId === 'patient-tooth-insertion' && (
                <div className="space-y-3">
                  <div>
                    <div className="mb-1 text-[11px] text-slate-400">1. Bo‘sh tish o‘rnini tanlang:</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {PATIENT_SOCKET_TARGETS.map((sock) => (
                        <button
                          key={sock.fdi}
                          onClick={() => selectPatientTarget(sock.fdi)}
                          className={cn(
                            'rounded-lg border px-2 py-1.5 text-left text-[11px] font-medium',
                            patientTargetFdi === sock.fdi
                              ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                              : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
                          )}
                        >
                          {sock.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 text-[11px] text-slate-400">2. Qo‘yiladigan tish turi:</div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'natural', label: 'Tabiiy' },
                        { id: 'zirconia', label: 'Tsirkon' },
                        { id: 'implant', label: 'Implant' },
                      ].map((rt) => (
                        <button
                          key={rt.id}
                          onClick={() => setPatientReplacementType(rt.id)}
                          className={cn(
                            'rounded-lg border py-1.5 text-[11px] font-semibold',
                            patientReplacementType === rt.id
                              ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                              : 'border-slate-800 bg-slate-900/60 text-slate-400'
                          )}
                        >
                          {rt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-2.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-300">Bemor jag‘ini ochish / yopish (Bite Check)</span>
                      <span className="font-mono-tech text-cyan-300">
                        {patientJawOpen <= 0.06 ? 'Yopiq (Okkluziya)' : 'Ochiq'}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="0.55"
                      step="0.01"
                      value={patientJawOpen}
                      onChange={(e) => setPatientJawOpen(parseFloat(e.target.value))}
                      className="mt-1.5 h-1.5 w-full cursor-pointer accent-cyan-400"
                    />
                  </div>
                </div>
              )}

              {(() => {
                const setter =
                  activeId === 'crown-seating'
                    ? setCrownTransform
                    : activeId === 'implant-guided'
                    ? setImplantTransform
                    : setPatientToothTransform
                return (
                  <div className="grid grid-cols-2 gap-2">
                    <NudgePair
                      label="Mesial / Distal (X)"
                      onMinus={() => nudgeTransform(setter, 0, -0.06)}
                      onPlus={() => nudgeTransform(setter, 0, 0.06)}
                    />
                    <NudgePair
                      label="Occlusal Depth (Y)"
                      onMinus={() => nudgeTransform(setter, 1, -0.06)}
                      onPlus={() => nudgeTransform(setter, 1, 0.06)}
                    />
                    <NudgePair
                      label="Buccal / Lingual (Z)"
                      onMinus={() => nudgeTransform(setter, 2, -0.06)}
                      onPlus={() => nudgeTransform(setter, 2, 0.06)}
                    />
                    <NudgePair
                      label="Axial Tilt (Z-Rot)"
                      onMinus={() => nudgeTransform(setter, 2, -0.04, true)}
                      onPlus={() => nudgeTransform(setter, 2, 0.04, true)}
                    />
                  </div>
                )
              })()}

              {activeId === 'patient-tooth-insertion' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      if (!patientToothLocked && !telemetry.inSocket) {
                        notify(
                          'Tish hali uya ichiga kirmadi',
                          `Pinset bilan tishni yana ${(telemetry.distMm - 1.5).toFixed(1)} mm yaqinlashtiring!`,
                          'info'
                        )
                        return
                      }
                      setPatientToothLocked((prev) => !prev)
                      notify(
                        !patientToothLocked
                          ? `FDI #${patientTargetFdi} Jag‘ga O‘rnatildi!`
                          : 'Tish qulfdan chiqarildi',
                        !patientToothLocked
                          ? 'Endi jag‘ni yopib tishlash (okkluziya) ni tekshiring.'
                          : 'Tish o‘rnini qayta sozlashingiz mumkin.',
                        'success'
                      )
                    }}
                    className={cn(
                      'flex-1 rounded-xl py-2.5 font-semibold text-white transition-all',
                      patientToothLocked
                        ? 'border border-cyan-400/40 bg-slate-800'
                        : telemetry.inSocket
                        ? 'bg-gradient-to-r from-emerald-500 to-cyan-600 shadow-lg shadow-emerald-500/25'
                        : 'border border-slate-700 bg-slate-800/80 text-slate-300'
                    )}
                  >
                    {patientToothLocked
                      ? 'Joyini Qayta Sozlash'
                      : telemetry.inSocket
                      ? '✓ Tishni Jag‘ga Qotirish (Joyiga Tushdi!)'
                      : `Tishni Uya Yaqiniga Olib Keling (${telemetry.distMm} mm)`}
                  </button>
                </div>
              )}

              {activeId === 'implant-guided' && (
                <button
                  onClick={() => {
                    setImplantCrownSeated((s) => !s)
                    notify(
                      !implantCrownSeated ? 'Prosthetic Crown Seated (35 Ncm)' : 'Crown Removed',
                      telemetry.passed
                        ? 'Ideal emergence profile through central fossa!'
                        : 'Check nerve clearance and axis tilt before final torque.'
                    )
                  }}
                  className="w-full rounded-xl border border-cyan-500/40 bg-cyan-500/15 py-2 font-semibold text-cyan-200 hover:bg-cyan-500/25"
                >
                  {implantCrownSeated ? 'Remove Crown Overlay' : 'Torque & Seat Crown (35 Ncm)'}
                </button>
              )}
            </GlassCard>
          )}

          {activeId === 'composite-layering' && (
            <GlassCard className="space-y-3 p-4 text-xs">
              <h3 className="font-semibold text-cyan-300">Restorative Step Sequence</h3>
              {[
                '1. Apply Universal Adhesive Bond',
                '2. Place Incremental Dentin Core (A3)',
                '3. Sculpt Enamel Occlusal Anatomy',
              ].map((label, idx) => {
                const done = compositeStage > idx
                return (
                  <button
                    key={label}
                    onClick={() => setCompositeStage((s) => Math.max(s, idx + 1))}
                    className={cn(
                      'flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left',
                      done
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                        : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-cyan-500/40'
                    )}
                  >
                    <span>{label}</span>
                    <CheckCircle2
                      className={cn('h-4 w-4', done ? 'text-emerald-400' : 'text-slate-600')}
                    />
                  </button>
                )
              })}

              <button
                disabled={compositeStage < 3}
                onMouseDown={() => setIsCuring(true)}
                onMouseUp={() => setIsCuring(false)}
                onMouseLeave={() => setIsCuring(false)}
                onTouchStart={() => setIsCuring(true)}
                onTouchEnd={() => setIsCuring(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 py-2.5 font-semibold text-white disabled:opacity-40"
              >
                <Zap className="h-4 w-4" />
                {curingProgress >= 100
                  ? 'Polymerization Complete (100%)'
                  : `Hold to Activate 460nm LED Cure (${Math.round(curingProgress)}%)`}
              </button>
            </GlassCard>
          )}

          {activeId === 'tooth-cutting' && (
            <GlassCard className="space-y-3 p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-cyan-300">Kesuvchi Asbob va Yuzalar</span>
                <div className="flex gap-1">
                  {[
                    { id: 'disc', label: 'Olmosli Disk' },
                    { id: 'bur', label: 'Konusli Bor' },
                  ].map((tool) => (
                    <button
                      key={tool.id}
                      onClick={() => setCuttingToolType(tool.id)}
                      className={cn(
                        'rounded-lg border px-2.5 py-1 text-[11px] font-semibold',
                        cuttingToolType === tool.id
                          ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                          : 'border-slate-800 bg-slate-900/60 text-slate-400'
                      )}
                    >
                      {tool.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                {TOOTH_CUT_ZONES.map((z) => {
                  const rem = cutZones[z.id] ?? 100
                  const cutPct = 100 - rem
                  return (
                    <div
                      key={z.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-medium text-slate-200">{z.label}</span>
                          <span className="font-mono-tech text-cyan-300">
                            {cutPct}% ({z.targetMm})
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-800">
                          <div
                            className={cn(
                              'h-full rounded-full transition-all',
                              rem <= 15 ? 'bg-emerald-400' : 'bg-cyan-400'
                            )}
                            style={{ width: `${cutPct}%` }}
                          />
                        </div>
                      </div>
                      <button
                        disabled={rem <= 0}
                        onClick={() => handleCutToothZone(z.id, 35)}
                        className="rounded-lg border border-cyan-500/35 bg-cyan-500/15 px-2 py-1 text-[10px] font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-40"
                      >
                        Kesish
                      </button>
                    </div>
                  )
                })}
              </div>

              {/* Section Cut Inspector */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                    <Scissors className="h-3.5 w-3.5 text-cyan-300" /> Tishni Ko‘ndalang Kesib Ko‘rish
                  </span>
                  <button
                    onClick={() => setCuttingSliceEnabled((v) => !v)}
                    className={cn(
                      'rounded-lg px-2.5 py-0.5 text-[11px] font-semibold',
                      cuttingSliceEnabled
                        ? 'border border-cyan-400/40 bg-cyan-500/25 text-cyan-200'
                        : 'bg-slate-800 text-slate-400'
                    )}
                  >
                    {cuttingSliceEnabled ? 'Yoqilgan' : 'O‘chiq'}
                  </button>
                </div>
                <input
                  type="range"
                  min="-1.1"
                  max="1.1"
                  step="0.04"
                  value={cuttingSliceOffset}
                  onChange={(e) => {
                    setCuttingSliceEnabled(true)
                    setCuttingSliceOffset(parseFloat(e.target.value))
                  }}
                  className="mt-2 h-1.5 w-full cursor-pointer accent-cyan-400"
                />
              </div>
            </GlassCard>
          )}

          {activeId === 'oral-cleaning' && (
            <GlassCard className="space-y-3 p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-cyan-300">
                  Asboblar Stolchasi (Apparatni Oling)
                </span>
                <Badge tone="cyan">4 ta Apparat</Badge>
              </div>

              <div className="space-y-2">
                {CLEANING_INSTRUMENTS.map((inst) => {
                  const picked = cleaningTool === inst.id
                  return (
                    <button
                      key={inst.id}
                      onClick={() => {
                        setCleaningTool(inst.id)
                        notify('Apparat olindi', `${inst.name} ishga tayyor!`)
                      }}
                      className={cn(
                        'w-full rounded-xl border p-2.5 text-left transition-all',
                        picked
                          ? 'border-cyan-400/70 bg-cyan-500/15 shadow-[0_0_16px_rgba(34,211,238,0.16)]'
                          : 'border-slate-800 bg-slate-900/60 hover:border-cyan-500/35'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-white">{inst.name}</span>
                        <Badge tone={picked ? 'emerald' : 'slate'}>{inst.badge}</Badge>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">{inst.desc}</p>
                    </button>
                  )
                })}
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-300">Og‘iz Bo‘shlig‘ini Ochish (Mouth Open)</span>
                  <span className="font-mono-tech text-cyan-300">
                    {Math.round((mouthOpenAngle / 0.55) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="0.55"
                  step="0.01"
                  value={mouthOpenAngle}
                  onChange={(e) => setMouthOpenAngle(parseFloat(e.target.value))}
                  className="mt-2 h-1.5 w-full cursor-pointer accent-cyan-400"
                />
              </div>

              <button
                onClick={() => {
                  setCleaningTool('polisher')
                  setPolishedCount((c) => Math.min(10, c + 3))
                  notify('Emal Silliqlandi!', 'Polishing cho‘tka bilan tish yuzasi silliqlandi.', 'success')
                }}
                className="w-full rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 py-2 font-semibold text-white"
              >
                Polishing Cho‘tka Bilan Yakuniy Silliqlash
              </button>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  )
}

function NudgePair({ label, onMinus, onPlus }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-2">
      <div className="mb-1.5 text-[10px] text-slate-400">{label}</div>
      <div className="flex gap-1">
        <button
          onClick={onMinus}
          className="flex-1 rounded-lg bg-slate-800 py-1 font-mono-tech text-xs text-slate-200 hover:bg-cyan-500/20 hover:text-cyan-200"
        >
          −
        </button>
        <button
          onClick={onPlus}
          className="flex-1 rounded-lg bg-slate-800 py-1 font-mono-tech text-xs text-slate-200 hover:bg-cyan-500/20 hover:text-cyan-200"
        >
          +
        </button>
      </div>
    </div>
  )
}
