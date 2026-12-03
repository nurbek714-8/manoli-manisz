import { useState } from 'react'
import { Beaker, CheckCircle2, ChevronRight, GraduationCap, HelpCircle, Play } from 'lucide-react'
import { Badge } from '../components/ui/Badge'
import { GlassCard } from '../components/ui/GlassCard'
import { EDUCATIONAL_COURSES, KNOWLEDGE_QUIZ, VIRTUAL_EXPERIMENTS } from '../data/educationData'
import { usePlatform } from '../features/PlatformContext'
import { DentalCanvas } from '../scenes/DentalCanvas'
import { EducationScene } from '../scenes/EducationScene'
import { cn } from '../utils/cn'

export function EducationPage() {
  const { notify } = usePlatform()
  const [tab, setTab] = useState('lessons') // 'lessons' | 'quiz' | 'experiments'

  // Lessons state
  const [courseIdx, setCourseIdx] = useState(0)
  const [stepIdx, setStepIdx] = useState(0)
  const activeCourse = EDUCATIONAL_COURSES[courseIdx]
  const activeStep = activeCourse.steps[stepIdx]

  // Quiz state
  const [answers, setAnswers] = useState({})
  const [quizSubmitted, setQuizSubmitted] = useState(false)

  // Virtual Experiments state
  const [expValues, setExpValues] = useState(() =>
    Object.fromEntries(VIRTUAL_EXPERIMENTS.map((e) => [e.id, e.defaultVal]))
  )

  const quizScore = KNOWLEDGE_QUIZ.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  )

  return (
    <div className="space-y-5 p-4 sm:p-6">
      {/* Header & Section Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Badge tone="cyan">
            <GraduationCap className="h-3 w-3" /> Interactive Clinical Education
          </Badge>
          <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
            3D Dental Academy &amp; Virtual Lab
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Guided 3D procedures, clinical knowledge assessments, and interactive biomechanical
            simulations.
          </p>
        </div>

        <div className="glass-panel flex rounded-2xl p-1">
          {[
            { id: 'lessons', label: '3D Lessons & Procedures' },
            { id: 'quiz', label: 'Knowledge Quiz' },
            { id: 'experiments', label: 'Virtual Experiments' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'rounded-xl px-3.5 py-2 text-xs font-semibold transition-all',
                tab === t.id
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/35'
                  : 'text-slate-400 hover:text-slate-200'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: Interactive 3D Lessons */}
      {tab === 'lessons' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="space-y-3 xl:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Select Interactive Course
            </h2>
            {EDUCATIONAL_COURSES.map((course, idx) => (
              <button
                key={course.id}
                onClick={() => {
                  setCourseIdx(idx)
                  setStepIdx(0)
                }}
                className={cn(
                  'glass-panel w-full rounded-2xl p-4 text-left transition-all',
                  courseIdx === idx
                    ? 'border-cyan-400/60 bg-cyan-500/10'
                    : 'hover:border-cyan-500/30'
                )}
              >
                <div className="flex items-center justify-between">
                  <Badge tone={courseIdx === idx ? 'cyan' : 'slate'}>{course.category}</Badge>
                  <span className="font-mono-tech text-[10px] text-slate-400">{course.duration}</span>
                </div>
                <h3 className="mt-2 font-display text-sm font-bold text-white">{course.title}</h3>
                <p className="mt-1 text-xs text-slate-400">{course.description}</p>
              </button>
            ))}

            {/* Step-by-Step Procedure List */}
            <GlassCard className="p-4">
              <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
                Procedure Steps
              </h3>
              <div className="space-y-2">
                {activeCourse.steps.map((st, idx) => (
                  <button
                    key={idx}
                    onClick={() => setStepIdx(idx)}
                    className={cn(
                      'flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition-all',
                      stepIdx === idx
                        ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-100'
                        : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:text-slate-200'
                    )}
                  >
                    <span className="font-medium">{st.title}</span>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                  </button>
                ))}
              </div>
            </GlassCard>
          </div>

          <GlassCard className="flex flex-col overflow-hidden xl:col-span-8">
            <div className="relative h-[430px] flex-1 bg-[#040814]">
              <DentalCanvas cameraPosition={[0, 1.8, 5.1]}>
                <EducationScene sceneMode={activeCourse.sceneMode} activeStep={stepIdx} />
              </DentalCanvas>

              <div className="glass-panel absolute bottom-3 left-3 right-3 rounded-2xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Badge tone="cyan">Step {stepIdx + 1} of {activeCourse.steps.length}</Badge>
                    <h3 className="mt-1.5 font-display text-base font-bold text-white">
                      {activeStep.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-300">{activeStep.detail}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      disabled={stepIdx === 0}
                      onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
                      className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-300 disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => {
                        if (stepIdx < activeCourse.steps.length - 1) {
                          setStepIdx((s) => s + 1)
                        } else {
                          notify('Lesson Completed', `${activeCourse.title} marked complete!`, 'success')
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-1.5 text-xs font-semibold text-white"
                    >
                      <Play className="h-3 w-3" />
                      {stepIdx < activeCourse.steps.length - 1 ? 'Next Step' : 'Complete Lesson'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      )}

      {/* TAB 2: Knowledge Quiz */}
      {tab === 'quiz' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {KNOWLEDGE_QUIZ.map((q, idx) => {
            const chosen = answers[q.id]
            return (
              <GlassCard key={q.id} className="p-5">
                <div className="flex items-start gap-2.5">
                  <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                  <h3 className="font-display text-sm font-semibold text-white">
                    {idx + 1}. {q.question}
                  </h3>
                </div>
                <div className="mt-3 space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = chosen === optIdx
                    const isCorrect = optIdx === q.correctIndex
                    return (
                      <button
                        key={opt}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={cn(
                          'w-full rounded-xl border px-3.5 py-2.5 text-left text-xs transition-all',
                          quizSubmitted && isCorrect
                            ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200'
                            : quizSubmitted && isSelected && !isCorrect
                            ? 'border-rose-400/60 bg-rose-500/15 text-rose-200'
                            : isSelected
                            ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                            : 'border-slate-800 bg-slate-900/50 text-slate-300 hover:border-slate-700'
                        )}
                      >
                        {opt}
                      </button>
                    )
                  })}
                </div>
                {quizSubmitted && (
                  <p className="mt-3 rounded-xl border border-slate-800 bg-slate-900/70 p-2.5 text-xs text-slate-300">
                    <strong className="text-cyan-300">Clinical Rationale: </strong>
                    {q.explanation}
                  </p>
                )}
              </GlassCard>
            )
          })}

          <div className="lg:col-span-2 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-4">
            <div className="text-sm text-slate-200">
              {quizSubmitted ? (
                <span className="flex items-center gap-2 font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Assessment Score: {quizScore} / {KNOWLEDGE_QUIZ.length} (
                  {Math.round((quizScore / KNOWLEDGE_QUIZ.length) * 100)}%)
                </span>
              ) : (
                <span>Answer all {KNOWLEDGE_QUIZ.length} clinical questions and submit for grading.</span>
              )}
            </div>
            <div className="flex gap-2">
              {quizSubmitted && (
                <button
                  onClick={() => {
                    setAnswers({})
                    setQuizSubmitted(false)
                  }}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-300"
                >
                  Retake Quiz
                </button>
              )}
              <button
                onClick={() => {
                  setQuizSubmitted(true)
                  notify(
                    'Quiz Evaluated',
                    `Scored ${quizScore}/${KNOWLEDGE_QUIZ.length} on Dental Clinical Assessment`,
                    'success'
                  )
                }}
                className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2 text-xs font-semibold text-white"
              >
                Submit Assessment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Virtual Laboratory Experiments */}
      {tab === 'experiments' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {VIRTUAL_EXPERIMENTS.map((exp) => {
            const val = expValues[exp.id]
            const outcome = exp.computeOutcome(val)
            const inOptimal = val >= exp.optimalRange[0] && val <= exp.optimalRange[1]
            return (
              <GlassCard key={exp.id} className="space-y-4 p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 font-display text-base font-bold text-white">
                    <Beaker className="h-4 w-4 text-cyan-400" /> {exp.title}
                  </h3>
                  <Badge tone={inOptimal ? 'emerald' : 'amber'}>
                    {inOptimal ? 'Optimal Zone' : 'Caution'}
                  </Badge>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">{exp.variableLabel}</span>
                    <span className="font-mono-tech font-bold text-cyan-300">
                      {val} {exp.unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={exp.min}
                    max={exp.max}
                    value={val}
                    onChange={(e) =>
                      setExpValues((prev) => ({ ...prev, [exp.id]: Number(e.target.value) }))
                    }
                    className="mt-3 h-2 w-full cursor-pointer accent-cyan-400"
                  />
                  <div className="mt-1 flex justify-between text-[10px] text-slate-500">
                    <span>
                      Min: {exp.min} {exp.unit}
                    </span>
                    <span className="text-emerald-400">
                      Target: {exp.optimalRange[0]}–{exp.optimalRange[1]} {exp.unit}
                    </span>
                    <span>
                      Max: {exp.max} {exp.unit}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/10 p-3">
                    <div className="text-[10px] uppercase text-slate-400">Primary Output</div>
                    <div className="mt-1 font-mono-tech text-sm font-bold text-cyan-200">
                      {outcome.primaryMetric}
                    </div>
                  </div>
                  <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-3">
                    <div className="text-[10px] uppercase text-slate-400">Secondary Output</div>
                    <div className="mt-1 font-mono-tech text-sm font-bold text-blue-200">
                      {outcome.secondaryMetric}
                    </div>
                  </div>
                </div>

                <p className="rounded-xl border border-slate-800 bg-slate-900/50 p-3 text-xs text-slate-300">
                  {outcome.verdict}
                </p>
              </GlassCard>
            )
          })}
        </div>
      )}
    </div>
  )
}
