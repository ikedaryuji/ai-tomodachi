"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useGameStore } from "@/store/game-store";

export default function HomePage() {
  const [name, setName] = useState("");
  const { createCompanion, companion, isLoading, error, clearError } = useGameStore();
  const router = useRouter();

  const handleCreate = async () => {
    if (!name.trim()) return;
    await createCompanion(name.trim());
    const state = useGameStore.getState();
    if (state.companion) {
      router.push("/room");
    }
  };

  // 既にコンパニオンがいる場合は部屋へ誘導
  if (companion && !companion.isDead) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-8">
        <div className="text-center space-y-6">
          <h1 className="text-4xl font-bold text-sky-800">AI Tomodachi</h1>
          <p className="text-lg text-sky-600">
            {companion.name}が待っています！
          </p>
          <button
            onClick={() => router.push("/room")}
            className="px-8 py-3 bg-sky-500 text-white rounded-xl text-lg font-semibold hover:bg-sky-600 transition-colors shadow-lg"
          >
            部屋に行く
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="text-center space-y-8 max-w-md w-full">
        <div>
          <h1 className="text-5xl font-bold text-sky-800 mb-2">AI Tomodachi</h1>
          <p className="text-sky-600">AIコンパニオン育成プラットフォーム</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
          <h2 className="text-xl font-semibold text-gray-800">
            コンパニオンを作成しよう
          </h2>

          <div>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) clearError();
              }}
              placeholder="名前を入力..."
              maxLength={20}
              className="w-full px-4 py-3 border-2 border-sky-200 rounded-xl focus:border-sky-400 focus:outline-none text-lg text-center text-gray-800"
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            />
          </div>

          {error && (
            <p className="text-red-500 text-sm">{error}</p>
          )}

          <button
            onClick={handleCreate}
            disabled={!name.trim() || isLoading}
            className="w-full px-6 py-3 bg-sky-500 text-white rounded-xl text-lg font-semibold hover:bg-sky-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors shadow-lg"
          >
            {isLoading ? "作成中..." : "作成する"}
          </button>
        </div>
      </div>
    </main>
  );
}
