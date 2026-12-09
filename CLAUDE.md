# CLAUDE.md

Hướng dẫn cho Claude (và mọi người đóng góp) khi làm việc trong repo này.

## Giới thiệu dự án

**Web ôn Tư Tưởng Hồ Chí Minh**: ứng dụng web giúp ôn tập môn Tư tưởng Hồ Chí Minh.

## Mục tiêu sản phẩm

Giúp người học ôn đủ 11 câu tự luận trong đề cương **chỉ trong 2 ngày**, bằng cách **gợi nhớ chủ động** thay vì đọc lại giáo trình.

## Tính năng

1. **Đề cương** (`#/de-cuong`): danh sách câu hỏi, bấm sổ đáp án đầy đủ (animation kiểu Apple).
2. **Ôn tập**: bấm chữ "Ôn tập" trên header để xổ bảng 4 công cụ, tất cả đều dựa trên khung xương:
   - Trắc nghiệm ý chính: cho một ý nhỏ, chọn mục lớn chứa nó.
   - Flashcard ý chính: mặt trước đề bài, mặt sau khung xương; chấm Quên / Nhớ mờ / Thuộc.
   - Đục lỗ đáp án: ẩn các từ có trong khung xương (ý chính), chỉ hiện từ nối.
   - Sơ đồ tư duy: mindmap từng câu theo khung xương.
3. **Sáng / tối**: nút trên header; sáng dùng màu giấy ấm, chữ xám than (không trắng/đen thuần) để đỡ mỏi mắt.
4. **Responsive**: ưu tiên điện thoại (menu hamburger, nút >= 44px); font hỗ trợ tiếng Việt.
5. **Nội dung tách khỏi giao diện**: nội dung nằm trong 2 file Word, giao diện chỉ đọc JSON sinh tự động.
6. **Không tài khoản, không database**: chỉ cần link; giao diện sáng/tối lưu `localStorage`.

## Công nghệ

| Tầng | Công nghệ |
|------|-----------|
| Frontend | React + Vite (web tĩnh, router theo `#`) |
| Nội dung | 2 file Word -> `scripts/build_content.py` (Python, chỉ thư viện chuẩn) -> JSON |
| Triển khai | GitHub Pages qua GitHub Actions (`.github/workflows/deploy.yml`) |

Không tự ý thêm backend, database hay framework khác nếu chưa được đồng ý.

## Cập nhật nội dung

1. Sửa `content/de-cuong.docx` (đề cương: đề bài đánh số "1." ... "11." in đậm toàn bộ, mỗi đề bài mở một câu mới).
2. Sửa `content/khung-xuong.docx` (khung xương: Heading1 "Câu N. ...", dòng "Mẹo nhớ", ý theo gạch đầu dòng nhiều cấp, chữ in đậm đầu dòng là nhãn).
3. Chạy `npm run content` trong `frontend/`. Script báo lỗi nếu không đủ 11 câu.

Đục lỗ tự chọn ô trống: từ nào xuất hiện trong khung xương của câu đó (trừ từ nối ở `utils/cloze.js`) bị ẩn, số và ngày luôn bị ẩn.

## Cấu trúc thư mục

```
content/            # de-cuong.docx + khung-xuong.docx: nguồn nội dung
scripts/            # build_content.py: Word -> frontend/src/data/*.json
frontend/
  src/
    components/     # Header, QuestionPicker, OutlineTree
    pages/          # Syllabus, Quiz, Flashcards, Cloze, MindMap
    hooks/          # useHashRoute, useTheme
    utils/          # text.js, cloze.js, quiz.js + utils.test.js
    data/           # syllabus.json, outline.json (sinh tự động, không sửa tay)
    tools.js        # danh sách công cụ ôn tập (header + route)
    App.jsx
```

## Quy tắc đặt tên

- Tên **file, thư mục, class, hàm, biến** dùng **tiếng Anh**, rõ nghĩa, dễ hiểu.
  - Ví dụ: `QuestionController.js`, `QuizModel.js`, `ChapterList.jsx`, `getQuestionsByChapter()`.
  - Không dùng tiếng Việt không dấu kiểu `cauHoi.js`, `layDanhSach()`.
- React component: `PascalCase` (`QuizCard.jsx`).
- Class: `PascalCase`; hàm/biến: `camelCase`; hằng số: `UPPER_SNAKE_CASE`.
- Nội dung hiển thị cho người dùng (text trên giao diện, câu hỏi, đáp án) thì dùng tiếng Việt.

## Comment

- **Mỗi đoạn code logic phải có comment giải thích** đoạn đó làm gì và vì sao.
- Comment viết ngắn gọn, ưu tiên tiếng Việt cho dễ đọc.
- Hàm/class quan trọng nên có comment mô tả tham số và giá trị trả về.

Ví dụ:

```js
// Lấy danh sách câu hỏi theo chương, xáo trộn thứ tự để mỗi lần ôn khác nhau
async function getRandomQuestionsByChapter(chapterId, limit) {
  // Truy vấn câu hỏi thuộc chương, giới hạn số lượng
  const questions = await QuestionModel.findByChapter(chapterId, limit);
  // Xáo trộn mảng bằng thuật toán Fisher–Yates
  return shuffle(questions);
}
```

## Lưu ý chung

- Chạy `npm test` (trong `frontend/`) sau khi sửa `utils/`.
- Không commit `node_modules/`, `dist/`.
