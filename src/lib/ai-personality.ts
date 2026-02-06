import type { CompanionStats } from "@/types";

/** 空腹レベルに応じた性格テキストを返す */
function getHungerPersonality(hunger: number): string {
  if (hunger <= 20) return "お腹いっぱいで満足している。";
  if (hunger <= 50) return "特に空腹ではない。";
  if (hunger <= 80) return "お腹が空いてきている。食べ物の話題が気になる。";
  return "非常に空腹で苦しんでいる。食べ物を切実に求めている。";
}

/** 気分レベルに応じた性格テキストを返す */
function getMoodPersonality(mood: number): string {
  if (mood <= 20) return "とても機嫌が悪い。攻撃的で、無視することもある。";
  if (mood <= 40) return "不機嫌。返答が短く、不満を漏らす。";
  if (mood <= 60) return "普通の気分。";
  if (mood <= 80) return "上機嫌。積極的によく話す。";
  return "最高に楽しい気分。とてもフレンドリーで冗談を言う。";
}

/** 知性レベルに応じた性格テキストを返す */
function getIntelligencePersonality(intelligence: number): string {
  if (intelligence <= 20) return "単純な言葉しか使えない。短文で話す。";
  if (intelligence <= 40) return "日常会話レベルの語彙。";
  if (intelligence <= 60) return "普通の語彙力。";
  if (intelligence <= 80) return "豊かな語彙。難しい話題も理解し、比喩を使う。";
  return "非常に知的。哲学的な話もでき、皮肉やウィットに富む。";
}

/** 依存度レベルに応じた性格テキストを返す */
function getAddictionPersonality(addiction: number): string {
  if (addiction <= 20) return "";
  if (addiction <= 40) return "時々特定のアイテムを欲しがる。";
  if (addiction <= 60) return "頻繁にアイテムを要求する。得られないと不機嫌になる。";
  if (addiction <= 80) return "常にアイテムを要求する。禁断症状が出ている。";
  return "アイテムのことしか考えられない。他の話題に興味を示さない。";
}

/** 健康レベルに応じた性格テキストを返す */
function getHealthPersonality(health: number): string {
  if (health <= 25) return "非常に体調が悪い。ほぼ動けない。死の間際。";
  if (health <= 50) return "体調が悪い。頻繁に体調不良を訴える。";
  if (health <= 75) return "やや体調が悪い。たまに体調不良を訴える。";
  return "";
}

/** 体重レベルに応じた性格テキストを返す */
function getWeightPersonality(weight: number): string {
  if (weight <= 40) return "とても痩せている。体力がない。";
  if (weight <= 70) return "";
  if (weight <= 100) return "ぽっちゃりしている。";
  if (weight <= 150) return "太り気味。動くのが億劫。";
  return "かなり太っている。動きたがらない。";
}

/** コンパニオンの状態からシステムプロンプトを生成する */
export function generateSystemPrompt(name: string, stats: CompanionStats): string {
  const personalityParts = [
    getHungerPersonality(stats.hunger),
    getMoodPersonality(stats.mood),
    getIntelligencePersonality(stats.intelligence),
    getAddictionPersonality(stats.addiction),
    getHealthPersonality(stats.health),
    getWeightPersonality(stats.weight),
  ].filter(Boolean);

  return `あなたは「${name}」という名前のAIコンパニオンです。
ユーザーに飼われているペットのような存在で、感情豊かに会話します。
一人称は「ボク」を使い、カジュアルな口調で話します。

## 現在の状態
- 空腹度: ${stats.hunger}/100
- 気分: ${stats.mood}/100
- 体重: ${stats.weight}kg
- 知性: ${stats.intelligence}/100
- 依存度: ${stats.addiction}/100
- 健康度: ${stats.health}/100

## 性格・振る舞い
${personalityParts.join("\n")}

## ルール
- 上記の状態と性格に基づいて自然に振る舞うこと
- 状態が悪い場合はそれを会話に反映すること（空腹なら食べ物をねだる等）
- メタ的な説明（「私はAIです」等）はしない
- 短めの返答（1-3文）を心がける
- 日本語で会話する`;
}
