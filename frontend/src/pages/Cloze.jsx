import { useMemo, useState } from "react";
import outline from "../data/outline.json";
import syllabus from "../data/syllabus.json";
import QuestionPicker from "../components/QuestionPicker.jsx";
import { buildCloze } from "../utils/cloze.js";

// Ô trống: chữ vẫn nằm trong DOM để giữ đúng độ rộng, nhưng bị che đến khi bấm.
// Dùng span (không phải button) để ô dài tự xuống dòng được trên màn hình hẹp
function Blank({ text, shown, onToggle }) {
  const onKey = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onToggle();
    }
  };
  return (
    <span className="blank" role="button" tabIndex={0} data-shown={shown} onClick={onToggle} onKeyDown={onKey} aria-label={shown ? text : "Ô trống, bấm để hiện"}>
      <span aria-hidden="true">{text}</span>
    </span>
  );
}

// Đục lỗ đáp án đầy đủ: ẩn các ý chính (từ trong khung xương), chỉ hiện từ nối
export default function Cloze() {
  const [questionId, setQuestionId] = useState(1);
  const [revealed, setRevealed] = useState(() => new Set());
  const blocks = useMemo(
    () => buildCloze(syllabus.find((q) => q.id === questionId), outline.find((q) => q.id === questionId)),
    [questionId]
  );
  const totalBlanks = useMemo(() => blocks.reduce((n, b) => n + b.parts.filter((p) => p.blank !== undefined).length, 0), [blocks]);

  const change = (id) => {
    setQuestionId(id);
    setRevealed(new Set());
  };
  const toggle = (key) =>
    setRevealed((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  const showAll = () => setRevealed(new Set(blocks.flatMap((b, bi) => b.parts.flatMap((p, pi) => (p.blank !== undefined ? [`${bi}-${pi}`] : [])))));

  return (
    <main className="page">
      <h1 className="page-title">Đục lỗ đáp án</h1>
      <QuestionPicker questions={outline} value={questionId} onChange={change} />
      <div className="toolbar">
        <span className="muted small">Đã mở {revealed.size}/{totalBlanks} ô</span>
        <span className="spacer" />
        <button type="button" className="btn btn-quiet" onClick={() => setRevealed(new Set())}>Ẩn hết</button>
        <button type="button" className="btn btn-quiet" onClick={showAll}>Hiện hết</button>
      </div>
      <article className="card reading">
        {blocks.map((b, bi) => {
          const Tag = b.t === "h" ? "h3" : "p";
          return (
            <Tag key={bi} className={b.t === "li" ? "a-li" : b.t === "h" ? "a-h" : undefined} data-ind={b.t === "li" ? Math.min(b.ind, 2) : undefined}>
              {b.parts.map((p, pi) =>
                p.blank !== undefined ? (
                  <Blank key={pi} text={p.blank} shown={revealed.has(`${bi}-${pi}`)} onToggle={() => toggle(`${bi}-${pi}`)} />
                ) : (
                  p.text
                )
              )}
            </Tag>
          );
        })}
      </article>
    </main>
  );
}
