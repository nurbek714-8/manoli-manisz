import {
  Axis3d,
  Grid3x3,
  Maximize2,
  MousePointer2,
  Move,
  RotateCcw,
  RotateCw,
  Ruler,
  ScanLine,
  Scissors,
  Tag,
  Waypoints,
} from 'lucide-react'
import { cn } from '../utils/cn'

const PRIMARY_TOOLS = [
  { id: 'select', label: 'Select Tooth', icon: MousePointer2, shortcut: 'V' },
  { id: 'move', label: 'Move Tool', icon: Move, shortcut: 'G' },
  { id: 'rotate', label: 'Rotate Tool', icon: RotateCw, shortcut: 'R' },
  { id: 'scale', label: 'Scale Tool', icon: Maximize2, shortcut: 'S' },
  { id: 'measure', label: 'Measure (mm)', icon: Ruler, shortcut: 'M' },
]

export function StudioToolbar({
  activeTool,
  onSelectTool,
  sectionEnabled,
  onToggleSection,
  showGrid,
  onToggleGrid,
  showAxes,
  onToggleAxes,
  showLabels,
  onToggleLabels,
  xrayMode,
  onToggleXray,
  wireframe,
  onToggleWireframe,
  onResetCamera,
}) {
  return (
    <div className="glass-panel flex flex-col gap-1.5 rounded-2xl p-2 shadow-2xl">
      <div className="px-1 pb-1 text-center text-[9px] font-semibold uppercase tracking-widest text-slate-400">
        Tools
      </div>
      {PRIMARY_TOOLS.map((tool) => {
        const Icon = tool.icon
        const active = activeTool === tool.id
        return (
          <button
            key={tool.id}
            onClick={() => onSelectTool(tool.id)}
            title={`${tool.label} (${tool.shortcut})`}
            className={cn(
              'group relative flex h-10 w-10 items-center justify-center rounded-xl border transition-all',
              active
                ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.28)]'
                : 'border-transparent text-slate-400 hover:border-slate-700 hover:bg-slate-800/60 hover:text-slate-100'
            )}
          >
            <Icon className="h-4 w-4" />
            <span className="pointer-events-none absolute left-12 z-50 hidden whitespace-nowrap rounded-lg border border-cyan-500/30 bg-slate-950/95 px-2.5 py-1 text-xs font-medium text-slate-100 shadow-xl group-hover:block">
              {tool.label} <span className="ml-1 text-cyan-400">[{tool.shortcut}]</span>
            </span>
          </button>
        )
      })}

      <div className="my-1 h-px bg-slate-800" />

      <ToolToggle
        active={sectionEnabled}
        onClick={onToggleSection}
        icon={Scissors}
        label="Section View"
      />
      <ToolToggle
        active={showLabels}
        onClick={onToggleLabels}
        icon={Tag}
        label="Anatomical Labels"
      />
      <ToolToggle
        active={xrayMode}
        onClick={onToggleXray}
        icon={ScanLine}
        label="X-Ray Translucency"
      />
      <ToolToggle
        active={wireframe}
        onClick={onToggleWireframe}
        icon={Waypoints}
        label="Wireframe Mesh"
      />
      <ToolToggle active={showGrid} onClick={onToggleGrid} icon={Grid3x3} label="Toggle Grid" />
      <ToolToggle active={showAxes} onClick={onToggleAxes} icon={Axis3d} label="Toggle Axes" />

      <div className="my-1 h-px bg-slate-800" />

      <button
        onClick={onResetCamera}
        title="Reset Camera View"
        className="group relative flex h-10 w-10 items-center justify-center rounded-xl border border-transparent text-slate-400 transition-all hover:border-cyan-500/40 hover:bg-cyan-500/10 hover:text-cyan-300"
      >
        <RotateCcw className="h-4 w-4" />
        <span className="pointer-events-none absolute left-12 z-50 hidden whitespace-nowrap rounded-lg border border-cyan-500/30 bg-slate-950/95 px-2.5 py-1 text-xs font-medium text-slate-100 shadow-xl group-hover:block">
          Reset Camera
        </span>
      </button>
    </div>
  )
}

function ToolToggle({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={cn(
        'group relative flex h-9 w-10 items-center justify-center rounded-xl border transition-all',
        active
          ? 'border-blue-400/50 bg-blue-500/20 text-cyan-300'
          : 'border-transparent text-slate-400 hover:border-slate-700 hover:bg-slate-800/60 hover:text-slate-100'
      )}
    >
      <Icon className="h-4 w-4" />
      <span className="pointer-events-none absolute left-12 z-50 hidden whitespace-nowrap rounded-lg border border-cyan-500/30 bg-slate-950/95 px-2.5 py-1 text-xs font-medium text-slate-100 shadow-xl group-hover:block">
        {label}
      </span>
    </button>
  )
}
