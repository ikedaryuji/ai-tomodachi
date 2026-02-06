"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useGameStore } from "@/store/game-store";

const CATEGORIES = [
  { key: "", label: "すべて" },
  { key: "food", label: "食べ物" },
  { key: "drink", label: "飲み物" },
  { key: "entertainment", label: "娯楽" },
  { key: "health", label: "健康" },
  { key: "luxury", label: "嗜好品" },
];

export default function ShopPage() {
  const { companion, items, balance, fetchItems, fetchBalance, giftItem, isLoading, error, clearError } =
    useGameStore();
  const [selectedCategory, setSelectedCategory] = useState("");
  const [giftMessage, setGiftMessage] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchItems(selectedCategory || undefined);
    fetchBalance();
  }, [selectedCategory, fetchItems, fetchBalance]);

  if (!companion) {
    router.push("/");
    return null;
  }

  const handleGift = async (itemId: string, itemName: string) => {
    clearError();
    setGiftMessage(null);
    await giftItem(companion.id, itemId);
    const state = useGameStore.getState();
    if (!state.error) {
      setGiftMessage(`${companion.name}に${itemName}をあげた！`);
      fetchBalance();
      setTimeout(() => setGiftMessage(null), 3000);
    }
  };

  // 効果の表示用テキスト
  const formatEffects = (effects: Record<string, unknown>): string => {
    // 設置型の場合
    if ("perTick" in effects) {
      const parts: string[] = [];
      const immediate = effects.immediate as Record<string, number> | undefined;
      const perTick = effects.perTick as Record<string, number> | undefined;
      if (immediate) {
        for (const [k, v] of Object.entries(immediate)) {
          parts.push(`${getStatLabel(k)}${v > 0 ? "+" : ""}${v}`);
        }
      }
      if (perTick) {
        for (const [k, v] of Object.entries(perTick)) {
          parts.push(`${getStatLabel(k)}${v > 0 ? "+" : ""}${v}/tick`);
        }
      }
      return parts.join(", ");
    }

    // 消費型
    return Object.entries(effects as Record<string, number>)
      .filter(([, v]) => v !== 0)
      .map(([k, v]) => `${getStatLabel(k)}${v > 0 ? "+" : ""}${v}`)
      .join(", ");
  };

  return (
    <main className="min-h-screen p-4 max-w-lg mx-auto">
      {/* ヘッダー */}
      <div className="flex justify-between items-center mb-4">
        <button
          onClick={() => router.push("/room")}
          className="text-sky-600 hover:text-sky-800"
        >
          ← 部屋に戻る
        </button>
        <div className="text-amber-600 font-semibold">
          💰 {balance} コイン
        </div>
      </div>

      <h1 className="text-2xl font-bold text-amber-800 mb-4">ショップ</h1>

      {/* カテゴリフィルター */}
      <div className="flex flex-wrap gap-2 mb-4">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setSelectedCategory(cat.key)}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              selectedCategory === cat.key
                ? "bg-amber-500 text-white"
                : "bg-amber-100 text-amber-700 hover:bg-amber-200"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* メッセージ表示 */}
      {giftMessage && (
        <div className="bg-green-100 text-green-700 p-3 rounded-xl mb-4 text-center">
          {giftMessage}
        </div>
      )}
      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded-xl mb-4 text-center">
          {error}
        </div>
      )}

      {/* アイテム一覧 */}
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-xl shadow p-4 flex justify-between items-start"
          >
            <div className="flex-1 mr-3">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-800">{item.name}</span>
                {item.isPlaceable && (
                  <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">
                    設置型
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-500 mt-1">{item.description}</p>
              <p className="text-xs text-gray-400 mt-1">
                {formatEffects(item.effects)}
              </p>
            </div>
            <button
              onClick={() => handleGift(item.id, item.name)}
              disabled={isLoading || balance < item.price}
              className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap ${
                balance >= item.price
                  ? "bg-amber-500 text-white hover:bg-amber-600"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              } transition-colors`}
            >
              {item.price} 💰
            </button>
          </div>
        ))}
      </div>

      {/* チャージボタン */}
      <div className="mt-6 text-center">
        <button
          onClick={() => {
            useGameStore.getState().chargeWallet(1000);
          }}
          className="px-6 py-2 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors"
        >
          1000コイン チャージ（無料）
        </button>
      </div>
    </main>
  );
}

function getStatLabel(key: string): string {
  const labels: Record<string, string> = {
    hunger: "空腹",
    mood: "気分",
    weight: "体重",
    intelligence: "知性",
    addiction: "依存",
    health: "健康",
  };
  return labels[key] ?? key;
}
