# 版權與使用範圍

## 這不是官方專案

這個專案不是創價學會或台灣創價學會製作的，也沒有經過他們認可。它只是一個工具，讓你把[創價學會御書檢索網](https://cht.sgilibrary.org/dictionary/)上的佛教哲學大辭典，裝進自己 Mac 的「辭典」App，或做成 MDX、StarDict、Kobo 字典檔，放進自己的手機、電腦或 Kobo 裡查。

## 各部分的版權和授權

| 東西 | 版權 | 授權 |
|---|---|---|
| 這個 repo 的程式碼、測試、文件 | cades | [MIT](LICENSE) |
| 佛教哲學大辭典的內容 | 創價學會 | **不在 MIT 範圍內** |
| Apple 的辭典製作工具（Dictionary Development Kit） | Apple | **不在 MIT 範圍內**，依 [Apple 的條款](https://www.apple.com/legal/sla/docs/xcode.pdf) |
| Kobo 字典製作工具 [dictutil](https://github.com/pgaskin/dictutil) | Patrick Gaskin | [MIT](https://github.com/pgaskin/dictutil/blob/master/LICENSE.md)（它自己的授權） |

這個 repo **不含辭典內容**：

- `test/` 裡的詞條是照網站結構手寫的，內文都是編的假字。
- 抓下來的內容和做好的辭典檔放在 `gen/`，已經寫進 `.gitignore`，不會被 commit。
- 不提供做好的辭典檔、抓好的資料或任何匯出檔。

唯一的例外是示範圖 [`docs/demo.svg`](docs/demo.svg)，引用了「異體同心」「十界」兩個詞條的開頭幾行，用來示範查詢的樣子。

Apple 的工具也不放在 repo 裡（2026-12 以前的舊版有放，已經拿掉）。第一次 build 時才下載，詳見 [README](README.md#開發)。dictutil 也一樣，做 Kobo 字典時才下載原始碼編譯。

## 網站怎麼說

- cht.sgilibrary.org 每頁頁尾寫「版權所有 © 創價學會」，沒有找到使用條款頁。
- 它的 `robots.txt` 沒有擋任何路徑（2026-12 查閱）。

創價學會其他網站的[使用條款](https://www.sokaglobal.org/cht/terms-of-use.html)這樣寫（2026-12 查閱）：

> 本網站上的資訊僅供個人學習之用途。
>
> 學會允許您為僅限於個人及非商業之用途，訪問及瀏覽本網站，並從本網站下載和複製資訊及材料（統稱「材料」），但您無權將其出售或再分配，或從中彙編或製作衍生作品……

這份條款不是寫給御書檢索網的，但看得出學會的立場，這個專案照它來做。

## 這個專案怎麼配合

學會允許「個人、非商業」的瀏覽、下載和複製，不允許出售、再分配、彙編和衍生作品。所以：

- **只給個人學習用**。不提供做好的辭典檔，每個人在自己的 Mac 上自己抓、自己做。
- **不再分配**。抓下來的內容只存在你自己的電腦（`gen/`、`~/Library/Dictionaries` 或「下載項目」），程式沒有上傳或分享的功能。
- **標明出處**。Mac 辭典檔的前言頁、MDX 和 StarDict 檔的說明、Kobo 字典裡的「佛教哲學大辭典」詞條都寫著「資料來源：創價學會御書檢索網。內容版權屬於創價學會，僅供個人學習。」
- **不改內容**。重新分段只加換行，一個字都沒有增減。造字換成真的字，是為了讓一般電腦看得到，對照表公開在 [`src/gaiji.ts`](src/gaiji.ts)。
- **對網站有禮貌**。整部辭典分 18 次請求抓完，一次只發一個，每次之前至少停 1 秒，User-Agent 寫明是個人學習用。

把整部辭典抓下來、換成另一種格式來讀，算不算條款裡的「彙編」或「衍生作品」，有灰色地帶。本專案的判斷是：這等同個人下載後換個方式閱讀，而且不對外提供。這不是法律意見。

## 使用的人要注意

- 不要把做好的辭典檔（`佛教哲學大辭典.dictionary`、`佛教哲學大辭典.mdx`、`佛教哲學大辭典-StarDict.zip` 和裡面的 `buddhism-dict.*`、Kobo 用的 `dicthtml-佛教哲學大辭典.zip`）或抓下來的 `gen/dictionary.json` 分享給別人、放上網路，或拿去賣。
- 不要把辭典內容大量轉貼、重新發布，或用在商業用途。
- 引用時以原網站或紙本為準，並附上出處。
- 使用 Apple 的辭典製作工具時，請遵守 Apple 的條款。

## 權利人如果有意見

如果創價學會、台灣創價學會或相關權利人希望這個專案調整做法或下架，請在這個 repo [開 issue](https://github.com/cades/buddhism-dict/issues)，我們會配合處理。
