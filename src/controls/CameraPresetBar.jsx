import { Camera, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import { CAMERA_PRESETS } from './cameraPresets'
import { cn } from '../utils/cn'

export function CameraPresetBar({
  activePreset,
  onSelectPreset,
  onZoomIn,
  onZoomOut,
  onReset,
  jawOpenAngle,
  onJawOpenChange,
}) {
  return (
    <div className="glass-panel flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3 py-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
          <Camera className="h-3.5 w-3.5" /> Views
        </span>
        {Object.entries(CAMERA_PRESETS).map(([key, preset]) => (
          <button
            key={key}
            onClick={() => onSelectPreset(key)}
            className={cn(
              'rounded-lg px-2.5 py-1 text-xs font-medium transition-all',
              activePreset === key
                ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100 border border-transparent'
            )}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 border-l border-slate-800 pl-3">
          <span className="text-[11px] text-slate-400">Jaw Bite</span>
          <input
            type="range"
            min="0"
            max="0.55"
            step="0.01"
            value={jawOpenAngle}
            onChange={(e) => onJawOpenChange(parseFloat(e.target.value))}
            className="h-1.5 w-20 cursor-pointer accent-cyan-400"
          />
        </div>

        <div className="flex items-center gap-1 border-l border-slate-800 pl-3">
          <button
            onClick={onZoomIn}
            title="Zoom In"
            className="rounded-lg border border-slate-700/70 bg-slate-900/70 p-1.5 text-slate-300 hover:border-cyan-400/40 hover:text-cyan-300"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={onZoomOut}
            title="Zoom Out"
            className="rounded-lg border border-slate-700/70 bg-slate-900/70 p-1.5 text-slate-300 hover:border-cyan-400/40 hover:text-cyan-300"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={onReset}
            title="Reset Camera"
            className="rounded-lg border border-slate-700/70 bg-slate-900/70 p-1.5 text-slate-300 hover:border-cyan-400/40 hover:text-cyan-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
