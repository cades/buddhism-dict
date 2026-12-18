import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ABOUT_HTML, entryHtml, loadEntries } from "./entry.ts";
import { mdx } from "./mdx.ts";
import { DICTIONARY_NAME, MDX_FILE, TEMPLATE_DIR } from "./paths.ts";

const css = readFileSync(join(TEMPLATE_DIR, "style.css"), "utf8")
  .replace(/@(charset|namespace)[^;]*;/g, "")
  .replace(/\s+/g, " ")
  .trim();
const style = `<style>${css}</style>`;

const entries = loadEntries();
const records = entries.map((entry) => ({ key: entry.term, html: style + entryHtml(entry).join("") }));

writeFileSync(MDX_FILE, mdx({ title: DICTIONARY_NAME, description: ABOUT_HTML.join("") }, records));
console.log(`做好了：${MDX_FILE}（${entries.length} 個詞條）`);
