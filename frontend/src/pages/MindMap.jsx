import { useMemo, useState } from "react";
import outline from "../data/outline.json";
import QuestionPicker from "../components/QuestionPicker.jsx";

// Kích thước bố cục (px). Chiều cao nút được ước lượng theo số ký tự vì nút nằm tuyệt đối
const WIDTH_ROOT = 210;
const WIDTH_NODE = 250;
const GAP_X = 48;
const GAP_Y = 10;
const CHAR_W = 7.6;
const LINE_H = 19;
const PAD = 22;

const textOf = (n) => [n.label, n.text].filter(Boolean).join(" ");
const heightOf = (text, width) => Math.ceil(text.length / Math.floor((width - 24) / CHAR_W)) * LINE_H + PAD;

// Dựng cây nút từ khung xương một câu; gốc là đề bài
function buildTree(q) {
  const wrap = (n, id, depth) => ({
    id,
    depth,
    text: textOf(n),
    label: n.label,
    rest: n.text,
    children: n.children.map((c, i) => wrap(c, `${id}.${i}`, depth + 1)),
  });
  return {
    id: "r",
    depth: 0,
    text: `Câu ${q.id}. ${q.title}`,
    label: `Câu ${q.id}`,
    rest: q.title,
    children: q.nodes.map((n, i) => wrap(n, `r.${i}`, 1)),
  };
}

// Xếp vị trí: cột theo độ sâu, hàng theo thứ tự lá; nút cha nằm giữa các con (chỉ tính nhánh đang mở)
function layout(root, collapsed) {
  const nodes = [];
  const edges = [];
  const width = (d) => (d === 0 ? WIDTH_ROOT : WIDTH_NODE);
  const xOf = (d) => (d === 0 ? 0 : WIDTH_ROOT + GAP_X + (d - 1) * (WIDTH_NODE + GAP_X));
  let maxDepth = 0;

  // Trả về chiều cao khối của nhánh; đặt y bắt đầu từ top
  const place = (n, top) => {
    const h = heightOf(n.text, width(n.depth));
    const visibleKids = collapsed.has(n.id) ? [] : n.children;
    let kidsBottom = top;
    const kidPlaced = [];
    for (const kid of visibleKids) {
      const block = place(kid, kidsBottom);
      kidPlaced.push(kid);
      kidsBottom += block + GAP_Y;
    }
    const kidsHeight = visibleKids.length ? kidsBottom - GAP_Y - top : 0;
    const block = Math.max(h, kidsHeight);
    const y = top + (block - h) / 2;
    nodes.push({ ...n, x: xOf(n.depth), y, w: width(n.depth), h, hidden: n.children.length - visibleKids.length });
    kidPlaced.forEach((k) => edges.push({ from: n.id, to: k.id }));
    maxDepth = Math.max(maxDepth, n.depth);
    return block;
  };
  const totalH = place(root, 0);
  return { nodes, edges, width: xOf(maxDepth) + width(maxDepth), height: totalH };
}

// Mặc định chỉ mở gốc + các mục lớn; ý con gập lại cho khỏi rối
const defaultCollapsed = (root) => new Set(root.children.filter((c) => c.children.length).map((c) => c.id));
const allIds = (n) => [n.id, ...n.children.flatMap(allIds)];

export default function MindMap() {
  const [questionId, setQuestionId] = useState(1);
  const q = outline.find((o) => o.id === questionId);
  const tree = useMemo(() => buildTree(q), [q]);
  const [collapsed, setCollapsed] = useState(() => defaultCollapsed(tree));
  const map = useMemo(() => layout(tree, collapsed), [tree, collapsed]);
  const byId = useMemo(() => Object.fromEntries(map.nodes.map((n) => [n.id, n])), [map]);

  const change = (id) => {
    setQuestionId(id);
    setCollapsed(defaultCollapsed(buildTree(outline.find((o) => o.id === id))));
  };
  const toggle = (n) => {
    if (!n.children.length) return;
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(n.id) ? next.delete(n.id) : next.add(n.id);
      return next;
    });
  };

  return (
    <main className="page page-wide">
      <h1 className="page-title">Sơ đồ tư duy</h1>
      <QuestionPicker questions={outline} value={questionId} onChange={change} />
      <p className="tip tip-block"><b>Mẹo nhớ:</b> {q.tip}</p>
      <div className="toolbar">
        <span className="muted small">Chạm vào nhánh để mở hoặc gập</span>
        <span className="spacer" />
        <button type="button" className="btn btn-quiet" onClick={() => setCollapsed(new Set(allIds(tree).filter((id) => id !== "r")))}>Gập hết</button>
        <button type="button" className="btn btn-quiet" onClick={() => setCollapsed(new Set())}>Mở hết</button>
      </div>
      <div className="map-scroll" tabIndex={0} aria-label="Sơ đồ tư duy, cuộn để xem thêm">
        <div className="map-canvas" key={questionId} style={{ width: map.width, height: map.height }}>
          <svg className="map-lines" width={map.width} height={map.height} aria-hidden="true">
            {map.edges.map((e) => {
              const a = byId[e.from];
              const b = byId[e.to];
              const x1 = a.x + a.w;
              const y1 = a.y + a.h / 2;
              const x2 = b.x;
              const y2 = b.y + b.h / 2;
              const mid = (x2 - x1) / 2;
              return <path key={e.to} d={`M${x1} ${y1} C${x1 + mid} ${y1} ${x2 - mid} ${y2} ${x2} ${y2}`} />;
            })}
          </svg>
          {map.nodes.map((n) => (
            <button
              key={n.id}
              type="button"
              className="map-node"
              data-depth={Math.min(n.depth, 3)}
              data-branch={n.children.length > 0}
              style={{ left: n.x, top: n.y, width: n.w, minHeight: n.h }}
              onClick={() => toggle(n)}
              aria-expanded={n.children.length ? !collapsed.has(n.id) : undefined}
            >
              <span><b>{n.label}</b> {n.rest}</span>
              {n.hidden > 0 && <i className="map-badge">+{n.hidden}</i>}
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
