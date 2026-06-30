'use client'

import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { searchBooksClient, type SearchResult } from '@/lib/clientBooks'

const RATING_LABELS = ['', 'Hated it', "Didn't like", 'It was ok', 'Liked it', 'Loved it']

export default function AddBookModal({ onClose, onAdd }: { onClose: () => void; onAdd: () => void }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [searching, setSearching] = useState(false)
  const [selected, setSelected] = useState<SearchResult | null>(null)
  const [manual, setManual] = useState(false)
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [rating, setRating] = useState(0)
  const [saving, setSaving] = useState(false)
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (selected || manual || query.trim().length < 3) {
      setResults([])
      return
    }
    if (debounce.current) clearTimeout(debounce.current)
    debounce.current = setTimeout(async () => {
      setSearching(true)
      try {
        setResults(await searchBooksClient(query))
      } finally {
        setSearching(false)
      }
    }, 350)
    return () => {
      if (debounce.current) clearTimeout(debounce.current)
    }
  }, [query, selected, manual])

  function pick(r: SearchResult) {
    setSelected(r)
    setTitle(r.title)
    setAuthor(r.author)
    setResults([])
  }

  function reset() {
    setSelected(null)
    setManual(false)
    setTitle('')
    setAuthor('')
    setQuery('')
  }

  async function save() {
    if (!title.trim() || !author.trim() || rating === 0) return
    setSaving(true)
    await supabase.from('books').insert({
      title: title.trim(),
      author: author.trim(),
      rating,
      cover_url: selected?.cover_url ?? null,
    })
    onAdd()
    onClose()
  }

  const showForm = selected || manual

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#1a1a1a] border border-white/10 rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold">Add a book</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors text-xl">✕</button>
        </div>

        {!showForm && (
          <>
            <div className="relative">
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search by title or author (optional)..."
                className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-sm outline-none focus:border-purple-500 transition-colors placeholder:text-white/20"
                autoFocus
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30">🔍</span>
            </div>

            <div className="mt-3 space-y-1">
              {searching && <p className="text-white/30 text-sm py-3 text-center">Searching...</p>}
              {!searching && results.map((r, i) => (
                <button
                  key={i}
                  onClick={() => pick(r)}
                  className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors text-left"
                >
                  {r.cover_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.cover_url} alt="" className="w-9 h-12 object-cover rounded flex-shrink-0" />
                  ) : (
                    <div className="w-9 h-12 rounded bg-gradient-to-br from-purple-900/40 to-pink-900/40 flex items-center justify-center text-sm flex-shrink-0">📚</div>
                  )}
                  <div className="min-w-0">
                    <p className="text-base font-medium truncate">{r.title}</p>
                    <p className="text-sm text-white/40 truncate">{r.author}</p>
                  </div>
                </button>
              ))}
              {!searching && query.trim().length >= 3 && results.length === 0 && (
                <p className="text-white/40 text-sm py-3 text-center">No results — add it manually below</p>
              )}
            </div>

            <div className="mt-4 flex items-center gap-3 text-white/20">
              <div className="h-px bg-white/10 flex-1" />
              <span className="text-xs uppercase tracking-wider">or</span>
              <div className="h-px bg-white/10 flex-1" />
            </div>

            <button
              onClick={() => setManual(true)}
              className="w-full mt-4 flex items-center justify-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all rounded-lg py-3 text-sm font-medium"
            >
              ✍️ Enter book details manually
            </button>
          </>
        )}

        {showForm && (
          <>
            <div className="flex items-center gap-3 mb-4 p-3 bg-white/5 rounded-lg">
              {selected?.cover_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={selected.cover_url} alt="" className="w-12 h-16 object-cover rounded flex-shrink-0" />
              ) : (
                <div className="w-12 h-16 rounded bg-gradient-to-br from-purple-900/40 to-pink-900/40 flex items-center justify-center flex-shrink-0">📚</div>
              )}
              <div className="flex-1 min-w-0">
                {manual ? (
                  <div className="space-y-2">
                    <input
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                      placeholder="Title"
                      className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-purple-500"
                      autoFocus
                    />
                    <input
                      value={author}
                      onChange={e => setAuthor(e.target.value)}
                      placeholder="Author"
                      className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-purple-500"
                    />
                  </div>
                ) : (
                  <>
                    <p className="font-display font-semibold text-base truncate">{title}</p>
                    <p className="text-white/40 text-sm truncate">{author}</p>
                  </>
                )}
              </div>
              <button onClick={reset} className="text-white/30 hover:text-white text-sm flex-shrink-0">change</button>
            </div>

            <label className="text-sm text-white/60 mb-2 block">Your rating</label>
            <div className="flex gap-3 items-center mb-6">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className={`text-2xl transition-all hover:scale-125 ${star <= rating ? 'opacity-100' : 'opacity-20'}`}
                >
                  ★
                </button>
              ))}
              {rating > 0 && <span className="text-sm text-white/40 ml-1">{RATING_LABELS[rating]}</span>}
            </div>

            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 border border-white/10 py-3 rounded-lg text-sm font-medium hover:bg-white/5 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={save}
                disabled={!title.trim() || !author.trim() || rating === 0 || saving}
                className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 py-3 rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                {saving ? 'Saving...' : 'Add Book'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
