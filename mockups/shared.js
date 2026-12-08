// Dữ liệu và logic dùng chung cho 3 mẫu giao diện.
// Nội dung dưới đây là MẪU TẠM, sẽ thay bằng câu hỏi/đáp án từ file Word.
// Trong đáp án, [[...]] đánh dấu từ khóa sẽ bị đục lỗ ở mức 1.

const QUESTIONS = [
  {
    id: 1,
    chapter: "Chương 2",
    title: "Trình bày cơ sở hình thành tư tưởng Hồ Chí Minh.",
    points: [
      { head: "Cơ sở thực tiễn", body: "Việt Nam cuối thế kỷ XIX – đầu thế kỷ XX là xã hội [[thuộc địa nửa phong kiến]]; các phong trào yêu nước theo [[hệ tư tưởng phong kiến]] và [[dân chủ tư sản]] đều thất bại. Thế giới: [[Cách mạng Tháng Mười Nga]] (1917) thành công, mở ra thời đại mới." },
      { head: "Cơ sở lý luận", body: "Giá trị [[truyền thống dân tộc]], nổi bật là [[chủ nghĩa yêu nước]]; [[tinh hoa văn hóa]] phương Đông và phương Tây; [[chủ nghĩa Mác – Lênin]] là cơ sở quyết định bản chất cách mạng, khoa học." },
      { head: "Nhân tố chủ quan", body: "[[Tư duy độc lập]], tự chủ, sáng tạo; [[khổ công học tập]]; tâm hồn nhà yêu nước chân chính, [[thương dân]], sẵn sàng hy sinh vì độc lập dân tộc." },
    ],
  },
  {
    id: 2,
    chapter: "Chương 3",
    title: "Phân tích tư tưởng Hồ Chí Minh về độc lập dân tộc.",
    points: [
      { head: "Quyền thiêng liêng", body: "Độc lập, tự do là [[quyền thiêng liêng]], bất khả xâm phạm của mọi dân tộc: “Không có gì quý hơn [[độc lập, tự do]]”." },
      { head: "Gắn với hạnh phúc nhân dân", body: "Độc lập dân tộc phải gắn liền với [[tự do, cơm no, áo ấm]] và [[hạnh phúc]] của nhân dân." },
      { head: "Độc lập thật sự", body: "Phải là nền độc lập [[thật sự, hoàn toàn]], triệt để trên mọi lĩnh vực." },
      { head: "Thống nhất, toàn vẹn", body: "Độc lập gắn liền với [[thống nhất Tổ quốc]] và [[toàn vẹn lãnh thổ]]." },
    ],
  },
  {
    id: 3,
    chapter: "Chương 5",
    title: "Trình bày tư tưởng Hồ Chí Minh về đại đoàn kết toàn dân tộc.",
    points: [
      { head: "Vai trò", body: "Đại đoàn kết là [[vấn đề chiến lược]], quyết định thành công của cách mạng; là [[mục tiêu, nhiệm vụ hàng đầu]] của Đảng." },
      { head: "Lực lượng", body: "Đoàn kết [[toàn dân]], lấy [[liên minh công – nông – trí thức]] làm nền tảng." },
      { head: "Hình thức tổ chức", body: "[[Mặt trận dân tộc thống nhất]] là hình thức tổ chức của khối đại đoàn kết." },
      { head: "Nguyên tắc", body: "[[Hiệp thương dân chủ]]; đoàn kết lâu dài, chặt chẽ, [[đoàn kết thật sự]], chân thành." },
    ],
  },
];

const QUIZ = [
  { q: "Cơ sở lý luận nào quyết định bản chất cách mạng, khoa học của tư tưởng Hồ Chí Minh?", options: ["Chủ nghĩa yêu nước", "Chủ nghĩa Mác – Lênin", "Tinh hoa văn hóa phương Đông", "Tư tưởng dân chủ tư sản"], answer: 1, ref: 1 },
  { q: "Sự kiện thế giới nào mở ra thời đại mới, tác động đến sự hình thành tư tưởng Hồ Chí Minh?", options: ["Cách mạng Pháp 1789", "Chiến tranh thế giới thứ nhất", "Cách mạng Tháng Mười Nga 1917", "Cách mạng Tân Hợi 1911"], answer: 2, ref: 1 },
  { q: "Theo Hồ Chí Minh, độc lập dân tộc phải gắn liền với điều gì của nhân dân?", options: ["Tự do, hạnh phúc", "Quyền sở hữu ruộng đất", "Quyền bầu cử", "Phát triển công nghiệp"], answer: 0, ref: 2 },
  { q: "Lực lượng làm nền tảng của khối đại đoàn kết toàn dân tộc là gì?", options: ["Giai cấp công nhân", "Liên minh công – nông – trí thức", "Tầng lớp trí thức", "Mặt trận dân tộc thống nhất"], answer: 1, ref: 3 },
  { q: "Hình thức tổ chức của khối đại đoàn kết toàn dân tộc là:", options: ["Quốc hội", "Công đoàn", "Mặt trận dân tộc thống nhất", "Hội đồng nhân dân"], answer: 2, ref: 3 },
];

const LEVEL_LABELS = ["Đầy đủ", "Mức 1 · ẩn từ khóa", "Mức 2 · chỉ còn tiêu đề ý", "Mức 3 · trống hết"];

// Escape để nội dung không bị hiểu là HTML
function esc(s) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

// Ô đục lỗ: bấm (hoặc Enter/Space) để hiện chữ bên dưới
function blank(text) {
  return `<span class="blank" role="button" tabindex="0" aria-label="Ô trống, bấm để hiện">${esc(text)}</span>`;
}

// Hiển thị đáp án theo mức đục lỗ:
// 0 = đầy đủ, 1 = ẩn từ khóa, 2 = giữ tiêu đề ý, ẩn thân ý, 3 = ẩn cả tiêu đề
function renderAnswer(q, level) {
  const items = q.points.map((p) => {
    const plain = p.body.replace(/\[\[(.+?)\]\]/g, "$1");
    let head = `<strong class="pt-head">${esc(p.head)}</strong>`;
    let body;
    if (level === 0) body = esc(plain);
    else if (level === 1) body = esc(p.body).replace(/\[\[(.+?)\]\]/g, (_, k) => blank(k));
    else body = blank(plain);
    if (level === 3) head = `<strong class="pt-head">${blank(p.head)}</strong>`;
    return `<li class="pt">${head}<span class="pt-body">${body}</span></li>`;
  });
  return `<ol class="answer">${items.join("")}</ol>`;
}

// Thẻ lật: mặt trước là câu hỏi, mặt sau là khung ý
function renderFlashcard(q) {
  const heads = q.points.map((p) => `<li>${esc(p.head)}</li>`).join("");
  return `<div class="flip" role="button" tabindex="0" aria-label="Thẻ ghi nhớ, bấm để lật">
    <div class="flip-inner">
      <div class="face front"><span class="face-tag">${esc(q.chapter)} · Câu ${q.id}</span><p class="face-q">${esc(q.title)}</p><span class="face-hint">Nhớ ra ${q.points.length} ý chưa? Bấm để lật</span></div>
      <div class="face back"><span class="face-tag">Khung ý · ${q.points.length} ý</span><ol class="face-list">${heads}</ol></div>
    </div></div>`;
}

// Một câu trắc nghiệm, đáp án đúng nằm ở data-answer
function renderQuiz(item, index) {
  const opts = item.options
    .map((o, i) => `<button class="opt" data-i="${i}"><span class="opt-key">${"ABCD"[i]}</span><span>${esc(o)}</span></button>`)
    .join("");
  return `<div class="quiz" data-answer="${item.answer}">
    <p class="quiz-count">Câu ${index + 1} / ${QUIZ.length}</p>
    <p class="quiz-q">${esc(item.q)}</p>
    <div class="opts">${opts}</div>
    <p class="quiz-note" aria-live="polite"></p></div>`;
}

// Gắn một bộ lắng nghe chung cho ô trống, thẻ lật và đáp án trắc nghiệm
function activate(blankOn) {
  const act = (el) => {
    const b = el.closest(".blank");
    if (b) return b.classList.toggle("shown");
    const f = el.closest(".flip");
    if (f) return f.classList.toggle("flipped");
    const o = el.closest(".opt");
    if (o) {
      const quiz = o.closest(".quiz");
      if (quiz.classList.contains("done")) return;
      const right = +quiz.dataset.answer;
      quiz.classList.add("done");
      quiz.querySelectorAll(".opt").forEach((btn, i) => {
        btn.disabled = true;
        if (i === right) btn.classList.add("right");
      });
      const ok = +o.dataset.i === right;
      if (!ok) o.classList.add("wrong");
      quiz.querySelector(".quiz-note").textContent = ok ? "Chính xác." : `Chưa đúng. Đáp án: ${"ABCD"[right]}.`;
    }
  };
  document.addEventListener("click", (e) => act(e.target));
  // Phím Enter/Space cho phần tử role="button" không phải <button>
  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches(".blank, .flip")) {
      e.preventDefault();
      act(e.target);
    }
  });
}
