'use client'

import { BookOpen, Search, Settings, User, ArrowLeft, Library } from 'lucide-react'
import { SidebarLink } from './AnimatedSidebar'

export function SidebarContent({ activeView, onViewChange, onBackToLibrary }) {
  const menuItems = [
    { id: 'library', label: 'My Library', icon: <Library className="w-5 h-5" /> },
    { id: 'browse', label: 'Browse', icon: <Search className="w-5 h-5" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
  ]

  return (
    <div className="flex flex-col h-full overflow-y-auto bg-white">
      <div className="mb-8 pb-6 border-b border-gray-200 px-6 pt-6">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Serenity</h1>
        </div>
      </div>

      <nav className="flex-1 space-y-2 px-6">
        {activeView === 'reader' && (
          <SidebarLink
            link={{ label: 'Back to Library', icon: <ArrowLeft className="w-5 h-5" /> }}
            onClick={onBackToLibrary}
            className="mb-4"
          />
        )}
        
        {menuItems.map((item) => (
          <SidebarLink
            key={item.id}
            link={item}
            onClick={() => onViewChange(item.id)}
            isActive={activeView === item.id}
          />
        ))}
      </nav>

      <div className="px-6 pt-4 pb-6 border-t border-gray-200 mt-auto">
        <SidebarLink
          link={{ label: 'Profile', icon: <User className="w-5 h-5" /> }}
          onClick={() => onViewChange('profile')}
          isActive={activeView === 'profile'}
        />
      </div>
    </div>
  )
}
