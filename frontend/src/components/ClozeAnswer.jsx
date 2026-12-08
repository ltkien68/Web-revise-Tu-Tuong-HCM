import Blank from "./Blank.jsx";
import { plain, splitKeywords } from "../utils/text.js";

// Nhãn các mức đục lỗ, dùng cho nút chọn mức
export const LEVELS = [
  { label: "Đầy đủ", hint: "Đọc đáp án mẫu" },
  { label: "Mức 1", hint: "Ẩn từ khóa" },
  { label: "Mức 2", hint: "Chỉ còn khung ý" },
  { label: "Mức 3", hint: "Chỉ còn đề mục lớn" },
];

/**
 * Đáp án mẫu của một câu, đục lỗ theo mức:
 * 0 đầy đủ · 1 ẩn từ khóa · 2 giữ đề mục + ý nhỏ, ẩn nội dung · 3 chỉ giữ đề mục lớn.
 * @param {{question: object, level: number, blankStyle: "tap"|"type"}} props
 */
export default function ClozeAnswer({ question, level, blankStyle }) {
  return (
    <div className="answer">
      {question.sections.map((sec, i) => (
        <section key={i} className="ans-section">
          {sec.heading && (
            <h3 className="ans-h2">
              <Rich text={sec.heading} level={level === 1 ? 1 : 0} blankStyle={blankStyle} />
            </h3>
          )}
          {groupLists(sec.blocks).map((b, j) => (
            <Block key={j} block={b} level={level} blankStyle={blankStyle} />
          ))}
        </section>
      ))}
    </div>
  );
}

// Một khối nội dung: ý nhỏ, đoạn văn, danh sách hoặc bảng
function Block({ block, level, blankStyle }) {
  // Ở mức 2–3, cả đoạn bị che thành một ô chạm để hiện
  const whole = (text) => <Blank answer={plain(text)} style="tap" />;
  const rich = (text) => <Rich text={text} level={level} blankStyle={blankStyle} />;

  if (block.t === "h3") {
    return <h4 className="ans-h3">{level === 3 ? whole(block.text) : rich(level === 2 ? plain(block.text) : block.text)}</h4>;
  }
  if (block.t === "p") {
    return <p className="ans-p">{level >= 2 ? whole(block.text) : rich(block.text)}</p>;
  }
  if (block.t === "list") {
    return (
      <ul className="ans-list">
        {block.items.map((it, k) => (
          <li key={k} className={it.level ? "sub" : ""}>
            {level >= 2 ? whole(it.text) : rich(it.text)}
          </li>
        ))}
      </ul>
    );
  }
  // Bảng: dòng đầu và cột đầu là nhãn, luôn hiện; các ô còn lại đục lỗ theo mức
  const [head, ...rows] = block.rows;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{head.map((c, k) => <th key={k}>{plain(c)}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((c, k) => (
                <td key={k}>{k === 0 ? plain(c) : level >= 2 ? whole(c) : rich(c)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Chữ có từ khóa: mức 1 thay từ khóa bằng ô trống, mức khác hiện chữ thuần
function Rich({ text, level, blankStyle }) {
  if (level !== 1) return plain(text);
  return splitKeywords(text).map((part, i) =>
    part.key ? <Blank key={i} answer={part.text} style={blankStyle} /> : <span key={i}>{part.text}</span>,
  );
}

// Gom các gạch đầu dòng liền nhau thành một danh sách để hiển thị đúng ngữ nghĩa <ul>
function groupLists(blocks) {
  const out = [];
  for (const b of blocks) {
    if (b.t !== "li") out.push(b);
    else if (out.at(-1)?.t === "list") out.at(-1).items.push(b);
    else out.push({ t: "list", items: [b] });
  }
  return out;
}
