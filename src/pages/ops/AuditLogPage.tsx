import { useState } from 'react'
import { AUDIT_LABELS, formatWhen, type AuditEntry, type AuditType } from './data'
import { useOps } from './store'
import { COL_HEAD, FilterPills, PageHeader, Panel } from './ui'

type Filter = AuditType | 'all'

const ROW_GRID = 'grid grid-cols-[minmax(260px,1fr)_180px_140px] items-center gap-4'

export function AuditList({ entries }: { entries: AuditEntry[] }) {
  if (entries.length === 0) return <p className="text-sm text-brand-text-secondary text-center py-10">Nothing recorded yet.</p>
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[620px]">
        <div className={`${ROW_GRID} ${COL_HEAD} px-6 pb-3`}>
          <span>What happened</span>
          <span>Who</span>
          <span>When</span>
        </div>
        <div className="space-y-3">
          {entries.map(e => (
            <div key={e.id} className={`${ROW_GRID} px-6 py-4 rounded-2xl border border-brand-border bg-white`}>
              <div className="min-w-0">
                <p className="font-semibold text-brand-text">{e.text}</p>
                <p className="text-sm text-brand-text-secondary">{AUDIT_LABELS[e.type]}</p>
              </div>
              <span className="text-brand-text">{e.who}</span>
              <span className="text-sm text-brand-text-secondary">{formatWhen(e.at)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function AuditLogPage() {
  const { audit } = useOps()
  const [filter, setFilter] = useState<Filter>('all')
  const count = (t: AuditType) => audit.filter(a => a.type === t).length

  return (
    <>
      <PageHeader title="Audit log" />
      <div className="p-5 lg:p-8">
        <Panel>
          <FilterPills<Filter>
            value={filter}
            onChange={setFilter}
            options={[
              { id: 'all', label: 'All', count: audit.length },
              ...(Object.keys(AUDIT_LABELS) as AuditType[]).map(t => ({ id: t, label: AUDIT_LABELS[t], count: count(t) })),
            ]}
          />
          <div className="mt-5">
            <AuditList entries={audit.filter(a => filter === 'all' || a.type === filter)} />
          </div>
        </Panel>
      </div>
    </>
  )
}
