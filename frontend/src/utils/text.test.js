// Kiểm tra nhanh phần tách từ khóa và chấm câu gõ: chạy `npm test`
import { test } from "node:test";
import assert from "node:assert/strict";
import { splitKeywords, plain, isCorrect } from "./text.js";

test("tách từ khóa", () => {
  assert.deepEqual(splitKeywords("Năm [[1858]], Pháp [[xâm lược]]"), [
    { text: "Năm ", key: false },
    { text: "1858", key: true },
    { text: ", Pháp ", key: false },
    { text: "xâm lược", key: true },
  ]);
  assert.equal(plain("a [[b]] c"), "a b c");
});

test("chấm câu gõ", () => {
  assert.ok(isCorrect("  đại hội   ix ", "Đại hội IX"));
  assert.ok(isCorrect("mác-lênin", "Mác - Lênin"));
  assert.ok(isCorrect("tả", '"tả"'));
  // Dạng Unicode tổ hợp (gõ từ một số bàn phím) vẫn khớp
  assert.ok(isCorrect("Hồ".normalize("NFD"), "Hồ"));
  // Sai dấu là sai
  assert.ok(!isCorrect("dai hoi IX", "Đại hội IX"));
});
