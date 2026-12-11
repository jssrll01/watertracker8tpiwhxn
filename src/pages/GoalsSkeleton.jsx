import { Skeleton } from '../components/ui/index.js'

export default function GoalsSkeleton() {
  return (
    <div className="stack-lg" role="status" aria-label="Loading goals">
      <div className="stack-sm"><Skeleton w="35%" h={30} /><Skeleton w="60%" h={14} /></div>
      <Skeleton h={48} r="var(--r-md)" />
      <div className="card stack">
        <Skeleton w="45%" h={18} />
        <Skeleton h={48} />
        <Skeleton h={36} />
        <Skeleton h={48} />
        <Skeleton h={90} r="var(--r-md)" />
      </div>
      <div className="card stack"><Skeleton w="50%" h={18} /><Skeleton h={36} /></div>
    </div>
  )
}
