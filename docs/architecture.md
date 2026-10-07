# 構成・設計メモ

## ファイル構成

```
index.html        … エントリ HTML（/src/main.jsx を読み込む）
index.css         … 空ファイル（どこからも読み込まれていない）
vite.config.js    … React プラグインのみ
src/
  main.jsx        … React のマウント（StrictMode）
  App.jsx         … 全ロジックと全コンポーネント（約230行）
  App.css         … 全スタイル（約150行）
```

## コンポーネント

```
App                  … state と更新関数をすべて保持
├─ TodoItem          … 1行分の表示（props で受け取るだけ）
└─ MemoPage          … メモ編集画面（入力中の文字だけ自前の state）
```

## state（App 内の useState）

| 名前 | 役割 | 初期値 |
| --- | --- | --- |
| `todos` | ToDo の配列（唯一の正データ） | localStorage から復元 |
| `text` | 追加欄の入力 | `''` |
| `selectedTag` | 追加時のタグ | `work` |
| `filter` | 状態フィルター | `all` |
| `filteredTag` | タグフィルター | `all` |
| `openMemoId` | 開いているメモの ToDo id。`null` ならメイン画面 | `null` |

## データ構造

```json
{ "id": 1700000000000, "text": "資料作成", "done": false, "tag": "work", "memo": "任意" }
```

- localStorage のキーは `todos`、値は上記の配列を JSON 化したもの。
- `memo` は未設定のことがある（メモを保存して初めて付く）。

## データの流れ

```
操作 → 更新関数(toggleDone等) → setTodos → 再描画
                                   └→ useEffect → localStorage に保存
```

フィルターは保存せず、描画のたびに `todos.filter(...)` で計算している（派生データ）。

## 設計上の判断（事実 + 読み取れる意図）

- **ID ベース管理**: 配列の位置ではなく `id` で更新・削除する（コミット「IDベース管理に移行」）。フィルターで並びが変わっても正しい行を操作できる。
- **状態を App に集約**: 小規模なので妥当。子は props のみで動く。
- **ルーター不使用**: 画面が2つだけなので state 切替で足りている。URL では画面を指定できない。
