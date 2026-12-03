import { Eye, EyeOff, Scissors } from 'lucide-react'
import { cn } from '../utils/cn'

const VISIBILITY_LAYERS = [
  { key: 'maxilla', label: 'Maxilla (Upper Jaw)', group: 'Arches' },
  { key: 'mandible', label: 'Mandible (Lower Jaw)', group: 'Arches' },
  { key: 'gingiva', label: 'Gingiva (Soft Tissue)', group: 'Tissues' },
  { key: 'bone', label: 'Alveolar & Cortical Bone', group: 'Tissues' },
  { key: 'enamel', label: 'Coronal Enamel', group: 'Tooth Anatomy' },
  { key: 'dentin', label: 'Dentin Core', group: 'Tooth Anatomy' },
  { key: 'pulp', label: 'Pulp Chamber & Canals', group: 'Tooth Anatomy' },
  { key: 'roots', label: 'Root Cementum', group: 'Tooth Anatomy' },
  { key: 'nerveCanal', label: 'Inferior Alveolar Nerve', group: 'Neurovascular' },
]

export function ModelVisibilityPanel({
  visibility,
  onToggleLayer,
  sectionConfig,
  onChangeSection,
}) {
  return (
    <div className="space-y-4">
      <div>
        <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
          Anatomical Visibility Layers
        </h4>
        <div className="space-y-1.5">
          {VISIBILITY_LAYERS.map((layer) => {
            const visible = visibility[layer.key]
            return (
              <button
                key={layer.key}
                onClick={() => onToggleLayer(layer.key)}
                className={cn(
                  'flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition-all',
                  visible
                    ? 'border-cyan-500/30 bg-cyan-500/10 text-slate-100'
                    : 'border-slate-800/80 bg-slate-900/40 text-slate-500 hover:text-slate-300'
                )}
              >
                <div>
                  <div className="font-medium">{layer.label}</div>
                  <div className="text-[10px] text-slate-400">{layer.group}</div>
                </div>
                {visible ? (
                  <Eye className="h-3.5 w-3.5 text-cyan-300" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5 text-slate-500" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Section View Controls */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
            <Scissors className="h-3.5 w-3.5 text-cyan-300" /> Cross-Section Plane
          </span>
          <button
            onClick={() => onChangeSection({ ...sectionConfig, enabled: !sectionConfig.enabled })}
            className={cn(
              'rounded-lg px-2 py-0.5 text-[11px] font-medium transition-colors',
              sectionConfig.enabled
                ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                : 'bg-slate-800 text-slate-400'
            )}
          >
            {sectionConfig.enabled ? 'Active' : 'Off'}
          </button>
        </div>

        <div className="mt-3 flex gap-1.5">
          {['x', 'y', 'z'].map((axis) => (
            <button
              key={axis}
              onClick={() => onChangeSection({ ...sectionConfig, axis, enabled: true })}
              className={cn(
                'flex-1 rounded-lg py-1 text-xs font-mono uppercase transition-all',
                sectionConfig.axis === axis && sectionConfig.enabled
                  ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                  : 'bg-slate-800/70 text-slate-400 hover:text-slate-200'
              )}
            >
              {axis}-Plane
            </button>
          ))}
        </div>

        <div className="mt-3">
          <div className="flex justify-between text-[11px] text-slate-400">
            <span>Slice Offset</span>
            <span className="font-mono-tech text-cyan-300">{sectionConfig.offset.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="-3.2"
            max="3.2"
            step="0.05"
            value={sectionConfig.offset}
            onChange={(e) =>
              onChangeSection({ ...sectionConfig, enabled: true, offset: parseFloat(e.target.value) })
            }
            className="mt-1 h-1.5 w-full cursor-pointer accent-cyan-400"
          />
        </div>
      </div>
    </div>
  )
}
