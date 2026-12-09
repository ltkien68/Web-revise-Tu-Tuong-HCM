// Vẽ cây ý của khung xương dưới dạng danh sách lồng nhau (nhãn đậm + nội dung)
export default function OutlineTree({ nodes }) {
  return (
    <ul className="outline">
      {nodes.map((n, i) => (
        <li key={i}>
          <strong>{n.label}</strong> {n.text}
          {n.children.length > 0 && <OutlineTree nodes={n.children} />}
        </li>
      ))}
    </ul>
  );
}
