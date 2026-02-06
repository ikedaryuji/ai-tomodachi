"use client";

import { create } from "zustand";

// コンパニオンのDB型
type Companion = {
  id: string;
  name: string;
  hunger: number;
  mood: number;
  weight: number;
  intelligence: number;
  addiction: number;
  health: number;
  isDead: boolean;
  deathCause: string | null;
  lastTickAt: string;
  createdAt: string;
  inventory?: InventoryItem[];
};

type InventoryItem = {
  id: string;
  item: { id: string; name: string; price: number; category: string };
  isActive: boolean;
};

type Item = {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  effects: Record<string, number>;
  isPlaceable: boolean;
};

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type GameState = {
  companion: Companion | null;
  items: Item[];
  balance: number;
  chatMessages: ChatMessage[];
  isLoading: boolean;
  error: string | null;

  // アクション
  createCompanion: (name: string) => Promise<void>;
  fetchCompanion: (id: string) => Promise<void>;
  giftItem: (companionId: string, itemId: string) => Promise<void>;
  sendMessage: (companionId: string, message: string) => Promise<void>;
  fetchItems: (category?: string) => Promise<void>;
  fetchBalance: () => Promise<void>;
  chargeWallet: (amount: number) => Promise<void>;
  clearError: () => void;
};

export const useGameStore = create<GameState>((set, get) => ({
  companion: null,
  items: [],
  balance: 0,
  chatMessages: [],
  isLoading: false,
  error: null,

  createCompanion: async (name: string) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch("/api/companion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "作成失敗");
      }
      const companion = await res.json();
      set({ companion, isLoading: false });
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
    }
  },

  fetchCompanion: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`/api/companion/${id}`);
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "取得失敗");
      }
      const companion = await res.json();
      set({ companion, isLoading: false });
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
    }
  },

  giftItem: async (companionId: string, itemId: string) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`/api/companion/${companionId}/gift`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "ギフト失敗");
      }
      const data = await res.json();
      set({ companion: data.companion, isLoading: false });
      // 残高も更新
      get().fetchBalance();
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
    }
  },

  sendMessage: async (companionId: string, message: string) => {
    const prev = get().chatMessages;
    set({
      chatMessages: [...prev, { role: "user", content: message }],
      isLoading: true,
      error: null,
    });
    try {
      const res = await fetch(`/api/companion/${companionId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "会話失敗");
      }
      const data = await res.json();
      set({
        chatMessages: [...get().chatMessages, { role: "assistant", content: data.content }],
        isLoading: false,
      });
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
    }
  },

  fetchItems: async (category?: string) => {
    try {
      const url = category ? `/api/items?category=${category}` : "/api/items";
      const res = await fetch(url);
      if (!res.ok) throw new Error("取得失敗");
      const data = await res.json();
      set({ items: data.items });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  fetchBalance: async () => {
    try {
      const res = await fetch("/api/wallet");
      if (!res.ok) throw new Error("取得失敗");
      const data = await res.json();
      set({ balance: data.balance });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  chargeWallet: async (amount: number) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch("/api/wallet/charge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "チャージ失敗");
      }
      const data = await res.json();
      set({ balance: data.balance, isLoading: false });
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
