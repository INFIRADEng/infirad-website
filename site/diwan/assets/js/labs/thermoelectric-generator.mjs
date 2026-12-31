// معمل المولّد الكهروحراري: كفاءة التحويل من حرارة المصدر إلى كهرباء بدلالة معامل
// الجدارة ZT، ونسبة ما تبلغه من كفاءة كارنو، والقدرة المستخرجة من حرارة المصدر.
import { readInputs } from "./input-guard.mjs";
import { startLab } from "../lab-experience.mjs";

const INPUTS = [
  { id: "th", min: 80, max: 500, label: "حرارة المصدر الحار", unit: "°م" },
  { id: "tc", min: 5, max: 80, label: "حرارة المصرف البارد", unit: "°م" },
  { id: "zt", min: 0.1, max: 3, label: "معامل الجدارة ZT", unit: "بلا وحدة" },
  { id: "qh", min: 10, max: 500, label: "حرارة ممتصة من المصدر", unit: "W" },
];

export const compute = (values) => {
  const input = readInputs(values, INPUTS);
  if (input._error) return input;
  const Th = input.th + 273.15;
  const Tc = input.tc + 273.15;
  if (!(Th > Tc + 5)) {
    return { _error: "حرارة المصدر لا تزيد على حرارة المصرف بخمس درجات كلفن على الأقل: لا تدفّق حرارة يُحوَّل." };
  }
  const carnot = 1 - Tc / Th;
  const s = Math.sqrt(1 + input.zt);
  const frac = (s - 1) / (s + Tc / Th);
  const eta = carnot * frac;
  const pw = input.qh * eta;
  return {
    eta_pct: eta * 100,
    power_w: pw,
    qc_w: input.qh - pw,
    ratio_pct: frac * 100,
    carnot_pct: carnot * 100,
  };
};

if (typeof document !== "undefined") startLab(compute);
