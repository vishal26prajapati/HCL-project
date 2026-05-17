import { ArrowUpRight, CalendarDays, FolderKanban, StickyNote } from 'lucide-react'

import { formatDateTime, truncate } from '../utils/format.js'

function ResearchCard({ research, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(research.id)}
      className="panel-muted w-full rounded-[24px] p-5 text-left transition hover:-translate-y-0.5 hover:shadow-[0_24px_48px_rgba(20,33,61,0.1)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
            {research.category}
          </p>
          <h3 className="mt-2 text-lg font-semibold text-slate-900">
            {research.topic}
          </h3>
        </div>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500" />
      </div>

      <p className="mt-3 text-sm leading-6 text-slate-600">
        {truncate(research.summary, 150)}
      </p>

      <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5" />
          {formatDateTime(research.created_at)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <StickyNote className="h-3.5 w-3.5" />
          {research.notes.length} notes
        </span>
        <span className="inline-flex items-center gap-1.5">
          <FolderKanban className="h-3.5 w-3.5" />
          {research.source_type}
        </span>
      </div>
    </button>
  )
}

export default ResearchCard
