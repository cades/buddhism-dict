import assert from "node:assert/strict";
import { test } from "node:test";
import { dictionaryXml } from "../src/dictionary-xml.ts";
import { toEntry, withoutDuplicates } from "../src/entry.ts";

test("拆出拼音和段落", () => {
  assert.deepEqual(toEntry({ term: "某詞", text: "[mou3 ci2]　第一段[註]。\n　第二段。" }), {
    term: "某詞",
    pronunciation: "mou3 ci2",
    paragraphs: [
      { kind: "text", text: "第一段[註]。" },
      { kind: "text", text: "第二段。" },
    ],
  });
});

test("沒有拼音的詞條也收", () => {
  assert.deepEqual(toEntry({ term: "某詞", text: "解釋。" }), {
    term: "某詞",
    pronunciation: null,
    paragraphs: [{ kind: "text", text: "解釋。" }],
  });
});

test("去掉完全重複的詞條，同詞不同義的都留著", () => {
  const person = { term: "伯耆", text: "[bo2 qi2]　人名。" };
  const place = { term: "伯耆", text: "[bo2 qi2]　地名。" };
  assert.deepEqual(withoutDuplicates([person, { ...person }, place]), [person, place]);
});

test("書名的角括號每一個都留在內文裡", () => {
  const xml = dictionaryXml([toEntry({ term: "某詞", text: "[mou3]　見<甲經>、<乙經>。" })]);
  assert.ok(xml.includes('<p class="text">見&lt;甲經&gt;、&lt;乙經&gt;。</p>'));
});

test("同一個詞的兩個詞條有不同的 id", () => {
  const entry = toEntry({ term: "伯耆", text: "解釋。" });
  const ids = [...dictionaryXml([entry, entry]).matchAll(/<d:entry id="(entry_\d+)"/g)].map(([, id]) => id);
  assert.deepEqual(ids, ["entry_1", "entry_2"]);
});
