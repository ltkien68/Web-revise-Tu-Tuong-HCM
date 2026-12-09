// Hàng chip chọn câu 1..11 (cuộn ngang trên điện thoại), kèm đề bài câu đang chọn
export default function QuestionPicker({ questions, value, onChange, allowAll = false }) {
  const current = questions.find((q) => q.id === value);
  return (
    <div className="picker">
      <div className="chips" role="group" aria-label="Chọn câu">
        {allowAll && (
          <button type="button" className="chip" aria-pressed={value === null} onClick={() => onChange(null)}>
            Tất cả
          </button>
        )}
        {questions.map((q) => (
          <button key={q.id} type="button" className="chip chip-num" aria-pressed={value === q.id} onClick={() => onChange(q.id)} aria-label={`Câu ${q.id}`}>
            {q.id}
          </button>
        ))}
      </div>
      <p className="picker-title">{current ? `Câu ${current.id}. ${current.title}` : "Trộn ý từ mọi câu"}</p>
    </div>
  );
}
