# アイテムカタログ

## カテゴリ

### 食べ物 (food)

| アイテム | 価格 | 効果 |
|---------|------|------|
| おにぎり | 50 | hunger -20, weight +1 |
| ステーキ | 200 | hunger -50, weight +5, mood +10 |
| サラダ | 80 | hunger -15, weight -1, health +5 |
| ケーキ | 150 | hunger -10, weight +3, mood +20 |
| カップ麺 | 30 | hunger -25, weight +2, health -5 |
| 高級寿司 | 500 | hunger -40, weight +3, mood +30, intelligence +5 |

### 飲み物 (drink)

| アイテム | 価格 | 効果 |
|---------|------|------|
| 水 | 10 | hunger -5, health +3 |
| ジュース | 30 | hunger -5, mood +5, weight +1 |
| ビール | 100 | mood +15, addiction +10, intelligence -5, health -3 |
| ワイン | 300 | mood +20, addiction +5, intelligence +3 |
| エナジードリンク | 80 | mood +10, addiction +15, health -10 |

### 娯楽 (entertainment)

| アイテム | 価格 | 効果 | 設置型 |
|---------|------|------|--------|
| テレビ | 500 | mood +5/tick, intelligence -2/tick, addiction +3/tick | ✓ |
| 本 | 100 | intelligence +10, mood +5 |  |
| ゲーム機 | 800 | mood +10/tick, intelligence -1/tick, addiction +5/tick | ✓ |
| ぬいぐるみ | 200 | mood +10 |  |
| パズル | 150 | intelligence +15, mood -5 |  |

### 健康 (health)

| アイテム | 価格 | 効果 |
|---------|------|------|
| 薬 | 100 | health +20 |
| ビタミン剤 | 50 | health +10, mood +3 |
| 体重計 | 200 | （体重を表示するだけ） |
| ランニングシューズ | 300 | weight -5/tick (設置型) |

### 嗜好品 (luxury)

| アイテム | 価格 | 効果 |
|---------|------|------|
| タバコ | 80 | mood +10, addiction +20, health -15 |
| 香水 | 200 | mood +15 |
| ブランドバッグ | 1000 | mood +30 |

## アイテムの種類

### 消費型（使い切り）
- 食べ物、飲み物、薬、本、ぬいぐるみなど
- 与えた瞬間に効果が適用される
- ギフト履歴に記録

### 設置型（継続効果）
- テレビ、ゲーム機、ランニングシューズなど
- 部屋に設置され、tickごとに効果が適用
- `isActive` フラグで有効/無効を切り替え
- インベントリに記録

## 効果のJSON形式

```json
{
  "hunger": -20,
  "mood": 10,
  "weight": 1,
  "intelligence": 0,
  "addiction": 0,
  "health": 0
}
```

設置型の場合、tick効果を追加:
```json
{
  "immediate": { "mood": 5 },
  "perTick": { "mood": 5, "intelligence": -2, "addiction": 3 }
}
```
