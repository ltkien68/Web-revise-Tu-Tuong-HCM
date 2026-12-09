import Header from "./components/Header.jsx";
import { useHashRoute } from "./hooks/useHashRoute.js";
import { useTheme } from "./hooks/useTheme.js";
import Syllabus from "./pages/Syllabus.jsx";
import BuildMap from "./pages/BuildMap.jsx";
import Recall from "./pages/Recall.jsx";
import { OddOne, PickAnswer } from "./pages/Choice.jsx";
import MindMap from "./pages/MindMap.jsx";

// Bảng đường dẫn -> trang
const ROUTES = {
  "/de-cuong": Syllabus,
  "/on-tap/lap-so-do": BuildMap,
  "/on-tap/go-nhanh": Recall,
  "/on-tap/chon-dap-an": PickAnswer,
  "/on-tap/y-lac": OddOne,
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
