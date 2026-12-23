/** Leaves for the ants to carry (LinkRow.vue), each 200 by 60, from its stem on the left to its tip. */
type Kind = {
  /** Where it's widest, from 0.3 (near the stem) to 0.7 (near the tip), and how blunt its ends are. */
  widest: number;
  blunt: number;
  /** How far the middle bows up. */
  bow: number;
  veins: number;
  /** How much of its half-width the edge takes away, from stem (0) to tip (1). */
  edge?: (along: number) => number;
};
const part = (value: number) => value - Math.floor(value);
const KINDS: Kind[] = [
  // Long and smooth, with a nibble out of it
  { widest: 0.5, blunt: 0.75, bow: 7, veins: 4, edge: (u) => Math.max(0, 0.35 - Math.abs(u - 0.7) * 16) },
  // Toothed
  { widest: 0.42, blunt: 0.7, bow: 3, veins: 6, edge: (u) => 0.24 * part(u * 11) },
  // Lobed, like an oak's
  { widest: 0.58, blunt: 0.5, bow: -3, veins: 5, edge: (u) => 0.34 * (1 - Math.abs(Math.sin(Math.PI * u * 5)) ** 0.6) },
  // Broad and blunt
  { widest: 0.36, blunt: 0.46, bow: 2, veins: 5 },
  // A banana leaf the wind has slit
  { widest: 0.5, blunt: 0.42, bow: 6, veins: 9, edge: (u) => (part(u * 6 + 0.35) < 0.09 ? 0.6 : 0) },
  // Wavy
  { widest: 0.62, blunt: 0.65, bow: -5, veins: 5, edge: (u) => 0.1 + 0.1 * Math.sin(u * 34) },
];

const STEPS = 66;
function draw({ widest, blunt, bow, veins, edge = () => 0 }: Kind) {
  const middle = (u: number) => 33 - 6 * u - bow * Math.sin(Math.PI * u);
  const half = (u: number) => 27 * Math.sin(Math.PI * u ** (Math.log(0.5) / Math.log(widest))) ** blunt;
  const at = (u: number, off: number) => `${(u * 200).toFixed(0)} ${(middle(u) + off).toFixed(1)}`;
  const steps = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);
  const side = (way: 1 | -1) => steps.map((u) => at(u, way * half(u) * (1 - edge(u))));
  const ribs = Array.from({ length: veins }, (_, i) => 0.14 + (i * 0.7) / veins).flatMap((u) => [-0.62, 0.62].map((way) => `M${at(u, 0)}L${at(u + 0.07, way * half(u + 0.07))}`));
  return { edge: `M${side(-1).join("L")}L${side(1).reverse().join("L")}Z`, veins: `M${at(0, 0)}Q${at(0.5, -bow)} ${at(1, 0)}${ribs.join("")}`, stem: `M${at(0, 0)}q-5 2-8 11` };
}
export const LEAVES = KINDS.map(draw);
