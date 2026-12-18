import assert from "node:assert/strict";
import { test } from "node:test";
import { dictfile } from "../src/dictfile.ts";

test("每筆詞條寫成「@ 詞頭」加一行 HTML，同一個詞的兩種解釋寫成兩筆", () => {
  const text = dictfile([
    { key: "十界", html: "<p>第一種解釋</p>" },
    { key: "十界", html: "<p>第二種解釋</p>" },
    { key: "異體同心", html: '<p class="text">身體雖不同</p>' },
  ]);
  assert.equal(
    text,
    ["@ 十界", "<html><p>第一種解釋</p>", "@ 十界", "<html><p>第二種解釋</p>", "@ 異體同心", '<html><p class="text">身體雖不同</p>', ""].join("\n"),
  );
});

test("內文換行或有 Kobo 字典保留的標籤時直接報錯，不做出壞掉的字典", () => {
  for (const html of ["<p>第一行\n@ 第二行</p>", "<p>a</p>\r\n", "<w>", "</html>", "<var>", '<a name="x">']) {
    assert.throws(() => dictfile([{ key: "十界", html }]), /十界/);
  }
});

test("詞頭有雙引號或換行時直接報錯", () => {
  for (const key of ['"十界"', "十\n界"]) {
    assert.throws(() => dictfile([{ key, html: "<p>解釋</p>" }]));
  }
});
