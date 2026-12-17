import assert from "node:assert/strict";
import { test } from "node:test";
import { restoreGaiji } from "../src/gaiji.ts";

test("有把握的造字換成真的字", () => {
  assert.equal(restoreGaiji("阿\ue2e1佛"), "阿閦佛");
});

test("編號造字接在 (4) 後面繼續數", () => {
  assert.equal(restoreGaiji("(4)甲\ue004乙\ue062丙\ue350丁"), "(4)甲(5)乙(99)丙(100)丁");
});

test("外層編號的 11、12 在字碼表裡是倒著放的", () => {
  assert.equal(restoreGaiji("\ue2c0甲\ue2c9乙\ue2b4丙\ue2b3丁"), "①甲⑩乙⑪丙⑫丁");
});

test("原子序和章節編號", () => {
  assert.equal(restoreGaiji("\ue129號到\ue184號"), "1號到92號");
  assert.equal(restoreGaiji("\ue1be章\ue1c4章"), "〔1〕章〔7〕章");
});

test("十的次方", () => {
  assert.equal(restoreGaiji("有\ue15b\ue132、\ue168\ue132等"), "有10⁵¹、10⁶⁴等");
});

test("沒把握的造字換成〓", () => {
  assert.equal(restoreGaiji("\ue2e8留外道"), "〓留外道");
});
