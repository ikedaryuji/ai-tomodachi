import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { calculateElapsedTicks, processTicks, getDeathMessage } from "@/lib/game-engine";
import type { CompanionStats } from "@/types";

// GET /api/companion/[id] - コンパニオン状態取得（tick処理含む）
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id } = await params;

    const companion = await prisma.companion.findUnique({
      where: { id },
      include: {
        inventory: {
          include: { item: true },
        },
      },
    });

    if (!companion) {
      return NextResponse.json({ error: "コンパニオンが見つかりません" }, { status: 404 });
    }

    // 死亡済みならtick処理不要
    if (companion.isDead) {
      return NextResponse.json(companion);
    }

    // tick処理
    const now = new Date();
    const elapsedTicks = calculateElapsedTicks(companion.lastTickAt, now);

    if (elapsedTicks <= 0) {
      return NextResponse.json(companion);
    }

    // アクティブな設置型アイテムの効果を取得
    const activeItems = companion.inventory
      .filter((inv) => inv.isActive)
      .map((inv) => ({
        effects: inv.item.effects,
        isPlaceable: inv.item.isPlaceable,
      }));

    const currentStats: CompanionStats = {
      hunger: companion.hunger,
      mood: companion.mood,
      weight: companion.weight,
      intelligence: companion.intelligence,
      addiction: companion.addiction,
      health: companion.health,
    };

    const result = processTicks(currentStats, elapsedTicks, activeItems);

    // DB更新（楽観ロック: lastTickAtが一致する場合のみ更新）
    const updated = await prisma.companion.updateMany({
      where: { id, lastTickAt: companion.lastTickAt },
      data: {
        ...result.stats,
        isDead: result.isDead,
        deathCause: result.deathCause
          ? getDeathMessage(companion.name, result.deathCause)
          : undefined,
        lastTickAt: now,
      },
    });

    // 楽観ロック失敗時（他リクエストが先に更新した場合）はリトライせず最新を返す
    if (updated.count === 0) {
      const latest = await prisma.companion.findUnique({
        where: { id },
        include: { inventory: { include: { item: true } } },
      });
      return NextResponse.json(latest);
    }

    // 更新後のデータを取得して返す
    const refreshed = await prisma.companion.findUnique({
      where: { id },
      include: { inventory: { include: { item: true } } },
    });
    if (!refreshed) {
      return NextResponse.json({ error: "コンパニオンが見つかりません" }, { status: 404 });
    }

    return NextResponse.json(refreshed);
  } catch (error) {
    console.error("コンパニオン取得エラー:", error);
    return NextResponse.json({ error: "コンパニオンの取得に失敗しました" }, { status: 500 });
  }
}
