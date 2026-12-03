import { useState } from 'react'
import { motion } from 'framer-motion'

const SERIES_META = [
  { key: 'anatomy', label: 'Dental Anatomy', color: '#22d3ee' },
  { key: 'prostho', label: 'Crown & Bridge', color: '#3b82f6' },
  { key: 'implant', label: 'Implantology', color: '#10b981' },
  { key: 'cad', label: 'CAD/CAM Precision', color: '#a855f7' },
]

export function PerformanceChart({ data }) {
  const [hoveredIdx, setHoveredIdx] = useState(data.length - 1)
  const width = 560
  const height = 210
  const padX = 36
  const padY = 24
  const innerW = width - padX * 2
  const innerH = height - padY * 2

  const minVal = 60
  const maxVal = 100

  const getX = (i) => padX + (i / (data.length - 1)) * innerW
  const getY = (val) => padY + ((maxVal - val) / (maxVal - minVal)) * innerH

  const buildPath = (key) =>
    data
      .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(d[key]).toFixed(1)}`)
      .join(' ')

  const activePoint = data[hoveredIdx] || data[data.length - 1]

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {SERIES_META.map((s) => (
            <div key={s.key} className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
              <span>{s.label}</span>
            </div>
          ))}
        </div>
        <div className="text-xs font-mono-tech text-cyan-300 bg-cyan-500/10 border border-cyan-500/25 px-2.5 py-1 rounded-lg">
          {activePoint.week}: Anatomy {activePoint.anatomy}% · CAD {activePoint.cad}%
        </div>
      </div>

      <div className="relative w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-52 overflow-visible">
          {[60, 70, 80, 90, 100].map((tick) => {
            const y = getY(tick)
            return (
              <g key={tick}>
                <line
                  x1={padX}
                  x2={width - padX}
                  y1={y}
                  y2={y}
                  stroke="rgba(148,163,184,0.12)"
                  strokeDasharray="4 4"
                />
                <text
                  x={padX - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono"
                >
                  {tick}
                </text>
              </g>
            )
          })}

          {SERIES_META.map((s) => (
            <motion.path
              key={s.key}
              d={buildPath(s.key)}
              fill="none"
              stroke={s.color}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />
          ))}

          {data.map((d, i) => {
            const x = getX(i)
            return (
              <g key={d.week} className="cursor-pointer" onMouseEnter={() => setHoveredIdx(i)}>
                <line
                  x1={x}
                  x2={x}
                  y1={padY}
                  y2={height - padY}
                  stroke={hoveredIdx === i ? 'rgba(34,211,238,0.35)' : 'transparent'}
                  strokeWidth="1.5"
                />
                {SERIES_META.map((s) => (
                  <circle
                    key={s.key}
                    cx={x}
                    cy={getY(d[s.key])}
                    r={hoveredIdx === i ? 4.5 : 3}
                    fill="#050914"
                    stroke={s.color}
                    strokeWidth="2"
                  />
                ))}
                <text
                  x={x}
                  y={height - 4}
                  textAnchor="middle"
                  className={`text-[10px] font-mono ${
                    hoveredIdx === i ? 'fill-cyan-300 font-semibold' : 'fill-slate-500'
                  }`}
                >
                  {d.week}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}
