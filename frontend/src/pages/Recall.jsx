import { useState } from "react";
import outline from "../data/outline.json";
import QuestionPicker from "../components/QuestionPicker.jsx";
import { branches, matchNode, nodeText } from "../utils/games.js";

// Gõ nhánh: đi lần lượt từng nhánh, tự nhớ và gõ các ý con theo thứ tự bất kỳ
function Walk({ q, onRestart }) {
  const [list] = useState(() => branches(q));
  const [index, setIndex] = useState(0);
  const [found, setFound] = useState([]); // vị trí ý đã gõ đúng
  const [shown, setShown] = useState(false);
  const [value, setValue] = useState("");
  const [miss, setMiss] = useState(false);
  const [total, setTotal] = useState(0);
  const branch = list[index];
  const all = list.reduce((sum, b) => sum + b.children.length, 0);

  if (!branch) {
    return (
      <section className="card result">
        <p className="result-score">{total}/{all}</p>
        <p className="muted">số ý bạn tự nhớ được.</p>
        <button type="button" className="btn btn-primary" onClick={onRestart}>Gõ lại</button>
      </section>
    );
  }
  const finished = shown || found.length === branch.children.length;

  // Chấm khi bấm Enter / nút, không chấm giữa lúc bộ gõ tiếng Việt đang ghép dấu
  const submit = (e) => {
    e.preventDefault();
    const hit = branch.children.findIndex((c, i) => !found.includes(i) && matchNode(value, c));
    if (hit < 0) return setMiss(value.trim() !== "");
    setFound([...found, hit]);
    setTotal(total + 1);
    setValue("");
  };
  const next = () => {
    setIndex(index + 1);
    setFound([]);
    setShown(false);
    setValue("");
    setMiss(false);
  };

  return (
    <section className="card">
      <p className="muted small">Nhánh {index + 1}/{list.length} · còn {branch.children.length - found.length} ý</p>
      <p className="crumb">{branch.path.join(" › ")}</p>
      <ul className="slots">
        {branch.children.map((c, i) => {
          const ok = found.includes(i);
          return (
            <li key={i} className="slot" data-state={ok ? "right" : shown ? "wrong" : "open"}>
              {ok || shown ? nodeText(c) : "…"}
            </li>
          );
        })}
      </ul>
      {finished ? (
        <button type="button" className="btn btn-primary next" onClick={next} autoFocus>
          {index + 1 === list.length ? "Xem kết quả" : "Nhánh tiếp"}
        </button>
      ) : (
        <>
          <form className="answer" onSubmit={submit}>
            <input
              value={value} onChange={(e) => { setValue(e.target.value); setMiss(false); }} aria-label="Gõ một ý" aria-invalid={miss}
              placeholder="Gõ một ý rồi Enter" autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="send" autoFocus
            />
            <button type="submit" className="btn btn-primary">Chấm</button>
          </form>
          <p className="muted small" role="status">{miss ? "Chưa khớp ý nào. Thử từ khóa khác." : "Gõ từ khóa chính là được, không cần đúng nguyên văn."}</p>
          <button type="button" className="btn btn-quiet" onClick={() => setShown(true)}>Chịu, xem đáp án</button>
        </>
      )}
    </section>
  );
}

export default function Recall() {
  const [questionId, setQuestionId] = useState(1);
  const [round, setRound] = useState(0);
  const q = outline.find((o) => o.id === questionId);
  return (
    <main className="page">
      <h1 className="page-title">Gõ nhánh</h1>
      <QuestionPicker questions={outline} value={questionId} onChange={setQuestionId} />
      <Walk key={`${questionId}-${round}`} q={q} onRestart={() => setRound(round + 1)} />
    </main>
  );
}
