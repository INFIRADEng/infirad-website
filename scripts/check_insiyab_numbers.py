#!/usr/bin/env python3
"""حارس أرقام صفحة انسياب: كل رقم في الصفحة يجب أن يطابق ملف بياناته.

العهد المنشور على الصفحة: «كل رقم في هذه الواجهة يُقرأ من ملف بيانات مُولَّد بسكربت،
ولا رقم مكتوب بيد. يحرس ذلك سكربت تحقق يفشل إن اختلف رقم في الصفحة عن ملفه.»
هذا هو ذلك السكربت.

المصدر الوحيد: data/solutions.json في مستودع الديمو (مخرَج التشغيلات المحفوظة).
الفحص: كل عدد داخل <span class="num"> أو <td class="num"> أو <strong class="num">
في ملفَّي الصفحة (عربي/إنجليزي) يجب أن يكون قيمة مشتقّة من الملف أعلاه،
أو استثناءً معلنًا صراحة في EXEMPT (تاريخ الجلسة، أرقام الخطوات).

الخروج: 0 = كل الأرقام مطابقة؛ 3 = رقم بلا مصدر أو مختلف عن ملفه.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from decimal import Decimal, ROUND_HALF_UP, ROUND_HALF_UP

DEFAULT_DATA = (
    r"D:\INFIRAD\projects\insiyab\tasks\003_prototype-and-pitch"
    r"\insiyab-demo\data\solutions.json"
)
BODIES = [
    "scripts/bodies/insiyab.ar.html",
    "scripts/bodies/insiyab.en.html",
]

# استثناءات معلنة: ليست أرقام قياس (تاريخ جلسة ميدانية، ترقيم خطوات).
EXEMPT = {
    "14/11/2026",
    "01", "02", "03", "04",
}

NUM_BLOCK = re.compile(
    r'<(span|td|strong|em)\b[^>]*class="[^"]*\bnum\b[^"]*"[^>]*>(.*?)</\1>',
    re.S,
)
TAG = re.compile(r"<[^>]+>")
DIGITS = re.compile(r"[±+]?[0-9][0-9,]*(?:\.[0-9]+)?%?")


DATE = re.compile(r"\b\d{1,4}/\d{1,2}/\d{2,4}\b")


def r1(x: float) -> str:
    return f"{Decimal(str(x)).quantize(Decimal('0.1'), rounding=ROUND_HALF_UP)}"


def allowed_values(data: dict) -> tuple[set[str], dict[str, str]]:
    """قيم مسموحة مشتقّة من ملف البيانات + مصدر كل قيمة (للتقرير)."""
    allow: dict[str, str] = {}

    def put(val: str, src: str) -> None:
        allow.setdefault(val, src)
        if val[:1] in "+\u00b1":  # الصيغة المجرَّدة مسموحة أيضًا (12.1 في النصّ، +12.1 في الجدول)
            allow.setdefault(val[1:], src + " (unsigned)")

    arms = data["arms"]
    for arm, a in arms.items():
        if "n" in a:
            put(str(a["n"]), f"arms.{arm}.n")
        if "dur_min" in a:
            put(r1(a["dur_min"]), f"arms.{arm}.dur_min")
        if "dur_sd" in a:
            put("±" + r1(a["dur_sd"]), f"arms.{arm}.dur_sd")
        if "d_min" in a:
            put("+" + r1(a["d_min"]), f"arms.{arm}.d_min")
        for key in ("edges_hit", "edges_total", "trips", "closed_edge_count"):
            if key in a:
                put(f"{a[key]:,}", f"arms.{arm}.{key}")
        if "top3_share" in a:
            put(f"{round(a['top3_share'])}%", f"arms.{arm}.top3_share")

    test = data.get("test", {})
    if "network_edges" in test:
        put(f"{test['network_edges']:,}", "test.network_edges")

    disp = data.get("display", {})
    for key in ("base_min", "closure_min", "extra_min", "works_min", "extra_km"):
        if disp.get(key):
            put(str(disp[key]), f"display.{key}")
    if disp.get("labelled_threshold"):
        put(str(disp["labelled_threshold"]).split()[0], "display.labelled_threshold")

    return set(allow), allow


def scan(path: str, allow: set[str], allow_src: dict[str, str]):
    text = open(path, encoding="utf-8").read()
    bad, seen = [], []
    for m in NUM_BLOCK.finditer(text):
        inner = DATE.sub(" ", TAG.sub(" ", m.group(2)))
        for tok in DIGITS.findall(inner):
            tok = tok.strip()
            if not tok:
                continue
            if tok in EXEMPT:
                continue
            seen.append(tok)
            if tok not in allow:
                line = text[: m.start()].count("\n") + 1
                bad.append((line, tok, inner.strip()[:70]))
    return seen, bad


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", default=DEFAULT_DATA)
    args = ap.parse_args()

    data = json.load(open(args.data, encoding="utf-8"))
    allow, allow_src = allowed_values(data)

    total, all_bad = 0, []
    for body in BODIES:
        seen, bad = scan(body, allow, allow_src)
        total += len(seen)
        all_bad.extend((body, *b) for b in bad)
        print(f"{body}: {len(seen)} عددًا مفحوصًا، {len(bad)} مخالفة")

    if all_bad:
        print("\nمخالفات (رقم في الصفحة بلا مطابق في ملف البيانات):")
        for body, line, tok, ctx in all_bad:
            print(f"  {body}:{line}  «{tok}»  ← {ctx}")
        print("\nالخروج 3: رقم مكتوب بيد أو مختلف عن ملفه.")
        return 3

    print(f"\nكل الأرقام مطابقة ({total} عددًا، مصدرها {args.data}).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
