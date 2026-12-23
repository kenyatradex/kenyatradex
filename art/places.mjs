/** The opening scene of each kind of page: 1600 by 620, the ground at about 468, room for the words top left. StoryHero.vue picks one. */
import { C, E, F, G, L, P, R, S, box, eye, pet, puff, wheel } from "./pen.mjs";

const W = 1600;
const part = (name, art, at, on) => ({ name, art, at, on });
/** How far to the left the ground, hills and sea go on, for windows wider than the scene is tall (StoryHero.vue). */
const OPEN = 700;
/** What runs from edge to edge goes on past the left one, as its own reflection. */
export const goOn = (parts) =>
  parts.map((it) => {
    if (!/^(hills|ground|sea-)/.test(it.name)) return it;
    const half = (id, from, to, art) => `<clipPath id="${id}"><path d="M${from}-100H${to}V900H${from}Z"/></clipPath><g clip-path="url(#${id})">${art}</g>`;
    return { ...it, left: OPEN, art: half("beyond", -OPEN - 60, 0, G("scale(-1 1)", it.art)) + half("within", -1, W + 60, it.art) };
  });
const wide = (name, ...parts) => ({ name, w: W, h: 620, x: 1.3, parts: goOn(parts) });
const clouds = (...at) => at.map(([x, y, k], i) => part(`cloud-${"abc"[i]}`, puff(x, y, k, "#fff8ea"), [x, y]));
const row = (from, step, n, draw) => Array.from({ length: n }, (_, i) => draw(from + i * step, i)).join("");
const gull = (x, y, k = 1) => L(`M${x - 22 * k} ${y - 6 * k}q${12 * k} ${-12 * k} ${22 * k} ${6 * k}q${10 * k} ${-18 * k} ${22 * k} ${-6 * k}`, 4);

export const places = ({ palm, truck, plane, monkey, captain, meerkat, panda, ant, parcel, paper, zebraHead, crate, ship, hippo, hippoMouth, hippoSnout, giraffeBody, giraffeNeck, giraffeHead, giraffeBite, giraffeLip, waves, crest }) => {
  const hills = (extra = "") => part("hills", F("M-60 420q160-90 360-60q200-90 420-20q240-80 460 0q240-90 500 10v160H-60Z", "#f9c98a") + F("M-60 446q260-64 520-20q300-60 560 6q300-60 640 6v80H-60Z", C.sage) + extra);
  const tar = (c = "#5b4a78") => F("M-60 468q420-8 860-3t860-1v220H-60Z", c);
  const squint = part("squint", G("translate(20 -136) scale(.8)", F(E(490, 794, 11, 12), "#a88fc0") + L("M480 797q10 7 20 0", 4.5)), [412, 500], "hippo");
  const bather = (t, k, x, y) => [part("hippo", G(`translate(${t}) scale(${k})`, hippo), [x + 470 * k, y + 860 * k]), part("mouth", G(`translate(${t}) scale(${k})`, hippoMouth), [x + 474 * k, y + 840 * k], "hippo"), part("snout", G(`translate(${t}) scale(${k})`, hippoSnout), [x + 474 * k, y + 840 * k], "hippo")];
  const giraffe = (t) => G(`translate(${t}) scale(.5)`, giraffeBody, giraffeNeck, giraffeHead);
  const news = (x, y, w, h) => S(R(x, y, w, h, 3), "#fff", { s: 6, w: 4 }) + F(R(x + w * 0.12, y + h * 0.1, w * 0.76, h * 0.12, 2), C.ink, 0.8) + F(R(x + w * 0.12, y + h * 0.3, w * 0.34, h * 0.32, 2), C.coral, 0.8) + F([0.32, 0.44, 0.56, 0.72, 0.84].map((v, i) => R(x + w * (i < 3 ? 0.54 : 0.12), y + h * v, w * (i < 3 ? 0.34 : 0.76), h * 0.05, 1)).join(""), C.grey);

  const sea = wide("sea", ...clouds([1150, 70, 1], [1420, 190, 0.7]),
    part("gulls", gull(700, 150) + gull(780, 110, 0.7) + gull(1330, 110, 0.8), [780, 130]),
    part("dhow", S("M150 396h150q-14 34-44 34h-74q-22-6-32-34Z", "#c98d5a", { s: 6 }) + L("M222 396V250", 6) + S("M216 262q-70 60-66 118h66Z", C.cream, { s: 8 }) + S("M232 256q64 50 58 124h-58Z", C.coral, { s: 8 }), [222, 430]),
    part("sea-back", F(waves(404, W + 40, 90, 14), "#79d2cd") + crest(60, 432) + crest(470, 430) + crest(1420, 436)),
    part("ship", G("translate(250 -180) scale(.85)", ship), [980, 520]),
    part("sea-mid", F(waves(490, W + 40, 120, 20), "#4fbab8") + crest(120, 524, 1.2) + crest(640, 530, 1.2) + crest(1290, 524, 1.2)),
    part("dolphin", S("M1330 470q34-60 112-52q26 0 44 22q22 4 34 14q-18 8-36 6q-60 26-108 10l-34 34q0-22 8-36q-14-2-20 2Z", "#7f9fd6", { s: 9, inside: F(E(1436, 484, 60, 16), C.cream) }) + S("M1408 424q-2-26-24-36q-6 22 0 42Z", "#7f9fd6", { s: 0 }) + eye(1470, 440, 4) + pet(1430, 455, 100, 50), [1420, 760]),
    ...bather("20 -136", 0.8, 20, -136), squint,
    part("sea-front", F(waves(556, W + 40, 150, 20), C.teal) + crest(200, 592, 1.4) + crest(820, 596, 1.4) + crest(1240, 590, 1.4)));

  const sky = wide("sky", ...clouds([700, 90, 0.8], [1240, 60, 1.1], [1000, 210, 0.6]),
    part("flyer", plane(1000, 120, 0.42), [1060, 130]), hills(),
    part("tower", S(P(1392, 226, 1448, 226, 1462, 474, 1378, 474), C.cream, { s: 14, inside: F(R(1360, 330, 120, 34, 0), C.coral) }) + S(P(1356, 150, 1484, 150, 1462, 228, 1378, 228), C.sky, { s: 8 }) + captain(1420, 200, 0.8) + F(P(1366, 206, 1474, 206, 1466, 230, 1374, 230), C.sky) + S(R(1346, 134, 148, 20, 8), C.red, { s: 0 }) + L("M1420 134V96", 5) + F(E(1420, 92, 7), C.red)),
    part("ground", tar("#8d86ad") + F(row(20, 200, 8, (x) => R(x, 584, 110, 9, 4)), C.cream)),
    part("pole", F(R(147.5, 334, 5.5, 142, 2), C.ink)),
    part("sock", S("M154 338l92 14v24l-92 14Z", C.coral, { s: 6, inside: F(R(180, 320, 22, 90, 0) + R(224, 320, 14, 90, 0), "#fff") }), [152, 364]),
    part("jet", G("", [650, 720, 990].map((x) => L(`M${x + 6} 440v34`, 8) + wheel(x, 486, 19)).join("")) + plane(570, 334, 1.85), [840, 480]),
    part("tug", [330, 160].map((x) => crate(x, 452, x === 330 ? C.teal : C.butter) + S(R(x - 84, 528, 182, 12, 4), C.steel, { s: 0 }) + wheel(x - 50, 546, 15) + wheel(x + 56, 546, 15)).join("") + L("M250 534h-14M424 534h40", 6) + S("M462 540v-54q0-10 10-10h40v-40h54q12 0 16 14l10 34q22 4 22 24v32Z", C.coral, { s: 10 }) + S("M524 484v-34h36q8 0 10 8l6 26Z", C.sky, { s: 0 }) + G("translate(538 462) scale(.42)", zebraHead) + F(P(518, 484, 580, 484, 582, 500, 518, 500), C.coral) + L("M522 484h58", 4) + wheel(494, 546, 19) + wheel(588, 546, 19), [460, 540]));

  const sheets = [-800, -480, -160, 160, 480, 800, 1120, 1440];
  const tick = (x) => L(`M${x - 24} 404l18 20 34-42`, 10, C.red) + L(E(x + 2, 402, 40), 5, C.red);
  const desk = wide("desk", ...clouds([1130, 60, 0.9], [1440, 150, 0.6]), hills(palm(80, 474, 0.9) + palm(1500, 474, 0.9)),
    part("shelf", crate(1330, 398, C.blue) + crate(1330, 324, C.aqua) + crate(1190, 398, C.butter) + S(R(236, 250, 200, 230, 7), "#c98d5a", { s: 12 }) + [264, 336, 408].map((y, r) => F(R(252, y, 168, 58, 3), "#7a4f38") + row(258, 27, 6, (x, i) => S(R(x, y + 6 + ((i + r) % 3) * 5, 21, 52 - ((i + r) % 3) * 5, 3), [C.coral, C.aqua, C.butter, C.cream, C.blue][(i + r * 2) % 5], { s: 0, w: 3 }))).join("")),
    part("meerkat", G("translate(560 404) scale(1.7)", meerkat(0, 0)), [560, 470]),
    part("officer", S("M956 480q-6-110 62-116h28q64 6 60 116Z", C.teal, { s: 10 }) + captain(1032, 316, 1.9), [1032, 470]),
    part("lever", L("M936 470L956 372", 9) + S(E(957, 366, 14), C.red, { s: 4 }), [936, 470]),
    part("frame", S(R(694, 196, 26, 290, 5), C.butter, { s: 6 }) + S(R(884, 196, 26, 290, 5), C.butter, { s: 6 })),
    { left: OPEN, ...part("sheets", sheets.map((x, i) => paper(x - 62, 322, i % 2 ? 1.5 : -1.5)).join(""), [800, 470]) },
    part("ticks", tick(1120) + tick(1440), [800, 400], "sheets"), part("fresh", tick(800), [800, 400], "sheets"),
    part("press", S(R(788, 180, 26, 120, 4), C.steel, { s: 5 }) + S(R(746, 288, 110, 38, 8), C.red, { s: 7 }), [800, 300]),
    part("beam", S(R(676, 160, 252, 64, 10), C.cream, { s: 10, inside: F(R(660, 200, 300, 30, 0), C.coral) }) + F(E(716, 184, 7) + E(888, 184, 7), C.gold)),
    part("ground", F("M-60 520h1720v200H-60Z", "#5b4a78") + S(R(-50, 470, 1700, 60, 20), "#453457", { s: 8 }) + row(50, 100, 16, (x) => S(E(x, 500, 17), C.steel, { s: 4, w: 4 }) + F(E(x, 500, 4), C.ink))));

  const road = (name, ...vehicle) => wide(name, ...clouds([1130, 70, 1], [1430, 180, 0.7]), hills(palm(330, 440, 0.4) + palm(1180, 446, 0.45)),
    part("pass-a", palm(800, 476, 1.05), [800, 470]), part("pass-b", giraffe("190 58"), [810, 470]), part("pass-c", palm(780, 474, 0.8) + palm(850, 478, 0.6), [800, 470]),
    part("ground", tar()), { left: OPEN, ...part("dashes", F(row(-780, 160, 16, (x) => R(x, 562, 84, 9, 4)), C.cream)) }, ...vehicle);
  const highway = road("highway", part("truck", G("translate(600 340) scale(1.4)", truck(0, 0, C.coral, { cab: C.butter })), [800, 500]), ...[672, 744, 966].map((x, i) => part(`wheel-${i}`, wheel(x, 496, 29), [x, 496])));
  const drive = road("drive", part("truck",
    S("M620 494q-14-60 22-78l74-14q40-60 90-62h112q50 4 88 60l70 16q34 12 26 78Z", C.red, { s: 20 }) + S("M738 402q30-44 66-44h34v44Z", C.sky, { s: 0 }) + S("M854 358h58q34 4 62 44H854Z", C.sky, { s: 0 }) + G("translate(888 388) scale(.62)", zebraHead) + F(P(850, 405, 980, 405, 980, 440, 850, 440), C.red) + L("M734 404h246M846 408v78", 5) + L("M866 428h24", 5) + S(E(1084, 440, 11, 13), "#ffe48f", { s: 0, w: 4 }) + S(R(614, 470, 490, 24, 9), C.steel, { s: 0 }) + S(R(760, 316, 130, 24, 5), "#e0a86c", { s: 6 }) + S(R(790, 288, 70, 30, 5), C.aqua, { s: 5 }), [850, 490]),
    ...[716, 990].map((x, i) => part(`wheel-${i}`, wheel(x, 496, 36), [x, 496])));

  const door = (x, inside) => F(R(x, 282, 210, 194, 0), "#4b3a66") + inside + L(`M${x} 476V282h210v194`, 6) + S(R(x - 6, 266, 222, 34, 5), C.steel, { s: 0, inside: F(R(x - 6, 280, 222, 5, 0) + R(x - 6, 291, 222, 4, 0), C.ink, 0.35) });
  const depot = wide("depot", ...clouds([700, 90, 0.8], [1300, 50, 0.9]), hills(palm(110, 474, 1) + palm(196, 478, 0.7)),
    part("house", S(P(560, 236, 1010, 128, 1470, 236, 1470, 480, 560, 480), C.cream, { s: 22 }) + S(P(536, 244, 1010, 120, 1494, 244, 1494, 218, 1010, 90, 536, 218), C.red, { s: 8 }) + S(E(1012, 192, 26), C.sky, { s: 0 }) + L("M1012 168v48M988 192h48", 4) +
      door(602, parcel(618, 408, 80, 64) + parcel(708, 392, 86, 80, C.aqua) + parcel(636, 344, 74, 60, C.pink)) + door(906, "") + door(1212, parcel(1228, 402, 90, 70, C.butter) + parcel(1326, 412, 78, 60) + parcel(1250, 340, 80, 58, C.blue))),
    part("meerkat", G("translate(1010 424) scale(1.6)", meerkat(0, 0)), [1010, 480]), part("sill", F(R(909, 470, 204, 12, 0), "#d9a56c")),
    part("ground", tar("#d9a56c") + F("M-60 540q420-8 860-3t860-1v120H-60Z", "#c98d5a", 0.45)),
    part("lift", L("M424 502V330M446 502V330", 7) + crate(530, 418, C.teal) + S(R(436, 492, 170, 11, 4), C.steel, { s: 0 }) + S("M236 504v-58q0-12 14-12h70l20 34h72v36Z", C.gold, { s: 10 }) + L("M262 434V318h112l22 146", 7) + S(R(250, 306, 136, 16, 6), C.coral, { s: 0 }) + S("M288 440q-2-44 28-46t32 46Z", C.teal, { s: 5 }) + monkey(318, 370, 1.15) + L("M344 424l28-18", 6) + wheel(276, 506, 25) + wheel(386, 506, 25), [360, 520]),
    part("ants", row(0, 118, 4, (x, i) => G(`translate(${x + 700} 566) scale(1.3)`, ant(0, 0)) + parcel(x + 672, 508, 56, 40, [C.pink, C.butter, C.aqua, "#e0a86c"][i])), [860, 560]));

  const stripes = (x, y, w, n) => S(`M${x + 14} ${y}h${w - 28}l24 58q-14 18-${w / n / 2} 0${`t-${w / n} 0`.repeat(n - 1)}Z`, C.cream, { s: 5, inside: row(x, (w / n) * 2, Math.ceil(n / 2), (a) => F(R(a, y - 4, w / n, 90, 0), C.coral)) });
  const kiosk = wide("kiosk", ...clouds([1120, 50, 0.9], [1430, 120, 0.6]), hills(palm(90, 474, 0.9) + palm(170, 478, 0.65)),
    part("booth", S(R(790, 232, 300, 246, 8), C.aqua, { s: 18 }) + S(R(822, 276, 236, 104, 6), "#4b3a66", { s: 0 })),
    part("meerkat", G("translate(934 340) scale(1.6)", meerkat(0, 0)), [934, 380]),
    part("counter", S(R(804, 372, 272, 20, 6), "#c98d5a", { s: 4 }) + news(828, 334, 46, 42) + news(1004, 330, 46, 46) + news(820, 408, 56, 62) + news(888, 408, 56, 62) + news(956, 408, 56, 62) + news(1014, 408, 52, 62) + stripes(772, 196, 336, 7)),
    part("giraffe", G("translate(780 58) scale(.5)", giraffeBody, giraffeNeck, giraffeBite), [1440, 340]), part("page", G("rotate(-5 1296 208)", news(1240, 200, 112, 132)), [1296, 204]), part("lip", G("translate(780 58) scale(.5)", giraffeLip), [1440, 340]),
    part("ground", tar("#d9a56c")),
    part("reader", S(R(330, 420, 300, 18, 6), "#c98d5a", { s: 4 }) + S(R(350, 436, 16, 62, 4), C.steel, { s: 0 }) + S(R(594, 436, 16, 62, 4), C.steel, { s: 0 }) + S("M446 424q-6-62 34-66t40 66Z", C.butter, { s: 8 }) + S("M440 420h42v66h-22v-44h-20ZM486 420h42v22h-20v44h-22Z", "#5b4a78", { s: 0 }) + monkey(480, 326, 1.5), [480, 430]),
    part("news", news(408, 348, 74, 92) + news(480, 348, 74, 92) + S(E(408, 396, 10), C.brown, { s: 0 }) + S(E(556, 396, 10), C.brown, { s: 0 }), [480, 440]));

  const crew = wide("crew", ...clouds([720, 70, 0.8], [1200, 40, 0.9]), hills(palm(80, 474, 0.9)),
    part("stack", crate(1090, 398, C.blue) + crate(1240, 398, C.butter) + crate(1165, 324, C.coral)),
    part("captain", S("M1122 330q-4-68 44-72t46 72Z", C.teal, { s: 8 }) + captain(1166, 218, 1.6), [1166, 326]),
    part("giraffe", giraffe("780 58"), [1440, 340]), part("ground", tar("#d9a56c")),
    part("truck", truck(256, 366, C.teal, { cab: C.coral }).replace("translate(256 366)", "translate(256 366) scale(1.15)") + wheel(316, 494, 25) + wheel(376, 494, 25) + wheel(550, 494, 25), [420, 500]),
    part("meerkat", G("translate(360 312) scale(1.5)", meerkat(0, 0)), [360, 356]),
    part("panda", G("translate(730 424) scale(1.15)", panda(0, 0)) + S(E(700, 530, 24, 14), C.ink, { s: 0 }) + S(E(762, 530, 24, 14), C.ink, { s: 0 }), [730, 530]),
    ...bather("610 -218", 0.8, 610, -218),
    part("tub", S("M850 486h308l-26 84H880Z", C.steel, { s: 14, inside: F(R(840, 506, 330, 9, 0), "#fff", 0.6) }) + S(R(838, 474, 332, 20, 9), C.steel, { s: 4 }) + F(E(900, 474, 16) + E(926, 468, 20) + E(958, 474, 15) + E(1100, 472, 18) + E(1128, 476, 14), "#fff")));

  const lost = wide("lost", ...clouds([1120, 80, 1], [1400, 200, 0.7]), part("gulls", gull(760, 170) + gull(850, 120, 0.7), [800, 150]),
    part("sea-back", F(waves(404, W + 40, 90, 14), "#79d2cd") + crest(80, 432) + crest(470, 430) + crest(1320, 436)),
    part("adrift", G("rotate(-7 1000 440)", G("translate(1000 262) scale(1.6)", meerkat(0, 0)), box(850, 322, 300, 150, C.red, 24)) + L("M992 240l66-13", 9) + S(E(1062, 226, 8, 11), C.gold, { s: 0, w: 4 }), [1000, 500]),
    part("sea-mid", F(waves(470, W + 40, 120, 20), "#4fbab8") + crest(180, 504, 1.2) + crest(1290, 510, 1.2)),
    ...bather("20 -136", 0.8, 20, -136), squint,
    part("sea-front", F(waves(556, W + 40, 150, 20), C.teal) + crest(200, 592, 1.4) + crest(820, 596, 1.4)));

  return { sea, sky, desk, highway, drive, depot, kiosk, crew, lost };
};
