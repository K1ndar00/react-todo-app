# React ToDo App

React + Vite で作った ToDo アプリ。データはブラウザの localStorage に保存される（サーバー無し）。

## 機能

- ToDo の追加 / 完了切り替え / 削除
- タグ付け（work / study / exercise / hobby）とタグ変更
- 状態フィルター（すべて / 未完了 / 完了済み）とタグフィルター
- ToDo ごとのメモ（専用画面で編集・保存）
- localStorage への自動保存

詳細は [docs/features.md](docs/features.md) を参照。

## 起動方法

```bash
npm install
npm run dev      # 開発サーバー
npm run build    # 本番ビルド（dist/ に出力）
npm run preview  # ビルド結果の確認
```

前提: Node.js（バージョンは未固定。Vite 5 が動く Node 18 以上を想定）。

## ドキュメント

- [docs/features.md](docs/features.md) … 機能一覧と仕様
- [docs/architecture.md](docs/architecture.md) … 構成・データ構造・設計メモ
- [docs/issues.md](docs/issues.md) … 弱点・検討事項・改善候補（優先度付き）
- [docs/changelog.md](docs/changelog.md) … Git 履歴から整理した開発の流れ

## 技術スタック

| 種類 | 内容 |
| --- | --- |
| UI | React 18.3 |
| ビルド | Vite 5.4 + @vitejs/plugin-react |
| 保存 | localStorage（キー: `todos`） |
| テスト / Lint / CI | なし（現状） |
