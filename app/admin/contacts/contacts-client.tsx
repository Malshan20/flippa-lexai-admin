'use client'

import { useState, useEffect, useRef, useTransition } from 'react'
import { createClient } from '@/lib/supabase/client'
import { MessageSquare, X, Send, Trash2, CheckCircle, ChevronRight, Clock } from 'lucide-react'
import { deleteTicket, updateTicketStatus, sendAdminReply } from './actions'
import { useToast } from '@/hooks/use-toast'
import { Toaster } from '@/components/ui/toaster'

type Ticket = {
  id: string
  name: string
  email: string
  subject: string
  message: string
  status: string
  priority: string
  category: string | null
  ticket_number: number
  created_at: string
  user_id: string | null
}

type Reply = {
  id: string
  ticket_id: string
  message: string
  author_type: string
  author_name: string
  created_at: string
}

const priorityColors: Record<string, string> = {
  low: '#22c55e',
  medium: '#f59e0b',
  high: '#ef4444',
  urgent: '#ef4444',
}

const statusColors: Record<string, string> = {
  open: '#f59e0b',
  resolved: '#22c55e',
  closed: '#6b7694',
  pending: '#3b82f6',
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function formatTime(d: string) {
  return new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}

export function ContactsClient({ initialTickets }: { initialTickets: Ticket[] }) {
  const [tickets, setTickets] = useState(initialTickets)
  const [selected, setSelected] = useState<Ticket | null>(null)
  const [replies, setReplies] = useState<Reply[]>([])
  const [reply, setReply] = useState('')
  const [loadingReplies, setLoadingReplies] = useState(false)
  const [isPending, startTransition] = useTransition()
  const bottomRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  // Load replies when ticket is selected
  useEffect(() => {
    if (!selected) return
    setLoadingReplies(true)
    const supabase = createClient()

    supabase
      .from('ticket_replies')
      .select('*')
      .eq('ticket_id', selected.id)
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        setReplies(data ?? [])
        setLoadingReplies(false)
      })

    // Realtime subscription
    const channel = supabase
      .channel(`ticket-${selected.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'ticket_replies',
        filter: `ticket_id=eq.${selected.id}`,
      }, (payload) => {
        setReplies((prev) => [...prev, payload.new as Reply])
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [selected?.id])

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [replies])

  function handleDelete(ticketId: string) {
    if (!confirm('Delete this ticket?')) return
    startTransition(async () => {
      const result = await deleteTicket(ticketId)
      if (result.error) {
        toast({ title: 'Error', description: result.error, variant: 'destructive' })
      } else {
        setTickets((prev) => prev.filter((t) => t.id !== ticketId))
        if (selected?.id === ticketId) setSelected(null)
        toast({ title: 'Ticket deleted' })
      }
    })
  }

  function handleResolve(ticketId: string) {
    startTransition(async () => {
      const result = await updateTicketStatus(ticketId, 'resolved')
      if (result.error) {
        toast({ title: 'Error', description: result.error, variant: 'destructive' })
      } else {
        setTickets((prev) => prev.map((t) => t.id === ticketId ? { ...t, status: 'resolved' } : t))
        if (selected?.id === ticketId) setSelected((prev) => prev ? { ...prev, status: 'resolved' } : null)
        toast({ title: 'Ticket resolved' })
      }
    })
  }

  function handleSendReply() {
    if (!reply.trim() || !selected) return
    const message = reply.trim()
    setReply('')
    startTransition(async () => {
      const result = await sendAdminReply(selected.id, message)
      if (result.error) {
        toast({ title: 'Error', description: result.error, variant: 'destructive' })
      }
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--admin-text)] text-balance">Contacts</h1>
        <p className="text-sm text-[var(--admin-muted)] mt-1">{tickets.length} support tickets</p>
      </div>

      <div className="flex gap-4 h-[calc(100vh-220px)] min-h-[500px]">
        {/* Ticket list */}
        <div
          className={`flex flex-col border rounded-xl overflow-hidden shrink-0 ${selected ? 'hidden md:flex md:w-80' : 'flex w-full md:w-80'}`}
          style={{ background: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
        >
          <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--admin-border)' }}>
            <p className="text-sm font-medium text-[var(--admin-text)]">All Tickets</p>
          </div>
          <div className="flex-1 overflow-y-auto admin-scroll">
            {tickets.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full gap-2 text-[var(--admin-muted)]">
                <MessageSquare className="w-8 h-8 opacity-40" />
                <p className="text-sm">No tickets yet</p>
              </div>
            )}
            {tickets.map((ticket) => (
              <button
                key={ticket.id}
                onClick={() => setSelected(ticket)}
                className={`w-full text-left px-4 py-3 border-b transition flex items-start gap-3 ${
                  selected?.id === ticket.id
                    ? 'bg-[var(--admin-accent-soft)]'
                    : 'hover:bg-[var(--admin-surface-2)]'
                }`}
                style={{ borderColor: 'var(--admin-border)' }}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs text-[var(--admin-muted)]">#{ticket.ticket_number}</span>
                    <span
                      className="text-[10px] px-1.5 py-0.5 rounded-full capitalize"
                      style={{
                        background: `${statusColors[ticket.status] ?? '#6b7694'}20`,
                        color: statusColors[ticket.status] ?? '#6b7694',
                      }}
                    >
                      {ticket.status}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--admin-text)] truncate font-medium">{ticket.subject}</p>
                  <p className="text-xs text-[var(--admin-muted)] truncate mt-0.5">{ticket.name} · {ticket.email}</p>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-[var(--admin-muted)] mt-1 shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* Chat panel */}
        {selected ? (
          <div
            className="flex-1 flex flex-col border rounded-xl overflow-hidden"
            style={{ background: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b" style={{ borderColor: 'var(--admin-border)' }}>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSelected(null)}
                  className="md:hidden text-[var(--admin-muted)] hover:text-[var(--admin-text)] transition"
                >
                  <X className="w-4 h-4" />
                </button>
                <div>
                  <p className="text-sm font-medium text-[var(--admin-text)]">{selected.subject}</p>
                  <p className="text-xs text-[var(--admin-muted)]">
                    {selected.name} &middot; {selected.email} &middot;
                    <span
                      className="ml-1 capitalize"
                      style={{ color: priorityColors[selected.priority] ?? '#6b7694' }}
                    >
                      {selected.priority} priority
                    </span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {selected.status !== 'resolved' && (
                  <button
                    onClick={() => handleResolve(selected.id)}
                    disabled={isPending}
                    title="Mark resolved"
                    className="p-2 rounded-lg hover:bg-[rgba(34,197,94,0.12)] text-[var(--admin-muted)] hover:text-[#22c55e] transition"
                  >
                    <CheckCircle className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => handleDelete(selected.id)}
                  disabled={isPending}
                  title="Delete ticket"
                  className="p-2 rounded-lg hover:bg-[rgba(239,68,68,0.12)] text-[var(--admin-muted)] hover:text-[var(--admin-danger)] transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto admin-scroll p-5 flex flex-col gap-4">
              {/* Original message */}
              <div className="flex flex-col gap-1 items-start max-w-[80%]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-[var(--admin-text)]">{selected.name}</span>
                  <span className="text-xs text-[var(--admin-muted)]">{formatDate(selected.created_at)}</span>
                </div>
                <div
                  className="rounded-2xl rounded-tl-sm px-4 py-3 text-sm"
                  style={{ background: 'var(--admin-surface-2)', color: 'var(--admin-text)' }}
                >
                  {selected.message}
                </div>
              </div>

              {loadingReplies && (
                <div className="flex items-center gap-2 text-[var(--admin-muted)]">
                  <Clock className="w-3.5 h-3.5 animate-spin" />
                  <span className="text-xs">Loading replies...</span>
                </div>
              )}

              {replies.map((r) => {
                const isAdmin = r.author_type === 'admin'
                return (
                  <div
                    key={r.id}
                    className={`flex flex-col gap-1 max-w-[80%] ${isAdmin ? 'self-end items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-[var(--admin-text)]">{r.author_name}</span>
                      <span className="text-xs text-[var(--admin-muted)]">{formatTime(r.created_at)}</span>
                    </div>
                    <div
                      className={`rounded-2xl px-4 py-3 text-sm ${isAdmin ? 'rounded-tr-sm' : 'rounded-tl-sm'}`}
                      style={{
                        background: isAdmin ? 'var(--admin-accent)' : 'var(--admin-surface-2)',
                        color: isAdmin ? '#fff' : 'var(--admin-text)',
                      }}
                    >
                      {r.message}
                    </div>
                  </div>
                )
              })}
              <div ref={bottomRef} />
            </div>

            {/* Reply input */}
            <div className="px-4 py-3 border-t flex gap-3 items-end" style={{ borderColor: 'var(--admin-border)' }}>
              <textarea
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSendReply()
                  }
                }}
                placeholder="Write a reply..."
                rows={2}
                className="flex-1 resize-none rounded-xl px-3 py-2 text-sm border focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)]/40 focus:border-[var(--admin-accent)] transition"
                style={{
                  background: 'var(--admin-surface-2)',
                  borderColor: 'var(--admin-border)',
                  color: 'var(--admin-text)',
                }}
              />
              <button
                onClick={handleSendReply}
                disabled={isPending || !reply.trim()}
                className="p-2.5 rounded-xl bg-[var(--admin-accent)] text-white hover:bg-[var(--admin-accent-hover)] disabled:opacity-40 transition"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div
            className="hidden md:flex flex-1 flex-col items-center justify-center rounded-xl border gap-3 text-[var(--admin-muted)]"
            style={{ background: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
          >
            <MessageSquare className="w-10 h-10 opacity-30" />
            <p className="text-sm">Select a ticket to view the conversation</p>
          </div>
        )}
      </div>
      <Toaster />
    </div>
  )
}
