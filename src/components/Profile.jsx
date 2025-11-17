'use client'

import { User, BookOpen, Clock, BarChart2 } from 'lucide-react'
import { useBookStore } from '@/store/bookStore'
import { useMemo } from 'react'

export default function Profile() {
  const { books } = useBookStore()

  const stats = useMemo(() => {
    const totalBooks = books.length
    const booksRead = books.filter(b => b.progress === 100).length
    const totalChars = books.reduce((sum, b) => sum + b.content.length, 0)
    const charsRead = books.reduce((sum, b) => sum + (b.position || 0), 0)
    const averageProgress = totalBooks > 0 ? books.reduce((sum, b) => sum + (b.progress || 0), 0) / totalBooks : 0

    return {
      totalBooks,
      booksRead,
      readingProgress: totalChars > 0 ? (charsRead / totalChars) * 100 : 0,
      averageProgress,
    }
  }, [books])

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="p-6 border-b border-gray-200 bg-white">
        <h2 className="text-3xl font-bold text-gray-800">Profile</h2>
        <p className="text-gray-500 mt-1">Your reading journey at a glance</p>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Profile Card */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 text-center">
              <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-12 h-12 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-800">Jane Doe</h3>
              <p className="text-gray-500"> Avid Reader </p>
            </div>
          </div>

          {/* Stats */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="bg-green-100 p-3 rounded-lg">
                  <BarChart2 className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-800">Reading Statistics</h3>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                  <BookOpen className="w-8 h-8 text-indigo-500" />
                  <div>
                    <p className="text-sm text-gray-500">Total Books</p>
                    <p className="text-2xl font-bold text-gray-800">{stats.totalBooks}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                  <Clock className="w-8 h-8 text-indigo-500" />
                  <div>
                    <p className="text-sm text-gray-500">Books Finished</p>
                    <p className="text-2xl font-bold text-gray-800">{stats.booksRead}</p>
                  </div>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-gray-500 mb-1">Average Progress</p>
                  <div className="w-full bg-gray-200 rounded-full h-4">
                    <div 
                      className="bg-indigo-600 h-4 rounded-full text-white text-xs flex items-center justify-center"
                      style={{ width: `${stats.averageProgress}%`}}
                    >
                      {stats.averageProgress.toFixed(0)}%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
