import assert from "node:assert/strict";
import { test } from "node:test";
import { crawlDictionary, parseListPage, type SiteEntry } from "../src/site.ts";

const entryHtml = ({ term, text }: SiteEntry) => `
  <div class="oneset">
    <div class="resulttbox"><div class="resultt">
      <div class="numt">1</div>
      <div class="maint" style="color: #75b243;">${term}</div>
    </div></div>
    <div class="resultcon">${text}</div>
  </div>`;

const listHtml = (entries: SiteEntry[], { total = entries.length, page = 1, totalPages = 1 } = {}) => `
  <div class="contactsec"><div class="oneset"><div class="title">搜尋表單</div></div></div>
  <div class="resulttxt">書籍 <span>佛教哲學大辭典</span> 檢索結果共 <span>${total}筆</span> 資料</div>
  <form><input type="number" name="p" value="${page}" min="1" max="${totalPages}"/></form>
  <div class="resultsec">${entries.map(entryHtml).join("")}</div>`;

const first = { term: "某詞", text: "[mou3 ci2]　第一個解釋。" };
const second = { term: "另詞", text: "[ling4 ci2]　第二個解釋。" };

test("讀出詞條、總筆數和頁碼，不把搜尋表單當成詞條", () => {
  assert.deepEqual(parseListPage(listHtml([first, second], { total: 7, page: 2, totalPages: 4 })), {
    total: 7,
    page: 2,
    totalPages: 4,
    entries: [first, second],
  });
});

test("角括號裡的書名和段落換行都保留", () => {
  const [entry] = parseListPage(listHtml([{ term: "某詞", text: "[mou3]　見&lt;某經&gt;。\n第二段。" }])).entries;
  assert.equal(entry.text, "[mou3]　見<某經>。\n第二段。");
});

test("網站改版、找不到總筆數時要報錯", () => {
  assert.throws(() => parseListPage("<html><body>新版網站</body></html>"), /改版/);
});

test("一頁一頁抓到最後一頁", async () => {
  const pages = [
    listHtml([first], { total: 2, page: 1, totalPages: 2 }),
    listHtml([second], { total: 2, page: 2, totalPages: 2 }),
  ];
  assert.deepEqual(await crawlDictionary(async (page) => pages[page - 1]), [first, second]);
});

test("抓到的筆數和網站說的不一樣時要報錯", async () => {
  await assert.rejects(
    crawlDictionary(async () => listHtml([first], { total: 2 })),
    /有 2 筆，只抓到 1 筆/,
  );
});

test("網站偷偷給了別頁時要報錯", async () => {
  await assert.rejects(
    crawlDictionary(async () => listHtml([first], { total: 2, page: 1, totalPages: 2 })),
    /要第 2 頁，網站卻給第 1 頁/,
  );
});

test("詞條內容是空的時要報錯", async () => {
  await assert.rejects(
    crawlDictionary(async () => listHtml([{ term: "某詞", text: "" }])),
    /空白的詞條/,
  );
});
