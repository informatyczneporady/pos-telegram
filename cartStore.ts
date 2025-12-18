import { create } from "zustand";

export interface CartItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  originalPrice: number;
  discount: number;
  total: number;
  stock: number;
}

interface CartState {
  items: CartItem[];
  customerId: string | null;
  customerName: string | null;
  loyaltyPoints: number;
  loyaltyPointsToUse: number;
  isDelivery: boolean;
  deliveryDistrict: string | null;
  deliveryFee: number;
  deliveryAddress: string;
  deliveryPhone: string;
  deliveryEta: Date | null;
  isScheduledOrder: boolean;
  scheduledDate: Date | null;
  notes: string;

  addItem: (item: Omit<CartItem, "total">) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  setCustomer: (id: string | null, name: string | null, points: number) => void;
  setLoyaltyPointsToUse: (points: number) => void;
  setDelivery: (isDelivery: boolean, district: string | null, fee: number) => void;
  setDeliveryDetails: (address: string, phone: string, eta: Date | null) => void;
  setScheduledOrder: (isScheduled: boolean, date: Date | null) => void;
  setNotes: (notes: string) => void;
  getSubtotal: () => number;
  getTotalDiscount: () => number;
  getTotal: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  customerId: null,
  customerName: null,
  loyaltyPoints: 0,
  loyaltyPointsToUse: 0,
  isDelivery: false,
  deliveryDistrict: null,
  deliveryFee: 0,
  deliveryAddress: "",
  deliveryPhone: "",
  deliveryEta: null,
  isScheduledOrder: false,
  scheduledDate: null,
  notes: "",

  addItem: (item) => {
    set((state) => {
      const existingIndex = state.items.findIndex((i) => i.productId === item.productId);
      if (existingIndex >= 0) {
        const newItems = [...state.items];
        newItems[existingIndex].quantity += item.quantity;
        newItems[existingIndex].total = newItems[existingIndex].quantity * newItems[existingIndex].unitPrice;
        return { items: newItems };
      }
      return {
        items: [...state.items, { ...item, total: item.quantity * item.unitPrice }],
      };
    });
  },

  updateQuantity: (productId, quantity) => {
    set((state) => {
      if (quantity <= 0) {
        return { items: state.items.filter((i) => i.productId !== productId) };
      }
      return {
        items: state.items.map((i) =>
          i.productId === productId
            ? { ...i, quantity, total: quantity * i.unitPrice }
            : i
        ),
      };
    });
  },

  removeItem: (productId) => {
    set((state) => ({
      items: state.items.filter((i) => i.productId !== productId),
    }));
  },

  clearCart: () => {
    set({
      items: [],
      customerId: null,
      customerName: null,
      loyaltyPoints: 0,
      loyaltyPointsToUse: 0,
      isDelivery: false,
      deliveryDistrict: null,
      deliveryFee: 0,
      deliveryAddress: "",
      deliveryPhone: "",
      deliveryEta: null,
      isScheduledOrder: false,
      scheduledDate: null,
      notes: "",
    });
  },

  setCustomer: (id, name, points) => {
    set({ customerId: id, customerName: name, loyaltyPoints: points, loyaltyPointsToUse: 0 });
  },

  setLoyaltyPointsToUse: (points) => {
    set({ loyaltyPointsToUse: points });
  },

  setDelivery: (isDelivery, district, fee) => {
    set({ isDelivery, deliveryDistrict: district, deliveryFee: fee });
  },

  setDeliveryDetails: (address, phone, eta) => {
    set({ deliveryAddress: address, deliveryPhone: phone, deliveryEta: eta });
  },

  setScheduledOrder: (isScheduled, date) => {
    set({ isScheduledOrder: isScheduled, scheduledDate: date });
  },

  setNotes: (notes) => {
    set({ notes });
  },

  getSubtotal: () => {
    return get().items.reduce((sum, item) => sum + item.total, 0);
  },

  getTotalDiscount: () => {
    return get().items.reduce((sum, item) => sum + item.discount * item.quantity, 0);
  },

  getTotal: () => {
    const subtotal = get().getSubtotal();
    const loyaltyDiscount = get().loyaltyPointsToUse * 0.01;
    const deliveryFee = get().deliveryFee;
    return Math.max(0, subtotal - loyaltyDiscount + deliveryFee);
  },
}));
