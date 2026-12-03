export const EDUCATIONAL_COURSES = [
  {
    id: 'course-crown-prep',
    title: 'All-Ceramic Molar Crown Preparation & Margin Design',
    category: 'Prosthodontics',
    duration: '35 min interactive',
    level: 'Intermediate (D3)',
    sceneMode: 'crown',
    description:
      'Master occlusal reduction planes, axial wall taper angles, and continuous chamfer finish lines in 3D.',
    steps: [
      {
        title: '1. Occlusal Depth Orientation Grooves',
        detail: 'Establish 1.5–2.0 mm functional cusp and 1.2 mm non-functional cusp reduction following occlusal anatomy.',
        highlight: 'occlusal',
        cameraPreset: 'occlusal',
      },
      {
        title: '2. Axial Reduction & 6° Convergence Taper',
        detail: 'Maintain 6°–10° total occlusal convergence using a rounded-end tapered diamond bur to avoid undercuts.',
        highlight: 'abutment',
        cameraPreset: 'buccal',
      },
      {
        title: '3. Supragingival Chamfer Finish Line',
        detail: 'Refine a smooth 0.8 mm continuous chamfer margin free of unsupported enamel lips.',
        highlight: 'margin',
        cameraPreset: 'isometric',
      },
      {
        title: '4. Zirconia Crown Seating & Marginal Fit',
        detail: 'Verify passive insertion path, 45 µm internal cement space, and balanced occlusal contact points.',
        highlight: 'crown',
        cameraPreset: 'isometric',
      },
    ],
  },
  {
    id: 'course-implant-36',
    title: 'Guided Single Implant Placement in Site #36',
    category: 'Implantology',
    duration: '45 min interactive',
    level: 'Advanced (D4)',
    sceneMode: 'implant',
    description:
      'Learn prosthetic-driven 3D osteotomy planning while preserving the inferior alveolar neurovascular bundle.',
    steps: [
      {
        title: '1. Alveolar Ridge & Bone Volume Assessment',
        detail: 'Measure crestal ridge width (minimum 6.5 mm needed for Ø4.1 mm implant with 1.2 mm buccal bone).',
        highlight: 'bone',
        cameraPreset: 'isometric',
      },
      {
        title: '2. Inferior Alveolar Nerve Safety Margin',
        detail: 'Maintain at least 2.0 mm vertical clearance above the superior roof of the mandibular canal.',
        highlight: 'nerve',
        cameraPreset: 'buccal',
      },
      {
        title: '3. Fixture Angulation & Emergence Profile',
        detail: 'Align fixture axis directly beneath the central fossa of the planned mandibular first molar crown.',
        highlight: 'fixture',
        cameraPreset: 'occlusal',
      },
      {
        title: '4. Custom Abutment & Crown Torqueing',
        detail: 'Seat titanium-base abutment and screw-retained monolithic zirconia crown at 35 Ncm.',
        highlight: 'crown',
        cameraPreset: 'isometric',
      },
    ],
  },
  {
    id: 'course-tooth-layers',
    title: 'Internal Pulp & Root Furcation Morphology',
    category: 'Dental Anatomy',
    duration: '25 min interactive',
    level: 'Foundational (D1–D2)',
    sceneMode: 'anatomy',
    description:
      'Explore enamel prism thickness, dentin tubules, pulp horn height, and multi-root canal architecture.',
    steps: [
      {
        title: '1. Outer Enamel Shell & Cusp Ridges',
        detail: 'Enamel is thickest over functional cusps (up to 2.5 mm) and tapers to a knife-edge at the CEJ.',
        highlight: 'enamel',
        cameraPreset: 'isometric',
      },
      {
        title: '2. Dentin Core & Resilience Zone',
        detail: 'Tubular dentin provides elastic shock absorption underneath brittle crystalline enamel.',
        highlight: 'dentin',
        cameraPreset: 'buccal',
      },
      {
        title: '3. Pulp Chamber & Horn Projections',
        detail: 'Pulp horns project beneath major cusps — critical to respect during deep Class I/II preparations.',
        highlight: 'pulp',
        cameraPreset: 'lingual',
      },
      {
        title: '4. Radicular Canals & Apical Foramen',
        detail: 'Identify mesiobuccal, distobuccal, and palatal canals in maxillary molars prior to endodontic access.',
        highlight: 'roots',
        cameraPreset: 'isometric',
      },
    ],
  },
]

export const KNOWLEDGE_QUIZ = [
  {
    id: 'q1',
    question: 'What is the ideal total occlusal convergence (taper) angle for an all-ceramic full crown preparation?',
    options: ['0°–2° parallel walls', '6°–10° total convergence', '22°–28° wide taper', '35°–40° conical prep'],
    correctIndex: 1,
    explanation: 'A 6°–10° total occlusal convergence maximizes mechanical retention while avoiding undercuts and excessive pulpal removal.',
  },
  {
    id: 'q2',
    question: 'What minimum vertical safety clearance should be maintained above the inferior alveolar nerve canal during implant osteotomy?',
    options: ['0.3 mm', '0.8 mm', '2.0 mm', '5.5 mm'],
    correctIndex: 2,
    explanation: 'A 2.0 mm safety zone accounts for drill tip length, radiographic distortion, and surgical depth tolerance.',
  },
  {
    id: 'q3',
    question: 'In FDI notation, which tooth is designated as #26?',
    options: [
      'Maxillary Right First Molar',
      'Maxillary Left First Molar',
      'Mandibular Left First Molar',
      'Mandibular Right Second Premolar',
    ],
    correctIndex: 1,
    explanation: 'Quadrant 2 is Upper Left; position 6 is the First Molar.',
  },
  {
    id: 'q4',
    question: 'Which restorative ceramic material exhibits transformation toughening and requires ~20% sintering shrinkage compensation in CAD/CAM?',
    options: ['Feldspathic porcelain', 'Yttria-stabilized Zirconia (Y-TZP)', 'Composite resin block', 'Type III Casting Gold'],
    correctIndex: 1,
    explanation: 'Pre-sintered chalk-state zirconia is milled ~20–25% oversized and shrinks to full density during high-temperature sintering.',
  },
]

export const VIRTUAL_EXPERIMENTS = [
  {
    id: 'exp-cement',
    title: 'Die Spacer Thickness vs. Marginal Seating Gap',
    variableLabel: 'CAD Die Spacer (µm)',
    min: 15,
    max: 90,
    unit: 'µm',
    defaultVal: 45,
    optimalRange: [35, 55],
    computeOutcome: (val) => {
      const gap = Math.round(18 + Math.abs(val - 45) * 1.45)
      const retention = Math.max(60, Math.round(98 - Math.max(0, val - 50) * 0.7))
      return {
        primaryMetric: `${gap} µm Marginal Gap`,
        secondaryMetric: `${retention}% Crown Retention`,
        verdict:
          val >= 35 && val <= 55
            ? 'Optimal hydrostatic cement escape & clinical marginal seal (< 50 µm).'
            : val < 35
            ? 'Insufficient cement space — hydraulic pressure prevents full crown seating.'
            : 'Excessive spacer — reduced axial wall friction and higher cement dissolution risk.',
      }
    },
  },
  {
    id: 'exp-implant-torque',
    title: 'Osteotomy Undersizing vs. Primary Implant Stability',
    variableLabel: 'Final Drill Undersize (%)',
    min: 0,
    max: 20,
    unit: '%',
    defaultVal: 8,
    optimalRange: [5, 12],
    computeOutcome: (val) => {
      const torque = Math.round(18 + val * 2.6)
      const ischemiaRisk = val > 13 ? 'High (Cortical Compression)' : val < 4 ? 'Low Stability' : 'Ideal Physiological'
      return {
        primaryMetric: `${torque} Ncm Insertion Torque`,
        secondaryMetric: `Bone Stress: ${ischemiaRisk}`,
        verdict:
          val >= 5 && val <= 12
            ? 'Ideal 30–50 Ncm primary stability supporting predictable osseointegration.'
            : val < 5
            ? 'Micromotion risk (> 150 µm) — insufficient mechanical engagement.'
            : 'Excessive bone compression (> 50 Ncm) risks marginal bone necrosis.',
      }
    },
  },
]
