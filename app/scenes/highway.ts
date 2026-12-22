import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Fog,
  Group,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
  type Material,
  type Object3D,
} from "three";
import { createStage } from "./stage";

/**
 * The last stretch: the truck pulls away along the highway. It opens on exactly what the page has already drawn (same
 * place, same size, same eye level), so it can take over unseen, and then the camera swings round to the front.
 *
 * Metres. The container's near bottom left corner is at 0,0,0; x runs the way the truck drives, z towards the viewer.
 */
const BOX = { long: 6.11, high: 2.59, deep: 2.44 };
const ROAD = -0.78;
const INK = "#0a1030";
const SKY = "#ffdcb0";
const RED = "#d3131d";
const RED_DEEP = "#97090f";

export type Paint = { heading: string; marks: string[]; stamp?: { label: string; number: string }; signs: string[] };
/** Where the page drew the container, in pixels, and how its perspective was set. */
export type Place = { left: number; ground: number; high: number; eye: number; perspective: number };

const flat = (color: string) => new MeshLambertMaterial({ color });
const mix = (from: number, to: number, t: number) => from + (to - from) * t;

function box(w: number, h: number, d: number, material: Material, x: number, y: number, z: number) {
  const mesh = new Mesh(new BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

function texture(width: number, height: number, draw: (pen: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

const LETTERS = '900 100px Anybody, Impact, sans-serif';
const lettering = (size: number) => LETTERS.replace("100px", `${size}px`);

/** The painted side, laid out by the same rules as Container.vue. */
function paintSide({ heading, marks, stamp }: Paint) {
  const w = 2400;
  const h = Math.round((w * BOX.high) / BOX.long);
  return texture(w, h, (pen) => {
    const shade = pen.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, "#df1a24");
    shade.addColorStop(0.4, RED);
    shade.addColorStop(1, "#c00f18");
    pen.fillStyle = shade;
    pen.fillRect(0, 0, w, h);

    pen.fillStyle = "#fff";
    const size = Math.min(w * 0.092, h * 0.21);
    pen.font = lettering(size);
    if ("letterSpacing" in pen) pen.letterSpacing = `${-0.02 * size}px`;
    const lines: string[] = [];
    for (const word of heading.split(" ")) {
      const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
      if (lines.length && pen.measureText(longer).width <= w * 0.91) lines[lines.length - 1] = longer;
      else lines.push(word);
    }
    const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = pen.measureText("x");
    const step = size * 0.94;
    lines.forEach((line, i) => pen.fillText(line, w * 0.045, h * 0.065 + i * step + (step - up - down) / 2 + up));

    if ("letterSpacing" in pen) pen.letterSpacing = "0px";
    pen.font = `700 ${w * 0.0158}px Inter, sans-serif`;
    let x = w * 0.045;
    for (const mark of marks) {
      pen.fillText(mark, x, h * 0.915);
      x += pen.measureText(mark).width + w * 0.042;
    }

    if (stamp) {
      const em = w * 0.02;
      pen.font = lettering(em * 1.55);
      const wide = pen.measureText(stamp.number).width + em * 2;
      const tall = em * 4;
      pen.translate(w * 0.96 - wide / 2, h * 0.89 - tall / 2);
      pen.rotate(-0.105);
      pen.beginPath();
      pen.roundRect(-wide / 2, -tall / 2, wide, tall, em * 0.35);
      pen.fillStyle = "#ffc21a";
      pen.fill();
      pen.lineWidth = em * 0.22;
      pen.strokeStyle = pen.fillStyle = INK;
      pen.stroke();
      pen.fillText(stamp.number, -wide / 2 + em, tall / 2 - em * 0.85);
      pen.font = `500 ${em}px Inter, sans-serif`;
      pen.fillText(stamp.label, -wide / 2 + em, -tall / 2 + em * 1.4);
    }
  });
}

/** Folded steel: a wall with ribs along x, facing z. */
function corrugated(long: number, high: number, ribs: number, depth: number) {
  const profile: [number, number][] = [];
  for (let i = 0; i < ribs; i++) {
    for (const [at, z] of [[0, 0], [0.36, 0], [0.5, -depth], [0.86, -depth]] as const) profile.push([(i + at) / ribs, z]);
  }
  profile.push([1, 0]);
  const position: number[] = [];
  const uv: number[] = [];
  for (let i = 0; i < profile.length - 1; i++) {
    const [a, az] = profile[i]!;
    const [b, bz] = profile[i + 1]!;
    for (const [u, v, z] of [[a, 0, az], [b, 0, bz], [b, 1, bz], [a, 0, az], [b, 1, bz], [a, 1, az]] as const) {
      position.push(u * long, v * high, z);
      uv.push(u, v);
    }
  }
  const wall = new BufferGeometry();
  wall.setAttribute("position", new Float32BufferAttribute(position, 3));
  wall.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  wall.computeVertexNormals();
  return wall;
}

function container(paint: Paint) {
  const { long, high, deep } = BOX;
  const group = new Group();
  const red = flat(RED);
  const dark = flat(RED_DEEP);

  const side = new Mesh(corrugated(long, high, 38, 0.012), new MeshLambertMaterial({ map: paintSide(paint) }));
  side.receiveShadow = true;
  group.add(side);
  const roof = new Mesh(corrugated(long, deep, 38, 0.03), red);
  roof.rotation.x = -Math.PI / 2;
  roof.position.y = high - 0.03;
  group.add(roof);
  group.add(box(long - 0.1, high - 0.1, deep - 0.12, red, long / 2, high / 2, -deep / 2 - 0.02));

  for (const z of [0.005, -deep]) {
    group.add(box(long, 0.075, 0.08, dark, long / 2, high - 0.03, z - 0.03));
    group.add(box(long, 0.11, 0.08, dark, long / 2, 0.05, z - 0.03));
    for (const x of [0.045, long - 0.045]) {
      group.add(box(0.09, high, 0.09, dark, x, high / 2, z - 0.03));
      for (const y of [0.075, high - 0.07])
        group.add(box(0.17, 0.15, 0.13, flat("#b50d16"), x < 1 ? 0.08 : long - 0.08, y, z - 0.035));
    }
  }
  for (const y of [0.05, high - 0.03]) for (const x of [0.03, long - 0.03]) group.add(box(0.08, 0.1, deep, dark, x, y, -deep / 2));
  return group;
}

/** From the drawn truck's own units (Scenery.vue) to metres. */
const unit = (BOX.long * 1.255) / 1330;
const at = (x: number, y: number) => [x * unit, -y * unit] as const;

function cab() {
  const group = new Group();
  const white = flat("#ffffff");
  const ink = flat(INK);
  const deep = 2.36;

  const profile = new Shape();
  profile.moveTo(...at(1064, 72));
  profile.lineTo(...at(1064, -330));
  profile.lineTo(...at(1185, -330));
  profile.bezierCurveTo(...at(1215, -330), ...at(1232, -314), ...at(1240, -286));
  profile.lineTo(...at(1272, -160));
  profile.bezierCurveTo(...at(1290, -152), ...at(1300, -138), ...at(1300, -116));
  profile.lineTo(...at(1300, 72));
  const shell = new Mesh(
    new ExtrudeGeometry(profile, { depth: deep - 0.12, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 4, curveSegments: 10 }),
    white,
  );
  shell.position.z = -deep + 0.03;
  shell.castShadow = shell.receiveShadow = true;
  group.add(shell);

  const pane = new Shape();
  pane.moveTo(...at(1130, -164));
  pane.lineTo(...at(1130, -290));
  pane.lineTo(...at(1184, -290));
  pane.bezierCurveTo(...at(1200, -290), ...at(1208, -282), ...at(1213, -264));
  pane.lineTo(...at(1238, -164));
  for (const z of [0.0, -deep - 0.0]) {
    const glass = new Mesh(new ShapeGeometry(pane), new MeshLambertMaterial({ color: INK, side: DoubleSide }));
    glass.position.z = z + (z ? -0.005 : 0.005);
    group.add(glass);
  }
  group.add(box(0.03, 1.15, 0.01, flat("#c9cede"), 6.54, 0.27, 0.0));
  group.add(box(0.16, 0.035, 0.04, ink, 6.66, 0.72, 0.01));

  // The windscreen lies on the sloping front.
  const [fromX, fromY] = at(1276, -166);
  const [toX, toY] = at(1244, -286);
  const slope = Math.hypot(toX - fromX, toY - fromY);
  const front = new Group();
  front.position.set((fromX + toX) / 2 + 0.05, (fromY + toY) / 2, -deep / 2 - 0.02);
  front.rotation.z = Math.atan2(toY - fromY, toX - fromX) - Math.PI / 2;
  front.add(box(0.03, slope, deep - 0.3, ink, 0, 0, 0));
  front.add(box(0.035, slope * 0.98, 0.16, flat("#2a3568"), 0.002, 0, 0.55));
  front.add(box(0.035, slope * 0.98, 0.05, flat("#2a3568"), 0.002, 0, 0.36));
  group.add(front);
  // Visor, grille, lamps and bumper.
  group.add(box(0.26, 0.05, deep - 0.2, flat(RED), 7.25, 1.7, -deep / 2 - 0.02));
  group.add(box(0.05, 0.5, 1.5, ink, 7.545, 0.32, -deep / 2 - 0.02));
  for (const y of [0.18, 0.32, 0.46]) group.add(box(0.06, 0.03, 1.36, flat("#c9cede"), 7.55, y, -deep / 2 - 0.02));
  group.add(box(1.5, 0.26, deep + 0.04, ink, 6.86, -0.36, -deep / 2 - 0.02));
  group.add(box(0.12, 0.34, deep + 0.06, ink, 7.55, -0.3, -deep / 2 - 0.02));
  for (const z of [-0.26, -deep + 0.22]) {
    group.add(box(0.05, 0.17, 0.32, new MeshBasicMaterial({ color: "#fff3cf" }) as Material, 7.6, -0.2, z));
    group.add(box(0.05, 0.17, 0.09, new MeshBasicMaterial({ color: "#ffc21a" }) as Material, 7.6, -0.2, z + (z > -1 ? 0.17 : -0.17)));
  }
  // Mirrors on arms.
  for (const z of [0.17, -deep - 0.2]) {
    group.add(box(0.05, 0.42, 0.2, ink, 7.3, 1.08, z));
    group.add(box(0.04, 0.04, 0.2, ink, 7.24, 1.26, z + (z > 0 ? -0.1 : 0.1)));
  }
  // The gap behind the cab, and its tank.
  group.add(box(0.5, 0.36, deep - 0.3, ink, 6.1, -0.2, -deep / 2));
  return group;
}

function wheels() {
  const round = 0.335;
  const tyre = new CylinderGeometry(round, round, 0.26, 28).rotateX(Math.PI / 2);
  const hub = new CylinderGeometry(round * 0.52, round * 0.52, 0.27, 20).rotateX(Math.PI / 2);
  const nut = new BoxGeometry(0.035, 0.035, 0.29);
  const [ink, pale] = [flat(INK), flat("#e6e8ef")];
  const all: Group[] = [];
  for (const x of [150, 262, 374, 940, 1196]) {
    for (const z of [-0.14, -BOX.deep + 0.14]) {
      const wheel = new Group();
      wheel.position.set(x * unit, ROAD + round, z);
      const rubber = new Mesh(tyre, ink);
      rubber.castShadow = true;
      wheel.add(rubber, new Mesh(hub, pale));
      // Wheel nuts, so you can see it turn.
      for (let i = 0; i < 6; i++) {
        const bolt = new Mesh(nut, ink);
        bolt.position.set(Math.cos((i * Math.PI) / 3) * 0.1, Math.sin((i * Math.PI) / 3) * 0.1, 0);
        wheel.add(bolt);
      }
      all.push(wheel);
    }
  }
  return { all, round };
}

/** Things beside the road. Each comes round again once it's far behind. */
function roadside(signs: string[]) {
  const passing: { object: Object3D; x: number; span: number }[] = [];
  const group = new Group();
  const pass = (object: Object3D, x: number, span: number) => {
    group.add(object);
    passing.push({ object, x, span });
  };
  const [bark, leaf, leafier, post] = [flat("#7a4a2b"), flat("#3f9a58"), flat("#2f8f55"), flat("#5d3b26")];

  // Kerb stones and lane markings: one repeating strip of each.
  const strip = (count: number, gap: number, shape: BoxGeometry, color: string, y: number, z: number) => {
    const mesh = new InstancedMesh(shape, flat(color), count);
    const move = new Matrix4();
    for (let i = 0; i < count; i++) mesh.setMatrixAt(i, move.makeTranslation((i - count * 0.7) * gap, y, z));
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
    return { mesh, gap };
  };
  const strips = [
    strip(130, 2.4, new BoxGeometry(1.2, 0.2, 0.28), "#ffffff", ROAD + 0.08, -3.7),
    strip(130, 2.4, new BoxGeometry(1.2, 0.2, 0.28), INK, ROAD + 0.08, -3.7),
    strip(56, 6, new BoxGeometry(2.6, 0.012, 0.14), "#ffffff", ROAD + 0.006, 1.7),
  ];
  const offsets = [0, 1.2, 0];

  signs.forEach((name, i) => {
    const sign = new Group();
    const wide = 1.5 + name.length * 0.27;
    const map = texture(Math.round(wide * 200), 300, (pen) => {
      const { width: w, height: h } = pen.canvas;
      pen.fillStyle = "#0b6f3a";
      pen.fillRect(0, 0, w, h);
      pen.strokeStyle = pen.fillStyle = "#fff";
      pen.lineWidth = 12;
      pen.beginPath();
      pen.roundRect(20, 20, w - 40, h - 40, 24);
      pen.stroke();
      pen.font = lettering(150);
      pen.textAlign = "center";
      pen.fillText(name, w / 2, 202);
    });
    const face = new Mesh(new PlaneGeometry(wide, 1.5), new MeshLambertMaterial({ map }));
    face.position.set(0, 2.5, 0.06);
    sign.add(face, box(wide, 1.5, 0.08, flat("#e6e8ef"), 0, 2.5, 0));
    for (const x of [-wide * 0.32, wide * 0.32]) sign.add(box(0.12, 3.3, 0.1, flat("#8b91a8"), x, 0.9, -0.08));
    // Turned a little towards the traffic.
    sign.rotation.y = 0.35;
    sign.position.set(0, ROAD, -6.4);
    pass(sign, 30 + i * 34, signs.length * 34);
  });

  const trunk = new CylinderGeometry(0.1, 0.2, 3, 7).translate(0, 1.5, 0);
  const crown = new SphereGeometry(1, 18, 10);
  // The same trees every time.
  let seed = 11;
  const dice = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 34; i++) {
    const tree = new Group();
    const stem = new Mesh(trunk, bark);
    stem.castShadow = true;
    tree.add(stem);
    for (let j = 0; j < 3; j++) {
      const top = new Mesh(crown, j % 2 ? leaf : leafier);
      top.scale.set(1.5 + dice(), 0.34 + dice() * 0.12, 1.3 + dice());
      top.position.set((j - 1) * 1.1, 3 + dice() * 0.5, (dice() - 0.5) * 1.4);
      top.castShadow = true;
      tree.add(top);
    }
    tree.scale.setScalar(0.9 + dice() * 0.9);
    tree.position.set(0, ROAD, -11 - dice() ** 1.6 * 60);
    pass(tree, i * 7.4 + dice() * 5, 252);
  }
  for (let i = 0; i < 9; i++) {
    const pole = new Group();
    pole.add(box(0.2, 7, 0.2, post, 0, 3.5, 0), box(0.14, 0.14, 2, post, 0, 6.6, 0));
    pole.position.set(0, ROAD, -9);
    pass(pole, i * 28 + 12, 252);
  }
  for (let i = 0; i < 16; i++) {
    const near = i % 2;
    const hill = new Mesh(new SphereGeometry(1, 32, 14), flat(near ? "#2f8f55" : "#7dbb6a"));
    hill.scale.set(48 + dice() * 34, 9 + dice() * 8 + (near ? 0 : 9), 26);
    hill.position.set(0, ROAD - 2, near ? -105 : -160);
    pass(hill, i * 50, 800);
  }
  return {
    group,
    move(gone: number) {
      strips.forEach(({ mesh, gap }, i) => (mesh.position.x = offsets[i]! - (gone % gap)));
      // Kept between far behind and out of sight ahead.
      for (const { object, x, span } of passing) {
        const ahead = span > 500 ? span * 0.5 : 34;
        object.position.x = ahead - ((((ahead - x + gone) % span) + span) % span);
      }
    },
  };
}

export async function createHighway(canvas: HTMLCanvasElement, paint: Paint, place: () => Place) {
  // Canvas text doesn't wait for its font by itself.
  await Promise.all([document.fonts.load(LETTERS, paint.heading), document.fonts.load("700 20px Inter", "M")]);
  const stage = createStage(canvas);
  const { scene, camera } = stage;
  scene.background = new Color(SKY);
  scene.fog = new Fog(SKY, 45, 260);

  scene.add(new HemisphereLight("#ffffff", "#ffe9d2", 2));
  const lamp = new DirectionalLight("#ffffff", 2);
  lamp.position.set(12, 12, 15);
  lamp.target.position.set(3.5, 0, -1);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(2048, 2048);
  Object.assign(lamp.shadow.camera, { left: -16, right: 12, top: 12, bottom: -10, near: 1, far: 60 });
  lamp.shadow.bias = -0.0006;
  lamp.shadow.normalBias = 0.02;
  scene.add(lamp, lamp.target);

  const sun = new Mesh(new CircleGeometry(24, 48), new MeshBasicMaterial({ color: "#ff9d3c", fog: false }));
  scene.add(sun);

  const land = new Mesh(new PlaneGeometry(900, 500), flat("#f7c27f"));
  land.rotation.x = -Math.PI / 2;
  land.position.set(0, ROAD - 0.03, -200);
  land.receiveShadow = true;
  const tarmac = new Mesh(new PlaneGeometry(900, 40), flat("#2c3150"));
  tarmac.rotation.x = -Math.PI / 2;
  tarmac.position.set(0, ROAD, 16.4);
  tarmac.receiveShadow = true;
  const edge = box(900, 0.012, 0.13, flat("#ffc21a"), 0, ROAD + 0.006, -3.1);
  edge.castShadow = false;
  scene.add(land, tarmac, edge);

  const truck = new Group();
  const turning = wheels();
  truck.add(container(paint), cab(), ...turning.all);
  truck.add(box(6.1, 0.15, 2.2, flat(INK), 3.05, -0.08, -BOX.deep / 2));
  truck.add(box(5.6, 0.1, 1.6, flat("#2a3157"), 3.1, -0.2, -BOX.deep / 2));
  scene.add(truck);
  const side = roadside(paint.signs);
  scene.add(side.group);

  let wanted = 0;
  let swing = 0;
  let driving = true;
  let speed = 0;
  let gone = 0;
  let size = { width: 1, height: 1 };
  const look = new Vector3();

  function aim() {
    const { width, height } = size;
    const from = place();
    const scale = from.high / BOX.high;
    const t = swing;
    // Where the eye looks straight ahead, on the screen: the page's vanishing point at first, then nearer the middle.
    const x = mix(from.eye, width * 0.53, t);
    const y = mix(from.ground, height * 0.5, t);
    const full = { w: 2 * Math.max(x, width - x), h: 2 * Math.max(y, height - y) };
    camera.fov = (2 * Math.atan(full.h / 2 / from.perspective) * 180) / Math.PI;
    camera.aspect = full.w / full.h;
    camera.setViewOffset(full.w, full.h, full.w / 2 - x, full.h / 2 - y, width, height);

    const far = (from.perspective / scale) * mix(1, 1.16, t);
    const round = 0.78 * t;
    const up = 0.085 * t;
    look.set(mix((from.eye - from.left) / scale, 4.1, t), mix(0, 0.55, t), mix(0, -1.1, t));
    camera.position.set(
      look.x + far * Math.sin(round) * Math.cos(up),
      look.y + far * Math.sin(up),
      look.z + far * Math.cos(round) * Math.cos(up),
    );
    camera.lookAt(look);
    // Always beyond the truck's nose at first, and over the hills behind it at the end.
    const beyond = 400;
    const ahead = camera.getWorldDirection(new Vector3());
    const across = new Vector3(-ahead.z, 0, ahead.x).normalize();
    sun.position.copy(camera.position).addScaledVector(ahead, beyond).addScaledVector(across, mix(95, -96, t));
    sun.position.y = mix(58, 44, t);
    sun.lookAt(camera.position);
  }

  stage.start({
    size(width, height) {
      size = { width, height };
      aim();
    },
    frame(dt) {
      swing = wanted + (swing - wanted) * Math.exp(-5 * dt);
      if (Math.abs(swing - wanted) < 0.0005) swing = wanted;
      const target = driving ? 13 * Math.min(1, wanted * 4) : 0;
      speed = target + (speed - target) * Math.exp(-1.6 * dt);
      if (Math.abs(speed - target) < 0.02) speed = target;
      gone += speed * dt;
      side.move(gone);
      for (const wheel of turning.all) wheel.rotation.z = -gone / turning.round;
      truck.position.y = Math.sin(gone * 0.55) * 0.006 * Math.min(1, speed / 8);
      aim();
      return speed > 0 || swing !== wanted;
    },
  });
  side.move(0);

  return {
    /** 0: side on, standing still. 1: seen from the front, on its way. */
    setSwing(value: number) {
      wanted = value;
      stage.wake();
    },
    setDriving(value: boolean) {
      driving = value;
      stage.wake();
    },
    dispose: stage.dispose,
  };
}
