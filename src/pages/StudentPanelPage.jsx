import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Award,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileUp,
  GraduationCap,
  Sparkles,
  Upload,
} from 'lucide-react'
import { Badge } from '../components/ui/Badge'
import { GlassCard } from '../components/ui/GlassCard'
import { LAB_MODULES } from '../data/modulesData'
import { PRACTICAL_EXAMS } from '../data/panelsData'
import { usePlatform } from '../features/PlatformContext'
import { cn } from '../utils/cn'

export function StudentPanelPage() {
  const { studentProfile, studentTasks, grades, submitStudentProject } = usePlatform()

  const [uploadTitle, setUploadTitle] = useState(studentTasks[0]?.title || '')
  const [uploadModule, setUploadModule] = useState(LAB_MODULES[1].title)
  const [fileName, setFileName] = useState('elena_bridge_45_47_v2.stl')
  const [notes, setNotes] = useState('')

  const handleUpload = (e) => {
    e.preventDefault()
    if (!uploadTitle.trim()) return
    submitStudentProject({
      title: uploadTitle,
      module: uploadModule,
      fileName,
      notes,
    })
    setNotes('')
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Student Profile Header */}
      <GlassCard className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/40 bg-gradient-to-br from-cyan-500/25 to-blue-600/25 font-display text-xl font-bold text-cyan-200">
              EV
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-bold text-white">
                  {studentProfile.name}
                </h1>
                <Badge tone="cyan">{studentProfile.cohort}</Badge>
                <Badge tone="emerald">{studentProfile.rank}</Badge>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                ID: <span className="font-mono-tech text-slate-200">{studentProfile.id}</span> ·{' '}
                {studentProfile.university} · Advisor: {studentProfile.advisor}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-2 text-center">
              <div className="text-[10px] uppercase text-slate-400">GPA</div>
              <div className="font-mono-tech text-base font-bold text-cyan-300">
                {studentProfile.gpa}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-2 text-center">
              <div className="text-[10px] uppercase text-slate-400">3D Lab Hours</div>
              <div className="font-mono-tech text-base font-bold text-blue-300">
                {studentProfile.labHours}h
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-2 text-center">
              <div className="text-[10px] uppercase text-slate-400">Completed Cases</div>
              <div className="font-mono-tech text-base font-bold text-emerald-300">
                {studentProfile.completedCases}
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Tasks & Practical Exams */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Assigned Lab Tasks & 3D Assignments */}
        <GlassCard className="p-5 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <ClipboardList className="h-4 w-4 text-cyan-400" /> Assigned 3D Laboratory Tasks
            </h2>
            <Link
              to="/studio"
              className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:underline"
            >
              <Sparkles className="h-3.5 w-3.5" /> Launch 3D Studio
            </Link>
          </div>

          <div className="space-y-3">
            {studentTasks.map((task) => (
              <div
                key={task.id}
                className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-white">{task.title}</h3>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {task.module} · Due {task.dueDate}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      tone={
                        task.status === 'Submitted'
                          ? 'emerald'
                          : task.status === 'In Progress'
                          ? 'cyan'
                          : 'amber'
                      }
                    >
                      {task.status}
                    </Badge>
                    <Link
                      to="/modules"
                      className="rounded-lg border border-cyan-500/30 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-medium text-cyan-200 hover:bg-cyan-500/25"
                    >
                      Open Lab
                    </Link>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all"
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                  <span className="font-mono-tech text-[11px] text-cyan-300">{task.progress}%</span>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Practical Examinations & Project Upload */}
        <div className="space-y-5 xl:col-span-5">
          <GlassCard className="p-5">
            <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-white">
              <GraduationCap className="h-4 w-4 text-cyan-400" /> Practical Examinations
            </h2>
            <div className="space-y-3">
              {PRACTICAL_EXAMS.map((exam) => (
                <div
                  key={exam.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-bold text-white">{exam.title}</h3>
                    <Badge tone="blue">{exam.duration}</Badge>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Clock className="h-3 w-3 text-cyan-400" /> {exam.date} · {exam.format}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between text-[11px]">
                    <span className="text-emerald-300">Readiness Score: {exam.readiness}%</span>
                    <Link
                      to="/practice"
                      className="font-semibold text-cyan-300 hover:underline"
                    >
                      Practice OSCE in 3D →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Upload 3D Project Form */}
          <GlassCard className="p-5">
            <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-white">
              <FileUp className="h-4 w-4 text-cyan-400" /> Upload 3D CAD Project
            </h2>
            <form onSubmit={handleUpload} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block text-slate-400">Target Assignment</label>
                <select
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 outline-none focus:border-cyan-400"
                >
                  {studentTasks.map((t) => (
                    <option key={t.id} value={t.title}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-slate-400">Lab Module</label>
                  <select
                    value={uploadModule}
                    onChange={(e) => setUploadModule(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 outline-none focus:border-cyan-400"
                  >
                    {LAB_MODULES.map((m) => (
                      <option key={m.id} value={m.title}>
                        {m.shortTitle}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">3D Mesh File (.stl / .cad)</label>
                  <input
                    type="text"
                    value={fileName}
                    onChange={(e) => setFileName(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono-tech text-slate-100 outline-none focus:border-cyan-400"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Clinical / Margin Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Describe cement space, path of insertion, or anatomical considerations..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-400"
                />
              </div>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 font-semibold text-white shadow-lg shadow-cyan-500/20 hover:brightness-110"
              >
                <Upload className="h-4 w-4" /> Submit 3D Project for Faculty Review
              </button>
            </form>
          </GlassCard>
        </div>
      </div>

      {/* Grades & Faculty Feedback */}
      <GlassCard className="p-5">
        <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-white">
          <Award className="h-4 w-4 text-cyan-400" /> Grades &amp; Clinical Feedback
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {grades.map((g) => (
            <div
              key={g.id}
              className={cn(
                'rounded-2xl border border-slate-800/90 bg-slate-900/55 p-4 flex flex-col justify-between'
              )}
            >
              <div>
                <div className="flex items-center justify-between">
                  <Badge tone="emerald">
                    <CheckCircle2 className="h-3 w-3" /> {g.grade}/100 ({g.letter})
                  </Badge>
                  <span className="text-[11px] text-slate-400">{g.date}</span>
                </div>
                <h3 className="mt-2.5 text-sm font-bold text-white">{g.assignment}</h3>
                <p className="text-[11px] text-cyan-300">{g.module}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{g.feedback}</p>
              </div>
              <p className="mt-3 border-t border-slate-800 pt-2 text-[11px] text-slate-400">
                Reviewed by {g.reviewer}
              </p>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  )
}
