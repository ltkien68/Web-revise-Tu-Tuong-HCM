// Danh sách trang và công cụ ôn tập: dùng chung cho header, router và trang chủ
export const SYLLABUS_ROUTE = "/de-cuong";

export const STUDY_TOOLS = [
  { id: "quiz", path: "/on-tap/trac-nghiem", title: "Trắc nghiệm ý chính", desc: "Ý nhỏ này thuộc mục lớn nào của khung xương?" },
  { id: "flashcards", path: "/on-tap/flashcard", title: "Flashcard ý chính", desc: "Lật thẻ, tự chấm Quên / Nhớ mờ / Thuộc." },
  { id: "cloze", path: "/on-tap/duc-lo", title: "Đục lỗ đáp án", desc: "Ẩn ý chính trong đáp án đầy đủ, chỉ hiện từ nối." },
  { id: "mindmap", path: "/on-tap/so-do", title: "Sơ đồ tư duy", desc: "Mindmap kiến thức từng câu theo khung xương." },
];
