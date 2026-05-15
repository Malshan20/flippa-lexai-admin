'use client'

import { useState, useTransition } from 'react'
import { CreditCard, Users, TrendingUp, Search } from 'lucide-react'
import { updateUserPlan } from './actions'
import { useToast } from '@/hooks/use-toast'
import { Toaster } from '@/components/ui/toaster'

type Subscription = {
  id: string
  full_name: string | null
  email: string
  plan: string | null
  created_at: string
  contracts_this_month: number | null
  usage_reset_at: string | null
}

const plans = ['free', 'starter', 'pro', 'enterprise']

const planColors: Record<string, { bg: string; text: string }> = {
  free: { bg: 'rgba(107,118,148,0.15)', text: '#6b7694' },
  starter: { bg: 'rgba(59,130,246,0.15)', text: '#3b82f6' },
  pro: { bg: 'rgba(34,197,94,0.15)', text: '#22c55e' },
  enterprise: { bg: 'rgba(245,158,11,0.15)', text: '#f59e0b' },
}

function formatDate(d: string | null) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function SubscriptionsClient({ initialSubscriptions }: { initialSubscriptions: Subscription[] }) {
  const [subscriptions, setSubscriptions] = useState(initialSubscriptions)
  const [search, setSearch] = useState('')
  const [filterPlan, setFilterPlan] = useState('all')
  const [isPending, startTransition] = useTransition()
  const { toast } = useToast()

  const filtered = subscriptions.filter((s) => {
    const matchSearch =
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      (s.full_name ?? '').toLowerCase().includes(search.toLowerCase())
    const matchPlan = filterPlan === 'all' || (s.plan ?? 'free') === filterPlan
    return matchSearch && matchPlan
  })

  const stats = {
    total: subscriptions.length,
    paid: subscriptions.filter((s) => s.plan && s.plan !== 'free').length,
    free: subscriptions.filter((s) => !s.plan || s.plan === 'free').length,
    pro: subscriptions.filter((s) => s.plan === 'pro').length,
  }

  function handlePlanChange(userId: string, newPlan: string) {
    startTransition(async () => {
      const result = await updateUserPlan(userId, newPlan)
      if (result.error) {
        toast({ title: 'Error', description: result.error, variant: 'destructive' })
      } else {
        setSubscriptions((prev) => prev.map((s) => s.id === userId ? { ...s, plan: newPlan } : s))
        toast({ title: 'Plan updated' })
      }
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--admin-text)] text-balance">Subscriptions</h1>
        <p className="text-sm text-[var(--admin-muted)] mt-1">Manage user plans</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: stats.total, icon: Users, color: '#3b82f6' },
          { label: 'Paid Users', value: stats.paid, icon: CreditCard, color: '#22c55e' },
          { label: 'Free Users', value: stats.free, icon: Users, color: '#6b7694' },
          { label: 'Pro Users', value: stats.pro, icon: TrendingUp, color: '#f59e0b' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="rounded-xl border p-4 flex items-center gap-4"
            style={{ background: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
          >
            <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${color}18` }}>
              <Icon className="w-5 h-5" style={{ color }} />
            </div>
            <div>
              <p className="text-xl font-semibold text-[var(--admin-text)] tabular-nums">{value}</p>
              <p className="text-xs text-[var(--admin-muted)]">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--admin-muted)]" />
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border text-sm text-[var(--admin-text)] placeholder:text-[var(--admin-muted)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)]/40 focus:border-[var(--admin-accent)] transition"
            style={{ background: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
          />
        </div>
        <select
          value={filterPlan}
          onChange={(e) => setFilterPlan(e.target.value)}
          className="px-3 py-2 rounded-lg border text-sm text-[var(--admin-text)] focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)]/40 focus:border-[var(--admin-accent)] transition"
          style={{ background: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
        >
          <option value="all">All Plans</option>
          {plans.map((p) => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
        </select>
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
                {['User', 'Current Plan', 'Contracts This Month', 'Joined', 'Change Plan'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-[var(--admin-muted)] uppercase tracking-wider whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-[var(--admin-muted)]">
                    No subscriptions found
                  </td>
                </tr>
              )}
              {filtered.map((sub) => {
                const plan = sub.plan ?? 'free'
                const colors = planColors[plan] ?? planColors.free
                return (
                  <tr
                    key={sub.id}
                    className="hover:bg-[var(--admin-surface-2)] transition"
                    style={{ borderBottom: '1px solid var(--admin-border)' }}
                  >
                    <td className="px-4 py-3">
                      <p className="text-[var(--admin-text)] font-medium">{sub.full_name ?? '—'}</p>
                      <p className="text-xs text-[var(--admin-muted)]">{sub.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="text-xs px-2 py-0.5 rounded-full capitalize"
                        style={{ background: colors.bg, color: colors.text }}
                      >
                        {plan}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[var(--admin-muted)] tabular-nums">
                      {sub.contracts_this_month ?? 0}
                    </td>
                    <td className="px-4 py-3 text-[var(--admin-muted)]">{formatDate(sub.created_at)}</td>
                    <td className="px-4 py-3">
                      <select
                        value={plan}
                        onChange={(e) => handlePlanChange(sub.id, e.target.value)}
                        disabled={isPending}
                        className="text-xs rounded-lg px-2 py-1 border focus:outline-none focus:ring-1 focus:ring-[var(--admin-accent)] transition"
                        style={{
                          background: 'var(--admin-surface-2)',
                          borderColor: 'var(--admin-border)',
                          color: 'var(--admin-text)',
                        }}
                      >
                        {plans.map((p) => (
                          <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
