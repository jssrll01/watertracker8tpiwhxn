import { Skeleton } from '../components/ui/index.js'

export default function HomeSkeleton() {
  return (
    <div className="stack-lg" role="status" aria-label="Loading today">
      <div className="row spread">
        <div className="stack-sm"><Skeleton w={120} h={14} /><Skeleton w={200} h={28} /></div>
        <Skeleton w={44} h={44} r="50%" />
      </div>
      <div className="card row" style={{ gap: 'var(--s-5)' }}>
        <Skeleton w={120} h={190} r="var(--r-lg)" />
        <div className="stack grow"><Skeleton w="50%" h={12} /><Skeleton w="80%" h={36} /><Skeleton w="60%" h={14} /><Skeleton w="90%" h={30} r="var(--r-full)" /></div>
      </div>
      <div className="stack">
        <div className="row"><Skeleton h={48} style={{ flex: 1 }} /><Skeleton w={110} h={48} /></div>
        <div className="qa-grid">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} h={92} r="var(--r-lg)" />)}</div>
      </div>
      <div className="card stack">
        <Skeleton w="40%" h={18} />
        {Array.from({ length: 3 }, (_, i) => (
          <div className="row" key={i}><Skeleton w={40} h={40} r="var(--r-md)" /><div className="stack-sm grow"><Skeleton w="50%" h={14} /><Skeleton w="30%" h={12} /></div></div>
        ))}
      </div>
    </div>
  )
}
