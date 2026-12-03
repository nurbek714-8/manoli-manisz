import { motion } from 'framer-motion'
import { GlassCard } from './GlassCard'
import { cn } from '../../utils/cn'

const ACCENT_ICON = {
  cyan: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
  blue: 'bg-blue-500/15 text-blue-300 border-blue-400/30',
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  violet: 'bg-violet-500/15 text-violet-300 border-violet-400/30',
}

export function StatCard({ label, value, delta, subtext, accent = 'cyan', icon: Icon, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
    >
      <GlassCard hover className="p-5 h-full">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
              {value}
            </p>
          </div>
          {Icon && (
            <div className={cn('p-2.5 rounded-xl border', ACCENT_ICON[accent] || ACCENT_ICON.cyan)}>
              <Icon className="w-5 h-5" />
            </div>
          )}
        </div>
        <div className="mt-3 flex items-center justify-between text-xs">
          <span className="text-slate-400">{subtext}</span>
          <span className="font-mono-tech text-cyan-300 font-medium">{delta}</span>
        </div>
      </GlassCard>
    </motion.div>
  )
}
