export default function PageHeader({ title, subtitle, right }) {
  return (
    <header className="page-head">
      <div className="grow">
        <h1 className="t-title">{title}</h1>
        {subtitle ? <p className="t-muted" style={{ marginTop: 4 }}>{subtitle}</p> : null}
      </div>
      {right}
    </header>
  )
}
