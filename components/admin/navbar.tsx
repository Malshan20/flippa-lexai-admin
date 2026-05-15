'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { LogOut, ChevronDown, User } from 'lucide-react'
import { MobileMenuButton } from './sidebar'

interface NavbarProps {
  adminEmail?: string
  onMenuClick: () => void
}

export function AdminNavbar({ adminEmail, onMenuClick }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <header
      className="fixed top-0 right-0 z-20 flex items-center justify-between h-14 px-4 bg-[var(--admin-surface)] border-b border-[var(--admin-border)]"
      style={{ left: '0', paddingLeft: 'calc(var(--admin-sidebar-w) + 1rem)' }}
    >
      {/* Left: mobile menu + breadcrumb area */}
      <div className="flex items-center gap-3">
        <MobileMenuButton onClick={onMenuClick} />
        <span className="hidden sm:block text-sm text-[var(--admin-muted)]">
          Lex AI Admin Panel
        </span>
      </div>

      {/* Right: profile */}
      <div className="relative">
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-[var(--admin-surface-2)] transition text-sm text-[var(--admin-text)]"
        >
          <div className="w-7 h-7 rounded-full bg-[var(--admin-accent)] flex items-center justify-center">
            <User className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="hidden sm:block max-w-[160px] truncate text-sm">
            {adminEmail ?? 'Admin'}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-[var(--admin-muted)]" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-full mt-1 w-52 bg-[var(--admin-surface-2)] border border-[var(--admin-border)] rounded-xl shadow-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--admin-border)]">
              <p className="text-xs text-[var(--admin-muted)]">Signed in as</p>
              <p className="text-sm text-[var(--admin-text)] truncate mt-0.5">{adminEmail}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-[var(--admin-danger)] hover:bg-[var(--admin-surface)] transition"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
