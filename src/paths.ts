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
