import { useState } from 'react'

import { NOTE_CATEGORIES } from '../utils/constants.js'

const defaultForm = {
  researchId: '',
  title: '',
  category: NOTE_CATEGORIES[0],
  noteContent: '',
}

const buildFormState = (initialValues) => ({
  researchId: initialValues?.researchId || '',
  title: initialValues?.title || '',
  category: initialValues?.category || NOTE_CATEGORIES[0],
  noteContent: initialValues?.noteContent || '',
})

function NoteEditor({
  initialValues,
  onSubmit,
  onCancel,
  researchOptions,
  submitting,
  mode = 'create',
}) {
  const [form, setForm] = useState(() => buildFormState(initialValues))

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    await onSubmit(form)

    if (mode === 'create') {
      setForm(defaultForm)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="panel rounded-[28px] p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Research notes</p>
          <h3 className="mt-4 text-2xl font-semibold text-slate-900">
            {mode === 'edit' ? 'Refine saved note' : 'Capture insight while it is fresh'}
          </h3>
        </div>
        {mode === 'edit' ? (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
          >
            Cancel
          </button>
        ) : null}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">
          Linked research
          <select
            name="researchId"
            value={form.researchId}
            onChange={handleChange}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-slate-900 outline-none ring-0"
            required
          >
            <option value="">Select a research entry</option>
            {researchOptions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.topic}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm font-medium text-slate-700">
          Category
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-slate-900 outline-none ring-0"
          >
            {NOTE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="mt-4 block text-sm font-medium text-slate-700">
        Title
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Example: Main signal from the policy review"
          className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-slate-900 outline-none ring-0"
          required
        />
      </label>

      <label className="mt-4 block text-sm font-medium text-slate-700">
        Note
        <textarea
          name="noteContent"
          value={form.noteContent}
          onChange={handleChange}
          rows={6}
          placeholder="Summarize what matters, what to validate next, and why this insight matters."
          className="mt-2 w-full rounded-[24px] border border-slate-200 bg-white/80 px-4 py-3 text-slate-900 outline-none ring-0"
          required
        />
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="mt-5 inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? 'Saving...' : mode === 'edit' ? 'Update note' : 'Save note'}
      </button>
    </form>
  )
}

export default NoteEditor
