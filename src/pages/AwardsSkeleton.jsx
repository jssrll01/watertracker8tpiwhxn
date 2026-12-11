import { Skeleton } from '../components/ui/index.js'

export default function AwardsSkeleton() {
  return (
    <div className="stack-lg" role="status" aria-label="Loading awards">
      <div className="stack-sm"><Skeleton w="40%" h={30} /><Skeleton w="60%" h={14} /></div>
      <div className="card stack-sm"><Skeleton w="30%" h={14} /><Skeleton w="40%" h={36} /><Skeleton h={8} r="99px" /></div>
      {Array.from({ length: 2 }, (_, i) => <div className="card stack-sm" key={i}><Skeleton w="50%" h={16} /><Skeleton h={8} r="99px" /></div>)}
      <div className="badge-grid">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} h={110} r="var(--r-lg)" />)}</div>
    </div>
  )
}
