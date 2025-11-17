# PDF Parsing Debug Guide

## Key Fixes Applied

### 1. **Corrected Import Path** ✅
**File:** `src/utils/fileParser.js`

**Problem:** Was importing from `'pdfjs-dist'` which doesn't work properly
```javascript
// ❌ WRONG
const pdfjsLib = await import('pdfjs-dist')

// ✅ CORRECT
const { default: pdfjsLib } = await import('pdfjs-dist/build/pdf.min.mjs')
```

### 2. **Worker Setup Timing** ✅
**File:** `src/utils/fileParser.js`

The worker MUST be set up before calling `getDocument()`. The corrected order:
```javascript
// 1. Import the library
const { default: pdfjsLib } = await import('pdfjs-dist/build/pdf.min.mjs')

// 2. Set up the worker (BEFORE getDocument)
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'
}

// 3. Then call getDocument
const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer })
```

### 3. **Enhanced Error Handling** ✅
**File:** `src/utils/fileParser.js`

Added per-page error handling to gracefully handle PDFs with problematic pages:
```javascript
for (let i = 1; i <= pdf.numPages; i++) {
  try {
    const page = await pdf.getPage(i)
    const text = await page.getTextContent()
    const pageText = text.items.map(item => item.str).join(' ')
    pages.push(pageText.trim())
  } catch (pageError) {
    console.warn(`Failed to extract text from page ${i}:`, pageError)
    pages.push('') // Add empty string for failed pages
  }
}
```

### 4. **Improved Parse Result Handling** ✅
**File:** `src/utils/bookDownloader.js`

Added proper handling for PDF parse results which return `{ type: 'pdf', pages: [...] }`:
```javascript
if (parsedResult.type === 'pdf') {
  isPdf = true
  pages = parsedResult.pages || []
  textContent = pages.join('\n\n')
} else {
  textContent = parsedResult.content || parsedResult
}
```

### 5. **Added Diagnostic Logging** ✅
**Files:** `src/utils/fileParser.js`, `src/utils/bookDownloader.js`, `src/views/MyLibrary.jsx`

Console logging now tracks:
- File being processed (name, type, size)
- Parse result structure
- Number of pages extracted
- Content length
- Any errors encountered

## Debugging Steps

### Step 1: Open Browser Console
1. Open your application in the browser
2. Press `F12` to open Developer Tools
3. Go to the **Console** tab
4. Clear console with `console.clear()`

### Step 2: Attempt PDF Upload
1. Click "Add Book" in My Library
2. Select a PDF file
3. Watch the console for logs

### Step 3: Look for These Console Messages

**Successful PDF parsing:**
```
Processing file: document.pdf, type: application/pdf, size: 1234567
Parse result received: {type: 'pdf', pages: Array(50)}
PDF file: 50 pages, 123456 characters
Book added successfully: {id: '1234567890', title: 'document.pdf', ...}
```

**If it fails, you'll see error messages like:**
```
PDF parsing error: NetworkError: A network error occurred.
// OR
PDF parsing error: "Invalid PDF structure"
// OR
PDF parsing error: "worker is not defined"
```

## Common Issues & Solutions

### Issue 1: "worker is not defined"
**Cause:** Worker file not found or not properly configured
**Solution:** Verify `/public/pdf.worker.min.mjs` exists

### Issue 2: "Invalid PDF structure"
**Cause:** PDF is corrupted or not a valid PDF
**Solution:** Try with a different PDF file from a trusted source

### Issue 3: Empty pages returned
**Cause:** PDF might be image-based (scanned document) with no embedded text
**Solution:** This is expected for scanned PDFs. The system handles it gracefully.

### Issue 4: Blank file after parsing
**Cause:** All pages failed to extract text
**Solution:** Check browser console for specific page errors

## Testing with Different PDFs

Test with these types of PDFs:
1. **Text PDF** - Regular PDF with selectable text (should work)
2. **Scanned PDF** - Image-based PDF (will have empty or sparse text)
3. **Large PDF** - Multi-hundred page document (tests performance)
4. **Complex PDF** - With images, tables, etc. (tests robustness)

## Files Modified

- `src/utils/fileParser.js` - Fixed PDF parsing logic
- `src/utils/bookDownloader.js` - Fixed parse result handling
- `src/views/MyLibrary.jsx` - Added error logging and better error messages

## Performance Notes

- PDF text extraction happens in the browser (no server processing)
- Large PDFs (100+ pages) may take a few seconds
- Worker runs in a separate thread to avoid blocking the UI
- All processing happens client-side for privacy

