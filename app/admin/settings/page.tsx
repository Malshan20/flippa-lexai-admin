import { createClient } from '@/lib/supabase/server'
import { SettingsClient } from './settings-client'

export const metadata = {
  title: 'Settings — Lex AI Admin',
}

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <SettingsClient
      email={user?.email ?? ''}
      fullName={user?.user_metadata?.full_name ?? ''}
    />
  )
}
