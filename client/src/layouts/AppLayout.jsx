import {
  BrainCircuit,
  LayoutDashboard,
  LogOut,
  NotebookTabs,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'

import { useAuth } from '../contexts/AuthContext.jsx'

const navigation = [
  {
    label: 'Dashboard',
    to: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Workspace',
    to: '/workspace',
    icon: BrainCircuit,
  },
  {
    label: 'Saved Notes',
    to: '/notes',
    icon: NotebookTabs,
  },
  {
    label: 'Profile',
    to: '/profile',
    icon: UserRound,
  },
]

const pageMeta = {
  '/dashboard': {
    title: 'Research command center',
    description: 'Search prior work, monitor activity, and reopen threads worth expanding.',
  },
  '/workspace': {
    title: 'Research workspace',
    description: 'Generate structured research, upload source material, and export polished reports.',
  },
  '/notes': {
    title: 'Saved notes',
    description: 'Turn AI output into working knowledge with categorized notes you can revisit quickly.',
  },
  '/profile': {
    title: 'Profile and settings',
    description: 'Keep account details current and review your research activity footprint.',
  },
}

function AppLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { logout, user } = useAuth()
  const meta = pageMeta[location.pathname] || pageMeta['/dashboard']

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen px-4 py-4 md:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 lg:flex-row">
        <aside className="panel flex w-full flex-col rounded-[34px] p-6 lg:min-h-[calc(100vh-2rem)] lg:w-[310px]">
          <div className="hero-glow">
            <p className="eyebrow">AI Research Agent</p>
            <h1 className="font-display mt-5 text-4xl leading-tight text-slate-900">
              Think faster.
              <br />
              Verify better.
            </h1>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              A calm, structured space for running AI-assisted research without losing the thread.
            </p>
          </div>

          <nav className="mt-8 grid gap-2">
            {navigation.map(({ label, to, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-[0_16px_40px_rgba(20,33,61,0.18)]'
                      : 'text-slate-700 hover:bg-white/60'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="panel-muted mt-8 rounded-[28px] p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Sparkles className="h-4 w-4 text-amber-500" />
              Workflow hint
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Upload a source document when you need grounded summaries, then convert the strongest signals into categorized notes.
            </p>
          </div>

          <div className="mt-auto pt-8">
            <div className="rounded-[24px] bg-slate-900 px-5 py-4 text-white">
              <p className="text-xs uppercase tracking-[0.22em] text-white/70">
                Signed in
              </p>
              <p className="mt-3 text-lg font-semibold">{user?.name}</p>
              <p className="text-sm text-white/70">{user?.email}</p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-white/60"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="panel flex flex-col gap-4 rounded-[34px] p-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow">Workspace status</p>
              <h2 className="mt-4 text-3xl font-semibold text-slate-900 md:text-4xl">
                {meta.title}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
                {meta.description}
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate('/workspace')}
              className="inline-flex items-center justify-center rounded-full bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
            >
              New research
            </button>
          </header>

          <main className="mt-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}

export default AppLayout
