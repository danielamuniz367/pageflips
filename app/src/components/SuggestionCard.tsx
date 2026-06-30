import { Suggestion } from '@/lib/supabase'

const RANK_COLORS = [
  'from-yellow-500 to-orange-500',
  'from-slate-400 to-slate-500',
  'from-amber-600 to-amber-700',
  'from-purple-500 to-pink-500',
]

export default function SuggestionCard({
  suggestion,
  rank,
  onClick,
}: {
  suggestion: Suggestion
  rank: number
  onClick: () => void
}) {
  const gradient = RANK_COLORS[rank - 1] ?? 'from-purple-500/30 to-pink-500/30'
  const isTop3 = rank <= 3

  return (
    <div
      onClick={onClick}
      className={`group relative bg-white/[0.03] rounded-2xl overflow-hidden border border-white/5 hover:border-white/20 transition-all duration-300 hover:-translate-y-1.5 cursor-pointer hover:shadow-2xl hover:shadow-purple-500/10 ${isTop3 ? 'ring-1 ring-white/10' : ''}`}
    >
      <div className={`aspect-[2/3] bg-gradient-to-br ${gradient} opacity-70 flex flex-col items-center justify-center relative`}>
        <span className="text-5xl">📖</span>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className={`absolute top-3 left-3 bg-gradient-to-r ${gradient} text-white text-sm font-bold px-2.5 py-1 rounded-full shadow-lg`}>
          #{rank}
        </div>
        <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur text-white text-sm font-bold px-2.5 py-1 rounded-full">
          {suggestion.score}% match
        </div>
      </div>
      <div className="p-4">
        <p className="font-display font-semibold text-base leading-snug line-clamp-2">{suggestion.title}</p>
        <p className="text-white/50 text-sm mt-1">{suggestion.author}</p>
        <p className="text-white/60 text-sm mt-2 leading-relaxed line-clamp-3">{suggestion.reason}</p>
        <p className="text-purple-400 text-sm mt-3 font-medium group-hover:translate-x-1 transition-transform">Where to find it →</p>
      </div>
    </div>
  )
}
