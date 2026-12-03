import { useState } from 'react'
import {
  Box,
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react'
import { Badge } from '../components/ui/Badge'
import { GlassCard } from '../components/ui/GlassCard'
import { LIBRARY_CATEGORIES } from '../data/libraryData'
import { LAB_MODULES } from '../data/modulesData'
import { usePlatform } from '../features/PlatformContext'

export function ProfessorPanelPage() {
  const {
    students,
    submissions,
    createAssignment,
    gradeSubmission,
    addLibraryModel,
    addStudent,
  } = usePlatform()

  // New Assignment form
  const [assignTitle, setAssignTitle] = useState('')
  const [assignModule, setAssignModule] = useState(LAB_MODULES[0].title)
  const [assignDue, setAssignDue] = useState('Dec 24, 2026')
  const [assignPriority, setAssignPriority] = useState('High')

  // Upload Educational 3D Model form
  const [modelName, setModelName] = useState('')
  const [modelCategory, setModelCategory] = useState(LIBRARY_CATEGORIES[1])
  const [modelAssetType, setModelAssetType] = useState('tooth-molar')
  const [modelDesc, setModelDesc] = useState('')

  // Enroll student quick form
  const [newStudentName, setNewStudentName] = useState('')
  const [newStudentCohort, setNewStudentCohort] = useState('DDS Y3')

  // Inline grading inputs per submission
  const [gradeInputs, setGradeInputs] = useState({})

  const handleCreateAssignment = (e) => {
    e.preventDefault()
    if (!assignTitle.trim()) return
    createAssignment({
      title: assignTitle,
      module: assignModule,
      dueDate: assignDue,
      priority: assignPriority,
    })
    setAssignTitle('')
  }

  const handleUploadModel = (e) => {
    e.preventDefault()
    if (!modelName.trim()) return
    addLibraryModel({
      name: modelName,
      category: modelCategory,
      assetType: modelAssetType,
      description:
        modelDesc || 'Faculty-calibrated educational 3D specimen uploaded for cohort training.',
    })
    setModelName('')
    setModelDesc('')
  }

  const handleAddStudent = (e) => {
    e.preventDefault()
    if (!newStudentName.trim()) return
    addStudent({ name: newStudentName, cohort: newStudentCohort })
    setNewStudentName('')
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Badge tone="blue">
            <ShieldCheck className="h-3 w-3" /> Faculty &amp; Lab Director Console
          </Badge>
          <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
            Professor Panel &amp; Cohort QA
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage dental students, publish 3D laboratory assignments, upload educational models,
            and evaluate clinical CAD submissions.
          </p>
        </div>
      </div>

      {/* Review Student Projects Queue */}
      <GlassCard className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
            <ClipboardCheck className="h-4 w-4 text-cyan-400" /> Student 3D Project Review Queue
          </h2>
          <Badge tone="amber">
            {submissions.filter((s) => s.status === 'Pending Review').length} Pending Review
          </Badge>
        </div>

        <div className="space-y-3">
          {submissions.map((sub) => {
            const draft = gradeInputs[sub.id] || {
              grade: sub.grade ?? 92,
              feedback: sub.feedback || '',
            }
            return (
              <div
                key={sub.id}
                className="rounded-2xl border border-slate-800/90 bg-slate-900/55 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-white">{sub.assignment}</span>
                      <Badge tone={sub.status === 'Graded' ? 'emerald' : 'amber'}>
                        {sub.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      Student: <strong className="text-slate-200">{sub.student}</strong> ·{' '}
                      {sub.module} · <span className="font-mono-tech text-cyan-300">{sub.fileName}</span>{' '}
                      · {sub.submittedAt}
                    </p>
                    <p className="mt-1 font-mono-tech text-[11px] text-cyan-300">
                      Automated CAD Check: {sub.autoMetrics}
                    </p>
                  </div>

                  {sub.status === 'Graded' ? (
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-right">
                      <div className="font-mono-tech text-sm font-bold text-emerald-300">
                        {sub.grade}/100
                      </div>
                      <div className="text-[11px] text-slate-300">{sub.feedback}</div>
                    </div>
                  ) : (
                    <div className="flex w-full flex-wrap items-center gap-2 pt-2 lg:w-auto lg:pt-0">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={draft.grade}
                        onChange={(e) =>
                          setGradeInputs((prev) => ({
                            ...prev,
                            [sub.id]: { ...draft, grade: e.target.value },
                          }))
                        }
                        className="w-20 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono-tech text-xs text-cyan-300"
                      />
                      <input
                        type="text"
                        placeholder="Provide clinical feedback..."
                        value={draft.feedback}
                        onChange={(e) =>
                          setGradeInputs((prev) => ({
                            ...prev,
                            [sub.id]: { ...draft, feedback: e.target.value },
                          }))
                        }
                        className="min-w-[220px] flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500"
                      />
                      <button
                        onClick={() => gradeSubmission(sub.id, draft.grade, draft.feedback)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve &amp; Grade
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </GlassCard>

      {/* Create Assignment + Upload Educational 3D Model */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <GlassCard className="p-5">
          <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-white">
            <FilePlus2 className="h-4 w-4 text-cyan-400" /> Create Laboratory Assignment
          </h2>
          <form onSubmit={handleCreateAssignment} className="space-y-3 text-xs">
            <div>
              <label className="mb-1 block text-slate-400">Assignment Title</label>
              <input
                type="text"
                required
                value={assignTitle}
                onChange={(e) => setAssignTitle(e.target.value)}
                placeholder="e.g. Full-Arch Implant Bridge Design (#14–#24)"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 outline-none focus:border-cyan-400"
              />
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-slate-400">Lab Module</label>
                <select
                  value={assignModule}
                  onChange={(e) => setAssignModule(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
                >
                  {LAB_MODULES.map((m) => (
                    <option key={m.id} value={m.title}>
                      {m.shortTitle}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Due Date</label>
                <input
                  type="text"
                  value={assignDue}
                  onChange={(e) => setAssignDue(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Priority</label>
                <select
                  value={assignPriority}
                  onChange={(e) => setAssignPriority(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
                >
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-2.5 font-semibold text-white"
            >
              Publish Assignment to Student Panel
            </button>
          </form>
        </GlassCard>

        <GlassCard className="p-5">
          <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-white">
            <Box className="h-4 w-4 text-cyan-400" /> Upload Educational 3D Model
          </h2>
          <form onSubmit={handleUploadModel} className="space-y-3 text-xs">
            <div>
              <label className="mb-1 block text-slate-400">3D Specimen Name</label>
              <input
                type="text"
                required
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                placeholder="e.g. Mandibular Canine Endodontic Access (#43)"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 outline-none focus:border-cyan-400"
              />
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-slate-400">Library Category</label>
                <select
                  value={modelCategory}
                  onChange={(e) => setModelCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
                >
                  {LIBRARY_CATEGORIES.filter((c) => c !== 'All Models').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-slate-400">3D Mesh Template</label>
                <select
                  value={modelAssetType}
                  onChange={(e) => setModelAssetType(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
                >
                  <option value="tooth-molar">Molar Multi-Layer</option>
                  <option value="tooth-incisor">Incisor Esthetic</option>
                  <option value="implant">Titanium Implant</option>
                  <option value="crown">Zirconia Crown</option>
                  <option value="bridge">3-Unit Bridge</option>
                  <option value="veneer">Porcelain Veneer</option>
                  <option value="ortho">Ortho Brackets</option>
                  <option value="instrument">Dental Handpiece</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-slate-400">Educational Description</label>
              <input
                type="text"
                value={modelDesc}
                onChange={(e) => setModelDesc(e.target.value)}
                placeholder="Describe anatomical landmarks or clinical learning goals..."
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl border border-cyan-500/40 bg-cyan-500/20 py-2.5 font-semibold text-cyan-200 hover:bg-cyan-500/30"
            >
              Add Specimen to 3D Model Library
            </button>
          </form>
        </GlassCard>
      </div>

      {/* Manage Students & Progress Monitoring */}
      <GlassCard className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
            <Users className="h-4 w-4 text-cyan-400" /> Manage Students &amp; Progress
          </h2>
          <form onSubmit={handleAddStudent} className="flex flex-wrap items-center gap-2 text-xs">
            <input
              type="text"
              value={newStudentName}
              onChange={(e) => setNewStudentName(e.target.value)}
              placeholder="New student full name..."
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-100"
            />
            <select
              value={newStudentCohort}
              onChange={(e) => setNewStudentCohort(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-slate-100"
            >
              <option>DDS Y1</option>
              <option>DDS Y2</option>
              <option>DDS Y3</option>
              <option>DDS Y4</option>
              <option>Residency</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-cyan-500/20 border border-cyan-400/40 px-3 py-1.5 font-semibold text-cyan-200"
            >
              <UserPlus className="h-3.5 w-3.5" /> Enroll
            </button>
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-2.5 pr-4">Student</th>
                <th className="py-2.5 pr-4">Cohort</th>
                <th className="py-2.5 pr-4">Active Lab Task</th>
                <th className="py-2.5 pr-4">Completed</th>
                <th className="py-2.5 pr-4">Avg Score</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {students.map((stu) => (
                <tr key={stu.id} className="hover:bg-slate-900/40">
                  <td className="py-3 pr-4 font-semibold text-white">{stu.name}</td>
                  <td className="py-3 pr-4 font-mono-tech text-slate-300">{stu.cohort}</td>
                  <td className="py-3 pr-4 text-slate-300">{stu.activeTask}</td>
                  <td className="py-3 pr-4 font-mono-tech text-cyan-300">{stu.completed}</td>
                  <td className="py-3 pr-4 font-mono-tech font-semibold text-white">
                    {stu.avgScore}%
                  </td>
                  <td className="py-3">
                    <Badge
                      tone={
                        stu.status === 'Honors' || stu.status === 'On Track'
                          ? 'emerald'
                          : stu.status === 'Needs Review'
                          ? 'amber'
                          : 'rose'
                      }
                    >
                      {stu.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  )
}
