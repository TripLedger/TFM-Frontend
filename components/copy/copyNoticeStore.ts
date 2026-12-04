import { create } from "zustand";

interface CopyNoticeState {
  /** Changes on every copy so repeated taps restart the pill. */
  notice: { id: number; label: string } | null;
  show: (label: string) => void;
  hide: (id: number) => void;
}

let nextId = 1;

export const useCopyNoticeStore = create<CopyNoticeState>((set) => ({
  notice: null,
  show: (label) => set({ notice: { id: nextId++, label } }),
  hide: (id) =>
    set((state) => (state.notice?.id === id ? { notice: null } : state)),
}));
