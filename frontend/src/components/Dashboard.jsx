// Bảng tổng quan: số câu đã thuộc và danh sách câu chia theo 2 ngày ôn

export const STATUS = ["Chưa học", "Quên", "Nhớ mờ", "Thuộc"];

/**
 * @param {{questions: object[], progress: Record<number, number>, onOpen: (index: number) => void, onReset: () => void}} props
 */
export default function Dashboard({ questions, progress, onOpen, onReset }) {
  const statusOf = (q) => progress[q.id] || 0;
  const count = (s) => questions.filter((q) => statusOf(q) === s).length;
  // Chia đôi danh sách câu cho 2 ngày
  const half = Math.ceil(questions.length / 2);
  const days = [
    ["Ngày 1", questions.slice(0, half)],
    ["Ngày 2", questions.slice(half)],
  ];
  // "Ôn tiếp" mở câu đầu tiên chưa thuộc
  const next = Math.max(questions.findIndex((q) => statusOf(q) < 3), 0);
  const learned = count(3);

  return (
    <div className="wrap">
      <header className="hello">
        <div>
          <h1>Ôn Tư tưởng Hồ Chí Minh trong 2 ngày</h1>
          <p>
            {learned}/{questions.length} câu đã thuộc · tiến độ lưu trên trình duyệt này
          </p>
        </div>
        <button className="btn" onClick={() => onOpen(next)}>
          {learned === questions.length ? "Ôn lại từ đầu" : "Ôn tiếp"}
        </button>
      </header>

      <div className="stats">
        <div className="stat good"><b>{learned}</b><span>Thuộc</span></div>
        <div className="stat mid"><b>{count(2)}</b><span>Nhớ mờ</span></div>
        <div className="stat bad"><b>{count(1) + count(0)}</b><span>Quên / chưa học</span></div>
      </div>

      {days.map(([day, list]) => (
        <section className="day" key={day}>
          <h2>{day} · {list.length} câu</h2>
          <div className="rows">
            {list.map((q) => {
              const s = statusOf(q);
              return (
                <button className="row" key={q.id} onClick={() => onOpen(questions.indexOf(q))}>
                  <span className="row-num">{q.id}</span>
                  <span className="row-title">{q.title}</span>
                  <span className={`pill s${s}`}>{STATUS[s]}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}

      {Object.keys(progress).length > 0 && (
        <button className="link-btn" onClick={() => confirm("Xóa toàn bộ tiến độ đã lưu?") && onReset()}>
          Xóa tiến độ
        </button>
      )}
    </div>
  );
}
