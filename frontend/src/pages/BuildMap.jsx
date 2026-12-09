import { useEffect, useRef, useState } from "react";
import outline from "../data/outline.json";
import QuestionPicker from "../components/QuestionPicker.jsx";
import { flatten, nodeText, slotOptions } from "../utils/games.js";

// Lắp sơ đồ của một câu từ trên xuống: mỗi ô chọn 1 trong 4 ý
function Board({ q, onRestart }) {
  const [slots] = useState(() => flatten(q));
  const [index, setIndex] = useState(0);
  const [options, setOptions] = useState(() => slotOptions(outline, q, slots, 0));
  const [wrong, setWrong] = useState([]); // các lựa chọn sai của ô hiện tại
  const [mistakes, setMistakes] = useState(0);
  const current = useRef(null);
  const done = index >= slots.length;

  // Giữ ô đang làm trong tầm nhìn, phía trên bảng chọn
  useEffect(() => {
    if (index) current.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [index]);

  const choose = (text) => {
    if (text !== nodeText(slots[index].node)) {
      if (!wrong.includes(text)) setMistakes(mistakes + 1);
      setWrong([...wrong, text]);
      return;
    }
    setWrong([]);
    setIndex(index + 1);
    if (index + 1 < slots.length) setOptions(slotOptions(outline, q, slots, index + 1));
  };

  return (
    <>
      <p className="muted small">Đã lắp {index}/{slots.length} ô · chọn sai {mistakes} lần</p>
      <ul className="slots">
        {slots.map((s, i) => (
          <li key={i} ref={i === index ? current : null} className="slot" style={{ "--depth": s.depth }} data-state={i < index ? "done" : i === index ? "current" : "open"}>
            {i < index ? nodeText(s.node) : i === index ? "Ô này là gì?" : "…"}
          </li>
        ))}
      </ul>
      {done ? (
        <section className="card result">
          <p className="muted">Xong sơ đồ, chọn sai {mistakes} lần.</p>
          <button type="button" className="btn btn-primary" onClick={onRestart}>Lắp lại</button>
        </section>
      ) : (
        <div className="dock">
          <div className="options">
            {options.map((opt) => (
              <button key={opt} type="button" className="option" data-state={wrong.includes(opt) ? "wrong" : ""} onClick={() => choose(opt)}>
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

export default function BuildMap() {
  const [questionId, setQuestionId] = useState(1);
  const [round, setRound] = useState(0);
  const q = outline.find((o) => o.id === questionId);
  return (
    <main className="page">
      <h1 className="page-title">Lắp sơ đồ</h1>
      <QuestionPicker questions={outline} value={questionId} onChange={setQuestionId} />
      <Board key={`${questionId}-${round}`} q={q} onRestart={() => setRound(round + 1)} />
    </main>
  );
}
