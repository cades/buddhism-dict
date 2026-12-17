import { restoreGaiji } from "./gaiji.ts";
import { type Paragraph, splitParagraphs } from "./layout.ts";
import { DICTIONARY_NAME } from "./paths.ts";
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

const XML_ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escapeXml = (text: string) => text.replace(/[&<>"]/g, (character) => XML_ESCAPES[character]);

function entryXml({ term, pronunciation, paragraphs }: Entry, index: number): string {
  const title = escapeXml(term);
  return [
    `<d:entry id="entry_${index + 1}" d:title="${title}">`,
    `<d:index d:value="${title}"/>`,
    `<h1>${title}</h1>`,
    ...(pronunciation ? [`<p class="pronunciation">${escapeXml(pronunciation)}</p>`] : []),
    ...paragraphs.map(({ kind, text }) => `<p class="${kind}">${escapeXml(text)}</p>`),
    "</d:entry>",
  ].join("\n");
}

const FRONT_MATTER = `<d:entry id="front_back_matter" d:title="${DICTIONARY_NAME}">
<h1>${DICTIONARY_NAME}</h1>
<p>資料來源：<a href="${DICTIONARY_PAGE}">創價學會御書檢索網</a>。內容版權屬於創價學會，僅供個人學習。</p>
<p>「〓」代表網站上無法顯示、也無法確定是哪個字的造字。引用前請核對原網站。</p>
</d:entry>`;

export const dictionaryXml = (entries: Entry[]) => `<?xml version="1.0" encoding="UTF-8"?>
<d:dictionary xmlns="http://www.w3.org/1999/xhtml" xmlns:d="http://www.apple.com/DTDs/DictionaryService-1.0.rng">
${[FRONT_MATTER, ...entries.map(entryXml)].join("\n")}
</d:dictionary>
`;
