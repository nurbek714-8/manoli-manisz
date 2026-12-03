// Anatomically calibrated 32 permanent teeth in FDI & Universal numbering
// Coordinates are in Three.js world units (1 unit ≈ 10 mm for comfortable studio inspection)

const ARCH_STEPS = [
  // Right quadrant posterior -> anterior (indices 7 down to 0)
  { idx: 1, type: 'central-incisor', label: 'Central Incisor', widthMm: 8.5, heightMm: 10.5, roots: 1, cusps: 0 },
  { idx: 2, type: 'lateral-incisor', label: 'Lateral Incisor', widthMm: 6.5, heightMm: 9.0, roots: 1, cusps: 0 },
  { idx: 3, type: 'canine', label: 'Canine', widthMm: 7.5, heightMm: 10.0, roots: 1, cusps: 1 },
  { idx: 4, type: 'first-premolar', label: 'First Premolar', widthMm: 7.0, heightMm: 8.5, roots: 2, cusps: 2 },
  { idx: 5, type: 'second-premolar', label: 'Second Premolar', widthMm: 7.0, heightMm: 8.5, roots: 1, cusps: 2 },
  { idx: 6, type: 'first-molar', label: 'First Molar', widthMm: 10.5, heightMm: 7.5, roots: 3, cusps: 4 },
  { idx: 7, type: 'second-molar', label: 'Second Molar', widthMm: 9.5, heightMm: 7.0, roots: 3, cusps: 4 },
  { idx: 8, type: 'third-molar', label: 'Third Molar', widthMm: 8.8, heightMm: 6.5, roots: 3, cusps: 4 },
]

// Compute parabolic arch coordinate for a tooth on upper or lower jaw
function computeArchPlacement(arch, quadrantSide, toothIdx) {
  // t goes from 0.08 (central incisor) to 0.96 (third molar)
  const tMap = [0, 0.085, 0.21, 0.34, 0.47, 0.59, 0.72, 0.85, 0.97]
  const t = tMap[toothIdx]

  const isUpper = arch === 'maxilla'
  const archWidth = isUpper ? 2.85 : 2.65
  const archDepth = isUpper ? 3.55 : 3.4

  // Parametric dental arch curve (catenary-like horseshoe)
  const angle = t * Math.PI * 0.52 // 0 near midline -> ~93 deg at third molar
  const xMag = Math.sin(angle) * archWidth * (0.85 + 0.18 * t)
  const z = Math.cos(angle) * archDepth - 1.15 // Shift arch forward along +Z

  const x = quadrantSide === 'right' ? -xMag : xMag

  // Tangent direction so buccal surface faces outward
  const yaw = quadrantSide === 'right' ? -angle * 0.92 : angle * 0.92

  // Curve of Spee subtle vertical contour
  const speeOffset = Math.sin(t * Math.PI) * 0.09
  const y = isUpper ? 0.58 + speeOffset : -0.58 - speeOffset

  return {
    position: [Number(x.toFixed(3)), Number(y.toFixed(3)), Number(z.toFixed(3))],
    rotation: [isUpper ? Math.PI : 0, Number((isUpper ? -yaw : yaw).toFixed(3)), 0],
  }
}

function createQuadrantTeeth(arch, quadrantNum, quadrantSide) {
  return ARCH_STEPS.map((spec) => {
    const fdi = `${quadrantNum}${spec.idx}`
    const placement = computeArchPlacement(arch, quadrantSide, spec.idx)
    const archName = arch === 'maxilla' ? 'Maxillary' : 'Mandibular'
    const sideName = quadrantSide === 'right' ? 'Right' : 'Left'
    const lowerMolarRoots = arch === 'mandible' && spec.idx >= 6 ? 2 : spec.roots
    const lowerPremolarRoots = arch === 'mandible' && spec.idx === 4 ? 1 : lowerMolarRoots

    return {
      id: `tooth-${fdi}`,
      fdi,
      arch,
      quadrant: quadrantNum,
      side: quadrantSide,
      indexInQuadrant: spec.idx,
      name: `${archName} ${sideName} ${spec.label}`,
      shortName: `${spec.label} #${fdi}`,
      type: spec.type,
      widthMm: arch === 'mandible' && spec.idx <= 2 ? spec.widthMm - 1.8 : spec.widthMm,
      heightMm: spec.heightMm,
      rootLengthMm: spec.idx === 3 ? 16.5 : spec.idx >= 6 ? 13.0 : 13.8,
      roots: lowerPremolarRoots,
      cusps: spec.cusps,
      basePosition: placement.position,
      baseRotation: placement.rotation,
      innervation:
        arch === 'maxilla'
          ? spec.idx <= 3
            ? 'Anterior Superior Alveolar Nerve (CN V2)'
            : spec.idx <= 5
            ? 'Middle Superior Alveolar Nerve (CN V2)'
            : 'Posterior Superior Alveolar Nerve (CN V2)'
          : 'Inferior Alveolar Nerve (CN V3)',
      bloodSupply:
        arch === 'maxilla'
          ? 'Superior Alveolar Artery (Maxillary Artery)'
          : 'Inferior Alveolar Artery',
      landmarks:
        spec.cusps === 0
          ? ['Incisal Ridge', 'Cingulum', 'Lingual Fossa', 'Labial Convexity']
          : spec.cusps === 1
          ? ['Cusp Tip', 'Mesial/Distal Ridges', 'Cingulum', 'Labial Ridge']
          : spec.cusps === 2
          ? ['Buccal Cusp', 'Lingual Cusp', 'Central Groove', 'Marginal Ridges']
          : ['Mesiobuccal Cusp', 'Distobuccal Cusp', 'Mesiolingual Cusp', 'Central Fossa', 'Oblique/Transverse Ridge'],
      clinicalNote:
        spec.idx === 6
          ? 'Keystone of occlusion (Angle classification). Primary load-bearing molar with complex root furcation anatomy.'
          : spec.idx === 3
          ? 'Longest root in the human dentition; cornerstone of canine-guided lateral occlusion.'
          : spec.idx === 1
          ? 'Critical esthetic zone determinant for midline symmetry, incisal display, and anterior guidance.'
          : 'Standard anatomical morphology calibrated to international university typodont standards.',
    }
  })
}

export const DENTAL_TEETH = [
  ...createQuadrantTeeth('maxilla', 1, 'right'),
  ...createQuadrantTeeth('maxilla', 2, 'left'),
  ...createQuadrantTeeth('mandible', 4, 'right'),
  ...createQuadrantTeeth('mandible', 3, 'left'),
]

export const ANATOMICAL_LANDMARKS = [
  { id: 'lbl-incisive', label: 'Maxillary Anterior Esthetic Zone', position: [0, 1.35, 2.45], detail: 'FDI 12–22 · Anterior Guidance' },
  { id: 'lbl-canine', label: 'Canine Eminence (13)', position: [-1.55, 1.45, 1.75], detail: 'Longest Root · 16.5 mm' },
  { id: 'lbl-molar', label: 'Key of Occlusion (26)', position: [2.5, 1.25, -0.45], detail: 'Maxillary 1st Molar · 3 Roots' },
  { id: 'lbl-mental', label: 'Mandibular Symphysis', position: [0, -1.55, 2.25], detail: 'Cortical Bone Plate' },
  { id: 'lbl-canal', label: 'Inferior Alveolar Canal', position: [-2.35, -1.35, -0.55], detail: 'CN V3 Neurovascular Bundle' },
  { id: 'lbl-tmj', label: 'Occlusal Plane (Curve of Spee)', position: [2.45, 0.02, -1.05], detail: 'Bilateral Balanced Reference' },
]
