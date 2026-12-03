export const INITIAL_STUDENT_PROFILE = {
  name: 'Elena Vance',
  id: 'DDS-2026-0419',
  cohort: 'DDS Year 4 · Honors Track',
  university: 'International Digital Dental University',
  advisor: 'Prof. Dr. Marcus Lindqvist',
  gpa: '3.92 / 4.00',
  labHours: 148,
  completedCases: 24,
  rank: 'Top 4% of Cohort',
}

export const INITIAL_STUDENT_TASKS = [
  {
    id: 'task-1',
    title: '3-Unit Posterior Zirconia Bridge (#45–#47)',
    module: 'Crown & Bridge Design',
    dueDate: 'Dec 08, 2026',
    status: 'In Progress',
    progress: 78,
    priority: 'High',
  },
  {
    id: 'task-2',
    title: 'Single Implant Guided Osteotomy Plan (#36)',
    module: 'Dental Implant Planning',
    dueDate: 'Dec 11, 2026',
    status: 'Submitted',
    progress: 100,
    priority: 'Medium',
  },
  {
    id: 'task-3',
    title: 'Anterior Smile Framing — 4 Ceramic Veneers (#12–#22)',
    module: 'Veneer Design Studio',
    dueDate: 'Dec 15, 2026',
    status: 'Pending',
    progress: 35,
    priority: 'High',
  },
  {
    id: 'task-4',
    title: 'Class II Mesio-Occlusal Composite Layering (#16)',
    module: 'Tooth Restoration Simulator',
    dueDate: 'Dec 19, 2026',
    status: 'Pending',
    progress: 15,
    priority: 'Low',
  },
]

export const PRACTICAL_EXAMS = [
  {
    id: 'exam-1',
    title: 'OSCE Digital Prosthodontics Practical',
    date: 'Dec 14, 2026 · 09:00 UTC',
    duration: '60 min',
    format: 'Live 3D Margin & Occlusion Check',
    readiness: 92,
  },
  {
    id: 'exam-2',
    title: '3D Oral Anatomy Identification & Nerve Mapping',
    date: 'Dec 18, 2026 · 13:30 UTC',
    duration: '45 min',
    format: 'Interactive 32-Tooth Specimen Exam',
    readiness: 96,
  },
]

export const INITIAL_GRADES = [
  {
    id: 'grd-1',
    assignment: 'Monolithic Crown Margin Precision (#16)',
    module: 'CAD/CAM Dental Lab',
    grade: 96,
    letter: 'A+',
    feedback: 'Exceptional 32 µm marginal adaptation and natural occlusal fossa morphology. Minor polish needed on distobuccal line angle.',
    reviewer: 'Dr. Claire Moreau',
    date: 'Nov 29, 2026',
  },
  {
    id: 'grd-2',
    assignment: 'Mandibular Molar Root Furcation Trace (#46)',
    module: 'Dental Anatomy Lab',
    grade: 94,
    letter: 'A',
    feedback: 'Accurate identification of mesial two-canal configuration and pulp horn projection heights.',
    reviewer: 'Prof. Dr. Marcus Lindqvist',
    date: 'Nov 24, 2026',
  },
  {
    id: 'grd-3',
    assignment: 'Class II Crowding Alignment — Stage 1–12',
    module: 'Orthodontic Simulation',
    grade: 89,
    letter: 'B+',
    feedback: 'Good arch form symmetry; verify +3° additional palatal root torque on #11 during finishing stage.',
    reviewer: 'Prof. Hiroshi Sato',
    date: 'Nov 18, 2026',
  },
]

export const INITIAL_PROFESSOR_STUDENTS = [
  { id: 'stu-1', name: 'Elena Vance', cohort: 'DDS Y4', avgScore: 94, completed: 24, activeTask: '3-Unit Bridge #45–47', status: 'On Track' },
  { id: 'stu-2', name: 'Kenji Takahashi', cohort: 'DDS Y3', avgScore: 91, completed: 21, activeTask: 'Molar Prep #16', status: 'On Track' },
  { id: 'stu-3', name: 'Sofia Alvarez', cohort: 'DDS Y4', avgScore: 88, completed: 19, activeTask: 'Full Arch Scan QA', status: 'Needs Review' },
  { id: 'stu-4', name: 'Marcus Weber', cohort: 'DDS Y3', avgScore: 79, completed: 15, activeTask: 'Implant #36 Safety Plan', status: 'At Risk' },
  { id: 'stu-5', name: 'Amira Haddad', cohort: 'Residency', avgScore: 97, completed: 28, activeTask: 'Bracket Torque Sim', status: 'Honors' },
]

export const INITIAL_SUBMISSIONS_QUEUE = [
  {
    id: 'sub-101',
    student: 'Sofia Alvarez',
    assignment: 'Digital Impression Full Maxillary Scan',
    module: 'Digital Impression Viewer',
    submittedAt: '2 hrs ago',
    fileName: 'maxilla_arch_scan_v3.stl',
    autoMetrics: 'Trueness 14 µm · 0 Undercuts',
    grade: null,
    feedback: '',
    status: 'Pending Review',
  },
  {
    id: 'sub-102',
    student: 'Elena Vance',
    assignment: 'Single Implant Guided Osteotomy Plan (#36)',
    module: 'Dental Implant Planning',
    submittedAt: '5 hrs ago',
    fileName: 'implant_site36_plan.cad',
    autoMetrics: 'Nerve Clearance 2.4 mm · Torque 38 Ncm',
    grade: 95,
    feedback: 'Safe nerve clearance and ideal screw-access emergence through central fossa.',
    status: 'Graded',
  },
  {
    id: 'sub-103',
    student: 'Marcus Weber',
    assignment: 'Chamfer Crown Prep (#26)',
    module: 'Crown & Bridge Design',
    submittedAt: '1 day ago',
    fileName: 'tooth26_prep_v1.stl',
    autoMetrics: 'Taper 14.2° · Undercut Detected (Distal)',
    grade: null,
    feedback: '',
    status: 'Pending Review',
  },
]
