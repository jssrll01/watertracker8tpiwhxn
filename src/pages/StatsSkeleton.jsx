import { Skeleton } from '../components/ui/index.js'

export default function StatsSkeleton() {
  return (
    <div className="stack-lg" role="status" aria-label="Loading stats">
      <div className="stack-sm"><Skeleton w="35%" h={30} /><Skeleton w="60%" h={14} /></div>
      <Skeleton h={48} r="var(--r-md)" />
      <div className="card stack"><Skeleton w="40%" h={18} /><Skeleton h={170} r="var(--r-md)" /></div>
      <div className="grid-2">
        {Array.from({ length: 4 }, (_, i) => <div className="card stack-sm" key={i}><Skeleton w="50%" h={12} /><Skeleton w="70%" h={26} /><Skeleton w="40%" h={12} /></div>)}
      </div>
    </div>
  )
}
