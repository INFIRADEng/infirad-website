// معمل المفاعلين: خزان مخلوط تامّ ومفاعل جريان سُدّي لتفاعل من الرتبة الأولى.
// عدد دامكولر Da = k·τ يحكم التحويل: X = Da/(1+Da) للخزان، وX = 1−e^(−Da) للسدّي،
// ونسبة الحجم اللازمة V_خزان/V_سدّي = Da/ln(1+Da)، والإنتاجية الحجمية C₀·X/τ.
import { readInputs } from "./input-guard.mjs";
import { startLab } from "../lab-experience.mjs";

const INPUTS = [
  { id: "k", min: 0.05, max: 2, label: "ثابت معدل التفاعل", unit: "ث⁻¹" },
  { id: "tau", min: 0.5, max: 30, label: "زمن المكوث", unit: "ث" },
  { id: "ca0", min: 0.5, max: 5, label: "تركيز الداخل", unit: "مول/ل" },
];

export const compute = (values) => {
  const input = readInputs(values, INPUTS);
  if (input._error) return input;
  const Da = input.k * input.tau;
  const xc = Da / (1 + Da);
  const xp = 1 - Math.exp(-Da);
  return {
    da: Da,
    x_cstr: xc * 100,
    x_pfr: xp * 100,
    ratio: Da / Math.log(1 + Da),
    sty_cstr: (input.ca0 * xc) / input.tau,
    sty_pfr: (input.ca0 * xp) / input.tau,
  };
};

if (typeof document !== "undefined") startLab(compute);
