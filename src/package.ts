import { execFileSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { DICTIONARY_BUNDLE, RELEASE_ZIP } from "./paths.ts";

if (!existsSync(DICTIONARY_BUNDLE)) throw new Error("還沒有做好的辭典，請先執行 npm run build");

rmSync(RELEASE_ZIP, { force: true });
execFileSync("ditto", ["-c", "-k", "--norsrc", "--keepParent", DICTIONARY_BUNDLE, RELEASE_ZIP]);
console.log(`打包好了：${RELEASE_ZIP}`);
