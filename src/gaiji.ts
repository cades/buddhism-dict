/**
 * 網站有些字是出版社自己造的字（Unicode 私人使用區），沒有那套字型就看不到。
 * 網站沒有公布對照表，這裡的對照是從前後文、詞條拼音、同一個字在別的詞條的寫法推出來的。
 * 只收確定是哪個字、而且 Mac 有字型能顯示的；其餘換成出版界表示缺字的「〓」。
 * 同一個字有好幾種寫法時（例如竈、竃）選其中一種，字形可能和紙本不同。
 */
const CHARACTERS: Record<number, string> = {
  0xe18d: "猨", 0xe193: "饍", 0xe195: "憙", 0xe199: "慙", 0xe1a0: "璖", 0xe1a1: "妬", 0xe1a3: "兠", 0xe1a4: "鞴",
  0xe1a5: "惧", 0xe1a7: "飡", 0xe1a8: "奝", 0xe1ab: "鉕", 0xe1ac: "啝", 0xe1ad: "嘙", 0xe1b0: "姟", 0xe1b2: "癴",
  0xe1b7: "鵄", 0xe1b8: "裓", 0xe285: "颰", 0xe287: "躃", 0xe289: "暅", 0xe290: "椙", 0xe291: "隥", 0xe292: "麨",
  0xe293: "㲉", 0xe295: "塩", 0xe297: "駈", 0xe298: "峯", 0xe299: "祷", 0xe29f: "禅", 0xe2a1: "敒", 0xe2a4: "蕂",
  0xe2a5: "无", 0xe2a7: "㮈", 0xe2a8: "鏁", 0xe2a9: "虵", 0xe2ab: "﨟", 0xe2ad: "蒭", 0xe2ae: "栂", 0xe2af: "姉",
  0xe2b6: "静", 0xe2b7: "迹", 0xe2b8: "徧", 0xe2b9: "鷄", 0xe2ba: "鉢", 0xe2bb: "麁", 0xe2bc: "脇", 0xe2bd: "瑠",
  0xe2be: "呪", 0xe2bf: "莂", 0xe2ca: "欝", 0xe2cb: "鑁", 0xe2cd: "却", 0xe2ce: "睺", 0xe2cf: "皐", 0xe2d0: "霔",
  0xe2d3: "碯", 0xe2d4: "駄", 0xe2d5: "辻", 0xe2d6: "斆", 0xe2d7: "唽", 0xe2d8: "膖", 0xe2d9: "瘂", 0xe2db: "嚩",
  0xe2dc: "儞", 0xe2dd: "㝹", 0xe2de: "菓", 0xe2df: "瞤", 0xe2e0: "痆", 0xe2e1: "閦", 0xe2e2: "竪", 0xe2e3: "碍",
  0xe2e4: "疎", 0xe2e5: "妷", 0xe2e6: "疱", 0xe2e7: "嶋", 0xe2ea: "磂", 0xe2eb: "覩", 0xe2ec: "坂", 0xe2ed: "栃",
  0xe2ee: "牀", 0xe2ef: "毱", 0xe2f0: "薗", 0xe2f1: "竈", 0xe2f2: "羂", 0xe2f4: "韮", 0xe2f5: "虬",
  0xe2f7: "叶", 0xe2f8: "氎", 0xe2f9: "苷", 0xe2fa: "圀", 0xe2fb: "蝱", 0xe2fc: "輭", 0xe2fd: "樒", 0xe2fe: "槵",
  0xe2ff: "畠", 0xe300: "畑", 0xe301: "梶", 0xe302: "堺", 0xe304: "喰", 0xe306: "孁", 0xe307: "帀", 0xe308: "悋",
  0xe309: "鑛", 0xe30a: "俣", 0xe30b: "胮", 0xe30d: "躰", 0xe30f: "誐", 0xe310: "蘂", 0xe32e: "鞆", 0xe32f: "鵞",
  0xe331: "畺", 0xe332: "呞", 0xe333: "䂮", 0xe336: "衞", 0xe337: "双", 0xe338: "陗", 0xe339: "㤄", 0xe33a: "𩜁",
  0xe33b: "樋", 0xe33c: "婣", 0xe33e: "袥", 0xe33f: "糩", 0xe340: "珎", 0xe341: "蜫", 0xe344: "俈", 0xe345: "夋",
  0xe346: "昪", 0xe347: "峩", 0xe34d: "犂", 0xe34e: "鼈", 0xf6cf: "…",
};

type Numbering = { from: number; to: number; first: number; format: (n: number) => string };

const NUMBERINGS: Numbering[] = [
  { from: 0xe000, to: 0xe062, first: 1, format: (n) => `(${n})` },
  { from: 0xe350, to: 0xe377, first: 100, format: (n) => `(${n})` },
  { from: 0xe129, to: 0xe185, first: 1, format: String },
  { from: 0xe1be, to: 0xe1c4, first: 1, format: (n) => `〔${n}〕` },
  { from: 0xe2c0, to: 0xe2c9, first: 1, format: circled },
  { from: 0xe2b4, to: 0xe2b4, first: 11, format: circled },
  { from: 0xe2b3, to: 0xe2b3, first: 12, format: circled },
];

const MISSING = "〓";
const PRIVATE_USE = /[\ue000-\uf8ff]/g;
const POWER_OF_TEN = /([\ue129-\ue185])\ue132/g;
const SUPERSCRIPT_DIGITS = "⁰¹²³⁴⁵⁶⁷⁸⁹";

function circled(n: number) {
  return String.fromCodePoint(0x2460 + n - 1);
}

function restoreCharacter(character: string): string {
  const code = character.charCodeAt(0);
  const numbering = NUMBERINGS.find(({ from, to }) => from <= code && code <= to);
  if (numbering) return numbering.format(numbering.first + code - numbering.from);
  return CHARACTERS[code] ?? MISSING;
}

/** 原書的 10⁵¹ 在網站上是「五十一」「十」兩個造字，指數排在前面。 */
const restorePowerOfTen = (_: string, exponent: string) =>
  `10${restoreCharacter(exponent).replace(/\d/g, (digit) => SUPERSCRIPT_DIGITS[Number(digit)])}`;

export const restoreGaiji = (text: string) =>
  text.replace(POWER_OF_TEN, restorePowerOfTen).replace(PRIVATE_USE, restoreCharacter);
