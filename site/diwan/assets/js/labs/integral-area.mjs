// معمل تجربة التكامل: مجاميع ريمان على منحنى معدل التبريد (k=0.08 من 90°).
import { readInputs } from "./input-guard.mjs";
import { startLab } from "../lab-experience.mjs";

const K = 0.08, A = 65, F0 = A * K; // 5.2 °م/د
const INPUTS = [
  { id: "n", min: 2, max: 64 },
  { id: "minutes", min: 10, max: 30 },
  { id: "scheme", choices: ["left", "right", "midpoint", "trapezoid"] },
];

export const compute = (values) => {
  const input = readInputs(values, INPUTS);
  if (input._error) return input;
  const n = Math.max(1, Math.min(256, Math.round(input.n)));
  const M = input.minutes;
  const scheme = String(input.scheme);
  const exact = A * (1 - Math.exp(-K * M));
  const h = M / n;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const a = i * h, b = a + h;
    const height = scheme === "left" ? Math.exp(-K * a)
      : scheme === "right" ? Math.exp(-K * b)
      : scheme === "midpoint" ? Math.exp(-K * (a + b) / 2)
      : (Math.exp(-K * a) + Math.exp(-K * b)) / 2;
    sum += F0 * height * h;
  }
  const approx = sum;
  return { approx, exact, gap: approx - exact, rel: exact === 0 ? 0 : 100 * (approx - exact) / exact };
};

if (typeof document !== "undefined") startLab(compute);
