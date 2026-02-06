import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// GET /api/wallet - ウォレット残高取得
export async function GET(): Promise<NextResponse> {
  try {
    let wallet = await prisma.wallet.findFirst();

    if (!wallet) {
      wallet = await prisma.wallet.create({ data: {} });
    }

    return NextResponse.json({ balance: wallet.balance });
  } catch (error) {
    console.error("ウォレット取得エラー:", error);
    return NextResponse.json({ error: "ウォレットの取得に失敗しました" }, { status: 500 });
  }
}
