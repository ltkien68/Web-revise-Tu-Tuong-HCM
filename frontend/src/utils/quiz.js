import { shuffle, stripMarks } from "./text.js";

const MAX_OPTIONS = 4;
const ALL_QUESTIONS_LIMIT = 15;

// Bỏ dấu hai chấm cuối nhãn để làm đáp án trắc nghiệm gọn hơn
const cleanLabel = (s) => stripMarks(s).replace(/[:\s]+$/, "");

// Tạo bộ trắc nghiệm từ khung xương: đưa một ý nhỏ, hỏi nó thuộc mục lớn nào của câu.
// questionId = null nghĩa là trộn tất cả các câu.
export function buildQuiz(outline, questionId = null, rng = Math.random) {
  const allHeadings = outline.flatMap((q) => q.nodes.map((n) => ({ qid: q.id, label: cleanLabel(n.label) })));
  const items = [];
  for (const q of outline) {
    if (questionId && q.id !== questionId) continue;
    const headings = q.nodes.map((n) => cleanLabel(n.label));
    for (const node of q.nodes) {
      const correct = cleanLabel(node.label);
      for (const child of node.children) {
        const stem = [child.label, child.text].filter(Boolean).join(" ");
        // Mồi nhử ưu tiên mục cùng câu; thiếu thì lấy mục của câu khác cho đủ 4 đáp án
        const sameQuestion = headings.filter((h) => h !== correct);
        const others = allHeadings.filter((h) => h.qid !== q.id && h.label !== correct).map((h) => h.label);
        const decoys = [...shuffle(sameQuestion, rng), ...shuffle(others, rng)]
          .filter((h, i, arr) => arr.indexOf(h) === i)
          .slice(0, MAX_OPTIONS - 1);
        const options = shuffle([correct, ...decoys], rng);
        items.push({ qid: q.id, stem: stripMarks(stem), options, answer: options.indexOf(correct) });
      }
    }
  }
  const mixed = shuffle(items, rng);
  return questionId ? mixed : mixed.slice(0, ALL_QUESTIONS_LIMIT);
}
