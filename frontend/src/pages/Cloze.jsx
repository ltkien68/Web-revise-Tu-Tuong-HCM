import { useMemo, useState } from "react";
import outline from "../data/outline.json";
import syllabus from "../data/syllabus.json";
import QuestionPicker from "../components/QuestionPicker.jsx";
import { buildCloze } from "../utils/cloze.js";
import { sameWord } from "../utils/text.js";

const MODE_KEY = "tthcm-cloze-mode";

// Ô trống kiểu chạm: chữ vẫn nằm trong DOM để giữ đúng độ rộng, nhưng bị che đến khi bấm.
// Dùng span (không phải button) để chữ không bị ép nguyên khối khi xuống dòng
function TapBlank({ text, shown, onReveal }) {
  const onKey = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onReveal();
    }
  };
  return (
    <span className="blank" role="button" tabIndex={0} data-shown={shown} onClick={onReveal} onKeyDown={onKey} aria-label={shown ? text : "Ô trống, bấm để hiện"}>
      <span aria-hidden="true">{text}</span>
    </span>
  );
}

// Ô trống kiểu gõ: chốt bằng phím cách, Enter hoặc rời ô; sai lần 1 báo đỏ, sai lần 2 hiện đáp án.
// Không chốt ngay khi đang gõ: bộ gõ tiếng Việt còn đang ghép dấu, nhảy ô lúc đó sẽ làm lặp / mất chữ
function TypeBlank({ text, shown, onReveal }) {
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState(0);
  const [result, setResult] = useState(null); // "ok" | "given"

  const accept = (kind) => {
    setResult(kind);
    onReveal();
  };
  const submit = (input) => {
    if (!input.value.trim()) return;
    if (sameWord(input.value, text)) {
      // Chuyển sang ô kế tiếp để gõ liền mạch trên điện thoại
      const inputs = [...input.closest("article").querySelectorAll(".blank-input")];
      inputs[inputs.indexOf(input) + 1]?.focus();
      accept("ok");
    } else if (wrong >= 1) accept("given");
    else setWrong(1);
  };
  const onChange = (e) => {
    const typed = e.target.value;
    setValue(typed.trimEnd());
    // Mỗi ô là một từ, nên phím cách nghĩa là đã gõ xong
    if (/\s$/.test(typed)) submit(e.target);
    else setWrong(0);
  };
  const onKey = (e) => {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
    e.preventDefault();
    submit(e.target);
  };
  const onBlur = (e) => sameWord(e.target.value, text) && accept("ok");

  if (shown) return <span className="blank" data-shown="true" data-result={result ?? "given"}>{text}</span>;
  return (
    <input
      className="blank-input" value={value} onChange={onChange} onKeyDown={onKey} onBlur={onBlur} data-wrong={wrong > 0}
      style={{ width: `${Math.max(text.length, 3) + 2}ch` }} aria-label="Ô trống, gõ đáp án"
      autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="next"
    />
  );
}

// Đục lỗ đáp án đầy đủ: ẩn các ý chính (từ trong khung xương), chỉ hiện từ nối
export default function Cloze() {
  const [questionId, setQuestionId] = useState(1);
  const [revealed, setRevealed] = useState(() => new Set());
  // Cách chơi: "tap" = chạm để hiện, "type" = gõ chữ; nhớ lựa chọn
  const [mode, setMode] = useState(() => localStorage.getItem(MODE_KEY) || "tap");
  const [round, setRound] = useState(0); // đổi số này để các ô gõ xóa sạch chữ đã nhập
  const blocks = useMemo(
    () => buildCloze(syllabus.find((q) => q.id === questionId), outline.find((q) => q.id === questionId)),
    [questionId]
  );
  const totalBlanks = useMemo(() => blocks.reduce((n, b) => n + b.parts.filter((p) => p.blank !== undefined).length, 0), [blocks]);

  const change = (id) => {
    setQuestionId(id);
    reset();
  };
  const reveal = (key) => setRevealed((prev) => new Set(prev).add(key));
  const reset = () => {
    setRevealed(new Set());
    setRound((r) => r + 1);
  };
  const pickMode = (m) => {
    setMode(m);
    localStorage.setItem(MODE_KEY, m);
    reset();
  };
  const showAll = () => setRevealed(new Set(blocks.flatMap((b, bi) => b.parts.flatMap((p, pi) => (p.blank !== undefined ? [`${bi}-${pi}`] : [])))));

  const Cell = mode === "type" ? TypeBlank : TapBlank;
  return (
    <main className="page">
      <h1 className="page-title">Đục lỗ đáp án</h1>
      <QuestionPicker questions={outline} value={questionId} onChange={change} />
      <div className="seg" role="group" aria-label="Cách ôn">
        <button type="button" aria-pressed={mode === "tap"} onClick={() => pickMode("tap")}>Chạm để hiện</button>
        <button type="button" aria-pressed={mode === "type"} onClick={() => pickMode("type")}>Gõ chữ</button>
      </div>
      <div className="toolbar">
        <span className="muted small">Đã mở {revealed.size}/{totalBlanks} ô</span>
        <span className="spacer" />
        <button type="button" className="btn btn-quiet" onClick={reset}>Làm lại</button>
        <button type="button" className="btn btn-quiet" onClick={showAll}>Hiện hết</button>
      </div>
      <article className="card reading" key={round}>
        {blocks.map((b, bi) => {
          const Tag = b.t === "h" ? "h3" : "p";
          return (
            <Tag key={bi} className={b.t === "li" ? "a-li" : b.t === "h" ? "a-h" : undefined} data-ind={b.t === "li" ? Math.min(b.ind, 2) : undefined}>
              {b.parts.map((p, pi) =>
                p.blank !== undefined ? (
                  <Cell key={pi} text={p.blank} shown={revealed.has(`${bi}-${pi}`)} onReveal={() => reveal(`${bi}-${pi}`)} />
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
