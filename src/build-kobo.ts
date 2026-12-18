import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dictfile } from "./dictfile.ts";
import { installDictgen } from "./dictgen.ts";
import { ABOUT_HTML, definitionHtml, inlineStyle, loadEntries } from "./entry.ts";
import { DICTGEN, DICTIONARY_NAME, KOBO_DICTFILE, KOBO_DICTIONARY, KOBO_DIR } from "./paths.ts";

await installDictgen();

/** Kobo 查詢視窗預設的字型缺很多繁體字（例如「查」「啟」），要指定內建的文鼎 UD 晶熙黑體。 */
const style = inlineStyle(" p { font-family: 'AR UDJingxihei'; }");
const entries = loadEntries();
const records = [
  { key: DICTIONARY_NAME, html: style + ABOUT_HTML.join("") },
  ...entries.map((entry) => ({ key: entry.term, html: style + definitionHtml(entry).join("") })),
];

mkdirSync(KOBO_DIR, { recursive: true });
writeFileSync(KOBO_DICTFILE, dictfile(records));
execFileSync(DICTGEN, ["--output", KOBO_DICTIONARY, "--image-method", "remove", KOBO_DICTFILE], { stdio: "inherit" });
console.log(`做好了：${KOBO_DICTIONARY}（${entries.length} 個詞條）`);
