import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { useOps, type InviteInput } from './store'
import { PrimaryButton } from './ui'

const EMPTY: InviteInput = { company: '', domain: '', adminName: '', adminEmail: '' }

const FIELDS: { key: keyof InviteInput; label: string; placeholder: string; type?: string }[] = [
  { key: 'company', label: 'Workspace name', placeholder: 'Al Noor Real Estate' },
  { key: 'domain', label: 'Email domain', placeholder: 'alnoor.ae' },
  { key: 'adminName', label: 'Admin name', placeholder: 'Fatima Al Mansoori' },
  { key: 'adminEmail', label: 'Admin email', placeholder: 'fatima@alnoor.ae', type: 'email' },
]

function InviteModal({ onClose }: { onClose: () => void }) {
  const { invite } = useOps()
  const [form, setForm] = useState(EMPTY)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const domain = form.domain.trim().toLowerCase().replace(/^@/, '')
  const email = form.adminEmail.trim().toLowerCase()
  const errors: Partial<Record<keyof InviteInput, string>> = {
    company: form.company.trim() ? undefined : 'Enter the workspace name',
    domain: /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain) ? undefined : 'Enter a domain like alnoor.ae',
    adminName: form.adminName.trim() ? undefined : "Enter the admin's name",
    adminEmail: !/^\S+@\S+\.\S+$/.test(email)
      ? 'Enter a valid email'
      : domain && !email.endsWith(`@${domain}`) ? `Email must be on ${domain}` : undefined,
  }
  const valid = Object.values(errors).every(e => !e)

  const submit = () => {
    setSubmitted(true)
    if (!valid) return
    invite({ company: form.company.trim(), domain, adminName: form.adminName.trim(), adminEmail: email })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 bg-neutral-900/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-lg overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="p-6 lg:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-text-secondary">New workspace</p>
              <h2 className="text-2xl font-bold text-brand-text mt-2">Invite a workspace admin</h2>
            </div>
            <button onClick={onClose} className="w-9 h-9 rounded-full bg-neutral-100 flex items-center justify-center text-brand-text-secondary hover:bg-neutral-200">
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm text-brand-text-secondary mt-4 mb-5">
            They set up the workspace, create groups and invite their team.
          </p>
          <form
            className="grid sm:grid-cols-2 gap-x-4 gap-y-4"
            onSubmit={e => { e.preventDefault(); submit() }}
          >
            {FIELDS.map(({ key, label, placeholder, type }, i) => {
              const error = submitted ? errors[key] : undefined
              return (
                <label key={key} className="block">
                  <span className="block text-sm font-semibold text-brand-text mb-1.5">{label}</span>
                  <input
                    autoFocus={i === 0}
                    type={type ?? 'text'}
                    value={form[key]}
                    placeholder={placeholder}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    className={`w-full h-12 px-4 rounded-xl border text-sm text-brand-text placeholder:text-neutral-400 focus:outline-none focus:ring-4 ${
                      error ? 'border-red-500 focus:ring-red-50' : 'border-neutral-300 focus:border-yuzu-900 focus:ring-yuzu-50'
                    }`}
                  />
                  {error && <span className="block text-xs text-red-700 mt-1">{error}</span>}
                </label>
              )
            })}
            <button type="submit" className="hidden" />
          </form>
        </div>
        <div className="flex justify-end gap-3 px-6 lg:px-8 py-4 bg-neutral-100 border-t border-brand-border">
          <button onClick={onClose} className="h-11 px-5 rounded-full border border-neutral-300 bg-white text-sm font-semibold text-brand-text hover:bg-neutral-50">
            Cancel
          </button>
          <PrimaryButton onClick={submit}>Send invitation</PrimaryButton>
        </div>
      </div>
    </div>
  )
}

export default function InviteAdminButton() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <PrimaryButton onClick={() => setOpen(true)}>+ Invite workspace admin</PrimaryButton>
      {open && <InviteModal onClose={() => setOpen(false)} />}
    </>
  )
}
