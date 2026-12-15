import { useMemo } from "react";
import { SvgXml } from "react-native-svg";
import type { BurgerDrawing as BurgerDrawingSpec } from "@tiagolifestyle/shared";

// Desenho do hambúrguer por camadas: cada escolha (pão, carne, queijo, extras, molho) aparece ou desaparece.
const BUN: Record<string, [string, string, string]> = {
  brioche: ["#D98A2B", "#B86E1C", "#F2C98A"],
  sesame: ["#E2A55A", "#C4843D", "#F4D7A6"],
  wholewheat: ["#A86B35", "#86521F", "#D9B38A"],
  glutenfree: ["#EDC889", "#D3A962", "#F8E6C2"],
};
const MEAT: Record<string, [string, string]> = {
  beef5: ["#5A3220", "#3E2114"],
  beef15: ["#62382A", "#44251A"],
  chicken: ["#C98B4B", "#A86E35"],
  turkey: ["#D8A46E", "#B9864F"],
  veggie: ["#6F5A38", "#4F4026"],
};
const CHEESE: Record<string, [string, string]> = {
  cheddar: ["#F2A921", "#D98E12"],
  mozzarella: ["#F7F1DC", "#E3D9B8"],
  light: ["#F6D46B", "#E2BC4C"],
};
const SAUCE: Record<string, string> = { ketchup: "#D8352A", mustard: "#E8B923", mayo: "#F6EEC9" };

interface Layer {
  h: number;
  draw: (y: number) => string;
}

function lettuceLeaf(y: number, big: boolean) {
  const h = big ? 22 : 13;
  const x0 = big ? 26 : 30;
  const x1 = big ? 274 : 270;
  let d = `M${x0},${y - h * 0.4} `;
  for (let x = x0; x < x1; x += 20) d += `Q${x + 10},${y + 7} ${x + 20},${y - 1} `;
  d += `L${x1},${y - h} `;
  for (let x = x1; x > x0; x -= 24) d += `Q${x - 12},${y - h - 6} ${x - 24},${y - h} `;
  d += "Z";
  return `<path d="${d}" fill="#6CC04A" stroke="#4E9A33" stroke-width="2"/>`;
}

export function burgerSvg(spec: BurgerDrawingSpec): { xml: string; height: number } {
  const layers: Layer[] = [];
  const bread = spec.bread;

  // De baixo para cima.
  if (bread === "none") layers.push({ h: 20, draw: (y) => lettuceLeaf(y, true) });
  else
    layers.push({
      h: 28,
      draw: (y) => {
        const [c, d, cut] = BUN[bread];
        return `<rect x="40" y="${y - 28}" width="220" height="28" rx="13" fill="${c}"/><rect x="40" y="${y - 14}" width="220" height="14" rx="10" fill="${d}" opacity=".45"/><rect x="44" y="${y - 28}" width="212" height="6" rx="3" fill="${cut}"/>`;
      },
    });
  if (spec.sauce !== "none") {
    const color = SAUCE[spec.sauce];
    layers.push({
      h: 5,
      draw: (y) => {
        let d = `M48,${y - 4} `;
        for (let x = 48; x < 252; x += 34) d += `Q${x + 8},${y + 9} ${x + 17},${y - 2} T${x + 34},${y - 4} `;
        return `<path d="${d}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/>`;
      },
    });
  }
  if (spec.extras.includes("lettuce")) layers.push({ h: 12, draw: (y) => lettuceLeaf(y, false) });
  if (spec.extras.includes("tomato"))
    layers.push({
      h: 11,
      draw: (y) =>
        [70, 150, 230]
          .map(
            (cx) =>
              `<ellipse cx="${cx}" cy="${y - 5.5}" rx="40" ry="6" fill="#E0463A" stroke="#B82F25" stroke-width="2"/><ellipse cx="${cx}" cy="${y - 6}" rx="24" ry="2.6" fill="#F27A6E"/>`
          )
          .join(""),
    });
  layers.push({
    h: 30,
    draw: (y) => {
      const [c, d] = MEAT[spec.meat];
      let s = `<rect x="34" y="${y - 30}" width="232" height="30" rx="15" fill="${c}"/><rect x="34" y="${y - 12}" width="232" height="12" rx="8" fill="${d}" opacity=".6"/>`;
      for (let x = 52; x < 250; x += 22) s += `<circle cx="${x}" cy="${y - 20 + ((x / 22) % 2) * 6}" r="2" fill="${d}"/>`;
      if (spec.meat === "veggie") for (let x = 62; x < 250; x += 30) s += `<circle cx="${x}" cy="${y - 16}" r="2.4" fill="#7FB24A"/>`;
      return s;
    },
  });
  if (spec.cheese !== "none") {
    const [color, stroke] = CHEESE[spec.cheese];
    for (let i = 0; i < Math.max(1, spec.cheeseSlices); i++)
      layers.push({
        h: 6,
        draw: (y) =>
          `<path d="M36,${y - 6} L264,${y - 6} L264,${y} L238,${y} L228,${y + 14} L218,${y} L150,${y} L140,${y + 18} L130,${y} L80,${y} L72,${y + 11} L64,${y} L36,${y} Z" fill="${color}" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>`,
      });
  }
  if (spec.extras.includes("bacon"))
    layers.push({
      h: 10,
      draw: (y) =>
        [0, 1]
          .map((i) => {
            const x0 = 44 + i * 108;
            const x1 = x0 + 104;
            const d = `M${x0},${y - 5} Q${x0 + 26},${y - 14} ${x0 + 52},${y - 5} T${x1},${y - 5}`;
            return `<path d="${d}" fill="none" stroke="#B5473A" stroke-width="9" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#F0B3A3" stroke-width="2.5" stroke-linecap="round"/>`;
          })
          .join(""),
    });
  if (spec.extras.includes("egg"))
    layers.push({
      h: 12,
      draw: (y) =>
        `<path d="M58,${y} Q60,${y - 14} 120,${y - 12} Q170,${y - 18} 236,${y - 9} Q250,${y} 58,${y} Z" fill="#FFFFFF" stroke="#E6E0D2" stroke-width="1.5"/><ellipse cx="150" cy="${y - 10}" rx="18" ry="8" fill="#F7B21C"/>`,
    });
  if (spec.extras.includes("pickles"))
    layers.push({
      h: 8,
      draw: (y) =>
        [78, 126, 174, 222]
          .map(
            (cx) =>
              `<ellipse cx="${cx}" cy="${y - 4}" rx="18" ry="4.5" fill="#7DA83E" stroke="#557A22" stroke-width="2"/><ellipse cx="${cx}" cy="${y - 4.3}" rx="10" ry="2" fill="#B9D77A"/>`
          )
          .join(""),
    });
  if (spec.extras.includes("onion"))
    layers.push({
      h: 6,
      draw: (y) =>
        [90, 150, 210].map((cx) => `<ellipse cx="${cx}" cy="${y - 3}" rx="26" ry="3.5" fill="none" stroke="#B57CC2" stroke-width="2.5"/>`).join(""),
    });
  if (bread === "none") layers.push({ h: 30, draw: (y) => lettuceLeaf(y - 8, true) });
  else
    layers.push({
      h: 62,
      draw: (y) => {
        const [c, d] = BUN[bread];
        let s = `<path d="M40,${y} C38,${y - 78} 262,${y - 78} 260,${y} Z" fill="${c}"/><path d="M40,${y} C40,${y - 8} 260,${y - 8} 260,${y} Z" fill="${d}" opacity=".5"/>`;
        s += `<path d="M78,${y - 40} C98,${y - 56} 140,${y - 60} 170,${y - 57}" fill="none" stroke="#FFFFFF" stroke-opacity="${bread === "brioche" ? 0.45 : 0.22}" stroke-width="7" stroke-linecap="round"/>`;
        const seeds: [number, number, number][] =
          bread === "sesame"
            ? [[110, 30, 20], [150, 40, -10], [190, 30, 30], [130, 22, 0], [172, 20, 15], [90, 18, -20], [210, 17, 10], [150, 14, 40]]
            : bread === "wholewheat"
              ? [[105, 28, 30], [140, 38, -20], [185, 30, 10], [160, 20, 60], [120, 16, -40], [205, 16, 20], [85, 14, 10]]
              : [];
        const seedColor = bread === "sesame" ? "#FFF3D6" : "#E8D3A8";
        for (const [sx, sy, r] of seeds)
          s += `<ellipse cx="${sx}" cy="${y - sy}" rx="4" ry="2" fill="${seedColor}" transform="rotate(${r} ${sx} ${y - sy})"/>`;
        return s;
      },
    });

  const total = layers.reduce((sum, layer) => sum + layer.h, 0);
  const height = Math.max(240, total + 40);
  let y = height - 14;
  const parts = [`<ellipse cx="150" cy="${height - 10}" rx="132" ry="8" fill="#000000" fill-opacity="0.12"/>`];
  for (const layer of layers) {
    parts.push(layer.draw(y));
    y -= layer.h - (layer.h > 20 ? 2 : 0);
  }
  return { xml: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 ${height}">${parts.join("")}</svg>`, height };
}

export function BurgerDrawing({ spec, width }: { spec: BurgerDrawingSpec; width: number }) {
  const { xml, height } = useMemo(() => burgerSvg(spec), [spec]);
  return <SvgXml xml={xml} width={width} height={(width * height) / 300} />;
}
