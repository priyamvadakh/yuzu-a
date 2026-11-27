import type { ReactNode } from 'react'

const AVATAR_TINTS = [
  'bg-purple-50 text-purple-700',
  'bg-stem-50 text-stem-700',
  'bg-red-50 text-red-700',
  'bg-blue-50 text-blue-700',
  'bg-yuzu-50 text-yuzu-900',
  'bg-coral-50 text-coral-700',
]

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' }) {
  const tint = AVATAR_TINTS[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % AVATAR_TINTS.length]
  const dims = size === 'sm' ? 'w-7 h-7 rounded-md text-xs' : 'w-10 h-10 rounded-lg text-sm'
  return (
    <div className={`${dims} flex items-center justify-center font-bold shrink-0 ${tint}`}>
      {name[0]?.toUpperCase()}
    </div>
  )
}

export function PageHeader({ title, eyebrow = 'yuzu back office', action }: { title: ReactNode; eyebrow?: string; action?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 px-5 lg:px-8 py-5 border-b border-brand-border bg-white">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-text-secondary mb-1">{eyebrow}</p>
        <h1 className="text-2xl font-bold text-yuzu-900 truncate">{title}</h1>
      </div>
      {action}
    </header>
  )
}

export function PrimaryButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="h-11 px-5 rounded-full bg-yuzu-900 text-white text-sm font-semibold hover:bg-yuzu-950 transition-colors whitespace-nowrap"
    >
      {children}
    </button>
  )
}

export function OutlineButton({ children, onClick, size = 'md' }: { children: ReactNode; onClick: () => void; size?: 'sm' | 'md' }) {
  return (
    <button
      onClick={e => { e.stopPropagation(); onClick() }}
      className={`${size === 'sm' ? 'h-7 px-3 text-xs' : 'h-9 px-4 text-sm'} rounded-full border border-neutral-300 bg-white font-medium text-brand-text hover:bg-neutral-100 transition-colors whitespace-nowrap`}
    >
      {children}
    </button>
  )
}

export function FilterPills<T extends string>({ options, value, onChange }: {
  options: { id: T; label: string; count: number }[]
  value: T
  onChange: (id: T) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(o => {
        const on = o.id === value
        return (
          <button
            key={o.id}
            onClick={() => onChange(o.id)}
            className={`flex items-center gap-2 h-10 pl-4 pr-2 rounded-full border text-sm font-medium transition-colors ${
              on ? 'bg-neutral-900 border-neutral-900 text-white' : 'bg-white border-neutral-300 text-brand-text-secondary hover:text-brand-text'
            }`}
          >
            {o.label}
            <span className={`min-w-[24px] h-6 px-1.5 rounded-full text-xs font-semibold flex items-center justify-center ${
              on ? 'bg-white/20 text-white' : 'bg-neutral-100 text-brand-text'
            }`}>
              {o.count}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export function StatusTag({ tone, children }: { tone: 'active' | 'invited'; children: ReactNode }) {
  return (
    <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${
      tone === 'active' ? 'bg-stem-50 text-stem-700' : 'bg-coral-50 text-coral-700'
    }`}>
      {children}
    </span>
  )
}

export function StatCard({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) {
  return (
    <div className="bg-neutral-50 rounded-2xl px-4 py-6 text-center flex flex-col justify-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-text-secondary">{label}</p>
      <p className="text-3xl font-bold text-brand-text mt-2 tabular-nums">{value}</p>
      {sub && <p className="text-sm text-brand-text-secondary mt-1">{sub}</p>}
    </div>
  )
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`bg-white border border-brand-border rounded-2xl p-4 lg:p-6 shadow-sm ${className}`}>{children}</section>
}

export const COL_HEAD = 'text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-text-secondary'
