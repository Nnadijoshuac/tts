import { extractPDFCover, generateTextCover, createCoverCanvas } from './bookCover'

/**
 * Parse different file types and extract text content.
 * All parsing happens client-side in the browser.
 */

let pdfjsPromise = null

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`)
    if (existing) {
      if (existing.dataset.loaded === 'true') {
        resolve()
      } else {
        existing.addEventListener('load', () => resolve(), { once: true })
        existing.addEventListener(
          'error',
          () => reject(new Error(`Failed to load script ${src}`)),
          { once: true }
        )
      }
      return
    }

    const script = document.createElement('script')
    script.src = src
    script.async = true
    script.dataset.loaded = 'false'
    script.addEventListener('load', () => {
      script.dataset.loaded = 'true'
      resolve()
    })
    script.addEventListener('error', () => {
      reject(new Error(`Failed to load script ${src}`))
    })
    document.head.appendChild(script)
  })
}

async function loadPdfJs() {
  if (pdfjsPromise) return pdfjsPromise

  if (typeof window === 'undefined') {
    throw new Error('PDF parsing is only supported in the browser')
  }

  pdfjsPromise = (async () => {
    // Ensure PDF.js script is loaded globally
    await loadScript('https://cdn.jsdelivr.net/npm/pdfjs-dist@2.16.105/build/pdf.js')

    const pdfjsLib =
      window.pdfjsLib ||
      window['pdfjs-dist/build/pdf'] ||
      window['pdfjs-dist/legacy/build/pdf']

    if (!pdfjsLib || typeof pdfjsLib.getDocument !== 'function') {
      throw new Error('PDF.js library not available after script load')
    }

    try {
      pdfjsLib.GlobalWorkerOptions.workerSrc =
        'https://cdn.jsdelivr.net/npm/pdfjs-dist@2.16.105/build/pdf.worker.js'
    } catch (workerError) {
      console.warn('PDF.js worker configuration failed:', workerError)
    }

    pdfjsLib.disableWorker = true

    return pdfjsLib
  })()

  return pdfjsPromise
}

function uint8ArrayToBase64(uint8Array) {
  let binary = ''
  const len = uint8Array.byteLength
  for (let i = 0; i < len; i += 1) {
    binary += String.fromCharCode(uint8Array[i])
  }
  return btoa(binary)
}

export async function ensurePdfjsLib() {
  return loadPdfJs()
}

export async function parsePDF(file) {
  try {
    const pdfjsLib = await loadPdfJs()
    const arrayBuffer = await file.arrayBuffer()
    const typedArray = new Uint8Array(arrayBuffer)

    const loadingTask = pdfjsLib.getDocument({ data: typedArray })
    const pdf = await loadingTask.promise
    const pages = []

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
      try {
        const page = await pdf.getPage(pageNum)
        const textContent = await page.getTextContent()
        const pageText = textContent.items
          .map((item) => (item.str ? item.str : ''))
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim()

        pages.push(pageText)
      } catch (pageError) {
        console.warn(`Failed to read page ${pageNum}:`, pageError)
        pages.push('')
      }
    }

    const coverData = await extractPDFCover(pages)
    const coverImage = createCoverCanvas(coverData)

    return {
      type: 'pdf',
      pages,
      cover: coverImage,
      pdfData: uint8ArrayToBase64(typedArray),
    }
  } catch (error) {
    throw new Error(`Failed to parse PDF: ${error.message}`)
  }
}

export async function parseDOCX(file) {
  try {
    const mammoth = await import('mammoth')
    const arrayBuffer = await file.arrayBuffer()
    const result = await mammoth.extractRawText({ arrayBuffer })

    const coverData = generateTextCover(file.name)
    const coverImage = createCoverCanvas(coverData)

    return {
      type: 'text',
      content: result.value,
      cover: coverImage,
    }
  } catch (error) {
    throw new Error(`Failed to parse DOCX: ${error.message}`)
  }
}

export async function parseTXT(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (event) => resolve(event.target?.result || '')
    reader.onerror = () => reject(new Error('Failed to read text file'))
    reader.readAsText(file, 'utf-8')
  })
}

export async function parseFile(file) {
  const fileName = file.name.toLowerCase()
  const fileType = file.type

  if (fileType === 'application/pdf' || fileName.endsWith('.pdf')) {
    return parsePDF(file)
  }

  if (
    fileType ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    fileName.endsWith('.docx')
  ) {
    return parseDOCX(file)
  }

  if (fileType === 'application/msword' || fileName.endsWith('.doc')) {
    try {
      const content = await parseTXT(file)
      const coverData = generateTextCover(file.name)
      const coverImage = createCoverCanvas(coverData)
      return {
        type: 'text',
        content,
        cover: coverImage,
      }
    } catch {
      throw new Error('DOC files are not fully supported. Please convert to DOCX or PDF.')
    }
  }

  if (fileType === 'application/epub+zip' || fileName.endsWith('.epub')) {
    throw new Error('EPUB files are not supported. Please use PDF or TXT versions.')
  }

  if (
    fileType.includes('text/') ||
    fileName.endsWith('.txt') ||
    fileName.endsWith('.md') ||
    fileName.endsWith('.rtf')
  ) {
    const content = await parseTXT(file)
    const coverData = generateTextCover(file.name)
    const coverImage = createCoverCanvas(coverData)
    return {
      type: 'text',
      content,
      cover: coverImage,
    }
  }

  try {
    const content = await parseTXT(file)
    const coverData = generateTextCover(file.name)
    const coverImage = createCoverCanvas(coverData)
    return {
      type: 'text',
      content,
      cover: coverImage,
    }
  } catch (error) {
    throw new Error(
      `Unsupported file type: ${fileType || 'unknown'}. Please use PDF, DOCX, TXT, MD, or RTF files.`
    )
  }
}

export function getSupportedFileTypes() {
  return ['.txt', '.pdf', '.docx', '.doc', '.md', '.rtf']
}

export function getAcceptedMimeTypes() {
  return [
    'text/plain',
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword',
    'text/markdown',
    'application/rtf',
  ].join(',')
}

export function getAcceptedFileExtensions() {
  return getSupportedFileTypes().join(',')
}

export function getFileTypeDisplayName(fileType) {
  const typeMap = {
    'text/plain': 'TXT',
    'application/pdf': 'PDF',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
    'application/msword': 'DOC',
    'text/markdown': 'MD',
    'application/rtf': 'RTF',
    unknown: 'FILE',
  }

  return typeMap[fileType] || 'FILE'
}
