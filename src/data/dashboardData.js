export const DASHBOARD_METRICS = [
  {
    id: 'students',
    label: 'Total Students',
    value: '1,284',
    delta: '+8.4%',
    subtext: 'Across 4 academic cohorts',
    accent: 'cyan',
  },
  {
    id: 'projects',
    label: 'Active Lab Projects',
    value: '342',
    delta: '+14.2%',
    subtext: 'CAD/CAM, Implants & Ortho',
    accent: 'blue',
  },
  {
    id: 'assignments',
    label: 'Completed Assignments',
    value: '4,896',
    delta: '94.6% pass',
    subtext: 'Auto-evaluated + Faculty QA',
    accent: 'emerald',
  },
  {
    id: 'models',
    label: 'Available 3D Models',
    value: '186',
    delta: '+12 new',
    subtext: 'Sub-millimeter STL/CAD meshes',
    accent: 'violet',
  },
]

export const RECENT_ACTIVITIES = [
  {
    id: 'act-1',
    user: 'Elena Vance (D4)',
    action: 'Submitted 3-Unit Zirconia Bridge Margin Design',
    module: 'Crown & Bridge',
    time: '12 mins ago',
    score: '96/100',
    status: 'reviewed',
  },
  {
    id: 'act-2',
    user: 'Prof. Dr. Marcus Lindqvist',
    action: 'Published CBCT Bone Density Case #412 (Site #36)',
    module: 'Implant Planning',
    time: '38 mins ago',
    score: 'New Lab',
    status: 'published',
  },
  {
    id: 'act-3',
    user: 'Kenji Takahashi (D3)',
    action: 'Completed Molar Root Canal Morphology Quiz',
    module: 'Dental Anatomy',
    time: '1 hr ago',
    score: '92%',
    status: 'completed',
  },
  {
    id: 'act-4',
    user: 'Sofia Alvarez (D4)',
    action: 'Uploaded Digital Impression Scan — Full Maxillary Arch',
    module: 'Digital Impression',
    time: '2 hrs ago',
    score: 'Pending QA',
    status: 'pending',
  },
  {
    id: 'act-5',
    user: 'Liam O’Connor (Lab Tech)',
    action: 'Calibrated 5-Axis Milling Toolpath for Veneer Set 11–21',
    module: 'CAD/CAM Lab',
    time: '4 hrs ago',
    score: 'Verified',
    status: 'reviewed',
  },
]

export const UPCOMING_LESSONS = [
  {
    id: 'les-1',
    title: 'Single-Tooth Implant Angulation & Sinus Proximity',
    instructor: 'Prof. Dr. Marcus Lindqvist',
    cohort: 'DDS Year 4 · Group A',
    schedule: 'Today · 14:00 UTC',
    duration: '90 min',
    room: '3D Virtual Lab B2',
    modulePath: '/modules/implant-planning',
  },
  {
    id: 'les-2',
    title: 'Chamfer vs. Shoulder Finish Lines on All-Ceramic Crowns',
    instructor: 'Dr. Claire Moreau',
    cohort: 'DDS Year 3 · Prosthodontics',
    schedule: 'Tomorrow · 09:30 UTC',
    duration: '75 min',
    room: 'CAD Studio Alpha',
    modulePath: '/modules/crown-bridge',
  },
  {
    id: 'les-3',
    title: 'Biomechanical Torque & Archwire Progression in Class II',
    instructor: 'Prof. Hiroshi Sato',
    cohort: 'Orthodontics Residency',
    schedule: 'Dec 5 · 11:00 UTC',
    duration: '120 min',
    room: 'Ortho Sim Wing',
    modulePath: '/modules/orthodontic-simulation',
  },
]

export const STUDENT_PERFORMANCE_SERIES = [
  { week: 'W1', anatomy: 78, prostho: 72, implant: 68, cad: 74 },
  { week: 'W2', anatomy: 82, prostho: 76, implant: 73, cad: 79 },
  { week: 'W3', anatomy: 85, prostho: 81, implant: 79, cad: 83 },
  { week: 'W4', anatomy: 88, prostho: 84, implant: 83, cad: 87 },
  { week: 'W5', anatomy: 91, prostho: 88, implant: 87, cad: 90 },
  { week: 'W6', anatomy: 94, prostho: 91, implant: 90, cad: 93 },
]

export const COHORT_DISTRIBUTION = [
  { label: 'Dental Anatomy & Morphology', progress: 94, students: 340 },
  { label: 'Prosthodontics & Crown CAD', progress: 87, students: 312 },
  { label: 'Implantology & Guided Surgery', progress: 82, students: 248 },
  { label: 'Orthodontics & Biomechanics', progress: 89, students: 214 },
  { label: 'Restorative & Esthetic Veneers', progress: 91, students: 170 },
]
