import { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, ChevronDown, FileText, Mail, MessageSquare, Phone, Search, Sparkles } from 'lucide-react'

type Channel = 'chat' | 'email' | 'calls' | 'documents'
type Period = 'day' | 'week' | 'month'
type Status = 'approved' | 'draft' | 'none'

interface Citation { n: number; source: string; quote: string }
interface Insight {
  id: string
  question: string
  variants: string[]
  channels: Partial<Record<Channel, number>>
  firstAsked: string
  lastAsked: string
  timesAsked: number
  previous: number
  series: number[]
  status: Status
  answer?: { summary: string; points?: string[]; citations: Citation[] }
}

// Mirrors the backend's recurring-question shape; similar phrasings are grouped under one question.
const INSIGHTS: Insight[] = [
  {
    id: 'api-rate-limit',
    question: 'What is the API rate limit, and what happens when it’s hit?',
    variants: ['API limiy', 'What happens when the API request limit is hit?', 'What is the rate limit for API requests per workspace?'],
    channels: { chat: 4, documents: 2 },
    firstAsked: '4 Oct 2026',
    lastAsked: '18 Oct 2026',
    timesAsked: 6,
    previous: 2,
    series: [0, 0, 0, 1, 2, 1, 2],
    status: 'approved',
    answer: {
      summary: 'The API allows 100 requests per second per workspace. Short bursts above the limit are allowed up to the burst limit.',
      points: ['Requests above the limit get HTTP 429 with a Retry-After header [1].', 'The limit is 100 requests per second per workspace; short bursts are allowed up to the burst limit [2].'],
      citations: [
        { n: 1, source: 'API reference · Errors', quote: 'Requests above the limit receive HTTP 429 with a Retry-After header.' },
        { n: 2, source: 'API reference · Rate limits', quote: 'The API allows 100 requests per second per workspace. Short bursts above the limit are allowed up to the burst limit.' },
      ],
    },
  },
  {
    id: 'growth-plan',
    question: 'Which features are included in the Growth plan?',
    variants: [],
    channels: { documents: 2, email: 1 },
    firstAsked: '4 Oct 2026',
    lastAsked: '16 Oct 2026',
    timesAsked: 3,
    previous: 3,
    series: [0, 1, 0, 0, 1, 0, 1],
    status: 'approved',
    answer: {
      summary: 'The Growth plan includes 25 seats and SAML single sign-on. Invoices are available, and customers can upgrade to Scale mid-cycle with a prorated difference.',
      citations: [{ n: 1, source: 'Pricing & plans.pdf · p.2', quote: 'Growth: 25 seats, SAML SSO, invoicing. Upgrades to Scale are prorated.' }],
    },
  },
  {
    id: 'sso-okta',
    question: 'How do I set up SSO with Okta?',
    variants: ['okta sso setup', 'Can we connect Okta?'],
    channels: { chat: 3, calls: 2, email: 1 },
    firstAsked: '9 Oct 2026',
    lastAsked: '19 Oct 2026',
    timesAsked: 6,
    previous: 1,
    series: [0, 0, 1, 1, 0, 2, 2],
    status: 'none',
  },
  {
    id: 'data-export',
    question: 'Can we export all conversation history?',
    variants: ['export chats csv'],
    channels: { email: 2, chat: 1 },
    firstAsked: '11 Oct 2026',
    lastAsked: '17 Oct 2026',
    timesAsked: 3,
    previous: 0,
    series: [0, 0, 1, 0, 1, 1, 0],
    status: 'draft',
    answer: {
      summary: 'Admins can export conversations as CSV from Settings → Data. Exports include messages, participants and timestamps.',
      citations: [{ n: 1, source: 'Admin guide · Data', quote: 'Settings → Data → Export conversations (CSV).' }],
    },
  },
  {
    id: 'refund-window',
    question: 'What is the refund window for annual plans?',
    variants: [],
    channels: { calls: 2 },
    firstAsked: '13 Oct 2026',
    lastAsked: '15 Oct 2026',
    timesAsked: 2,
    previous: 4,
    series: [0, 0, 0, 1, 1, 0, 0],
    status: 'none',
  },
]

const CHANNEL_META: Record<Channel, { label: string; icon: typeof MessageSquare }> = {
  chat: { label: 'Chat', icon: MessageSquare },
  email: { label: 'Email', icon: Mail },
  calls: { label: 'Calls', icon: Phone },
  documents: { label: 'Documents', icon: FileText },
}

const STATUS_META: Record<Status, { label: string; className: string }> = {
  approved: { label: 'Approved answer', className: 'bg-stem-50 text-stem-600' },
  draft: { label: 'Draft answer', className: 'bg-yuzu-50 text-yuzu-800' },
  none: { label: 'No answer yet', className: 'bg-red-50 text-red-700' },
}

const PERIOD_LABELS: Record<Period, string[]> = {
  day: ['00', '04', '08', '12', '16', '20', '24'],
  week: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
  month: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7'],
}

const TABS = [
  { id: 'recurring', label: 'Recurring questions' },
  { id: 'gaps', label: 'Knowledge gaps' },
  { id: 'trends', label: 'Trends' },
  { id: 'opportunities', label: 'Opportunities' },
] as const
type Tab = (typeof TABS)[number]['id']

function Sparkline({ series, labels }: { series: number[]; labels: string[] }) {
  const max = Math.max(1, ...series)
  return (
    <div className="flex items-end gap-1.5" aria-hidden="true">
      {series.map((v, i) => (
        <div key={i} className="flex flex-col items-center gap-1">
          <div className="w-3 h-8 flex items-end rounded-sm bg-neutral-100">
            <div className={`w-full rounded-sm ${v ? 'bg-yuzu-400' : ''}`} style={{ height: `${(v / max) * 100}%` }} />
          </div>
          <span className="text-[9px] leading-none text-neutral-400">{labels[i]}</span>
        </div>
      ))}
    </div>
  )
}

function Trend({ now, before }: { now: number; before: number }) {
  if (now === before) return <span className="text-xs text-brand-text-secondary">same as last period</span>
  const up = now > before
  const Icon = up ? ArrowUpRight : ArrowDownRight
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${up ? 'text-red-700' : 'text-stem-600'}`}>
      <Icon className="w-3.5 h-3.5" />
      {up ? '+' : '−'}{Math.abs(now - before)} vs last period
    </span>
  )
}

function InsightRow({ item, period }: { item: Insight; period: Period }) {
  const [open, setOpen] = useState(false)
  const status = STATUS_META[item.status]
  return (
    <li className="border-b border-brand-border last:border-0">
      <div className="grid grid-cols-[72px_1fr_auto] lg:grid-cols-[72px_1fr_150px_190px] gap-4 items-start px-5 py-4">
        <div className="text-center pt-0.5">
          <p className="text-2xl font-bold text-brand-text leading-none">{item.timesAsked}</p>
          <p className="text-[11px] text-brand-text-secondary mt-1">times asked</p>
        </div>

        <div className="min-w-0">
          <p className="font-semibold text-brand-text">{item.question}</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-1.5">
            {(Object.entries(item.channels) as [Channel, number][]).map(([ch, n]) => {
              const { label, icon: Icon } = CHANNEL_META[ch]
              return (
                <span key={ch} className="inline-flex items-center gap-1 text-xs text-brand-text-secondary">
                  <Icon className="w-3.5 h-3.5" /> {label} {n}
                </span>
              )
            })}
            <span className="text-xs text-brand-text-secondary">First {item.firstAsked} · last {item.lastAsked}</span>
            <Trend now={item.timesAsked} before={item.previous} />
          </div>
          {item.variants.length > 0 && (
            <p className="text-xs text-brand-text-tertiary mt-1.5 truncate">
              Also asked as: {item.variants.map(v => `“${v}”`).join(', ')}
            </p>
          )}
        </div>

        <div className="hidden lg:block pt-1">
          <Sparkline series={item.series} labels={PERIOD_LABELS[period]} />
        </div>

        <div className="flex flex-col items-end gap-2">
          <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${status.className}`}>{status.label}</span>
          {item.status === 'none' ? (
            <button type="button" className="text-sm font-semibold px-4 py-2 rounded-full bg-yuzu-400 hover:bg-yuzu-300 text-brand-text transition-colors">
              Write answer
            </button>
          ) : (
            <button
              type="button"
              aria-expanded={open}
              aria-controls={`ans-${item.id}`}
              onClick={() => setOpen(o => !o)}
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-text hover:text-yuzu-900 transition-colors"
            >
              {open ? 'Hide answer' : item.status === 'draft' ? 'Review draft' : 'View answer'}
              <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {open && item.answer && (
        <div id={`ans-${item.id}`} className="mx-5 mb-4 ml-[108px] rounded-xl bg-neutral-50 border border-brand-border p-4">
          <p className="text-sm text-brand-text">{item.answer.summary}</p>
          {item.answer.points && (
            <ul className="mt-2 space-y-1 list-disc pl-5 text-sm text-brand-text">
              {item.answer.points.map(p => <li key={p}>{p}</li>)}
            </ul>
          )}
          <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-text-secondary mt-3 mb-1.5">Sources</p>
          <ul className="space-y-1.5">
            {item.answer.citations.map(c => (
              <li key={c.n} className="flex gap-2 text-xs">
                <span className="shrink-0 w-5 h-5 rounded-full bg-white border border-brand-border flex items-center justify-center font-semibold text-brand-text">{c.n}</span>
                <span className="text-brand-text-secondary"><span className="font-medium text-brand-text">{c.source}</span> — “{c.quote}”</span>
              </li>
            ))}
          </ul>
          {item.status === 'draft' && (
            <div className="flex gap-2 mt-4">
              <button type="button" className="text-sm font-semibold px-4 py-2 rounded-full bg-yuzu-400 hover:bg-yuzu-300 text-brand-text transition-colors">Approve answer</button>
              <button type="button" className="text-sm font-semibold px-4 py-2 rounded-full border border-brand-border bg-white text-brand-text hover:bg-neutral-50 transition-colors">Edit</button>
            </div>
          )}
        </div>
      )}
    </li>
  )
}

export default function InsightsPage() {
  const [tab, setTab] = useState<Tab>('recurring')
  const [period, setPeriod] = useState<Period>('week')
  const [channel, setChannel] = useState<Channel | 'all'>('all')
  const [sort, setSort] = useState<'asked' | 'rising' | 'recent'>('asked')
  const [query, setQuery] = useState('')

  const gaps = INSIGHTS.filter(i => i.status === 'none')
  const totalAsked = INSIGHTS.reduce((n, i) => n + i.timesAsked, 0)
  const answeredShare = Math.round((INSIGHTS.filter(i => i.status === 'approved').reduce((n, i) => n + i.timesAsked, 0) / totalAsked) * 100)

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return INSIGHTS
      .filter(i => tab !== 'gaps' || i.status === 'none')
      .filter(i => channel === 'all' || i.channels[channel])
      .filter(i => !q || [i.question, ...i.variants].some(s => s.toLowerCase().includes(q)))
      .sort((a, b) =>
        sort === 'rising' ? (b.timesAsked - b.previous) - (a.timesAsked - a.previous)
        : sort === 'recent' ? Date.parse(b.lastAsked) - Date.parse(a.lastAsked)
        : b.timesAsked - a.timesAsked)
  }, [tab, channel, sort, query])

  const KPIS = [
    { label: 'Questions asked', value: totalAsked, note: '+8 vs last week' },
    { label: 'Recurring topics', value: INSIGHTS.length, note: 'similar phrasings grouped' },
    { label: 'Answered from approved answers', value: `${answeredShare}%`, note: 'of questions asked' },
    { label: 'Knowledge gaps', value: gaps.length, note: 'asked, nothing answers them' },
  ]

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <p className="text-sm text-brand-text-secondary max-w-xl">
          What people keep asking across chat, email, calls and documents — and where you don’t have an answer yet.
        </p>
        <div role="radiogroup" aria-label="Period" className="inline-flex p-1 rounded-full bg-neutral-100">
          {(['day', 'week', 'month'] as Period[]).map(p => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={period === p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-colors ${period === p ? 'bg-white text-brand-text shadow-sm' : 'text-brand-text-secondary hover:text-brand-text'}`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {KPIS.map(k => (
          <div key={k.label} className="bg-white rounded-2xl border border-brand-border p-4">
            <p className="text-xs text-brand-text-secondary">{k.label}</p>
            <p className="text-2xl font-bold text-brand-text mt-1">{k.value}</p>
            <p className="text-[11px] text-brand-text-tertiary mt-0.5">{k.note}</p>
          </div>
        ))}
      </div>

      <div role="tablist" aria-label="Insights" className="flex gap-6 border-b border-brand-border mb-4 overflow-x-auto">
        {TABS.map(t => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`relative pb-3 text-sm font-medium whitespace-nowrap transition-colors ${tab === t.id ? 'text-brand-text' : 'text-brand-text-secondary hover:text-brand-text'}`}
          >
            {t.label}
            {t.id === 'gaps' && <span className="ml-1.5 text-[11px] font-semibold px-1.5 py-0.5 rounded-full bg-red-50 text-red-700">{gaps.length}</span>}
            {tab === t.id && <span className="absolute left-0 right-0 -bottom-px h-0.5 rounded-full bg-yuzu-400" />}
          </button>
        ))}
      </div>

      {(tab === 'recurring' || tab === 'gaps') && (
        <>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search questions"
                aria-label="Search questions"
                className="w-full pl-10 pr-4 py-2.5 rounded-full border border-brand-border bg-white text-sm text-brand-text placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-yuzu-400"
              />
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Channel">
              {(['all', 'chat', 'email', 'calls', 'documents'] as const).map(c => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={channel === c}
                  onClick={() => setChannel(c)}
                  className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${channel === c ? 'bg-yuzu-50 border-yuzu-100 text-yuzu-900 font-medium' : 'bg-white border-brand-border text-brand-text-secondary hover:text-brand-text'}`}
                >
                  {c === 'all' ? 'All channels' : CHANNEL_META[c].label}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm text-brand-text-secondary">
              Sort
              <select
                value={sort}
                onChange={e => setSort(e.target.value as typeof sort)}
                className="py-2 pl-3 pr-8 rounded-full border border-brand-border bg-white text-sm text-brand-text focus:outline-none focus:ring-2 focus:ring-yuzu-400"
              >
                <option value="asked">Most asked</option>
                <option value="rising">Rising</option>
                <option value="recent">Most recent</option>
              </select>
            </label>
          </div>

          {tab === 'gaps' && (
            <p className="text-sm text-brand-text-secondary mb-3">
              People asked these, but no document or approved answer covers them. Writing an answer here lets the AI reply next time.
            </p>
          )}

          <div className="bg-white rounded-2xl border border-brand-border">
            {rows.length ? (
              <ul>{rows.map(i => <InsightRow key={i.id} item={i} period={period} />)}</ul>
            ) : (
              <p className="px-5 py-10 text-center text-sm text-brand-text-secondary">No questions match these filters.</p>
            )}
          </div>
        </>
      )}

      {tab === 'trends' && (
        <div className="bg-white rounded-2xl border border-brand-border p-5">
          <h2 className="font-semibold text-brand-text mb-1">Rising this {period}</h2>
          <p className="text-sm text-brand-text-secondary mb-4">Topics asked more often than in the previous {period}.</p>
          <ul className="space-y-3">
            {[...INSIGHTS].filter(i => i.timesAsked > i.previous).sort((a, b) => (b.timesAsked - b.previous) - (a.timesAsked - a.previous)).map(i => (
              <li key={i.id} className="flex items-center gap-4">
                <span className="flex-1 min-w-0 text-sm text-brand-text truncate">{i.question}</span>
                <Sparkline series={i.series} labels={PERIOD_LABELS[period]} />
                <Trend now={i.timesAsked} before={i.previous} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === 'opportunities' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {gaps.map(g => (
            <div key={g.id} className="bg-white rounded-2xl border border-brand-border p-5">
              <div className="flex items-center gap-2 text-yuzu-800 text-xs font-semibold mb-2"><Sparkles className="w-4 h-4" /> Suggested</div>
              <p className="font-semibold text-brand-text">Add an answer for “{g.question}”</p>
              <p className="text-sm text-brand-text-secondary mt-1">Asked {g.timesAsked} times; nothing in your documents answers it.</p>
              <button type="button" className="mt-4 text-sm font-semibold px-4 py-2 rounded-full bg-yuzu-400 hover:bg-yuzu-300 text-brand-text transition-colors">Write answer</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
