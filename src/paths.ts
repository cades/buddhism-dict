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
export const DICTGEN = join(GENERATED_DIR, "dictgen");
export const KOBO_DIR = join(GENERATED_DIR, "kobo");
export const KOBO_DICTFILE = join(KOBO_DIR, "buddhism-dict.df");
/** Kobo 的字典清單直接顯示檔名，所以用辭典的名字；zh 開頭的語言代碼在韌體 4.38 上會被 Kobo 刪掉。 */
export const KOBO_DICTIONARY = join(KOBO_DIR, `dicthtml-${DICTIONARY_NAME}.zip`);
