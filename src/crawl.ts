import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { CRAWLED_JSON } from "./paths.ts";
import { crawlDictionary, listPageUrl } from "./site.ts";

const PAUSE_MS = 1_000;
const TIMEOUT_MS = 60_000;
const MAX_ATTEMPTS = 3;

async function fetchPolitely(page: number): Promise<string> {
  for (let attempt = 1; ; attempt++) {
    await sleep(PAUSE_MS * attempt);
    try {
      const response = await fetch(listPageUrl(page), {
        headers: { "user-agent": "dictionary-crawler (personal study use)", accept: "text/html" },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.text();
    } catch (error) {
      if (attempt === MAX_ATTEMPTS) throw new Error(`第 ${page} 頁抓了 ${MAX_ATTEMPTS} 次都失敗`, { cause: error });
    }
  }
}

const entries = await crawlDictionary(fetchPolitely, (done, total) => console.log(`${done} / ${total}`));
await mkdir(dirname(CRAWLED_JSON), { recursive: true });
await writeFile(CRAWLED_JSON, JSON.stringify(entries, null, 1));
console.log(`抓完了：${CRAWLED_JSON}`);
