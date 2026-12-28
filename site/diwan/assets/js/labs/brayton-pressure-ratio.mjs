// معمل دورة برايتون المثالية: الكفاءة والشغل النوعي من نسبة الضغط وحدّي الحرارة.
// الهواء غاز مثالي بثابت k = 1.4 وcp = 1.005 kJ/(kg·K)؛ الضاغط والتوربين أيزنتروبيان.
import { readInputs } from "./input-guard.mjs";
import { startLab } from "../lab-experience.mjs";

const INPUTS = [
  { id: "rp", min: 4, max: 30 },
  { id: "t1", min: 280, max: 320 },
  { id: "t3", min: 1200, max: 1800 },
];

const K = 1.4;
const CP = 1.005;

export const compute = (values) => {
  const input = readInputs(values, INPUTS);
  if (input._error) return input;
  const rp = input.rp, t1 = input.t1, t3 = input.t3;
  const x = Math.pow(rp, (K - 1) / K);
  const eta = 100 * (1 - 1 / x);
  const t2 = t1 * x;
  const t4 = t3 / x;
  const wt = CP * (t3 - t4);
  const wc = CP * (t2 - t1);
  const wnet = wt - wc;
  const bwr = 100 * wc / wt;
  return { eta, t2, t4, wnet, bwr };
};

if (typeof document !== "undefined") startLab(compute);
