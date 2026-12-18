import { join } from "node:path";

export const DICTIONARY_NAME = "佛教哲學大辭典";

const ROOT = join(import.meta.dirname, "..");
const GENERATED_DIR = join(ROOT, "gen");

export const TEMPLATE_DIR = join(ROOT, "dictionary");
export const TOOLKIT_DIR = join(GENERATED_DIR, "Dictionary Development Kit");
export const BUILD_DICT_SCRIPT = join(TOOLKIT_DIR, "bin", "build_dict.sh");
export const CRAWLED_JSON = join(GENERATED_DIR, "dictionary.json");
export const BUILD_DIR = join(GENERATED_DIR, "build");
export const DICTIONARY_BUNDLE = join(GENERATED_DIR, `${DICTIONARY_NAME}.dictionary`);
export const MDX_FILE = join(GENERATED_DIR, `${DICTIONARY_NAME}.mdx`);
export const STARDICT_DIR = join(GENERATED_DIR, "stardict");
/** 檔名用英文，壓成 zip 傳到手機時才不會因為編碼變成亂碼；App 顯示的名字寫在 .ifo 裡。 */
export const STARDICT_FILES = join(STARDICT_DIR, "buddhism-dict");
