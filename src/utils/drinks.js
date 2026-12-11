import { Citrus, Coffee, CupSoda, GlassWater, Leaf, Milk, Zap } from 'lucide-react'

export const DRINKS = [
  { id: 'water', label: 'Water', factor: 1, icon: GlassWater },
  { id: 'tea', label: 'Tea', factor: 0.9, icon: Leaf },
  { id: 'coffee', label: 'Coffee', factor: 0.8, icon: Coffee },
  { id: 'juice', label: 'Juice', factor: 0.85, icon: Citrus },
  { id: 'milk', label: 'Milk', factor: 0.9, icon: Milk },
  { id: 'sports', label: 'Sports drink', factor: 0.95, icon: Zap },
  { id: 'soda', label: 'Soda', factor: 0.7, icon: CupSoda },
]
export const getDrink = (id) => DRINKS.find((d) => d.id === id) || DRINKS[0]
export const DRINK_OPTIONS = DRINKS.map((d) => ({ value: d.id, label: d.label + ' (' + Math.round(d.factor * 100) + '%)', icon: d.icon }))
