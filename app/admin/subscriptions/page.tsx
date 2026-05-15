import { createAdminClient } from '@/lib/supabase/admin'
import { SubscriptionsClient } from './subscriptions-client'

export const metadata = {
  title: 'Subscriptions — Lex AI Admin',
}

async function getSubscriptionsData() {
  const admin = createAdminClient()

  // Get all profiles with plan info (these represent subscriptions)
  const { data: profiles } = await admin
    .from('profiles')
    .select('id, full_name, plan, created_at, usage_reset_at, contracts_this_month')
    .order('created_at', { ascending: false })

  // Get auth users for email
  const { data: authData } = await admin.auth.admin.listUsers()
  const emailMap = new Map((authData?.users ?? []).map((u) => [u.id, u.email ?? '']))

  const subscriptions = (profiles ?? []).map((p) => ({
    ...p,
    email: emailMap.get(p.id) ?? '',
  }))

  return subscriptions
}

export default async function SubscriptionsPage() {
  const subscriptions = await getSubscriptionsData()
  return <SubscriptionsClient initialSubscriptions={subscriptions} />
}
