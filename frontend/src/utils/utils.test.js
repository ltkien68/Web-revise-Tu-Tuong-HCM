import test from "node:test";
import assert from "node:assert/strict";
import outline from "../data/outline.json" with { type: "json" };
import syllabus from "../data/syllabus.json" with { type: "json" };
import { splitBold, stripMarks, sameWord } from "./text.js";
import { buildKeySet, clozeText, buildCloze } from "./cloze.js";
import { buildQuiz } from "./quiz.js";

test("splitBold tách đúng phần in đậm", () => {
  assert.deepEqual(splitBold("a **b** c"), [
    { text: "a ", bold: false },
    { text: "b", bold: true },
    { text: " c", bold: false },
  ]);
  assert.equal(stripMarks("a **b** c"), "a b c");
});

test("đục lỗ: ẩn ý chính, giữ từ nối và dấu câu", () => {
  const keys = new Set(["đảng", "dân"]);
  const parts = clozeText("Đảng là của dân, vì dân.", keys);
  const shown = parts.map((p) => (p.blank !== undefined ? "_" : p.text)).join("");
  assert.equal(shown, "_ là của _, vì _.");
  assert.deepEqual(parts.filter((p) => p.blank).map((p) => p.blank), ["Đảng", "dân", "dân"]);
});

test("đục lỗ: mỗi từ khóa một ô, số luôn bị ẩn, giữ tên Hồ Chí Minh", () => {
  const parts = clozeText("năm 1930 Đảng ra đời", new Set(["đảng"]));
  assert.deepEqual(parts.filter((p) => p.blank).map((p) => p.blank), ["1930", "Đảng"]);
  const name = clozeText("Hồ Chí Minh", new Set(["chí", "hồ"]));
  assert.deepEqual(name.filter((p) => p.blank).map((p) => p.blank), ["Hồ"]);
});

test("đục lỗ dữ liệu thật: mỗi câu có ô trống, tỉ lệ ẩn hợp lý", () => {
  for (const q of syllabus) {
    const blocks = buildCloze(q, outline.find((o) => o.id === q.id));
    const blanks = blocks.flatMap((b) => b.parts).filter((p) => p.blank !== undefined);
    assert.ok(blanks.length >= 3, `câu ${q.id} quá ít ô`);
  }
  assert.ok(buildKeySet(outline[0]).size > 10);
});

test("trắc nghiệm: đáp án đúng nằm trong lựa chọn, không trùng", () => {
  for (const id of [null, 3, 11]) {
    const quiz = buildQuiz(outline, id);
    assert.ok(quiz.length > 0);
    for (const item of quiz) {
      assert.equal(new Set(item.options).size, item.options.length);
      assert.ok(item.answer >= 0 && item.options.length >= 2);
    }
  }
});

test("so đáp án: bỏ qua hoa thường và vị trí dấu thanh, vẫn phân biệt dấu", () => {
  assert.ok(sameWord("hóa", "hoá"));
  assert.ok(sameWord(" Thủy ", "thuỷ"));
  assert.ok(sameWord("hệ".normalize("NFD"), "Hệ"));
  assert.ok(!sameWord("hoa", "hoá"));
  assert.ok(!sameWord("hê", "hệ"));
  assert.ok(!sameWord("dan", "đan"));
});
