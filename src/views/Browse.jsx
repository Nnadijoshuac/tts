'use client'

import { useState } from 'react'
import { Search, BookOpen, Download, Loader2, AlertCircle, X } from 'lucide-react'
import { useBookStore } from '@/store/bookStore'
import { downloadBookDirect } from '@/utils/bookDownloader'
import { motion, AnimatePresence } from 'framer-motion'

export default function Browse({ onBookSelect }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [books, setBooks] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [isDownloading, setIsDownloading] = useState(null)
  const [error, setError] = useState('')
  const { addBook } = useBookStore()

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) return

    setIsSearching(true)
    setError('')
    setBooks([])

    try {
      const response = await fetch(`/api/books?q=${encodeURIComponent(searchQuery.trim())}`)
      if (!response.ok) throw new Error('Failed to fetch books from server.')
      const data = await response.json()
      setBooks(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSearching(false)
    }
  }

  const handleDownload = async (book) => {
    setIsDownloading(book.title)
    setError('')
    try {
      const format = book.downloadFormat || 'txt'
      const bookData = await downloadBookDirect(book.download, format)
      if (!bookData || !bookData.content.trim()) throw new Error('Downloaded file is empty.')
      
      const newBook = addBook({
        ...bookData,
        title: book.title,
        fileName: `${book.title}.${format}`,
      })
      if (onBookSelect) onBookSelect(newBook)
    } catch (err) {
      setError(`Failed to download "${book.title}": ${err.message}`)
    } finally {
      setIsDownloading(null)
    }
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="p-6 border-b border-gray-200 bg-white">
        <h2 className="text-3xl font-bold text-gray-800">Browse</h2>
        <p className="text-gray-500 mt-1">Discover free books from Project Gutenberg</p>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-7xl mx-auto">
          <form onSubmit={handleSearch} className="mb-8">
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for classics like 'Moby Dick' or 'Pride and Prejudice'"
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  disabled={isSearching}
                />
              </div>
              <button
                type="submit"
                disabled={isSearching || !searchQuery.trim()}
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-semibold w-36"
              >
                {isSearching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                <span>{isSearching ? 'Searching...' : 'Search'}</span>
              </button>
            </div>
          </form>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-6 p-4 bg-red-100 border border-red-300 rounded-lg flex items-start gap-3 text-red-800"
              >
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold">Error</p>
                  <p className="text-sm">{error}</p>
                </div>
                <button onClick={() => setError('')} className="p-1 rounded-full hover:bg-red-200"><X className="w-4 h-4" /></button>
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            {isSearching ? (
              <div className="text-center py-16">
                <Loader2 className="w-12 h-12 text-indigo-600 mx-auto mb-4 animate-spin" />
                <h3 className="text-xl font-semibold text-gray-700">Searching...</h3>
              </div>
            ) : books.length > 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              >
                {books.map((book, index) => (
                  <motion.div
                    key={`${book.title}-${index}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-white rounded-xl shadow-md border border-gray-200 p-5 hover:shadow-lg hover:-translate-y-1 transition-all flex flex-col"
                  >
                    <div className="flex-1 mb-4">
                      <h4 className="font-bold text-md text-gray-800 mb-2 line-clamp-2">{book.title}</h4>
                      <p className="text-sm text-gray-500 mb-3 line-clamp-1">by {book.authors || 'Unknown'}</p>
                      <div className="flex flex-wrap gap-2">
                        <span className="px-2 py-1 text-xs font-semibold bg-gray-100 text-gray-700 rounded-full">{book.source}</span>
                        {book.downloadFormat && <span className="px-2 py-1 text-xs font-semibold bg-indigo-100 text-indigo-800 rounded-full uppercase">{book.downloadFormat}</span>}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDownload(book)}
                      disabled={isDownloading === book.title || !book.download}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold"
                    >
                      {isDownloading === book.title ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                      {isDownloading === book.title ? 'Downloading...' : 'Add to Library'}
                    </button>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <div className="text-center py-16">
                <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-6" />
                <h3 className="text-2xl font-semibold text-gray-700 mb-2">Find Your Next Read</h3>
                <p className="text-gray-500 max-w-md mx-auto">Search for public domain books from Project Gutenberg. Try searching for a title, author, or genre.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
