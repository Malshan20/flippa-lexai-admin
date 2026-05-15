import { createAdminClient } from '@/lib/supabase/admin'
import { BlogClient } from './blog-client'

export const metadata = {
  title: 'Blog — Lex AI Admin',
}

async function getPosts() {
  const admin = createAdminClient()
  const { data } = await admin
    .from('blog_posts')
    .select('*')
    .order('created_at', { ascending: false })
  return data ?? []
}

export default async function BlogPage() {
  const posts = await getPosts()
  return <BlogClient initialPosts={posts} />
}
