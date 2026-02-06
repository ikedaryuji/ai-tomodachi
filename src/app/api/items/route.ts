import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { seedItems } from "@/lib/seed";

// GET /api/items - アイテム一覧取得
export async function GET(request: Request): Promise<NextResponse> {
  try {
    // アイテムマスタが未投入ならシード
    await seedItems();

    const url = new URL(request.url);
    const category = url.searchParams.get("category");

    const items = await prisma.item.findMany({
      where: category ? { category } : undefined,
      orderBy: { price: "asc" },
    });

    // effects を JSON パースして返す
    const parsed = items.map((item) => ({
      ...item,
      effects: JSON.parse(item.effects),
    }));

    return NextResponse.json({ items: parsed });
  } catch (error) {
    console.error("アイテム一覧取得エラー:", error);
    return NextResponse.json({ error: "アイテム一覧の取得に失敗しました" }, { status: 500 });
  }
}
