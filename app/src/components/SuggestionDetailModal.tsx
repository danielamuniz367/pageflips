import { Suggestion } from '@/lib/supabase'

function storeLinks(title: string, author: string) {
  const q = encodeURIComponent(`${title} ${author}`)
  return [
    {
      name: 'Barnes & Noble',
      emoji: '🛍️',
      url: `https://www.barnesandnoble.com/s/${encodeURIComponent(`${title} ${author}`)}`,
    },
    {
      name: 'Bookshop.org',
      emoji: '📚',
      url: `https://bookshop.org/search?keywords=${q}`,
      sub: 'Supports local bookstores',
    },
    {
      name: 'Goodreads',
      emoji: '⭐',
      url: `https://www.goodreads.com/search?q=${q}`,
      sub: 'Reviews & ratings',
    },
    {
      name: 'Google',
      emoji: '🔍',
      url: `https://www.google.com/search?q=${encodeURIComponent(`${title} ${author} book`)}`,
    },
  ]
}

export default function SuggestionDetailModal({
  suggestion,
  rank,
  onClose,
}: {
  suggestion: Suggestion
  rank: number
  onClose: () => void
}) {
  const links = storeLinks(suggestion.title, suggestion.author)

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#1a1a1a] border border-white/10 rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-end">
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors text-xl">✕</button>
        </div>

        <div className="flex gap-5">
          <div className="w-28 flex-shrink-0">
            <div className="aspect-[2/3] rounded-lg bg-gradient-to-br from-purple-900/40 to-pink-900/40 flex items-center justify-center text-4xl">📖</div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-bold px-2.5 py-0.5 rounded-full">
                #{rank} pick
              </span>
              <span className="bg-white/10 text-white text-sm font-bold px-2.5 py-0.5 rounded-full">
                {suggestion.score}% match
              </span>
            </div>
            <h2 className="font-display text-2xl font-semibold leading-tight">{suggestion.title}</h2>
            <p className="text-white/50 text-base mt-1">{suggestion.author}</p>
            <div className="mt-3 p-3.5 bg-white/5 rounded-lg">
              <p className="text-sm text-white/40 uppercase tracking-wide mb-1.5">Why you&apos;ll love it</p>
              <p className="text-base text-white/80 leading-relaxed">{suggestion.reason}</p>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <p className="text-sm text-white/40 uppercase tracking-wide mb-3">Find this book</p>
          <div className="grid grid-cols-2 gap-2">
            {links.map(link => (
              <a
                key={link.name}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors border border-white/5 hover:border-white/15"
              >
                <span className="text-lg">{link.emoji}</span>
                <div className="min-w-0">
                  <p className="text-base font-medium truncate">{link.name}</p>
                  {link.sub && <p className="text-sm text-white/40 truncate">{link.sub}</p>}
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
