# AI Tomodachi - CLAUDE.md

## プロジェクト概要

「AI × トモダチコレクション」コンセプトのAIコンパニオン育成プラットフォーム。
ユーザーがアイテム（課金）を与えることでAI生命体の個性・状態が変化し、愛着が生まれる仕組み。

### ゲームコンセプト
- コンパニオンは空腹度・気分・体重・知性・依存度・健康度のステータスを持つ
- 60秒ごとのtickで状態が自動変化（空腹増加、気分変動、活動選択）
- アイテムを与えると効果が適用される（食べ物→空腹回復、TV→知性低下+依存度上昇 etc.）
- 放置すると餓死・死亡する
- Claude APIでコンパニオンと会話できる（状態がパーソナリティに反映）

## 技術スタック

- **フレームワーク**: Next.js 16 (App Router)
- **言語**: TypeScript (strict mode)
- **スタイル**: Tailwind CSS v4
- **DB**: SQLite + Prisma ORM
- **状態管理**: Zustand
- **AI**: Anthropic Claude API (@anthropic-ai/sdk)
- **テスト**: Vitest
- **CI**: GitHub Actions

## ディレクトリ構造

```
ai-tomodachi/
├── prisma/
│   └── schema.prisma          # DBスキーマ
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── page.tsx           # トップページ
│   │   ├── layout.tsx         # ルートレイアウト
│   │   ├── room/page.tsx      # 部屋画面
│   │   ├── shop/page.tsx      # ショップ画面
│   │   ├── chat/page.tsx      # チャット画面
│   │   └── api/               # APIルート
│   │       ├── companion/     # コンパニオンCRUD
│   │       ├── items/         # アイテム一覧
│   │       └── wallet/        # ウォレット
│   ├── lib/                   # コアロジック
│   │   ├── db.ts              # Prisma クライアント
│   │   ├── game-engine.ts     # Tickシステム
│   │   ├── ai-personality.ts  # AIパーソナリティ
│   │   └── items.ts           # アイテム効果
│   ├── components/            # UIコンポーネント
│   │   ├── companion/         # コンパニオン描画
│   │   ├── room/              # 部屋UI
│   │   ├── shop/              # ショップUI
│   │   └── chat/              # チャットUI
│   ├── store/                 # Zustand ストア
│   └── types/                 # 型定義
├── docs/                      # 仕様ドキュメント
├── tests/                     # テストファイル
└── CLAUDE.md                  # このファイル
```

## コーディング規約

### TypeScript
- `strict: true` を使用
- `any` 型は禁止。必ず適切な型を定義する
- 関数の戻り値型は明示する
- interfaceよりtypeを優先

### 命名規則
- コンポーネント: PascalCase (e.g., `CompanionAvatar`)
- 関数・変数: camelCase (e.g., `calculateHunger`)
- 型: PascalCase (e.g., `CompanionState`)
- ファイル: kebab-case (e.g., `game-engine.ts`)
- コンポーネントファイル: PascalCase (e.g., `CompanionAvatar.tsx`)

### コメント
- コメントは日本語で書く
- 複雑なロジックには必ずコメントを付ける
- JSDocは関数の上に書く（日本語）

### インポート
- `@/*` エイリアスを使用
- 外部パッケージ → 内部モジュールの順

## Codex相談ルール

### 必須トリガー
1. **コミット前**: 必ず `/codex-chat` でレビュー依頼
2. **設計判断時**: 複数アプローチで迷ったらCodexと議論
3. **エラー解決時**: ビルドエラーや実行時エラーが解決できないとき

### 相談の姿勢
- Codexの回答を鵜呑みにしない
- 自分の見解を述べ、異論があれば反論する
- 議論して結論を出す
- 最終判断は自分で行う

## タスク管理

- GitHub Issues でタスクを管理
- Issue番号をコミットメッセージに含める (e.g., `feat: add tick system (#2)`)
- ラベル: `feature`, `bug`, `refactor`, `test`, `docs`

## テスト要件

- 各機能にユニットテスト必須
- テストファイルは `tests/` ディレクトリに配置
- テストファイル名: `*.test.ts`
- ゲームエンジンのtickロジック、アイテム効果、死亡判定は重点的にテスト
- `npm run test` で全テスト実行

## AI自律稼働ルール

- 質問はブロッカーのみ
- 仮定を明示して進む（修正コストが低い仮定はそのまま）
- GitHub Issueを順番に拾い、実装 → テスト → Codexレビュー → コミットのサイクル
- ユーザーには進捗報告のみ

## コミットメッセージ規約

```
<type>: <description> (#<issue-number>)

<body>
```

type: feat, fix, refactor, test, docs, chore
