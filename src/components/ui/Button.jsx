import { memo, useCallback, useRef } from 'react'

function Button({ variant = 'secondary', size = 'md', icon: Icon, iconRight: IconRight, iconOnly = false,
  loading = false, block = false, className = '', children, type = 'button', disabled, ...rest }) {
  const ref = useRef(null)
  const ripple = useCallback((e) => {
    const el = ref.current
    if (!el || document.documentElement.dataset.motion === 'reduced') return
    const r = el.getBoundingClientRect()
    const d = Math.max(r.width, r.height) * 2
    const s = document.createElement('span')
    s.className = 'ripple'
    s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px'
    s.addEventListener('animationend', () => s.remove())
    el.appendChild(s)
  }, [])
  const cls = ['btn', 'btn-' + variant, size !== 'md' ? 'btn-' + size : '', iconOnly ? 'btn-icon' : '', block ? 'btn-block' : '', className]
    .filter(Boolean).join(' ')
  return (
    <button ref={ref} type={type} className={cls} data-tap disabled={disabled || loading} onPointerDown={ripple} {...rest}>
      {loading ? <span className="spinner" aria-hidden="true" /> : Icon ? <Icon size={size === 'sm' ? 16 : 20} aria-hidden="true" /> : null}
      {children}
      {IconRight && !loading ? <IconRight size={size === 'sm' ? 16 : 20} aria-hidden="true" /> : null}
    </button>
  )
}
export default memo(Button)
