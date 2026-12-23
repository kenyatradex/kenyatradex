import { C, E, F, G, L, P, R, S, box, eye, glad, hat, look, pet, puff, wheel } from "./pen.mjs";
import { goOn, places } from "./places.mjs";
/** Each scene: its size, how sharp to render it, and its parts from back to front. `at` is the point a part turns about; `on` is the part it's attached to. */
const part = (name, art, at, on) => ({ name, art, at, on });
const waves = (y, w, step, h, from = -60) => { let d = `M${from} ${y}`; for (let x = from; x < w + 60; x += step) d += `q${step / 2} ${-h} ${step} 0`; return `${d}V1300H${from}Z`; };
const crest = (x, y, k = 1) => L(`M${x} ${y}q${12 * k} ${-9 * k} ${24 * k} 0t${24 * k} 0`, 3.5, "#fff");

// ---- the cast
const spots = (list) => list.map(([x, y, r, q = 1]) => F(P(x - r, y - r * 0.5 * q, x - r * 0.1, y - r * q, x + r, y - r * 0.3, x + r * 0.7, y + r * 0.8 * q, x - r * 0.5, y + r * q), C.brown, 0.85)).join("");
const monkey = (x, y, k = 1) => G(`translate(${x} ${y}) scale(${k})`,
  S(E(-27, 0, 9, 10), C.brown, { s: 0 }), S(E(27, 0, 9, 10), C.brown, { s: 0 }), S(E(0, 0, 27, 26), C.brown, { s: 7 }),
  F(E(-9, -2, 11, 12) + E(9, -2, 11, 12) + E(0, 9, 16, 12), "#ffdcb8"), eye(-8, -3, 3.6), eye(8, -3, 3.6), L("M-8 11q8 8 16 0", 3), F(E(-15, 7, 4, 3) + E(15, 7, 4, 3), C.coral, 0.7), pet(0, 0, 34, 30));
const captain = (x, y, k = 1) => monkey(x, y, k) + G(`translate(${x} ${y}) scale(${k})`, S("M-25-18q-3-20 25-20t25 20Z", "#fff", { s: 5 }), S(R(-26, -22, 52, 9, 4), C.ink, { s: 0 }), F(E(0, -30, 4), C.gold));
const zebraHead = [
  S("M-6-34q-8-18 2-22q9 6 8 20Z", "#fff", { s: 0, w: 4 }), S("M12-34q-2-18 8-20q8 8 4 22Z", "#fff", { s: 0, w: 4 }),
  S("M-12 40q-6-60 6-72q18-14 32 2q8 12 26 26q14 14 2 24q-16 8-34-4q-2 14 0 26Z", "#fff", { s: 7, inside: L("M-14-8q14-2 20 6M-14 8q12 0 18 7M-14 24q12 0 18 5M6-40q2 10 0 16M20-36q-2 8-6 12", 6) + F(E(56, 12, 15, 17), "#6b5877") }),
  eye(20, -8, 4), pet(24, -2, 44, 38), L("M44 18q8 2 12-4", 3), F(E(56, 2, 2.4), C.ink)].join("");
const truck = (x, y, c = C.coral, { w = 182, cab = C.butter, driver = G("translate(238 46) scale(.5)", zebraHead) } = {}) => G(`translate(${x} ${y})`,
  S(R(0, 92, w + 118, 14, 4), C.steel, { s: 0 }), c ? box(4, 0, w, 88, c, 14) : "",
  G(`translate(${w - 182} 0)`, S("M206 104V26q0-12 12-12h42q12 0 18 14l12 30q14 4 14 18v28Z", cab, { s: 12, inside: F(R(200, 78, 110, 9, 0), C.red) }),
    S("M220 60V34q0-6 6-6h28q8 0 11 8l10 24Z", C.sky, { s: 0 }), driver, F(P(218, 61, 268, 61, 268, 72, 218, 72), cab), L("M220 61h45", 4), L("M224 74h14", 4), S(E(294, 84, 8, 7), "#fff", { s: 0, w: 4 })));

// ---- hero
const palm = (x, y, k) => G(`translate(${x} ${y}) scale(${k})`, S("M-5 0q6-50-6-96h12q8 48 8 96Z", "#c98d5a", { s: 5, w: 4 }), ...[[-62, -78], [-48, -122], [2, -146], [52, -124], [64, -80]].map(([a, b]) => S(`M0-96Q${a * 0.4} ${b - 18} ${a} ${b}Q${a * 0.5} ${b + 18} 0-92Z`, C.green, { s: 5, w: 4 })));
const giraffeBody =
  pet(1328, 588, 100, 76) +
  L("M1428 560q34 16 26 66", 6) + S(E(1455, 632, 9, 15), C.brown, { s: 0 }) +
  [1262, 1392].map((x) => S(P(x - 20, 660, x + 22, 660, x + 16, 806, x - 14, 806), C.gold, { s: 10, inside: spots([[x, 690, 15], [x + 6, 730, 13]]) + F(R(x - 40, 752, 80, 60, 0), C.butter) + F(P(x - 30, 806, x + 2, 752, x + 16, 752, x - 14, 806) + P(x + 4, 806, x + 34, 752, x + 50, 752, x + 20, 806), C.ink) }) + S(R(x - 32, 802, 66, 18, 6), C.steel, { s: 5 }) + wheel(x - 16, 826, 13) + wheel(x + 18, 826, 13)).join("") +
  S("M1218 596q-10-66 40-86h110q74 6 76 80v54q0 34-36 34h-152q-36 0-38-34Z", C.gold, { s: 20, inside: spots([[1262, 560, 22], [1320, 552, 24], [1384, 560, 23], [1290, 612, 24], [1330, 622, 18], [1244, 636, 16], [1330, 668, 18]]) }) +
  S(R(1352, 588, 70, 54, 8), C.cream, { s: 7 }) + F(R(1364, 601, 46, 7, 3) + R(1364, 615, 30, 7, 3), C.coral);
const giraffeNeck =
  pet(1168, 320, 44, 70) + pet(1226, 460, 50, 90) +
  F(E(1150, 250, 38, 36), C.gold) +
  S("M1222 596q-22-150-112-332l64-34q112 150 176 300q6 60-50 86q-60 14-78-20Z", C.gold, { s: 0, w: 0, inside: spots([[1170, 290, 20], [1196, 344, 22], [1172, 366, 13], [1222, 402, 23], [1246, 468, 23], [1218, 474, 14], [1278, 528, 22], [1240, 550, 18]]) }) +
  L("M1222 590q-24-150-112-326M1174 230q96 130 146 256", 5) + L("M1190 238q82 116 126 226", 12, C.brown);
const giraffeHead =
  pet(1100, 236, 108, 72) +
  L("M1180 206q6-26-2-40M1152 200q-2-24-14-36", 7) + S(E(1178, 162, 9), C.brown, { s: 0 }) + S(E(1136, 160, 9), C.brown, { s: 0 }) +
  S("M1192 218q36-22 56-4q-14 26-50 22Z", C.gold, { s: 6 }) +
  S("M1202 226q-6 50-62 54q-40 30-104 28q-32-4-28-32q4-24 40-30q40-10 66-40q52-26 88 20Z", C.gold, { s: 14, inside: F(E(1026, 284, 50, 40), C.cream) + spots([[1172, 224, 14], [1140, 262, 10]]) }) +
  F(E(1024, 266, 4, 5), C.ink) + L("M1012 292q36 10 66-8", 4) + eye(1122, 234, 9) + L("M1108 220q14-10 28-2", 4) + F(E(1094, 268, 12, 8), C.coral, 0.55) +
  G("rotate(-10 1160 206)", hat(1160, 206, 38, C.coral));
/** Its jaw, behind whatever it has in its teeth; the muzzle comes down over that. */
const giraffeJaw = S("M1130 262q-8 46-58 54q-42 8-60-6q-8-12 4-26Z", C.gold, { s: 9, inside: F(E(1030, 308, 46, 40), C.cream) });
/** A plank held in the teeth, with the rope made fast to its end. HarbourScene.vue knows where that is. */
const giraffePlank = G("rotate(-2 1010 286)", S(R(930, 277, 150, 21, 6), "#c98d5a", { s: 6 }), L("M968 284h26M948 291h40", 2.5, C.brown)) + [1000, 1017].map((x) => S(R(x, 279, 15, 13, 4), "#fff", { s: 0, w: 3.5 })).join("") + S(R(946, 273, 18, 30, 7), C.gold, { s: 0, w: 4.5 });
const giraffeRope = F(R(949.5, 292, 11, 100, 3), C.ink) + F(R(953, 293, 4, 97, 1), C.gold) + `<path d="M919 290h72v102h-72Z" fill="none"/>`;
const muzzle = "M1202 226q-6 50-62 54q-22 12-50 6q-42 16-80 6q-6-6-4-18q4-22 42-28q40-10 66-40q52-26 88 20Z";
const giraffeBite = giraffeHead.replaceAll("M1202 226q-6 50-62 54q-40 30-104 28q-32-4-28-32q4-24 40-30q40-10 66-40q52-26 88 20Z", muzzle).replace(L("M1012 292q36 10 66-8", 4), "");
/** The muzzle again, to go over something that moves by itself. */
const giraffeLip = `<clipPath id="lip"><path d="M960 190H1098V330H960Z"/></clipPath><g clip-path="url(#lip)">${S(muzzle, C.gold, { s: 14, inside: F(E(1026, 278, 50, 40), C.cream) })}${F(E(1024, 264, 4, 5), C.ink)}${F(E(1094, 268, 12, 8), C.coral, 0.55)}</g>`;
/** A container's place: the middle of its top edge. HarbourScene.vue moves them from these places, so keep the two in step. */
const crate = (x, y, c) => box(x - 75, y, 150, 72, c, 14);
const sling = L("M955 350L887 398M955 350L1023 398", 4.5) + S(R(881, 394, 148, 10, 4), C.steel, { s: 0, w: 4 }) + S(E(955, 350, 10), C.gold, { s: 0 });
const ship =
  G("translate(0 56)", S(R(604, 508, 104, 196, 8), C.cream, { s: 14 }) + S(R(590, 494, 130, 20, 6), C.coral, { s: 0 }) + S(R(632, 454, 34, 42, 5), C.coral, { s: 7, inside: F(R(620, 464, 60, 10, 0), "#fff") }) +
  S(R(616, 532, 80, 58, 8), "#5b4a78", { s: 0 }) + captain(656, 574, 0.92) + F(R(619, 578, 74, 10, 2), C.cream) + [626, 654, 682].map((x) => S(E(x, 626, 9), C.sky, { s: 0, w: 4 })).join("")) +
  S("M548 692h612q-20 112-96 150H640q-70-30-92-150Z", C.red, { s: 24, inside: F(R(500, 790, 700, 80, 0), "#8d2f45") + F(R(500, 782, 700, 9, 0), "#fff") }) +
  F(R(1064, 722, 40, 7, 3), "#fff", 0.6) + S(E(1090, 742, 12), C.cream, { s: 0, w: 4 }) + L("M1090 742v24m-10-6q10 12 20 0", 4);
const loaded = crate(805, 618, C.butter) + crate(805, 544, C.aqua) + crate(805, 470, C.red) + ship;
const hippo =
  pet(450, 812, 122, 64) +
  S("M330 870q-8-78 84-84q34-34 88-24q52 12 58 58q60-2 60 50Z", "#a88fc0", { s: 18 }) + S(E(438, 766, 13, 14), "#a88fc0", { s: 4 }) + S(E(512, 762, 13, 14), "#a88fc0", { s: 4 }) +
  S("M462 836q70 14 154 4q4 42-70 42q-80 0-84-46Z", "#bfa8d3", { s: 10 }) + eye(490, 796, 8) +
  G("rotate(-6 474 756)", S("M436 756q-4-34 38-34t38 34Z", "#fff", { s: 8 }), S(R(434, 748, 80, 14, 6), C.ink, { s: 0 }), F(E(474, 736, 6), C.gold)) +
  S(E(368, 836, 25), C.coral, { s: 5, inside: F(R(340, 830, 60, 11, 0), "#fff") + F(R(363, 806, 10, 60, 0), "#fff") }) + F(E(368, 836, 10), "#a88fc0") + L(E(368, 836, 10), 4);
/** What a yawn shows. With the mouth shut the snout covers it. */
const hippoMouth = S("M472 834q10-26 66-28q58 2 70 32q-60 16-136-4Z", "#8d2f45", { s: 0, w: 0 }) + F(E(546, 838, 42, 9), C.pink) + [578, 596].map((x) => S(R(x - 6, 822, 13, 18, 5), "#fff", { s: 0, w: 3.5 })).join("");
const hippoSnout = S("M460 822q22-32 86-26q66 4 72 42q-8 14-74 14q-74 0-84-30Z", "#bfa8d3", { s: 10 }) + F(E(562, 812, 5, 7) + E(588, 814, 5, 7), C.ink) + F(E(480, 828, 12, 8), C.coral, 0.5);
const plane = (x, y, k) => G(`translate(${x} ${y}) scale(${k})`,
  S("M30 6L-6-54h32l54 52Z", C.coral, { s: 7 }), S("M96 0L128-34h26l-16 38Z", C.aqua, { s: 0 }),
  S("M10 4q90-22 200-10q52 8 54 34q-4 28-70 32H96Q22 54 10 4Z", C.cream, { s: 13, inside: F("M0 34q130 22 280 0v60H0Z", C.aqua) }), S("M216-2q30 4 38 20h-40Z", C.sky, { s: 0, w: 4 }),
  S("M104 34h62l-44 66H94Z", C.coral, { s: 8 }), S(R(108, 72, 34, 16, 8), C.butter, { s: 0, w: 4 }), [70, 98, 126, 154, 182].map((a) => F(R(a, 12, 11, 14, 5), C.ink)).join(""), L("M236 40q10 4 16-3", 3.5));

/** For windows wider than the scene is tall, the hero's sea goes on this far to the left, and the shore a little to the right (pages/index.vue). */
const OPEN = 1080;
const ASHORE = 180;
/** The pier the trucks load on: rows of planks that widen towards you, a beam along the front, and legs standing in the sea, which shows between them. */
const ROWS = [828, 848, 872, 902, 942, 1000];
const planks = ROWS.slice(1).map((below, r) => {
  const y = ROWS[r], h = below - y, joints = [];
  for (let x = 1130 + ((r * 157) % 230); x < 1920; x += 236 + ((r * 41) % 60)) joints.push(x);
  const from = [1040, ...joints];
  return (
    from.map((x, i) => F(R(x, y, (from[i + 1] || 1960) - x, h, 0), ["#dca671", "#d39a64", "#e3b27f", "#d8a06a"][(r * 3 + i * 2 + (i % 3)) % 4])).join("") +
    // The grain, a line or two to a plank
    from.map((x, i) => L(`M${x + 34 + ((i * 47 + r * 31) % 60)} ${y + h * 0.42}q34 ${-h * 0.12} 74 0M${x + 120 + ((i * 29 + r * 53) % 50)} ${y + h * 0.7}h38`, 2.2, "#b87f4c")).join("") +
    L(`M1040 ${y}H1960`, 3.4, "#7a4f38") +
    joints.map((x) => L(`M${x} ${y}v${h}`, 3.4, "#7a4f38") + F([x - 9, x + 9].map((n) => E(n, y + h * 0.3, 2.2) + E(n, y + h * 0.72, 2.2)).join(""), "#7a4f38")).join("")
  );
}).join("");
const rope = (x, y, w) => [0, 9, 18].map((d) => L(`M${x} ${y + d}q${w / 2} 7 ${w} 0`, 6, "#f0cf8f") + L(`M${x} ${y + 5 + d}q${w / 2} 7 ${w} 0`, 1.8, C.brown)).join("");
const ripple = (x, y, w) => L(`M${x - w} ${y}q${w * 0.5} 9 ${w} 9t${w} -9`, 4, "#fff") + L(`M${x - w * 0.6} ${y + 15}q${w * 0.6} 7 ${w * 1.2} 0`, 3, "#fff");
const leg = (x, top, w, wet, fill = "#a86f43") => S(`M${x} ${top}h${w}V${wet}q${-w / 2} 9 ${-w} 0Z`, fill, { s: 8, inside: L(`M${x + w * 0.35} ${top + 20}v${(wet - top) * 0.4}M${x + w * 0.68} ${top + 34}v${(wet - top) * 0.3}`, 2.4, C.brown) + F(R(x, wet - 20, w, 40, 0), C.ink, 0.22) }) + ripple(x + w / 2, wet, w * 0.95);
const cap = (x, y, w) => S(E(x + w / 2, y, w / 2, 7), "#dca671", { s: 0, w: 4 });
const LEGS = [1230, 1400, 1570, 1740];
const pier =
  // Its shade on the water, the far legs, then the near ones
  F("M1078 1020H1900V1054q-60 14-120 0t-120 0t-120 0t-120 0t-120 0t-120 0t-90-4Z", "#17525c", 0.45) +
  LEGS.map((x) => leg(x - 74, 1014, 20, 1050, "#7a4f38")).join("") + LEGS.map((x) => leg(x, 1014, 32, 1078)).join("") +
  L("M1118 1028L1226 1066M1266 1066L1396 1028", 8, "#7a4f38") +
  leg(1040, 800, 30, 1010) + cap(1040, 802, 30) + rope(1040, 836, 30) +
  S("M1062 828H1900V1000H1084Z", "#dca671", { s: 0, inside: planks }) +
  S("M1082 998H1900V1028H1086Z", "#b87a4a", { s: 6, inside: L("M1150 1012h90M1330 1016h60M1480 1010h110M1690 1015h70", 2.4, C.brown) }) +
  F([1240, 1410, 1580, 1750].map((x) => E(x, 1013, 4) + E(x + 14, 1013, 4)).join(""), C.ink) +
  leg(1074, 950, 38, 1086) + cap(1074, 952, 38) + rope(1074, 974, 38) +
  S("M1132 838v-20q-12-14 14-14t14 14v20Z", C.red, { s: 5 });
const hero = { name: "hero", w: 1600, h: 1130, x: 1.3, parts: [
  part("cloud-a", puff(930, 150, 1.05, "#fff3e6"), [980, 150]), part("cloud-b", puff(1330, 330, 1.5, "#ffd9cf"), [1400, 330]), part("cloud-c", puff(640, 420, 0.8, "#fff3e6"), [700, 420]),
  part("plane", plane(1372, 160, 0.68), [1470, 185]),
  { right: ASHORE, ...part("land", F("M250 716q90-44 210-30q140-44 290-38q70-54 170-28q90-44 190 0q120-50 250 0q130-34 260 20q110-40 220 0v70H560Z", "#a6dcc0") + F("M700 712q120-64 260-30q160-54 330-8q160-28 340 12q110-26 220 0v40H700Z", "#7cc5a5") + palm(1140, 668, 0.62) + palm(1500, 640, 0.8) + palm(1560, 656, 0.6) +
    // The tusks over Moi Avenue
    G("translate(-790 34)", S("M1176 672q-8-92 64-126q-36 60-40 126Z", "#fff", { s: 6, w: 4 }) + S("M1286 672q8-92-64-126q36 60 40 126Z", "#fff", { s: 6, w: 4 })) + palm(330, 700, 0.5) + palm(548, 700, 0.66)) },
  { left: OPEN, right: ASHORE, ...part("sea-back", F(waves(706, 1640 + ASHORE, 90, 16, -60 - OPEN), "#79d2cd") + [-980, -690, -520, -230, 120, 300, 470, 1130].map((x, i) => crest(x, 738 + (i % 2) * 18)).join("")) },
  part("ship", ship, [850, 830]),
  { left: OPEN, right: ASHORE, ...part("sea-mid", F(waves(806, 1640 + ASHORE, 120, 22, -60 - OPEN), "#4fbab8") + [-900, -640, -330, -140, 60, 250, 700, 860, 1010].map((x, i) => crest(x, 846 + (i % 3) * 16, 1.2)).join("")) },
  part("hippo", hippo, [470, 860]), part("mouth", hippoMouth, [474, 840], "hippo"), part("snout", hippoSnout, [474, 840], "hippo"), part("squint", F(E(490, 794, 11, 12), "#a88fc0") + L("M480 797q10 7 20 0", 4.5), [490, 796], "hippo"),
  { left: OPEN, right: ASHORE, ...part("sea-front", F(waves(864, 1640 + ASHORE, 150, 24, -60 - 1050), "#2f9d9a") + [-960, -740, -460, -180, 90, 330, 560, 800, 980].map((x, i) => crest(x, 912 + (i % 2) * 30, 1.4)).join("") + [-860, -590, -280, 20, 300, 640, 890].map((x, i) => crest(x, 1014 + ((i * 2) % 3) * 17, 1.7)).join("")) },
  { right: ASHORE, ...part("quay", pier) },
  part("giraffe", giraffeBody, [1330, 830]), part("neck", giraffeNeck, [1276, 570]), part("head", giraffeJaw + giraffePlank + giraffeBite, [1160, 250]), part("wink", F(E(1122, 232, 12, 14), C.gold) + L("M1111 236q11 8 22 0", 4.5), [1122, 234], "head"), part("rope", giraffeRope, [955, 292]),
  ...[["a", C.butter, undefined], ["b", C.aqua, monkey(246, 46, 0.62)]].flatMap(([n, cab, driver]) => [part(`truck-${n}`, F(E(1262, 949, 142, 9), "#7a4f38", 0.45) + truck(1124, 818, "", { w: 150, cab, driver })), ...[1172, 1218, 1354].map((x, i) => part(`wheel-${n}${i}`, wheel(x, 928, 21), [x, 928]))]),
  part("crate-a", crate(963, 618, C.blue), [963, 564]), part("crate-b", crate(963, 544, C.coral), [963, 490]), part("crate-c", crate(955, 404, C.teal), [955, 350]),
  part("crate-d", crate(805, 618, C.butter), [805, 564]), part("crate-e", crate(805, 544, C.aqua), [805, 490]), part("crate-f", crate(805, 470, C.red), [805, 416]), part("sling", sling, [955, 350]),
] };

// ---- one small scene per service, 400 by 260
const card = (name, ...parts) => ({ name, w: 400, h: 260, x: 2.2, parts });
const paper = (x, y, r = 0) => G(`rotate(${r} ${x + 60} ${y + 75})`, S(R(x, y, 124, 154, 5), "#fff", { s: 9 }), F(R(x + 16, y + 18, 58, 9, 4), C.coral), F([40, 56, 72, 88].map((v, i) => R(x + 16, y + v, [92, 80, 88, 50][i], 6, 3)).join(""), C.grey));
const parcel = (x, y, w, h, c = "#e0a86c") => S(R(x, y, w, h, 4), c, { s: 8, inside: F(R(x + w * 0.4, y, w * 0.2, h, 0), C.cream, 0.8) });
const meerkat = (x, y) => G(`translate(${x} ${y})`, S("M-18 26q-2-12 4-20h28q6 8 4 20Z", "#d9a066", { s: 4, inside: F(E(0, 26, 10, 14), C.cream) }), S(E(-19, -20, 6, 7), C.brown, { s: 0, w: 4 }), S(E(19, -20, 6, 7), C.brown, { s: 0, w: 4 }), S("M-22-14q2-22 22-22t22 22q-2 22-22 28q-20-6-22-28Z", "#d9a066", { s: 6, inside: F(E(-9, -12, 8, 9) + E(9, -12, 8, 9), C.brown) }), eye(-8, -12, 3.6), eye(8, -12, 3.6), F(E(0, 4, 5, 4), C.ink), pet(0, -4, 28, 32));
/** A hand round an upright handle: the back of it, the thumb along the top and three fingers coming round. */
const fist = (x, y) => S(E(x + 15, y + 18, 17, 23), "#ffdcb8", { s: 5 }) + G(`rotate(-24 ${x + 4} ${y - 2})`, S(R(x - 12, y - 9, 34, 13, 6.5), "#ffdcb8", { s: 0, w: 4 })) + [0, 12, 24].map((dy, i) => S(R(x - 17 + i * 1.5, y + 3 + dy, 34 - i * 2, 13.5, 6.7), "#ffdcb8", { s: 0, w: 4 })).join("");
const panda = (x, y) => G(`translate(${x} ${y})`, S("M-44 92q-10-66 14-78h60q24 12 14 78Z", "#fff", { s: 11, inside: F(R(-60, 10, 120, 30, 0), C.ink) }), S(E(-31, -44, 14), C.ink, { s: 0 }), S(E(31, -44, 14), C.ink, { s: 0 }), S(E(0, -14, 42, 37), "#fff", { s: 9 }), G("rotate(24 -16 -14)", F(E(-16, -14, 9, 13), C.ink)), G("rotate(-24 16 -14)", F(E(16, -14, 9, 13), C.ink)), look(F(E(-14, -15, 3.4) + E(14, -15, 3.4), "#fff"), glad(-14, -14, 4, "#fff") + glad(14, -14, 4, "#fff")), pet(0, 10, 46, 70), F(E(0, -1, 6, 4), C.ink), L("M-8 6q8 7 16 0", 3), F(E(-28, 2, 6, 4) + E(28, 2, 6, 4), C.coral, 0.6));
const ant = (x, y) => G(`translate(${x} ${y})`, L("M-10 4l-8 18M0 6v17M10 4l8 18M22-8l8-14M28-6l14-10", 3.5), S(E(-15, -2, 12, 10), "#7b3b4e", { s: 4, w: 4 }), S(E(2, 0, 8, 7), "#7b3b4e", { s: 0, w: 4 }), S(E(20, -4, 11, 10), "#7b3b4e", { s: 4, w: 4 }), look(F(E(24, -6, 3), "#fff"), glad(23, -5, 3, "#fff")), pet(2, 0, 34, 20));
const ground = (c, y = 222) => F(`M20 ${y}q90-10 180-4t180 0q12 18-20 24H50q-46-4-30-20Z`, c);
const star = (x, y, r, c = C.butter) => F(`M${x} ${y - r}q${r * 0.15} ${r * 0.85} ${r} ${r}q${-r * 0.85} ${r * 0.15} ${-r} ${r}q${-r * 0.15} ${-r * 0.85} ${-r} ${-r}q${r * 0.85} ${-r * 0.15} ${r} ${-r}Z`, c);

const night = { name: "night", w: 1200, h: 420, x: 1.3, parts: [
  part("stars", [[90, 70, 9], [230, 150, 6], [380, 50, 8], [560, 120, 6], [700, 40, 9], [860, 150, 6], [1130, 90, 8]].map((v) => star(...v)).join("")),
  part("moon", S(E(980, 100, 58), "#ffe9b0", { s: 16, shade: C.gold, k: 0.6, w: 4 }) + look(L("M954 96q8 8 16 0M988 96q8 8 16 0", 4), F(E(962, 97, 5, 6.5) + E(996, 97, 5, 6.5), C.ink)) + pet(980, 100, 58) + L("M972 118q8 6 16 0", 3.5) + F(E(950, 112, 8, 5) + E(1010, 112, 8, 5), C.coral, 0.6), [980, 100]),
  part("beam", F(P(300, 150, 1080, 60, 1100, 250), "#ffe9b0", 0.16), [300, 150]),
  part("tower", F("M130 400q40-96 170-92t200 92Z", "#3f7f86") + S(P(270, 180, 330, 180, 346, 330, 254, 330), "#fff5e0", { s: 14, inside: F(P(250, 214, 350, 214, 350, 248, 250, 248) + P(240, 284, 360, 284, 360, 318, 240, 318), C.red) }) + S(R(258, 168, 84, 14, 5), C.ink, { s: 0 }) + S(R(276, 130, 48, 40, 5), "#ffe48f", { s: 0 }) + S("M266 132q34-46 68 0Z", C.red, { s: 5 })),
  part("sea", F(waves(356, 1240, 110, 18), "#256f7a") + crest(620, 388, 1.2) + crest(900, 380, 1.2) + crest(120, 392, 1.2)),
  part("hippo", G("translate(330 -500)", hippo.replace(eye(490, 796, 8), look(L("M481 797q9 7 18 0", 4), F(E(490, 797, 8, 8), C.ink) + F(E(493, 793, 3), "#fff") + F(R(476, 782, 30, 12, 4), "#a88fc0") + L("M481 794h18", 4)))), [800, 370]), part("mouth", G("translate(330 -500)", hippoMouth), [804, 340], "hippo"), part("snout", G("translate(330 -500)", hippoSnout), [804, 340], "hippo"),
  part("sea-front", F(waves(384, 1240, 140, 18), "#1c5a68")),
] };
/** Where the harbour runs up onto the page. The sand is the page's own colour. */
const PAGE = "#fffaf3";
const beach = (y, a) => { let d = `M-60 ${y}`; [[210, -a], [250, a], [230, -a * 0.7], [270, a * 0.8], [240, -a], [260, a * 0.6], [290, -a * 0.8]].forEach(([w, h]) => (d += `q${w / 2} ${h * 2} ${w} 0`)); return `${d}V400H-60Z`; };
const crab = (x, y) => G(`translate(${x} ${y})`, L("M-26 8l-16 12M-22 14l-10 14M26 8l16 12M22 14l10 14M-26-4l-16-14M26-4l16-14M-9-16v-12M9-16v-12", 4), S("M-46-14q-14-8-10-24q8 0 10 8q4-10 12-6q2 18-12 22Z", C.coral, { s: 3, w: 4 }), S("M46-14q14-8 10-24q-8 0-10 8q-4-10-12-6q-2 18 12 22Z", C.coral, { s: 3, w: 4 }), S(E(0, 0, 32, 20), C.coral, { s: 7 }), F(E(-9, -30, 5) + E(9, -30, 5), C.ink), L("M-8 4q8 7 16 0", 3));
const shore = { name: "shore", w: 1600, h: 160, x: 1.3, parts: [
  part("wash", F(beach(34, 11), "#d5f3ee") + F(beach(42, 11), "#fff")),
  part("sand", S(beach(60, 13), PAGE, { w: 0, s: 0, inside: `<g filter="url(#grain)" opacity=".75"><path d="${beach(60, 13)}" fill="none" stroke="#f0cf9c" stroke-width="64"/></g>` })),
  part("bits", L("M196 118q-3-16-12-24M200 118q0-20 4-30M205 118q4-14 14-20M1440 112q-3-16-12-24M1444 112q0-20 4-30M1449 112q4-14 14-20", 4, C.green) + S("M606 118q-4-26 20-28q24 2 20 28q-20 8-40 0Z", C.pink, { s: 5, w: 4, inside: L("M616 120l6-28M626 121v-30M636 120l-6-28", 2.5) }) + S(P(...Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - 1.4, q = i % 2 ? 9 : 22; return [1020 + Math.cos(a) * q, 112 + Math.sin(a) * q]; }).flat()), C.gold, { s: 4, w: 4 })),
  part("crab", crab(360, 108), [360, 120]),
] };
/** The end of the page: the last truck home. */
const foot = { name: "foot", w: 1600, h: 260, x: 1.3, parts: [
  part("hills", F("M-60 210q180-120 420-60q240-110 470-10q220-90 420 10q190-70 410 40v80H-60Z", "#f7bf8e", 0.7) + F("M-60 226q260-80 520-24q300-70 560 10q300-70 640 10v60H-60Z", "#a9d597") + palm(1300, 214, 0.9) + palm(1376, 220, 0.7) + palm(250, 212, 0.75)),
  part("road", F("M-60 218q420-8 860-3t860-1v120H-60Z", "#33224a")),
  part("truck", truck(60, 106, C.coral, { w: 182, cab: C.butter }), [200, 210]), ...[110, 158, 322].map((x, i) => part(`wheel-${i}`, wheel(x, 216, 21), [x, 216])),
] };
/** A truck stops at the gate, the papers are stamped, the bar goes up. GateScene.vue tells it; the truck is drawn where it stops. */
const lorry = (c, cab, driver) => G("translate(255 356) scale(1.25)", truck(0, 0, c, { cab, driver }));
const gate = { name: "gate", w: 1600, h: 620, x: 1.3, parts: goOn([
  part("cloud-a", puff(1090, 60, 0.9, "#fff8ea"), [1150, 60]), part("cloud-b", puff(1380, 130, 0.7, "#fff8ea"), [1420, 130]),
  part("hills", F("M-60 420q160-90 360-60q200-90 420-20q240-80 460 0q240-90 500 10v160H-60Z", "#f9c98a") + F("M-60 446q260-64 520-20q300-60 560 6q300-60 640 6v80H-60Z", "#a9d597") + palm(70, 474, 0.9) + palm(150, 476, 0.65) + palm(1540, 474, 0.9)),
  part("giraffe", G("translate(780 58) scale(.5)", giraffeBody, giraffeNeck, giraffeJaw, giraffePlank, giraffeBite, giraffeRope, G("translate(0 48)", sling, crate(955, 404, C.teal))), [1440, 340]),
  part("stack", crate(1180, 398, C.blue) + crate(1180, 324, C.butter)),
  part("ground", F("M-60 468q420-8 860-3t860-1v220H-60Z", "#5b4a78") + F([20, 180, 340, 500, 660, 820, 980, 1140, 1300, 1460].map((x) => R(x, 556, 84, 9, 4)).join(""), C.cream)),
  part("booth", S(R(890, 214, 176, 262, 8), C.cream, { s: 18, inside: F(R(880, 408, 200, 24, 0), C.teal) }) + S(R(868, 190, 220, 32, 9), C.red, { s: 6 }) + S(R(914, 246, 128, 104, 8), "#4b3a66", { s: 0 })),
  part("officer", captain(994, 316, 1.4) + S("M954 350q4-24 40-24t40 24Z", C.teal, { s: 4 }), [978, 350]),
  part("ledge", S(R(902, 346, 152, 18, 6), "#c98d5a", { s: 4 }) + G("rotate(-4 946 344)", S(R(918, 338, 56, 8, 2), "#fff", { s: 0, w: 4 }))),
  part("stamp", G("translate(-8 0)", S("M940 316h14v-16q-7-5-5-15h-4q2 10-5 15Z", "#c98d5a", { s: 0, w: 4 }) + S(E(947, 280, 11, 10), "#c98d5a", { s: 3, w: 4 }) + S(R(930, 314, 34, 13, 4), C.red, { s: 0, w: 4 })), [939, 330]),
  part("mark", S("M978 168l-14-22q-46-6-44-50q6-44 60-44t58 46q-4 44-46 48Z", "#fff", { s: 8 }) + L("M954 98l18 19 32-39", 11, C.green), [978, 168]),
  ...[["a", C.coral, C.butter, undefined], ["b", C.aqua, C.pink, meerkat(246, 48).replace("translate(246 48)", "translate(246 52) scale(.62)")]].flatMap(([n, c, cab, driver]) => [part(`truck-${n}`, lorry(c, cab, driver)), ...[320, 382, 582].map((x, i) => part(`wheel-${n}${i}`, wheel(x, 494, 26), [x, 494]))]),
  part("arm", S(R(648, 372, 250, 17, 7), "#fff", { s: 0, inside: [670, 730, 790, 850].map((x) => F(P(x, 394, x + 16, 366, x + 44, 366, x + 28, 394), C.red)).join("") }), [896, 380]), part("post", S(R(882, 356, 30, 124, 6), C.butter, { s: 8 }) + S(E(897, 380, 9), C.steel, { s: 0, w: 4 })),
]) };
/** The truck from above, heading down the page (StoryRoad.vue). */
const above = { name: "above", w: 120, h: 230, x: 2, parts: [part("truck", S(R(18, 12, 84, 146, 5), C.coral, { s: 10, inside: Array.from({ length: 9 }, (_, i) => L(`M26 ${26 + i * 15}h68`, 2.6)).join("") }) + S(R(22, 162, 76, 56, 14), C.butter, { s: 6 }) + S("M30 196q30 12 60 0l-4 13q-26 8-52 0Z", C.sky, { s: 0, w: 4 }) + S(R(10, 184, 12, 9, 4), C.butter, { s: 0, w: 4 }) + S(R(98, 184, 12, 9, 4), C.butter, { s: 0, w: 4 }))] };
/** It lands on the WhatsApp button (WhatsAppButton.vue). Each wing folds about the body. */
const wing = (k) => G(`translate(100 0) scale(${k} 1)`, S("M-4 84q-58 4-66 40q2 26 28 24q30-6 40-46Z", C.gold, { s: 6, w: 6, inside: F(E(-44, 124, 12), C.coral) }), S("M-4 88q-14-70-66-74q-34 4-26 40q14 44 90 46Z", C.coral, { s: 9, w: 6, inside: F(E(-62, 44, 15, 13), C.butter) + F(E(-36, 68, 9, 8), C.butter) }));
const butterfly = { name: "butterfly", w: 200, h: 170, x: 1.2, parts: [part("wing-l", wing(1), [100, 90]), part("wing-r", wing(-1), [100, 90]), part("body", L("M97 58q-8-26-22-32M103 58q8-26 22-32", 5) + S(E(100, 96, 8, 36), "#5b4a78", { s: 3, w: 5 }) + S(E(100, 60, 10, 10), "#5b4a78", { s: 0, w: 5 }))] };
/** His mark, traced from kenya-tradex-logo.png and inked. */
const logo = { name: "logo", w: 640, h: 640, x: 0.5, parts: [part("mark", G("translate(-212 -48)",
  F("M795 236Q826 300 826 368Q820 640 532 663Q250 640 238 398L253 306Q262 100 531 73Q720 80 795 236Z", "#fff"),
  S("M806 262Q826 320 826 368Q820 500 742 573Q650 663 532 663Q410 660 318 573H434L494 514Q520 506 541 496L619 573H742L619 453Q735 380 806 262Z", "#33224a", { w: 14, s: 18 }), S("M238 398Q250 505 361 525L317 571Q245 500 238 398Z", "#33224a", { w: 14, s: 0 }),
  S("M795 236Q710 73 531 73Q390 75 300 185Q253 245 253 306Q262 455 418 461Q620 462 795 236Z", C.red, { w: 14, s: 26 }), S("M315 268H434L526 360L619 268H738L640 367Q545 418 464 418Z", "#fff", { w: 12, s: 0 })))] };
const openings = places({ palm, truck, plane, monkey, captain, meerkat, panda, ant, parcel, paper, zebraHead, crate, ship: loaded, hippo, hippoMouth, hippoSnout, giraffeBody, giraffeNeck, giraffeHead, giraffeBite: giraffeJaw + giraffeBite, giraffeLip, waves, crest });
export const scenes = [
  ...Object.values(openings),
  hero, night, shore, foot, logo, gate, above, butterfly,
  card("customs", part("ground", ground("#ffd3c4")), part("monkey", S("M292 222q-8-92 22-118h36q34 30 26 118Z", C.brown, { s: 10, inside: F(E(332, 186, 22, 44), "#ffdcb8") }) + monkey(332, 78, 1.25)), part("papers", paper(74, 66, -9) + paper(130, 60, 4)), part("mark", G("rotate(-12 200 172)", L(E(200, 172, 29), 6, C.red), L("M186 172l11 12 20-24", 7, C.red)), [200, 172]),
    part("stamp", G("translate(6 -34)", S("M206 134h34v-26q-16-8-12-30q-2-22-5-22t-6 22q4 22-11 30Z", "#c98d5a", { s: 6 }) + S(E(223, 58, 21, 18), "#c98d5a", { s: 6 }) + S(R(186, 130, 74, 22, 6), C.red, { s: 6 }) + S("M244 76q42 10 74 40q2 24-20 36q-26-26-62-38q-8-20 8-38Z", C.brown, { s: 6 }) + fist(222, 78)), [310, 110])),
  card("clearing", part("ground", ground("#ffe3a3")), part("stack", box(228, 150, 118, 60, C.aqua) + box(236, 84, 104, 58, C.coral)), part("booth", S(R(56, 108, 74, 108, 6), C.cream, { s: 10 }) + S(R(46, 94, 94, 18, 6), C.red, { s: 0 }) + S(R(68, 124, 50, 44, 5), C.sky, { s: 0 }) + meerkat(93, 156) + F(R(66, 166, 54, 46, 0), C.cream) + L("M62 168h62", 5)), part("arm", S(R(134, 168, 182, 14, 6), "#fff", { s: 0, inside: [150, 194, 238, 282].map((x) => F(P(x, 184, x + 12, 164, x + 32, 164, x + 20, 184), C.red)).join("") }), [142, 175]), part("post", S(R(130, 158, 24, 60, 5), C.butter, { s: 6 }))),
  card("ocean", part("sun", F(E(300, 78, 34), "#ffe9b0")), part("back", F("M10 176q30-14 60 0t60 0 60 0 60 0 60 0 60 0q8 40-40 50h-280q-46-8-40-50Z", "#8fdcd6")), part("ship", box(140, 98, 62, 36, C.butter, 10) + box(208, 98, 62, 36, C.blue, 10) + box(140, 58, 62, 36, C.coral, 10) + S(R(86, 72, 44, 66, 5), C.cream, { s: 7 }) + S(R(80, 64, 56, 12, 4), C.coral, { s: 0 }) + F(R(94, 86, 28, 12, 3), C.ink) + S("M58 134h262q-12 52-44 66H100q-34-14-42-66Z", C.red, { s: 12, inside: F(R(40, 176, 300, 40, 0), "#8d2f45") + F(R(40, 171, 300, 6, 0), "#fff") }), [190, 190]), part("front", F("M10 196q36-17 72 0t72 0 72 0 72 0 82 0q10 36-30 42-150 14-300 0-30-10-38-42Z", C.teal) + crest(70, 214) + crest(190, 220) + crest(300, 212))),
  card("air", part("cloud", puff(70, 190, 0.62, "#fff")), part("cloud-far", puff(270, 72, 0.46, "#fff")), part("plane", plane(84, 100, 0.95), [210, 120]), part("drop", L("M282 178l-20-26M282 178l20-26", 3.5) + S("M250 154q2-34 32-34t32 34q-8-8-16 0q-8-8-16 0q-8-8-16 0q-8-8-16 0Z", C.coral, { s: 7 }) + parcel(264, 178, 36, 32), [282, 130])),
  card("road", part("hills", F("M20 206q50-84 130-48q60-62 130-14q70-20 100 62Z", "#bfe3ae") + G("translate(48 176)", S("M-5 32q5-50-2-92h11q4 44 5 92Z", C.brown, { s: 0, w: 4 }), S("M-44-56q8-26 48-28t50 26q-50 14-98 2Z", C.green, { s: 8 }))), part("road", F(R(14, 206, 372, 30, 12), "#5b4a78")), part("dashes", F([40, 110, 180, 250, 320].map((x) => R(x, 219, 36, 5, 2)).join(""), C.cream)), part("truck", G("translate(84 104) scale(.9)", truck(0, 0, C.teal)), [190, 200]), part("wheel-a", wheel(130, 204, 19), [130, 204]), part("wheel-b", wheel(174, 204, 19), [174, 204]), part("wheel-c", wheel(320, 204, 19), [320, 204])),
  card("store", part("ground", ground("#cfe6c4")), part("shed", S(P(64, 218, 64, 104, 200, 44, 336, 104, 336, 218), C.sage, { s: 16 }) + S("M48 110L200 38l152 72-8 12L200 58 56 122Z", C.red, { s: 6 }) + S(R(108, 118, 184, 100, 3), "#4b3a66", { s: 0 })), part("goods", parcel(120, 166, 58, 50) + parcel(132, 128, 42, 38, C.butter) + parcel(226, 160, 56, 56, C.coral)), part("meerkat", meerkat(204, 162), [204, 220]), part("sill", parcel(178, 182, 50, 35, C.aqua)), part("door", S(R(108, 118, 184, 100, 3), C.cream, { s: 0, inside: [136, 152, 168, 184, 200].map((y) => L(`M108 ${y}h184`, 3, "#cdb99c")).join("") }), [200, 118])),
  card("project", part("ground", ground("#f7d6a6")), part("digger", S(R(120, 164, 122, 26, 13), "#453457", { s: 5 }) + [138, 180, 224].map((x) => S(E(x, 177, 7), C.cream, { s: 0, w: 3.5 })).join("") + S("M126 162v-40h40V84h52q14 0 16 18l6 60Z", C.gold, { s: 12 }) + S(R(178, 96, 40, 34, 4), C.sky, { s: 0 }) + S("M226 122L282 60l16 10-52 74Z", C.gold, { s: 5 }) + S("M280 58l18-4 38 56-14 10Z", C.gold, { s: 5 }) + S("M312 112l30-8 14 32-14 10-34-6Z", C.steel, { s: 6 }), [190, 190]), part("ant-a", ant(134, 206)), part("ant-b", ant(192, 206)), part("ant-c", ant(250, 206))),
  card("car", part("ground", ground("#cfd9fb")), part("ramp", S(P(122, 120, 134, 112, 246, 214, 226, 220), C.steel, { s: 6 }) + box(24, 82, 100, 56, C.teal, 12) + S(R(20, 138, 116, 16, 5), C.butter, { s: 0 }) + wheel(50, 184, 0.1).slice(0, 0) + S(P(34, 154, 52, 154, 52, 220, 34, 220), C.steel, { s: 4 }) + S(P(100, 154, 118, 154, 118, 220, 100, 220), C.steel, { s: 4 })), part("car", G("translate(564 0) scale(-1 1)", S("M196 184q-6-34 24-38l22-34q6-8 18-8h44q12 0 18 10l18 34q26 4 26 36Z", C.coral, { s: 12 }) + S("M250 144l14-26h20v26Z", C.sky, { s: 0, w: 4 }) + S("M294 144v-26h12l14 26Z", C.sky, { s: 0, w: 4 }) + S(E(212, 162, 8), "#fff", { s: 0, w: 4 }) + L("M202 176q10 6 18 1", 3.5) + S("M284 104q-28-28-32-6 4 14 32 6 28-28 32-6-4 14-32 6Z", C.butter, { s: 0, w: 4 })), [280, 200]), part("wheel-a", wheel(236, 190, 19), [236, 190]), part("wheel-b", wheel(328, 190, 19), [328, 190])),
  card("china", part("ground", ground("#ffc9bb")), part("lamps", L("M70 40q130 34 260 0", 3.5) + [110, 200, 290].map((x, i) => L(`M${x} ${i === 1 ? 57 : 50}v10`, 3) + S(E(x, (i === 1 ? 57 : 50) + 24, 17, 14), C.red, { s: 5, inside: L(`M${x} 50v60`, 2.5) }) + L(`M${x} ${(i === 1 ? 57 : 50) + 39}v9`, 3, C.gold)).join(""), [200, 40]), part("panda", G("translate(24 32) scale(.88)", panda(134, 128) + S(E(108, 222, 19, 12), C.ink, { s: 0 }) + S(E(160, 222, 19, 12), C.ink, { s: 0 }) + S("M168 150q34 2 40 26q-6 14-20 8q-18-4-30-14Z", C.ink, { s: 0 }) + S("M100 150q-26 14-22 40q10 10 20 0q2-14 14-22Z", C.ink, { s: 0 })), [142, 226]), part("parcels", parcel(196, 168, 62, 52) + parcel(264, 176, 54, 44, C.butter) + parcel(208, 126, 46, 40, C.aqua), [250, 220])),
];
