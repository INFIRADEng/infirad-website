// معمل تجربة تفريغ الخزان: قانون تورشيللي على خزان أسطواني وثقب قريب من قاعه.
// الثقب في القاع نفسه تقريبًا فسّرع الخروج تتبع جذر عمق الماء فوقه؛ والزمن نتيجةُ تكامل لا قسمة.
import { readInputs } from "./input-guard.mjs";
import { startLab } from "../lab-experience.mjs";

const G = 9.81;
const CD = { sharp: 0.62, tube: 0.82, rounded: 0.97 };
const INPUTS = [
  { id: "tankD", min: 400, max: 2000 },
  { id: "holeD", min: 10, max: 60 },
  { id: "head", min: 0.5, max: 5 },
  { id: "edge", choices: ["sharp", "tube", "rounded"] },
];

export const compute = (values) => {
  const input = readInputs(values, INPUTS);
  if (input._error) return input;
  const A = Math.PI * (input.tankD / 1000) ** 2 / 4;
  const a = Math.PI * (input.holeD / 1000) ** 2 / 4;
  const head = input.head;
  const cd = CD[String(input.edge)] ?? CD.sharp;
  const v0 = cd * Math.sqrt(2 * G * head);
  const q0 = a * v0 * 1000;
  const tEmpty = (A / (cd * a)) * Math.sqrt(2 * head / G) / 60;
  const tHalf = tEmpty * Math.SQRT1_2;
  return { v0, q0, tEmpty, tHalf };
};

if (typeof document !== "undefined") startLab(compute);
