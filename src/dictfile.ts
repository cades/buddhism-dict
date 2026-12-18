export type DictfileRecord = { key: string; html: string };

/** dictgen 靠換行分辨指令，Kobo 靠這幾個標籤切開詞條，內容裡出現就會壞掉。 */
const RESERVED = /[\r\n]|<\/?(?:w|html|var)|<a name=/i;

/** 寫出 dictutil 的 dictfile（.df），再交給 dictgen 轉成 Kobo 的字典檔。 */
export function dictfile(records: DictfileRecord[]): string {
  return records
    .map(({ key, html }) => {
      if (key.includes('"') || RESERVED.test(key) || RESERVED.test(html)) {
        throw new Error(`「${key}」有 Kobo 字典不允許的字或標籤，做不成字典`);
      }
      return `@ ${key}\n<html>${html}\n`;
    })
    .join("");
}
