# Keynote Agent Studio
Markdown / JSONからApple Keynoteを自動生成

<!-- notes: プロジェクト概要を説明します。 -->

---

## なぜ作るのか
- Keynote操作をAIに直接任せず、中間形式で安定化する
- 既存テンプレートとブランドルールを再利用する
- PDF・PPTX・画像出力まで一気通貫にする

---

## MVPアーキテクチャ
- Markdown / JSON入力
- DeckSpecによるバリデーション
- AppleScriptレンダラー
- KeynoteとPDFを出力

---

## 次のステップ
Visual QA、テンプレート解析、MCP Serverを追加する
