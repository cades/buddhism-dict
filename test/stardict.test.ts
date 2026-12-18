import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { constants, gunzipSync, inflateRawSync } from "node:zlib";
import { CHUNK_SIZE, dictzip, stardict, type StarDictRecord } from "../src/stardict.ts";

function readStarDict({ ifo, idx, dictDz }: ReturnType<typeof stardict>) {
  const [magic, ...lines] = ifo.trimEnd().split("\n");
  assert.equal(magic, "StarDict's dict ifo file");
  const info = Object.fromEntries(lines.map((line) => line.split(/=(.*)/s).slice(0, 2)));
  assert.equal(Number(info.idxfilesize), idx.length, "ifo 寫的 idx 大小");

  const dict = gunzipSync(dictDz);
  const records: StarDictRecord[] = [];
  for (let at = 0; at < idx.length; ) {
    const end = idx.indexOf(0, at);
    const key = idx.subarray(at, end).toString();
    const [offset, size] = [idx.readUInt32BE(end + 1), idx.readUInt32BE(end + 5)];
    records.push({ key, html: dict.subarray(offset, offset + size).toString() });
    at = end + 9;
  }
  assert.equal(Number(info.wordcount), records.length, "ifo 寫的筆數");
  return { info, records };
}

function readChunks(file: Buffer) {
  assert.deepEqual([...file.subarray(0, 4)], [0x1f, 0x8b, 8, 4], "gzip 檔頭要有 extra 欄位");
  const extra = file.subarray(12, 12 + file.readUInt16LE(10));
  assert.equal(extra.toString("latin1", 0, 2), "RA");
  assert.equal(extra.readUInt16LE(4), 1, "dictzip 版本");
  const [chunkSize, count] = [extra.readUInt16LE(6), extra.readUInt16LE(8)];
  let at = 12 + extra.length;
  return Array.from({ length: count }, (_, i) => {
    const compressed = file.subarray(at, (at += extra.readUInt16LE(10 + 2 * i)));
    return { chunkSize, data: inflateRawSync(compressed, { finishFlush: constants.Z_SYNC_FLUSH }) };
  });
}

test("照 StarDict 的規則排序：英文不分大小寫比，一樣再分大小寫；同一個詞的兩種解釋都留著", () => {
  const records: StarDictRecord[] = [
    { key: "𠀋字", html: "<p>擴充區的字</p>" },
    { key: "abd", html: "<p>小寫</p>" },
    { key: "十界", html: "<p>第一種解釋</p>" },
    { key: "Abc", html: "<p>開頭大寫</p>" },
    { key: "ABC", html: "<p>全大寫</p>" },
    { key: "十界", html: "<p>第二種解釋</p>" },
    { key: "異體同心", html: "<p>身體雖不同</p>" },
  ];
  const { records: read } = readStarDict(stardict({ bookname: "辭典", description: "" }, records));
  assert.deepEqual(
    read.map(({ key }) => key),
    ["ABC", "Abc", "abd", "十界", "十界", "異體同心", "𠀋字"],
  );
  assert.deepEqual(
    read.filter(({ key }) => key === "十界").map(({ html }) => html),
    ["<p>第一種解釋</p>", "<p>第二種解釋</p>"],
  );
});

test("ifo 寫明書名、說明，內文是 HTML", () => {
  const { info } = readStarDict(stardict({ bookname: "辭典", description: "<p>版權 & 出處</p>" }, [{ key: "十界", html: "" }]));
  assert.equal(info.version, "3.0.0");
  assert.equal(info.bookname, "辭典");
  assert.equal(info.description, "<p>版權 & 出處</p>");
  assert.equal(info.sametypesequence, "h");
});

test("書名或說明有換行時直接報錯，不做出壞掉的 ifo", () => {
  assert.throws(() => stardict({ bookname: "辭典", description: "第一行\n第二行" }, []));
});

test("詞條多到要分好幾塊時，每一筆都讀得回來", () => {
  const records: StarDictRecord[] = Array.from({ length: 5000 }, (_, i) => ({
    key: `詞條${String(i).padStart(5, "0")}`,
    html: `<p>${"解釋".repeat(20 + (i % 17))}</p>`,
  }));
  const file = stardict({ bookname: "辭典", description: "" }, records);
  assert.ok(readChunks(file.dictDz).length > 1, "內文要分好幾塊");
  assert.deepEqual(readStarDict(file).records, records);
});

test("dictzip 整個解得開，每一塊也能單獨解開", () => {
  for (const data of [Buffer.alloc(0), Buffer.from("十界"), randomBytes(3 * CHUNK_SIZE + 123), Buffer.alloc(200_000, "解")]) {
    const file = dictzip(data);
    assert.deepEqual(gunzipSync(file), data);

    const chunks = readChunks(file);
    assert.equal(chunks[0].chunkSize, CHUNK_SIZE);
    assert.equal(chunks.length, Math.max(1, Math.ceil(data.length / CHUNK_SIZE)));
    chunks.forEach(({ data: chunk }, i) => assert.deepEqual(chunk, data.subarray(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE)));
  }
});
