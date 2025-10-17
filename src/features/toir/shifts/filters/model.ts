'use client'
import { create } from 'zustand'

export type ShiftFilters = {
  q?: string
  status?: 'active' | 'inactive' | 'closed'
  unit?: string
  orgNodeId?: string
  page: number
  pageSize: number
  sort?: string
}

type Actions = {
  set: (patch: Partial<ShiftFilters>) => void
  reset: () => void
}

const initial: ShiftFilters = { page: 1, pageSize: 20 }

export const useShiftFilters = create<ShiftFilters & Actions>((set) => ({
  ...initial,
  set: (patch) => set((s) => ({ ...s, ...patch, page: patch.page ?? s.page })),
  reset: () => set(initial)
}))