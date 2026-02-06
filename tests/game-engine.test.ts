import { describe, it, expect, vi } from "vitest";
import {
  clampStat,
  calculateElapsedTicks,
  applyTick,
  applyItemEffects,
  processTicks,
  aggregatePerTickEffects,
  getDeathMessage,
} from "@/lib/game-engine";
import type { CompanionStats, ItemEffects } from "@/types";

// テスト用のデフォルトステータス
function defaultStats(overrides?: Partial<CompanionStats>): CompanionStats {
  return {
    hunger: 30,
    mood: 70,
    weight: 50,
    intelligence: 50,
    addiction: 0,
    health: 100,
    ...overrides,
  };
}

describe("clampStat", () => {
  it("値を最小値にクランプする", () => {
    expect(clampStat("hunger", -10)).toBe(0);
    expect(clampStat("weight", 10)).toBe(30);
  });

  it("値を最大値にクランプする", () => {
    expect(clampStat("hunger", 150)).toBe(100);
    expect(clampStat("weight", 250)).toBe(200);
  });

  it("範囲内の値はそのまま返す", () => {
    expect(clampStat("hunger", 50)).toBe(50);
    expect(clampStat("mood", 75)).toBe(75);
  });
});

describe("calculateElapsedTicks", () => {
  it("経過時間からtick数を計算する", () => {
    const lastTickAt = new Date("2024-01-01T00:00:00Z");
    const now = new Date("2024-01-01T00:03:00Z"); // 3分後 = 3tick
    expect(calculateElapsedTicks(lastTickAt, now)).toBe(3);
  });

  it("60秒未満は0tickを返す", () => {
    const lastTickAt = new Date("2024-01-01T00:00:00Z");
    const now = new Date("2024-01-01T00:00:30Z"); // 30秒後
    expect(calculateElapsedTicks(lastTickAt, now)).toBe(0);
  });

  it("90秒は1tickを返す（端数切り捨て）", () => {
    const lastTickAt = new Date("2024-01-01T00:00:00Z");
    const now = new Date("2024-01-01T00:01:30Z"); // 90秒後
    expect(calculateElapsedTicks(lastTickAt, now)).toBe(1);
  });
});

describe("applyTick", () => {
  it("空腹度が2増加する", () => {
    // randomMoodDeltaの影響を除外するためモック
    vi.spyOn(Math, "random").mockReturnValue(0.5); // → randomMoodDelta = 0
    const stats = defaultStats();
    const { stats: result } = applyTick(stats, {});
    expect(result.hunger).toBe(32);
    vi.restoreAllMocks();
  });

  it("空腹度80超で健康が-2される", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const stats = defaultStats({ hunger: 85 });
    const { stats: result } = applyTick(stats, {});
    expect(result.health).toBe(98); // 100 - 2
    vi.restoreAllMocks();
  });

  it("依存度50超で健康が-1される", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const stats = defaultStats({ addiction: 60 });
    const { stats: result } = applyTick(stats, {});
    expect(result.health).toBe(99); // 100 - 1
    vi.restoreAllMocks();
  });

  it("依存度80超でさらに気分が-5される", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const stats = defaultStats({ addiction: 90 });
    const { stats: result } = applyTick(stats, {});
    expect(result.mood).toBe(65); // 70 - 5
    expect(result.health).toBe(99); // 100 - 1 (addiction > 50)
    vi.restoreAllMocks();
  });

  it("体重40未満で健康が-1される", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const stats = defaultStats({ weight: 35 });
    const { stats: result } = applyTick(stats, {});
    expect(result.health).toBe(99);
    vi.restoreAllMocks();
  });

  it("体重150超で健康が-1される", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const stats = defaultStats({ weight: 160 });
    const { stats: result } = applyTick(stats, {});
    expect(result.health).toBe(99);
    vi.restoreAllMocks();
  });

  it("hunger >= 100 で餓死を返す", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const stats = defaultStats({ hunger: 99 }); // +2 → 101 → clamped to 100
    const { deathCause } = applyTick(stats, {});
    expect(deathCause).toBe("starvation");
    vi.restoreAllMocks();
  });

  it("health <= 0 で病死を返す", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    // hunger 90 → health -2/tick, addiction 90 → health -1/tick = -3
    const stats = defaultStats({ health: 2, hunger: 90, addiction: 90 });
    const { deathCause } = applyTick(stats, {});
    expect(deathCause).toBe("illness");
    vi.restoreAllMocks();
  });

  it("perTick効果が適用される", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const stats = defaultStats();
    const perTick: ItemEffects = { mood: 5, intelligence: -2 };
    const { stats: result } = applyTick(stats, perTick);
    expect(result.mood).toBe(75); // 70 + 5
    expect(result.intelligence).toBe(48); // 50 - 2
    vi.restoreAllMocks();
  });
});

describe("applyItemEffects", () => {
  it("消費型アイテムの効果を適用する", () => {
    const stats = defaultStats();
    const effects: ItemEffects = { hunger: -20, weight: 1 };
    const result = applyItemEffects(stats, effects);
    expect(result.hunger).toBe(10); // 30 - 20
    expect(result.weight).toBe(51); // 50 + 1
  });

  it("設置型アイテムのimmediate効果のみ適用する", () => {
    const stats = defaultStats();
    const effects = {
      immediate: { mood: 5 },
      perTick: { mood: 5, intelligence: -2, addiction: 3 },
    };
    const result = applyItemEffects(stats, effects);
    expect(result.mood).toBe(75); // 70 + 5 (immediateのみ)
    expect(result.intelligence).toBe(50); // perTickは適用されない
    expect(result.addiction).toBe(0);
  });

  it("効果がクランプされる", () => {
    const stats = defaultStats({ hunger: 10 });
    const effects: ItemEffects = { hunger: -50 };
    const result = applyItemEffects(stats, effects);
    expect(result.hunger).toBe(0); // 10 - 50 → clamped to 0
  });
});

describe("aggregatePerTickEffects", () => {
  it("設置型アイテムのperTick効果を集約する", () => {
    const items = [
      {
        effects: JSON.stringify({
          immediate: { mood: 5 },
          perTick: { mood: 5, intelligence: -2, addiction: 3 },
        }),
        isPlaceable: true,
      },
      {
        effects: JSON.stringify({
          immediate: { mood: 10 },
          perTick: { mood: 10, intelligence: -1, addiction: 5 },
        }),
        isPlaceable: true,
      },
    ];
    const result = aggregatePerTickEffects(items);
    expect(result.mood).toBe(15);
    expect(result.intelligence).toBe(-3);
    expect(result.addiction).toBe(8);
  });

  it("非設置型アイテムは無視する", () => {
    const items = [
      {
        effects: JSON.stringify({ hunger: -20, weight: 1 }),
        isPlaceable: false,
      },
    ];
    const result = aggregatePerTickEffects(items);
    expect(result).toEqual({});
  });
});

describe("processTicks", () => {
  it("複数tickを処理する", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5); // moodDelta = 0
    const stats = defaultStats();
    const result = processTicks(stats, 5, []);
    expect(result.stats.hunger).toBe(40); // 30 + 2*5
    expect(result.isDead).toBe(false);
    vi.restoreAllMocks();
  });

  it("途中で死亡したらそこで停止する", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const stats = defaultStats({ hunger: 90 }); // 90 + 2*5 = 100 で餓死
    const result = processTicks(stats, 10, []);
    expect(result.isDead).toBe(true);
    expect(result.deathCause).toBe("starvation");
    // 5tickで死亡するはずなので、hungerは100
    expect(result.stats.hunger).toBe(100);
    vi.restoreAllMocks();
  });
});

describe("getDeathMessage", () => {
  it("餓死メッセージを返す", () => {
    expect(getDeathMessage("タロウ", "starvation")).toBe(
      "タロウはお腹が空きすぎて動けなくなりました..."
    );
  });

  it("病死メッセージを返す", () => {
    expect(getDeathMessage("タロウ", "illness")).toBe(
      "タロウは体調を崩し、静かに眠りにつきました..."
    );
  });
});
