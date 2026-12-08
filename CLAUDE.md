# CLAUDE.md

Hướng dẫn cho Claude (và mọi người đóng góp) khi làm việc trong repo này.

## Giới thiệu dự án

**Web ôn Tư Tưởng Hồ Chí Minh**: ứng dụng web giúp ôn tập môn Tư tưởng Hồ Chí Minh.

## Mục tiêu sản phẩm

Giúp người học ôn đủ các câu tự luận trong đề cương **chỉ trong 2 ngày**, bằng cách **gợi nhớ chủ động** thay vì đọc lại giáo trình.

## Tính năng bắt buộc

1. **Đáp án mẫu + đục lỗ 3 mức**: mức 1 ẩn từ khóa, mức 2 chỉ còn khung ý, mức 3 chỉ còn đề mục lớn. Ở mức 1 người học chọn **chạm để hiện** hoặc **gõ để chấm**.
2. **Thẻ ghi nhớ lật (flashcard)**: mặt trước đề bài, mặt sau khung ý.
3. **Bảng tiến độ 2 ngày**: người học tự chấm Quên / Nhớ mờ / Thuộc cho từng câu.
4. **Responsive**: dùng tốt trên cả điện thoại và máy tính; font hỗ trợ đầy đủ tiếng Việt.
5. **Nội dung tách khỏi giao diện**: nội dung nằm trong file Word và `content/keywords.json`, giao diện chỉ đọc `questions.json`.
6. **Không cần tài khoản, không database**: chỉ cần link là học được; tiến độ lưu `localStorage` của trình duyệt.

(Đã bỏ trắc nghiệm, tài khoản và MySQL theo quyết định ngày 08/12/2026.)

## Công nghệ

| Tầng | Công nghệ |
|------|-----------|
| Frontend | React + Vite (web tĩnh) |
| Nội dung | File Word -> `scripts/build_content.py` (Python, chỉ thư viện chuẩn) -> JSON |
| Triển khai | GitHub Pages qua GitHub Actions (`.github/workflows/deploy.yml`) |

Không tự ý thêm backend, database hay framework khác nếu chưa được đồng ý.

## Cập nhật nội dung

1. Sửa `content/dap-an.docx` (giữ các style: Heading1 "Câu N", style `question` cho đề bài, Heading2 đề mục, Heading3 ý nhỏ, List Paragraph gạch đầu dòng).
2. Thêm/bớt từ khóa trong `content/keywords.json` (chép đúng y chữ) hoặc in đậm chữ đó trong Word.
3. Chạy `npm run content` trong `frontend/`. Script báo lỗi nếu có từ khóa không tìm thấy.

## Cấu trúc thư mục

```
content/            # dap-an.docx + keywords.json: nguồn nội dung
scripts/            # build_content.py: Word -> frontend/src/data/questions.json
frontend/
  src/
    components/     # Dashboard, StudyView, ClozeAnswer, Blank, Flashcard
    hooks/          # useLocalStorage
    utils/          # text.js (tách từ khóa, chấm câu gõ) + test
    data/           # questions.json (sinh tự động, không sửa tay)
    App.jsx
mockups/            # 3 mẫu HTML ban đầu, chỉ để tham khảo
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
