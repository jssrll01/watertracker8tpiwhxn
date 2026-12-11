import { Bike, Droplet, Droplets, Dumbbell, Fish, Flame, GlassWater, Heart, Milk, Mountain, Moon, Rocket,
  Smile, Sprout, Star, Sun, User, Waves, Coffee, CupSoda, Citrus, Leaf, Zap } from 'lucide-react'

export const ICONS = { Bike, Droplet, Droplets, Dumbbell, Fish, Flame, GlassWater, Heart, Milk, Mountain, Moon, Rocket,
  Smile, Sprout, Star, Sun, User, Waves, Coffee, CupSoda, Citrus, Leaf, Zap }
export const AVATAR_ICONS = ['User', 'Smile', 'Heart', 'Star', 'Sun', 'Moon', 'Flame', 'Mountain', 'Waves', 'Bike', 'Dumbbell', 'Rocket', 'Fish', 'Sprout']
export const PRESET_ICONS = ['GlassWater', 'CupSoda', 'Coffee', 'Droplet', 'Droplets', 'Milk', 'Citrus', 'Leaf']
export const getIcon = (name, fallback = Droplet) => ICONS[name] || fallback
