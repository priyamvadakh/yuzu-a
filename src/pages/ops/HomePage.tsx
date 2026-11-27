import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { STAFF_NAME, activeUsers, timeAgo } from './data'
import { useOps } from './store'
import InviteAdminButton from './InviteAdmin'
import { Avatar, COL_HEAD, Panel, StatCard } from './ui'

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

const dash = <span className="text-neutral-400">—</span>

export default function HomePage() {
  const navigate = useNavigate()
  const { workspaces } = useOps()
  const active = workspaces.filter(w => w.status === 'active')
  const invited = workspaces.length - active.length
  const people = active.reduce((s, w) => s + w.users.length, 0)
  const online = active.reduce((s, w) => s + activeUsers(w), 0)
  const messages = active.reduce((s, w) => s + w.messages, 0)
  const voiceNotes = active.reduce((s, w) => s + w.voiceNotes, 0)
  const aiCost = active.reduce((s, w) => s + w.aiCost, 0)
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4 px-5 lg:px-8 py-5 border-b border-brand-border bg-white">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-yuzu-900">{greeting()}, {STAFF_NAME} 👋</h1>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-text-secondary mt-1">{today}</p>
        </div>
        <InviteAdminButton />
      </header>

      <div className="p-5 lg:p-8 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
          <StatCard label="Active workspaces" value={active.length} sub={`${invited} invitation${invited === 1 ? '' : 's'} open`} />
          <StatCard label="People" value={people} sub={`${online} active · ${people - online} invited`} />
          <StatCard label="Messages" value={messages.toLocaleString()} sub="this month" />
          <StatCard label="Voice notes" value={voiceNotes.toLocaleString()} sub="this month" />
          <StatCard label="AI processing cost" value={`$${aiCost.toFixed(2)}`} sub="transcription · translation · summary" />
        </div>

        <Panel>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-brand-text">Workspaces</h2>
            <Link to="/ops/workspaces" className="flex items-center gap-1 text-sm font-semibold text-yuzu-900 hover:underline">
              All workspaces <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className={`${COL_HEAD} border-b border-brand-border`}>
                  <th className="text-left font-semibold px-3 py-3">Workspace</th>
                  <th className="text-right font-semibold px-3 py-3">People</th>
                  <th className="text-right font-semibold px-3 py-3">Active</th>
                  <th className="text-right font-semibold px-3 py-3">Messages</th>
                  <th className="text-right font-semibold px-3 py-3">Voice notes</th>
                  <th className="text-right font-semibold px-3 py-3">AI cost</th>
                </tr>
              </thead>
              <tbody>
                {workspaces.slice(0, 6).map(w => {
                  const isActive = w.status === 'active'
                  return (
                    <tr
                      key={w.id}
                      onClick={() => navigate(`/ops/workspaces/${w.id}`)}
                      className="border-b border-brand-border last:border-0 hover:bg-neutral-50 cursor-pointer"
                    >
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={w.name} />
                          <div className="min-w-0">
                            <p className="font-semibold text-brand-text truncate">{w.name}</p>
                            <p className="text-brand-text-secondary truncate">{isActive ? w.domain : `Invited ${timeAgo(w.invitedAt)}`}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums">{isActive ? w.users.length : dash}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{isActive ? activeUsers(w) : dash}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{isActive ? w.messages.toLocaleString() : dash}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{isActive ? w.voiceNotes.toLocaleString() : dash}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{isActive ? `$${w.aiCost.toFixed(2)}` : dash}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </>
  )
}
