// Transient UI state — never persisted.
import { create } from 'zustand'

export const useUiStore = create((set) => ({
  addSkillOpen: false,
  editVisionOpen: false,
  endOfDayOpen: false,
  openAddSkill: () => set({ addSkillOpen: true }),
  closeAddSkill: () => set({ addSkillOpen: false }),
  openEditVision: () => set({ editVisionOpen: true }),
  closeEditVision: () => set({ editVisionOpen: false }),
  openEndOfDay: () => set({ endOfDayOpen: true }),
  closeEndOfDay: () => set({ endOfDayOpen: false }),
}))
