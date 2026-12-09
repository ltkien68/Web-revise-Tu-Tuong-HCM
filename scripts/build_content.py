"""Chuyển 2 file Word thành JSON cho giao diện.

Chạy:  python scripts/build_content.py
Vào:   content/de-cuong.docx   (đề cương: câu hỏi + đáp án đầy đủ)
       content/khung-xuong.docx (khung xương: ý chính từng câu)
Ra:    frontend/src/data/syllabus.json, frontend/src/data/outline.json
"""
import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
QUESTION_COUNT = 11


def read_paragraphs(path):
    """Đọc docx, trả về list đoạn: {style, level, runs:[(chữ, in đậm)]}."""
    body = ET.fromstring(zipfile.ZipFile(path).read("word/document.xml")).find(W + "body")
    out = []
    for p in body.iter(W + "p"):
        ppr = p.find(W + "pPr")
        style, level = "", None
        if ppr is not None:
            s = ppr.find(W + "pStyle")
            style = s.get(W + "val") if s is not None else ""
            num = ppr.find(W + "numPr")
            if num is not None:
                il = num.find(W + "ilvl")
                level = int(il.get(W + "val")) if il is not None else 0
        runs = []
        for r in p.iter(W + "r"):
            t = "".join(x.text or "" for x in r.iter(W + "t"))
            if not t:
                continue
            rpr = r.find(W + "rPr")
            b = rpr.find(W + "b") if rpr is not None else None
            bold = b is not None and b.get(W + "val") not in ("0", "false")
            # Gộp các đoạn chữ liền nhau cùng kiểu (Word hay cắt nhỏ từng chữ)
            if runs and runs[-1][1] == bold:
                runs[-1] = (runs[-1][0] + t, bold)
            else:
                runs.append((t, bold))
        if "".join(t for t, _ in runs).strip():
            out.append({"style": style, "level": level, "runs": runs})
    return out


def plain(para):
    return re.sub(r"\s+", " ", "".join(t for t, _ in para["runs"])).strip()


def marked(para):
    """Chữ của đoạn, phần in đậm bọc bằng **...**."""
    s = "".join(f"**{t}**" if b and t.strip() else t for t, b in para["runs"])
    return re.sub(r"\s+", " ", s.replace("****", "")).strip()


def all_bold(para):
    return all(b or not t.strip() for t, b in para["runs"])


def build_syllabus(paras):
    """Đề cương: cắt theo đề bài đánh số 1..11 (đoạn in đậm toàn bộ)."""
    questions, expect = [], 1
    i = 0
    while i < len(paras):
        p = paras[i]
        text = plain(p)
        m = re.match(rf"^{expect}\.\s*(.+)$", text)
        # Đề bài thật: in đậm toàn bộ + đúng số thứ tự kế tiếp (tránh nhầm với mục con "1. 2. ...")
        if m and all_bold(p) and expect <= QUESTION_COUNT:
            title = m.group(1)
            # Đề bài dài có thể bị ngắt thành nhiều đoạn in đậm đến khi gặp dấu "?"
            while not title.endswith("?") and i + 1 < len(paras) and all_bold(paras[i + 1]) and len(plain(paras[i + 1])) > 20 and not re.match(r"^\d+\.", plain(paras[i + 1])):
                i += 1
                title += " " + plain(paras[i])
            questions.append({"id": expect, "title": title, "blocks": []})
            expect += 1
        elif questions:
            raw = marked(p)
            # Gạch đầu dòng viết tay: "-", "+", "*" (không nhầm với ** của chữ đậm)
            # Dấu có thể nằm trong chữ đậm ("**- KN:**") hoặc đứng ngoài ("- **KN:**")
            bullet = re.match(r"^(\*\*)\s*(-|\+|\*)\s*", raw) or re.match(r"^()(-|\+|\*(?!\*))\s*", raw)
            if bullet:
                ind = 1 if bullet.group(2) == "+" else 0
                rest = bullet.group(1) + raw[bullet.end():]
                questions[-1]["blocks"].append({"t": "li", "text": rest, "ind": ind})
            elif p["level"] is not None:
                questions[-1]["blocks"].append({"t": "li", "text": raw, "ind": p["level"]})
            else:
                questions[-1]["blocks"].append({"t": "h" if all_bold(p) and len(raw) < 140 else "p", "text": raw})
        i += 1
    return questions


def build_outline(paras):
    """Khung xương: Heading1 "Câu N. ..." + mẹo nhớ + cây ý (ListParagraph theo cấp)."""
    questions, stack = [], []
    for p in paras:
        text = plain(p)
        if p["style"] == "Heading1":
            m = re.match(r"Câu\s+(\d+)\.?\s*(.*)", text)
            if m:
                questions.append({"id": int(m.group(1)), "title": m.group(2), "tip": "", "nodes": []})
                stack = []
            continue
        if not questions:
            continue
        q = questions[-1]
        # Phần tử đầu in đậm = nhãn; phần còn lại = nội dung
        runs = p["runs"]
        label, rest, in_label = "", "", True
        for t, b in runs:
            if in_label and (b or not t.strip()):
                label += t
            else:
                in_label = False
                rest += t
        label, rest = re.sub(r"\s+", " ", label).strip(), re.sub(r"\s+", " ", rest).strip()
        if p["level"] is None:
            if label.startswith("Mẹo nhớ"):
                q["tip"] = rest
            continue
        node = {"label": label, "text": rest, "children": []}
        # Dùng ngăn xếp theo cấp để lồng ý con vào ý cha gần nhất
        del stack[p["level"]:]
        (stack[-1]["children"] if stack else q["nodes"]).append(node)
        stack.append(node)
    return questions


def main():
    # Console Windows mặc định không in được tiếng Việt
    sys.stdout.reconfigure(encoding="utf-8")
    syllabus = build_syllabus(read_paragraphs(ROOT / "content" / "de-cuong.docx"))
    outline = build_outline(read_paragraphs(ROOT / "content" / "khung-xuong.docx"))
    errors = []
    if len(syllabus) != QUESTION_COUNT:
        errors.append(f"Đề cương có {len(syllabus)} câu, cần {QUESTION_COUNT}")
    if [q["id"] for q in outline] != list(range(1, QUESTION_COUNT + 1)):
        errors.append("Khung xương không đủ câu 1..11")
    for q in syllabus:
        if len(q["blocks"]) < 2:
            errors.append(f"Đề cương câu {q['id']} gần như trống")
    for q in outline:
        if not q["nodes"] or not q["tip"]:
            errors.append(f"Khung xương câu {q['id']} thiếu ý hoặc mẹo nhớ")
    if errors:
        print("\n".join(errors), file=sys.stderr)
        sys.exit(1)
    data = ROOT / "frontend" / "src" / "data"
    data.mkdir(parents=True, exist_ok=True)
    (data / "syllabus.json").write_text(json.dumps(syllabus, ensure_ascii=False, indent=1), encoding="utf-8")
    (data / "outline.json").write_text(json.dumps(outline, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"OK: {len(syllabus)} câu đề cương, {len(outline)} câu khung xương")
    for q in syllabus:
        print(f"  {q['id']:>2}. {len(q['blocks']):>3} khối | {q['title'][:70]}")


if __name__ == "__main__":
    main()
