import { ABOUT_HTML, type Entry, entryHtml, escapeXml } from "./entry.ts";
import { DICTIONARY_NAME } from "./paths.ts";

function entryXml(entry: Entry, index: number): string {
  const title = escapeXml(entry.term);
  return [
    `<d:entry id="entry_${index + 1}" d:title="${title}">`,
    `<d:index d:value="${title}"/>`,
    ...entryHtml(entry),
    "</d:entry>",
  ].join("\n");
}

const FRONT_MATTER = [
  `<d:entry id="front_back_matter" d:title="${DICTIONARY_NAME}">`,
  `<h1>${DICTIONARY_NAME}</h1>`,
  ...ABOUT_HTML,
  "</d:entry>",
].join("\n");

export const dictionaryXml = (entries: Entry[]) => `<?xml version="1.0" encoding="UTF-8"?>
<d:dictionary xmlns="http://www.w3.org/1999/xhtml" xmlns:d="http://www.apple.com/DTDs/DictionaryService-1.0.rng">
${[FRONT_MATTER, ...entries.map(entryXml)].join("\n")}
</d:dictionary>
`;
