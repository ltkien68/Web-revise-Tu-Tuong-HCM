import { useState } from "react";
import { plain } from "../utils/text.js";

/**
 * Thẻ lật: mặt trước là đề bài, mặt sau là khung ý (đề mục lớn + ý nhỏ).
 * Đổi câu thì component được gắn key mới nên tự lật về mặt trước.
 */
export default function Flashcard({ question }) {
  const [flipped, setFlipped] = useState(false);
  const flip = () => setFlipped(!flipped);
  // Khung ý: chỉ lấy các mục có tiêu đề, kèm các ý nhỏ (Heading3) bên trong
  const outline = question.sections
    .filter((s) => s.heading)
    .map((s) => ({ heading: plain(s.heading), points: s.blocks.filter((b) => b.t === "h3").map((b) => plain(b.text)) }));

  return (
    <div
      className={`flip ${flipped ? "flipped" : ""}`}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={flipped ? "Mặt sau: khung ý. Bấm để lật lại" : "Mặt trước: đề bài. Bấm để lật"}
      onClick={flip}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          flip();
        }
      }}
    >
      <div className="flip-inner">
        <div className="face front" aria-hidden={flipped}>
          <span className="face-tag">Câu {question.id}</span>
          <p className="face-q">{question.title}</p>
          <span className="face-hint">Nhớ ra {outline.length} đề mục chưa? Bấm để lật</span>
        </div>
        <div className="face back" aria-hidden={!flipped}>
          <span className="face-tag">Khung ý · {outline.length} đề mục</span>
          <ol className="face-list">
            {outline.map((o, i) => (
              <li key={i}>
                {o.heading.replace(/^\d+\.\s*/, "")}
                {o.points.length > 0 && (
                  <ul>
                    {o.points.map((p, k) => <li key={k}>{p}</li>)}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
