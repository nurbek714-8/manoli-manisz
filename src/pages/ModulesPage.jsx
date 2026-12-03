import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Cpu } from 'lucide-react'
import { Badge } from '../components/ui/Badge'
import { GlassCard } from '../components/ui/GlassCard'
import { LAB_MODULES } from '../data/modulesData'
import { ModuleWorkspace } from '../modules/ModuleWorkspace'

export function ModulesPage() {
  const { moduleId } = useParams()

  if (moduleId) {
    const activeModule = LAB_MODULES.find((m) => m.id === moduleId) || LAB_MODULES[0]
    return <ModuleWorkspace module={activeModule} />
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge tone="cyan">
            <Cpu className="h-3 w-3" /> 8 Specialized 3D Clinical Workspaces
          </Badge>
          <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
            Dental Laboratory Modules
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            Select a specialized virtual laboratory module below. Each module launches a dedicated
            interactive Three.js clinical workspace with real-time parameters and step-by-step protocols.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {LAB_MODULES.map((mod, idx) => (
          <motion.div
            key={mod.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.04 }}
          >
            <GlassCard hover className="flex h-full flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={mod.accent}>{mod.category}</Badge>
                  <span className="font-mono-tech text-[10px] text-slate-400">{mod.difficulty}</span>
                </div>
                <h2 className="mt-3 font-display text-lg font-bold text-white">{mod.title}</h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{mod.description}</p>

                <div className="mt-4 grid grid-cols-3 gap-1.5 border-t border-slate-800/80 pt-3">
                  {mod.metrics.map((m) => (
                    <div key={m.label}>
                      <div className="text-[10px] text-slate-500">{m.label}</div>
                      <div className="font-mono-tech text-[11px] font-semibold text-cyan-300">
                        {m.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Link
                to={`/modules/${mod.id}`}
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/15 px-4 py-2.5 text-xs font-semibold text-cyan-200 transition-all hover:bg-cyan-500/25 hover:text-white"
              >
                Launch 3D Laboratory <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
