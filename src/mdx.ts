import { deflateSync } from "node:zlib";
import { escapeXml } from "./entry.ts";

export type MdxRecord = { key: string; html: string };
export type MdxInfo = { title: string; description: string };

/** 每一塊壓縮前的大小上限；一筆記錄不會被切到兩塊。 */
export const BLOCK_SIZE = 64 * 1024;

const ZLIB_BLOCK = Buffer.from([2, 0, 0, 0]);
const NUL = Buffer.from([0]);

export function adler32(data: Uint8Array): number {
  let a = 1;
  let b = 0;
  for (let start = 0; start < data.length; start += 5552) {
    for (const byte of data.subarray(start, start + 5552)) {
      a += byte;
      b += a;
    }
    a %= 65521;
    b %= 65521;
  }
  return b * 65536 + a;
}

function uint64(...numbers: number[]): Buffer {
  const buffer = Buffer.alloc(8 * numbers.length);
  numbers.forEach((number, index) => buffer.writeBigUInt64BE(BigInt(number), 8 * index));
  return buffer;
}

function uint(bytes: 2 | 4, number: number, endian: "BE" | "LE" = "BE"): Buffer {
  const buffer = Buffer.alloc(bytes);
  if (endian === "BE") buffer.writeUIntBE(number, 0, bytes);
  else buffer.writeUIntLE(number, 0, bytes);
  return buffer;
}

const compressBlock = (data: Buffer) => Buffer.concat([ZLIB_BLOCK, uint(4, adler32(data)), deflateSync(data)]);

function splitIntoBlocks<T>(items: T[], sizeOf: (item: T) => number): T[][] {
  const blocks: T[][] = [];
  let size = 0;
  for (const item of items) {
    if (blocks.length === 0 || size + sizeOf(item) > BLOCK_SIZE) {
      blocks.push([]);
      size = 0;
    }
    blocks.at(-1)!.push(item);
    size += sizeOf(item);
  }
  return blocks;
}

type Item = { key: Buffer; record: Buffer; offset: number };

function header({ title, description }: MdxInfo): Buffer {
  const attributes = {
    GeneratedByEngineVersion: "2.0",
    RequiredEngineVersion: "2.0",
    Encrypted: "No",
    Encoding: "UTF-8",
    Format: "Html",
    Compact: "No",
    Compat: "No",
    KeyCaseSensitive: "No",
    StripKey: "No",
    Description: description,
    Title: title,
    DataSourceFormat: "106",
    StyleSheet: "",
  };
  const tag = Object.entries(attributes).map(([name, value]) => `${name}="${escapeXml(value)}"`);
  const bytes = Buffer.from(`<Dictionary ${tag.join(" ")}/>\r\n\0`, "utf16le");
  return Buffer.concat([uint(4, bytes.length), bytes, uint(4, adler32(bytes), "LE")]);
}

function keySection(items: Item[]): Buffer {
  const blocks = splitIntoBlocks(items, ({ key }) => 8 + key.length + 1);
  const keyBlocks = blocks.map((block) => {
    const data = Buffer.concat(block.flatMap(({ key, offset }) => [uint64(offset), key, NUL]));
    return { first: block[0].key, last: block.at(-1)!.key, count: block.length, data, compressed: compressBlock(data) };
  });
  const indexData = Buffer.concat(
    keyBlocks.flatMap(({ first, last, count, data, compressed }) => [
      uint64(count),
      uint(2, first.length),
      first,
      NUL,
      uint(2, last.length),
      last,
      NUL,
      uint64(compressed.length, data.length),
    ]),
  );
  const index = compressBlock(indexData);
  const blocksData = Buffer.concat(keyBlocks.map(({ compressed }) => compressed));
  const sizes = uint64(keyBlocks.length, items.length, indexData.length, index.length, blocksData.length);
  return Buffer.concat([sizes, uint(4, adler32(sizes)), index, blocksData]);
}

function recordSection(items: Item[]): Buffer {
  const blocks = splitIntoBlocks(items, ({ record }) => record.length).map((block) =>
    Buffer.concat(block.map(({ record }) => record)),
  );
  const compressed = blocks.map(compressBlock);
  const index = Buffer.concat(blocks.map((data, i) => uint64(compressed[i].length, data.length)));
  const blocksData = Buffer.concat(compressed);
  return Buffer.concat([uint64(blocks.length, items.length, index.length, blocksData.length), index, blocksData]);
}

/** 寫出 MDict 2.0 格式（不加密、zlib 壓縮）；詞條照 UTF-8 位元組排序，讓 App 能用二分搜尋查到。 */
export function mdx(info: MdxInfo, records: MdxRecord[]): Buffer {
  let offset = 0;
  const items = records
    .map(({ key, html }) => ({ key: Buffer.from(key), sortKey: Buffer.from(key.toLowerCase()), record: Buffer.from(`${html}\0`) }))
    .sort((a, b) => Buffer.compare(a.sortKey, b.sortKey))
    .map(({ key, record }) => {
      const item = { key, record, offset };
      offset += record.length;
      return item;
    });
  return Buffer.concat([header(info), keySection(items), recordSection(items)]);
}
