'use server'

import { createAdminClient } from '@/lib/supabase/admin'

type PostInput = {
  title: string
  excerpt: string
  content: string
  slug: string
  category: string
  author_name: string
  cover_url: string
  published: boolean
}

export async function createPost(input: PostInput) {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('blog_posts')
    .insert({
      title: input.title,
      excerpt: input.excerpt || null,
      content: input.content || null,
      slug: input.slug,
      category: input.category || null,
      author_name: input.author_name || null,
      cover_url: input.cover_url || null,
      published: input.published,
      published_at: input.published ? new Date().toISOString() : null,
    })
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function updatePost(id: string, input: PostInput) {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('blog_posts')
    .update({
      title: input.title,
      excerpt: input.excerpt || null,
      content: input.content || null,
      slug: input.slug,
      category: input.category || null,
      author_name: input.author_name || null,
      cover_url: input.cover_url || null,
      published: input.published,
      updated_at: new Date().toISOString(),
      published_at: input.published ? new Date().toISOString() : null,
    })
    .eq('id', id)
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function deletePost(id: string) {
  const admin = createAdminClient()
  const { error } = await admin.from('blog_posts').delete().eq('id', id)
  if (error) return { error: error.message }
  return { success: true }
}

export async function togglePublish(id: string, published: boolean) {
  const admin = createAdminClient()
  const { error } = await admin
    .from('blog_posts')
    .update({
      published,
      published_at: published ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
  if (error) return { error: error.message }
  return { success: true }
}

export async function uploadCoverImage(formData: FormData) {
  const file = formData.get('file') as File
  if (!file) return { error: 'No file provided' }

  const admin = createAdminClient()
  const ext = file.name.split('.').pop()
  const path = `blog-covers/${Date.now()}.${ext}`

  const { error } = await admin.storage
    .from('blog-images')
    .upload(path, file, { contentType: file.type, upsert: false })

  if (error) return { error: error.message }

  const { data } = admin.storage.from('blog-images').getPublicUrl(path)
  return { url: data.publicUrl }
}
