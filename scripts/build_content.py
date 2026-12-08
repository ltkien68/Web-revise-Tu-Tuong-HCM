"""Chuyển file Word đáp án thành JSON cho giao diện.

Chạy:  python scripts/build_content.py
Vào:   content/dap-an.docx, content/keywords.json
Ra:    frontend/src/data/questions.json

Quy ước file Word (theo style):
  Heading1 "Câu N" -> bắt đầu câu mới; style "question" -> đề bài
  Heading2 -> đề mục lớn; Heading3 -> ý nhỏ; ListParagraph -> gạch đầu dòng; bảng -> bảng
Từ khóa đục lỗ = chữ in đậm trong Word + danh sách trong keywords.json, đánh dấu bằng [[...]].
"""
import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"


def run_is_bold(run):
    # Chữ in đậm trong Word được coi là từ khóa (trừ khi w:val="0"/"false")
    rpr = run.find(W + "rPr")
    b = rpr.find(W + "b") if rpr is not None else None
    return b is not None and b.get(W + "val") not in ("0", "false")


def para_text(p, mark_bold):
    """Ghép chữ của đoạn; nếu mark_bold thì bọc phần in đậm bằng [[...]]."""
    out = ""
    for r in p.iter(W + "r"):
        t = "".join(x.text or "" for x in r.iter(W + "t"))
        out += f"[[{t}]]" if (t.strip() and mark_bold and run_is_bold(r)) else t
    # Gộp các đoạn in đậm liền nhau: [[a]][[b]] -> [[ab]]
    return out.replace("]][[", "").strip()


def para_style(p):
    # Trả về (tên style, cấp gạch đầu dòng hoặc None)
    ppr = p.find(W + "pPr")
    if ppr is None:
        return "", None
    s = ppr.find(W + "pStyle")
    num = ppr.find(W + "numPr")
    level = None
    if num is not None:
        il = num.find(W + "ilvl")
        level = int(il.get(W + "val")) if il is not None else 0
    return (s.get(W + "val") if s is not None else ""), level


def parse(docx_path):
    body = ET.fromstring(zipfile.ZipFile(docx_path).read("word/document.xml")).find(W + "body")
    questions, q, section = [], None, None

    def add(block):
        # Khối nằm trước đề mục lớn đầu tiên thuộc một mục không tiêu đề
        nonlocal section
        if section is None:
            section = {"heading": "", "blocks": []}
            q["sections"].append(section)
        section["blocks"].append(block)

    for el in body:
        if el.tag == W + "tbl":
            if q:
                rows = [[" ".join(para_text(p, False) for p in tc.iter(W + "p")).strip() for tc in tr.iter(W + "tc")]
                        for tr in el.iter(W + "tr")]
                add({"t": "table", "rows": rows})
            continue
        if el.tag != W + "p":
            continue
        style, level = para_style(el)
        text = para_text(el, True)
        if not text:
            continue
        if style == "Heading1":
            m = re.match(r"Câu\s+(\d+)", text)
            # Heading1 không phải "Câu N" (vd. Tài liệu tham khảo) kết thúc phần câu hỏi
            q = {"id": int(m.group(1)), "title": "", "sections": []} if m else None
            if q:
                questions.append(q)
            section = None
        elif q is None:
            continue
        elif style == "question":
            q["title"] = text
        elif style == "Heading2":
            section = {"heading": text, "blocks": []}
            q["sections"].append(section)
        elif style == "Heading3":
            add({"t": "h3", "text": text})
        elif level is not None:
            add({"t": "li", "text": text, "level": level})
        else:
            add({"t": "p", "text": text})
    return questions


def mark_keywords(q, keywords):
    """Bọc lần xuất hiện đầu tiên của mỗi từ khóa trong câu bằng [[...]]. Trả về từ khóa không tìm thấy."""
    missing = []
    for kw in keywords:
        found = False
        for sec in q["sections"]:
            # Các ô chữ của câu theo thứ tự đọc: tiêu đề mục, khối, ô bảng
            slots = [(sec, "heading")]
            for b in sec["blocks"]:
                if b["t"] == "table":
                    slots += [(row, i) for row in b["rows"][1:] for i in range(len(row))]
                else:
                    slots.append((b, "text"))
            for obj, key in slots:
                text = obj[key]
                # Bỏ qua chỗ đã nằm trong [[...]] để không đục lỗ lồng nhau
                for m in re.finditer(re.escape(kw), text):
                    before = text[: m.start()]
                    if before.count("[[") == before.count("]]"):
                        obj[key] = before + f"[[{kw}]]" + text[m.end():]
                        found = True
                        break
                if found:
                    break
            if found:
                break
        if not found:
            missing.append(kw)
    return missing


def main():
    questions = parse(ROOT / "content" / "dap-an.docx")
    keywords = json.loads((ROOT / "content" / "keywords.json").read_text(encoding="utf-8"))
    problems = []
    for q in questions:
        for kw in mark_keywords(q, keywords.get(str(q["id"]), [])):
            problems.append(f"Câu {q['id']}: không thấy từ khóa {kw!r}")
        # Tự kiểm tra: mỗi câu phải có đề bài, nội dung và cặp [[ ]] cân đối
        dump = json.dumps(q, ensure_ascii=False)
        if not q["title"] or not q["sections"] or dump.count("[[") != dump.count("]]"):
            problems.append(f"Câu {q['id']}: thiếu đề bài/nội dung hoặc lệch [[ ]]")
    out = ROOT / "frontend" / "src" / "data" / "questions.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(questions, ensure_ascii=False, indent=1), encoding="utf-8")
    blanks = sum(json.dumps(q, ensure_ascii=False).count("[[") for q in questions)
    print(f"{len(questions)} câu, {blanks} ô đục lỗ -> {out.relative_to(ROOT)}")
    for p in problems:
        print("LỖI:", p)
    sys.exit(1 if problems or not questions else 0)


if __name__ == "__main__":
    main()
