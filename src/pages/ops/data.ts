export type WorkspaceStatus = 'active' | 'invited'

export const ROLES = ['Member', 'Field Member', 'Support Agent', 'Ops Manager', 'Admin'] as const
export type Role = typeof ROLES[number]

export interface WorkspaceUser {
  name: string
  email: string
  role: Role
  lastActive: string
  status: 'active' | 'invited'
}

export interface Workspace {
  id: string
  name: string
  domain: string
  admin: { name: string; email: string }
  status: WorkspaceStatus
  invitedAt: number
  users: WorkspaceUser[]
  groups: number
  messages: number
  voiceNotes: number
  tasks: number
  aiCost: number
}

export type AuditType = 'invitation' | 'accepted' | 'revoked' | 'login'

export interface AuditEntry {
  id: string
  type: AuditType
  text: string
  who: string
  at: number
  workspaceId?: string
}

export const AUDIT_LABELS: Record<AuditType, string> = {
  invitation: 'Invitations',
  accepted: 'Accepted',
  revoked: 'Revoked',
  login: 'Workspace logins',
}

export const STAFF_NAME = 'Priya'

export const activeUsers = (w: Workspace) => w.users.filter(u => u.status === 'active').length

const HOUR = 3_600_000
const DAY = 24 * HOUR

export const timeAgo = (t: number) => {
  const h = Math.floor((Date.now() - t) / HOUR)
  if (h < 1) return 'just now'
  if (h < 24) return `${h} hour${h === 1 ? '' : 's'} ago`
  const d = Math.floor(h / 24)
  return `${d} day${d === 1 ? '' : 's'} ago`
}

export const formatWhen = (t: number) =>
  new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

const FIRST = ['Omar', 'Sara', 'Ravi', 'Nadia', 'Joseph', 'Priya', 'Ahmed', 'Leo', 'Mira', 'Yousef', 'Asha', 'Ali', 'Grace', 'Tom', 'Deepa', 'Imran', 'Layla', 'Karan', 'Huda', 'Sam']
const LAST = ['Haddad', 'Qureshi', 'Menon', 'Karim', 'Mathew', 'Nair', 'Farouk', 'Santos', 'Patel', 'Amin', 'Verma', 'Hassan', 'Lim', 'Reyes']
const SEEN = ['Online', '5 min ago', '1 h ago', '3 h ago', 'Yesterday', '2 days ago']

const team = (admin: { name: string; email: string }, domain: string, size: number, invited: number): WorkspaceUser[] => [
  { ...admin, role: 'Admin', lastActive: 'Online', status: 'active' },
  ...Array.from({ length: size - 1 }, (_, i): WorkspaceUser => {
    const first = FIRST[(i + domain.length) % FIRST.length]
    const last = LAST[(i * 3 + domain.length) % LAST.length]
    const isInvited = size - 2 - i < invited
    return {
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${i}@${domain}`,
      role: i === 0 ? 'Admin' : i % 7 === 1 ? 'Ops Manager' : i % 5 === 2 ? 'Support Agent' : i % 3 === 0 ? 'Field Member' : 'Member',
      lastActive: isInvited ? '—' : SEEN[i % SEEN.length],
      status: isInvited ? 'invited' : 'active',
    }
  }),
]

const now = Date.now()

const seed = (
  id: string, name: string, domain: string, adminName: string, adminLocal: string, daysAgo: number,
  size: number, invited: number, groups: number, messages: number, voiceNotes: number, tasks: number, aiCost: number,
): Workspace => {
  const admin = { name: adminName, email: `${adminLocal}@${domain}` }
  return {
    id, name, domain, admin, status: 'active', invitedAt: now - daysAgo * DAY,
    users: team(admin, domain, size, invited), groups, messages, voiceNotes, tasks, aiCost,
  }
}

export const SEED_WORKSPACES: Workspace[] = [
  seed('ws_1042', 'Al Noor Real Estate', 'alnoor.ae', 'Fatima Al Mansoori', 'fatima', 260, 24, 1, 6, 48200, 3120, 640, 38.4),
  seed('ws_1081', 'Emirates Edu Hub', 'eeduhub.ae', 'Mohammed Zayed', 'mo', 272, 52, 3, 11, 91300, 8740, 1820, 96.1),
  seed('ws_1051', 'Desert Rose Clinics', 'desertrose.ae', 'Aisha Rahman', 'aisha', 208, 11, 0, 3, 15400, 960, 210, 12.75),
  seed('ws_1077', 'Oasis Interiors', 'oasisinteriors.ae', 'Hana Youssef', 'hana', 148, 9, 0, 2, 9800, 1430, 305, 9.2),
  seed('ws_1063', 'Gulf Freight Logistics', 'gulffreight.com', 'Khalid Saeed', 'khalid', 7, 18, 6, 4, 2100, 180, 42, 2.1),
  {
    id: 'ws_1090', name: 'Palm Tailoring Co.', domain: 'palmtailor.ae', admin: { name: 'Sunil Kumar', email: 'sunil@palmtailor.ae' },
    status: 'invited', invitedAt: now - 20 * HOUR, users: [], groups: 0, messages: 0, voiceNotes: 0, tasks: 0, aiCost: 0,
  },
]

export const SEED_AUDIT: AuditEntry[] = [
  { id: 'a6', type: 'invitation', text: 'Invited Sunil Kumar as admin of Palm Tailoring Co.', who: STAFF_NAME, at: now - 20 * HOUR, workspaceId: 'ws_1090' },
  { id: 'a5', type: 'accepted', text: 'Khalid Saeed accepted, Gulf Freight Logistics is active', who: 'System', at: now - 7 * DAY, workspaceId: 'ws_1063' },
  { id: 'a4', type: 'invitation', text: 'Invited Khalid Saeed as admin of Gulf Freight Logistics', who: STAFF_NAME, at: now - 8 * DAY, workspaceId: 'ws_1063' },
  { id: 'a3', type: 'login', text: 'Logged in to Desert Rose Clinics', who: STAFF_NAME, at: now - 12 * DAY, workspaceId: 'ws_1051' },
  { id: 'a2', type: 'accepted', text: 'Hana Youssef accepted, Oasis Interiors is active', who: 'System', at: now - 148 * DAY, workspaceId: 'ws_1077' },
  { id: 'a1', type: 'invitation', text: 'Invited Hana Youssef as admin of Oasis Interiors', who: STAFF_NAME, at: now - 149 * DAY, workspaceId: 'ws_1077' },
]
