import { prisma } from "./db";
import { ITEM_SEEDS } from "./items";

/** アイテムマスタデータをDBに投入する */
export async function seedItems(): Promise<void> {
  const existingCount = await prisma.item.count();
  if (existingCount > 0) {
    return; // 既にシード済み
  }

  for (const seed of ITEM_SEEDS) {
    await prisma.item.create({
      data: {
        name: seed.name,
        price: seed.price,
        category: seed.category,
        description: seed.description,
        effects: JSON.stringify(seed.effects),
        isPlaceable: seed.isPlaceable,
      },
    });
  }
}
