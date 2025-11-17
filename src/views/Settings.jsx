'use client'

import { useState, useEffect } from 'react'
import { Volume2, Clock, Palette, RefreshCw } from 'lucide-react'
import { useSettingsStore } from '@/store/settingsStore'

export default function Settings() {
  const { settings, updateSetting, resetSettings } = useSettingsStore()
  const [voices, setVoices] = useState([])

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices()
      if (availableVoices.length > 0) {
        setVoices(availableVoices)
      }
    }
    loadVoices()
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices
    }
  }, [])

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all settings to their default values?')) {
      resetSettings()
    }
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="p-6 border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-gray-800">Settings</h2>
            <p className="text-gray-500 mt-1">Customize your reading experience</p>
          </div>
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-semibold"
          >
            <RefreshCw className="w-4 h-4" />
            Reset Settings
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Voice Settings */}
          <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 space-y-6">
            <div className="flex items-center gap-4">
              <div className="bg-indigo-100 p-3 rounded-lg">
                <Volume2 className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-800">Voice</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Voice Profile
                </label>
                <select
                  value={settings.voice}
                  onChange={(e) => updateSetting('voice', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                >
                  <option value="default">Default System Voice</option>
                  {voices.map((voice, index) => (
                    <option key={index} value={voice.name}>
                      {voice.name} ({voice.lang})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Pitch: <span className="font-semibold">{settings.pitch.toFixed(1)}</span>
                </label>
                <input
                  type="range"
                  min="0" max="2" step="0.1"
                  value={settings.pitch}
                  onChange={(e) => updateSetting('pitch', parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>
            </div>
          </div>

          {/* Reading Settings */}
          <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 space-y-6">
            <div className="flex items-center gap-4">
              <div className="bg-green-100 p-3 rounded-lg">
                <Clock className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-800">Reading</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="autosave" className="block text-sm font-medium text-gray-700 mb-1">
                  Auto-save interval (seconds)
                </label>
                <input
                  id="autosave"
                  type="number"
                  min="5" max="120"
                  value={settings.autoSaveInterval}
                  onChange={(e) => updateSetting('autoSaveInterval', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />
                <p className="text-xs text-gray-500 mt-1">How often to save your reading progress.</p>
              </div>
            </div>
          </div>

          {/* Appearance Settings */}
          <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 space-y-6 md:col-span-2">
            <div className="flex items-center gap-4">
              <div className="bg-purple-100 p-3 rounded-lg">
                <Palette className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-800">Appearance</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Application Theme
                </label>
                <select
                  value={settings.theme}
                  onChange={(e) => updateSetting('theme', e.target.value)}
                  className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="auto">System Default</option>
                </select>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
