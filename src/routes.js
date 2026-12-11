import { lazy } from 'react'
import { Droplets, History as HistoryIcon, Settings as SettingsIcon, Target, TrendingUp, Trophy } from 'lucide-react'
import HomeSkeleton from './pages/HomeSkeleton.jsx'
import HistorySkeleton from './pages/HistorySkeleton.jsx'
import StatsSkeleton from './pages/StatsSkeleton.jsx'
import GoalsSkeleton from './pages/GoalsSkeleton.jsx'
import SettingsSkeleton from './pages/SettingsSkeleton.jsx'
import AwardsSkeleton from './pages/AwardsSkeleton.jsx'

export const ROUTES = [
  { path: '/', label: 'Home', title: 'Today', icon: Droplets, nav: true, Page: lazy(() => import('./pages/Home.jsx')), Skeleton: HomeSkeleton },
  { path: '/history', label: 'History', title: 'History', icon: HistoryIcon, nav: true, Page: lazy(() => import('./pages/History.jsx')), Skeleton: HistorySkeleton },
  { path: '/stats', label: 'Stats', title: 'Stats', icon: TrendingUp, nav: true, Page: lazy(() => import('./pages/Stats.jsx')), Skeleton: StatsSkeleton },
  { path: '/goals', label: 'Goals', title: 'Goals', icon: Target, nav: true, Page: lazy(() => import('./pages/Goals.jsx')), Skeleton: GoalsSkeleton },
  { path: '/settings', label: 'Settings', title: 'Settings', icon: SettingsIcon, nav: true, Page: lazy(() => import('./pages/Settings.jsx')), Skeleton: SettingsSkeleton },
  { path: '/awards', label: 'Awards', title: 'Awards', icon: Trophy, nav: false, Page: lazy(() => import('./pages/Awards.jsx')), Skeleton: AwardsSkeleton },
]
