import { describe, it, expect } from "vitest";
import { ITEM_SEEDS } from "@/lib/items";

describe("ITEM_SEEDS", () => {
  it("アイテムが定義されている", () => {
    expect(ITEM_SEEDS.length).toBeGreaterThan(0);
  });

  it("全アイテムに必須フィールドがある", () => {
    for (const item of ITEM_SEEDS) {
      expect(item.name).toBeTruthy();
      expect(item.price).toBeGreaterThan(0);
      expect(item.category).toBeTruthy();
      expect(item.description).toBeTruthy();
      expect(item.effects).toBeTruthy();
      expect(typeof item.isPlaceable).toBe("boolean");
    }
  });

  it("設置型アイテムはperTick効果を持つ", () => {
    const placeables = ITEM_SEEDS.filter((i) => i.isPlaceable);
    expect(placeables.length).toBeGreaterThan(0);

    for (const item of placeables) {
      expect(item.effects).toHaveProperty("perTick");
    }
  });

  it("消費型アイテムはperTick効果を持たない", () => {
    const consumables = ITEM_SEEDS.filter((i) => !i.isPlaceable);
    expect(consumables.length).toBeGreaterThan(0);

    for (const item of consumables) {
      expect(item.effects).not.toHaveProperty("perTick");
    }
  });

  it("各カテゴリにアイテムが存在する", () => {
    const categories = ["food", "drink", "entertainment", "health", "luxury"];
    for (const cat of categories) {
      const items = ITEM_SEEDS.filter((i) => i.category === cat);
      expect(items.length).toBeGreaterThan(0);
    }
  });
});
