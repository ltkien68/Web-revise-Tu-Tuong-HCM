import { useState } from "react";
import { isCorrect } from "../utils/text.js";

/**
 * Một ô đục lỗ.
 * - style "tap": chạm/Enter để hiện chữ.
 * - style "type": gõ từ khóa rồi Enter để chấm; sai 2 lần thì tự hiện đáp án.
 * Ô dài (cả câu, cả đoạn) luôn dùng kiểu chạm vì gõ lại cả đoạn không thực tế.
 */
export default function Blank({ answer, style }) {
  const [shown, setShown] = useState(false);
  const [input, setInput] = useState("");
  // "idle" | "wrong" | "right" | "given" (sai 2 lần, đã hiện đáp án)
  const [result, setResult] = useState("idle");
  const [misses, setMisses] = useState(0);

  if (style === "type" && answer.length <= 60) {
    if (result === "right" || result === "given") {
      return <span className={`blank-done ${result}`}>{answer}</span>;
    }
    // Chấm câu gõ; đúng thì chuyển con trỏ sang ô kế tiếp cho nhanh
    const check = (e) => {
      if (!input.trim()) return;
      if (isCorrect(input, answer)) {
        setResult("right");
        focusNext(e.target);
      } else if (misses >= 1) {
        setResult("given");
        focusNext(e.target);
      } else {
        setMisses(1);
        setResult("wrong");
      }
    };
    return (
      <input
        className={`blank-input ${result === "wrong" ? "wrong" : ""}`}
        // Độ rộng theo độ dài đáp án để gợi ý mà không lộ chữ
        style={{ width: `${Math.min(Math.max(answer.length, 4), 40) + 2}ch` }}
        value={input}
        aria-label={result === "wrong" ? "Ô trống, chưa đúng, thử lại" : "Ô trống, gõ từ khóa rồi Enter"}
        aria-invalid={result === "wrong"}
        autoCapitalize="off"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="next"
        onChange={(e) => {
          setInput(e.target.value);
          if (result === "wrong") setResult("idle");
        }}
        onKeyDown={(e) => e.key === "Enter" && check(e)}
      />
    );
  }

  return (
    <span
      className={`blank ${shown ? "shown" : ""}`}
      role="button"
      tabIndex={0}
      aria-label={shown ? answer : "Ô trống, bấm để hiện"}
      onClick={() => setShown(!shown)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setShown(!shown);
        }
      }}
    >
      {answer}
    </span>
  );
}

// Đưa con trỏ sang ô gõ tiếp theo trong trang (nếu còn)
function focusNext(current) {
  const inputs = [...document.querySelectorAll(".blank-input")];
  const next = inputs[inputs.indexOf(current) + 1];
  // Chờ React vẽ lại ô hiện tại thành chữ rồi mới chuyển
  if (next) requestAnimationFrame(() => next.focus());
}
