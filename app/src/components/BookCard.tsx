'use client'

import { Book } from '@/lib/supabase'

const RATING_LABELS = ['', 'Hated it', 'Didn\'t like', 'It was ok', 'Liked it', 'Loved it']

export default function BookCard({
  book,
  onDelete,
  onRate,
}: {
  book: Book
  onDelete: (id: string) => void
  onRate: (id: string, rating: number) => void
}) {
  return (
    <div className="group relative bg-white/[0.03] rounded-2xl overflow-hidden hover:bg-white/[0.06] transition-all duration-300 border border-white/5 hover:border-white/15 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/40">
      <div className="aspect-[2/3] bg-gradient-to-br from-purple-900/40 to-pink-900/40 flex items-center justify-center relative">
        {book.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
        ) : (
          <span className="text-4xl">📚</span>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <button
          onClick={() => onDelete(book.id)}
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 backdrop-blur rounded-full w-7 h-7 flex items-center justify-center text-xs hover:bg-red-500/80"
        >
          ✕
        </button>
      </div>
      <div className="p-4">
        <p className="font-display font-semibold text-base leading-snug line-clamp-2">{book.title}</p>
        <p className="text-white/50 text-sm mt-1 line-clamp-1">{book.author}</p>
        <div className="flex gap-1 mt-2.5">
          {[1, 2, 3, 4, 5].map(star => (
            <button
              key={star}
              onClick={() => onRate(book.id, star)}
              title={RATING_LABELS[star]}
              className={`text-lg transition-transform hover:scale-125 ${star <= book.rating ? 'opacity-100' : 'opacity-20'}`}
            >
              ★
            </button>
          ))}
        </div>
        {book.rating > 0 && (
          <p className="text-white/40 text-sm mt-1.5">{RATING_LABELS[book.rating]}</p>
        )}
      </div>
    </div>
  )
}
