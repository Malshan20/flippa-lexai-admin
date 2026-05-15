import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  color?: 'blue' | 'green' | 'amber' | 'red'
  description?: string
}

const colorMap = {
  blue: { bg: 'rgba(59,130,246,0.12)', text: '#3b82f6', icon: '#3b82f6' },
  green: { bg: 'rgba(34,197,94,0.12)', text: '#22c55e', icon: '#22c55e' },
  amber: { bg: 'rgba(245,158,11,0.12)', text: '#f59e0b', icon: '#f59e0b' },
  red: { bg: 'rgba(239,68,68,0.12)', text: '#ef4444', icon: '#ef4444' },
}

export function StatCard({ title, value, icon: Icon, color = 'blue', description }: StatCardProps) {
  const colors = colorMap[color]
  return (
    <div
      className="rounded-xl p-5 border flex flex-col gap-4"
      style={{ background: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
    >
      <div className="flex items-start justify-between">
        <p className="text-sm text-[var(--admin-muted)]">{title}</p>
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: colors.bg }}
        >
          <Icon className="w-4.5 h-4.5" style={{ color: colors.icon, width: 18, height: 18 }} />
        </div>
      </div>
      <div>
        <p className="text-3xl font-semibold text-[var(--admin-text)] tabular-nums">{value}</p>
        {description && (
          <p className="text-xs text-[var(--admin-muted)] mt-1">{description}</p>
        )}
      </div>
    </div>
  )
}

export function StatCardSkeleton() {
  return (
    <div
      className="rounded-xl p-5 border animate-pulse"
      style={{ background: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="h-4 w-28 rounded" style={{ background: 'var(--admin-surface-2)' }} />
        <div className="w-9 h-9 rounded-lg" style={{ background: 'var(--admin-surface-2)' }} />
      </div>
      <div className="h-8 w-20 rounded" style={{ background: 'var(--admin-surface-2)' }} />
    </div>
  )
}
