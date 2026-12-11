import { forwardRef, useId } from 'react'

const TextField = forwardRef(function TextField({ label, hint, error, suffix, multiline = false, className = '', ...rest }, ref) {
  const id = useId()
  const Tag = multiline ? 'textarea' : 'input'
  const msgId = id + '-msg'
  return (
    <div className={'field ' + className}>
      {label ? <label className="field-label" htmlFor={id}>{label}</label> : null}
      <div className="input-wrap">
        <Tag ref={ref} id={id} rows={multiline ? 3 : undefined}
          className={'input' + (error ? ' has-error' : '') + (suffix ? ' has-suffix' : '')}
          aria-invalid={!!error} aria-describedby={error || hint ? msgId : undefined} {...rest} />
        {suffix ? <span className="input-suffix">{suffix}</span> : null}
      </div>
      {error ? <span id={msgId} className="field-msg is-error" role="alert">{error}</span>
        : hint ? <span id={msgId} className="field-msg">{hint}</span> : null}
    </div>
  )
})
export default TextField
