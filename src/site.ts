import { type HTMLElement, parse } from "node-html-parser";

export const DICTIONARY_PAGE = "https://cht.sgilibrary.org/dictionary/";
const ENTRIES_PER_PAGE = 1000;

export type SiteEntry = { term: string; text: string };
export type ListPage = { total: number; page: number; totalPages: number; entries: SiteEntry[] };

/** 關鍵字留空，網站就會列出整部辭典。 */
export const listPageUrl = (page: number) => `${DICTIONARY_PAGE}?pageNum=${ENTRIES_PER_PAGE}&subject=&p=${page}`;

const textOf = (element: HTMLElement | null) => element?.text.trim() ?? "";

export function parseListPage(html: string): ListPage {
  const root = parse(html);
  const pageInput = root.querySelector('input[name="p"]');
  const total = textOf(root.querySelector(".resulttxt")).match(/(\d+)\s*筆/)?.[1];
  const page = pageInput?.getAttribute("value");
  const totalPages = pageInput?.getAttribute("max");
  if (!total || !page || !totalPages) throw new Error("找不到總筆數或頁碼，網站可能又改版了");

  const entries = root.querySelectorAll(".resultsec .oneset").map((block) => ({
    term: textOf(block.querySelector(".maint")),
    text: textOf(block.querySelector(".resultcon")),
  }));
  return { total: Number(total), page: Number(page), totalPages: Number(totalPages), entries };
}

export type FetchPage = (page: number) => Promise<string>;

export async function crawlDictionary(
  fetchPage: FetchPage,
  onProgress: (done: number, total: number) => void = () => {},
): Promise<SiteEntry[]> {
  const entries: SiteEntry[] = [];
  for (let page = 1, totalPages = 1; page <= totalPages; page++) {
    const listPage = parseListPage(await fetchPage(page));
    if (listPage.page !== page) throw new Error(`要第 ${page} 頁，網站卻給第 ${listPage.page} 頁`);
    const blank = listPage.entries.find(({ term, text }) => !term || !text);
    if (blank) throw new Error(`第 ${page} 頁有空白的詞條：${JSON.stringify(blank)}`);

    entries.push(...listPage.entries);
    totalPages = listPage.totalPages;
    onProgress(entries.length, listPage.total);
    if (page === totalPages && entries.length !== listPage.total) {
      throw new Error(`網站說有 ${listPage.total} 筆，只抓到 ${entries.length} 筆`);
    }
  }
  return entries;
}
