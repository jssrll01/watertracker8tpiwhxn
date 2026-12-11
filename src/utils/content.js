export const TIPS = [
  'Start the day with a glass of water before your first coffee.',
  'Keep a bottle where you can see it. Visible cues build habits.',
  'Sip steadily through the day instead of drinking a lot at once.',
  'Link drinking to routines: after brushing your teeth, before each meal.',
  'Pale yellow urine is a simple sign that you are well hydrated.',
  'Add a slice of lemon or cucumber if plain water feels dull.',
  'Drink a glass of water before each meal.',
  'Drink a little more on hot days and when you exercise.',
  'Fruit and vegetables with high water content count toward your intake.',
  'Taper off in the evening if night-time trips interrupt your sleep.',
  'Set small targets: one glass by mid-morning, another by lunch.',
  'Mild fatigue can look like thirst. Try a glass of water first.',
]
export const FACTS = [
  'Water makes up roughly half to 60 percent of an adult body.',
  'Even mild dehydration can affect concentration and mood.',
  'Sweating helps regulate body temperature, and it uses up water.',
  'Your kidneys rely on enough fluid to filter waste from the blood.',
  'Roughly a fifth of daily fluid intake usually comes from food.',
  'Fluid needs vary with body size, climate, and activity level.',
  'Water helps keep joints lubricated and cushioned.',
  'Spreading intake across the day is gentler than drinking very large amounts at once.',
]
export const pickBy = (list, n) => list[((n % list.length) + list.length) % list.length]
