import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AdminLayoutClient } from './layout-client'

export const metadata = {
  title: 'Admin Panel — Lex AI',
  description: 'Lex AI Contract Intelligence Admin Dashboard',
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const isAdmin =
    user.user_metadata?.role === 'admin' ||
    user.app_metadata?.role === 'admin'

  if (!isAdmin) {
    redirect('/login?error=unauthorized')
  }

  return <AdminLayoutClient adminEmail={user.email}>{children}</AdminLayoutClient>
}
