import { navigate } from '../utils/router.js'

export default function Link({ to, children, className, ...rest }) {
  const onClick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    navigate(to)
  }
  return <a href={to} className={className} data-tap onClick={onClick} {...rest}>{children}</a>
}
