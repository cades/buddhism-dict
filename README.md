<h1 align="center">佛教哲學大辭典 離線辭典</h1>

<p align="center">
  <b>在 Mac 上選取一個詞，就能查<a href="https://cht.sgilibrary.org/dictionary/">佛教哲學大辭典</a></b><br>
  也能做成 iPhone、Kobo 和其他辭典 App 用的字典檔，非官方
</p>

<p align="center">
  <img src="https://img.shields.io/badge/%E8%A9%9E%E6%A2%9D-17293-c2386b?style=for-the-badge&labelColor=12142b" alt="17293 個詞條">
  <img src="https://img.shields.io/badge/%E6%94%AF%E6%8F%B4-Mac%E3%83%BBiPhone%E3%83%BBKobo-2ec4b6?style=for-the-badge&labelColor=12142b" alt="支援 Mac、iPhone、Kobo">
  <img src="https://img.shields.io/badge/%E5%AE%89%E8%A3%9D-%E4%B8%80%E8%A1%8C%E6%8C%87%E4%BB%A4-ff7a45?style=for-the-badge&labelColor=12142b" alt="一行指令安裝">
  <img src="https://img.shields.io/github/license/cades/buddhism-dict?style=for-the-badge&label=%E6%8E%88%E6%AC%8A&color=7a2e7e&labelColor=12142b" alt="授權">
</p>

<p align="center">
  <img src="docs/demo.svg" alt="示範：在筆記裡選取異體同心、十界，按查詢，跳出佛教哲學大辭典的解釋" width="774">
</p>

## 可以做什麼

| 特色 | 內容 |
| --- | --- |
| **選了就查** | 在 Safari、備忘錄這類 App 選取一個詞，按右鍵選「查詢」 |
| **離線可用** | 整部辭典都裝在你的 Mac 裡 |
| **長文分段** | 網站把原書的換行壓掉了，這裡照編號、出處等痕跡重新分段，一個字都沒有增減 |
| **補回缺字** | 網站有約兩千處用了出版社自己造的字，一般電腦看不到，這裡大多換成真的字 |
| **iPhone 也能查** | 做成 MDX 檔，放進 MDict 這類辭典 App 離線查 |
| **其他辭典 App** | 做成 StarDict 檔，給 GoldenDict、KOReader 這類 App 用 |
| **Kobo 也能查** | 做成 Kobo 的自訂字典，看書時長按或拖選就能查 |

## 安裝

打開「終端機」，貼上這一行，大約 1 分鐘：

```sh
curl -fsSL https://raw.githubusercontent.com/cades/buddhism-dict/master/install.sh | bash
```

裝好後重新打開「辭典」App，到「設定」勾選「佛教哲學大辭典」。

不用先裝任何東西。它會從網站抓整部辭典、做成辭典檔、裝到 `~/Library/Dictionaries`；沒有 Node.js 的話會暫時下載一份，用完就刪。想先看它做了什麼，打開 [`install.sh`](install.sh)。

要移除，刪掉 `~/Library/Dictionaries/佛教哲學大辭典.dictionary` 就好。

## 放到 iPhone

iPhone 內建的「查詢」不能加自己的辭典，所以改做成 MDX 檔，給讀得了 MDX 的辭典 App 用，例如 [MDict](https://apps.apple.com/app/id389083586)、[aDict](https://apps.apple.com/app/id1483402597)。

在 Mac 的「終端機」貼上這一行：

```sh
curl -fsSL https://raw.githubusercontent.com/cades/buddhism-dict/master/install.sh | bash -s -- --mdx
```

做好的 `佛教哲學大辭典.mdx` 會放在「下載項目」。用 AirDrop 傳到 iPhone，再照那個 App 的說明匯入。

## 放到其他辭典 App（StarDict）

StarDict 是很多辭典 App 都讀得了的格式，例如電腦上的 [GoldenDict](https://github.com/xiaoyifang/goldendict-ng)、電子書閱讀器上的 [KOReader](https://koreader.rocks)，手機上也有不少。

在 Mac 的「終端機」貼上這一行：

```sh
curl -fsSL https://raw.githubusercontent.com/cades/buddhism-dict/master/install.sh | bash -s -- --stardict
```

做好的 `佛教哲學大辭典-StarDict.zip` 會放在「下載項目」，裡面是 `buddhism-dict.ifo`、`.idx`、`.dict.dz` 三個檔。能匯入 zip 的 App 直接匯入；要放資料夾的 App，把三個檔放進同一個資料夾。

## 放到 Kobo

Kobo 韌體 4.24 以後可以加自己的字典，不用改機。

在 Mac 的「終端機」貼上這一行：

```sh
curl -fsSL https://raw.githubusercontent.com/cades/buddhism-dict/master/install.sh | bash -s -- --kobo
```

做好的 `dicthtml-佛教哲學大辭典.zip` 會放在「下載項目」。接著：

1. 用 USB 線把 Kobo 接上 Mac。
2. 在 Finder 打開 KOBOeReader，按 Command-Shift-. 顯示隱藏資料夾。
3. 把 `dicthtml-佛教哲學大辭典.zip` 放進 `.kobo/custom-dict`，沒有這個資料夾就自己建一個。
4. 退出 Kobo，不用重開機。看書時長按一個字，在查詢視窗的字典清單選「dicthtml-佛教哲學大辭典.zip」。

| 要查的 | 怎麼按 |
| --- | --- |
| 一個字 | 長按那個字 |
| 兩個字以上的詞 | 手指按住第一個字，一口氣拖到最後一個字再放開 |

先選一個字、再把選取範圍拉長，Kobo 不會查。

Kobo 版要用 Go 編譯字典製作工具，沒有 Go 的話會暫時下載一份，用完就刪。

## 限制

- 有些長文沒有留下分段的痕跡，還是一整段。
- 還有約 30 處缺字推不出來，顯示成「〓」。
- 內容完全一樣的詞條只留一個。同一個詞有兩種解釋的，兩個都保留。
- 網站改版就可能抓不到。筆數和網站說的不一樣時會直接報錯，不會做出缺頁的辭典。
- iPhone 上要打開辭典 App 才能查，不能像 Mac 一樣選了就查。目前只在 MDict 上測過。
- StarDict 檔還沒在 App 上測過，只用程式讀回來核對過。
- Kobo 版只在 Libra 2（韌體 4.38）上測過。放進去後清單上沒出現的話，接上電腦看檔案還在不在，不在就再複製一次。
- 只在 Apple 晶片的 Mac 上測過。

## 授權與版權

- **程式碼**：[MIT 授權](LICENSE)。
- **辭典內容**：版權屬於創價學會，不在 MIT 範圍內。這個 repo 不含辭典內容，只有示範圖引用了幾行。
- **Apple 的辭典製作工具**：版權屬於 Apple，這個 repo 不含，使用時請遵守 [Apple 的條款](https://www.apple.com/legal/sla/docs/xcode.pdf)。
- **Kobo 字典製作工具 dictutil**：版權屬於 Patrick Gaskin，[MIT 授權](https://github.com/pgaskin/dictutil/blob/master/LICENSE.md)。這個 repo 不含，做 Kobo 字典時才下載原始碼編譯。
- **只供個人學習**：不提供做好的辭典檔。請自己抓、自己用，不要把抓下來的內容或做好的辭典檔再散布出去。

這不是官方專案。網站怎麼說、這個專案怎麼配合，寫在 [COPYRIGHT.md](COPYRIGHT.md)。

## 使用風險

- **不是官方工具**：這個工具不代表創價學會的立場。信仰和教學上的問題，以學會的指導為準。
- **內容可能和原書不同**：換回來的缺字是從前後文、拼音和佛典原文推出來的，不是官方資料，字形也可能和紙本不同，對照表在 [`src/gaiji.ts`](src/gaiji.ts)。分段是照痕跡重排的，也可能分錯。引用之前請對照原網站或紙本。
- **抓了自己用，責任自己負**：辭典是你的電腦自己去網站抓的。抓下來的內容和做好的辭典檔只能自己用，遵守網站的版權是你自己的責任。
- **Apple 的工具不是從 Apple 下載**：一行安裝會從第三方備份下載 Apple 的辭典製作工具，並核對 SHA-256，確認和固定的版本一模一樣。介意的話，照下面「開發」的說明改用 Apple 官方的版本。
- **Kobo 的工具改了一行才編得起來**：做 Kobo 字典時會下載 [dictutil](https://github.com/pgaskin/dictutil) 固定版本的原始碼，核對 SHA-256 後才編譯。它的 `go.sum` 把一個相依套件的雜湊記錯了，這裡換成 Go 官方校驗資料庫的值，其他相依套件照原樣驗證。詳見 [`src/dictgen.ts`](src/dictgen.ts)。
- **不提供保證**：程式依 [MIT 授權](LICENSE)「按現狀」提供，作者不負任何保證或責任。

## 開發

需要 Mac 和 Node.js 22.18 以上；做 Kobo 字典還要 Go。

```sh
npm start                    # 下面三步一次做完
npm run crawl                # 抓網站，存成 gen/dictionary.json
npm run build                # 做成辭典檔
npm run install-dictionary   # 裝到 ~/Library/Dictionaries

npm run mdx                  # 抓網站，做成 iPhone 用的 gen/佛教哲學大辭典.mdx
npm run build-mdx            # 已經抓過的話，只做 MDX
npm run stardict             # 抓網站，做成 gen/stardict/ 裡的 StarDict 檔
npm run build-stardict       # 已經抓過的話，只做 StarDict
npm run kobo                 # 抓網站，做成 Kobo 用的 gen/kobo/dicthtml-佛教哲學大辭典.zip
npm run build-kobo           # 已經抓過的話，只做 Kobo 字典

npm test
npm run typecheck
```

| 檔案 | 內容 |
| --- | --- |
| `install.sh` | 給一般使用者的一行安裝 |
| `src/crawl.ts`、`src/site.ts` | 抓整部辭典，一頁 1000 筆，每頁之間停 1 秒 |
| `src/gaiji.ts` | 把造字換成真的字 |
| `src/layout.ts` | 重新分段 |
| `src/entry.ts` | 整理詞條：去掉重複、補缺字、分段 |
| `src/dictionary-xml.ts` | 轉成 Apple 辭典格式的 XML |
| `src/mdx.ts`、`src/build-mdx.ts` | 做成 MDX 檔 |
| `src/stardict.ts`、`src/build-stardict.ts` | 做成 StarDict 檔 |
| `src/dictfile.ts`、`src/dictgen.ts`、`src/build-kobo.ts` | 做成 Kobo 字典：寫成 dictfile，再用 dictgen 轉檔 |
| `src/toolkit.ts` | 下載 Apple 的辭典製作工具，核對 SHA-256 |
| `src/build.ts`、`src/install.ts` | 做成辭典檔、安裝 |
| `dictionary/` | 辭典的基本資料和樣式 |

Apple 的辭典製作工具（Dictionary Development Kit）官方下載要登入，所以第一次 `npm run build` 會從 [nanoskript/dictionary-development-kit](https://github.com/nanoskript/dictionary-development-kit) 下載 Xcode 14.1 的版本。想用官方的，到 [Apple 的下載頁](https://developer.apple.com/download/all/)找 Additional Tools for Xcode，把裡面的 `Dictionary Development Kit` 資料夾放到 `gen/`，就不會再去抓。
