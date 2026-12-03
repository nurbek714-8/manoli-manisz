export function formatMm(value, decimals = 2) {
  return `${Number(value).toFixed(decimals)} mm`
}

export function formatDeg(radians) {
  const deg = (radians * 180) / Math.PI
  return `${deg.toFixed(1)}°`
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
