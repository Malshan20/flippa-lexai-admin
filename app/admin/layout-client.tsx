'use client'

import { useState } from 'react'
import { AdminSidebar } from '@/components/admin/sidebar'
import { AdminNavbar } from '@/components/admin/navbar'

interface AdminLayoutClientProps {
  children: React.ReactNode
  adminEmail?: string
}

export function AdminLayoutClient({ children, adminEmail }: AdminLayoutClientProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen" style={{ background: 'var(--admin-bg)' }}>
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <AdminNavbar adminEmail={adminEmail} onMenuClick={() => setSidebarOpen(true)} />
      <main
        className="pt-14 min-h-screen"
        style={{ paddingLeft: 'var(--admin-sidebar-w)' }}
      >
        <div className="p-6 lg:p-8 max-w-screen-2xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
