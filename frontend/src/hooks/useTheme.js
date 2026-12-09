import { useEffect, useState } from "react";

const KEY = "tthcm-theme";

// Giao diện sáng/tối: nhớ lựa chọn của người dùng, chưa chọn thì theo hệ thống
export function useTheme() {
  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme || "light"
  );
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    // Đổi màu thanh trạng thái trình duyệt trên điện thoại cho khớp
    const bg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", bg);
  }, [theme]);
  const toggle = () =>
    setTheme((t) => {
      const next = t === "dark" ? "light" : "dark";
      localStorage.setItem(KEY, next);
      return next;
    });
  return [theme, toggle];
}
