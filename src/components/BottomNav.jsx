import { memo } from 'react'
import Link from './Link.jsx'

function BottomNav({ routes, path }) {
  const items = routes.filter((r) => r.nav)
  const idx = items.findIndex((r) => r.path === path)
  return (
    <nav className="nav" aria-label="Main">
      <div className="nav-inner" style={{ '--n': items.length, '--idx': Math.max(0, idx) }}>
        <span className={'nav-ind' + (idx < 0 ? ' is-none' : '')} aria-hidden="true" />
        {items.map((r) => {
          const Icon = r.icon
          const on = r.path === path
          return (
            <Link key={r.path} to={r.path} className={'nav-item' + (on ? ' is-on' : '')} aria-current={on ? 'page' : undefined}>
              <span className="nav-ico"><Icon size={22} aria-hidden="true" /></span>
              <span className="nav-lbl">{r.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
export default memo(BottomNav)
