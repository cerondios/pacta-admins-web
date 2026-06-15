'use client'
import { create } from 'zustand'

interface Toast {
  message: string
  visible: boolean
}

interface AppState {
  toast:     Toast
  showToast: (msg: string) => void
}

export const useAppStore = create<AppState>((set) => ({
  toast: { message: '', visible: false },
  showToast: (message) => {
    set({ toast: { message, visible: true } })
    setTimeout(() => set({ toast: { message: '', visible: false } }), 2600)
  },
}))
