import assert from "node:assert/strict";
import { test } from "node:test";
import { splitParagraphs } from "../src/layout.ts";

const layout = (text: string) => splitParagraphs(text).map(({ kind, text }) => `${kind}｜${text}`);
const PROSE = "這一段是夠長的內文，用來表示標題後面接的是真正的解釋。";

test("編號的項目各自一段", () => {
  assert.deepEqual(layout("分為兩種。(1)第一種。(2)第二種。①甲。②乙。"), [
    "text｜分為兩種。",
    "text｜(1)第一種。",
    "text｜(2)第二種。",
    "text｜①甲。",
    "text｜②乙。",
  ]);
});

test("「謂(1)…。(2)…」的第一項也換行", () => {
  assert.deepEqual(layout("原因謂(1)甲。(2)乙。"), ["text｜原因謂", "text｜(1)甲。", "text｜(2)乙。"]);
});

test("句子裡提到的編號不換行", () => {
  assert.deepEqual(layout("謂(1)甲、(2)乙、(3)丙。詳第(2)項。"), ["text｜謂(1)甲、(2)乙、(3)丙。詳第(2)項。"]);
});

test("結尾的出處照書名各自一段", () => {
  assert.deepEqual(layout("解釋。　御　書　某抄(第一頁)　另抄(第二頁)　六卷抄　某抄(第三頁)"), [
    "text｜解釋。",
    "reference｜御　書　某抄(第一頁)　另抄(第二頁)",
    "reference｜六卷抄　某抄(第三頁)",
  ]);
});

test("出處標籤後面漏了空格也認得", () => {
  assert.deepEqual(layout("解釋。御書某某抄(第一頁)"), ["text｜解釋。", "reference｜御書某某抄(第一頁)"]);
  assert.deepEqual(layout("解釋。御　書某某抄(第一頁)"), ["text｜解釋。", "reference｜御　書某某抄(第一頁)"]);
});

test("標題和內文分開，有沒有編號都可以", () => {
  assert.deepEqual(layout(`〔1〕某某的構成　${PROSE}某某的歷史　${PROSE}︿第一期　一九三○年~三七年﹀${PROSE}`), [
    "heading｜〔1〕某某的構成",
    `text｜${PROSE}`,
    "heading｜某某的歷史",
    `text｜${PROSE}`,
    "heading｜︿第一期　一九三○年~三七年﹀",
    `text｜${PROSE}`,
  ]);
});

test("引文裡的日期和署名不是標題", () => {
  const quotation = `文末有云：「以上。弘安五年壬午十月　某地某人${PROSE}」`;
  assert.deepEqual(layout(quotation), [`text｜${quotation}`]);
});

test("網站原有的換行保留", () => {
  assert.deepEqual(layout("第一段[註]。\r\n　第二段"), ["text｜第一段[註]。", "text｜第二段"]);
});
