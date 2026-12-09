// Tiện ích chữ: tách chữ đậm, xóa dấu **, chuẩn hóa để so khớp từ.

// Tách "a **b** c" thành [{text:"a ",bold:false},{text:"b",bold:true},...] để hiển thị <strong>
export function splitBold(text) {
  return text
    .split("**")
    .map((part, i) => ({ text: part, bold: i % 2 === 1 }))
    .filter((s) => s.text);
}

// Bỏ dấu ** để lấy chữ thường
export function stripMarks(text) {
  return text.replace(/\*\*/g, "");
}

// Chuẩn hóa một từ để so khớp: NFC, chữ thường (giữ dấu tiếng Việt vì dấu đổi nghĩa)
export function normalize(word) {
  return word.normalize("NFC").toLowerCase();
}

// So đáp án người gõ: không phân biệt hoa thường và vị trí dấu thanh ("hoá" = "hóa", "thuỷ" = "thủy").
// Cách làm: tách dấu thanh khỏi chữ rồi dồn về cuối từ; dấu mũ, móc, trăng vẫn được giữ
const TONES = /[\u0300\u0301\u0303\u0309\u0323]/g;
export function sameWord(a, b) {
  const key = (w) => {
    const d = normalize(w.trim()).normalize("NFD");
    return d.replace(TONES, "") + (d.match(TONES) ?? []).join("");
  };
  return key(a) === key(b);
}

// Trộn mảng bằng Fisher–Yates (rng truyền vào để test được)
export function shuffle(items, rng = Math.random) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
