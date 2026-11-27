import { createContext, useContext, useState, type ReactNode } from 'react'
import { SEED_AUDIT, SEED_WORKSPACES, STAFF_NAME, type AuditEntry, type AuditType, type Workspace } from './data'

export interface InviteInput {
  company: string
  domain: string
  adminName: string
  adminEmail: string
}

interface OpsStore {
  workspaces: Workspace[]
  audit: AuditEntry[]
  invite: (input: InviteInput) => void
  resend: (id: string) => void
  revoke: (id: string) => void
  logIn: (id: string) => void
}

const OpsContext = createContext<OpsStore | null>(null)

export function OpsProvider({ children }: { children: ReactNode }) {
  const [workspaces, setWorkspaces] = useState(SEED_WORKSPACES)
  const [audit, setAudit] = useState(SEED_AUDIT)

  const record = (type: AuditType, text: string, workspaceId?: string) =>
    setAudit(a => [{ id: crypto.randomUUID(), type, text, who: STAFF_NAME, at: Date.now(), workspaceId }, ...a])

  const find = (id: string) => workspaces.find(w => w.id === id)

  const store: OpsStore = {
    workspaces,
    audit,
    invite: ({ company, domain, adminName, adminEmail }) => {
      const id = `ws_${Date.now()}`
      setWorkspaces(ws => [
        {
          id, name: company, domain, admin: { name: adminName, email: adminEmail }, status: 'invited', invitedAt: Date.now(),
          users: [], groups: 0, messages: 0, voiceNotes: 0, tasks: 0, aiCost: 0,
        },
        ...ws,
      ])
      record('invitation', `Invited ${adminName} as admin of ${company}`, id)
    },
    resend: id => {
      const w = find(id)
      if (!w) return
      setWorkspaces(ws => ws.map(x => (x.id === id ? { ...x, invitedAt: Date.now() } : x)))
      record('invitation', `Resent invitation to ${w.admin.name} for ${w.name}`, id)
    },
    revoke: id => {
      const w = find(id)
      if (!w) return
      setWorkspaces(ws => ws.filter(x => x.id !== id))
      record('revoked', `Revoked invitation for ${w.admin.name} at ${w.name}`, id)
    },
    logIn: id => {
      const w = find(id)
      if (!w) return
      record('login', `Logged in to ${w.name}`, id)
      window.open(`${import.meta.env.BASE_URL}#/app`, '_blank')
    },
  }

  return <OpsContext.Provider value={store}>{children}</OpsContext.Provider>
}

export function useOps() {
  const ctx = useContext(OpsContext)
  if (!ctx) throw new Error('useOps must be used inside OpsProvider')
  return ctx
}
