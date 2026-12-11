const OZ = 29.5735
const CUP = 240
export const UNITS = [
  { value: 'ml', label: 'Milliliters (ml)' },
  { value: 'oz', label: 'Fluid ounces (fl oz)' },
  { value: 'cup', label: 'Cups' },
]
export const toUnit = (ml, u) => (u === 'oz' ? ml / OZ : u === 'cup' ? ml / CUP : ml)
export const fromUnit = (v, u) => (u === 'oz' ? v * OZ : u === 'cup' ? v * CUP : v)
export const unitShort = (u) => (u === 'oz' ? 'fl oz' : u === 'cup' ? 'cups' : 'ml')
export function formatVolume(ml, u = 'ml', withUnit = true) {
  const v = toUnit(ml, u)
  const s = u === 'ml' ? String(Math.round(v)) : u === 'oz' ? String(Math.round(v * 10) / 10) : String(Math.round(v * 100) / 100)
  return withUnit ? s + ' ' + unitShort(u) : s
}
export function parseVolume(str, u) {
  const n = parseFloat(String(str).replace(',', '.'))
  return Number.isFinite(n) && n > 0 ? Math.round(fromUnit(n, u)) : null
}

export const fmtUnitNumber = (v, u) => String(u === 'ml' ? Math.round(v) : u === 'oz' ? Math.round(v * 10) / 10 : Math.round(v * 100) / 100)
