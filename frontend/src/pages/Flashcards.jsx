import { useState } from "react";
import outline from "../data/outline.json";
import OutlineTree from "../components/OutlineTree.jsx";
import QuestionPicker from "../components/QuestionPicker.jsx";

// Vị trí chèn lại thẻ trong hàng đợi: Quên = cuối hàng, Nhớ mờ = vài thẻ nữa sẽ gặp lại
const REINSERT_AT = { forgot: Infinity, fuzzy: 3 };

// Flashcard ý chính: mặt trước là đề bài, mặt sau là khung xương
export default function Flashcards() {
  const [questionId, setQuestionId] = useState(null);
  const makeDeck = (id) => outline.filter((q) => !id || q.id === id).map((q) => q.id);
  const [queue, setQueue] = useState(() => makeDeck(null));
  const [flipped, setFlipped] = useState(false);
  const [mastered, setMastered] = useState(0);
  const total = questionId ? 1 : outline.length;

  const reset = (id) => {
    setQuestionId(id);
    setQueue(makeDeck(id));
    setFlipped(false);
    setMastered(0);
  };
  // Chấm thẻ: Thuộc thì bỏ khỏi hàng; còn lại chèn lại để gặp tiếp
  const rate = (grade) => {
    const [current, ...rest] = queue;
    if (grade === "known") setMastered((m) => m + 1);
    else rest.splice(Math.min(REINSERT_AT[grade], rest.length), 0, current);
    setQueue(rest);
    setFlipped(false);
  };

  const card = outline.find((q) => q.id === queue[0]);

  return (
    <main className="page">
      <h1 className="page-title">Flashcard ý chính</h1>
      <QuestionPicker questions={outline} value={questionId} onChange={reset} allowAll />

      {!card ? (
        <section className="card result">
          <p className="result-score">Xong</p>
          <p className="muted">Bạn đã thuộc {mastered}/{total} thẻ.</p>
          <button type="button" className="btn btn-primary" onClick={() => reset(questionId)}>Học lại</button>
        </section>
      ) : (
        <>
          <p className="muted small deck-count">Còn {queue.length} thẻ · đã thuộc {mastered}</p>
          <div className="flip" data-flipped={flipped}>
            <button type="button" className="flip-inner" onClick={() => setFlipped((f) => !f)} aria-pressed={flipped} aria-label="Lật thẻ">
              <span className="face face-front" aria-hidden={flipped}>
                <small>Câu {card.id}</small>
                <strong>{card.title}</strong>
                <em>Chạm để lật</em>
              </span>
              <span className="face face-back" aria-hidden={!flipped}>
                <small>Khung xương · Câu {card.id}</small>
                {card.tip && <p className="tip"><b>Mẹo nhớ:</b> {card.tip}</p>}
                <OutlineTree nodes={card.nodes} />
              </span>
            </button>
          </div>
          <div className="rate" data-visible={flipped} inert={!flipped}>
            <button type="button" className="btn rate-forgot" onClick={() => rate("forgot")}>Quên</button>
            <button type="button" className="btn rate-fuzzy" onClick={() => rate("fuzzy")}>Nhớ mờ</button>
            <button type="button" className="btn rate-known" onClick={() => rate("known")}>Thuộc</button>
          </div>
        </>
      )}
    </main>
  );
}
