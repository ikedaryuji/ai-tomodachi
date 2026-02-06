import type { CompanionStats, ItemEffects, PlaceableItemEffects, DeathCause } from "@/types";

const TICK_INTERVAL_SECONDS = 60;
const HUNGER_PER_TICK = 2;
const MOOD_VARIATION = 3;

// ステータスの上下限
const STAT_BOUNDS: Record<keyof CompanionStats, { min: number; max: number }> = {
  hunger: { min: 0, max: 100 },
  mood: { min: 0, max: 100 },
  weight: { min: 30, max: 200 },
  intelligence: { min: 0, max: 100 },
  addiction: { min: 0, max: 100 },
  health: { min: 0, max: 100 },
};

/** 値を範囲内にクランプする */
export function clampStat(key: keyof CompanionStats, value: number): number {
  const bounds = STAT_BOUNDS[key];
  return Math.max(bounds.min, Math.min(bounds.max, value));
}

/** ランダムな気分変動値を返す（-MOOD_VARIATION ~ +MOOD_VARIATION） */
export function randomMoodDelta(): number {
  return Math.floor(Math.random() * (MOOD_VARIATION * 2 + 1)) - MOOD_VARIATION;
}

/** 最後のtickからの経過tick数を計算する */
export function calculateElapsedTicks(lastTickAt: Date, now: Date): number {
  const elapsedSeconds = Math.floor((now.getTime() - lastTickAt.getTime()) / 1000);
  return Math.floor(elapsedSeconds / TICK_INTERVAL_SECONDS);
}

/** 設置型アイテムのperTick効果をまとめる */
export function aggregatePerTickEffects(
  activeItems: { effects: string; isPlaceable: boolean }[]
): ItemEffects {
  const total: ItemEffects = {};

  for (const item of activeItems) {
    const parsed = JSON.parse(item.effects) as ItemEffects | PlaceableItemEffects;

    // 設置型アイテムはperTick効果を持つ
    if (item.isPlaceable && "perTick" in parsed && parsed.perTick) {
      for (const [key, value] of Object.entries(parsed.perTick)) {
        const statKey = key as keyof ItemEffects;
        total[statKey] = (total[statKey] ?? 0) + (value ?? 0);
      }
    }
  }

  return total;
}

/** 1tick分のステータス変動を計算して適用する */
export function applyTick(
  stats: CompanionStats,
  perTickEffects: ItemEffects
): { stats: CompanionStats; deathCause: DeathCause | null } {
  const next = { ...stats };

  // 1. 空腹度増加
  next.hunger += HUNGER_PER_TICK;

  // 2. 気分の自然変動
  next.mood += randomMoodDelta();

  // 3. 設置型アイテムのperTick効果を適用
  for (const [key, value] of Object.entries(perTickEffects)) {
    const statKey = key as keyof CompanionStats;
    if (statKey in next && value !== undefined) {
      next[statKey] += value;
    }
  }

  // 4. 依存度による悪影響
  if (next.addiction > 80) {
    next.mood -= 5; // 禁断症状
  }
  if (next.addiction > 50) {
    next.health -= 1;
  }

  // 5. 空腹による悪影響
  if (next.hunger > 80) {
    next.health -= 2;
  }

  // 6. 体重による悪影響
  if (next.weight < 40) {
    next.health -= 1;
  }
  if (next.weight > 150) {
    next.health -= 1;
  }

  // 全ステータスをクランプ
  for (const key of Object.keys(STAT_BOUNDS) as (keyof CompanionStats)[]) {
    next[key] = clampStat(key, next[key]);
  }

  // 7. 死亡判定
  let deathCause: DeathCause | null = null;
  if (next.hunger >= 100) {
    deathCause = "starvation";
  } else if (next.health <= 0) {
    deathCause = "illness";
  }

  return { stats: next, deathCause };
}

/** 消費型アイテムの効果を即座に適用する */
export function applyItemEffects(
  stats: CompanionStats,
  effects: ItemEffects | PlaceableItemEffects
): CompanionStats {
  const next = { ...stats };

  // 設置型の場合はimmediate効果のみ適用
  const immediateEffects: ItemEffects =
    "immediate" in effects && effects.immediate ? effects.immediate : (effects as ItemEffects);

  for (const [key, value] of Object.entries(immediateEffects)) {
    const statKey = key as keyof CompanionStats;
    if (statKey in next && value !== undefined) {
      next[statKey] += value;
    }
  }

  // 全ステータスをクランプ
  for (const key of Object.keys(STAT_BOUNDS) as (keyof CompanionStats)[]) {
    next[key] = clampStat(key, next[key]);
  }

  return next;
}

/** 複数tickをまとめて処理する */
export function processTicks(
  stats: CompanionStats,
  elapsedTicks: number,
  activeItems: { effects: string; isPlaceable: boolean }[]
): { stats: CompanionStats; isDead: boolean; deathCause: DeathCause | null } {
  const perTickEffects = aggregatePerTickEffects(activeItems);
  let current = { ...stats };
  let deathCause: DeathCause | null = null;

  for (let i = 0; i < elapsedTicks; i++) {
    const result = applyTick(current, perTickEffects);
    current = result.stats;

    if (result.deathCause) {
      deathCause = result.deathCause;
      break;
    }
  }

  return {
    stats: current,
    isDead: deathCause !== null,
    deathCause,
  };
}

/** 死因に応じたメッセージを返す */
export function getDeathMessage(name: string, cause: DeathCause): string {
  switch (cause) {
    case "starvation":
      return `${name}はお腹が空きすぎて動けなくなりました...`;
    case "illness":
      return `${name}は体調を崩し、静かに眠りにつきました...`;
  }
}
