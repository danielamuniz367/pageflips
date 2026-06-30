'use client'

import { useState, useEffect } from 'react'
import { supabase, Book, Suggestion } from '@/lib/supabase'
import BookCard from '@/components/BookCard'
import SuggestionCard from '@/components/SuggestionCard'
import SuggestionDetailModal from '@/components/SuggestionDetailModal'
import AddBookModal from '@/components/AddBookModal'

export default function Home() {
  const [books, setBooks] = useState<Book[]>([])
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [view, setView] = useState<'library' | 'suggestions'>('library')
  const [detail, setDetail] = useState<{ suggestion: Suggestion; rank: number } | null>(null)
  const [profile, setProfile] = useState('')
  const [seeding, setSeeding] = useState(false)

  useEffect(() => {
    fetchBooks()
  }, [])

  const SAMPLE_BOOKS = [
    { title: 'Normal People', author: 'Sally Rooney', rating: 5 },
    { title: 'The Song of Achilles', author: 'Madeline Miller', rating: 5 },
    { title: 'Circe', author: 'Madeline Miller', rating: 4 },
    { title: 'The Midnight Library', author: 'Matt Haig', rating: 2 },
    { title: 'Where the Crawdads Sing', author: 'Delia Owens', rating: 3 },
  ]

  async function loadSamples() {
    setSeeding(true)
    try {
      await supabase.from('books').insert(SAMPLE_BOOKS)
      await fetchBooks()
    } finally {
      setSeeding(false)
    }
  }

  async function fetchBooks() {
    const { data } = await supabase
      .from('books')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setBooks(data)
  }

  async function getSuggestions() {
    if (books.length < 2) {
      alert('Add at least 2 books first so PageFlips can learn your taste!')
      return
    }
    setLoading(true)
    setView('suggestions')
    try {
      const res = await fetch('/api/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ books }),
      })
      const data = await res.json()
      if (!res.ok) {
        alert(data.error ?? 'Something went wrong generating suggestions.')
        setView('library')
        return
      }
      setSuggestions(data.suggestions ?? [])
      setProfile(data.profile ?? '')
    } finally {
      setLoading(false)
    }
  }

  async function deleteBook(id: string) {
    await supabase.from('books').delete().eq('id', id)
    setBooks(prev => prev.filter(b => b.id !== id))
  }

  async function updateRating(id: string, rating: number) {
    await supabase.from('books').update({ rating }).eq('id', id)
    setBooks(prev => prev.map(b => b.id === id ? { ...b, rating } : b))
  }

  return (
    <main className="min-h-screen text-white">
      <div className="sticky top-0 z-30 backdrop-blur-xl bg-[#0b0a0f]/70 border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl drop-shadow-[0_0_12px_rgba(168,85,247,0.5)]">📖</span>
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight leading-none">PageFlips</h1>
            <p className="text-white/45 text-sm mt-1 hidden sm:block">
              Netflix for books — rate what you&apos;ve read, get AI-ranked picks of what&apos;s next
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-white/5 rounded-full p-1 gap-1 border border-white/5">
            <button
              onClick={() => setView('library')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${view === 'library' ? 'bg-white text-black shadow-lg' : 'text-white/60 hover:text-white'}`}
            >
              My Library
            </button>
            <button
              onClick={() => setView('suggestions')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${view === 'suggestions' ? 'bg-white text-black shadow-lg' : 'text-white/60 hover:text-white'}`}
            >
              Suggestions
            </button>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-white text-black px-4 py-2 rounded-full text-sm font-semibold hover:bg-white/90 transition-all shadow-lg"
          >
            + Add Book
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {view === 'library' && (
          <>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="font-display text-3xl font-semibold">Your Library</h2>
                <p className="text-white/40 text-sm mt-1.5">{books.length} {books.length === 1 ? 'book' : 'books'} rated</p>
              </div>
              <button
                onClick={getSuggestions}
                className="bg-gradient-to-r from-purple-500 to-pink-500 px-5 py-2.5 rounded-full font-semibold text-sm hover:opacity-90 transition-all shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40"
              >
                ✨ Get Suggestions
              </button>
            </div>

            {books.length === 0 ? (
              <div className="text-center py-24 animate-fade-up">
                <p className="text-6xl mb-5">📚</p>
                <p className="font-display text-2xl font-medium text-white/90">Tell PageFlips what you&apos;ve loved</p>
                <p className="text-white/40 text-sm mt-3 max-w-md mx-auto leading-relaxed">Rate a few books and our AI ranks your next great read — with a reason for every pick</p>
                <div className="flex items-center justify-center gap-3 mt-8">
                  <button
                    onClick={() => setShowModal(true)}
                    className="bg-white text-black px-6 py-3 rounded-full font-semibold hover:bg-white/90 transition-all shadow-lg"
                  >
                    Add your first book
                  </button>
                  <button
                    onClick={loadSamples}
                    disabled={seeding}
                    className="border border-white/20 px-6 py-3 rounded-full font-semibold hover:bg-white/5 transition-all disabled:opacity-50"
                  >
                    {seeding ? 'Loading...' : '✨ Try with sample books'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 animate-fade-up">
                {books.map(book => (
                  <BookCard key={book.id} book={book} onDelete={deleteBook} onRate={updateRating} />
                ))}
              </div>
            )}
          </>
        )}

        {view === 'suggestions' && (
          <>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="font-display text-3xl font-semibold">Suggested For You</h2>
                <p className="text-white/40 text-sm mt-1.5">Ranked by how well they match your taste</p>
              </div>
              <button
                onClick={getSuggestions}
                className="border border-white/15 px-4 py-2 rounded-full text-sm font-medium hover:bg-white/5 transition-all"
              >
                🔄 Refresh
              </button>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-28 gap-5">
                <div className="relative">
                  <div className="w-14 h-14 border-2 border-purple-500/30 border-t-purple-400 rounded-full animate-spin" />
                  <span className="absolute inset-0 flex items-center justify-center text-lg">📖</span>
                </div>
                <p className="font-display text-white/60 text-lg italic">Finding your next obsession…</p>
              </div>
            ) : suggestions.length === 0 ? (
              <div className="text-center py-24 animate-fade-up">
                <p className="text-6xl mb-5">✨</p>
                <p className="font-display text-xl text-white/70">No suggestions yet</p>
                <button onClick={getSuggestions} className="mt-7 bg-gradient-to-r from-purple-500 to-pink-500 px-6 py-3 rounded-full font-semibold hover:opacity-90 transition-all shadow-lg shadow-purple-500/20">
                  Generate suggestions
                </button>
              </div>
            ) : (
              <div className="animate-fade-up">
                {profile && (
                  <div className="mb-8 p-6 rounded-2xl bg-gradient-to-br from-purple-500/15 via-pink-500/10 to-transparent border border-purple-500/20 relative overflow-hidden">
                    <div className="absolute -top-8 -right-8 text-8xl opacity-10 select-none">✨</div>
                    <p className="text-sm text-purple-300 uppercase tracking-[0.15em] mb-2 font-semibold">Your taste profile</p>
                    <p className="font-display text-white/90 text-2xl md:text-3xl leading-relaxed italic">{profile}</p>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {suggestions.map((s, i) => (
                    <SuggestionCard
                      key={i}
                      suggestion={s}
                      rank={i + 1}
                      onClick={() => setDetail({ suggestion: s, rank: i + 1 })}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {showModal && (
        <AddBookModal onClose={() => setShowModal(false)} onAdd={fetchBooks} />
      )}

      {detail && (
        <SuggestionDetailModal
          suggestion={detail.suggestion}
          rank={detail.rank}
          onClose={() => setDetail(null)}
        />
      )}
    </main>
  )
}
