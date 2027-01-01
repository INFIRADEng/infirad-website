// معمل النفاذ الحراري: جسم شبه لانهائي سطحه عند حرارة ثابتة — erf(η) تعطي
// حرارة العمق، و3.64√(αt) عمق النفاذ 99%، والفيض اللحظي والحرارة المتراكمة.
import { readInputs } from "./input-guard.mjs";
import { startLab } from "../lab-experience.mjs";

const INPUTS = [
  { id: "ts", min: 100, max: 1200, label: "حرارة السطح", unit: "°م" },
  { id: "ti", min: 0, max: 100, label: "الحرارة الابتدائية للجسم", unit: "°م" },
  { id: "alpha", min: 0.1, max: 100, label: "الانتشارية الحرارية", unit: "مم²/ث" },
  { id: "k", min: 0.1, max: 400, label: "التوصيلية الحرارية", unit: "W/(m·K)" },
  { id: "t", min: 0.1, max: 600, label: "زمن التعرّض", unit: "ث" },
  { id: "x", min: 0.5, max: 100, label: "العمق تحت السطح", unit: "مم" },
];

// erf بدالة الخطأ المكمّلة: تقريب A&S 7.1.26 (خطأ مطلق < 1.5e-7)
const erfc = (x) => {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * z);
  const poly = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  const r = poly * Math.exp(-z * z);
  return x >= 0 ? r : 2 - r;
};

export const compute = (values) => {
  const input = readInputs(values, INPUTS);
  if (input._error) return input;
  if (!(input.ts > input.ti + 5)) {
    return { _error: "حرارة السطح لا تزيد على الحرارة الابتدائية بخمس درجات كلفن على الأقل: لا فرق حرارة ينتشر." };
  }
  const A = input.alpha * 1e-6; // م²/ث
  const t = input.t;
  const x = input.x / 1000; // م
  const eta = x / (2 * Math.sqrt(A * t));
  const F = erfc(eta); // T − Ti = (Ts − Ti)·erfc(η): عند السطح erfc(0)=1
  const tx = input.ti + (input.ts - input.ti) * F;
  const front = 3.64 * Math.sqrt(input.alpha * t); // مم
  const q = (input.k * (input.ts - input.ti)) / Math.sqrt(Math.PI * A * t); // W/m²
  const Q = 2 * input.k * (input.ts - input.ti) * Math.sqrt(t / (Math.PI * A)); // J/m²
  return {
    tx,
    reach_pct: F * 100,
    front_mm: front,
    q_kw: q / 1000,
    q_mj: Q / 1e6,
  };
};

if (typeof document !== "undefined") startLab(compute);
