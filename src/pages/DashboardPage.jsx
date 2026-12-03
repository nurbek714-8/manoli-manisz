import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  BookOpen,
  Box,
  CalendarClock,
  CheckCircle2,
  FlaskConical,
  Sparkles,
  Users,
} from 'lucide-react'
import { PerformanceChart } from '../components/charts/PerformanceChart'
import { Badge } from '../components/ui/Badge'
import { GlassCard } from '../components/ui/GlassCard'
import { StatCard } from '../components/ui/StatCard'
import {
  COHORT_DISTRIBUTION,
  DASHBOARD_METRICS,
  RECENT_ACTIVITIES,
  STUDENT_PERFORMANCE_SERIES,
  UPCOMING_LESSONS,
} from '../data/dashboardData'
import { usePlatform } from '../features/PlatformContext'
import { DentalCanvas } from '../scenes/DentalCanvas'
import { LibraryPreviewScene } from '../scenes/LibraryPreviewScene'

const METRIC_ICONS = {
  students: Users,
  projects: FlaskConical,
  assignments: CheckCircle2,
  models: Box,
}

export function DashboardPage() {
  const { students, studentTasks, libraryModels } = usePlatform()

  // Reflect dynamic counts when professor/student adds records
  const liveMetrics = DASHBOARD_METRICS.map((m) => {
    if (m.id === 'models') return { ...m, value: String(176 + libraryModels.length) }
    if (m.id === 'students') return { ...m, value: String(1279 + students.length) }
    if (m.id === 'projects') return { ...m, value: String(338 + studentTasks.length) }
    return m
  })

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Hero Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-7"
      >
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <Badge tone="cyan">
              <Sparkles className="h-3 w-3" /> International University Dental CAD &amp; Sim Platform
            </Badge>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
              DentaLab <span className="text-cyan-400">3D Studio</span> &amp; Clinical Academy
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
              Precision digital dentistry workspace combining real-time 32-tooth anatomical
              modeling, prosthodontic CAD/CAM simulation, guided implant planning, and university
              assessment workflows.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/studio"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 transition-all hover:brightness-110"
              >
                Open 3D Dental Design Studio <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/practice"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5 text-sm font-semibold text-emerald-200 transition-all hover:bg-emerald-500/25"
              >
                Hands-On 3D Practice
              </Link>
              <Link
                to="/modules"
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-sm font-medium text-cyan-200 transition-all hover:bg-cyan-500/20"
              >
                Explore 8 Lab Modules
              </Link>
            </div>
          </div>

          {/* Live Interactive 3D Hero Preview */}
          <div className="relative h-56 overflow-hidden rounded-2xl border border-cyan-500/25 bg-[#040814] lg:col-span-5">
            <DentalCanvas cameraPosition={[0, 1.4, 4.4]} showGrid={false} showAxes={false}>
              <LibraryPreviewScene assetType="jaw-full" autoRotate />
            </DentalCanvas>
            <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between rounded-xl border border-cyan-500/20 bg-slate-950/80 px-3 py-1.5 text-[11px] backdrop-blur-md">
              <span className="font-medium text-cyan-200">Live 32-Tooth WebGL Preview</span>
              <span className="font-mono-tech text-slate-400">Drag to Orbit</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {liveMetrics.map((metric, idx) => (
          <StatCard
            key={metric.id}
            {...metric}
            icon={METRIC_ICONS[metric.id]}
            delay={idx * 0.05}
          />
        ))}
      </div>

      {/* Analytics + Competency Progress */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <GlassCard className="p-5 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Student Performance Statistics
              </h2>
              <p className="text-xs text-slate-400">
                6-week clinical precision &amp; CAD evaluation scores across cohorts
              </p>
            </div>
            <Badge tone="emerald">+11.2% Term Avg</Badge>
          </div>
          <PerformanceChart data={STUDENT_PERFORMANCE_SERIES} />
        </GlassCard>

        <GlassCard className="p-5 xl:col-span-5">
          <h2 className="font-display text-lg font-bold text-white">
            Department Competency Index
          </h2>
          <p className="mb-4 text-xs text-slate-400">
            Mastery rate across core dental university laboratory tracks
          </p>
          <div className="space-y-3.5">
            {COHORT_DISTRIBUTION.map((item) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">{item.label}</span>
                  <span className="font-mono-tech text-cyan-300">
                    {item.progress}% · {item.students} students
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-800/90">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.progress}%` }}
                    transition={{ duration: 0.7 }}
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500"
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Recent Activities + Upcoming Practical Lessons */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <GlassCard className="p-5 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <Activity className="h-4 w-4 text-cyan-400" /> Recent Laboratory Activities
            </h2>
            <Link to="/professor" className="text-xs font-medium text-cyan-300 hover:underline">
              Open Faculty Review →
            </Link>
          </div>
          <div className="space-y-2.5">
            {RECENT_ACTIVITIES.map((act) => (
              <div
                key={act.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-900/50 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-100">{act.action}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {act.user} · <span className="text-cyan-300">{act.module}</span> · {act.time}
                  </p>
                </div>
                <Badge
                  tone={
                    act.status === 'reviewed'
                      ? 'emerald'
                      : act.status === 'pending'
                      ? 'amber'
                      : 'cyan'
                  }
                >
                  {act.score}
                </Badge>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="p-5 xl:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <CalendarClock className="h-4 w-4 text-cyan-400" /> Upcoming Practical Lessons
            </h2>
            <Link to="/education" className="text-xs font-medium text-cyan-300 hover:underline">
              Curriculum →
            </Link>
          </div>
          <div className="space-y-3">
            {UPCOMING_LESSONS.map((les) => (
              <div
                key={les.id}
                className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-3.5 transition-colors hover:border-cyan-500/35"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-xs font-semibold text-white">{les.title}</h3>
                  <Badge tone="blue">{les.duration}</Badge>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  {les.instructor} · {les.cohort}
                </p>
                <div className="mt-2.5 flex items-center justify-between text-[11px]">
                  <span className="font-mono-tech text-cyan-300">
                    {les.schedule} · {les.room}
                  </span>
                  <Link
                    to={les.modulePath}
                    className="inline-flex items-center gap-1 font-semibold text-cyan-300 hover:text-cyan-200"
                  >
                    <BookOpen className="h-3 w-3" /> Enter Lab
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
