import { NextResponse } from 'next/server'

// Simple in-memory cache (replace with Redis for prod)
const cache = {}

export async function GET(request) {
  const searchParams = request.nextUrl.searchParams
  const q = searchParams.get('q')

  if (!q) {
    return NextResponse.json(
      { error: 'Missing query parameter "q"' },
      { status: 400 }
    )
  }

  // Return cached results if available
  if (cache[q]) {
    return NextResponse.json(cache[q])
  }

  try {
    // 1️⃣ Gutendex search
    let gutendexBooks = []
    try {
      // Create abort controller for timeout
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout
      
      const gutendexRes = await fetch(
        `https://gutendex.com/books?search=${encodeURIComponent(q)}&languages=en`,
        {
          headers: {
            'Accept': 'application/json',
          },
          signal: controller.signal,
        }
      )
      
      clearTimeout(timeoutId)
      
      if (!gutendexRes.ok) {
        console.error(`Gutendex API error: ${gutendexRes.status} ${gutendexRes.statusText}`)
        throw new Error(`Gutendex API returned ${gutendexRes.status}`)
      }
      
      const gutendexData = await gutendexRes.json()
      
      if (gutendexData.results && Array.isArray(gutendexData.results)) {
        gutendexBooks = gutendexData.results.slice(0, 20).map((b) => {
          // Prefer PDF, then TXT, skip EPUB
          const pdfUrl = b.formats?.['application/pdf']
          const txtUrl = b.formats?.['text/plain; charset=utf-8'] || b.formats?.['text/plain']
          
          return {
            source: 'Gutendex',
            title: b.title || 'Untitled',
            authors: (b.authors || []).map((a) => a.name).join(', ') || 'Unknown Author',
            formats: b.formats, // EPUB, PDF, TXT links
            download: pdfUrl || txtUrl || null,
            downloadFormat: pdfUrl ? 'pdf' : txtUrl ? 'txt' : null,
          }
        }).filter(b => b.download && b.title && b.title !== 'Untitled') // Only include books with downloadable formats and valid titles
      }
    } catch (gutendexError) {
      console.error('Gutendex search error:', gutendexError)
      // If it's not a timeout or network error, we can continue
      if (gutendexError.name === 'AbortError' || gutendexError.name === 'TypeError') {
        console.error('Network error or timeout:', gutendexError.message)
      }
      // Continue and return empty array if no books found
    }

    // 2️⃣ Open Library search (simplified - focus on Gutendex for reliability)
    let olBooks = []
    // Open Library integration can be added later if needed
    // For now, we focus on Gutendex which is more reliable

    // 3️⃣ Merge and dedupe (simple by title)
    const allBooks = [...gutendexBooks, ...olBooks]
    const uniqueBooks = []
    const titles = new Set()

    for (const book of allBooks) {
      if (!book || !book.title || !book.download) continue
      
      const key = book.title.toLowerCase().trim()
      if (!titles.has(key)) {
        titles.add(key)
        uniqueBooks.push(book)
      }
    }

    // If no books found, return empty array (not an error)
    if (uniqueBooks.length === 0) {
      // Still cache empty results to avoid repeated API calls
      cache[q] = []
      return NextResponse.json([])
    }

    // Cache for 5 min
    cache[q] = uniqueBooks
    setTimeout(() => {
      delete cache[q]
    }, 300_000)

    return NextResponse.json(uniqueBooks)
  } catch (error) {
    console.error('Book search error:', error)
    // Return empty array on error instead of error response
    // This allows the UI to show "no results" instead of an error
    return NextResponse.json([])
  }
}

