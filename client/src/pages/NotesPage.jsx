import { useDeferredValue, useEffect, useState } from 'react'
import { Pencil, Search, Trash2 } from 'lucide-react'

import EmptyState from '../components/EmptyState.jsx'
import LoadingScreen from '../components/LoadingScreen.jsx'
import NoteEditor from '../components/NoteEditor.jsx'
import { NOTE_CATEGORIES } from '../utils/constants.js'
import { formatDateTime } from '../utils/format.js'
import {
  getErrorMessage,
  notesApi,
  researchApi,
} from '../services/api.js'

function NotesPage() {
  const [notes, setNotes] = useState([])
  const [researchOptions, setResearchOptions] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const deferredSearch = useDeferredValue(search)
  const [category, setCategory] = useState('')
  const [saving, setSaving] = useState(false)
  const [editingNote, setEditingNote] = useState(null)
  const [error, setError] = useState('')

  const loadNotes = async () => {
    const data = await notesApi.list({
      search: deferredSearch,
      category,
    })
    setNotes(data)
  }

  useEffect(() => {
    let active = true

    const load = async () => {
      setLoading(true)
      setError('')

      try {
        const [notesData, researchData] = await Promise.all([
          notesApi.list({ search: deferredSearch, category }),
          researchApi.list(),
        ])

        if (!active) {
          return
        }

        setNotes(notesData)
        setResearchOptions(researchData)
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

    load()

    return () => {
      active = false
    }
  }, [category, deferredSearch])

  const handleSave = async (payload) => {
    setSaving(true)
    setError('')

    try {
      if (editingNote) {
        await notesApi.update(editingNote.id, {
          title: payload.title,
          category: payload.category,
          noteContent: payload.noteContent,
        })
      } else {
        await notesApi.create({
          researchId: payload.researchId,
          title: payload.title,
          category: payload.category,
          noteContent: payload.noteContent,
        })
      }

      setEditingNote(null)
      await loadNotes()
    } catch (saveError) {
      setError(getErrorMessage(saveError))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (noteId) => {
    const shouldDelete = window.confirm('Delete this note?')

    if (!shouldDelete) {
      return
    }

    try {
      await notesApi.remove(noteId)
      await loadNotes()
    } catch (deleteError) {
      setError(getErrorMessage(deleteError))
    }
  }

  if (loading) {
    return <LoadingScreen label="Loading your saved notes..." />
  }

  return (
    <div className="space-y-6">
      <NoteEditor
        key={editingNote ? `edit-${editingNote.id}` : 'create-note'}
        mode={editingNote ? 'edit' : 'create'}
        initialValues={
          editingNote
            ? {
                researchId: editingNote.research_id,
                title: editingNote.title,
                category: editingNote.category,
                noteContent: editingNote.note_content,
              }
            : undefined
        }
        onSubmit={handleSave}
        onCancel={() => setEditingNote(null)}
        researchOptions={researchOptions}
        submitting={saving}
      />

      <section className="panel rounded-[30px] p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Knowledge library</p>
            <h3 className="mt-4 text-2xl font-semibold text-slate-900">
              Search and refine your notes
            </h3>
          </div>

          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search notes"
                className="rounded-full border border-slate-200 bg-white/85 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none"
              />
            </div>

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="rounded-full border border-slate-200 bg-white/85 px-4 py-3 text-sm text-slate-900 outline-none"
            >
              <option value="">All categories</option>
              {NOTE_CATEGORIES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error ? (
          <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

        <div className="mt-6 grid gap-4 xl:grid-cols-2">
          {notes.length ? (
            notes.map((note) => (
              <article key={note.id} className="panel-muted rounded-[26px] p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">
                      {note.category}
                    </p>
                    <h4 className="mt-3 text-xl font-semibold text-slate-900">
                      {note.title}
                    </h4>
                    <p className="mt-2 text-sm text-slate-500">
                      Linked to: {note.research?.topic || 'Research entry'}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingNote(note)}
                      className="rounded-full border border-slate-300 p-2 text-slate-600 transition hover:bg-white"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(note.id)}
                      className="rounded-full border border-rose-200 p-2 text-rose-600 transition hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-7 text-slate-600">
                  {note.note_content}
                </p>

                <p className="mt-4 text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                  Updated {formatDateTime(note.updated_at)}
                </p>
              </article>
            ))
          ) : (
            <div className="xl:col-span-2">
              <EmptyState
                title="No notes match this view"
                description="Create a note from the editor above or widen the filters to surface more of your saved research insights."
              />
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default NotesPage
