# Piano Studio

[線上版本](https://burinexovo.github.io/piano-practice/)

[English](README.en.md)

繁體中文與英文鋼琴練習室，提供音階、半音階、琶音、和弦、雙音、哈農第 1～5 條、讀譜與休止符測驗。

## 使用

直接開啟 `piano-practice.html` 即可離線使用。英文版開啟 `piano-practice-en.html`，亦可用右上角切換語言。音源與字型已嵌入 HTML。

需要修改後自動刷新時，使用 Node.js 啟動：

```sh
node dev-server.cjs
```

開啟 http://127.0.0.1:5173 。伺服器只監聽本機；按 Ctrl+C 停止。

## 練習與測驗

- 預設淺色主題；右上角可切換深色，並記住選擇。琴鍵與樂譜保持清晰對比。
- 練習支援左右手指法、鍵盤示範與真實鋼琴取樣；右上角開關控制全站聲音。
- 讀譜可選 10～50 題，休止符每次 10 題，均採百分制；查看答案或使用提示不計分。
- 哈農提供上／下行基本音型與連續三組示範，完整轉折、收尾請依原譜。
- 指法為練習建議，可依手型、樂句與老師指導調整。

## 音源與符號

- Salamander Grand Piano：Alexander Holm，CC BY 3.0。取樣来源與處理說明見 `assets/piano/ATTRIBUTION.md`。
- Bravura 樂譜符號：Steinberg，SIL OFL 1.1，授權見 `assets/notation/Bravura-LICENSE.txt`。
- Noto Sans TC：SIL OFL 1.1；授權文字保留於 HTML。

## 後續規劃

見 `TODO.md`；目前先保留網頁版本，App 與 MIDI 尚未開始實作。


## Studio 開發

修改 `src/` 的教材、介面或播放程式後執行 `python3 scripts/build.py`，產生兩份可離線使用的網頁。中英文共用程式，既有教材譯文在 `scripts/en-translations.json`。另開預覽可使用 `PORT=5174 node dev-server.cjs`。

每日清單按裝置當地日期保存在瀏覽器。計時器關閉後停止，完成項目須手動確認。音階頁的 3D 示範固定為右手 C 大調上行，使用 Blender 渲染的八張圖和鋼琴取樣。重製方法見 [Blender 工具](tools/blender/README.md)。

圖示取自 Lucide 0.468.0，見 [授權](src/lucide-LICENSE.txt)。
