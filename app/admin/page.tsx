import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { StatCard } from '@/components/admin/stat-card'
import { Users, FileText, CreditCard, MessageSquare, FileCheck, Clock } from 'lucide-react'
import Link from 'next/link'

async function getDashboardStats() {
  const admin = createAdminClient()

  // Fetch all stats in parallel
  const [profilesRes, contractsRes, blogRes, ticketsRes, analysesRes] = await Promise.all([
    admin.from('profiles').select('id, plan, created_at', { count: 'exact' }),
    admin.from('contracts').select('id, status, created_at', { count: 'exact' }),
    admin.from('blog_posts').select('id, published', { count: 'exact' }),
    admin.from('support_tickets').select('id, status', { count: 'exact' }),
    admin.from('contract_analyses').select('id', { count: 'exact' }),
  ])

  const totalUsers = profilesRes.count ?? 0
  const totalContracts = contractsRes.count ?? 0
  const publishedPosts = (blogRes.data ?? []).filter((p) => p.published).length
  const openTickets = (ticketsRes.data ?? []).filter((t) => t.status === 'open').length
  const paidUsers = (profilesRes.data ?? []).filter((p) => p.plan && p.plan !== 'free').length

  // Recent users
  const recentUsersRes = await admin
    .from('profiles')
    .select('id, full_name, plan, created_at')
    .order('created_at', { ascending: false })
    .limit(5)

  // Recent contracts
  const recentContractsRes = await admin
    .from('contracts')
    .select('id, title, status, created_at, user_id')
    .order('created_at', { ascending: false })
    .limit(5)

  // Recent tickets
  const recentTicketsRes = await admin
    .from('support_tickets')
    .select('id, subject, status, priority, created_at, email')
    .order('created_at', { ascending: false })
    .limit(5)

  return {
    totalUsers,
    totalContracts,
    publishedPosts,
    openTickets,
    paidUsers,
    totalAnalyses: analysesRes.count ?? 0,
    recentUsers: recentUsersRes.data ?? [],
    recentContracts: recentContractsRes.data ?? [],
    recentTickets: recentTicketsRes.data ?? [],
  }
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  })
}

const statusColors: Record<string, string> = {
  open: '#f59e0b',
  resolved: '#22c55e',
  closed: '#6b7694',
  pending: '#3b82f6',
  processing: '#3b82f6',
  analyzed: '#22c55e',
  failed: '#ef4444',
}

export default async function AdminDashboard() {
  const stats = await getDashboardStats()

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-[var(--admin-text)] text-balance">Dashboard</h1>
        <p className="text-sm text-[var(--admin-muted)] mt-1">Overview of your Lex AI platform</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          icon={Users}
          color="blue"
          description={`${stats.paidUsers} on paid plans`}
        />
        <StatCard
          title="Total Contracts"
          value={stats.totalContracts}
          icon={FileText}
          color="green"
          description={`${stats.totalAnalyses} analyzed`}
        />
        <StatCard
          title="Blog Posts"
          value={stats.publishedPosts}
          icon={FileCheck}
          color="amber"
          description="Published posts"
        />
        <StatCard
          title="Open Tickets"
          value={stats.openTickets}
          icon={MessageSquare}
          color="red"
          description="Awaiting response"
        />
      </div>

      {/* Recent activity grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent users */}
        <div
          className="rounded-xl border p-5 flex flex-col gap-4"
          style={{ background: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-[var(--admin-text)]">Recent Users</h2>
            <Link href="/admin/users" className="text-xs text-[var(--admin-accent)] hover:underline">
              View all
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            {stats.recentUsers.length === 0 && (
              <p className="text-sm text-[var(--admin-muted)]">No users yet</p>
            )}
            {stats.recentUsers.map((user) => (
              <div key={user.id} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[var(--admin-accent-soft)] flex items-center justify-center shrink-0">
                  <Users className="w-3.5 h-3.5 text-[var(--admin-accent)]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[var(--admin-text)] truncate">
                    {user.full_name ?? 'Unknown'}
                  </p>
                  <p className="text-xs text-[var(--admin-muted)]">{formatDate(user.created_at)}</p>
                </div>
                <span
                  className="text-xs px-2 py-0.5 rounded-full capitalize"
                  style={{
                    background: user.plan && user.plan !== 'free' ? 'rgba(59,130,246,0.15)' : 'rgba(107,118,148,0.15)',
                    color: user.plan && user.plan !== 'free' ? '#3b82f6' : '#6b7694',
                  }}
                >
                  {user.plan ?? 'free'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent contracts */}
        <div
          className="rounded-xl border p-5 flex flex-col gap-4"
          style={{ background: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-[var(--admin-text)]">Recent Contracts</h2>
            <Link href="/admin/subscriptions" className="text-xs text-[var(--admin-accent)] hover:underline">
              View all
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            {stats.recentContracts.length === 0 && (
              <p className="text-sm text-[var(--admin-muted)]">No contracts yet</p>
            )}
            {stats.recentContracts.map((c) => (
              <div key={c.id} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[rgba(34,197,94,0.1)] flex items-center justify-center shrink-0">
                  <FileText className="w-3.5 h-3.5" style={{ color: '#22c55e' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[var(--admin-text)] truncate">{c.title}</p>
                  <p className="text-xs text-[var(--admin-muted)]">{formatDate(c.created_at)}</p>
                </div>
                <span
                  className="text-xs px-2 py-0.5 rounded-full capitalize"
                  style={{
                    background: `${statusColors[c.status] ?? '#6b7694'}20`,
                    color: statusColors[c.status] ?? '#6b7694',
                  }}
                >
                  {c.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent tickets */}
        <div
          className="rounded-xl border p-5 flex flex-col gap-4"
          style={{ background: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-[var(--admin-text)]">Recent Tickets</h2>
            <Link href="/admin/contacts" className="text-xs text-[var(--admin-accent)] hover:underline">
              View all
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            {stats.recentTickets.length === 0 && (
              <p className="text-sm text-[var(--admin-muted)]">No tickets yet</p>
            )}
            {stats.recentTickets.map((t) => (
              <div key={t.id} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[rgba(245,158,11,0.1)] flex items-center justify-center shrink-0">
                  <MessageSquare className="w-3.5 h-3.5" style={{ color: '#f59e0b' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[var(--admin-text)] truncate">{t.subject}</p>
                  <p className="text-xs text-[var(--admin-muted)] truncate">{t.email}</p>
                </div>
                <span
                  className="text-xs px-2 py-0.5 rounded-full capitalize"
                  style={{
                    background: `${statusColors[t.status] ?? '#6b7694'}20`,
                    color: statusColors[t.status] ?? '#6b7694',
                  }}
                >
                  {t.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
