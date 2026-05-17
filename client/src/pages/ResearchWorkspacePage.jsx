import { startTransition, useEffect, useState } from 'react'
import {
  Download,
  FileText,
  SearchCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import EmptyState from '../components/EmptyState.jsx'
import LoadingScreen from '../components/LoadingScreen.jsx'
import { RESEARCH_CATEGORIES } from '../utils/constants.js'
import { downloadBlob, formatDateTime } from '../utils/format.js'
import {
  getErrorMessage,
  notesApi,
  researchApi,
} from '../services/api.js'

const initialNote = {
  title: '',
  category: 'Insight',
  content: '',
}

function ResearchWorkspacePage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedResearchId = searchParams.get('researchId')
  const [form, setForm] = useState({
    topic: '',
    category: RESEARCH_CATEGORIES[0],
    sourceText: '',
  })
  const [file, setFile] = useState(null)
  const [history, setHistory] = useState([])
  const [activeResearch, setActiveResearch] = useState(null)
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [noteDraft, setNoteDraft] = useState(initialNote)
  const [savingNote, setSavingNote] = useState(false)
  const [error, setError] = useState('')

  const setActiveResearchState = (research) => {
    setActiveResearch(research)
    setNoteDraft(
      research
        ? {
            title: `${research.topic} insight`,
            category: 'Insight',
            content: '',
          }
        : initialNote,
    )
  }

  const syncHistory = async (nextSelectedId) => {
    const items = await researchApi.list()
    setHistory(items)

    if (nextSelectedId) {
      const selected = await researchApi.getById(nextSelectedId)
      setActiveResearchState(selected)
      return
    }

    if (items[0]) {
      startTransition(() => {
        setSearchParams({ researchId: String(items[0].id) })
      })
    } else {
      setActiveResearchState(null)
    }
  }

  useEffect(() => {
    let active = true

    const load = async () => {
      setLoadingHistory(true)
      setError('')

      try {
        const items = await researchApi.list()

        if (!active) {
          return
        }

        setHistory(items)

        if (selectedResearchId) {
          const selected = await researchApi.getById(selectedResearchId)

          if (active) {
            setActiveResearchState(selected)
          }
        } else if (items[0]) {
          startTransition(() => {
            setSearchParams({ researchId: String(items[0].id) })
          })
        }
      } catch (loadError) {
        if (active) {
          setError(getErrorMessage(loadError))
        }
      } finally {
        if (active) {
          setLoadingHistory(false)
        }
      }
    }

    load()

    return () => {
      active = false
    }
  }, [selectedResearchId, setSearchParams])

  const handleFormChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const openResearch = async (researchId) => {
    startTransition(() => {
      setSearchParams({ researchId: String(researchId) })
    })
  }

  const handleGenerate = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const nextResearch = file
        ? await researchApi.upload(
            (() => {
              const formData = new FormData()
              formData.append('file', file)
              formData.append('topic', form.topic)
              formData.append('category', form.category)
              return formData
            })(),
          )
        : await researchApi.generate(form)

      setForm((current) => ({
        ...current,
        topic: nextResearch.topic,
        sourceText: '',
      }))
      setFile(null)
      setActiveResearchState(nextResearch)
      await syncHistory(nextResearch.id)
      navigate(`/workspace?researchId=${nextResearch.id}`, { replace: true })
    } catch (submitError) {
      setError(getErrorMessage(submitError))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!activeResearch) {
      return
    }

    const shouldDelete = window.confirm(
      'Delete this research entry and its linked notes?',
    )

    if (!shouldDelete) {
      return
    }

    try {
      await researchApi.remove(activeResearch.id)
      await syncHistory()
      startTransition(() => {
        setSearchParams({})
      })
    } catch (deleteError) {
      setError(getErrorMessage(deleteError))
    }
  }

  const handleExport = async (format) => {
    if (!activeResearch) {
      return
    }

    try {
      const response = await researchApi.exportFile(activeResearch.id, format)
      downloadBlob(response.data, `${activeResearch.topic}.${format}`)
    } catch (exportError) {
      setError(getErrorMessage(exportError))
    }
  }

  const handleNoteChange = (event) => {
    const { name, value } = event.target
    setNoteDraft((current) => ({ ...current, [name]: value }))
  }

  const handleSaveNote = async (event) => {
    event.preventDefault()

    if (!activeResearch) {
      return
    }

    setSavingNote(true)
    setError('')

    try {
      const savedNote = await notesApi.create({
        researchId: activeResearch.id,
        title: noteDraft.title,
        category: noteDraft.category,
        noteContent: noteDraft.content,
      })

      setActiveResearch((current) => ({
        ...current,
        notes: [savedNote, ...(current?.notes || [])],
      }))
      setNoteDraft({
        title: `${activeResearch.topic} insight`,
        category: 'Insight',
        content: '',
      })
      await syncHistory(activeResearch.id)
    } catch (noteError) {
      setError(getErrorMessage(noteError))
    } finally {
      setSavingNote(false)
    }
  }

  if (loadingHistory) {
    return <LoadingScreen label="Opening your workspace..." />
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.78fr_1.22fr]">
      <div className="space-y-6">
        <form onSubmit={handleGenerate} className="panel rounded-[30px] p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-700/10 text-teal-700">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="eyebrow">Generate research</p>
              <h3 className="mt-3 text-2xl font-semibold text-slate-900">
                Ask a topic or analyze a source file
              </h3>
            </div>
          </div>

          <label className="mt-6 block text-sm font-medium text-slate-700">
            Research topic
            <input
              name="topic"
              value={form.topic}
              onChange={handleFormChange}
              placeholder="Example: Economic effects of green hydrogen adoption"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/85 px-4 py-3 text-slate-900 outline-none"
              required={!file}
            />
          </label>

          <label className="mt-4 block text-sm font-medium text-slate-700">
            Category
            <select
              name="category"
              value={form.category}
              onChange={handleFormChange}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/85 px-4 py-3 text-slate-900 outline-none"
            >
              {RESEARCH_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label className="mt-4 block text-sm font-medium text-slate-700">
            Extra context or research constraints
            <textarea
              name="sourceText"
              value={form.sourceText}
              onChange={handleFormChange}
              rows={6}
              placeholder="Add framing, goals, comparison criteria, or specific questions you want the AI to cover."
              className="mt-2 w-full rounded-[24px] border border-slate-200 bg-white/85 px-4 py-3 text-slate-900 outline-none"
            />
          </label>

          <label className="mt-4 block text-sm font-medium text-slate-700">
            Optional PDF/TXT/MD upload
            <div className="mt-2 rounded-[24px] border border-dashed border-slate-300 bg-white/70 px-4 py-5">
              <div className="flex items-center gap-3">
                <Upload className="h-5 w-5 text-slate-500" />
                <input
                  type="file"
                  accept=".pdf,.txt,.md,text/plain,application/pdf"
                  onChange={(event) => setFile(event.target.files?.[0] || null)}
                  className="w-full text-sm text-slate-600"
                />
              </div>
              {file ? (
                <p className="mt-3 text-sm text-slate-600">
                  Selected file: <span className="font-medium">{file.name}</span>
                </p>
              ) : null}
            </div>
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
            {submitting ? 'Generating research...' : 'Generate research'}
            <SearchCheck className="h-4 w-4" />
          </button>
        </form>

        <section className="panel rounded-[30px] p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="eyebrow">History</p>
              <h3 className="mt-3 text-xl font-semibold text-slate-900">
                Recent research
              </h3>
            </div>
            <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
              {history.length}
            </span>
          </div>

          <div className="mt-5 space-y-3">
            {history.length ? (
              history.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openResearch(item.id)}
                  className={`w-full rounded-[22px] border px-4 py-4 text-left transition ${
                    String(item.id) === String(selectedResearchId)
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white/70 text-slate-700 hover:bg-white'
                  }`}
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] opacity-70">
                    {item.category}
                  </p>
                  <p className="mt-2 font-semibold">{item.topic}</p>
                  <p className="mt-2 text-xs opacity-70">
                    {formatDateTime(item.created_at)}
                  </p>
                </button>
              ))
            ) : (
              <p className="text-sm leading-7 text-slate-600">
                Your research history will appear here once you generate the first entry.
              </p>
            )}
          </div>
        </section>
      </div>

      <div className="space-y-6">
        {activeResearch ? (
          <>
            <section className="panel rounded-[30px] p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="eyebrow">{activeResearch.category}</p>
                  <h2 className="mt-4 text-3xl font-semibold text-slate-900">
                    {activeResearch.topic}
                  </h2>
                  <p className="mt-3 text-sm text-slate-500">
                    Generated on {formatDateTime(activeResearch.created_at)}
                    {activeResearch.source_document
                      ? ` from ${activeResearch.source_document}`
                      : ''}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => handleExport('pdf')}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-white/60"
                  >
                    <Download className="h-4 w-4" />
                    PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExport('docx')}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-white/60"
                  >
                    <FileText className="h-4 w-4" />
                    DOCX
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="inline-flex items-center gap-2 rounded-full border border-rose-200 px-4 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              </div>
            </section>

            <section className="grid gap-6 2xl:grid-cols-[1.1fr_0.9fr]">
              <article className="panel rounded-[30px] p-6">
                <p className="eyebrow">Executive summary</p>
                <p className="mt-5 whitespace-pre-line text-sm leading-8 text-slate-700">
                  {activeResearch.summary}
                </p>

                <div className="mt-8">
                  <h3 className="text-xl font-semibold text-slate-900">
                    Key points
                  </h3>
                  <ul className="mt-4 space-y-3">
                    {activeResearch.key_points.map((point) => (
                      <li
                        key={point}
                        className="panel-muted rounded-[22px] px-4 py-3 text-sm leading-7 text-slate-700"
                      >
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>

              <article className="panel rounded-[30px] p-6">
                <p className="eyebrow">Suggested verification sources</p>
                <div className="mt-5 space-y-3">
                  {activeResearch.references.map((reference) => (
                    <div
                      key={reference}
                      className="panel-muted rounded-[22px] px-4 py-3 text-sm leading-7 text-slate-700"
                    >
                      {reference}
                    </div>
                  ))}
                </div>

                <div className="mt-8">
                  <h3 className="text-xl font-semibold text-slate-900">
                    Follow-up questions
                  </h3>
                  <div className="mt-4 space-y-3">
                    {activeResearch.follow_up_questions.map((question) => (
                      <div
                        key={question}
                        className="rounded-[22px] border border-dashed border-slate-300 px-4 py-3 text-sm leading-7 text-slate-700"
                      >
                        {question}
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            </section>

            <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
              <article className="panel rounded-[30px] p-6">
                <p className="eyebrow">Detailed explanation</p>
                <div className="mt-5 whitespace-pre-line text-sm leading-8 text-slate-700">
                  {activeResearch.detailed_content}
                </div>
              </article>

              <form onSubmit={handleSaveNote} className="panel rounded-[30px] p-6">
                <p className="eyebrow">Quick note capture</p>
                <h3 className="mt-4 text-2xl font-semibold text-slate-900">
                  Save what matters before you move on
                </h3>

                <label className="mt-5 block text-sm font-medium text-slate-700">
                  Note title
                  <input
                    name="title"
                    value={noteDraft.title}
                    onChange={handleNoteChange}
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/85 px-4 py-3 text-slate-900 outline-none"
                    required
                  />
                </label>

                <label className="mt-4 block text-sm font-medium text-slate-700">
                  Category
                  <select
                    name="category"
                    value={noteDraft.category}
                    onChange={handleNoteChange}
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/85 px-4 py-3 text-slate-900 outline-none"
                  >
                    {['Insight', 'Citation', 'Question', 'Action Item', 'Summary'].map(
                      (category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ),
                    )}
                  </select>
                </label>

                <label className="mt-4 block text-sm font-medium text-slate-700">
                  Note content
                  <textarea
                    name="content"
                    value={noteDraft.content}
                    onChange={handleNoteChange}
                    rows={8}
                    className="mt-2 w-full rounded-[24px] border border-slate-200 bg-white/85 px-4 py-3 text-slate-900 outline-none"
                    placeholder="Capture decisions, evidence to validate, or immediate next steps."
                    required
                  />
                </label>

                <button
                  type="submit"
                  disabled={savingNote}
                  className="mt-5 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingNote ? 'Saving note...' : 'Save note'}
                </button>
              </form>
            </section>

            <section className="panel rounded-[30px] p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="eyebrow">Linked notes</p>
                  <h3 className="mt-4 text-2xl font-semibold text-slate-900">
                    Notes saved for this research
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/notes')}
                  className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-white/60"
                >
                  Manage all notes
                </button>
              </div>

              <div className="mt-5 grid gap-4 xl:grid-cols-2">
                {activeResearch.notes.length ? (
                  activeResearch.notes.map((note) => (
                    <article key={note.id} className="panel-muted rounded-[24px] p-5">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">
                        {note.category}
                      </p>
                      <h4 className="mt-3 text-lg font-semibold text-slate-900">
                        {note.title}
                      </h4>
                      <p className="mt-3 text-sm leading-7 text-slate-600">
                        {note.note_content}
                      </p>
                    </article>
                  ))
                ) : (
                  <div className="text-sm leading-7 text-slate-600">
                    No notes linked yet. Use the note capture form to save the strongest insights.
                  </div>
                )}
              </div>
            </section>
          </>
        ) : (
          <EmptyState
            title="No active research selected"
            description="Generate a new topic or choose a past research entry from the history column to start reviewing summaries and notes."
          />
        )}
      </div>
    </div>
  )
}

export default ResearchWorkspacePage
