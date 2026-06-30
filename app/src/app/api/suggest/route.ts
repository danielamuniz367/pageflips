import { NextRequest, NextResponse } from 'next/server'
import { Book } from '@/lib/supabase'

// Free models, tried in order. If one is rate-limited, we fall back to the next.
const FREE_MODELS = [
  'openai/gpt-oss-120b:free',
  'google/gemma-4-31b-it:free',
  'nvidia/nemotron-3-super-120b-a12b:free',
  'meta-llama/llama-3.3-70b-instruct:free',
  'qwen/qwen3-next-80b-a3b-instruct:free',
]

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

async function callModel(prompt: string): Promise<string | null> {
  for (const model of FREE_MODELS) {
    // up to 3 attempts per model, backing off on rate-limits
    for (let attempt = 0; attempt < 3; attempt++) {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: prompt }],
        }),
      })
      const data = await res.json()
      const content = data.choices?.[0]?.message?.content
      if (content) return content

      // rate-limited upstream → wait and retry, else move to next model
      const retryAfter = data.error?.metadata?.retry_after_seconds
      if (data.error?.code === 429 && retryAfter) {
        await sleep(Math.min(retryAfter * 1000, 4000))
        continue
      }
      break // non-retryable error for this model → try next model
    }
  }
  return null
}

type Parsed = {
  profile: string
  suggestions: { title: string; author: string; reason: string; score: number }[]
}

function parseResult(content: string): Parsed {
  // strip markdown fences if present
  let cleaned = content.trim()
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/, '').replace(/\s*```$/, '')
  }
  // grab the first JSON object/array if there's surrounding prose
  const match = cleaned.match(/[{[][\s\S]*[}\]]/)
  if (match) cleaned = match[0]

  const parsed = JSON.parse(cleaned)
  if (Array.isArray(parsed)) return { profile: '', suggestions: parsed }
  return {
    profile: parsed.profile ?? '',
    suggestions: parsed.suggestions ?? parsed.books ?? [],
  }
}

export async function POST(req: NextRequest) {
  const { books }: { books: Book[] } = await req.json()

  const loved = books.filter(b => b.rating >= 4)
  const liked = books.filter(b => b.rating === 3)
  const disliked = books.filter(b => b.rating <= 2)

  const prompt = `You are a world-class book recommender. Based on this reader's ratings, suggest 8 books they'd love.

Books they loved (4-5 stars):
${loved.map(b => `- "${b.title}" by ${b.author}`).join('\n') || 'None yet'}

Books they liked (3 stars):
${liked.map(b => `- "${b.title}" by ${b.author}`).join('\n') || 'None yet'}

Books they didn't enjoy (1-2 stars):
${disliked.map(b => `- "${b.title}" by ${b.author}`).join('\n') || 'None yet'}

Return a JSON OBJECT with this exact shape:
{
  "profile": "one warm, specific sentence describing this reader's taste (themes, tone, genres they gravitate toward)",
  "suggestions": [
    {
      "title": "string",
      "author": "string",
      "reason": "1-2 sentences on why they'd love it based on their taste",
      "score": number 1-100 confidence this matches their taste
    }
  ]
}

Include exactly 8 suggestions, ranked from best match to least. Return ONLY the JSON object, no markdown, no explanation.`

  const content = await callModel(prompt)
  if (!content) {
    return NextResponse.json(
      { error: 'All free models are busy right now. Please try again in a few seconds.' },
      { status: 503 }
    )
  }

  let profile = ''
  let suggestions
  try {
    const result = parseResult(content)
    profile = result.profile
    suggestions = result.suggestions
  } catch {
    return NextResponse.json({ error: 'Failed to parse suggestions', raw: content }, { status: 500 })
  }

  // Covers are looked up in the browser (see SuggestionCard) to avoid the
  // rate-limiting that hits server-side requests from Vercel's shared IPs.
  return NextResponse.json({ profile, suggestions })
}
