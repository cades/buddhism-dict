import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import { BUILD_DICT_SCRIPT, TOOLKIT_DIR } from "./paths.ts";

const COMMIT = "d4127fd9cc133b081120dec18fb7fb195c74392d";
const ARCHIVE_URL = `https://codeload.github.com/nanoskript/dictionary-development-kit/tar.gz/${COMMIT}`;
const CHECKSUMS = join(import.meta.dirname, "toolkit.sha256");
const UNVERIFIED_DIR = `${TOOLKIT_DIR}.unverified`;

const MANUAL_INSTALL = `也可以自己到 https://developer.apple.com/download/all/ 下載 Additional Tools for Xcode，
把裡面的 Dictionary Development Kit 資料夾放到 ${TOOLKIT_DIR}`;

export async function installToolkit(): Promise<void> {
  if (existsSync(BUILD_DICT_SCRIPT)) return;

  console.log("下載 Apple 的辭典製作工具");
  const response = await fetch(ARCHIVE_URL);
  if (!response.ok) throw new Error(`抓不到辭典製作工具（HTTP ${response.status}）。${MANUAL_INSTALL}`);
  const archive = Buffer.from(await response.arrayBuffer());

  rmSync(UNVERIFIED_DIR, { recursive: true, force: true });
  mkdirSync(UNVERIFIED_DIR, { recursive: true });
  execFileSync("tar", ["-xz", "-C", UNVERIFIED_DIR, "--strip-components", "1"], { input: archive });
  verifyChecksums();

  rmSync(TOOLKIT_DIR, { recursive: true, force: true });
  renameSync(UNVERIFIED_DIR, TOOLKIT_DIR);
}

function verifyChecksums(): void {
  try {
    execFileSync("shasum", ["-a", "256", "--check", "--quiet", CHECKSUMS], { cwd: UNVERIFIED_DIR, stdio: "inherit" });
  } catch {
    rmSync(UNVERIFIED_DIR, { recursive: true, force: true });
    throw new Error(`下載到的辭典製作工具和預期的不一樣，已經刪掉。${MANUAL_INSTALL}`);
  }
}
