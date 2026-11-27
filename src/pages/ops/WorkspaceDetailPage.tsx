import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { ROLES, activeUsers, timeAgo, type Role } from './data'
import { useOps } from './store'
import { AuditList } from './AuditLogPage'
import { Avatar, COL_HEAD, FilterPills, OutlineButton, Panel, StatCard, StatusTag } from './ui'

type Tab = 'users' | 'activity'

export default function WorkspaceDetailPage() {
  const { id } = useParams()
  const { workspaces, audit, logIn, resend, revoke } = useOps()
  const [tab, setTab] = useState<Tab>('users')
  const [role, setRole] = useState<Role | 'all'>('all')
  const ws = workspaces.find(w => w.id === id)

  if (!ws) {
    return (
      <div className="p-8 text-sm text-brand-text-secondary">
        This workspace doesn't exist or its invitation was revoked.{' '}
        <Link to="/ops/workspaces" className="font-semibold text-yuzu-900 hover:underline">Back to workspaces</Link>
      </div>
    )
  }

  const isActive = ws.status === 'active'
  const activity = audit.filter(a => a.workspaceId === ws.id)
  const people = ws.users.filter(u => role === 'all' || u.role === role)

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4 px-5 lg:px-8 py-5 border-b border-brand-border bg-white">
        <div className="min-w-0">
          <Link to="/ops/workspaces" className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-text-secondary hover:text-brand-text mb-2">
            <ChevronLeft className="w-3.5 h-3.5" /> Workspaces
          </Link>
          <div className="flex items-center gap-3">
            <Avatar name={ws.name} />
            <div className="min-w-0">
              <h1 className="text-2xl font-bold text-yuzu-900 truncate">{ws.name}</h1>
              <p className="text-sm text-brand-text-secondary">{ws.domain} · Admin: {ws.admin.name} ({ws.admin.email})</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {isActive ? (
            <>
              <StatusTag tone="active">Active</StatusTag>
              <OutlineButton onClick={() => logIn(ws.id)}>Log in</OutlineButton>
            </>
          ) : (
            <>
              <StatusTag tone="invited">Invited {timeAgo(ws.invitedAt)}</StatusTag>
              <OutlineButton onClick={() => resend(ws.id)}>Resend</OutlineButton>
              <button
                onClick={() => { if (confirm(`Revoke the invitation for ${ws.admin.name}?`)) revoke(ws.id) }}
                className="text-sm text-brand-text-secondary hover:text-red-700"
              >
                Revoke
              </button>
            </>
          )}
        </div>
      </header>

      <div className="p-5 lg:p-8 space-y-6">
        {isActive && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard label="People" value={ws.users.length} sub={`${activeUsers(ws)} active`} />
            <StatCard label="Groups" value={ws.groups} />
            <StatCard label="Messages" value={ws.messages.toLocaleString()} sub="this month" />
            <StatCard label="Tasks" value={ws.tasks.toLocaleString()} sub="this month" />
          </div>
        )}

        <Panel>
          <FilterPills<Tab>
            value={tab}
            onChange={setTab}
            options={[
              { id: 'users', label: 'People', count: ws.users.length },
              { id: 'activity', label: 'Activity', count: activity.length },
            ]}
          />
          <div className="mt-5">
            {tab === 'activity' ? (
              <AuditList entries={activity} />
            ) : ws.users.length === 0 ? (
              <p className="text-sm text-brand-text-secondary text-center py-10">
                No one has joined yet. {ws.admin.name} hasn't accepted the invitation.
              </p>
            ) : (
              <>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {(['all', ...ROLES] as const).map(r => {
                    const n = r === 'all' ? ws.users.length : ws.users.filter(u => u.role === r).length
                    const on = role === r
                    return (
                      <button
                        key={r}
                        onClick={() => setRole(r)}
                        className={`h-7 px-3 rounded-full text-xs font-medium border transition-colors whitespace-nowrap ${
                          on ? 'bg-yuzu-50 border-yuzu-300 text-yuzu-900' : 'bg-white border-brand-border text-brand-text-secondary hover:bg-neutral-50'
                        }`}
                      >
                        {r === 'all' ? 'All roles' : r} <span className="tabular-nums opacity-70">{n}</span>
                      </button>
                    )
                  })}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm min-w-[620px]">
                    <thead>
                      <tr className={`${COL_HEAD} border-b border-brand-border`}>
                        <th className="text-left font-semibold pl-0 pr-3 py-2">Name</th>
                        <th className="text-left font-semibold px-3 py-2">Role</th>
                        <th className="text-left font-semibold px-3 py-2">Last active</th>
                        <th className="text-left font-semibold px-3 py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {people.map(u => (
                        <tr key={u.email} className="border-b border-brand-border last:border-0">
                          <td className="pl-0 pr-3 py-2">
                            <p className="font-semibold text-brand-text">{u.name}</p>
                            <p className="text-xs text-brand-text-secondary">{u.email}</p>
                          </td>
                          <td className="px-3 py-2">
                            <span className={`px-2 py-0.5 rounded-md text-xs font-medium whitespace-nowrap ${
                              u.role === 'Admin' ? 'bg-yuzu-50 text-yuzu-900' : 'bg-neutral-100 text-brand-text'
                            }`}>{u.role}</span>
                          </td>
                          <td className="px-3 py-2 text-brand-text-secondary">{u.lastActive}</td>
                          <td className="px-3 py-2">
                            <StatusTag tone={u.status === 'active' ? 'active' : 'invited'}>{u.status}</StatusTag>
                          </td>
                        </tr>
                      ))}
                      {people.length === 0 && (
                        <tr><td colSpan={4} className="text-center text-brand-text-secondary py-8">No one with this role.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </Panel>
      </div>
    </>
  )
}
