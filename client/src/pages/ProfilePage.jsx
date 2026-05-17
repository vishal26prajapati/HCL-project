import { useEffect, useState } from 'react'

import LoadingScreen from '../components/LoadingScreen.jsx'
import MetricCard from '../components/MetricCard.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'
import { getErrorMessage, userApi } from '../services/api.js'
import { formatDateTime } from '../utils/format.js'

function ProfilePage() {
  const { user, updateProfile } = useAuth()
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: '',
  })
  const [stats, setStats] = useState({ researchCount: 0, noteCount: 0 })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const loadProfile = async () => {
      setLoading(true)

      try {
        const data = await userApi.getProfile()

        if (!active) {
          return
        }

        setForm({
          name: data.user.name,
          email: data.user.email,
          password: '',
        })
        setStats(data.stats)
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

    loadProfile()

    return () => {
      active = false
    }
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    try {
      await updateProfile(form)
      setMessage('Profile updated successfully.')
      setForm((current) => ({ ...current, password: '' }))
    } catch (submitError) {
      setError(getErrorMessage(submitError))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <LoadingScreen label="Loading profile details..." />
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-5 md:grid-cols-3">
        <MetricCard
          label="Research entries"
          value={stats.researchCount}
          accent="rgba(15, 118, 110, 0.18)"
          detail="Your persisted research runs across all topics."
        />
        <MetricCard
          label="Saved notes"
          value={stats.noteCount}
          accent="rgba(245, 158, 11, 0.2)"
          detail="Structured insights attached to your research archive."
        />
        <MetricCard
          label="Member since"
          value={user?.created_at ? new Date(user.created_at).getFullYear() : 'Now'}
          accent="rgba(59, 130, 246, 0.18)"
          detail={`Account created ${formatDateTime(user?.created_at)}`}
        />
      </section>

      <section className="panel rounded-[30px] p-6">
        <p className="eyebrow">Account details</p>
        <h3 className="mt-4 text-3xl font-semibold text-slate-900">
          Keep your workspace credentials current
        </h3>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
          Update your display name, email address, or password. A fresh JWT is issued automatically after profile changes.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 max-w-3xl">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Name
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/85 px-4 py-3 text-slate-900 outline-none"
                required
              />
            </label>

            <label className="text-sm font-medium text-slate-700">
              Email
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/85 px-4 py-3 text-slate-900 outline-none"
                required
              />
            </label>
          </div>

          <label className="mt-4 block text-sm font-medium text-slate-700">
            New password
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Leave blank to keep your existing password"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/85 px-4 py-3 text-slate-900 outline-none"
            />
          </label>

          {message ? (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {message}
            </div>
          ) : null}

          {error ? (
            <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={saving}
            className="mt-6 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'Updating profile...' : 'Save changes'}
          </button>
        </form>
      </section>
    </div>
  )
}

export default ProfilePage
