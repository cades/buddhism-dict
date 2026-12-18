import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { restoreGaiji } from "./gaiji.ts";
import { type Paragraph, splitParagraphs } from "./layout.ts";
import { CRAWLED_JSON, TEMPLATE_DIR } from "./paths.ts";
import { DICTIONARY_PAGE, type SiteEntry } from "./site.ts";

export type Entry = { term: string; pronunciation: string | null; paragraphs: Paragraph[] };

export function toEntry({ term, text }: SiteEntry): Entry {
  const [, pronunciation, definition] = text.match(/^\[([^\]]*)\](.*)$/s) ?? [null, null, text];
  return {
    term: restoreGaiji(term),
    pronunciation,
    paragraphs: splitParagraphs(restoreGaiji(definition)),
  };
}

/** 網站有些詞條整筆重複；同一個詞有兩種解釋的要都留著。 */
export const withoutDuplicates = (entries: SiteEntry[]) => [
  ...new Map(entries.map((entry) => [JSON.stringify([entry.term, entry.text]), entry])).values(),
];

export function loadEntries(): Entry[] {
  if (!existsSync(CRAWLED_JSON)) throw new Error("還沒有辭典資料，請先執行 npm run crawl");
  const crawled: SiteEntry[] = JSON.parse(readFileSync(CRAWLED_JSON, "utf8"));
  return withoutDuplicates(crawled).map(toEntry);
}

const XML_ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
export const escapeXml = (text: string) => text.replace(/[&<>"]/g, (character) => XML_ESCAPES[character]);

export const definitionHtml = ({ pronunciation, paragraphs }: Entry) => [
  ...(pronunciation ? [`<p class="pronunciation">${escapeXml(pronunciation)}</p>`] : []),
  ...paragraphs.map(({ kind, text }) => `<p class="${kind}">${escapeXml(text)}</p>`),
];

export const entryHtml = (entry: Entry) => [`<h1>${escapeXml(entry.term)}</h1>`, ...definitionHtml(entry)];

/** 辭典 App 多半不讀外部 CSS，所以把樣式塞進每一筆詞條。 */
export function inlineStyle(extraCss = ""): string {
  const css = readFileSync(join(TEMPLATE_DIR, "style.css"), "utf8")
    .replace(/@(charset|namespace)[^;]*;/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return `<style>${css}${extraCss}</style>`;
}

export const ABOUT_HTML = [
  `<p>資料來源：<a href="${DICTIONARY_PAGE}">創價學會御書檢索網</a>。內容版權屬於創價學會，僅供個人學習。</p>`,
  "<p>「〓」代表網站上無法顯示、也無法確定是哪個字的造字。引用前請核對原網站。</p>",
];
