import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { prisma } from "@/lib/db";
import { generateSystemPrompt } from "@/lib/ai-personality";
import type { CompanionStats } from "@/types";

const anthropic = new Anthropic();

// POST /api/companion/[id]/chat - コンパニオンと会話
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const body = await request.json();
    const { message } = body as { message?: string };

    if (!message || message.trim().length === 0) {
      return NextResponse.json({ error: "メッセージを入力してください" }, { status: 400 });
    }

    // コンパニオン取得
    const companion = await prisma.companion.findUnique({
      where: { id },
      include: {
        messages: {
          orderBy: { createdAt: "desc" },
          take: 20, // 直近20件の会話履歴
        },
      },
    });

    if (!companion) {
      return NextResponse.json({ error: "コンパニオンが見つかりません" }, { status: 404 });
    }
    if (companion.isDead) {
      return NextResponse.json(
        { error: "このコンパニオンは既に死亡しています" },
        { status: 400 }
      );
    }

    // システムプロンプト生成
    const stats: CompanionStats = {
      hunger: companion.hunger,
      mood: companion.mood,
      weight: companion.weight,
      intelligence: companion.intelligence,
      addiction: companion.addiction,
      health: companion.health,
    };
    const systemPrompt = generateSystemPrompt(companion.name, stats);

    // 会話履歴を古い順に並べる
    const history = companion.messages.reverse().map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

    // Claude APIで応答生成
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 300,
      system: systemPrompt,
      messages: [
        ...history,
        { role: "user", content: message.trim() },
      ],
    });

    const assistantMessage =
      response.content[0].type === "text" ? response.content[0].text : "";

    // 会話履歴をDBに保存
    await prisma.message.createMany({
      data: [
        { companionId: id, role: "user", content: message.trim() },
        { companionId: id, role: "assistant", content: assistantMessage },
      ],
    });

    return NextResponse.json({
      role: "assistant",
      content: assistantMessage,
    });
  } catch (error) {
    console.error("チャットエラー:", error);
    return NextResponse.json({ error: "会話に失敗しました" }, { status: 500 });
  }
}
