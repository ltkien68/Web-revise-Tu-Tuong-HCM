import { useState } from "react";
import outline from "../data/outline.json";
import QuestionPicker from "../components/QuestionPicker.jsx";
import { buildOdd, buildPick } from "../utils/games.js";

// Một lượt trắc nghiệm; đổi key ở ngoài là có bộ đề mới
function Round({ build, ask, questionId, onRestart }) {
  const [items] = useState(() => build(outline, questionId));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const item = items[index];

  if (!item) {
    return (
      <section className="card result">
        <p className="result-score">{score}/{items.length}</p>
        <p className="muted">{score === items.length ? "Trọn điểm. Sang trò khác nhé." : "Làm lại để nhớ chắc hơn."}</p>
        <button type="button" className="btn btn-primary" onClick={onRestart}>Làm bộ mới</button>
      </section>
    );
  }
  const choose = (i) => {
    if (picked !== null) return; // đã chọn rồi thì khóa
    setPicked(i);
    if (i === item.answer) setScore((s) => s + 1);
  };
  return (
    <section className="card" key={index}>
      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={index}>
        <span style={{ transform: `scaleX(${index / items.length})` }} />
      </div>
      <p className="muted small">{index + 1}/{items.length} · {ask}</p>
      <p className="quiz-stem">{item.path.join(" › ")}</p>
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
        <button type="button" className="btn btn-primary next" onClick={() => { setIndex(index + 1); setPicked(null); }}>
          {index + 1 === items.length ? "Xem điểm" : "Câu tiếp"}
        </button>
      )}
    </section>
  );
}

// Khung chung của hai trò chọn: tiêu đề, chọn đề, lượt chơi
function ChoicePage({ title, ...props }) {
  const [questionId, setQuestionId] = useState(null);
  const [round, setRound] = useState(0);
  return (
    <main className="page">
      <h1 className="page-title">{title}</h1>
      <QuestionPicker questions={outline} value={questionId} onChange={setQuestionId} allowAll />
      <Round key={`${questionId}-${round}`} {...props} questionId={questionId} onRestart={() => setRound(round + 1)} />
    </main>
  );
}

export const PickAnswer = () => <ChoicePage title="Chọn đáp án" ask="Ý nào thuộc nhánh này?" build={buildPick} />;
export const OddOne = () => <ChoicePage title="Tìm ý lạc" ask="Ý nào KHÔNG thuộc nhánh này?" build={buildOdd} />;
