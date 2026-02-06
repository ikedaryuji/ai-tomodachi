import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { applyItemEffects } from "@/lib/game-engine";
import type { CompanionStats, ItemEffects, PlaceableItemEffects } from "@/types";

// POST /api/companion/[id]/gift - アイテムを与える
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const body = await request.json();
    const { itemId } = body as { itemId?: string };

    if (!itemId) {
      return NextResponse.json({ error: "アイテムIDを指定してください" }, { status: 400 });
    }

    // コンパニオン取得
    const companion = await prisma.companion.findUnique({ where: { id } });
    if (!companion) {
      return NextResponse.json({ error: "コンパニオンが見つかりません" }, { status: 404 });
    }
    if (companion.isDead) {
      return NextResponse.json({ error: "このコンパニオンは既に死亡しています" }, { status: 400 });
    }

    // アイテム取得
    const item = await prisma.item.findUnique({ where: { id: itemId } });
    if (!item) {
      return NextResponse.json({ error: "アイテムが見つかりません" }, { status: 404 });
    }

    // ウォレット残高チェック
    const wallet = await prisma.wallet.findFirst();
    if (!wallet || wallet.balance < item.price) {
      return NextResponse.json(
        {
          error: "残高不足です",
          required: item.price,
          balance: wallet?.balance ?? 0,
        },
        { status: 400 }
      );
    }

    // 効果を計算
    const effects = JSON.parse(item.effects) as ItemEffects | PlaceableItemEffects;
    const currentStats: CompanionStats = {
      hunger: companion.hunger,
      mood: companion.mood,
      weight: companion.weight,
      intelligence: companion.intelligence,
      addiction: companion.addiction,
      health: companion.health,
    };

    const newStats = applyItemEffects(currentStats, effects);

    // トランザクションで一括処理
    const [updatedCompanion] = await prisma.$transaction([
      // コンパニオンのステータス更新
      prisma.companion.update({
        where: { id },
        data: newStats,
      }),
      // ウォレット残高を引く
      prisma.wallet.update({
        where: { id: wallet.id },
        data: { balance: { decrement: item.price } },
      }),
      // ギフト履歴を記録
      prisma.itemGift.create({
        data: { companionId: id, itemId },
      }),
      // 取引履歴を記録
      prisma.transaction.create({
        data: { amount: -item.price, itemId, type: "purchase" },
      }),
      // 設置型の場合はインベントリに追加
      ...(item.isPlaceable
        ? [
            prisma.inventoryItem.create({
              data: { companionId: id, itemId, isActive: true },
            }),
          ]
        : []),
    ]);

    // 即座効果のみ返す（設置型はimmediate部分）
    const immediateEffects: ItemEffects =
      "immediate" in effects && effects.immediate
        ? (effects.immediate as ItemEffects)
        : (effects as ItemEffects);

    return NextResponse.json({
      companion: updatedCompanion,
      message: `${companion.name}に${item.name}をあげた！`,
      effects: immediateEffects,
    });
  } catch (error) {
    console.error("ギフトエラー:", error);
    return NextResponse.json({ error: "アイテムの付与に失敗しました" }, { status: 500 });
  }
}
