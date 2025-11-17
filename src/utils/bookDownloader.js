/**
 * Utility functions for downloading books from external sources
 */

/**
 * Download a book from a URL and convert it to text
 */
export async function downloadBook(url, format = 'txt') {
  try {
    // Fetch the book file
    const response = await fetch(`/api/download?url=${encodeURIComponent(url)}`)
    
    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || 'Failed to download book')
    }

    const data = await response.json()
    const { content: base64Content, contentType } = data

    // Convert base64 back to blob
    const binaryString = atob(base64Content)
    const bytes = new Uint8Array(binaryString.length)
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i)
    }

    // Create a File object from the blob
    const blob = new Blob([bytes], { type: contentType })
    const fileName = `book.${format}`
    const file = new File([blob], fileName, { type: contentType })

    // Parse the file based on its format
    const { parseFile } = await import('./fileParser')
    console.log(`Parsing ${format.toUpperCase()} file: ${fileName}`)
    const parsedResult = await parseFile(file)
    console.log('Parse result:', parsedResult)

    // Handle different parse result formats
    let textContent = ''
    let isPdf = false
    let pages = []
    
    let cover = parsedResult.cover || null

    if (parsedResult.type === 'pdf') {
      isPdf = true
      pages = parsedResult.pages || []
      textContent = pages.join('\n\n')
      cover = parsedResult.cover || null
      console.log(`PDF parsed successfully: ${pages.length} pages extracted`)
    } else {
      textContent = parsedResult.content || (typeof parsedResult === 'string' ? parsedResult : '')
      cover = parsedResult.cover || cover
      console.log(`Text file parsed: ${textContent.length} characters`)
    }

    return {
      content: textContent,
      fileName: fileName,
      fileType: contentType,
      isPdf: isPdf,
      pages: isPdf ? pages : undefined,
      cover,
      pdfData: parsedResult.pdfData || null,
    }
  } catch (error) {
    console.error('Book download error:', error)
    throw new Error(`Failed to download book: ${error.message}`)
  }
}

/**
 * Download book directly from URL (for CORS-enabled sources)
 */
export async function downloadBookDirect(url, format = 'txt') {
  try {
    // First, try proxy download (more reliable for external sources)
    try {
      return await downloadBook(url, format)
    } catch (proxyError) {
      console.log('Proxy download failed, trying direct download...', proxyError)
      // Fallback to direct download
    }

    // Try direct download as fallback
    const response = await fetch(url, {
      mode: 'cors',
    })
    
    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.statusText} (${response.status})`)
    }

    const contentType = response.headers.get('content-type') || 
      (format === 'pdf' ? 'application/pdf' : 'text/plain')
    const blob = await response.blob()
    const fileName = `book.${format}`
    const file = new File([blob], fileName, { type: contentType })

    // Parse the file based on its format
    const { parseFile } = await import('./fileParser')
    console.log(`Parsing ${format.toUpperCase()} file: ${fileName}`)
    const parsedResult = await parseFile(file)
    console.log('Parse result:', parsedResult)

    // Handle different parse result formats
    let textContent = ''
    let isPdf = false
    let pages = []
    
    let cover = parsedResult.cover || null

    if (parsedResult.type === 'pdf') {
      isPdf = true
      pages = parsedResult.pages || []
      textContent = pages.join('\n\n')
      cover = parsedResult.cover || null
      console.log(`PDF parsed successfully: ${pages.length} pages extracted`)
    } else {
      textContent = parsedResult.content || (typeof parsedResult === 'string' ? parsedResult : '')
      cover = parsedResult.cover || cover
      console.log(`Text file parsed: ${textContent.length} characters`)
    }

    if (!textContent || textContent.trim().length === 0) {
      throw new Error('File appears to be empty after parsing')
    }

    return {
      content: textContent,
      fileName: fileName,
      fileType: contentType,
      isPdf: isPdf,
      pages: isPdf ? pages : undefined,
      cover,
      pdfData: parsedResult.pdfData || null,
    }
  } catch (error) {
    console.error('Download error:', error)
    throw new Error(`Failed to download book: ${error.message}`)
  }
}

