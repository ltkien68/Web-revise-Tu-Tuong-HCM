import { useState } from "react";
import questions from "./data/questions.json";
import Dashboard from "./components/Dashboard.jsx";
import StudyView from "./components/StudyView.jsx";
import { useLocalStorage } from "./hooks/useLocalStorage.js";

// Ứng dụng: bảng tiến độ <-> màn hình học. Nội dung lấy từ data/questions.json (sinh từ file Word).
export default function App() {
  // Câu đang học; null = đang ở bảng tiến độ
  const [index, setIndex] = useState(null);
  // Mức thuộc của từng câu theo id: 1 quên, 2 nhớ mờ, 3 thuộc
  const [progress, setProgress] = useLocalStorage("tthcm-progress", {});
  // Lựa chọn học được nhớ lại cho lần sau
  const [settings, setSettings] = useLocalStorage("tthcm-settings", { mode: "cloze", level: 1, blankStyle: "tap" });

  // Mở một câu và cuộn lên đầu trang
  const go = (i) => {
    setIndex(i);
    window.scrollTo({ top: 0 });
  };

  // Tự chấm xong thì sang câu sau; câu cuối thì về bảng tiến độ
  const rate = (score) => {
    setProgress({ ...progress, [questions[index].id]: score });
    go(index < questions.length - 1 ? index + 1 : null);
  };

  if (index === null) {
    return <Dashboard questions={questions} progress={progress} onOpen={go} onReset={() => setProgress({})} />;
  }
  return (
    <StudyView
      questions={questions}
      index={index}
      settings={settings}
      setSettings={setSettings}
      onRate={rate}
      onGo={go}
      onHome={() => go(null)}
    />
  );
}
