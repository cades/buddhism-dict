import { writeFileSync } from "node:fs";
import { ABOUT_HTML, entryHtml, inlineStyle, loadEntries } from "./entry.ts";
import { mdx } from "./mdx.ts";
import { DICTIONARY_NAME, MDX_FILE } from "./paths.ts";

const style = inlineStyle();
const entries = loadEntries();
const records = entries.map((entry) => ({ key: entry.term, html: style + entryHtml(entry).join("") }));

writeFileSync(MDX_FILE, mdx({ title: DICTIONARY_NAME, description: ABOUT_HTML.join("") }, records));
console.log(`做好了：${MDX_FILE}（${entries.length} 個詞條）`);
