import { useState } from "react";
import syllabus from "../data/syllabus.json";
import { splitBold } from "../utils/text.js";

// Một đoạn đáp án: chữ đậm trong Word giữ nguyên đậm
function Rich({ text }) {
  return splitBold(text).map((s, i) => (s.bold ? <strong key={i}>{s.text}</strong> : s.text));
}

function Answer({ blocks }) {
  return blocks.map((b, i) => {
    if (b.t === "li") return <p key={i} className="a-li" data-ind={Math.min(b.ind, 2)}><Rich text={b.text} /></p>;
    if (b.t === "h") return <h3 key={i} className="a-h"><Rich text={b.text} /></h3>;
    return <p key={i}><Rich text={b.text} /></p>;
  });
}

// Trang Đề cương: danh sách câu hỏi, bấm để sổ đáp án đầy đủ
export default function Syllabus() {
  const [open, setOpen] = useState(() => new Set());
  const toggle = (id) =>
    setOpen((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  return (
    <main className="page">
      <h1 className="page-title">Đề cương</h1>
      <p className="page-lead">{syllabus.length} câu tự luận. Bấm vào câu hỏi để xem đáp án đầy đủ.</p>
      <ol className="q-list">
        {syllabus.map((q) => {
          const isOpen = open.has(q.id);
          return (
            <li key={q.id} className="q" data-open={isOpen}>
              <button type="button" className="q-head" aria-expanded={isOpen} aria-controls={`answer-${q.id}`} onClick={() => toggle(q.id)}>
                <span className="q-num">{q.id}</span>
                <span className="q-title">{q.title}</span>
                <svg className="q-chev" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              {/* Lớp ngoài đổi hàng lưới 0fr -> 1fr; lớp trong cắt nội dung; chữ hiện dần bằng opacity + translate */}
              <div className="q-body" id={`answer-${q.id}`} inert={!isOpen}>
                <div className="q-clip">
                  <div className="q-content">
                    <Answer blocks={q.blocks} />
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
