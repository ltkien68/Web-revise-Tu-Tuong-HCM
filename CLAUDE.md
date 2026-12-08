# CLAUDE.md

Hướng dẫn cho Claude (và mọi người đóng góp) khi làm việc trong repo này.

## Giới thiệu dự án

**Web ôn Tư Tưởng Hồ Chí Minh**: ứng dụng web giúp ôn tập môn Tư tưởng Hồ Chí Minh.

## Mục tiêu sản phẩm

Giúp người học ôn đủ các câu tự luận trong đề cương **chỉ trong 2 ngày**, bằng cách **gợi nhớ chủ động** thay vì đọc lại giáo trình.

## Tính năng bắt buộc

1. **Đáp án mẫu + đục lỗ 3 mức**: mỗi câu hiển thị đáp án mẫu đầy đủ, có thể ẩn (đục lỗ) theo 3 mức để người học tự nhớ dần các ý chính.
2. **Thẻ ghi nhớ lật (flashcard)**: ôn nhanh khung ý của từng câu.
3. **Trắc nghiệm**: giúp ghi nhớ nội dung chính của các câu hỏi.
4. **Responsive**: dùng tốt trên cả điện thoại và máy tính; chữ tiếng Việt hiển thị rõ dấu (chọn font hỗ trợ đầy đủ tiếng Việt, DB dùng `utf8mb4`).
5. **Nội dung tách khỏi giao diện**: thay hoặc thêm câu hỏi, đáp án mà không phải sửa giao diện (nội dung lưu trong DB/file dữ liệu, giao diện chỉ đọc và hiển thị).
6. **Tài khoản**: đăng ký, đăng nhập đơn giản bằng tên tài khoản và mật khẩu (mật khẩu phải được hash, không lưu dạng thô).

## Công nghệ (bắt buộc)

| Tầng | Công nghệ |
|------|-----------|
| Frontend | React |
| Backend | Node.js |
| Database | MySQL (quản lý qua phpMyAdmin) |

Không tự ý đổi sang framework/ngôn ngữ/CSDL khác nếu chưa được đồng ý.

## Kiến trúc: mô hình MVC

Code phải tổ chức theo MVC để dễ bảo trì và mở rộng.

- **Model**: làm việc với MySQL (định nghĩa bảng, truy vấn, xử lý dữ liệu). Không chứa logic HTTP.
- **View**: giao diện React ở frontend (và định dạng dữ liệu trả về nếu cần). Không truy cập DB trực tiếp.
- **Controller**: nhận request, gọi Model, trả response. Giữ mỏng; logic nghiệp vụ phức tạp tách ra `services/`.
- **Routes**: chỉ khai báo endpoint và gắn với controller tương ứng.

Cấu trúc thư mục gợi ý:

```
backend/
  src/
    config/        # cấu hình kết nối DB, biến môi trường
    models/        # Model: truy vấn MySQL
    controllers/   # Controller: xử lý request/response
    services/      # logic nghiệp vụ dùng chung
    routes/        # định nghĩa endpoint
    middlewares/   # xác thực, xử lý lỗi, ...
    app.js
frontend/
  src/
    components/    # component dùng lại
    pages/         # các trang
    services/      # gọi API backend
    hooks/
    App.jsx
database/
  schema.sql       # cấu trúc bảng
  seed.sql         # dữ liệu mẫu
```

## Quy tắc đặt tên

- Tên **file, thư mục, class, hàm, biến** dùng **tiếng Anh**, rõ nghĩa, dễ hiểu.
  - Ví dụ: `QuestionController.js`, `QuizModel.js`, `ChapterList.jsx`, `getQuestionsByChapter()`.
  - Không dùng tiếng Việt không dấu kiểu `cauHoi.js`, `layDanhSach()`.
- React component: `PascalCase` (`QuizCard.jsx`).
- Class: `PascalCase`; hàm/biến: `camelCase`; hằng số: `UPPER_SNAKE_CASE`.
- Bảng/cột MySQL: `snake_case` tiếng Anh (`questions`, `chapter_id`).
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

- Thông tin nhạy cảm (mật khẩu DB, secret) để trong `.env`, không commit; cung cấp `.env.example`.
- Mọi thay đổi cấu trúc DB phải cập nhật vào `database/schema.sql`.
