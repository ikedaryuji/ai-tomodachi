import type { ItemCategory, ItemEffects, PlaceableItemEffects } from "@/types";

// アイテムのシード定義
export type ItemSeed = {
  name: string;
  price: number;
  category: ItemCategory;
  description: string;
  effects: ItemEffects | PlaceableItemEffects;
  isPlaceable: boolean;
};

// 全アイテム定義
export const ITEM_SEEDS: ItemSeed[] = [
  // 食べ物
  {
    name: "おにぎり",
    price: 50,
    category: "food",
    description: "シンプルなおにぎり。空腹を満たす。",
    effects: { hunger: -20, weight: 1 },
    isPlaceable: false,
  },
  {
    name: "ステーキ",
    price: 200,
    category: "food",
    description: "ジューシーなステーキ。満足度が高い。",
    effects: { hunger: -50, weight: 5, mood: 10 },
    isPlaceable: false,
  },
  {
    name: "サラダ",
    price: 80,
    category: "food",
    description: "新鮮なサラダ。健康的。",
    effects: { hunger: -15, weight: -1, health: 5 },
    isPlaceable: false,
  },
  {
    name: "ケーキ",
    price: 150,
    category: "food",
    description: "甘いケーキ。気分が上がる。",
    effects: { hunger: -10, weight: 3, mood: 20 },
    isPlaceable: false,
  },
  {
    name: "カップ麺",
    price: 30,
    category: "food",
    description: "お手軽カップ麺。あまり体によくない。",
    effects: { hunger: -25, weight: 2, health: -5 },
    isPlaceable: false,
  },
  {
    name: "高級寿司",
    price: 500,
    category: "food",
    description: "職人が握った高級寿司。知性も上がる。",
    effects: { hunger: -40, weight: 3, mood: 30, intelligence: 5 },
    isPlaceable: false,
  },

  // 飲み物
  {
    name: "水",
    price: 10,
    category: "drink",
    description: "きれいな水。健康に良い。",
    effects: { hunger: -5, health: 3 },
    isPlaceable: false,
  },
  {
    name: "ジュース",
    price: 30,
    category: "drink",
    description: "甘いジュース。ちょっと太る。",
    effects: { hunger: -5, mood: 5, weight: 1 },
    isPlaceable: false,
  },
  {
    name: "ビール",
    price: 100,
    category: "drink",
    description: "冷たいビール。依存性あり。",
    effects: { mood: 15, addiction: 10, intelligence: -5, health: -3 },
    isPlaceable: false,
  },
  {
    name: "ワイン",
    price: 300,
    category: "drink",
    description: "上品なワイン。適度に楽しむ分には良い。",
    effects: { mood: 20, addiction: 5, intelligence: 3 },
    isPlaceable: false,
  },
  {
    name: "エナジードリンク",
    price: 80,
    category: "drink",
    description: "エネルギー補給。依存性が高い。",
    effects: { mood: 10, addiction: 15, health: -10 },
    isPlaceable: false,
  },

  // 娯楽
  {
    name: "テレビ",
    price: 500,
    category: "entertainment",
    description: "部屋に設置するテレビ。知性が下がるが楽しい。",
    effects: {
      immediate: { mood: 5 },
      perTick: { mood: 5, intelligence: -2, addiction: 3 },
    },
    isPlaceable: true,
  },
  {
    name: "本",
    price: 100,
    category: "entertainment",
    description: "知識が増える本。",
    effects: { intelligence: 10, mood: 5 },
    isPlaceable: false,
  },
  {
    name: "ゲーム機",
    price: 800,
    category: "entertainment",
    description: "部屋に設置するゲーム機。とても楽しいが依存性あり。",
    effects: {
      immediate: { mood: 10 },
      perTick: { mood: 10, intelligence: -1, addiction: 5 },
    },
    isPlaceable: true,
  },
  {
    name: "ぬいぐるみ",
    price: 200,
    category: "entertainment",
    description: "かわいいぬいぐるみ。癒し効果。",
    effects: { mood: 10 },
    isPlaceable: false,
  },
  {
    name: "パズル",
    price: 150,
    category: "entertainment",
    description: "頭を使うパズル。ちょっとストレス。",
    effects: { intelligence: 15, mood: -5 },
    isPlaceable: false,
  },

  // 健康
  {
    name: "薬",
    price: 100,
    category: "health",
    description: "体調を回復する薬。",
    effects: { health: 20 },
    isPlaceable: false,
  },
  {
    name: "ビタミン剤",
    price: 50,
    category: "health",
    description: "健康維持に役立つビタミン剤。",
    effects: { health: 10, mood: 3 },
    isPlaceable: false,
  },
  {
    name: "ランニングシューズ",
    price: 300,
    category: "health",
    description: "部屋に置くと毎tick体重が減る。",
    effects: {
      immediate: { mood: 5 },
      perTick: { weight: -5 },
    },
    isPlaceable: true,
  },

  // 嗜好品
  {
    name: "タバコ",
    price: 80,
    category: "luxury",
    description: "気分は上がるが健康に悪い。非常に依存性が高い。",
    effects: { mood: 10, addiction: 20, health: -15 },
    isPlaceable: false,
  },
  {
    name: "香水",
    price: 200,
    category: "luxury",
    description: "いい香り。気分が上がる。",
    effects: { mood: 15 },
    isPlaceable: false,
  },
  {
    name: "ブランドバッグ",
    price: 1000,
    category: "luxury",
    description: "高級ブランドバッグ。気分が大幅に上がる。",
    effects: { mood: 30 },
    isPlaceable: false,
  },
];
