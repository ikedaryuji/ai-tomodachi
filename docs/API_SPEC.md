# API仕様書

## エンドポイント一覧

### コンパニオン

#### POST /api/companion
コンパニオンを作成する。

**リクエスト**:
```json
{
  "name": "タロウ"
}
```

**レスポンス** (201):
```json
{
  "id": "clx...",
  "name": "タロウ",
  "hunger": 30,
  "mood": 70,
  "weight": 50,
  "intelligence": 50,
  "addiction": 0,
  "health": 100,
  "isDead": false,
  "lastTickAt": "2024-01-01T00:00:00.000Z",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

#### GET /api/companion/[id]
コンパニオンの状態を取得する。取得時にtick処理を実行し、最新状態を返す。

**レスポンス** (200):
```json
{
  "id": "clx...",
  "name": "タロウ",
  "hunger": 35,
  "mood": 68,
  "weight": 50,
  "intelligence": 50,
  "addiction": 0,
  "health": 100,
  "isDead": false,
  "lastTickAt": "2024-01-01T00:01:00.000Z",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "inventory": [
    {
      "id": "inv...",
      "item": { "id": "item...", "name": "テレビ" },
      "isActive": true
    }
  ]
}
```

#### POST /api/companion/[id]/gift
コンパニオンにアイテムを与える。

**リクエスト**:
```json
{
  "itemId": "item..."
}
```

**レスポンス** (200):
```json
{
  "companion": { "...更新後のステータス" },
  "message": "タロウにおにぎりをあげた！",
  "effects": {
    "hunger": -20,
    "weight": 1
  }
}
```

**エラー** (400):
```json
{
  "error": "残高不足です",
  "required": 50,
  "balance": 30
}
```

#### POST /api/companion/[id]/chat
コンパニオンと会話する。

**リクエスト**:
```json
{
  "message": "元気？"
}
```

**レスポンス** (200):
```json
{
  "role": "assistant",
  "content": "うん、元気だよ！でもちょっとお腹空いてきたかも..."
}
```

### アイテム

#### GET /api/items
アイテム一覧を取得する。

**クエリパラメータ**:
- `category` (optional): food, drink, entertainment, health, luxury

**レスポンス** (200):
```json
{
  "items": [
    {
      "id": "item...",
      "name": "おにぎり",
      "price": 50,
      "category": "food",
      "description": "シンプルなおにぎり。空腹を満たす。",
      "effects": { "hunger": -20, "weight": 1 }
    }
  ]
}
```

### ウォレット

#### GET /api/wallet
ウォレット残高を取得する。

**レスポンス** (200):
```json
{
  "balance": 1000
}
```

#### POST /api/wallet/charge
ウォレットにチャージする（モック）。

**リクエスト**:
```json
{
  "amount": 1000
}
```

**レスポンス** (200):
```json
{
  "balance": 2000,
  "charged": 1000
}
```

## エラーレスポンス共通形式

```json
{
  "error": "エラーメッセージ"
}
```

| ステータス | 意味 |
|-----------|------|
| 400 | バリデーションエラー |
| 404 | リソースが見つからない |
| 500 | サーバーエラー |
