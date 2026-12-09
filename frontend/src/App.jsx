import Header from "./components/Header.jsx";
import { useHashRoute } from "./hooks/useHashRoute.js";
import { useTheme } from "./hooks/useTheme.js";
import Syllabus from "./pages/Syllabus.jsx";
import Quiz from "./pages/Quiz.jsx";
import Flashcards from "./pages/Flashcards.jsx";
import Cloze from "./pages/Cloze.jsx";
import MindMap from "./pages/MindMap.jsx";

// Bảng đường dẫn -> trang
const ROUTES = {
  "/de-cuong": Syllabus,
  "/on-tap/trac-nghiem": Quiz,
  "/on-tap/flashcard": Flashcards,
  "/on-tap/duc-lo": Cloze,
  "/on-tap/so-do": MindMap,
};

export default function App() {
  const path = useHashRoute();
  const [theme, toggleTheme] = useTheme();
  const Page = ROUTES[path] ?? Syllabus; // đường dẫn lạ thì về Đề cương
  return (
    <>
      <Header path={path} theme={theme} onToggleTheme={toggleTheme} />
      <Page key={path} />
    </>
  );
}
