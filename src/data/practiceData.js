export const PRACTICE_EXERCISES = [
  {
    id: 'caries-prep',
    title: '1. Caries Excavation & Cavity Prep',
    shortTitle: 'Handpiece Prep',
    toothFdi: '46',
    module: 'Tooth Restoration Simulator',
    difficulty: 'Clinical Practice · D2–D4',
    instructions:
      'Hold and drag the 3D High-Speed Handpiece directly over the dark carious lesions on the molar occlusal table. Remove all decay without damaging healthy outer enamel or exposing the pulp.',
    controlsHint: 'Click & Drag on lesions to drill · Right-Drag to orbit · Scroll to zoom',
  },
  {
    id: 'crown-seating',
    title: '2. Freehand Crown Margin & Seating',
    shortTitle: 'Crown Seating',
    toothFdi: '16',
    module: 'Crown & Bridge Design',
    difficulty: 'Prosthodontic Practical · D3–D4',
    instructions:
      'Grab the 3D Zirconia Crown gizmo (or use precision sliders/arrows) to align and seat it onto the chamfer abutment preparation. Target: Marginal Gap < 50 µm and Tilt < 3°.',
    controlsHint: 'Drag 3D Gizmo arrows/rings to position & tilt · Toggle Move/Rotate mode',
  },
  {
    id: 'implant-guided',
    title: '3. Freehand Implant Placement & Nerve Safety',
    shortTitle: 'Implant Surgery',
    toothFdi: '36',
    module: 'Dental Implant Planning',
    difficulty: 'Surgical Practical · D4',
    instructions:
      'Manually position and angle the Titanium Implant inside the alveolar bone block. Maintain > 2.0 mm clearance above the yellow Inferior Alveolar Nerve Canal and align within 4° of the occlusal axis.',
    controlsHint: 'Drag 3D Gizmo in Bone Block · Monitor Nerve Clearance & Bone Walls',
  },
  {
    id: 'composite-layering',
    title: '4. Incremental Composite Layering & Curing',
    shortTitle: 'Composite Sculpt',
    toothFdi: '16',
    module: 'Tooth Restoration Simulator',
    difficulty: 'Operative Practical · D2–D3',
    instructions:
      'Click inside the prepared Class II cavity steps in order: apply Adhesive Bond, place Dentin Core, sculpt Enamel Occlusal layer, and activate the 460 nm Blue LED Curing Light across the restoration.',
    controlsHint: 'Click interactive cavity zones in sequence · Hold Curing Light over tooth',
  },
  {
    id: 'patient-tooth-insertion',
    title: '5. Odam Jag‘iga Tish Qo‘yish (Patient Jaw)',
    shortTitle: 'Tish Qo‘yish (Jag‘)',
    toothFdi: '11 / 36',
    module: 'Dental Implant Planning',
    difficulty: 'Clinical Prosthetics · D3–D4',
    instructions:
      'Bemor odam jag‘idagi bo‘sh tish o‘rnini tanlang (#11, #14, #36 yoki #46), yangi tish turini tanlang (Tabiiy, Tsirkon yoki Implant) va 3D gizmo bilan tishni jag‘ uyasiga aniq joylashtiring. So‘ng jag‘ni yopib tishlash (okkluziya) tekshiruvini o‘tkazing!',
    controlsHint: '3D Gizmo bilan tishni bo‘sh jag‘ uyasiga qo‘ying · Jag‘ ochilishini sozlang',
  },
  {
    id: 'tooth-cutting',
    title: '6. Tishni Kesish va Charxlash (Tooth Prep)',
    shortTitle: 'Tish Kesish (Prep)',
    toothFdi: '46',
    module: 'Crown & Bridge Design',
    difficulty: 'Prosthodontics Prep · D3–D4',
    instructions:
      '3D Olmosli Kesuvchi Disk yoki Bor yordamida tishning 5 ta yuzasini (Okluzal, Bukkal, Lingval, Mezial, Distal) o‘z qo‘lingiz bilan kesib/charxlab ideal 6° konusli toj tayyorgarligiga keltiring. Tayyor devorni ortiqcha kesmang — pulpa xavfsizligini saqlang!',
    controlsHint: 'Tish devorlarini bosib-surib kesing · Kesim (Section) slayderi bilan ichini ko‘ring',
  },
  {
    id: 'oral-cleaning',
    title: '7. Og‘iz Bo‘shlig‘ini Tozalash (Apparatlar)',
    shortTitle: 'Tish Tozalash',
    toothFdi: 'Full Mouth',
    module: 'Dental Anatomy Laboratory',
    difficulty: 'Periodontics & Hygiene · D2–D4',
    instructions:
      'Asboblar stolchasidan kerakli tish tozalash apparatini oling: qattiq tish toshlari (sariq-jigarrang) uchun Ultratovushli Skaler, yumshoq blyashka va dog‘lar uchun Air-Flow, milk atrofi uchun Kiretka va oxirida Polishing Cho‘tka ishlating!',
    controlsHint: 'Apparatni tanlab oling va og‘iz ichidagi tish toshlari/dog‘lar ustidan yurgizing',
  },
]

export const PATIENT_SOCKET_TARGETS = [
  { fdi: '11', label: 'Yuqori Markaziy Kesuvchi (#11)', arch: 'maxilla' },
  { fdi: '14', label: 'Yuqori Birinchi Premolyar (#14)', arch: 'maxilla' },
  { fdi: '36', label: 'Pastki Chap Birinchi Molyar (#36)', arch: 'mandible' },
  { fdi: '46', label: 'Pastki O‘ng Birinchi Molyar (#46)', arch: 'mandible' },
]

export const TOOTH_CUT_ZONES = [
  { id: 'occlusal', label: 'Okluzal (Tepa Yuza)', targetMm: '1.8 mm' },
  { id: 'buccal', label: 'Bukkal (Yonoq Tomon)', targetMm: '1.2 mm' },
  { id: 'lingual', label: 'Lingval (Til Tomon)', targetMm: '1.2 mm' },
  { id: 'mesial', label: 'Mezial (Old Yon)', targetMm: '1.0 mm' },
  { id: 'distal', label: 'Distal (Orqa Yon)', targetMm: '1.0 mm' },
]

export const CLEANING_INSTRUMENTS = [
  {
    id: 'ultrasonic',
    name: 'Ultratovushli Skaler (Piezo)',
    targetType: 'tartar',
    desc: 'Qattiq tish toshlarini (kalkulyus) suv purkagich bilan parchalaydi',
    badge: 'Tish Toshi Uchun',
  },
  {
    id: 'airflow',
    name: 'Air-Flow Qum-Purkagich',
    targetType: 'plaque',
    desc: 'Yumshoq blyashka va kofe/tamaki dog‘larini mayda kukun oqimi bilan tozalaydi',
    badge: 'Blyashka & Dog‘',
  },
  {
    id: 'curette',
    name: 'Gracey Kiretka (Qo‘l Asbobi)',
    targetType: 'tartar',
    desc: 'Milk cho‘ntagi va tish bo‘yin qismidagi qoldiqlarni nozik qirib tozalaydi',
    badge: 'Milk Atrofi',
  },
  {
    id: 'polisher',
    name: 'Polishing Kauchuk Cho‘tka',
    targetType: 'polish',
    desc: 'Tozalangan emal yuzasini silliqlab yaltiroq himoya qiladi',
    badge: 'Yakuniy Silliqlash',
  },
]

export function getPatientSocketWorldPos(tooth, jawOpenAngle = 0.28) {
  const [x, y, z] = tooth.basePosition
  if (tooth.arch === 'maxilla') {
    return [x, y + jawOpenAngle * 0.6, z]
  }
  const a = jawOpenAngle * 0.45
  const cosA = Math.cos(a)
  const sinA = Math.sin(a)
  const ry = y * cosA - z * sinA
  const rz = y * sinA + z * cosA
  return [x, ry - jawOpenAngle, rz]
}
