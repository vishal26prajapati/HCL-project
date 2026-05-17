import {
  ArrowRight,
  BrainCircuit,
  FileOutput,
  FolderKanban,
  NotebookPen,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const featureCards = [
  {
    icon: BrainCircuit,
    title: 'AI research generation',
    description:
      'Turn a question, hypothesis, or topic into a structured briefing with summary, key points, and deeper analysis.',
  },
  {
    icon: FolderKanban,
    title: 'History and organization',
    description:
      'Keep every research run inside a searchable history so students, analysts, and teams can reopen threads quickly.',
  },
  {
    icon: NotebookPen,
    title: 'Actionable notes',
    description:
      'Capture insights, citations, and next steps in categorized notes tied directly to each research entry.',
  },
  {
    icon: FileOutput,
    title: 'Report export',
    description:
      'Download polished PDF or DOCX reports that package the AI briefing and your notes into a shareable artifact.',
  },
]

function HomePage() {
  return (
    <div className="px-4 py-4 md:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="panel rounded-[36px] px-6 py-10 md:px-10 md:py-12">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div className="hero-glow">
              <p className="eyebrow">Full-stack research assistant</p>
              <h1 className="font-display mt-6 max-w-3xl text-5xl leading-[0.95] text-slate-900 md:text-7xl">
                Research at the speed of curiosity.
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">
                Ask better questions, summarize dense material, store every research thread, and export working reports from one AI-powered workspace.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  Start building your library
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-full border border-slate-300 px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-white/60"
                >
                  Sign in
                </Link>
              </div>
            </div>

            <div className="grid gap-4">
              <div className="panel-muted rounded-[30px] p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-teal-700">
                  Built for researchers
                </p>
                <p className="mt-4 text-3xl font-semibold text-slate-900">
                  Topic in.
                  <br />
                  Structured output out.
                </p>
                <p className="mt-4 text-sm leading-7 text-slate-600">
                  JWT-secured auth, MySQL persistence, document upload, research notes, and export-ready summaries.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="panel-muted rounded-[26px] p-5">
                  <p className="text-sm font-medium text-slate-600">Backend</p>
                  <p className="mt-2 text-xl font-semibold text-slate-900">
                    Express + Sequelize + MySQL
                  </p>
                </div>
                <div className="panel-muted rounded-[26px] p-5">
                  <p className="text-sm font-medium text-slate-600">Frontend</p>
                  <p className="mt-2 text-xl font-semibold text-slate-900">
                    React + Router + Tailwind
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-2 xl:grid-cols-4">
          {featureCards.map(({ icon: Icon, title, description }) => (
            <article key={title} className="panel rounded-[30px] p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-700/10 text-teal-700">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-6 text-xl font-semibold text-slate-900">{title}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">{description}</p>
            </article>
          ))}
        </section>

        <section className="panel rounded-[36px] px-6 py-10 md:px-10">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="eyebrow">Workflow</p>
              <h2 className="mt-5 text-3xl font-semibold text-slate-900 md:text-4xl">
                From question to report without losing the trail.
              </h2>
            </div>
            <div className="grid gap-4">
              {[
                'Enter a topic or upload a PDF/TXT source.',
                'Generate AI summary, key points, explanation, and suggested verification sources.',
                'Store the result in MySQL, add notes, and export PDF or DOCX reports.',
              ].map((step, index) => (
                <div key={step} className="panel-muted rounded-[24px] p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                    Step {index + 1}
                  </p>
                  <p className="mt-3 text-base leading-7 text-slate-700">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default HomePage
