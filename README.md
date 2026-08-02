# Keynote Agent Studio

Apple Keynoteを、MarkdownまたはJSONから決定論的に生成するmacOS向け自動化ツールです。
LLMが座標を直接生成するのではなく、検証可能な`DeckSpec`を中間形式として使用します。

## MVP機能

- Markdownをスライド単位に変換
- JSON形式のDeckSpecを検証
- AppleScript経由でKeynoteを生成
- `.key`保存とPDF書き出し
- 発表者ノートの設定
- CLIと再利用可能なJavaScript API

## 必要環境

- macOS
- Apple Keynote
- Node.js 20以降

初回実行時、macOSからターミナルによるKeynote操作の許可を求められることがあります。
`システム設定 > プライバシーとセキュリティ > オートメーション`で許可してください。

## セットアップ

```bash
npm install
npm run check
```

## DeckSpecの確認

```bash
npm run inspect:demo
```

## KeynoteとPDFを生成

```bash
npm run render:demo
```

または直接実行します。

```bash
npm run dev -- render examples/demo.md \
  --output out/demo.key \
  --pdf out/demo.pdf \
  --open
```

## Markdown記法

`---`でスライドを区切ります。見出しがスライドタイトル、箇条書きが本文になります。

```markdown
# タイトル
サブタイトル

---

## 目的
- 目的A
- 目的B

<!-- notes: 発表者ノート -->
```

## 現在の制約

- Keynoteテーマ名は環境依存です。初期値は`White`です。
- MVPでは基本レイアウトのみを扱います。
- 画像、表、グラフ、Visual QA、MCP Serverはロードマップ項目です。
- KeynoteのAppleScript辞書はバージョンにより差があるため、実機テストを継続します。

## ロードマップ

- [ ] Keynoteテンプレート／マスタースライド検出
- [ ] 画像・図形・表・グラフ
- [ ] PNG出力とVisual QA
- [ ] ブランドルールとレイアウトエンジン
- [ ] MCP Server
- [ ] OllamaなどローカルLLMとの連携
- [ ] 実験的な`.key`直接編集アダプター

詳しくは[`docs/architecture.md`](docs/architecture.md)を参照してください。

## License

MIT
# keynote-agent-studio
