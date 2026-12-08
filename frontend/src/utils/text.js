// Xử lý chữ của đáp án: tách từ khóa [[...]] và so khớp câu trả lời người học gõ.

/**
 * Tách chuỗi có đánh dấu [[từ khóa]] thành các đoạn.
 * @param {string} text  ví dụ "Năm [[1858]], Pháp xâm lược"
 * @returns {{text: string, key: boolean}[]}  key = true nếu là từ khóa
 */
export function splitKeywords(text) {
  return text
    .split(/(\[\[.+?\]\])/)
    .filter(Boolean)
    .map((part) => (part.startsWith("[[") ? { text: part.slice(2, -2), key: true } : { text: part, key: false }));
}

/** Bỏ dấu [[ ]] để lấy chữ thuần. */
export function plain(text) {
  return text.replace(/\[\[(.+?)\]\]/g, "$1");
}

/**
 * Chuẩn hóa để so khớp: thống nhất dạng Unicode, chữ thường, bỏ ngoặc kép,
 * gộp khoảng trắng và dấu gạch. Vẫn giữ dấu tiếng Việt vì dấu là một phần kiến thức.
 */
export function normalize(s) {
  return s
    .normalize("NFC")
    .toLowerCase()
    .replace(/["“”'‘’]/g, "")
    .replace(/\s*[-–—]\s*/g, "-")
    .replace(/\s+/g, " ")
    .replace(/^[\s.,;:]+|[\s.,;:]+$/g, "");
}

/** Câu gõ có khớp đáp án không (không phân biệt hoa/thường, khoảng trắng thừa). */
export function isCorrect(input, answer) {
  return normalize(input) === normalize(answer);
}
