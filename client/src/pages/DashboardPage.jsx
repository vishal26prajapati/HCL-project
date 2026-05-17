import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import EmptyState from '../components/EmptyState.jsx'
import LoadingScreen from '../components/LoadingScreen.jsx'
import MetricCard from '../components/MetricCard.jsx'
import ResearchCard from '../components/ResearchCard.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'
import { getErrorMessage, researchApi, userApi } from '../services/api.js'

function DashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const deferredSearch = useDeferredValue(search)
  const [researchList, setResearchList] = useState([])
  const [stats, setStats] = useState({ researchCount: 0, noteCount: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const loadDashboard = async () => {
      setLoading(true)
      setError('')

      try {
        const [researchData, profileData] = await Promise.all([
          researchApi.list({ search: deferredSearch }),
          userApi.getProfile(),
        ])

        if (!active) {
          return
        }

        setResearchList(researchData)
        setStats(profileData.stats)
      } catch (loadError) {
        if (active) {
          setError(getErrorMessage(loadError))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadDashboard()

    return () => {
      active = false
    }
  }, [deferredSearch])

  const categoryCount = useMemo(
    () => new Set(researchList.map((item) => item.category)).size,
    [researchList],
  )

  if (loading) {
    return <LoadingScreen label="Loading your dashboard..." />
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-5 md:grid-cols-3">
        <MetricCard
          label="Research entries"
          value={stats.researchCount}
          accent="rgba(15, 118, 110, 0.18)"
          detail="Every generated brief saved in MySQL and ready to reopen."
        />
        <MetricCard
          label="Saved notes"
          value={stats.noteCount}
          accent="rgba(245, 158, 11, 0.2)"
          detail="Working insights, citations, and next-step questions captured from prior sessions."
        />
        <MetricCard
          label="Active categories"
          value={categoryCount}
          accent="rgba(59, 130, 246, 0.18)"
          detail="A quick view into how broadly your research library is spread."
        />
      </section>

      <section className="panel rounded-[30px] p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Welcome back</p>
            <h3 className="mt-4 text-3xl font-semibold text-slate-900">
              Good to see you, {user?.name}.
            </h3>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              Search earlier topics, reopen recent threads, or jump into the workspace for a fresh research run.
            </p>
          </div>

          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search previous research..."
              className="w-full rounded-full border border-slate-200 bg-white/85 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none"
            />
          </div>
        </div>
      </section>

      {error ? (
        <div className="rounded-[24px] border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-slate-900">
            Research history
          </h3>
          <button
            type="button"
            onClick={() => navigate('/workspace')}
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-white/60"
          >
            New workspace run
          </button>
        </div>

        {researchList.length ? (
          <div className="grid gap-4 xl:grid-cols-2">
            {researchList.map((research) => (
              <ResearchCard
                key={research.id}
                research={research}
                onOpen={(id) => navigate(`/workspace?researchId=${id}`)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No research history yet"
            description="Start with a topic or upload a document in the workspace. Your generated summaries will appear here automatically."
            action={
              <button
                type="button"
                onClick={() => navigate('/workspace')}
                className="rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white"
              >
                Open workspace
              </button>
            }
          />
        )}
      </section>
    </div>
  )
}

export default DashboardPage
