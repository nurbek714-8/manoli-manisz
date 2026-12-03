import * as THREE from 'three'

const crownGeometryCache = new Map()
const archGeometryCache = new Map()

/**
 * Procedurally sculpts anatomically differentiated dental crowns.
 * Coordinate convention (mandibular upright, inverted for maxilla by parent rotation):
 *  +Y = occlusal / incisal surface
 *  -Y = cervical (CEJ) margin
 *  +Z = labial / buccal aspect
 *  -Z = lingual / palatal aspect
 */
export function getToothCrownGeometry(type = 'first-molar') {
  if (crownGeometryCache.has(type)) {
    return crownGeometryCache.get(type)
  }

  const geo = new THREE.SphereGeometry(0.36, 40, 32)
  const pos = geo.attributes.position
  const v = new THREE.Vector3()

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)

    // Normalized height t in [-1, 1]
    const ny = THREE.MathUtils.clamp(v.y / 0.36, -1, 1)
    const rXZ = Math.hypot(v.x, v.z)
    const angle = Math.atan2(v.z, v.x)

    let x = v.x
    let y = v.y * 1.18
    let z = v.z

    // Cervical taper near CEJ (bottom of crown)
    if (ny < -0.15) {
      const neckFactor = 1 - Math.pow((-ny - 0.15) / 0.85, 1.5) * 0.24
      x *= neckFactor
      z *= neckFactor
    }

    if (type === 'central-incisor' || type === 'lateral-incisor') {
      const widthScale = type === 'central-incisor' ? 1.06 : 0.84
      x *= widthScale
      y *= type === 'central-incisor' ? 1.15 : 1.04

      // Flatten labiolingually toward incisal third
      const incisalBlend = THREE.MathUtils.smoothstep(ny, -0.2, 0.95)
      z *= THREE.MathUtils.lerp(0.82, 0.22, incisalBlend)

      // Lingual fossa concavity & cervical cingulum
      if (z < 0 && ny > -0.3 && ny < 0.75) {
        z += 0.045 * Math.sin(((ny + 0.3) / 1.05) * Math.PI)
      }
      if (z < 0 && ny <= -0.25) {
        z -= 0.055 * (1 - Math.abs(ny + 0.55))
      }

      // Square-off incisal edge slightly
      if (ny > 0.65) {
        y = Math.min(y, 0.41)
      }
    } else if (type === 'canine') {
      x *= 0.9
      y *= 1.22
      const tipBlend = THREE.MathUtils.smoothstep(ny, 0.0, 1.0)
      z *= THREE.MathUtils.lerp(0.92, 0.38, tipBlend)
      // Pointed single cusp ridge
      if (ny > 0.2) {
        const taper = 1 - tipBlend * 0.48
        x *= taper
        y += (1 - Math.min(1, rXZ / 0.22)) * 0.11 * tipBlend
      }
      // Prominent labial ridge
      if (z > 0) {
        z += 0.035 * Math.cos(x * 3.5)
      }
    } else if (type === 'first-premolar' || type === 'second-premolar') {
      x *= 0.92
      z *= 1.05
      y *= 0.98
      if (ny > 0.25) {
        // Two cusps: buccal (+Z) and lingual (-Z) with central developmental groove along X
        const groove = Math.exp(-Math.pow(z * 5.2, 2)) * 0.11
        const buccalCusp = z > 0 ? Math.exp(-Math.pow((z - 0.17) * 5.5, 2)) * 0.085 : 0
        const lingualCusp = z < 0 ? Math.exp(-Math.pow((z + 0.17) * 5.5, 2)) * 0.07 : 0
        const blend = THREE.MathUtils.smoothstep(ny, 0.25, 0.92)
        y = y * 0.82 + (buccalCusp + lingualCusp - groove) * blend
      }
    } else {
      // Molars: broad squarish-ovoid crown with 4 anatomical cusps + central fossa + grooves
      const sizeScale = type === 'first-molar' ? 1.22 : type === 'second-molar' ? 1.12 : 1.0
      x *= sizeScale
      z *= sizeScale * 1.02
      y *= 0.86

      // Slightly squarer axial corners for molars
      const squareBoost = 1 + 0.09 * Math.pow(Math.sin(2 * angle), 2)
      x *= squareBoost
      z *= squareBoost

      if (ny > 0.2) {
        const blend = THREE.MathUtils.smoothstep(ny, 0.2, 0.92)
        // Four cusps peaked in each quadrant (MB, DB, ML, DL)
        const cuspQuad =
          Math.pow(Math.abs(Math.sin(angle * 2)), 0.75) *
          THREE.MathUtils.smoothstep(rXZ, 0.06, 0.28) *
          0.11
        // Central fossa & cruciform developmental grooves
        const centralFossa = Math.exp(-Math.pow(rXZ * 4.5, 2)) * 0.095
        const mesioDistalGroove = Math.exp(-Math.pow(z * 7.5, 2)) * 0.045
        const buccoLingualGroove = Math.exp(-Math.pow(x * 7.5, 2)) * 0.04

        y = y * 0.8 + (cuspQuad - centralFossa - mesioDistalGroove - buccoLingualGroove) * blend
      }
    }

    pos.setXYZ(i, x, y, z)
  }

  geo.computeVertexNormals()
  crownGeometryCache.set(type, geo)
  return geo
}

/**
 * Generates an anatomical root cone curved gently distally.
 */
export function getSingleRootGeometry(length = 0.65, radius = 0.13) {
  const key = `root-${length}-${radius}`
  if (crownGeometryCache.has(key)) return crownGeometryCache.get(key)

  const geo = new THREE.ConeGeometry(radius, length, 20, 12)
  // Flip so base is at y=0 and apex points to -Y
  geo.rotateX(Math.PI)
  geo.translate(0, -length * 0.5, 0)

  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const t = Math.abs(y) / length
    // Gentle apical distal curvature and rounded organic profile
    const curveX = Math.pow(t, 2) * 0.06
    const taperBoost = 1 + Math.sin(t * Math.PI) * 0.14
    pos.setXYZ(i, x * taperBoost + curveX, y, z * taperBoost)
  }
  geo.computeVertexNormals()
  crownGeometryCache.set(key, geo)
  return geo
}

/**
 * Generates smooth horseshoe gingiva or alveolar bone arch geometry.
 */
export function getJawArchGeometry(arch = 'maxilla', kind = 'gingiva') {
  const key = `${arch}-${kind}`
  if (archGeometryCache.has(key)) return archGeometryCache.get(key)

  const isUpper = arch === 'maxilla'
  const archW = isUpper ? 2.85 : 2.65
  const archD = isUpper ? 3.55 : 3.4
  const points = []

  // Sweep from right posterior (-PI*0.5) to left posterior (+PI*0.5)
  const samples = 44
  for (let i = 0; i <= samples; i++) {
    const u = i / samples
    const angle = (u - 0.5) * Math.PI * 1.02
    const t = Math.abs(u - 0.5) * 2
    const x = Math.sin(angle) * archW * (0.85 + 0.18 * t)
    const z = Math.cos(angle) * archD - 1.15
    const spee = Math.sin(t * Math.PI) * 0.09
    const baseY = isUpper ? 0.92 + spee : -0.92 - spee
    const yOffset = kind === 'bone' ? (isUpper ? 0.26 : -0.26) : 0
    points.push(new THREE.Vector3(x, baseY + yOffset, z))
  }

  const curve = new THREE.CatmullRomCurve3(points)
  const radius = kind === 'gingiva' ? 0.42 : 0.48
  const geo = new THREE.TubeGeometry(curve, 64, radius, 18, false)

  // Sculpt cross-section to flatten vertically and widen slightly for natural alveolar ridge
  const pos = geo.attributes.position
  const center = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i)
    const vy = pos.getY(i)
    const vz = pos.getZ(i)
    // Approximate ridge height scaling around base Y
    const targetY = isUpper ? 0.98 : -0.98
    const dy = vy - targetY
    const scaledY = targetY + dy * (kind === 'gingiva' ? 1.05 : 1.35)
    pos.setXYZ(i, vx, scaledY, vz)
  }
  void center
  geo.computeVertexNormals()
  archGeometryCache.set(key, geo)
  return geo
}

export function createArchWireCurve(arch = 'maxilla', deflection = 0) {
  const isUpper = arch === 'maxilla'
  const archW = isUpper ? 2.98 : 2.78
  const archD = isUpper ? 3.72 : 3.55
  const pts = []
  for (let i = 0; i <= 28; i++) {
    const u = i / 28
    const angle = (u - 0.5) * Math.PI * 0.9
    const t = Math.abs(u - 0.5) * 2
    const x = Math.sin(angle) * archW * (0.87 + 0.16 * t)
    const z = Math.cos(angle) * archD - 1.15 + Math.sin(u * Math.PI * 5) * deflection
    const y = (isUpper ? 0.55 : -0.55) + Math.cos(u * Math.PI * 3) * deflection * 0.5
    pts.push(new THREE.Vector3(x, y, z))
  }
  return new THREE.CatmullRomCurve3(pts)
}
