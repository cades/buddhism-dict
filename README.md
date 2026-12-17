# 佛教哲學大辭典 for Mac

讀到「五時八教」，卡住了。打開瀏覽器、找到檢索網、貼上、搜尋，看完解釋回來，忘記剛剛讀到哪。

這個專案把[創價學會御書檢索網](https://cht.sgilibrary.org/dictionary/)的佛教哲學大辭典，搬進 Mac 內建的「辭典」App，總共 17293 個詞條。以後在任何 App 裡選取一個詞、按「查詢」，解釋就會跳出來，不用離開正在讀的那一頁。

## 安裝

打開「終端機」，貼上這一行：

```sh
curl -fsSL https://raw.githubusercontent.com/cades/buddhism-dict/master/install.sh | bash
```

然後去倒杯水。它會自己抓完整部辭典、做成辭典檔、裝到 `~/Library/Dictionaries`，大約 1 分鐘，水還沒喝完就好了。

最後重新打開「辭典」App，到「設定」勾選「佛教哲學大辭典」。

- **不用先裝任何東西。** 沒有 Node.js 的話會暫時下載一份，用完就刪。
- **覺得很可疑？** 網路上有人叫你把一行看不懂的指令貼進終端機，會懷疑是對的。先看看 [`install.sh`](install.sh) 做了什麼，再決定要不要貼。

## 為什麼不直接給做好的辭典檔

因為內容不是我的。辭典的版權屬於創價學會，這個專案也不是學會官方製作的。

所以這裡只放程式，請自己抓、自己用，不要把抓下來的內容或做好的辭典檔再散布出去。引用時請以原網站為準。

## 和原網站不一樣的地方

**會換行了。** 網站把原書的換行都壓掉了，再長的解釋都擠成一段，讀起來很考驗定力。這裡照留下來的痕跡（編號、全形空格、「御書」等出處標籤）重新分段，沒有增減任何字。有些長文連痕跡都沒留下，只好還是一整段，請繼續保持定力。

**字長回來了。** 網站有約兩千處用了出版社自己造的字，一般電腦不認得，「阿閦佛」就少了中間那個「閦」。能確定是哪個字的，已經換成真的字或編號；其餘約 30 處顯示成「〓」，代表真的猜不出來。

對照表在 [`src/gaiji.ts`](src/gaiji.ts)，是從前後文、拼音和佛典原文推出來的，不是官方資料。同一個字有好幾種寫法時（例如「竈」「竃」）只選一種，字形可能和紙本不同。引用前請核對原網站。

**重複的只留一個。** 內容完全一樣的詞條只留一個。同一個詞有兩種解釋的，兩個都保留。

## 一個繞遠路的故事

2014 年做第一版時，檢索網的辭典只能用關鍵字查，沒辦法一頁一頁翻。要怎麼確定整部都抓到了？當時的辦法是先抓下整部御書，列出裡面每一個不重複的字，再一個字一個字拿去查。

2026 年網站大改版，舊的爬蟲全部作廢。重寫的時候發現，現在關鍵字留空，它就會把整部辭典列出來。

18 頁，抓完了。

## 開發

需要 Mac 和 [Node.js](https://nodejs.org) 22.18 以上。在 clone 下來的資料夾裡：

```sh
npm start                    # 下面三步一次做完
npm run crawl                # 抓網站，存成 gen/dictionary.json
npm run build                # 做成辭典檔
npm run install-dictionary   # 裝到 ~/Library/Dictionaries

npm test
npm run typecheck
```

抓網站時一頁 1000 筆，每頁之間停 1 秒，不給人家添麻煩。筆數和網站說的不一樣、或網站又改版時會直接報錯，不會默默做出一本缺頁的辭典。

| 檔案 | 做什麼 |
|---|---|
| `install.sh` | 給一般使用者的一鍵安裝 |
| `src/crawl.ts`、`src/site.ts` | 從網站抓整部辭典，存成 `gen/dictionary.json` |
| `src/gaiji.ts` | 把造字換成真的字 |
| `src/layout.ts` | 把擠在一起的內文重新分段 |
| `src/dictionary-xml.ts` | 轉成 Apple 辭典格式的 XML |
| `src/toolkit.ts` | 下載 Apple 的辭典製作工具（Dictionary Development Kit），核對 SHA-256 |
| `src/build.ts` | 用 Apple 的工具做出 `gen/佛教哲學大辭典.dictionary` |
| `src/install.ts` | 安裝 |
| `dictionary/` | 辭典的基本資料和樣式 |

### 辭典製作工具從哪裡來

第一次執行 `npm run build` 時，會從 [nanoskript/dictionary-development-kit](https://github.com/nanoskript/dictionary-development-kit) 下載 Additional Tools for Xcode 14.1 裡的 Dictionary Development Kit，放到 `gen/`。Apple 官方的下載要登入，腳本沒辦法直接抓。

想用官方下載的，到 [Apple 的下載頁](https://developer.apple.com/download/all/)找 Additional Tools for Xcode，把裡面的 `Dictionary Development Kit` 資料夾放到 `gen/`，就不會再去抓。

## 授權

- **程式碼**：[MIT 授權](LICENSE)。
- **辭典內容**：版權屬於創價學會，不在 MIT 範圍內。這個 repo 不含辭典內容。
- **Apple 的辭典製作工具**：版權屬於 Apple，不在 MIT 範圍內，這個 repo 也不含。使用時請遵守 [Apple 的條款](https://www.apple.com/legal/sla/docs/xcode.pdf)。
