import { execFileSync } from "node:child_process";
import { cpSync, existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { dictionaryXml, toEntry, withoutDuplicates } from "./dictionary-xml.ts";
import { BUILD_DICT_SCRIPT, BUILD_DIR, CRAWLED_JSON, DICTIONARY_BUNDLE, DICTIONARY_NAME, TEMPLATE_DIR } from "./paths.ts";
import type { SiteEntry } from "./site.ts";

if (!existsSync(CRAWLED_JSON)) throw new Error("還沒有辭典資料，請先執行 npm run crawl");
const crawled: SiteEntry[] = JSON.parse(readFileSync(CRAWLED_JSON, "utf8"));
const entries = withoutDuplicates(crawled).map(toEntry);

rmSync(BUILD_DIR, { recursive: true, force: true });
cpSync(TEMPLATE_DIR, BUILD_DIR, { recursive: true });
writeFileSync(join(BUILD_DIR, "dictionary.xml"), dictionaryXml(entries));

const run = (command: string, args: string[]) =>
  execFileSync(command, args, {
    cwd: BUILD_DIR,
    env: { ...process.env, DICT_DEV_KIT_OBJ_DIR: "objects" },
    stdio: "inherit",
  });
run("xmllint", ["--noout", "dictionary.xml"]);
run(BUILD_DICT_SCRIPT, ["-v", "10.6", DICTIONARY_NAME, "dictionary.xml", "style.css", "Info.plist"]);

rmSync(DICTIONARY_BUNDLE, { recursive: true, force: true });
renameSync(join(BUILD_DIR, "objects", `${DICTIONARY_NAME}.dictionary`), DICTIONARY_BUNDLE);
console.log(`做好了：${DICTIONARY_BUNDLE}（${entries.length} 個詞條）`);
