'use client'

import { useState, useEffect } from 'react'
import AnimatedSidebar from '@/components/AnimatedSidebar'
import MyLibrary from '@/views/MyLibrary'
import Browse from '@/views/Browse'
import Settings from '@/views/Settings'
import BookReader from '@/views/BookReader'
import { useBookStore } from '@/store/bookStore'
import { AnimatePresence, motion } from 'framer-motion'


export default function Home() {
  const [activeView, setActiveView] = useState('library')
  const [selectedBook, setSelectedBook] = useState(null)

  const handleBookSelect = (book) => {
    setSelectedBook(book)
    setActiveView('reader')
  }

  const handleBackToLibrary = () => {
    setSelectedBook(null)
    setActiveView('library')
  }

  const renderContent = () => {
    switch (activeView) {
      case 'reader':
        return selectedBook ? (
          <BookReader book={selectedBook} onBack={handleBackToLibrary} />
        ) : (
          <MyLibrary onBookSelect={handleBookSelect} />
        )
      case 'library':
        return <MyLibrary onBookSelect={handleBookSelect} />
      case 'browse':
        return <Browse onBookSelect={handleBookSelect} />
      case 'settings':
        return <Settings />
      default:
        return <MyLibrary onBookSelect={handleBookSelect} />
    }
  }

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <AnimatedSidebar 
        activeView={activeView} 
        onViewChange={setActiveView}
        onBackToLibrary={handleBackToLibrary}
      />
      <main className="flex-1 overflow-hidden h-screen">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}

