// コンパニオンのステータスパラメータ
export type CompanionStats = {
  hunger: number;
  mood: number;
  weight: number;
  intelligence: number;
  addiction: number;
  health: number;
};

// アイテムの即座効果
export type ItemEffects = {
  hunger?: number;
  mood?: number;
  weight?: number;
  intelligence?: number;
  addiction?: number;
  health?: number;
};

// 設置型アイテムの効果（即座 + tick毎）
export type PlaceableItemEffects = {
  immediate?: ItemEffects;
  perTick?: ItemEffects;
};

// アイテムカテゴリ
export type ItemCategory = "food" | "drink" | "entertainment" | "health" | "luxury";

// 死因
export type DeathCause = "starvation" | "illness";

// コンパニオンのアクティビティ
export type Activity = "sleeping" | "wandering" | "idle" | "playing";

// チャットメッセージ
export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

// APIレスポンス型
export type GiftResponse = {
  companion: CompanionStats & { id: string; name: string; isDead: boolean };
  message: string;
  effects: ItemEffects;
};

export type WalletResponse = {
  balance: number;
};

export type ChargeResponse = {
  balance: number;
  charged: number;
};
