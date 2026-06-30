import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export type Book = {
  id: string
  title: string
  author: string
  rating: number
  cover_url?: string
  created_at: string
}

export type Suggestion = {
  title: string
  author: string
  reason: string
  score: number
  cover_url?: string
}
