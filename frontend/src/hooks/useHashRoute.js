import { useEffect, useState } from "react";

// Đọc đường dẫn từ phần sau dấu # (GitHub Pages không cần cấu hình router phía server)
const readPath = () => window.location.hash.replace(/^#/, "") || "/de-cuong";

export function useHashRoute() {
  const [path, setPath] = useState(readPath);
  useEffect(() => {
    const onChange = () => {
      setPath(readPath());
      window.scrollTo(0, 0); // sang trang mới thì về đầu trang
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return path;
}
