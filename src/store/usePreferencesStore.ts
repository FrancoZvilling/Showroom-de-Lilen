import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface PreferencesState {
  a11yEnhanced: boolean;
  onlyImmediateStock: boolean;
  toggleA11yEnhanced: () => void;
  setA11yEnhanced: (enabled: boolean) => void;
  setOnlyImmediateStock: (onlyImmediate: boolean) => void;
  toggleOnlyImmediateStock: () => void;
}

export function applyA11yClass(enabled: boolean): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('a11y-enhanced', enabled);
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      a11yEnhanced: false,
      onlyImmediateStock: false,
      toggleA11yEnhanced: () =>
        set((state) => {
          const next = !state.a11yEnhanced;
          applyA11yClass(next);
          return { a11yEnhanced: next };
        }),
      setA11yEnhanced: (enabled) => {
        applyA11yClass(enabled);
        set({ a11yEnhanced: enabled });
      },
      setOnlyImmediateStock: (onlyImmediate) =>
        set({ onlyImmediateStock: onlyImmediate }),
      toggleOnlyImmediateStock: () =>
        set((state) => ({ onlyImmediateStock: !state.onlyImmediateStock })),
    }),
    {
      name: 'lilen_preferences_v1',
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyA11yClass(state.a11yEnhanced);
        }
      },
    },
  ),
);
