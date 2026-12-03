import { Hand, PlusCircle, RotateCcw, RotateCw, Trash2 } from 'lucide-react'
import { Badge } from '../components/ui/Badge'
import { formatDeg, formatMm } from '../utils/formatters'
import { cn } from '../utils/cn'

export function TransformInspector({
  tooth,
  transform,
  toothStatus = 'natural',
  onChangeToothStatus,
  onStartManualPlacement,
  onUpdateTransform,
  onResetTransform,
}) {
  if (!tooth) {
    return (
      <div className="rounded-xl border border-dashed border-slate-700/80 bg-slate-900/40 p-5 text-center">
        <p className="text-sm font-medium text-slate-200">No Tooth Selected</p>
        <p className="mt-1 text-xs text-slate-400">
          Click any tooth in the 3D jaw model or pick an FDI number below to inspect its anatomy,
          roots, innervation, and 3D transform controls.
        </p>
      </div>
    )
  }

  const pos = transform?.position || tooth.basePosition
  const rot = transform?.rotation || tooth.baseRotation
  const scale = transform?.scale || [1, 1, 1]

  const updateRotAxis = (idx, val) => {
    const next = [...rot]
    next[idx] = val
    onUpdateTransform(tooth.id, { position: pos, rotation: next, scale })
  }

  const updatePosAxis = (idx, val) => {
    const next = [...pos]
    next[idx] = val
    onUpdateTransform(tooth.id, { position: next, rotation: rot, scale })
  }

  const updateUniformScale = (val) => {
    onUpdateTransform(tooth.id, { position: pos, rotation: rot, scale: [val, val, val] })
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-3">
        <div className="flex items-center justify-between gap-2">
          <Badge tone="cyan">FDI #{tooth.fdi}</Badge>
          <span className="font-mono-tech text-[11px] text-slate-300 uppercase">
            {tooth.arch} · {tooth.roots} {tooth.roots === 1 ? 'Root' : 'Roots'}
          </span>
        </div>
        <h3 className="mt-2 font-display text-base font-semibold text-white">{tooth.name}</h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-300">{tooth.clinicalNote}</p>
      </div>

      {/* Anatomical Metrics */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-2.5 text-center">
          <div className="text-[10px] text-slate-400">Width (M-D)</div>
          <div className="mt-0.5 font-mono-tech text-xs font-semibold text-cyan-300">
            {formatMm(tooth.widthMm, 1)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-2.5 text-center">
          <div className="text-[10px] text-slate-400">Crown Ht</div>
          <div className="mt-0.5 font-mono-tech text-xs font-semibold text-cyan-300">
            {formatMm(tooth.heightMm, 1)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-2.5 text-center">
          <div className="text-[10px] text-slate-400">Root Len</div>
          <div className="mt-0.5 font-mono-tech text-xs font-semibold text-cyan-300">
            {formatMm(tooth.rootLengthMm, 1)}
          </div>
        </div>
      </div>

      {/* Innervation & Landmarks */}
      <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/50 p-3 text-xs">
        <div>
          <span className="text-slate-400">Innervation: </span>
          <span className="text-slate-200">{tooth.innervation}</span>
        </div>
        <div>
          <span className="text-slate-400">Vascular: </span>
          <span className="text-slate-200">{tooth.bloodSupply}</span>
        </div>
        <div className="flex flex-wrap gap-1 pt-1">
          {tooth.landmarks.map((lm) => (
            <span
              key={lm}
              className="rounded-md border border-slate-700/80 bg-slate-800/70 px-2 py-0.5 text-[10px] text-slate-300"
            >
              {lm}
            </span>
          ))}
        </div>
      </div>

      {/* Patient Tooth Extraction & Insertion Controls */}
      <div className="space-y-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
            Odam Jag&lsquo;iga Tish Qo&lsquo;yish / Almashtirish
          </span>
          <Badge tone={toothStatus === 'missing' ? 'rose' : 'emerald'}>
            {toothStatus === 'missing'
              ? 'Bo‘sh o‘rin'
              : toothStatus === 'implant'
              ? 'Implant + Toj'
              : toothStatus === 'zirconia'
              ? 'Tsirkon Toj'
              : 'Tabiiy Tish'}
          </Badge>
        </div>
        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
          {[
            { id: 'natural', label: 'Tabiiy Tish Qo‘yish', icon: PlusCircle },
            { id: 'zirconia', label: 'Tsirkon Toj Qo‘yish', icon: PlusCircle },
            { id: 'implant', label: 'Implant + Tish Qo‘yish', icon: PlusCircle },
            { id: 'missing', label: 'Tishni Olib Tashlash', icon: Trash2 },
          ].map((opt) => {
            const Icon = opt.icon
            const active = toothStatus === opt.id
            return (
              <button
                key={opt.id}
                onClick={() => onChangeToothStatus?.(tooth.id, opt.id)}
                className={cn(
                  'flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 font-medium transition-all',
                  active
                    ? opt.id === 'missing'
                      ? 'border-rose-400/60 bg-rose-500/20 text-rose-200'
                      : 'border-emerald-400/60 bg-emerald-500/25 text-emerald-100'
                    : 'border-slate-700/80 bg-slate-900/70 text-slate-300 hover:border-cyan-400/40'
                )}
              >
                <Icon className="h-3 w-3 shrink-0" />
                <span className="truncate">{opt.label}</span>
              </button>
            )
          })}
        </div>

        {/* Hands-on manual placement practice right inside 3D Studio */}
        {(() => {
          const distMm =
            Math.hypot(
              pos[0] - tooth.basePosition[0],
              pos[1] - tooth.basePosition[1],
              pos[2] - tooth.basePosition[2]
            ) * 10
          const fitPct = Math.max(0, Math.min(100, Math.round(100 - distMm * 7.5)))
          return (
            <div className="space-y-1.5 border-t border-emerald-500/20 pt-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-300">Jag‘ uyasiga moslik:</span>
                <span className="font-mono-tech font-bold text-emerald-300">
                  {toothStatus === 'missing' ? 'Uya bo‘sh' : `${fitPct}% (${distMm.toFixed(1)} mm)`}
                </span>
              </div>
              <button
                onClick={() => onStartManualPlacement?.(tooth, toothStatus === 'missing' ? 'implant' : toothStatus)}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-600 py-1.5 text-[11px] font-semibold text-white shadow-md hover:brightness-110"
              >
                <Hand className="h-3.5 w-3.5" /> Qo‘l Bilan Joylashtirish Amaliyoti
              </button>
            </div>
          )
        })()}
      </div>

      {/* 3D Tooth Transform Controls */}
      <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
            3D Tooth Transform
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => updateRotAxis(1, rot[1] + Math.PI / 4)}
              title="Rotate 45°"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300"
            >
              <RotateCw className="h-3 w-3" /> +45°
            </button>
            <button
              onClick={() => onResetTransform(tooth.id)}
              title="Reset Tooth Position"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] text-slate-300 hover:border-rose-400/50 hover:text-rose-300"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>
        </div>

        {/* Rotation Y & X */}
        <div className="space-y-2 text-[11px]">
          <div>
            <div className="flex justify-between text-slate-400">
              <span>Rotation Yaw (Y)</span>
              <span className="font-mono-tech text-cyan-300">{formatDeg(rot[1])}</span>
            </div>
            <input
              type="range"
              min={-Math.PI}
              max={Math.PI}
              step="0.05"
              value={rot[1]}
              onChange={(e) => updateRotAxis(1, parseFloat(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>
          <div>
            <div className="flex justify-between text-slate-400">
              <span>Torque / Tilt (X)</span>
              <span className="font-mono-tech text-cyan-300">{formatDeg(rot[0])}</span>
            </div>
            <input
              type="range"
              min={-Math.PI}
              max={Math.PI}
              step="0.05"
              value={rot[0]}
              onChange={(e) => updateRotAxis(0, parseFloat(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>
          <div>
            <div className="flex justify-between text-slate-400">
              <span>Vertical Extrusion (Y)</span>
              <span className="font-mono-tech text-cyan-300">{(pos[1] * 10).toFixed(1)} mm</span>
            </div>
            <input
              type="range"
              min={-2.5}
              max={2.5}
              step="0.04"
              value={pos[1]}
              onChange={(e) => updatePosAxis(1, parseFloat(e.target.value))}
              className="w-full accent-blue-400"
            />
          </div>
          <div>
            <div className="flex justify-between text-slate-400">
              <span>Uniform Scale</span>
              <span className="font-mono-tech text-cyan-300">{scale[0].toFixed(2)}×</span>
            </div>
            <input
              type="range"
              min={0.65}
              max={1.55}
              step="0.02"
              value={scale[0]}
              onChange={(e) => updateUniformScale(parseFloat(e.target.value))}
              className="w-full accent-emerald-400"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
