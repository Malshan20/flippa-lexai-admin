'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

export async function deleteTicket(ticketId: string) {
  const admin = createAdminClient()
  const { error } = await admin.from('support_tickets').delete().eq('id', ticketId)
  if (error) return { error: error.message }
  return { success: true }
}

export async function updateTicketStatus(ticketId: string, status: string) {
  const admin = createAdminClient()
  const { error } = await admin
    .from('support_tickets')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', ticketId)
  if (error) return { error: error.message }
  return { success: true }
}

export async function sendAdminReply(ticketId: string, message: string) {
  const admin = createAdminClient()
  const { error } = await admin.from('ticket_replies').insert({
    ticket_id: ticketId,
    message,
    author_type: 'admin',
    author_name: 'Admin',
  })
  if (error) return { error: error.message }
  return { success: true }
}
