import { createContext, useCallback, useContext, useState } from 'react'
import {
  INITIAL_GRADES,
  INITIAL_PROFESSOR_STUDENTS,
  INITIAL_STUDENT_PROFILE,
  INITIAL_STUDENT_TASKS,
  INITIAL_SUBMISSIONS_QUEUE,
} from '../data/panelsData'
import { LIBRARY_MODELS } from '../data/libraryData'

const PlatformContext = createContext(null)

export function PlatformProvider({ children }) {
  const [role, setRole] = useState('Student') // 'Student' | 'Professor' | 'Technician'
  const [studentProfile] = useState(INITIAL_STUDENT_PROFILE)
  const [studentTasks, setStudentTasks] = useState(INITIAL_STUDENT_TASKS)
  const [grades, setGrades] = useState(INITIAL_GRADES)
  const [students, setStudents] = useState(INITIAL_PROFESSOR_STUDENTS)
  const [submissions, setSubmissions] = useState(INITIAL_SUBMISSIONS_QUEUE)
  const [libraryModels, setLibraryModels] = useState(LIBRARY_MODELS)
  const [toasts, setToasts] = useState([])

  const notify = useCallback((title, detail = '', type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    setToasts((prev) => [...prev, { id, title, detail, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3800)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const submitStudentProject = useCallback(
    ({ title, module, fileName, notes }) => {
      const newSubmission = {
        id: `sub-${Date.now()}`,
        student: studentProfile.name,
        assignment: title,
        module,
        submittedAt: 'Just now',
        fileName: fileName || 'custom_cad_design.stl',
        autoMetrics: 'Mesh Verified · Watertight · 14 µm',
        grade: null,
        feedback: notes || '',
        status: 'Pending Review',
      }
      setSubmissions((prev) => [newSubmission, ...prev])
      setStudentTasks((prev) =>
        prev.map((t) =>
          t.title === title ? { ...t, status: 'Submitted', progress: 100 } : t
        )
      )
      notify('3D Project Uploaded', `${fileName || title} queued for faculty QA`, 'success')
    },
    [notify, studentProfile.name]
  )

  const createAssignment = useCallback(
    ({ title, module, dueDate, priority }) => {
      const newTask = {
        id: `task-${Date.now()}`,
        title,
        module,
        dueDate: dueDate || 'Dec 22, 2026',
        status: 'Pending',
        progress: 0,
        priority: priority || 'Medium',
      }
      setStudentTasks((prev) => [newTask, ...prev])
      notify('Assignment Published', `${title} assigned to cohort`, 'success')
    },
    [notify]
  )

  const gradeSubmission = useCallback(
    (submissionId, numericGrade, feedbackText) => {
      let targetSub = null
      setSubmissions((prev) =>
        prev.map((sub) => {
          if (sub.id === submissionId) {
            targetSub = sub
            return {
              ...sub,
              grade: Number(numericGrade),
              feedback: feedbackText,
              status: 'Graded',
            }
          }
          return sub
        })
      )
      if (targetSub) {
        const g = Number(numericGrade)
        const letter = g >= 95 ? 'A+' : g >= 90 ? 'A' : g >= 85 ? 'B+' : g >= 80 ? 'B' : 'C+'
        setGrades((prev) => [
          {
            id: `grd-${Date.now()}`,
            assignment: targetSub.assignment,
            module: targetSub.module,
            grade: g,
            letter,
            feedback: feedbackText || 'Evaluated in 3D faculty review.',
            reviewer: 'Prof. Dr. Marcus Lindqvist',
            date: 'Dec 03, 2026',
          },
          ...prev,
        ])
        notify('Grade Recorded', `${targetSub.student}: ${g}/100 (${letter})`, 'success')
      }
    },
    [notify]
  )

  const addLibraryModel = useCallback(
    ({ name, category, assetType, accuracy, description }) => {
      const newModel = {
        id: `lib-custom-${Date.now()}`,
        name,
        category,
        assetType: assetType || 'crown',
        polygons: '64,500',
        format: 'STL / GLTF',
        accuracy: accuracy || '10 µm',
        author: 'Prof. Dr. Marcus Lindqvist',
        description,
      }
      setLibraryModels((prev) => [newModel, ...prev])
      notify('3D Model Added to Library', name, 'success')
    },
    [notify]
  )

  const addStudent = useCallback(
    ({ name, cohort }) => {
      const newStudent = {
        id: `stu-${Date.now()}`,
        name,
        cohort: cohort || 'DDS Y3',
        avgScore: 88,
        completed: 0,
        activeTask: 'Orientation Scan',
        status: 'On Track',
      }
      setStudents((prev) => [newStudent, ...prev])
      notify('Student Enrolled', `${name} added to ${cohort}`, 'success')
    },
    [notify]
  )

  const recordPracticeResult = useCallback(
    ({ exerciseTitle, module, score, metricsSummary }) => {
      const numeric = Math.max(0, Math.min(100, Math.round(score)))
      const letter =
        numeric >= 95 ? 'A+' : numeric >= 90 ? 'A' : numeric >= 85 ? 'B+' : numeric >= 80 ? 'B' : 'C+'
      setGrades((prev) => [
        {
          id: `grd-prac-${Date.now()}`,
          assignment: `Hands-On Lab: ${exerciseTitle}`,
          module,
          grade: numeric,
          letter,
          feedback: `Interactive 3D Practical Telemetry: ${metricsSummary}`,
          reviewer: 'Automated 3D Practical Grader',
          date: 'Dec 03, 2026',
        },
        ...prev,
      ])
      setSubmissions((prev) => [
        {
          id: `sub-prac-${Date.now()}`,
          student: studentProfile.name,
          assignment: `Hands-On Lab: ${exerciseTitle}`,
          module,
          submittedAt: 'Just now',
          fileName: 'live_3d_practice_telemetry.cad',
          autoMetrics: metricsSummary,
          grade: numeric,
          feedback: `Hands-on 3D simulation completed with ${numeric}/100 precision.`,
          status: 'Graded',
        },
        ...prev,
      ])
      notify('Practical Score Saved', `${exerciseTitle}: ${numeric}/100 (${letter})`, 'success')
    },
    [notify, studentProfile.name]
  )

  return (
    <PlatformContext.Provider
      value={{
        role,
        setRole,
        studentProfile,
        studentTasks,
        grades,
        students,
        submissions,
        libraryModels,
        toasts,
        notify,
        dismissToast,
        submitStudentProject,
        createAssignment,
        gradeSubmission,
        addLibraryModel,
        addStudent,
        recordPracticeResult,
      }}
    >
      {children}
    </PlatformContext.Provider>
  )
}

export function usePlatform() {
  const ctx = useContext(PlatformContext)
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider')
  return ctx
}
