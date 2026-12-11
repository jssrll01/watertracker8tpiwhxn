import { Skeleton } from '../components/ui/index.js'

export default function HistorySkeleton() {
  return (
    <div className="stack-lg" role="status" aria-label="Loading history">
      <div className="stack-sm"><Skeleton w="45%" h={30} /><Skeleton w="65%" h={14} /></div>
      <Skeleton h={40} r="var(--r-md)" />
      <div className="row"><Skeleton w={44} h={48} /><Skeleton h={48} style={{ flex: 1 }} /><Skeleton w={44} h={48} /></div>
      <div className="card stack-sm"><Skeleton w="30%" h={12} /><Skeleton w="50%" h={32} /><Skeleton h={8} r="99px" /></div>
      <div className="card stack">
        <Skeleton w="40%" h={18} />
        {Array.from({ length: 3 }, (_, i) => (
          <div className="row" key={i}><Skeleton w={40} h={40} r="var(--r-md)" /><div className="stack-sm grow"><Skeleton w="50%" h={14} /><Skeleton w="30%" h={12} /></div></div>
        ))}
      </div>
    </div>
  )
}
