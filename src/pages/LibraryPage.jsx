import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Box, Download, RotateCw, ScanLine, Search, Sparkles, Waypoints } from 'lucide-react'
import { Badge } from '../components/ui/Badge'
import { GlassCard } from '../components/ui/GlassCard'
import { LIBRARY_CATEGORIES } from '../data/libraryData'
import { usePlatform } from '../features/PlatformContext'
import { DentalCanvas } from '../scenes/DentalCanvas'
import { LibraryPreviewScene } from '../scenes/LibraryPreviewScene'
import { cn } from '../utils/cn'

export function LibraryPage() {
  const { libraryModels, notify } = usePlatform()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All Models')
  const [selectedId, setSelectedId] = useState(libraryModels[0]?.id)
  const [autoRotate, setAutoRotate] = useState(true)
  const [wireframe, setWireframe] = useState(false)
  const [xrayMode, setXrayMode] = useState(false)

  const filtered = useMemo(() => {
    return libraryModels.filter((m) => {
      const matchCat = category === 'All Models' || m.category === category
      const q = search.trim().toLowerCase()
      const matchQuery =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q)
      return matchCat && matchQuery
    })
  }, [libraryModels, category, search])

  const activeModel =
    libraryModels.find((m) => m.id === selectedId) || filtered[0] || libraryModels[0]

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge tone="cyan">
            <Box className="h-3 w-3" /> Interactive 3D Specimen Repository
          </Badge>
          <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
            3D Dental Model Library
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Search, inspect, and orbit calibrated teeth, jaws, implants, prosthetics, instruments,
            and bone structures in real-time WebGL.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search teeth, implants, crowns..."
            className="w-full rounded-xl border border-slate-700/80 bg-slate-900/80 py-2.5 pl-10 pr-4 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-400/60"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {LIBRARY_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={cn(
              'rounded-xl border px-3 py-1.5 text-xs font-medium transition-all',
              category === cat
                ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main Split: Model Catalog + Interactive 3D Preview Inspector */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Searchable List */}
        <div className="grid max-h-[620px] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2 lg:col-span-6">
          {filtered.map((item) => {
            const active = activeModel?.id === item.id
            return (
              <button
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                className={cn(
                  'glass-panel flex flex-col justify-between rounded-2xl p-4 text-left transition-all',
                  active
                    ? 'border-cyan-400/70 bg-cyan-500/10 shadow-[0_0_24px_rgba(34,211,238,0.16)]'
                    : 'hover:border-cyan-500/35'
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={active ? 'cyan' : 'slate'}>{item.category}</Badge>
                    <span className="font-mono-tech text-[10px] text-cyan-300">{item.accuracy}</span>
                  </div>
                  <h3 className="mt-2.5 font-display text-sm font-bold text-white">{item.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {item.description}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-800/80 pt-2.5 text-[11px] text-slate-400">
                  <span className="font-mono-tech">{item.polygons} tris</span>
                  <span>{item.format}</span>
                </div>
              </button>
            )
          })}

          {filtered.length === 0 && (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-400">
              No 3D models matched &ldquo;{search}&rdquo;. Try clearing your search filter.
            </div>
          )}
        </div>

        {/* Live 3D Interactive Specimen Viewer */}
        {activeModel && (
          <GlassCard className="flex flex-col overflow-hidden lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-4 py-3">
              <div>
                <h2 className="font-display text-base font-bold text-white">{activeModel.name}</h2>
                <p className="text-[11px] text-slate-400">
                  Author: {activeModel.author} · {activeModel.format}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setAutoRotate((v) => !v)}
                  className={cn(
                    'rounded-lg border px-2.5 py-1 text-[11px] font-medium',
                    autoRotate
                      ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-700 text-slate-400'
                  )}
                >
                  <RotateCw className="mr-1 inline h-3 w-3" /> Turntable
                </button>
                <button
                  onClick={() => setXrayMode((v) => !v)}
                  className={cn(
                    'rounded-lg border px-2.5 py-1 text-[11px] font-medium',
                    xrayMode
                      ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-700 text-slate-400'
                  )}
                >
                  <ScanLine className="mr-1 inline h-3 w-3" /> X-Ray
                </button>
                <button
                  onClick={() => setWireframe((v) => !v)}
                  className={cn(
                    'rounded-lg border px-2.5 py-1 text-[11px] font-medium',
                    wireframe
                      ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-700 text-slate-400'
                  )}
                >
                  <Waypoints className="mr-1 inline h-3 w-3" /> Mesh
                </button>
              </div>
            </div>

            <div className="relative h-[380px] flex-1 bg-[#040814]">
              <DentalCanvas cameraPosition={[0, 1.8, 5.2]}>
                <LibraryPreviewScene
                  assetType={activeModel.assetType}
                  autoRotate={autoRotate}
                  wireframe={wireframe}
                  xrayMode={xrayMode}
                />
              </DentalCanvas>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 px-4 py-3">
              <div className="flex gap-4 text-xs">
                <div>
                  <span className="text-slate-400">Polygons: </span>
                  <span className="font-mono-tech text-cyan-300">{activeModel.polygons}</span>
                </div>
                <div>
                  <span className="text-slate-400">Accuracy: </span>
                  <span className="font-mono-tech text-cyan-300">{activeModel.accuracy}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    notify('STL Package Downloaded', `${activeModel.name} ready for CAD import.`, 'success')
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/50"
                >
                  <Download className="h-3.5 w-3.5" /> Export STL
                </button>
                <Link
                  to="/studio"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  <Sparkles className="h-3.5 w-3.5" /> Open in 3D Studio
                </Link>
              </div>
            </div>
          </GlassCard>
        )}
      </div>
    </div>
  )
}
