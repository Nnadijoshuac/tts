import { NextResponse } from 'next/server'

export async function GET(request) {
  const searchParams = request.nextUrl.searchParams
  const url = searchParams.get('url')

  if (!url) {
    return NextResponse.json(
      { error: 'Missing URL parameter' },
      { status: 400 }
    )
  }

  try {
    // Validate URL
    if (!url || typeof url !== 'string') {
      return NextResponse.json(
        { error: 'Invalid URL' },
        { status: 400 }
      )
    }

    // Only allow HTTP/HTTPS URLs
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      return NextResponse.json(
        { error: 'Invalid URL scheme' },
        { status: 400 }
      )
    }

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    })
    
    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.statusText} (${response.status})`)
    }

    // Get the content type
    const contentType = response.headers.get('content-type') || 'application/octet-stream'
    
    // Check content length (limit to 50MB to prevent memory issues)
    const contentLength = response.headers.get('content-length')
    if (contentLength && parseInt(contentLength) > 50 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File too large (max 50MB)' },
        { status: 413 }
      )
    }
    
    // Read the response as array buffer
    const arrayBuffer = await response.arrayBuffer()
    
    // Convert to base64 for JSON response
    const buffer = Buffer.from(arrayBuffer)
    const base64 = buffer.toString('base64')

    return NextResponse.json({
      content: base64,
      contentType: contentType,
      size: buffer.length,
    })
  } catch (error) {
    console.error('Download error:', error)
    return NextResponse.json(
      { error: `Failed to download file: ${error.message}` },
      { status: 500 }
    )
  }
}

