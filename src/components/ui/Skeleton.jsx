import { memo } from 'react'

export const Skeleton = memo(function Skeleton({ w = '100%', h = 16, r, className = '', style }) {
  return <div className={'skeleton ' + className} aria-hidden="true"
    style={{ width: w, height: h, borderRadius: r, flex: 'none', ...style }} />
})

export const SkeletonText = memo(function SkeletonText({ lines = 3, gap = 10 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap }} role="status" aria-label="Loading">
      {Array.from({ length: lines }, (_, i) => <Skeleton key={i} h={14} w={i === lines - 1 ? '60%' : '100%'} />)}
    </div>
  )
})

export const SkeletonCard = memo(function SkeletonCard({ h = 120 }) {
  return <div className="card" role="status" aria-label="Loading"><Skeleton h={h} r="var(--r-md)" /></div>
})

export default Skeleton
