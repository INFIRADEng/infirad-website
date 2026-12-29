// معمل الاشتعال الحراري: حرارة المحيط الحرجة من ملامسة منحنى التوليد لخط نزع الحرارة (سيمينوف).
// توليد أرهينيوسي حجمي Q·k(T) مقابل نزع خطي h·(T − Ta)؛ الحرج عند التماس: Q·k(T) = h·R·T²/E.
import { readInputs } from "./input-guard.mjs";
import { startLab } from "../lab-experience.mjs";

const INPUTS = [
  { id: "e", min: 60, max: 160 },
  { id: "q", min: 100, max: 800 },
  { id: "h", min: 200, max: 3000 },
];

const R = 8.314; // J/(mol·K)
const K400 = 3e-6; // ثابت سرعة التفاعل عند 400 كلفن (1/ث)
const TREF = 400; // كلفن

export const compute = (values) => {
  const input = readInputs(values, INPUTS);
  if (input._error) return input;
  const E = input.e * 1000; // J/mol
  const Q = input.q * 1e6; // J/m³
  const hh = input.h; // W/(m³·K)
  const f = (t) => Q * K400 * Math.exp(-(E / R) * (1 / t - 1 / TREF)) - (hh * R * t * t) / E;
  let lo = 200, hi = 3000;
  for (let i = 0; i < 200; i++) {
    const m = (lo + hi) / 2;
    if (f(m) < 0) lo = m; else hi = m;
  }
  const tc = (lo + hi) / 2;
  const dT = (R * tc * tc) / E;
  const ta = tc - dT;
  const qg = (Q * K400 * Math.exp(-(E / R) * (1 / tc - 1 / TREF))) / 1000;
  return { tac: ta - 273.15, tc: tc - 273.15, dT, qg };
};

if (typeof document !== "undefined") startLab(compute);
