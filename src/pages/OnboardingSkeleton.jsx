import { Skeleton } from '../components/ui/index.js'

export default function OnboardingSkeleton() {
  return (
    <div className="onb" role="status" aria-label="Loading">
      <Skeleton h={4} r="99px" />
      <div className="stack-lg" style={{ marginTop: 'var(--s-7)' }}>
        <Skeleton w={64} h={64} r="50%" />
        <Skeleton w="70%" h={32} />
        <Skeleton w="90%" h={16} />
        <Skeleton h={48} />
        <Skeleton h={120} />
      </div>
    </div>
  )
}
