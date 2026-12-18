import { constants, crc32, deflateRawSync } from "node:zlib";

export type StarDictRecord = { key: string; html: string };
export type StarDictInfo = { bookname: string; description: string };

/** dictzip 預設的區塊大小，壓縮後一定小於 64 KiB，才放得進兩個位元組。 */
export const CHUNK_SIZE = 58315;

const NUL = Buffer.from([0]);
const GZIP_WITH_EXTRA_FIELD = Buffer.from([0x1f, 0x8b, 8, 4, 0, 0, 0, 0, 0, 3]);

const foldAscii = (key: string) => Buffer.from(key.replace(/[A-Z]+/g, (letters) => letters.toLowerCase()));

/** 照 StarDict 的規則排序（g_ascii_strcasecmp，一樣再用 strcmp），App 才能用二分搜尋查到。 */
function sortForStarDict(records: StarDictRecord[]) {
  return records
    .map(({ key, html }) => ({ key: Buffer.from(key), folded: foldAscii(key), body: Buffer.from(html) }))
    .sort((a, b) => Buffer.compare(a.folded, b.folded) || Buffer.compare(a.key, b.key));
}

function uint16LE(...numbers: number[]): Buffer {
  const buffer = Buffer.alloc(2 * numbers.length);
  numbers.forEach((number, index) => buffer.writeUInt16LE(number, 2 * index));
  return buffer;
}

/** gzip 檔，每 CHUNK_SIZE 位元組重新開始壓縮，並在檔頭記下每塊的大小，讓 App 不用整個解壓就能跳到某一筆。 */
export function dictzip(data: Buffer): Buffer {
  const chunkCount = Math.max(1, Math.ceil(data.length / CHUNK_SIZE));
  const chunks = Array.from({ length: chunkCount }, (_, i) =>
    deflateRawSync(data.subarray(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE), {
      finishFlush: i === chunkCount - 1 ? constants.Z_FINISH : constants.Z_FULL_FLUSH,
    }),
  );
  const randomAccess = uint16LE(1, CHUNK_SIZE, chunkCount, ...chunks.map((chunk) => chunk.length));
  const extraField = Buffer.concat([Buffer.from("RA"), uint16LE(randomAccess.length), randomAccess]);
  const trailer = Buffer.alloc(8);
  trailer.writeUInt32LE(crc32(data), 0);
  trailer.writeUInt32LE(data.length % 2 ** 32, 4);
  return Buffer.concat([GZIP_WITH_EXTRA_FIELD, uint16LE(extraField.length), extraField, ...chunks, trailer]);
}

/** 寫出 StarDict 3.0.0 格式：.ifo 是基本資料，.idx 是排好序的詞頭和位置，.dict.dz 是 HTML 內文。 */
export function stardict({ bookname, description }: StarDictInfo, records: StarDictRecord[]) {
  if (/[\r\n]/.test(bookname + description)) throw new Error("StarDict 的書名和說明不能換行");

  let offset = 0;
  const sorted = sortForStarDict(records);
  const idx = Buffer.concat(
    sorted.flatMap(({ key, body }) => {
      const location = Buffer.alloc(8);
      location.writeUInt32BE(offset, 0);
      location.writeUInt32BE(body.length, 4);
      offset += body.length;
      return [key, NUL, location];
    }),
  );
  const ifo = [
    "StarDict's dict ifo file",
    "version=3.0.0",
    `bookname=${bookname}`,
    `wordcount=${sorted.length}`,
    `idxfilesize=${idx.length}`,
    "sametypesequence=h",
    `description=${description}`,
    "",
  ].join("\n");
  return { ifo, idx, dictDz: dictzip(Buffer.concat(sorted.map(({ body }) => body))) };
}
