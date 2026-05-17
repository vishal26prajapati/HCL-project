function EmptyState({ title, description, action }) {
  return (
    <div className="panel-muted rounded-[28px] p-8 text-center">
      <p className="eyebrow mx-auto w-fit">Nothing here yet</p>
      <h3 className="mt-5 text-2xl font-semibold text-slate-900">{title}</h3>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-600">
        {description}
      </p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  )
}

export default EmptyState
