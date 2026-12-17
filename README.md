# 佛教哲學大辭典 for Mac

把[創價學會御書檢索網](https://cht.sgilibrary.org/dictionary/)的佛教哲學大辭典，做成 Mac 內建「辭典」App 可以用的辭典。裝好以後，在任何 App 裡選取一個詞、按「查詢」就能看到解釋。

## 安裝

1. 到 [Releases](https://github.com/cades/buddhism-dict/releases/latest) 下載 `buddhism-dict.dictionary.zip`，解壓縮。
2. 打開「辭典」App，選「檔案」→「打開辭典檔案夾」，把解壓縮出來的「佛教哲學大辭典」拖進去。
3. 重新打開「辭典」App，到「設定」勾選「佛教哲學大辭典」。

這不是創價學會官方製作的。辭典內容的版權屬於創價學會，僅供個人學習，引用時請以原網站為準。如果權利人希望調整或下架，請[開 issue](https://github.com/cades/buddhism-dict/issues)，會配合處理。

## 和原網站不一樣的地方

- **分段**：網站把原書的換行都壓掉了，整篇擠成一段。這裡照留下來的痕跡（編號、全形空格、「御書」等出處標籤）重新分段，沒有增減任何字。沒有留下痕跡的長文還是一整段。
- **造字**：網站有約兩千處用了出版社自己造的字，在一般電腦上會變成空白或方框。能確定是哪個字的，已經換成真的字或編號，例如「阿閦佛」的「閦」；其餘約 30 處顯示成「〓」。對照表在 [`src/gaiji.ts`](src/gaiji.ts)，是從前後文、拼音和佛典原文推出來的，不是官方資料。同一個字有好幾種寫法時（例如「竈」「竃」）只選一種，字形可能和紙本不同。引用前請核對原網站。
- **重複的詞條**：內容完全一樣的只留一個。同一個詞有兩種解釋的，兩個都保留。

## 自己做一份

需要 Mac 和 [Node.js](https://nodejs.org) 22.18 以上。

```sh
npm install
npm run crawl                # 把整部辭典抓下來，約 1 分鐘
npm run build                # 做成辭典檔
npm run install-dictionary   # 裝到 ~/Library/Dictionaries
```

抓網站時關鍵字留空，網站就會列出整部辭典。一頁 1000 筆，總共 18 頁，每頁之間停 1 秒。筆數和網站說的不一樣、或網站改版時會直接報錯，不會做出缺頁的辭典。

## 開發

```sh
npm test
npm run typecheck
npm run package              # 打包成 Releases 用的 zip
```

| 檔案 | 做什麼 |
|---|---|
| `src/crawl.ts`、`src/site.ts` | 從網站抓整部辭典，存成 `gen/dictionary.json` |
| `src/gaiji.ts` | 把造字換成真的字 |
| `src/layout.ts` | 把擠在一起的內文重新分段 |
| `src/dictionary-xml.ts` | 轉成 Apple 辭典格式的 XML |
| `src/build.ts` | 用 Dictionary Development Kit 做出 `gen/佛教哲學大辭典.dictionary` |
| `src/install.ts`、`src/package.ts` | 安裝、打包 |
| `dictionary/` | 辭典的基本資料和樣式 |
| `Dictionary Development Kit/` | Apple 的辭典製作工具，來自 Additional Tools for Xcode 14.1，Intel 和 Apple 晶片都能跑 |
