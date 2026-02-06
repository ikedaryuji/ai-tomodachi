import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// POST /api/wallet/charge - ウォレットにチャージ（モック）
export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json();
    const { amount } = body as { amount?: number };

    if (!amount || amount <= 0 || !Number.isInteger(amount)) {
      return NextResponse.json(
        { error: "有効なチャージ額を指定してください" },
        { status: 400 }
      );
    }

    let wallet = await prisma.wallet.findFirst();
    if (!wallet) {
      wallet = await prisma.wallet.create({ data: {} });
    }

    const updated = await prisma.wallet.update({
      where: { id: wallet.id },
      data: { balance: { increment: amount } },
    });

    // 取引履歴を記録
    await prisma.transaction.create({
      data: { amount, type: "charge" },
    });

    return NextResponse.json({
      balance: updated.balance,
      charged: amount,
    });
  } catch (error) {
    console.error("チャージエラー:", error);
    return NextResponse.json({ error: "チャージに失敗しました" }, { status: 500 });
  }
}
