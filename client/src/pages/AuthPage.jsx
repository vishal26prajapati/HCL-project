import { useState } from 'react'
import { ArrowRight, KeyRound, UserRoundPlus } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'

import { useAuth } from '../contexts/AuthContext.jsx'
import { getErrorMessage } from '../services/api.js'

function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, login, register } = useAuth()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const redirectTarget = location.state?.from?.pathname || '/dashboard'

  if (isAuthenticated) {
    return <Navigate to={redirectTarget} replace />
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      if (isRegister) {
        await register(form)
      } else {
        await login({
          email: form.email,
          password: form.password,
        })
      }

      navigate(redirectTarget, { replace: true })
    } catch (submitError) {
      setError(getErrorMessage(submitError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center px-4 py-6 md:px-6 lg:px-8">
      <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="panel rounded-[34px] p-8 md:p-10">
          <p className="eyebrow">AI Research Agent</p>
          <h1 className="font-display mt-6 text-5xl leading-[0.95] text-slate-900 md:text-6xl">
            {isRegister ? 'Build your private research base.' : 'Welcome back to your research desk.'}
          </h1>
          <p className="mt-6 text-base leading-8 text-slate-600">
            Secure JWT authentication, searchable history, AI-generated summaries, and export-ready research reports.
          </p>

          <div className="mt-8 grid gap-4">
            {[
              'Save research threads and reopen them later.',
              'Upload documents for AI-grounded summaries.',
              'Turn results into categorized notes and reports.',
            ].map((item) => (
              <div key={item} className="panel-muted rounded-[22px] p-4 text-sm leading-7 text-slate-700">
                {item}
              </div>
            ))}
          </div>
        </section>

        <section className="panel rounded-[34px] p-8 md:p-10">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white">
              {isRegister ? <UserRoundPlus className="h-5 w-5" /> : <KeyRound className="h-5 w-5" />}
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">
                {isRegister ? 'Create account' : 'Sign in'}
              </p>
              <h2 className="text-2xl font-semibold text-slate-900">
                {isRegister ? 'Set up your workspace' : 'Continue your research'}
              </h2>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-8">
            {isRegister ? (
              <label className="block text-sm font-medium text-slate-700">
                Name
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Ada Lovelace"
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-slate-900 outline-none"
                  required
                />
              </label>
            ) : null}

            <label className="mt-4 block text-sm font-medium text-slate-700">
              Email
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-slate-900 outline-none"
                required
              />
            </label>

            <label className="mt-4 block text-sm font-medium text-slate-700">
              Password
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-slate-900 outline-none"
                required
              />
            </label>

            {error ? (
              <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? isRegister
                  ? 'Creating account...'
                  : 'Signing in...'
                : isRegister
                  ? 'Create account'
                  : 'Sign in'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-600">
            {isRegister ? 'Already have an account?' : 'Need an account?'}{' '}
            <Link
              to={isRegister ? '/login' : '/register'}
              className="font-semibold text-teal-700"
            >
              {isRegister ? 'Sign in' : 'Register'}
            </Link>
          </p>
        </section>
      </div>
    </div>
  )
}

export default AuthPage
