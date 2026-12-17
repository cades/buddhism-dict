import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import { DICTIONARY_BUNDLE } from "./paths.ts";

if (!existsSync(DICTIONARY_BUNDLE)) throw new Error("還沒有做好的辭典，請先執行 npm run build");

const dictionariesFolder = process.argv[2] ?? join(homedir(), "Library", "Dictionaries");
const installed = join(dictionariesFolder, basename(DICTIONARY_BUNDLE));
mkdirSync(dictionariesFolder, { recursive: true });
rmSync(installed, { recursive: true, force: true });
cpSync(DICTIONARY_BUNDLE, installed, { recursive: true });
console.log(`裝好了：${installed}
打開「辭典」App，到「設定」勾選「佛教哲學大辭典」就能用。`);
