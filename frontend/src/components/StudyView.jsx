import { useState } from "react";
import ClozeAnswer, { LEVELS } from "./ClozeAnswer.jsx";
import Flashcard from "./Flashcard.jsx";

/**
 * Màn hình học một câu: chọn dạng ôn (đục lỗ / thẻ lật), mức đục lỗ, kiểu ô trống,
 * rồi tự chấm Quên / Nhớ mờ / Thuộc để chuyển câu.
 */
export default function StudyView({ questions, index, settings, setSettings, onRate, onGo, onHome }) {
  const q = questions[index];
  const { mode, level, blankStyle } = settings;
  // Tăng số này để vẽ lại các ô trống từ đầu (làm lại câu)
  const [round, setRound] = useState(0);
  const set = (patch) => setSettings({ ...settings, ...patch });

  return (
    <div className="wrap">
      <div className="study-top">
        <button className="icon-btn" onClick={onHome} aria-label="Về bảng tiến độ">←</button>
        <div className="seg tabs" role="group" aria-label="Dạng ôn">
          <button aria-pressed={mode === "cloze"} onClick={() => set({ mode: "cloze" })}>Đục lỗ</button>
          <button aria-pressed={mode === "card"} onClick={() => set({ mode: "card" })}>Thẻ lật</button>
        </div>
        <span className="counter">Câu {index + 1}/{questions.length}</span>
      </div>

      {mode === "cloze" ? (
        <section className="panel" key={`${q.id}-${level}-${blankStyle}-${round}`}>
          <span className="q-meta">Câu {q.id}</span>
          <h1 className="q-title">{q.title}</h1>
          <div className="toolbar">
            <div className="seg" role="group" aria-label="Mức đục lỗ">
              {LEVELS.map((l, i) => (
                <button key={i} aria-pressed={level === i} title={l.hint} onClick={() => set({ level: i })}>
                  {l.label}
                </button>
              ))}
            </div>
            {level === 1 && (
              <div className="seg" role="group" aria-label="Kiểu ô trống">
                <button aria-pressed={blankStyle === "tap"} onClick={() => set({ blankStyle: "tap" })}>Chạm để hiện</button>
                <button aria-pressed={blankStyle === "type"} onClick={() => set({ blankStyle: "type" })}>Gõ để chấm</button>
              </div>
            )}
          </div>
          <p className="hint">
            {LEVELS[level].hint}
            {level === 1 && blankStyle === "type" ? " · gõ rồi Enter, sai 2 lần sẽ hiện đáp án" : level > 0 ? " · bấm ô xám để xem" : ""}
            {level > 0 && <button className="link-btn" onClick={() => setRound(round + 1)}>Làm lại</button>}
          </p>
          <ClozeAnswer question={q} level={level} blankStyle={blankStyle} />
        </section>
      ) : (
        <Flashcard key={q.id} question={q} />
      )}

      <div className="rate" role="group" aria-label="Bạn nhớ câu này đến đâu?">
        <button data-rate="1" onClick={() => onRate(1)}>Quên</button>
        <button data-rate="2" onClick={() => onRate(2)}>Nhớ mờ</button>
        <button data-rate="3" onClick={() => onRate(3)}>Thuộc</button>
      </div>
      <div className="nav">
        <button className="btn ghost" disabled={index === 0} onClick={() => onGo(index - 1)}>← Câu trước</button>
        <button className="btn ghost" disabled={index === questions.length - 1} onClick={() => onGo(index + 1)}>Câu sau →</button>
      </div>
    </div>
  );
}
