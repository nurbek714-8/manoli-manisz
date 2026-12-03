import { cn } from '../../utils/cn'

export function GlassCard({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={cn(
        'glass-panel rounded-2xl',
        hover && 'glass-panel-hover',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
