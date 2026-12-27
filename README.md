# Keynote Agent Studio

[English](README.en.md)

![架空の星空観察会を2枚のDeckSpecに整理し、別工程でKeynoteと任意のPDFへ](docs/outline.svg)

架空の構成例です。inspect はJSONを標準出力に表示します。ファイル生成には別途macOS上での render が必要です。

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
node src/cli.js inspect docs/night.md
npm run inspect:demo
```

`DeckSpec`のフィールド定義は[`docs/deckspec.md`](docs/deckspec.md)（および
[`schema/deckspec.schema.json`](schema/deckspec.schema.json)）を参照してください。

## KeynoteとPDFを生成

```bash
npm run render:demo
```

または直接実行します。

```bash
node src/cli.js render examples/demo.md \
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

## 出力ファイルとテーマ

- 出力先（`--output`/`--pdf`）のディレクトリが存在しない場合は自動的に作成されます。あらかじめ`mkdir`する必要はありません。
- Keynoteテーマ名は環境依存です。初期値は`White`です。`render`コマンドの`--theme <name>`で上書きできます。
- インストール済みのテーマ名は `node src/cli.js list-themes` で確認できます。指定したテーマが見つからない場合は、利用可能なテーマ一覧を含むエラーで停止します。
- **日本語版など英語以外のKeynoteをお使いの場合**、テーマ名もローカライズされているため（例:「White」ではなく「ホワイト」）、初期値の`White`はほぼ確実に見つかりません。`render`を実行する前に一度 `node src/cli.js list-themes` でお使いの環境のテーマ名を確認し、`--theme "ホワイト"` のように指定してください。
- マスタースライドのインデックス（先頭/2番目など）はテーマごとに意味が異なる場合があります。テーマを切り替えた際はレイアウトを目視確認してください（v1.1以降で名前ベースのマッピングに改善予定）。

## Markdownの既知の制約

- `---`は「スライド区切り」「水平線」「setext形式の見出し（`##`の代わりに`---`で下線を引く記法）」のいずれにも解釈されうるため、区切り以外の用途では`---`を避け、見出しは`#`〜`######`のATX形式を使ってください。
- YAML frontmatter（先頭の`---`〜`---`ブロック）はスライド区切りとして解釈され、意図しないスライドが生成されます。frontmatterは現状サポートしていません。

## 現在の制約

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
