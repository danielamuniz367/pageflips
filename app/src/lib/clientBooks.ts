// Browser-side book lookups. Running these from the user's browser (residential
// IP) avoids the rate-limiting that hits Vercel's shared datacenter IPs.
// Both Open Library and Google Books send permissive CORS headers.

export type SearchResult = {
  title: string
  author: string
  cover_url?: string
}

const olCover = (id?: number) =>
  id ? `https://covers.openlibrary.org/b/id/${id}-L.jpg` : undefined

async function timed(url: string, ms = 6000): Promise<Response | null> {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), ms)
  try {
    return await fetch(url, { signal: ctrl.signal })
  } catch {
    return null
  } finally {
    clearTimeout(t)
  }
}

async function olSearch(query: string, limit = 10): Promise<SearchResult[]> {
  const res = await timed(
    `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=${limit}&fields=title,author_name,cover_i`
  )
  if (!res?.ok) return []
  const data = await res.json()
  return (data.docs ?? []).map((d: { title?: string; author_name?: string[]; cover_i?: number }) => ({
    title: d.title ?? 'Unknown',
    author: d.author_name?.join(', ') ?? 'Unknown author',
    cover_url: olCover(d.cover_i),
  }))
}

async function gbSearch(query: string, limit = 10): Promise<SearchResult[]> {
  const res = await timed(
    `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=${limit}&country=US`
  )
  if (!res?.ok) return []
  const data = await res.json()
  if (!Array.isArray(data.items)) return []
  return data.items.map((it: {
    volumeInfo: { title?: string; authors?: string[]; imageLinks?: { thumbnail?: string } }
  }) => ({
    title: it.volumeInfo.title ?? 'Unknown',
    author: it.volumeInfo.authors?.join(', ') ?? 'Unknown author',
    cover_url: it.volumeInfo.imageLinks?.thumbnail?.replace('http://', 'https://'),
  }))
}

export async function searchBooksClient(query: string): Promise<SearchResult[]> {
  const ol = await olSearch(query)
  if (ol.length) return ol
  return gbSearch(query)
}

export async function findCoverClient(title: string, author: string): Promise<string | undefined> {
  const res = await timed(
    `https://openlibrary.org/search.json?title=${encodeURIComponent(title)}&author=${encodeURIComponent(author)}&limit=1&fields=cover_i`
  )
  if (res?.ok) {
    const data = await res.json()
    const cover = olCover(data.docs?.[0]?.cover_i)
    if (cover) return cover
  }
  const gb = await gbSearch(`${title} ${author}`, 1)
  return gb[0]?.cover_url
}
