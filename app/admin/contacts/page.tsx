import { createAdminClient } from '@/lib/supabase/admin'
import { ContactsClient } from './contacts-client'

export const metadata = {
  title: 'Contacts — Lex AI Admin',
}

async function getTickets() {
  const admin = createAdminClient()

  const { data: tickets } = await admin
    .from('support_tickets')
    .select('*')
    .order('created_at', { ascending: false })

  return tickets ?? []
}

export default async function ContactsPage() {
  const tickets = await getTickets()
  return <ContactsClient initialTickets={tickets} />
}
