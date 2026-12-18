import { mkdirSync, writeFileSync } from "node:fs";
import { ABOUT_HTML, definitionHtml, inlineStyle, loadEntries } from "./entry.ts";
import { DICTIONARY_NAME, STARDICT_DIR, STARDICT_FILES } from "./paths.ts";
import { stardict } from "./stardict.ts";

const style = inlineStyle();
const entries = loadEntries();
const records = entries.map((entry) => ({ key: entry.term, html: style + definitionHtml(entry).join("") }));
const { ifo, idx, dictDz } = stardict({ bookname: DICTIONARY_NAME, description: ABOUT_HTML.join("") }, records);

mkdirSync(STARDICT_DIR, { recursive: true });
writeFileSync(`${STARDICT_FILES}.ifo`, ifo);
writeFileSync(`${STARDICT_FILES}.idx`, idx);
writeFileSync(`${STARDICT_FILES}.dict.dz`, dictDz);
console.log(`做好了：${STARDICT_DIR}（${entries.length} 個詞條）`);
