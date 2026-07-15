import { create } from "zustand";
import { persist } from "zustand/middleware";

interface FilterState {
  search: string;
  status: string;
  source: string;
  priority: string;
  workMode: string;
  company: string;
  dateFrom: string;
  dateTo: string;
  sort: string;
  setFilter: <K extends keyof Omit<FilterState, "setFilter" | "resetFilters">>(
    key: K,
    value: FilterState[K]
  ) => void;
  resetFilters: () => void;
}

const defaults = {
  search: "",
  status: "",
  source: "",
  priority: "",
  workMode: "",
  company: "",
  dateFrom: "",
  dateTo: "",
  sort: "newest",
};

export const useFilterStore = create<FilterState>()((set) => ({
  ...defaults,
  setFilter: (key, value) => set({ [key]: value }),
  resetFilters: () => set(defaults),
}));

interface UiState {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
    }),
    { name: "job-tracker-ui" }
  )
);
