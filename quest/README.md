# WORD ARROW QUEST

GitHub Pages のルートで `word-arrow-quest.html` を開きます。ローカルではリポジトリ直下を HTTP で配信します。

```sh
python3 -m http.server --bind 127.0.0.1 3000
node --test --test-isolation=none tests/quest.test.mjs
```

- `levels.js` に3ステージの地形、敵、コイン、学習ゲートの位置を定義しています。座標は `[x, y]` で、地面は `FLOOR` です。高所の隠しコインは近づくと現れます。`hiddenCoins` の座標に `true` を追加すると、スイッチを押した後に現れます。
- `questions.js` はbe動詞と5W1Hの英語問題をステージごとに収録しています。1行は `[出題文, 2つの選択肢, 正解]` です。`learning.js` は出題順と復習を担当します。
- `game.js` は固定時間刻みで操作、移動、衝突、仕掛け、進行を更新します。`render.js` が Canvas で描画し、`ui.js` が入力と画面、`sound.js` が効果音を担当します。
- クリア済みステージ、キャラクターとカラーの解放、コインとタイムの順位、最速ゴースト、復習データは端末内に保存します。順位はコイン枚数の降順で、同じ枚数の場合はタイムの昇順です。既存のワードアローの保存・Supabase連携とは独立しています。
