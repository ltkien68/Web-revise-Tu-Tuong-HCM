import { normalize, stripMarks } from "./text.js";

// Từ nối, từ đệm: luôn được giữ lại để làm "râu ria" cho câu văn
const CONNECTORS = new Set(
  (
    "và của là các những có được trong cho với để một này đó khi từ đến như không đã sẽ rằng thì mà nhưng hay hoặc " +
    "cũng vào ra lên về theo bởi do nên vì nếu đang còn rất mỗi mọi nhiều tất cả cùng qua lại sau trước trên dưới " +
    "ngoài giữa tại ở nó họ người bằng tới đối sự việc cách thế nào sao đây đều chỉ mới ngay đồng thời tuy dù " +
    "song cả bị cần phải làm ra thành nữa nhau mình ta ông bác người những"
  ).split(" ")
);

const EDGE_PUNCT = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;

// Tách "(Đảng," thành {pre:"(", core:"Đảng", post:","}
function splitToken(token) {
  const core = token.replace(EDGE_PUNCT, "");
  if (!core) return { pre: token, core: "", post: "" };
  const start = token.indexOf(core);
  return { pre: token.slice(0, start), core, post: token.slice(start + core.length) };
}

// Tập từ ý chính của một câu: mọi từ xuất hiện trong khung xương (trừ từ nối)
export function buildKeySet(outlineQuestion) {
  const texts = [outlineQuestion.tip, outlineQuestion.title];
  const walk = (nodes) =>
    nodes.forEach((n) => {
      texts.push(n.label, n.text);
      walk(n.children);
    });
  walk(outlineQuestion.nodes);
  const keys = new Set();
  texts.join(" ").split(/\s+/).forEach((w) => {
    const core = normalize(splitToken(w).core);
    if (core && !CONNECTORS.has(core)) keys.add(core);
  });
  return keys;
}

function isKey(core, keys) {
  if (!core) return false;
  if (/\d/.test(core)) return true; // số, ngày tháng luôn là ý chính
  const n = normalize(core);
  return n.length >= 2 && keys.has(n) && !CONNECTORS.has(n);
}

// Biến một đoạn chữ thành các mảnh: {text} hiện sẵn hoặc {blank} cần đoán.
// Các từ khóa đứng liền nhau gộp thành một ô; từ nối chen giữa thì tách ô.
export function clozeText(text, keys) {
  const parts = [];
  let run = null; // ô đang gom: {tokens:[{pre,core,post,gap}]}
  let pendingGap = ""; // khoảng trắng đứng trước token kế tiếp
  let prevCore = ""; // từ liền trước, để giữ nguyên tên "Hồ Chí Minh"

  const pushText = (s) => {
    if (!s) return;
    const last = parts[parts.length - 1];
    if (last && last.text !== undefined) last.text += s;
    else parts.push({ text: s });
  };
  // Đóng ô: tiền tố của từ đầu và hậu tố của từ cuối (dấu câu) vẫn hiện
  const flush = () => {
    if (!run) return;
    const first = run[0];
    const last = run[run.length - 1];
    pushText(first.pre);
    const inner = run
      .map((t, i) => (i ? t.gap : "") + (i ? t.pre : "") + t.core + (i < run.length - 1 ? t.post : ""))
      .join("");
    parts.push({ blank: inner });
    pushText(last.post);
    run = null;
  };

  for (const piece of text.split(/(\s+)/)) {
    if (!piece) continue;
    if (/^\s+$/.test(piece)) {
      pendingGap = piece;
      continue;
    }
    const tok = splitToken(piece);
    const isName = normalize(tok.core) === "chí" && prevCore === "hồ";
    prevCore = normalize(tok.core);
    if (!isName && isKey(tok.core, keys)) {
      (run ||= []).push({ ...tok, gap: pendingGap });
      if (run.length === 1) pushText(pendingGap);
    } else {
      flush();
      pushText(pendingGap + piece);
    }
    pendingGap = "";
  }
  flush();
  return parts;
}

// Đục lỗ cả đáp án đầy đủ của một câu; trả về các khối kèm mảnh chữ
export function buildCloze(syllabusQuestion, outlineQuestion) {
  const keys = buildKeySet(outlineQuestion);
  return syllabusQuestion.blocks.map((b) => ({ ...b, parts: clozeText(stripMarks(b.text), keys) }));
}
