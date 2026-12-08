import { useEffect, useState } from "react";

/**
 * Giống useState nhưng lưu vào localStorage, để tiến độ còn khi mở lại trang (không cần DB).
 * @param {string} key  khóa lưu trong trình duyệt
 * @param {*} initial   giá trị mặc định khi chưa có gì được lưu
 */
export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      // Gộp với mặc định để thêm được trường mới mà không làm hỏng dữ liệu cũ
      return saved ? { ...initial, ...JSON.parse(saved) } : initial;
    } catch {
      // Chế độ ẩn danh hoặc dữ liệu hỏng: dùng mặc định
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Hết dung lượng / bị chặn: vẫn học được, chỉ không lưu
    }
  }, [key, value]);

  return [value, setValue];
}
