"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGameStore } from "@/store/game-store";
import CompanionAvatar from "@/components/companion/CompanionAvatar";

export default function RoomPage() {
  const { companion, fetchCompanion, isLoading } = useGameStore();
  const router = useRouter();

  // 60秒ごとにコンパニオンの状態を更新
  useEffect(() => {
    if (!companion) return;

    const interval = setInterval(() => {
      fetchCompanion(companion.id);
    }, 60000);

    return () => clearInterval(interval);
  }, [companion, fetchCompanion]);

  if (!companion) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-8">
        <div className="text-center space-y-4">
          <p className="text-gray-600">コンパニオンがまだいません</p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-2 bg-sky-500 text-white rounded-xl hover:bg-sky-600 transition-colors"
          >
            作成する
          </button>
        </div>
      </main>
    );
  }

  // ステータスバーの色を返す
  const getBarColor = (key: string, value: number): string => {
    if (key === "hunger" || key === "addiction") {
      // 高いほど悪い
      if (value > 80) return "bg-red-500";
      if (value > 50) return "bg-yellow-500";
      return "bg-green-500";
    }
    // 高いほど良い
    if (value < 25) return "bg-red-500";
    if (value < 50) return "bg-yellow-500";
    return "bg-green-500";
  };

  const stats = [
    { key: "hunger", label: "空腹度", value: companion.hunger, max: 100 },
    { key: "mood", label: "気分", value: companion.mood, max: 100 },
    { key: "health", label: "健康", value: companion.health, max: 100 },
    { key: "weight", label: "体重", value: companion.weight, max: 200, unit: "kg" },
    { key: "intelligence", label: "知性", value: companion.intelligence, max: 100 },
    { key: "addiction", label: "依存度", value: companion.addiction, max: 100 },
  ];

  return (
    <main className="min-h-screen p-4 max-w-lg mx-auto">
      {/* ヘッダー */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-sky-800">{companion.name}の部屋</h1>
        {isLoading && <span className="text-sky-400 text-sm">更新中...</span>}
      </div>

      {/* コンパニオン描画 */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-4">
        <CompanionAvatar
          hunger={companion.hunger}
          mood={companion.mood}
          weight={companion.weight}
          health={companion.health}
          isDead={companion.isDead}
        />

        {companion.isDead && companion.deathCause && (
          <p className="text-center text-red-500 mt-4 font-semibold">
            {companion.deathCause}
          </p>
        )}

        {/* インベントリ表示 */}
        {companion.inventory && companion.inventory.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2 justify-center">
            {companion.inventory.map((inv) => (
              <span
                key={inv.id}
                className={`px-3 py-1 rounded-full text-sm ${
                  inv.isActive
                    ? "bg-sky-100 text-sky-700"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {inv.item.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* ステータス */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-4 space-y-3">
        <h2 className="font-semibold text-gray-700 mb-2">ステータス</h2>
        {stats.map((stat) => (
          <div key={stat.key}>
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>{stat.label}</span>
              <span>
                {stat.value}{stat.unit ? stat.unit : `/${stat.max}`}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all ${getBarColor(stat.key, stat.value)}`}
                style={{ width: `${Math.min((stat.value / stat.max) * 100, 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* ナビゲーション */}
      {!companion.isDead && (
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => router.push("/shop")}
            className="py-3 bg-amber-500 text-white rounded-xl font-semibold hover:bg-amber-600 transition-colors shadow"
          >
            ショップ
          </button>
          <button
            onClick={() => router.push("/chat")}
            className="py-3 bg-violet-500 text-white rounded-xl font-semibold hover:bg-violet-600 transition-colors shadow"
          >
            会話する
          </button>
        </div>
      )}

      {companion.isDead && (
        <button
          onClick={() => {
            useGameStore.setState({ companion: null, chatMessages: [] });
            router.push("/");
          }}
          className="w-full py-3 bg-gray-500 text-white rounded-xl font-semibold hover:bg-gray-600 transition-colors shadow"
        >
          新しいコンパニオンを作成
        </button>
      )}
    </main>
  );
}
