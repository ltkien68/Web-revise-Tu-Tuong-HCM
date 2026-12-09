import test from "node:test";
import assert from "node:assert/strict";
import outline from "../data/outline.json" with { type: "json" };
import { splitBold, stripMarks, wordKey } from "./text.js";
import { branches, buildOdd, buildPick, flatten, matchNode, nodeText, slotOptions } from "./games.js";

test("splitBold tách đúng phần in đậm", () => {
  assert.deepEqual(splitBold("a **b** c"), [
    { text: "a ", bold: false },
    { text: "b", bold: true },
    { text: " c", bold: false },
  ]);
  assert.equal(stripMarks("a **b** c"), "a b c");
});

test("so từ: bỏ qua hoa thường và vị trí dấu thanh, vẫn phân biệt dấu", () => {
  assert.equal(wordKey("hóa"), wordKey("Hoá"));
  assert.equal(wordKey("hệ".normalize("NFD")), wordKey("Hệ"));
  assert.notEqual(wordKey("hoa"), wordKey("hoá"));
  assert.notEqual(wordKey("hê"), wordKey("hệ"));
});

test("chọn đáp án / ý lạc: lựa chọn không trùng, đáp án đúng chỗ", () => {
  for (const id of [null, 1, 6, 11]) {
    for (const build of [buildPick, buildOdd]) {
      const items = build(outline, id);
      assert.ok(items.length > 0);
      for (const item of items) {
        assert.equal(new Set(item.options).size, item.options.length);
        assert.ok(item.answer >= 0 && item.options.length >= 3);
        const q = outline.find((o) => o.id === item.qid);
        const own = new Set(flatten(q).map((x) => nodeText(x.node)));
        // Chọn đáp án: chỉ 1 ý thuộc đề này; ý lạc: chỉ 1 ý không thuộc
        const mine = item.options.filter((o) => own.has(o)).length;
        assert.equal(mine, build === buildPick ? 1 : item.options.length - 1);
        assert.equal(own.has(item.options[item.answer]), build === buildPick);
      }
    }
  }
});

test("lắp sơ đồ: mọi ô đều có đáp án đúng trong 4 lựa chọn", () => {
  for (const q of outline) {
    const slots = flatten(q);
    slots.forEach((s, i) => {
      const options = slotOptions(outline, q, slots, i);
      assert.ok(options.includes(nodeText(s.node)));
      assert.equal(new Set(options).size, 4);
    });
  }
});

test("gõ nhánh: mỗi ý tự khớp với chính nó, gõ bừa thì không", () => {
  for (const q of outline) {
    for (const b of branches(q)) {
      for (const c of b.children) {
        assert.ok(matchNode(nodeText(c), c), nodeText(c));
        assert.ok(!matchNode("xyz", c));
      }
    }
  }
  const node = { label: "1. Chủ nghĩa yêu nước:", text: "xuyên suốt, là nền tảng" };
  assert.ok(matchNode("chủ nghĩa yêu nước", node));
  assert.ok(!matchNode("chủ nghĩa", node));
});
