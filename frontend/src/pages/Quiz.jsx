import { useMemo, useState } from "react";
import outline from "../data/outline.json";
import QuestionPicker from "../components/QuestionPicker.jsx";
import { buildQuiz } from "../utils/quiz.js";

// Trắc nghiệm ý chính: đưa một ý nhỏ, chọn mục lớn của khung xương chứa nó
export default function Quiz() {
  const [questionId, setQuestionId] = useState(null);
  const [round, setRound] = useState(0); // đổi số này để tạo bộ đề mới
  const items = useMemo(() => buildQuiz(outline, questionId), [questionId, round]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);

  const restart = () => {
    setRound((r) => r + 1);
    setIndex(0);
    setPicked(null);
    setScore(0);
  };
  const changeQuestion = (id) => {
    setQuestionId(id);
    setIndex(0);
    setPicked(null);
    setScore(0);
  };
  const choose = (i) => {
    if (picked !== null) return; // đã chọn rồi thì khóa
    setPicked(i);
    if (i === items[index].answer) setScore((s) => s + 1);
  };

  const done = index >= items.length;
  const item = items[index];

  return (
    <main className="page">
      <h1 className="page-title">Trắc nghiệm ý chính</h1>
      <QuestionPicker questions={outline} value={questionId} onChange={changeQuestion} allowAll />

      {done ? (
        <section className="card result">
          <p className="result-score">{score}/{items.length}</p>
          <p className="muted">{score === items.length ? "Trọn điểm. Sang công cụ khác nhé." : "Làm lại để nhớ chắc hơn."}</p>
          <button type="button" className="btn btn-primary" onClick={restart}>Làm bộ mới</button>
        </section>
      ) : (
        <section className="card" key={`${round}-${index}`}>
          <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={index}>
            <span style={{ transform: `scaleX(${index / items.length})` }} />
          </div>
          <p className="muted small">Câu {index + 1}/{items.length} · thuộc Câu {item.qid}</p>
          <p className="quiz-stem">{item.stem}</p>
          <p className="muted small">Ý này nằm trong mục nào?</p>
          <div className="options">
            {item.options.map((opt, i) => {
              const state = picked === null ? "" : i === item.answer ? "right" : i === picked ? "wrong" : "dim";
              return (
                <button key={i} type="button" className="option" data-state={state} onClick={() => choose(i)} aria-disabled={picked !== null}>
                  {opt}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <button type="button" className="btn btn-primary next" onClick={() => { setIndex((n) => n + 1); setPicked(null); }}>
              {index + 1 === items.length ? "Xem điểm" : "Câu tiếp"}
            </button>
          )}
        </section>
      )}
    </main>
  );
}
