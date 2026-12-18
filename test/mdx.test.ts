import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { deflateSync, inflateSync } from "node:zlib";
import { adler32, BLOCK_SIZE, mdx, type MdxRecord } from "../src/mdx.ts";

function readMdx(file: Buffer) {
  let at = 0;
  const take = (size: number) => file.subarray(at, (at += size));
  const uint64 = (bytes: Buffer, index = 0) => Number(bytes.readBigUInt64BE(index));
  const unpack = (bytes: Buffer) => {
    assert.deepEqual([...bytes.subarray(0, 4)], [2, 0, 0, 0], "要用 zlib 壓縮");
    const data = inflateSync(bytes.subarray(8));
    assert.equal(bytes.readUInt32BE(4), adler32(data), "壓縮塊的檢查碼");
    return data;
  };

  const headerBytes = take(take(4).readUInt32BE());
  assert.equal(take(4).readUInt32LE(), adler32(headerBytes), "檔頭的檢查碼");
  const headerText = headerBytes.subarray(0, -2).toString("utf16le");
  const attributes = Object.fromEntries([...headerText.matchAll(/(\w+)="(.*?)"/g)].map(([, name, value]) => [name, value]));

  const keySizes = take(40);
  assert.equal(take(4).readUInt32BE(), adler32(keySizes), "詞條區的檢查碼");
  const [keyBlockCount, entryCount, keyIndexSize, keyIndexCompressedSize] = [0, 1, 2, 3].map((i) => uint64(keySizes, 8 * i));
  const keyIndex = unpack(take(keyIndexCompressedSize));
  assert.equal(keyIndex.length, keyIndexSize);

  const keys: { key: string; offset: number }[] = [];
  for (let i = 0; i < keyIndex.length; ) {
    const count = uint64(keyIndex, i);
    i += 8;
    const first = keyIndex.subarray(i + 2, i + 2 + keyIndex.readUInt16BE(i)).toString();
    i += 2 + keyIndex.readUInt16BE(i) + 1;
    const last = keyIndex.subarray(i + 2, i + 2 + keyIndex.readUInt16BE(i)).toString();
    i += 2 + keyIndex.readUInt16BE(i) + 1;
    const block = unpack(take(uint64(keyIndex, i)));
    assert.equal(block.length, uint64(keyIndex, i + 8));
    i += 16;

    const blockKeys = [];
    for (let j = 0; j < block.length; ) {
      const end = block.indexOf(0, j + 8);
      blockKeys.push({ offset: uint64(block, j), key: block.subarray(j + 8, end).toString() });
      j = end + 1;
    }
    assert.deepEqual([blockKeys.length, blockKeys[0].key, blockKeys.at(-1)!.key], [count, first, last], "索引要和詞條塊一致");
    keys.push(...blockKeys);
  }
  assert.equal(keys.length, entryCount);

  const recordSizes = take(32);
  const [recordBlockCount, recordCount, recordIndexSize] = [0, 1, 2].map((i) => uint64(recordSizes, 8 * i));
  assert.equal(recordCount, entryCount);
  const recordIndex = take(recordIndexSize);
  const blocks: Buffer[] = [];
  for (let i = 0; i < recordBlockCount; i++) {
    const block = unpack(take(uint64(recordIndex, 16 * i)));
    assert.equal(block.length, uint64(recordIndex, 16 * i + 8));
    blocks.push(block);
  }
  assert.equal(at, file.length, "檔案後面不能有多的東西");

  const blockStarts = blocks.map((_, i) => blocks.slice(0, i).reduce((sum, block) => sum + block.length, 0));
  const records = keys.map(({ key, offset }) => {
    const index = blockStarts.findLastIndex((start) => start <= offset);
    const block = blocks[index];
    const start = offset - blockStarts[index];
    const end = block.indexOf(0, start);
    assert.ok(end !== -1, `「${key}」被切到兩塊`);
    return { key, html: block.subarray(start, end).toString() };
  });
  return { attributes, records, keyBlockCount, recordBlockCount };
}

test("檢查碼和 zlib 算的一樣", () => {
  for (const data of [Buffer.alloc(0), Buffer.from("十界"), randomBytes(200_000), Buffer.alloc(100_000, 0xff)]) {
    const zlib = deflateSync(data);
    assert.equal(adler32(data), zlib.readUInt32BE(zlib.length - 4));
  }
});

test("照 UTF-8 位元組排序，同一個詞的兩種解釋都留著", () => {
  const records: MdxRecord[] = [
    { key: "𠀋字", html: "<p>擴充區的字</p>" },
    { key: "（括號）", html: "<p>全形括號</p>" },
    { key: "異體同心", html: "<p>身體雖不同</p>" },
    { key: "十界", html: "<p>第一種解釋</p>" },
    { key: "十界", html: "<p>第二種解釋</p>" },
  ];
  const { records: read } = readMdx(mdx({ title: "辭典", description: "<p>說明</p>" }, records));
  assert.deepEqual(read, [records[3], records[4], records[2], records[1], records[0]]);
});

test("檔頭寫明不加密、UTF-8、HTML，標題和說明照原樣", () => {
  const { attributes } = readMdx(mdx({ title: "辭典", description: '<p>版權 & "說明"</p>' }, [{ key: "十界", html: "" }]));
  assert.equal(attributes.Encrypted, "No");
  assert.equal(attributes.Encoding, "UTF-8");
  assert.equal(attributes.Format, "Html");
  assert.equal(attributes.Title, "辭典");
  assert.equal(attributes.Description, "&lt;p&gt;版權 &amp; &quot;說明&quot;&lt;/p&gt;");
});

test("詞條多到要分好幾塊時，每一筆都讀得回來，也不會被切到兩塊", () => {
  const records: MdxRecord[] = Array.from({ length: 5000 }, (_, i) => ({
    key: `詞條${String(i).padStart(5, "0")}`,
    html: `<p>${"解釋".repeat(20 + (i % 17))}</p>`,
  }));
  records.push({ key: "很長的詞條", html: `<p>${"長".repeat(BLOCK_SIZE)}</p>` });

  const read = readMdx(mdx({ title: "辭典", description: "" }, records));
  assert.ok(read.keyBlockCount > 1, "詞條要分好幾塊");
  assert.ok(read.recordBlockCount > 1, "內文要分好幾塊");
  assert.deepEqual(
    read.records,
    records.toSorted((a, b) => Buffer.compare(Buffer.from(a.key), Buffer.from(b.key))),
  );
});
