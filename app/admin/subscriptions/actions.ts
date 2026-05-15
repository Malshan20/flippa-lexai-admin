'use server'

import { createAdminClient } from '@/lib/supabase/admin'

export async function updateUserPlan(userId: string, plan: string) {
  const admin = createAdminClient()
  const { error } = await admin.from('profiles').update({ plan }).eq('id', userId)
  if (error) return { error: error.message }
  return { success: true }
}
