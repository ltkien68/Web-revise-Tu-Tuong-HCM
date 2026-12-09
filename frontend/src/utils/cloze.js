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
// Mỗi từ khóa là một ô riêng (nhỏ, dễ gõ); dấu câu và từ nối giữ nguyên.
export function clozeText(text, keys) {
  const parts = [];
  let prevCore = ""; // từ liền trước, để giữ nguyên tên "Hồ Chí Minh"
  const pushText = (s) => {
    if (!s) return;
    const last = parts[parts.length - 1];
    if (last && last.text !== undefined) last.text += s;
    else parts.push({ text: s });
  };
  for (const piece of text.split(/(\s+)/)) {
    if (!piece) continue;
    const tok = splitToken(piece);
    const isName = normalize(tok.core) === "chí" && prevCore === "hồ";
    if (!/^\s+$/.test(piece)) prevCore = normalize(tok.core);
    if (!/^\s+$/.test(piece) && !isName && isKey(tok.core, keys)) {
      pushText(tok.pre);
      parts.push({ blank: tok.core });
      pushText(tok.post);
    } else {
      pushText(piece);
    }
  }
  return parts;
}

// Đục lỗ cả đáp án đầy đủ của một câu; trả về các khối kèm mảnh chữ
export function buildCloze(syllabusQuestion, outlineQuestion) {
  const keys = buildKeySet(outlineQuestion);
  return syllabusQuestion.blocks.map((b) => ({ ...b, parts: clozeText(stripMarks(b.text), keys) }));
}
