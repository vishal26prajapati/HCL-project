function MetricCard({ label, value, accent, detail }) {
  return (
    <div className="panel rounded-[26px] p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-600">{label}</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{value}</p>
        </div>
        <span className="rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-900" style={{ backgroundColor: accent }}>
          Live
        </span>
      </div>
      {detail ? (
        <p className="mt-4 text-sm leading-6 text-slate-600">{detail}</p>
      ) : null}
    </div>
  )
}

export default MetricCard
