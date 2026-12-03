import { cn } from '../../utils/cn'

const TONES = {
  cyan: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
  blue: 'bg-blue-500/15 text-blue-300 border-blue-400/30',
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  amber: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  rose: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
  violet: 'bg-violet-500/15 text-violet-300 border-violet-400/30',
  slate: 'bg-slate-500/15 text-slate-300 border-slate-400/30',
}

export function Badge({ children, tone = 'cyan', className = '' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border tracking-wide',
        TONES[tone] || TONES.cyan,
        className
      )}
    >
      {children}
    </span>
  )
}
