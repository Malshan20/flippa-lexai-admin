'use client'

import { useState, useTransition } from 'react'
import { Search, Trash2, Eye, X, Users } from 'lucide-react'
import { deleteUser, updateUserRole } from './actions'
import { useToast } from '@/hooks/use-toast'
import { Toaster } from '@/components/ui/toaster'

type User = {
  id: string
  email: string
  full_name: string | null
  plan: string | null
  created_at: string
  auth_role: string
  last_sign_in: string | null
  contracts_this_month: number | null
}

function formatDate(d: string | null) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function UserModal({ user, onClose }: { user: User; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div
        className="relative w-full max-w-md rounded-2xl border p-6 flex flex-col gap-4"
        style={{ background: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
      >
        <div className="flex items-start justify-between">
          <h3 className="text-base font-semibold text-[var(--admin-text)]">User Details</h3>
          <button onClick={onClose} className="text-[var(--admin-muted)] hover:text-[var(--admin-text)] transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[var(--admin-accent-soft)] flex items-center justify-center">
            <Users className="w-5 h-5 text-[var(--admin-accent)]" />
          </div>
          <div>
            <p className="text-sm font-medium text-[var(--admin-text)]">{user.full_name ?? 'No name'}</p>
            <p className="text-sm text-[var(--admin-muted)]">{user.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Plan', value: user.plan ?? 'free' },
            { label: 'Role', value: user.auth_role },
            { label: 'Joined', value: formatDate(user.created_at) },
            { label: 'Last sign in', value: formatDate(user.last_sign_in) },
            { label: 'Contracts this month', value: String(user.contracts_this_month ?? 0) },
          ].map(({ label, value }) => (
            <div key={label} className="rounded-lg p-3" style={{ background: 'var(--admin-surface-2)' }}>
              <p className="text-xs text-[var(--admin-muted)] mb-1">{label}</p>
              <p className="text-sm text-[var(--admin-text)] capitalize">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function UsersClient({ initialUsers }: { initialUsers: User[] }) {
  const [users, setUsers] = useState(initialUsers)
  const [search, setSearch] = useState('')
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isPending, startTransition] = useTransition()
  const { toast } = useToast()

  const filtered = users.filter(
    (u) =>
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.full_name ?? '').toLowerCase().includes(search.toLowerCase()),
  )

  function handleDelete(userId: string) {
    if (!confirm('Delete this user? This cannot be undone.')) return
    startTransition(async () => {
      const result = await deleteUser(userId)
      if (result.error) {
        toast({ title: 'Error', description: result.error, variant: 'destructive' })
      } else {
        setUsers((prev) => prev.filter((u) => u.id !== userId))
        toast({ title: 'User deleted' })
      }
    })
  }

  function handleRoleChange(userId: string, newRole: string) {
    startTransition(async () => {
      const result = await updateUserRole(userId, newRole)
      if (result.error) {
        toast({ title: 'Error', description: result.error, variant: 'destructive' })
      } else {
        setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, auth_role: newRole } : u))
        toast({ title: 'Role updated' })
      }
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--admin-text)] text-balance">Users</h1>
        <p className="text-sm text-[var(--admin-muted)] mt-1">{users.length} total users</p>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--admin-muted)]" />
        <input
          type="text"
          placeholder="Search by email or name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2 rounded-lg border text-sm text-[var(--admin-text)] placeholder:text-[var(--admin-muted)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)]/40 focus:border-[var(--admin-accent)] transition"
          style={{ background: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
        />
      </div>

      {/* Table */}
      <div
        className="rounded-xl border overflow-hidden"
        style={{ background: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--admin-border)', background: 'var(--admin-surface-2)' }}>
                {['Name / Email', 'Plan', 'Role', 'Joined', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-[var(--admin-muted)] uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-[var(--admin-muted)]">
                    No users found
                  </td>
                </tr>
              )}
              {filtered.map((user) => (
                <tr
                  key={user.id}
                  className="hover:bg-[var(--admin-surface-2)] transition"
                  style={{ borderBottom: '1px solid var(--admin-border)' }}
                >
                  <td className="px-4 py-3">
                    <p className="text-[var(--admin-text)] font-medium">{user.full_name ?? '—'}</p>
                    <p className="text-xs text-[var(--admin-muted)]">{user.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="text-xs px-2 py-0.5 rounded-full capitalize"
                      style={{
                        background: user.plan && user.plan !== 'free' ? 'rgba(59,130,246,0.15)' : 'rgba(107,118,148,0.15)',
                        color: user.plan && user.plan !== 'free' ? '#3b82f6' : '#6b7694',
                      }}
                    >
                      {user.plan ?? 'free'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={user.auth_role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      className="text-xs rounded-lg px-2 py-1 border focus:outline-none focus:ring-1 focus:ring-[var(--admin-accent)] transition"
                      style={{
                        background: 'var(--admin-surface-2)',
                        borderColor: 'var(--admin-border)',
                        color: user.auth_role === 'admin' ? '#3b82f6' : 'var(--admin-muted)',
                      }}
                    >
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-[var(--admin-muted)]">{formatDate(user.created_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedUser(user)}
                        className="p-1.5 rounded-lg hover:bg-[var(--admin-accent-soft)] text-[var(--admin-muted)] hover:text-[var(--admin-accent)] transition"
                        title="View details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(user.id)}
                        disabled={isPending}
                        className="p-1.5 rounded-lg hover:bg-[rgba(239,68,68,0.12)] text-[var(--admin-muted)] hover:text-[var(--admin-danger)] transition"
                        title="Delete user"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedUser && (
        <UserModal user={selectedUser} onClose={() => setSelectedUser(null)} />
      )}
      <Toaster />
    </div>
  )
}
