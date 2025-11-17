import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

const defaultSettings = {
  voice: 'default',
  pitch: 1,
  rate: 1,
  autoSaveInterval: 10, // in seconds
  theme: 'auto',
  fontSize: 'base',
}

export const useSettingsStore = create(
  persist(
    (set) => ({
      settings: defaultSettings,

      updateSetting: (key, value) =>
        set((state) => ({
          settings: { ...state.settings, [key]: value },
        })),

      resetSettings: () => set({ settings: defaultSettings }),
    }),
    {
      name: 'serenity-settings',
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: (state) => {
        console.log("Hydration finished")
        if (state) {
          state.settings = { ...defaultSettings, ...state.settings }
        }
      }
    }
  )
)
