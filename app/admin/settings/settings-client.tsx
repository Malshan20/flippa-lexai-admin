'use client'

import { useState, useTransition } from 'react'
import { updateProfile, updatePassword } from './actions'
import { useToast } from '@/hooks/use-toast'
import { Toaster } from '@/components/ui/toaster'
import { User, Lock, Shield } from 'lucide-react'

interface SettingsClientProps {
  email: string
  fullName: string
}

export function SettingsClient({ email, fullName }: SettingsClientProps) {
  const [name, setName] = useState(fullName)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isPending, startTransition] = useTransition()
  const { toast } = useToast()

  function handleProfileSave() {
    startTransition(async () => {
      const result = await updateProfile(name)
      if (result.error) {
        toast({ title: 'Error', description: result.error, variant: 'destructive' })
      } else {
        toast({ title: 'Profile updated' })
      }
    })
  }

  function handlePasswordSave() {
    if (newPassword !== confirmPassword) {
      toast({ title: 'Passwords do not match', variant: 'destructive' })
      return
    }
    if (newPassword.length < 8) {
      toast({ title: 'Password must be at least 8 characters', variant: 'destructive' })
      return
    }
    startTransition(async () => {
      const result = await updatePassword(newPassword)
      if (result.error) {
        toast({ title: 'Error', description: result.error, variant: 'destructive' })
      } else {
        toast({ title: 'Password updated' })
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
      }
    })
  }

  return (
    <div className="flex flex-col gap-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--admin-text)] text-balance">Settings</h1>
        <p className="text-sm text-[var(--admin-muted)] mt-1">Manage your admin account</p>
      </div>

      {/* Profile section */}
      <div
        className="rounded-xl border p-6 flex flex-col gap-5"
        style={{ background: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'var(--admin-accent-soft)' }}>
            <User className="w-4.5 h-4.5 text-[var(--admin-accent)]" style={{ width: 18, height: 18 }} />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[var(--admin-text)]">Profile</h2>
            <p className="text-xs text-[var(--admin-muted)]">Update your admin profile information</p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[var(--admin-muted)] uppercase tracking-wider">Email</label>
            <input
              value={email}
              disabled
              className="w-full px-3 py-2.5 rounded-lg border text-sm opacity-50 cursor-not-allowed"
              style={{
                background: 'var(--admin-bg)',
                borderColor: 'var(--admin-border)',
                color: 'var(--admin-muted)',
              }}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[var(--admin-muted)] uppercase tracking-wider">Full Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full px-3 py-2.5 rounded-lg border text-sm text-[var(--admin-text)] placeholder:text-[var(--admin-muted)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)]/40 focus:border-[var(--admin-accent)] transition"
              style={{ background: 'var(--admin-bg)', borderColor: 'var(--admin-border)' }}
            />
          </div>
          <button
            onClick={handleProfileSave}
            disabled={isPending}
            className="self-end px-4 py-2 rounded-lg bg-[var(--admin-accent)] text-white text-sm font-medium hover:bg-[var(--admin-accent-hover)] disabled:opacity-50 transition"
          >
            Save Profile
          </button>
        </div>
      </div>

      {/* Password section */}
      <div
        className="rounded-xl border p-6 flex flex-col gap-5"
        style={{ background: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(239,68,68,0.12)' }}>
            <Lock className="w-4 h-4 text-[var(--admin-danger)]" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[var(--admin-text)]">Change Password</h2>
            <p className="text-xs text-[var(--admin-muted)]">Set a new password for your admin account</p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {[
            { label: 'New Password', value: newPassword, setter: setNewPassword },
            { label: 'Confirm Password', value: confirmPassword, setter: setConfirmPassword },
          ].map(({ label, value, setter }) => (
            <div key={label} className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-[var(--admin-muted)] uppercase tracking-wider">{label}</label>
              <input
                type="password"
                value={value}
                onChange={(e) => setter(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2.5 rounded-lg border text-sm text-[var(--admin-text)] placeholder:text-[var(--admin-muted)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)]/40 focus:border-[var(--admin-accent)] transition"
                style={{ background: 'var(--admin-bg)', borderColor: 'var(--admin-border)' }}
              />
            </div>
          ))}
          <button
            onClick={handlePasswordSave}
            disabled={isPending || !newPassword}
            className="self-end px-4 py-2 rounded-lg bg-[var(--admin-danger)] text-white text-sm font-medium hover:opacity-90 disabled:opacity-50 transition"
          >
            Update Password
          </button>
        </div>
      </div>

      {/* System info */}
      <div
        className="rounded-xl border p-6 flex flex-col gap-4"
        style={{ background: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(245,158,11,0.12)' }}>
            <Shield className="w-4 h-4 text-[var(--admin-warning)]" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[var(--admin-text)]">System Information</h2>
            <p className="text-xs text-[var(--admin-muted)]">Platform details</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Platform', value: 'Lex AI Admin' },
            { label: 'Database', value: 'Supabase PostgreSQL' },
            { label: 'Auth', value: 'Supabase Auth' },
            { label: 'Storage', value: 'Supabase Storage' },
          ].map(({ label, value }) => (
            <div key={label} className="rounded-lg p-3" style={{ background: 'var(--admin-surface-2)' }}>
              <p className="text-xs text-[var(--admin-muted)] mb-1">{label}</p>
              <p className="text-sm text-[var(--admin-text)]">{value}</p>
            </div>
          ))}
        </div>
      </div>

      <Toaster />
    </div>
  )
}
