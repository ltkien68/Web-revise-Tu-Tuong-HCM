# CLAUDE.md

Hướng dẫn cho Claude (và mọi người đóng góp) khi làm việc trong repo này.

## Giới thiệu dự án

**Web ôn Tư Tưởng Hồ Chí Minh**: ứng dụng web giúp ôn tập môn Tư tưởng Hồ Chí Minh.

## Mục tiêu sản phẩm

Giúp người học ôn đủ 11 câu tự luận trong đề cương **chỉ trong 2 ngày**, bằng cách **gợi nhớ chủ động** thay vì đọc lại giáo trình.

## Tính năng

1. **Đề cương** (`#/de-cuong`): danh sách câu hỏi, bấm sổ đáp án đầy đủ (animation kiểu Apple).
2. **Ôn tập**: bấm chữ "Ôn tập" trên header để xổ bảng công cụ, tất cả đều dựa trên cây sơ đồ tư duy (khung xương):
   - Sơ đồ tư duy: mindmap từng câu theo khung xương.
   - Lắp sơ đồ: chọn ý đúng cho từng ô trống, từ trên xuống.
   - Gõ nhánh: tự nhớ và gõ các ý con của từng nhánh.
   - Chọn đáp án: ý nào thuộc nhánh này, mồi nhử lấy từ đề khác.
   - Tìm ý lạc: tìm ý của đề khác trộn vào nhánh.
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

## Cấu trúc thư mục

```
content/            # de-cuong.docx + khung-xuong.docx: nguồn nội dung
scripts/            # build_content.py: Word -> frontend/src/data/*.json
frontend/
  src/
    components/     # Header, QuestionPicker
    pages/          # Syllabus, MindMap, BuildMap, Recall, Choice
    hooks/          # useHashRoute, useTheme
    utils/          # text.js, games.js + utils.test.js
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
