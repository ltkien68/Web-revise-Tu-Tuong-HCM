// Danh sách trang và công cụ ôn tập: dùng chung cho header, router và trang chủ
export const SYLLABUS_ROUTE = "/de-cuong";

export const STUDY_TOOLS = [
  { id: "mindmap", path: "/on-tap/so-do", title: "Sơ đồ tư duy", desc: "Mindmap kiến thức từng câu theo khung xương." },
  { id: "build", path: "/on-tap/lap-so-do", title: "Lắp sơ đồ", desc: "Chọn ý đúng cho từng ô trống trên sơ đồ." },
  { id: "recall", path: "/on-tap/go-nhanh", title: "Gõ nhánh", desc: "Tự nhớ rồi gõ ra các ý con của từng nhánh." },
  { id: "pick", path: "/on-tap/chon-dap-an", title: "Chọn đáp án", desc: "Ý nào thuộc nhánh này? Trộn với ý của đề khác." },
  { id: "odd", path: "/on-tap/y-lac", title: "Tìm ý lạc", desc: "Một ý của đề khác trà trộn vào nhánh, bắt nó ra." },
];
