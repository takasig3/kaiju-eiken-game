# WORD ARROW QUEST

GitHub Pages のルートで `word-arrow-quest.html` を開きます。ローカルではリポジトリ直下を HTTP で配信します。

```sh
python3 -m http.server --bind 127.0.0.1 3000
node --test --test-isolation=none tests/quest.test.mjs
```

- `levels.js` に3ステージの地形、敵、ボス、コイン、学習ゲートの位置を定義しています。座標は `[x, y]` で、地面は `FLOOR` です。足場は種類と位置を指定し、移動・回転する足場には振幅と速さを追加します。
- `questions.js` は既存のワードアローの問題をコース別に整理しています。1行は `[出題文, 選択肢, 正解, 解説]` です。`learning.js` は2択への変換と復習を担当します。
- `game.js` は固定時間刻みで操作、移動、衝突、仕掛け、進行を更新します。`render.js` が Canvas で描画し、`ui.js` が入力と画面、`sound.js` が効果音を担当します。
- クリア済みステージ、ボスの解放、カラー、タイム順位、ゴースト、復習データは端末内に保存します。既存のワードアローの保存・Supabase連携とは独立しています。
