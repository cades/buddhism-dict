/**
 * 網站把原書的換行都壓掉了，只剩編號、全形空格和出處標籤看得出原本在哪裡分段。
 * 這裡只照這些痕跡把段落拆開，不增減任何字。
 */
export type Paragraph = { kind: "text" | "heading" | "reference"; text: string };

const REFERENCE_LABEL = [
  "御[ 　]+書",
  "御書[ 　]+",
  "御書(?=[^。，、：「」<>]{2,20}\\(第[^)]*頁\\))",
  "(?:法華經|六卷抄|文段集|富要[一二三四五六七八九十])[ 　]*　",
].join("|");
const NUMBERING = "(?:\\(\\d{1,3}\\)|[①-⑫]|〔\\d〕|[(（][一二三四五六七八九十]{1,3}[)）])";
const BRACKETED_TITLE = "︿[^﹀]{1,30}﹀";
const AFTER_SENTENCE = "(?<=。[」』)）]*)";

const BREAKS = [
  /(?<=[：謂是])(?=\(1\)(?:(?!\(1\)).)*?。[」』)）]*\(2\))/g,
  new RegExp(`(?:[ 　]+|(?<=[。」』)）]))(?=${REFERENCE_LABEL})`, "g"),
  new RegExp(`${AFTER_SENTENCE}[ 　]+`, "g"),
  new RegExp(`${AFTER_SENTENCE}(?=${NUMBERING}|${BRACKETED_TITLE})`, "g"),
];

const NUMBERED_TITLE = `${NUMBERING}[^。，、：「　]{1,40}`;
const PLAIN_TITLE = "(?:[^。，、：；？「」『』()（）　]|\\([^)　]*\\)|（[^）　]*）){2,24}";
const HEADING = new RegExp(
  `(?:^|${AFTER_SENTENCE})(?:${BRACKETED_TITLE}|${NUMBERED_TITLE}(?=　+[^。云　])|${PLAIN_TITLE}(?=　+[^。，云A-Za-z　][^　]{11}))`,
  "g",
);
const REFERENCE = new RegExp(`^(?:${REFERENCE_LABEL})`);

const count = (text: string, character: string) => text.split(character).length - 1;
const endsInsideQuote = (text: string) =>
  count(text, "「") > count(text, "」") || count(text, "『") > count(text, "』");

function splitHeadings(line: string): Paragraph[] {
  const match = line.matchAll(HEADING).find(({ index }) => !endsInsideQuote(line.slice(0, index)));
  if (!match) return [{ kind: "text", text: line }];
  const [heading] = match;
  return [
    { kind: "text", text: line.slice(0, match.index) },
    { kind: "heading", text: heading },
    ...splitHeadings(line.slice(match.index + heading.length).trim()),
  ];
}

export const splitParagraphs = (text: string): Paragraph[] =>
  BREAKS.reduce((broken, pattern) => broken.replace(pattern, "\n"), text)
    .split("\n")
    .map((line) => line.trim())
    .flatMap((line) => (REFERENCE.test(line) ? [{ kind: "reference" as const, text: line }] : splitHeadings(line)))
    .map(({ kind, text }) => ({ kind, text: text.trim() }))
    .filter(({ text }) => text);
