export default function SettingRow({ label, desc, children, stack = false }) {
  return (
    <div className={'setting' + (stack ? ' is-stack' : '')}>
      <div className="setting-txt">
        <div className="t-h3">{label}</div>
        {desc ? <div className="t-small t-muted">{desc}</div> : null}
      </div>
      <div className="setting-ctl">{children}</div>
    </div>
  )
}
