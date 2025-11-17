import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { deletePdfContent, deleteCoverImage } from '@/lib/indexedDb' // Import delete functions

export const useBookStore = create(
  persist(
    (set, get) => ({
      books: [],

      addBook: (book) => {
        const newBook = {
          id: Date.now().toString(),
          title: book.fileName || 'Untitled Book',
          ...book,
          addedAt: new Date().toISOString(),
          lastReadAt: null,
          progress: 0, // percentage
          position: 0, // character position
          isFavorite: false,
          isHidden: false,
        }
        set((state) => ({ books: [...state.books, newBook] }))
        return newBook
      },

      removeBook: async (bookId) => { // Make async to await IndexedDB deletions
        // Delete content from IndexedDB first
        await deletePdfContent(bookId);
        await deleteCoverImage(bookId);

        set((state) => ({
          books: state.books.filter((b) => b.id !== bookId),
        }))
      },

      updateBookProgress: (bookId, position, percentage, page) => {
        set((state) => ({
          books: state.books.map((book) =>
            book.id === bookId
              ? {
                  ...book,
                  position,
                  progress: percentage,
                  lastReadAt: new Date().toISOString(),
                  page: page,
                }
              : book
          ),
        }))
      },

      getBookProgress: (bookId) => {
        const book = get().books.find(b => b.id === bookId)
        return { 
          position: book?.position || 0, 
          percentage: book?.progress || 0,
          page: book?.page || 0
        }
      },
      
      // This is a new convenience function to get a book by its ID
      getBook: (bookId) => {
        return get().books.find(b => b.id === bookId)
      },

      updateBook: (bookId, updates) => {
        set((state) => ({
          books: state.books.map((book) =>
            book.id === bookId
              ? { ...book, ...updates }
              : book
          ),
        }))
      },

      toggleFavorite: (bookId) => {
        set((state) => ({
          books: state.books.map((book) =>
            book.id === bookId
              ? { ...book, isFavorite: !book.isFavorite }
              : book
          ),
        }))
      },

      toggleHidden: (bookId) => {
        set((state) => ({
          books: state.books.map((book) =>
            book.id === bookId
              ? { ...book, isHidden: !book.isHidden }
              : book
          ),
        }))
      }
    }),
    {
      name: 'serenity-books',
      storage: createJSONStorage(() => localStorage),
    }
  )
)
