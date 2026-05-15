import { createAdminClient } from '@/lib/supabase/admin'
import { UsersClient } from './users-client'

export const metadata = {
  title: 'Users — Lex AI Admin',
}

async function getUsers() {
  const admin = createAdminClient()

  // Get profiles joined with auth users for email
  const { data: profiles } = await admin
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  // Get all auth users for email info
  const { data: authData } = await admin.auth.admin.listUsers()

  const authMap = new Map(
    (authData?.users ?? []).map((u) => [u.id, u])
  )

  const users = (profiles ?? []).map((p) => ({
    ...p,
    email: authMap.get(p.id)?.email ?? '',
    auth_role: authMap.get(p.id)?.app_metadata?.role ?? 'user',
    last_sign_in: authMap.get(p.id)?.last_sign_in_at ?? null,
  }))

  return users
}

export default async function UsersPage() {
  const users = await getUsers()
  return <UsersClient initialUsers={users} />
}
