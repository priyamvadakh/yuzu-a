import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { timeAgo, type WorkspaceStatus } from './data'
import { useOps } from './store'
import InviteAdminButton from './InviteAdmin'
import { Avatar, COL_HEAD, FilterPills, OutlineButton, PageHeader, Panel, StatusTag } from './ui'

type Filter = WorkspaceStatus | 'all'

const dash = <span className="text-neutral-400">—</span>

export default function WorkspacesPage() {
  const navigate = useNavigate()
  const { workspaces, resend, revoke, logIn } = useOps()
  const [filter, setFilter] = useState<Filter>('all')

  const count = (s: WorkspaceStatus) => workspaces.filter(w => w.status === s).length
  const rows = workspaces.filter(w => filter === 'all' || w.status === filter)

  return (
    <>
      <PageHeader title="Workspaces" action={<InviteAdminButton />} />
      <div className="p-5 lg:p-8">
        <Panel>
          <FilterPills<Filter>
            value={filter}
            onChange={setFilter}
            options={[
              { id: 'all', label: 'All', count: workspaces.length },
              { id: 'active', label: 'Active', count: count('active') },
              { id: 'invited', label: 'Invited', count: count('invited') },
            ]}
          />

          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm min-w-[720px]">
              <thead>
                <tr className={`${COL_HEAD} border-b border-brand-border`}>
                  <th className="text-left font-semibold pl-0 pr-3 py-2">Workspace</th>
                  <th className="text-left font-semibold px-3 py-2">Admin</th>
                  <th className="text-left font-semibold px-3 py-2">Groups</th>
                  <th className="text-left font-semibold px-3 py-2">Users</th>
                  <th className="text-left font-semibold px-3 py-2">Status</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody>
                {rows.map(w => {
                  const isActive = w.status === 'active'
                  return (
                    <tr
                      key={w.id}
                      onClick={() => navigate(`/ops/workspaces/${w.id}`)}
                      className="border-b border-brand-border last:border-0 hover:bg-neutral-50 cursor-pointer"
                    >
                      <td className="pl-0 pr-3 py-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar name={w.name} size="sm" />
                          <div className="min-w-0">
                            <p className="font-semibold text-brand-text truncate">{w.name}</p>
                            <p className="text-xs text-brand-text-secondary truncate">{w.domain}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2 min-w-0">
                        <p className="text-brand-text truncate">{w.admin.name}</p>
                        <p className="text-xs text-brand-text-secondary truncate">{w.admin.email}</p>
                      </td>
                      <td className="px-3 py-2 tabular-nums">{isActive ? w.groups : dash}</td>
                      <td className="px-3 py-2 tabular-nums">{isActive ? w.users.length : dash}</td>
                      <td className="px-3 py-2">
                        {isActive
                          ? <StatusTag tone="active">Active</StatusTag>
                          : <StatusTag tone="invited">Invited {timeAgo(w.invitedAt)}</StatusTag>}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center justify-end gap-2">
                          {isActive ? (
                            <OutlineButton size="sm" onClick={() => logIn(w.id)}>Log in</OutlineButton>
                          ) : (
                            <>
                              <button
                                onClick={e => {
                                  e.stopPropagation()
                                  if (confirm(`Revoke the invitation for ${w.admin.name}?`)) revoke(w.id)
                                }}
                                className="text-xs text-brand-text-secondary hover:text-red-700 px-1"
                              >
                                Revoke
                              </button>
                              <OutlineButton size="sm" onClick={() => resend(w.id)}>Resend</OutlineButton>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {rows.length === 0 && (
                  <tr><td colSpan={6} className="text-sm text-brand-text-secondary text-center py-8">No workspaces here yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </>
  )
}
