import * as THREE from 'three'

// Reusable material configuration objects for React Three Fiber <meshPhysicalMaterial /> / <meshStandardMaterial />
export const DENTAL_MATERIAL_PRESETS = {
  enamel: {
    color: '#f4efe6',
    roughness: 0.16,
    metalness: 0.02,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
    ior: 1.62,
    reflectivity: 0.72,
    sheen: 0.25,
    sheenColor: '#ffffff',
  },
  enamelTranslucent: {
    color: '#eef6ff',
    roughness: 0.12,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  },
  dentin: {
    color: '#e8c98e',
    roughness: 0.48,
    metalness: 0.02,
    clearcoat: 0.18,
  },
  pulp: {
    color: '#e13b52',
    emissive: '#6e0d1d',
    emissiveIntensity: 0.55,
    roughness: 0.35,
    metalness: 0.05,
  },
  rootCementum: {
    color: '#dfd0a8',
    roughness: 0.55,
    metalness: 0.02,
  },
  gingiva: {
    color: '#d97184',
    roughness: 0.38,
    metalness: 0.02,
    clearcoat: 0.55,
    clearcoatRoughness: 0.25,
    transparent: true,
    opacity: 0.88,
  },
  gingivaTranslucent: {
    color: '#e27b8e',
    roughness: 0.35,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  },
  corticalBone: {
    color: '#d9d0bd',
    roughness: 0.72,
    metalness: 0.03,
  },
  titanium: {
    color: '#b7c4d1',
    roughness: 0.22,
    metalness: 0.92,
    clearcoat: 0.4,
  },
  zirconiaCrown: {
    color: '#f7f4ec',
    roughness: 0.14,
    metalness: 0.03,
    clearcoat: 0.95,
    clearcoatRoughness: 0.1,
    emissive: '#0c4a6e',
    emissiveIntensity: 0.08,
  },
  cadCeramicHighlight: {
    color: '#38bdf8',
    roughness: 0.2,
    metalness: 0.15,
    transparent: true,
    opacity: 0.85,
    emissive: '#0284c7',
    emissiveIntensity: 0.25,
  },
  veneerPorcelain: {
    color: '#fbf9f5',
    roughness: 0.1,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: 0.9,
  },
  orthoSteel: {
    color: '#cbd5e1',
    roughness: 0.18,
    metalness: 0.95,
  },
  nerveCanal: {
    color: '#f59e0b',
    emissive: '#b45309',
    emissiveIntensity: 0.6,
    roughness: 0.3,
  },
  selectedGlow: {
    color: '#67e8f9',
    emissive: '#06b6d4',
    emissiveIntensity: 0.48,
    roughness: 0.2,
    clearcoat: 0.9,
  },
}

export function createSectionClipPlane(axis = 'x', offset = 0) {
  const normal =
    axis === 'x'
      ? new THREE.Vector3(-1, 0, 0)
      : axis === 'y'
      ? new THREE.Vector3(0, -1, 0)
      : new THREE.Vector3(0, 0, -1)
  return new THREE.Plane(normal, offset)
}
