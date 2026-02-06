import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { seedItems } from "@/lib/seed";

// POST /api/companion - コンパニオン作成
export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json();
    const { name } = body as { name?: string };

    if (!name || name.trim().length === 0) {
      return NextResponse.json({ error: "名前を入力してください" }, { status: 400 });
    }

    // アイテムマスタが未投入ならシード
    await seedItems();

    // ウォレットが存在しなければ作成
    const walletCount = await prisma.wallet.count();
    if (walletCount === 0) {
      await prisma.wallet.create({ data: {} });
    }

    const companion = await prisma.companion.create({
      data: { name: name.trim() },
    });

    return NextResponse.json(companion, { status: 201 });
  } catch (error) {
    console.error("コンパニオン作成エラー:", error);
    return NextResponse.json({ error: "コンパニオンの作成に失敗しました" }, { status: 500 });
  }
}
