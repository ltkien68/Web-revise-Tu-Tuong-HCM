import { useEffect, useRef, useState } from "react";
import { STUDY_TOOLS, SYLLABUS_ROUTE } from "../tools.js";

const SunIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
  </svg>
);
const MoonIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z" />
  </svg>
);

// Header kiểu Apple: nav giữa, "Ôn tập" xổ bảng công cụ; điện thoại dùng nút menu
export default function Header({ path, theme, onToggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);
  // Sau khi bấm một công cụ, ẩn bảng xổ cho tới khi chuột rời khỏi vùng menu
  const [dismissed, setDismissed] = useState(false);
  const headerRef = useRef(null);

  // Đổi trang thì đóng menu điện thoại
  useEffect(() => setMenuOpen(false), [path]);

  // Bấm ra ngoài hoặc nhấn Esc thì đóng menu điện thoại
  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (e) => !headerRef.current?.contains(e.target) && setMenuOpen(false);
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const inStudy = path.startsWith("/on-tap");

  return (
    <header className="site-header" ref={headerRef} data-menu-open={menuOpen}>
      <div className="header-inner">
        <a className="brand" href={`#${SYLLABUS_ROUTE}`} aria-label="Ôn tập Tư tưởng Hồ Chí Minh, về Đề cương">
          <span className="brand-mark" aria-hidden="true">TT</span>
          <span className="brand-name">Tư tưởng HCM</span>
        </a>

        {/* Nav desktop: khối .flyout cao bằng cả header để rê chuột từ chữ xuống bảng không bị đứt */}
        <nav className="nav" aria-label="Điều hướng chính">
          <a className="nav-item" href={`#${SYLLABUS_ROUTE}`} aria-current={path === SYLLABUS_ROUTE ? "page" : undefined}>
            Đề cương
          </a>
          <div className="flyout" data-dismissed={dismissed} onMouseLeave={() => setDismissed(false)}>
            <button type="button" className="nav-item" aria-haspopup="true" data-active={inStudy}>
              Ôn tập
            </button>
            <div className="scrim" aria-hidden="true" />
            <div className="panel">
              <div className="panel-inner">
                <p className="panel-title">Công cụ ôn tập</p>
                <ul className="panel-grid">
                  {STUDY_TOOLS.map((tool, i) => (
                    <li key={tool.id} className="panel-item" style={{ "--i": i }}>
                      <a href={`#${tool.path}`} onClick={() => setDismissed(true)} aria-current={path === tool.path ? "page" : undefined}>
                        <span className="panel-link">{tool.title}</span>
                        <span className="panel-desc">{tool.desc}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </nav>

        <div className="tools">
          <button type="button" className="icon-btn" onClick={onToggleTheme} aria-label={theme === "dark" ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}>
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
          </button>
          <button type="button" className="icon-btn menu-btn" onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen} aria-controls="mobile-panel" aria-label={menuOpen ? "Đóng menu" : "Mở menu"}>
            <span className="burger" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Bảng menu điện thoại: cuộn xuống từ mép header */}
      <div className="mobile-panel" id="mobile-panel" inert={!menuOpen}>
        <div className="mobile-inner">
          <a className="m-item m-main" href={`#${SYLLABUS_ROUTE}`} style={{ "--i": 0 }} aria-current={path === SYLLABUS_ROUTE ? "page" : undefined}>
            Đề cương
          </a>
          <p className="m-group" style={{ "--i": 1 }}>Ôn tập</p>
          {STUDY_TOOLS.map((tool, i) => (
            <a key={tool.id} className="m-item" href={`#${tool.path}`} style={{ "--i": i + 2 }} aria-current={path === tool.path ? "page" : undefined}>
              <span>{tool.title}</span>
              <small>{tool.desc}</small>
            </a>
          ))}
        </div>
      </div>
    </header>
  );
}
