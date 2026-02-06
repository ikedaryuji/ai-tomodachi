import { describe, it, expect } from "vitest";
import { generateSystemPrompt } from "@/lib/ai-personality";
import type { CompanionStats } from "@/types";

describe("generateSystemPrompt", () => {
  it("コンパニオン名が含まれる", () => {
    const stats: CompanionStats = {
      hunger: 30,
      mood: 70,
      weight: 50,
      intelligence: 50,
      addiction: 0,
      health: 100,
    };
    const prompt = generateSystemPrompt("タロウ", stats);
    expect(prompt).toContain("タロウ");
  });

  it("空腹度が高いと食べ物を求めるテキストが含まれる", () => {
    const stats: CompanionStats = {
      hunger: 90,
      mood: 50,
      weight: 50,
      intelligence: 50,
      addiction: 0,
      health: 50,
    };
    const prompt = generateSystemPrompt("タロウ", stats);
    expect(prompt).toContain("食べ物");
  });

  it("機嫌が悪いと攻撃的なテキストが含まれる", () => {
    const stats: CompanionStats = {
      hunger: 30,
      mood: 10,
      weight: 50,
      intelligence: 50,
      addiction: 0,
      health: 100,
    };
    const prompt = generateSystemPrompt("タロウ", stats);
    expect(prompt).toContain("攻撃的");
  });

  it("知性が高いと哲学的テキストが含まれる", () => {
    const stats: CompanionStats = {
      hunger: 30,
      mood: 50,
      weight: 50,
      intelligence: 95,
      addiction: 0,
      health: 100,
    };
    const prompt = generateSystemPrompt("タロウ", stats);
    expect(prompt).toContain("哲学的");
  });

  it("依存度が高いとアイテム要求テキストが含まれる", () => {
    const stats: CompanionStats = {
      hunger: 30,
      mood: 50,
      weight: 50,
      intelligence: 50,
      addiction: 90,
      health: 50,
    };
    const prompt = generateSystemPrompt("タロウ", stats);
    expect(prompt).toContain("アイテム");
  });

  it("ステータス値がプロンプトに含まれる", () => {
    const stats: CompanionStats = {
      hunger: 45,
      mood: 60,
      weight: 55,
      intelligence: 70,
      addiction: 10,
      health: 80,
    };
    const prompt = generateSystemPrompt("タロウ", stats);
    expect(prompt).toContain("45/100");
    expect(prompt).toContain("60/100");
    expect(prompt).toContain("55kg");
  });
});
