/**
 * Generate and extract book covers
 */

export async function extractPDFCover(pages) {
  try {
    // For PDFs, we'll generate a cover based on the first page text
    const firstPageText = pages[0] || ''
    const lines = firstPageText.split('\n').filter(line => line.trim())
    
    // Extract title and author-like info
    const title = lines[0] || 'Untitled'
    const subtitle = lines[1] || ''
    
    return {
      type: 'generated',
      title: title.substring(0, 50),
      subtitle: subtitle.substring(0, 50),
      color: generateColorFromText(title)
    }
  } catch (error) {
    console.error('Error extracting PDF cover:', error)
    return generateDefaultCover()
  }
}

export function generateDefaultCover() {
  return {
    type: 'generated',
    title: 'My Book',
    subtitle: 'Unknown Author',
    color: '#6366f1'
  }
}

export function generateColorFromText(text) {
  // Generate a consistent color based on text hash
  let hash = 0
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  
  const colors = [
    '#6366f1', // indigo
    '#3b82f6', // blue
    '#06b6d4', // cyan
    '#10b981', // emerald
    '#f59e0b', // amber
    '#ef4444', // red
    '#8b5cf6', // violet
    '#ec4899', // pink
  ]
  
  const index = Math.abs(hash) % colors.length
  return colors[index]
}

export function generateTextCover(fileName) {
  // Generate a cover for text files
  return {
    type: 'generated',
    title: fileName.replace(/\.[^/.]+$/, '').substring(0, 50),
    subtitle: 'Text File',
    color: generateColorFromText(fileName)
  }
}

export function createCoverCanvas(cover, width = 200, height = 300) {
  // Create an SVG cover that can be embedded as data URL
  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${cover.color};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${adjustColorBrightness(cover.color, -30)};stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#grad)"/>
      <rect width="${width}" height="${height}" fill="rgba(0,0,0,0.1)"/>
      
      <!-- Title -->
      <text
        x="${width / 2}"
        y="${height / 2 - 20}"
        font-size="20"
        font-weight="bold"
        fill="white"
        text-anchor="middle"
        font-family="system-ui, -apple-system, sans-serif"
        word-spacing="100%"
      >
        ${escapeXml(cover.title.split(' ').slice(0, 3).join(' '))}
      </text>
      
      <!-- Subtitle -->
      <text
        x="${width / 2}"
        y="${height / 2 + 20}"
        font-size="14"
        fill="rgba(255,255,255,0.8)"
        text-anchor="middle"
        font-family="system-ui, -apple-system, sans-serif"
      >
        ${escapeXml(cover.subtitle.substring(0, 20))}
      </text>
      
      <!-- Decorative element -->
      <circle cx="${width / 2}" cy="${height - 40}" r="15" fill="rgba(255,255,255,0.2)"/>
      <circle cx="${width / 4}" cy="40" r="10" fill="rgba(255,255,255,0.15)"/>
      <circle cx="${(width * 3) / 4}" cy="${height - 60}" r="8" fill="rgba(255,255,255,0.15)"/>
    </svg>
  `
  
  const base64 = btoa(unescape(encodeURIComponent(svg)))
  return `data:image/svg+xml;base64,${base64}`
}

function adjustColorBrightness(color, percent) {
  const hex = color.replace('#', '')
  const num = parseInt(hex, 16)
  const amt = Math.round(2.55 * percent)
  const R = Math.max(0, Math.min(255, (num >> 16) + amt))
  const G = Math.max(0, Math.min(255, (num >> 8 & 0x00FF) + amt))
  const B = Math.max(0, Math.min(255, (num & 0x0000FF) + amt))
  
  return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)
}

function escapeXml(unsafe) {
  return unsafe.replace(/[<>&'"]/g, function (c) {
    switch (c) {
      case '<': return '&lt;'
      case '>': return '&gt;'
      case '&': return '&amp;'
      case '\'': return '&apos;'
      case '"': return '&quot;'
    }
  })
}

export async function storeCoverImage(bookId, coverData) {
  console.log(`Placeholder: Storing cover image for book ${bookId}`);
  // Actual implementation to be added later, likely involving IndexedDB
  return Promise.resolve();
}

