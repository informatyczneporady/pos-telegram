import { create } from "zustand";

interface Settings {
  storeName: string;
  storeAddress: string | null;
  storePhone: string | null;
  taxRate: string;
  nip: string | null;
  regon: string | null;
  theme: string;
  accentColor: string;
  pinCashRegister: string;
  pinDelivery: string;
  pinForceStock: string;
  loyaltyPointsPerZloty: string;
  loyaltyPointValue: string;
}

interface SettingsState {
  settings: Settings | null;
  isLoading: boolean;
  setSettings: (settings: Settings) => void;
  setLoading: (loading: boolean) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: null,
  isLoading: true,
  setSettings: (settings) => set({ settings, isLoading: false }),
  setLoading: (isLoading) => set({ isLoading }),
}));
