import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DICTGEN } from "./paths.ts";

const COMMIT = "84f28bca4bdb452b86f01d5adf753d583d9dcd70";
const ARCHIVE_URL = `https://codeload.github.com/pgaskin/dictutil/tar.gz/${COMMIT}`;
const ARCHIVE_SHA256 = "da0ff3cb5360ffe6578f9b71dde8d4e977a038347a75b7f9671e251ead8c4e08";
const WORK_DIR = `${DICTGEN}-build`;
const SOURCE_DIR = join(WORK_DIR, "source");

/** 這個版本的 go.sum 把 wazero v1.10.0 的雜湊記錯了，照原樣編不起來；換成 Go 官方校驗資料庫 sum.golang.org 的值。 */
const WRONG_WAZERO_SUM = "h1:CUUKZKCElZiUZWFlObThcXurhEOrUDVDX/uW7frK964=";
const WAZERO_SUM = "h1:CXP3zneLDl6J4Zy8N/J+d5JsWKfrjE6GtvVK1fpnDlk=";

const NEED_GO = "做 Kobo 字典要先裝 Go（https://go.dev/dl/）。用 install.sh --kobo 的話會自動暫時下載一份。";

/** Kobo 字典的索引格式很複雜，交給 pgaskin/dictutil 的 dictgen 做；它沒有 Apple 晶片的版本，所以從原始碼編。 */
export async function installDictgen(): Promise<void> {
  if (existsSync(DICTGEN)) return;
  try {
    execFileSync("go", ["version"], { stdio: "ignore" });
  } catch {
    throw new Error(NEED_GO);
  }

  console.log("下載 dictutil 的原始碼，編譯 Kobo 字典製作工具 dictgen");
  const response = await fetch(ARCHIVE_URL);
  if (!response.ok) throw new Error(`抓不到 dictutil 的原始碼（HTTP ${response.status}）`);
  const archive = Buffer.from(await response.arrayBuffer());
  if (createHash("sha256").update(archive).digest("hex") !== ARCHIVE_SHA256) {
    throw new Error("下載到的 dictutil 原始碼和預期的不一樣，沒有編譯");
  }

  rmSync(WORK_DIR, { recursive: true, force: true });
  mkdirSync(SOURCE_DIR, { recursive: true });
  try {
    execFileSync("tar", ["-xz", "-C", SOURCE_DIR, "--strip-components", "1"], { input: archive });
    const goSum = join(SOURCE_DIR, "go.sum");
    writeFileSync(goSum, readFileSync(goSum, "utf8").replace(WRONG_WAZERO_SUM, WAZERO_SUM));
    execFileSync("go", ["build", "-trimpath", "-o", DICTGEN, "./cmd/dictgen"], {
      cwd: SOURCE_DIR,
      stdio: "inherit",
      env: { ...process.env, GOMODCACHE: join(WORK_DIR, "mod"), GOCACHE: join(WORK_DIR, "cache"), GOFLAGS: "-modcacherw" },
    });
  } finally {
    rmSync(WORK_DIR, { recursive: true, force: true });
  }
}
