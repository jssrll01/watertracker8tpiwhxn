import { Skeleton } from '../components/ui/index.js'

export default function SettingsSkeleton() {
  return (
    <div className="stack-lg" role="status" aria-label="Loading settings">
      <div className="stack-sm"><Skeleton w="40%" h={30} /><Skeleton w="55%" h={14} /></div>
      {Array.from({ length: 4 }, (_, i) => (
        <div className="stack-sm" key={i}>
          <Skeleton w="30%" h={18} />
          <div className="card stack"><Skeleton h={44} /><Skeleton h={44} /><Skeleton w="70%" h={44} /></div>
        </div>
      ))}
    </div>
  )
}
