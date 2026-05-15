'use client'

import { useState, useTransition, useRef } from 'react'
import { Plus, Pencil, Trash2, Eye, EyeOff, X, Upload, FileText } from 'lucide-react'
import { createPost, updatePost, deletePost, togglePublish, uploadCoverImage } from './actions'
import { useToast } from '@/hooks/use-toast'
import { Toaster } from '@/components/ui/toaster'
import Image from 'next/image'

type Post = {
  id: string
  title: string
  excerpt: string | null
  content: string | null
  cover_url: string | null
  slug: string
  category: string | null
  published: boolean
  author_name: string | null
  created_at: string
  published_at: string | null
}

type FormData = {
  title: string
  excerpt: string
  content: string
  slug: string
  category: string
  author_name: string
  cover_url: string
}

const emptyForm: FormData = {
  title: '', excerpt: '', content: '', slug: '', category: '', author_name: 'Admin', cover_url: '',
}

function slugify(str: string) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function PostModal({
  post,
  onClose,
  onSave,
}: {
  post: Post | null
  onClose: () => void
  onSave: (data: FormData, publish: boolean) => void
}) {
  const [form, setForm] = useState<FormData>(
    post
      ? {
          title: post.title,
          excerpt: post.excerpt ?? '',
          content: post.content ?? '',
          slug: post.slug,
          category: post.category ?? '',
          author_name: post.author_name ?? 'Admin',
          cover_url: post.cover_url ?? '',
        }
      : emptyForm,
  )
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  function handleField(key: keyof FormData, value: string) {
    setForm((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'title' && !post) next.slug = slugify(value)
      return next
    })
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    const result = await uploadCoverImage(fd)
    if (result.url) handleField('cover_url', result.url)
    setUploading(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-12 overflow-y-auto">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div
        className="relative w-full max-w-2xl rounded-2xl border flex flex-col gap-5 p-6 mb-8"
        style={{ background: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-[var(--admin-text)]">
            {post ? 'Edit Post' : 'Create New Post'}
          </h3>
          <button onClick={onClose} className="text-[var(--admin-muted)] hover:text-[var(--admin-text)]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label className="text-xs text-[var(--admin-muted)] font-medium uppercase tracking-wider">Title</label>
            <input
              value={form.title}
              onChange={(e) => handleField('title', e.target.value)}
              placeholder="Post title"
              className="w-full px-3 py-2.5 rounded-lg border text-sm text-[var(--admin-text)] placeholder:text-[var(--admin-muted)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)]/40 focus:border-[var(--admin-accent)] transition"
              style={{ background: 'var(--admin-bg)', borderColor: 'var(--admin-border)' }}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-[var(--admin-muted)] font-medium uppercase tracking-wider">Slug</label>
            <input
              value={form.slug}
              onChange={(e) => handleField('slug', e.target.value)}
              placeholder="post-slug"
              className="w-full px-3 py-2.5 rounded-lg border text-sm text-[var(--admin-text)] placeholder:text-[var(--admin-muted)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)]/40 focus:border-[var(--admin-accent)] transition"
              style={{ background: 'var(--admin-bg)', borderColor: 'var(--admin-border)' }}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-[var(--admin-muted)] font-medium uppercase tracking-wider">Category</label>
            <input
              value={form.category}
              onChange={(e) => handleField('category', e.target.value)}
              placeholder="e.g. Contracts, Legal"
              className="w-full px-3 py-2.5 rounded-lg border text-sm text-[var(--admin-text)] placeholder:text-[var(--admin-muted)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)]/40 focus:border-[var(--admin-accent)] transition"
              style={{ background: 'var(--admin-bg)', borderColor: 'var(--admin-border)' }}
            />
          </div>
          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label className="text-xs text-[var(--admin-muted)] font-medium uppercase tracking-wider">Excerpt</label>
            <textarea
              value={form.excerpt}
              onChange={(e) => handleField('excerpt', e.target.value)}
              placeholder="Short description..."
              rows={2}
              className="w-full px-3 py-2.5 rounded-lg border text-sm text-[var(--admin-text)] placeholder:text-[var(--admin-muted)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)]/40 focus:border-[var(--admin-accent)] transition resize-none"
              style={{ background: 'var(--admin-bg)', borderColor: 'var(--admin-border)' }}
            />
          </div>
          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label className="text-xs text-[var(--admin-muted)] font-medium uppercase tracking-wider">Content</label>
            <textarea
              value={form.content}
              onChange={(e) => handleField('content', e.target.value)}
              placeholder="Write your post content here..."
              rows={8}
              className="w-full px-3 py-2.5 rounded-lg border text-sm text-[var(--admin-text)] placeholder:text-[var(--admin-muted)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)]/40 focus:border-[var(--admin-accent)] transition resize-none font-mono"
              style={{ background: 'var(--admin-bg)', borderColor: 'var(--admin-border)' }}
            />
          </div>
          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label className="text-xs text-[var(--admin-muted)] font-medium uppercase tracking-wider">Cover Image</label>
            <div className="flex gap-3 items-start">
              <div className="flex-1">
                <input
                  value={form.cover_url}
                  onChange={(e) => handleField('cover_url', e.target.value)}
                  placeholder="https://... or upload below"
                  className="w-full px-3 py-2.5 rounded-lg border text-sm text-[var(--admin-text)] placeholder:text-[var(--admin-muted)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)]/40 focus:border-[var(--admin-accent)] transition"
                  style={{ background: 'var(--admin-bg)', borderColor: 'var(--admin-border)' }}
                />
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm text-[var(--admin-muted)] hover:text-[var(--admin-text)] hover:bg-[var(--admin-surface-2)] disabled:opacity-50 transition"
                style={{ borderColor: 'var(--admin-border)' }}
              >
                <Upload className="w-4 h-4" />
                {uploading ? 'Uploading...' : 'Upload'}
              </button>
            </div>
            {form.cover_url && (
              <div className="relative w-full h-32 rounded-lg overflow-hidden mt-1">
                <Image src={form.cover_url} alt="Cover preview" fill className="object-cover" />
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-3 justify-end pt-2 border-t" style={{ borderColor: 'var(--admin-border)' }}>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm text-[var(--admin-muted)] hover:text-[var(--admin-text)] hover:bg-[var(--admin-surface-2)] transition"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(form, false)}
            className="px-4 py-2 rounded-lg text-sm border text-[var(--admin-text)] hover:bg-[var(--admin-surface-2)] transition"
            style={{ borderColor: 'var(--admin-border)' }}
          >
            Save Draft
          </button>
          <button
            onClick={() => onSave(form, true)}
            className="px-4 py-2 rounded-lg text-sm bg-[var(--admin-accent)] text-white hover:bg-[var(--admin-accent-hover)] transition"
          >
            Publish
          </button>
        </div>
      </div>
    </div>
  )
}

export function BlogClient({ initialPosts }: { initialPosts: Post[] }) {
  const [posts, setPosts] = useState(initialPosts)
  const [editing, setEditing] = useState<Post | null | 'new'>()
  const [isPending, startTransition] = useTransition()
  const { toast } = useToast()

  function handleSave(formData: FormData, publish: boolean) {
    startTransition(async () => {
      const isNew = editing === 'new'
      const result = isNew
        ? await createPost({ ...formData, published: publish })
        : await updatePost((editing as Post).id, { ...formData, published: publish })

      if (result.error) {
        toast({ title: 'Error', description: result.error, variant: 'destructive' })
        return
      }

      if (isNew && result.data) {
        setPosts((prev) => [result.data!, ...prev])
      } else if (result.data) {
        setPosts((prev) => prev.map((p) => p.id === (editing as Post).id ? result.data! : p))
      }
      setEditing(undefined)
      toast({ title: isNew ? 'Post created' : 'Post updated' })
    })
  }

  function handleDelete(postId: string) {
    if (!confirm('Delete this post?')) return
    startTransition(async () => {
      const result = await deletePost(postId)
      if (result.error) {
        toast({ title: 'Error', description: result.error, variant: 'destructive' })
      } else {
        setPosts((prev) => prev.filter((p) => p.id !== postId))
        toast({ title: 'Post deleted' })
      }
    })
  }

  function handleTogglePublish(postId: string, current: boolean) {
    startTransition(async () => {
      const result = await togglePublish(postId, !current)
      if (result.error) {
        toast({ title: 'Error', description: result.error, variant: 'destructive' })
      } else {
        setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, published: !current } : p))
        toast({ title: !current ? 'Post published' : 'Post unpublished' })
      }
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--admin-text)] text-balance">Blog</h1>
          <p className="text-sm text-[var(--admin-muted)] mt-1">{posts.length} posts</p>
        </div>
        <button
          onClick={() => setEditing('new')}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--admin-accent)] text-white text-sm font-medium hover:bg-[var(--admin-accent-hover)] transition"
        >
          <Plus className="w-4 h-4" />
          New Post
        </button>
      </div>

      <div
        className="rounded-xl border overflow-hidden"
        style={{ background: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
      >
        {posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-[var(--admin-muted)]">
            <FileText className="w-10 h-10 opacity-30" />
            <p className="text-sm">No posts yet. Create your first one.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--admin-border)', background: 'var(--admin-surface-2)' }}>
                  {['Title', 'Category', 'Status', 'Created', 'Actions'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-medium text-[var(--admin-muted)] uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr
                    key={post.id}
                    className="hover:bg-[var(--admin-surface-2)] transition"
                    style={{ borderBottom: '1px solid var(--admin-border)' }}
                  >
                    <td className="px-4 py-3">
                      <p className="text-[var(--admin-text)] font-medium truncate max-w-[280px]">{post.title}</p>
                      <p className="text-xs text-[var(--admin-muted)] truncate max-w-[280px]">{post.excerpt}</p>
                    </td>
                    <td className="px-4 py-3 text-[var(--admin-muted)]">{post.category ?? '—'}</td>
                    <td className="px-4 py-3">
                      <span
                        className="text-xs px-2 py-0.5 rounded-full"
                        style={{
                          background: post.published ? 'rgba(34,197,94,0.12)' : 'rgba(107,118,148,0.15)',
                          color: post.published ? '#22c55e' : '#6b7694',
                        }}
                      >
                        {post.published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[var(--admin-muted)]">{formatDate(post.created_at)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleTogglePublish(post.id, post.published)}
                          disabled={isPending}
                          title={post.published ? 'Unpublish' : 'Publish'}
                          className="p-1.5 rounded-lg hover:bg-[var(--admin-surface)] text-[var(--admin-muted)] hover:text-[var(--admin-text)] transition"
                        >
                          {post.published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => setEditing(post)}
                          className="p-1.5 rounded-lg hover:bg-[var(--admin-accent-soft)] text-[var(--admin-muted)] hover:text-[var(--admin-accent)] transition"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(post.id)}
                          disabled={isPending}
                          className="p-1.5 rounded-lg hover:bg-[rgba(239,68,68,0.12)] text-[var(--admin-muted)] hover:text-[var(--admin-danger)] transition"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {(editing === 'new' || (editing && editing !== 'new')) && (
        <PostModal
          post={editing === 'new' ? null : editing}
          onClose={() => setEditing(undefined)}
          onSave={handleSave}
        />
      )}
      <Toaster />
    </div>
  )
}
