// Bốn trò ôn đều lấy dữ liệu từ cây sơ đồ tư duy (khung xương)
import { shuffle, stripMarks, wordKey } from "./text.js";

const ROUND_LIMIT = 15;

export const nodeText = (n) => stripMarks([n.label, n.text].filter(Boolean).join(" ")).trim();

// Mọi nút của một câu theo thứ tự trên sơ đồ, kèm độ sâu và nút cha
export function flatten(q) {
  const walk = (n, depth, parent) => [{ node: n, depth, parent }, ...n.children.flatMap((c) => walk(c, depth + 1, n))];
  return q.nodes.flatMap((n) => walk(n, 0, null));
}

// Mọi nhánh có ý con (gốc = đề bài), kèm đường dẫn để người học biết đang ở đâu
export function branches(q) {
  const walk = (path, children) => [
    { qid: q.id, path, children },
    ...children.filter((c) => c.children.length).flatMap((c) => walk([...path, nodeText(c)], c.children)),
  ];
  return walk([`Câu ${q.id}. ${q.title}`], q.nodes);
}

// Ý "mồi nhử" lấy từ đề khác, ưu tiên cùng cấp trên sơ đồ để khó đoán
function foreign(outline, qid, depth, count, rng) {
  const pool = outline.filter((q) => q.id !== qid).flatMap(flatten);
  const same = pool.filter((x) => x.depth === depth);
  const texts = [...shuffle(same, rng), ...shuffle(pool, rng)].map((x) => nodeText(x.node));
  return [...new Set(texts)].slice(0, count);
}

const inScope = (outline, qid) => outline.filter((q) => !qid || q.id === qid);

function toItem(branch, correct, others, rng) {
  const options = shuffle([correct, ...others], rng);
  return { qid: branch.qid, path: branch.path, options, answer: options.indexOf(correct) };
}

// Chọn đáp án: 1 ý đúng của nhánh + 3 ý của đề khác
export function buildPick(outline, qid = null, rng = Math.random) {
  const items = inScope(outline, qid).flatMap((q) =>
    branches(q).flatMap((b) =>
      b.children.map((c) => toItem(b, nodeText(c), foreign(outline, q.id, b.path.length - 1, 3, rng), rng))
    )
  );
  return shuffle(items, rng).slice(0, ROUND_LIMIT);
}

// Tìm ý lạc: đáp án cần chọn là ý của đề khác trộn vào các ý của nhánh
export function buildOdd(outline, qid = null, rng = Math.random) {
  const items = inScope(outline, qid).flatMap((q) =>
    branches(q)
      .filter((b) => b.children.length >= 2)
      .map((b) => {
        const real = shuffle(b.children, rng).slice(0, 3).map(nodeText);
        return toItem(b, foreign(outline, q.id, b.path.length - 1, 1, rng)[0], real, rng);
      })
  );
  return shuffle(items, rng).slice(0, ROUND_LIMIT);
}

// Lắp sơ đồ: lựa chọn cho ô thứ index. Không lấy anh em cùng nhánh làm mồi để tránh 2 đáp án đúng
export function slotOptions(outline, q, slots, index, rng = Math.random) {
  const { node, depth, parent } = slots[index];
  const correct = nodeText(node);
  const later = slots.slice(index + 1).filter((s) => s.parent !== parent).map((s) => nodeText(s.node));
  const own = shuffle(later, rng).filter((t) => t !== correct).slice(0, 1);
  const others = foreign(outline, q.id, depth, 3, rng).filter((t) => t !== correct && !own.includes(t));
  return shuffle([correct, ...own, ...others].slice(0, 4), rng);
}

// "1. ", "a. ", "A. " là số thứ tự, người học không cần gõ
const words = (s) => (stripMarks(s).replace(/^\s*([0-9]{1,2}|[a-eA-E])[.)]\s+/, "").match(/[\p{L}\p{M}\p{N}]+/gu) ?? []).map(wordKey);

// Gõ nhánh: đúng khi gõ được ≥ 80% từ của nhãn, hoặc ≥ 50% từ của cả ý
export function matchNode(typed, node) {
  const said = new Set(words(typed));
  const covers = (target, need) => {
    const w = words(target);
    if (!w.length || w.every((x) => /^\d{1,2}$/.test(x))) return false;
    return w.filter((x) => said.has(x)).length / w.length >= need;
  };
  return covers(node.label, 0.8) || covers(nodeText(node), 0.5);
}
