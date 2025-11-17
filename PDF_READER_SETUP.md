# PDF Parsing - Installation & Troubleshooting Guide

## ✅ What's Already Installed

You already have **pdfjs-dist** installed! Check your package.json:

```json
{
  "dependencies": {
    "pdfjs-dist": "^5.4.394"  // ← Already installed!
  }
}
```

**No additional installation needed!** ✅

## 🔧 How PDF Parsing Works

### Components Needed (All Already Present)

1. **pdfjs-dist** - PDF.js library (installed via npm) ✅
2. **pdf.worker.min.mjs** - Worker file (in `/public` folder) ✅
3. **fileParser.js** - Our parsing logic ✅
4. **Next.js** - Server to serve the worker ✅

### The Flow

```
1. User uploads PDF
   ↓
2. fileParser.js detects it's a PDF
   ↓
3. Imports pdfjs-dist (from node_modules)
   ↓
4. Sets worker path: /pdf.worker.min.mjs
   ↓
5. Browser loads worker from public folder
   ↓
6. PDF.js processes document in worker thread
   ↓
7. Text extracted from all pages
   ↓
8. Pages stored and displayed
```

## 🚀 How to Test PDF Parsing

### Step 1: Open Browser DevTools
```
Press: F12 (Windows/Linux) or Cmd+Option+I (Mac)
Go to: Console tab
Clear it: console.clear()
```

### Step 2: Try Uploading a PDF
1. Click "My Library"
2. Click "Add Book"
3. Select a PDF file
4. Watch the console for messages

### Step 3: Look for Success Messages
You should see checkmarks like this:

```
✓ Worker configured: /pdf.worker.min.mjs
✓ File loaded: document.pdf Size: 1234 KB
✓ PDF loaded: 50 pages
✓ Page 1: Introduction to Machine Learning...
✓ Page 2: Chapter 1 - Basic Concepts...
✓ Successfully extracted 50 pages
```

## 🐛 Troubleshooting

### Issue 1: "Worker is not defined" or "Worker failed"

**Cause:** Worker file not being served correctly

**Solutions:**
1. ✅ Verify `/public/pdf.worker.min.mjs` exists
2. ✅ Hard refresh browser: **Ctrl+Shift+R**
3. ✅ Clear browser cache: **Ctrl+Shift+Delete**
4. ✅ Restart dev server: Kill terminal, run `npm run dev`

**Quick Fix:**
```bash
# In terminal
npm run dev
# Then in browser
Ctrl+Shift+R  # Hard refresh
```

### Issue 2: "Failed to parse PDF: TypeError"

**Cause:** PDF file might be corrupted or in unsupported format

**Check:**
- Is the PDF valid? Try opening it in Adobe Reader
- Is it a modern PDF? Very old PDFs sometimes have issues
- Try a different PDF file

**Test with sample PDF:**
Download a fresh PDF from https://www.w3.org/WAI/WCAG21/Techniques/pdf/sample-pdf-file.pdf

### Issue 3: Console shows no messages at all

**Cause:** Browser didn't see the upload attempt

**Check:**
1. Make sure you're on the "My Library" tab
2. Click "Add Book" - you should see a file picker
3. Select a PDF file
4. Watch console immediately (before page changes)

### Issue 4: "Worker is undefined" error

**This is the most common issue!**

**Solution - Step by Step:**

1. **Stop the dev server**
```bash
Ctrl+C in terminal
```

2. **Restart it**
```bash
npm run dev
```

3. **Clear browser cache**
- Press: Ctrl+Shift+Delete
- Select "Cached images and files"
- Click "Clear"

4. **Hard refresh browser**
- Press: Ctrl+Shift+R (not just Ctrl+R)

5. **Try uploading PDF again**

### Issue 5: All pages show as empty

**Cause:** PDF might be image-based (scanned document)

**What's happening:** 
- Text-based PDFs work great ✅
- Scanned PDFs (images) have no text ❌
- The app handles this gracefully

**Test:** Try with a different PDF that has selectable text

## 📋 Verification Checklist

Use this to verify everything is set up correctly:

- [ ] `/public/pdf.worker.min.mjs` exists
- [ ] `pdfjs-dist` in package.json  
- [ ] `npm run dev` is running
- [ ] Browser console is open
- [ ] Uploaded a valid PDF file
- [ ] Saw checkmark (✓) messages in console

## 🎯 What Each Console Message Means

| Message | Meaning |
|---------|---------|
| `✓ Worker configured` | Worker file found ✅ |
| `✓ File loaded` | PDF uploaded and ready |
| `✓ PDF loaded: X pages` | PDF opened successfully |
| `✓ Page X: ...` | Text extracted from page |
| `✓ Successfully extracted` | All pages processed ✅ |
| `⚠ Page X failed` | One page had issue (OK if text extracted from others) |
| `✗ PDF parsing failed` | Major error - check details below |

## 🔍 Common Error Messages Explained

### "TypeError: worker is not defined"
- **Cause:** Worker not loading
- **Fix:** Hard refresh + restart dev server

### "Error: Invalid PDF structure"
- **Cause:** File is not a valid PDF
- **Fix:** Try different PDF file

### "NetworkError"
- **Cause:** Worker file not accessible
- **Fix:** Verify `/public/pdf.worker.min.mjs` exists

### "TypeError: Cannot read properties of undefined"
- **Cause:** PDFJS not loaded properly
- **Fix:** Clear cache + hard refresh

## ⚙️ Advanced Debugging

### Check if Worker is Actually Loading

1. Open DevTools
2. Go to **Network** tab
3. Upload a PDF
4. Look for request to `pdf.worker.min.mjs`
5. It should show status **200** (success)

If status is **404** (not found):
- Worker file path is wrong
- Or file doesn't exist

### Check Worker in Sources Tab

1. Open DevTools
2. Go to **Sources** tab
3. Look for "Workers" section
4. Should show PDF worker thread

## 🚀 Complete Reset (Nuclear Option)

If nothing works:

```bash
# 1. Stop dev server
Ctrl+C

# 2. Clear node_modules and reinstall
rm -r node_modules
npm install

# 3. Clear Next.js cache
rm -r .next

# 4. Start fresh
npm run dev

# 5. In browser
Ctrl+Shift+Delete  # Clear cache
Ctrl+Shift+R       # Hard refresh
```

## ✅ Verification Test

### Test PDF Upload
1. Go to http://localhost:3002
2. Click "My Library"
3. Click "Add Book"
4. Upload any PDF
5. Open DevTools Console (F12)

**Expected:** You should see green checkmarks (✓) in console

**If you see them:** ✅ PDF parsing is working!
**If you don't:** Check troubleshooting above

## 📞 Still Having Issues?

1. **Check console for the exact error message**
2. **Note any red error text**
3. **Try a different PDF file**
4. **Restart dev server**
5. **Hard refresh browser**

The most common fix is:
1. Stop dev server: `Ctrl+C`
2. Start it: `npm run dev`
3. Hard refresh: `Ctrl+Shift+R`

This works 95% of the time! 🎉

