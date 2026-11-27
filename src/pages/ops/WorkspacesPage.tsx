import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { timeAgo, type WorkspaceStatus } from './data'
import { useOps } from './store'
import InviteAdminButton from './InviteAdmin'
import { Avatar, COL_HEAD, FilterPills, OutlineButton, PageHeader, Panel, StatusTag } from './ui'

type Filter = WorkspaceStatus | 'all'

const ROW_GRID = 'grid grid-cols-[minmax(200px,1.3fr)_minmax(200px,1.3fr)_80px_80px_minmax(220px,1fr)] items-center gap-4'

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

          <div className="overflow-x-auto mt-5">
            <div className="min-w-[880px]">
              <div className={`${ROW_GRID} ${COL_HEAD} px-6 pb-3`}>
                <span>Workspace</span>
                <span>Admin</span>
                <span>Groups</span>
                <span>Users</span>
                <span className="text-right">Status</span>
              </div>
              <div className="space-y-3">
                {rows.map(w => {
                  const isActive = w.status === 'active'
                  return (
                    <div
                      key={w.id}
                      onClick={() => navigate(`/ops/workspaces/${w.id}`)}
                      className={`${ROW_GRID} px-6 py-5 rounded-2xl border border-brand-border bg-white hover:border-neutral-300 hover:shadow-sm cursor-pointer transition-all`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar name={w.name} />
                        <div className="min-w-0">
                          <p className="font-semibold text-brand-text truncate">{w.name}</p>
                          <p className="text-sm text-brand-text-secondary truncate">{w.domain}</p>
                        </div>
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-brand-text truncate">{w.admin.name}</p>
                        <p className="text-sm text-brand-text-secondary truncate">{w.admin.email}</p>
                      </div>
                      <span className="text-lg font-bold text-brand-text tabular-nums">{isActive ? w.groups : <span className="text-neutral-400">—</span>}</span>
                      <span className="text-lg font-bold text-brand-text tabular-nums">{isActive ? w.users.length : <span className="text-neutral-400">—</span>}</span>
                      <div className="flex items-center justify-end gap-3">
                        {isActive ? (
                          <>
                            <StatusTag tone="active">Active</StatusTag>
                            <OutlineButton onClick={() => logIn(w.id)}>Log in</OutlineButton>
                          </>
                        ) : (
                          <div className="flex flex-col items-end gap-2">
                            <div className="flex items-center gap-3">
                              <StatusTag tone="invited">Invited {timeAgo(w.invitedAt)}</StatusTag>
                              <OutlineButton onClick={() => resend(w.id)}>Resend</OutlineButton>
                            </div>
                            <button
                              onClick={e => {
                                e.stopPropagation()
                                if (confirm(`Revoke the invitation for ${w.admin.name}?`)) revoke(w.id)
                              }}
                              className="text-sm text-brand-text-secondary hover:text-red-700 pr-4"
                            >
                              Revoke
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
                {rows.length === 0 && <p className="text-sm text-brand-text-secondary text-center py-10">No workspaces here yet.</p>}
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </>
  )
}
