// معمل كهف الهواء المضغوط: كتلة الهواء المحتجزة بين ضغط التشغيل والضغط الأدنى،
// والشغل المثالي لضغطها، والطاقة المكافئة من قانون الغاز المثالي والضغط متساوي الإنتروبيا.
import { readInputs } from "./input-guard.mjs";
import { startLab } from "../lab-experience.mjs";

const INPUTS = [
  { id: "v", min: 50000, max: 600000, label: "حجم الكهف", unit: "m³" },
  { id: "p", min: 40, max: 110, label: "ضغط التشغيل", unit: "bar" },
  { id: "pmin", min: 5, max: 60, label: "الضغط الأدنى", unit: "bar" },
];

const R = 0.2869; // kJ/(kg·K) للهواء
const KAPPA = 1.4; // نسبة الحرارة النوعية
const T = 293.15; // K حرارة دخل ثابتة
const CP = (KAPPA / (KAPPA - 1)) * R; // 1.0042 kJ/(kg·K)
const A = (KAPPA - 1) / KAPPA; // 0.2856

export const compute = (values) => {
  const input = readInputs(values, INPUTS);
  if (input._error) return input;
  const V = input.v;
  const p = input.p;
  const pmin = input.pmin;
  if (!(p > pmin)) return { _error: "ضغط التشغيل يساوي الضغط الأدنى أو يقلّ عنه: لا هواء يُدفع إلى الكهف." };
  const m = (V * (p - pmin) * 100) / (R * T); // kg
  const w = CP * T * (Math.pow(p / pmin, A) - 1); // kJ/kg
  const E = (m * w) / 3.6e6; // MWh
  return {
    mass_t: m / 1000,
    work_kj: w,
    energy_mwh: E,
    hours_100: E / 100,
    dens: (E * 1000) / V,
  };
};

if (typeof document !== "undefined") startLab(compute);
