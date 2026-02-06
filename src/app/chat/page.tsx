"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGameStore } from "@/store/game-store";

export default function ChatPage() {
  const { companion, chatMessages, sendMessage, isLoading, error } = useGameStore();
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // 新しいメッセージが追加されたら自動スクロール
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  if (!companion) {
    router.push("/");
    return null;
  }

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const message = input.trim();
    setInput("");
    await sendMessage(companion.id, message);
  };

  return (
    <main className="flex flex-col min-h-screen max-w-lg mx-auto">
      {/* ヘッダー */}
      <div className="flex items-center gap-3 p-4 bg-white shadow-sm">
        <button
          onClick={() => router.push("/room")}
          className="text-sky-600 hover:text-sky-800"
        >
          ←
        </button>
        <div>
          <h1 className="font-semibold text-gray-800">{companion.name}</h1>
          <p className="text-xs text-gray-400">
            気分: {companion.mood}/100 | 空腹: {companion.hunger}/100
          </p>
        </div>
      </div>

      {/* メッセージ一覧 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {chatMessages.length === 0 && (
          <p className="text-center text-gray-400 mt-8">
            {companion.name}に話しかけてみよう！
          </p>
        )}

        {chatMessages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] px-4 py-2 rounded-2xl ${
                msg.role === "user"
                  ? "bg-sky-500 text-white rounded-br-md"
                  : "bg-white text-gray-800 shadow rounded-bl-md"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white text-gray-400 px-4 py-2 rounded-2xl shadow rounded-bl-md">
              考え中...
            </div>
          </div>
        )}

        {error && (
          <div className="text-center text-red-500 text-sm">{error}</div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 入力エリア */}
      <div className="p-4 bg-white border-t">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="メッセージを入力..."
            className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-xl focus:border-sky-400 focus:outline-none text-gray-800"
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="px-4 py-2 bg-sky-500 text-white rounded-xl font-semibold hover:bg-sky-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            送信
          </button>
        </div>
      </div>
    </main>
  );
}
