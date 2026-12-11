export const ACTIVITY = [
  { value: 'low', label: 'Low (mostly seated)', add: 0 },
  { value: 'light', label: 'Light (some walking)', add: 250 },
  { value: 'moderate', label: 'Moderate (regular exercise)', add: 500 },
  { value: 'high', label: 'High (intense training)', add: 800 },
]
export function calcGoal({ weight, weightUnit = 'kg', age = 30, activity = 'moderate', hot = false, workout = false }) {
  const kg = weightUnit === 'lb' ? weight * 0.45359 : weight
  let ml = kg * 33
  if (age < 30) ml *= 1.05
  else if (age > 55) ml *= 0.95
  const act = ACTIVITY.find((a) => a.value === activity)
  ml += act ? act.add : 0
  if (hot) ml += 500
  if (workout) ml += 400
  return Math.min(6000, Math.max(1000, Math.round(ml / 50) * 50))
}
