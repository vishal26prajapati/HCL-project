function LoadingScreen({ label = 'Loading workspace...' }) {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div className="panel flex items-center gap-3 rounded-[24px] px-5 py-4 text-sm font-medium text-slate-700">
        <span className="spinner" />
        <span>{label}</span>
      </div>
    </div>
  )
}

export default LoadingScreen
