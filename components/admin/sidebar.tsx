'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  FileText,
  CreditCard,
  Settings,
  Shield,
  X,
  Menu,
} from 'lucide-react'

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/contacts', label: 'Contacts', icon: MessageSquare },
  { href: '/admin/blog', label: 'Blog', icon: FileText },
  { href: '/admin/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]

interface SidebarProps {
  open: boolean
  onClose: () => void
}

function SidebarContent({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname()

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-[var(--admin-border)]">
        <div className="w-8 h-8 bg-[var(--admin-accent)] rounded-lg flex items-center justify-center shrink-0">
          <Shield className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-[var(--admin-text)] truncate">Lex AI</p>
          <p className="text-xs text-[var(--admin-muted)] truncate">Admin Panel</p>
        </div>
        {onClose && (
          <button onClick={onClose} className="lg:hidden text-[var(--admin-muted)] hover:text-[var(--admin-text)] transition">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-0.5 admin-scroll overflow-y-auto">
        <p className="text-[10px] font-semibold text-[var(--admin-muted)] uppercase tracking-widest px-2 mb-2">Navigation</p>
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = href === '/admin' ? pathname === '/admin' : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                isActive
                  ? 'bg-[var(--admin-accent-soft)] text-[var(--admin-accent)] font-medium'
                  : 'text-[var(--admin-muted)] hover:text-[var(--admin-text)] hover:bg-[var(--admin-surface-2)]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-[var(--admin-border)]">
        <p className="text-[11px] text-[var(--admin-muted)]">Lex AI &copy; 2024</p>
      </div>
    </div>
  )
}

export function AdminSidebar({ open, onClose }: SidebarProps) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className="hidden lg:flex flex-col fixed left-0 top-0 h-full bg-[var(--admin-surface)] border-r border-[var(--admin-border)] z-30"
        style={{ width: 'var(--admin-sidebar-w)' }}
      >
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <aside
            className="relative flex flex-col bg-[var(--admin-surface)] border-r border-[var(--admin-border)] z-50"
            style={{ width: 'var(--admin-sidebar-w)' }}
          >
            <SidebarContent onClose={onClose} />
          </aside>
        </div>
      )}
    </>
  )
}

export function MobileMenuButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="lg:hidden p-2 rounded-lg text-[var(--admin-muted)] hover:text-[var(--admin-text)] hover:bg-[var(--admin-surface-2)] transition"
    >
      <Menu className="w-5 h-5" />
    </button>
  )
}
