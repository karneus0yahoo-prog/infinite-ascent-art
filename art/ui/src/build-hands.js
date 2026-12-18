/* Infinite Ascent - UI hand art builder.
 * Draws flat, rough-edged vector art (owner poster style) and renders PNGs.
 * Run: node art/ui/src/build-hands.js   (needs sharp installed)
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const OUT = path.resolve(__dirname, '..');

// Poster palette, plus tone steps taken from the same family.
const C = {
  leatherDeep: '#1a1913',
  leatherDark: '#37271e',
  leatherMid: '#5f4232',
  leatherBand: '#6b4a38',
  leatherLight: '#8f654d',
  leatherHi: '#a87a5c',
  skinLight: '#c79e82',
  skinMid: '#9b7763',
  skinShadow: '#876353',
  studRim: '#1a1913',
  studBody: '#b3ab95',
  studGlint: '#d7cfa9',
  boneLight: '#d7cfa9',
  boneMid: '#b0a37e',
  boneShadow: '#857b5e',
  boneDeep: '#4e442a',
  socket: '#1a1913',
  socketMid: '#292922',
};

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fmt(p) {
  return p[0].toFixed(1) + ' ' + p[1].toFixed(1);
}

function roughPoly(pts, r, amp = 2.4, step = 16, closed = true) {
  const out = [];
  const n = pts.length;
  const edges = closed ? n : n - 1;
  for (let i = 0; i < edges; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const k = Math.max(1, Math.round(len / step));
    if (i === 0) {
      out.push([a[0] + (r() - 0.5) * amp * 1.3, a[1] + (r() - 0.5) * amp * 1.3]);
    }
    for (let j = 1; j < k; j++) {
      const t = j / k;
      const off = (r() - 0.5) * amp * 2;
      out.push([a[0] + dx * t - (dy / len) * off, a[1] + dy * t + (dx / len) * off]);
    }
    if (closed || i < edges - 1) {
      out.push([b[0] + (r() - 0.5) * amp * 1.3, b[1] + (r() - 0.5) * amp * 1.3]);
    }
  }
  return out;
}

function blob(cx, cy, rx, ry, r, n = 12, jitter = 1.4) {
  const pts = [];
  const rot = r() * Math.PI;
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * Math.PI * 2;
    const j = 1 + (r() - 0.5) * jitter * 0.25;
    pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]);
  }
  return pts;
}

// Builder that collects layers for one SVG.
function art(w, h, seed) {
  const r = rng(seed);
  const layers = [];
  const self = {
    fill(pts, color, amp = 2.4, step = 16, opacity = 1) {
      const p = roughPoly(pts, r, amp, step);
      layers.push(
        `<path d="M${p.map(fmt).join('L')}Z" fill="${color}"${opacity < 1 ? ` opacity="${opacity}"` : ''}/>`
      );
    },
    blob(cx, cy, rx, ry, color, amp = 1.6, n = 12) {
      const p = roughPoly(blob(cx, cy, rx, ry, r, n), r, amp, 12);
      layers.push(`<path d="M${p.map(fmt).join('L')}Z" fill="${color}"/>`);
    },
    line(pts, width, color, amp = 1.6, step = 14) {
      const p = roughPoly(pts, r, amp, step, false);
      layers.push(
        `<path d="M${p.map(fmt).join('L')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
      );
    },
    svg() {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n${layers.join('\n')}\n</svg>\n`;
    },
  };
  return self;
}

// ---------- hand-point (points right) ----------
function buildHandPoint(seed = 11) {
  const a = art(512, 512, seed);

  // Thumb rising behind the hand, bare tip showing above the glove.
  a.fill([[162, 306], [172, 244], [196, 190], [226, 150], [274, 160], [268, 204], [250, 252], [238, 306]], C.leatherDark);
  a.fill([[182, 244], [206, 196], [230, 164], [262, 170], [250, 212], [228, 258]], C.leatherLight, 2, 14);
  a.fill([[230, 158], [236, 122], [264, 102], [300, 112], [304, 140], [288, 164], [264, 180], [246, 176]], C.skinLight);
  a.fill([[288, 164], [304, 140], [298, 166], [276, 182], [262, 180]], C.skinMid, 1.6, 10);

  // Bare forearm at lower left.
  a.fill([[6, 512], [62, 368], [170, 406], [122, 512]], C.skinLight);
  a.fill([[84, 512], [130, 430], [170, 406], [150, 470], [122, 512]], C.skinMid);

  // Glove silhouette.
  a.fill(
    [[81, 336], [112, 290], [152, 246], [198, 210], [250, 184], [286, 165], [338, 156], [398, 158], [430, 166],
     [430, 232], [376, 240], [384, 266], [384, 298], [364, 326], [326, 346], [282, 360], [232, 382], [166, 416],
     [118, 390], [86, 362]],
    C.leatherDark
  );
  // Lower mid tone on the fist bulge.
  a.fill([[166, 416], [232, 382], [282, 360], [326, 346], [364, 326], [340, 300], [290, 322], [232, 362], [180, 398]], C.leatherMid);
  // Top-lit leather patches on the back of the hand.
  a.fill([[100, 312], [140, 242], [190, 202], [246, 178], [292, 170], [296, 194], [252, 218], [206, 252],
          [160, 298], [128, 336]], C.leatherLight, 2.2, 15);
  // Index finger top light.
  a.fill([[308, 162], [426, 170], [426, 200], [336, 194]], C.leatherLight, 2, 14);
  // Fist bulge rim light.
  a.fill([[344, 262], [378, 254], [384, 278], [360, 288], [326, 298], [308, 296], [326, 278]], C.leatherLight, 2, 14);
  a.fill([[352, 266], [376, 260], [380, 276], [356, 282]], C.leatherHi, 1.6, 12);
  // Shadow under the pointing finger.
  a.fill([[300, 240], [378, 244], [382, 258], [344, 264], [300, 258]], C.leatherDeep, 1.8, 12);

  // Stud band across the back of the hand.
  a.fill([[166, 318], [214, 270], [266, 232], [312, 208], [350, 236], [344, 262], [282, 290], [222, 326], [166, 370]], C.leatherBand);
  a.fill([[176, 322], [220, 278], [268, 242], [310, 220], [332, 238], [276, 268], [220, 300], [184, 342]], C.leatherMid, 2, 14);
  a.line([[166, 318], [214, 270], [266, 232], [312, 208]], 4.5, C.leatherDeep);
  a.line([[166, 370], [222, 326], [282, 290], [344, 262], [350, 236]], 4.5, C.leatherDeep);
  // Creases.
  a.line([[290, 168], [294, 236]], 4, C.leatherDeep);
  a.line([[204, 250], [236, 276], [262, 286]], 3.5, C.leatherDeep);
  a.line([[424, 164], [422, 234]], 5, C.leatherDeep);
  a.line([[330, 292], [356, 288], [376, 294]], 3.5, C.leatherDeep);
  a.line([[318, 320], [346, 314], [366, 316]], 3.5, C.leatherDeep);

  // Wrist strap over the cuff.
  a.fill([[80, 330], [198, 372], [168, 418], [48, 374]], C.leatherBand);
  a.fill([[86, 334], [192, 370], [186, 384], [72, 346]], C.leatherLight, 2, 14);
  a.line([[80, 330], [198, 372]], 5, C.leatherDeep);
  a.line([[48, 374], [168, 418]], 5, C.leatherDeep);
  a.line([[94, 350], [100, 358]], 3, C.leatherDeep, 1, 8);
  a.line([[120, 360], [126, 368]], 3, C.leatherDeep, 1, 8);
  a.line([[146, 370], [152, 378]], 3, C.leatherDeep, 1, 8);
  a.line([[172, 379], [178, 387]], 3, C.leatherDeep, 1, 8);

  // Bare index fingertip.
  a.fill([[426, 160], [468, 166], [488, 188], [484, 216], [458, 232], [426, 234]], C.skinLight);
  a.fill([[426, 234], [458, 232], [484, 214], [466, 206], [440, 214], [428, 212]], C.skinMid, 1.8, 12);
  a.fill([[462, 220], [484, 214], [474, 228], [452, 230]], C.skinShadow, 1.4, 10);

  // Four studs.
  for (const [x, y] of [[204, 308], [242, 282], [280, 256], [318, 236]]) {
    a.blob(x, y, 14, 14, C.studRim, 1.2);
    a.blob(x, y, 11, 11, C.studBody, 1.0);
    a.blob(x - 3, y - 3.5, 5.2, 5.2, C.studGlint, 0.8, 10);
  }
  return a.svg();
}

// ---------- hand-grip (gloved hand on the skull stack) ----------
function finger(a, k, t, w0, w1, seed) {
  const r = rng(seed);
  const dx = t[0] - k[0];
  const dy = t[1] - k[1];
  const len = Math.hypot(dx, dy) || 1;
  const d = [dx / len, dy / len];
  const n = [-d[1], d[0]];
  const P = (base, along, perp) => [base[0] + d[0] * along + n[0] * perp, base[1] + d[1] * along + n[1] * perp];
  const lEnd = len * 0.58;
  const eTop = P(k, lEnd, w1 * 0.5);
  const eBot = P(k, lEnd, -w1 * 0.5);
  // Bare fingertip behind the leather edge, rounded.
  const tipC = P(k, lEnd + (len - lEnd) * 0.5, 0);
  const tipPts = [];
  const rt = (len - lEnd) * 0.66;
  const rp = w1 * 0.48;
  for (let i = 0; i <= 10; i++) {
    const ang = -Math.PI / 2 + (i / 10) * Math.PI;
    tipPts.push(P(tipC, Math.sin(ang) * rt, -Math.cos(ang) * rp));
  }
  tipPts.push(P(k, lEnd, -w1 * 0.42));
  tipPts.push(P(k, lEnd, w1 * 0.42));
  a.fill(tipPts, C.skinLight, 1.8, 12);
  // Tip shadow on the side away from light.
  a.fill([P(k, lEnd + 8, -w1 * 0.38), P(k, lEnd + (len - lEnd) * 0.55, -w1 * 0.4),
          P(k, lEnd + (len - lEnd) * 0.78, -w1 * 0.14), P(k, lEnd + 10, -w1 * 0.08)], C.skinMid, 1.4, 10);

  // Leather part.
  const mid = P(k, len * 0.34, 0);
  const leather = [
    P(k, 0, w0 * 0.5), P(k, len * 0.36, w0 * 0.53), eTop, P(k, lEnd + 6, w1 * 0.2),
    P(k, lEnd + 6, -w1 * 0.2), eBot, P(k, len * 0.36, -w0 * 0.53), P(k, 0, -w0 * 0.5),
  ];
  a.fill(leather, C.leatherDark, 2.2, 14);
  // Light on the left-lit side of the finger.
  a.fill([P(k, 6, w0 * 0.46), P(k, len * 0.34, w0 * 0.48), eTop, P(k, lEnd - 6, w1 * 0.34),
          P(k, len * 0.36, w1 * 0.16), P(k, 12, w0 * 0.18)], C.leatherLight, 1.8, 12);
  // Dark crease on the right side of the finger.
  a.line([P(k, 8, -w0 * 0.42), P(k, len * 0.36, -w0 * 0.46), P(k, lEnd, -w1 * 0.46)], 4, C.leatherDeep, 1.4, 12);
  // Leather opening edge.
  a.line([eTop, P(k, lEnd + 5, 0), eBot], 4.5, C.leatherDeep, 1.2, 10);
  // Knuckle crease.
  a.line([P(k, len * 0.24, w0 * 0.4), mid, P(k, len * 0.24, -w0 * 0.4)], 3, C.leatherDeep, 1.2, 10);
  void r;
}

function skull(a, cx, cy, w, seed) {
  const r = rng(seed);
  const s = w / 200;
  const T0 = (p) => [cx + p[0] * s, cy + p[1] * s];
  // Cranium and jaw outline.
  a.fill(
    [[0, -100], [46, -92], [82, -66], [96, -24], [94, 26], [74, 54], [56, 66], [54, 84], [40, 98], [18, 106],
     [0, 108], [-18, 106], [-40, 98], [-54, 84], [-56, 66], [-74, 54], [-94, 26], [-96, -24], [-82, -66],
     [-46, -92]].map(T0),
    C.boneMid, 2.6 * s + 0.8, 15
  );
  // Shadow on the right side.
  a.fill([[70, -64], [94, -24], [92, 26], [74, 54], [58, 62], [70, 20], [70, -24], [52, -54]].map(T0), C.boneShadow, 2 * s + 0.6, 14);
  // Light on the upper left.
  a.fill([[-8, -97], [-50, -88], [-80, -62], [-90, -24], [-74, -6], [-58, -34], [-30, -64], [6, -80]].map(T0), C.boneLight, 2 * s + 0.6, 14);
  a.fill([[-88, 22], [-72, 48], [-52, 54], [-62, 30], [-78, 6]].map(T0), C.boneLight, 1.8 * s + 0.5, 12);
  // Brow shadow.
  a.fill([[-70, -22], [-34, -38], [0, -44], [34, -38], [70, -22], [64, -10], [30, -24], [0, -28], [-30, -24], [-64, -10]].map(T0), C.boneShadow, 2 * s + 0.5, 14);
  // Eye sockets.
  a.fill(blob(cx - 38 * s, cy - 6 * s, 21 * s, 25 * s, r, 12, 1.6), C.socket, 1.6 * s + 0.6, 12);
  a.fill(blob(cx + 38 * s, cy - 6 * s, 21 * s, 25 * s, r, 12, 1.6), C.socket, 1.6 * s + 0.6, 12);
  // Cheek hollows.
  a.fill([[-60, 26], [-36, 34], [-48, 50]].map(T0), C.boneShadow, 1.4 * s + 0.4, 10);
  a.fill([[60, 26], [36, 34], [48, 50]].map(T0), C.boneShadow, 1.4 * s + 0.4, 10);
  // Nose.
  a.fill([[0, 20], [15, 44], [9, 55], [0, 49], [-9, 55], [-15, 44]].map(T0), C.socket, 1.4 * s + 0.4, 10);
  // Jaw shadow.
  a.fill([[-52, 84], [0, 96], [48, 84], [42, 99], [0, 107], [-42, 99]].map(T0), C.boneShadow, 1.8 * s + 0.5, 12);
  // Teeth.
  a.fill([[-34, 62], [0, 60], [34, 62], [32, 88], [18, 94], [0, 96], [-18, 94], [-32, 88]].map(T0), C.boneLight, 1.6 * s + 0.4, 12);
  a.line([T0([-34, 62]), T0([0, 60]), T0([34, 62])], 4 * s + 0.8, C.boneDeep, 1 * s + 0.3, 12);
  for (const x of [-17, 0, 17]) {
    a.line([T0([x, 72]), T0([x * 0.95, 88])], 2.6 * s + 0.6, C.boneDeep, 0.8, 12);
  }
}

function buildHandGrip(seed = 23) {
  const a = art(512, 800, seed);

  // Skull stack, bottom to top.
  skull(a, 256, 684, 212, 31);
  skull(a, 252, 544, 208, 37);
  skull(a, 258, 396, 204, 43);

  // Gauntlet forearm entering from the top.
  a.fill([[120, 0], [320, 0], [336, 64], [338, 128], [176, 138], [146, 70]], C.leatherDark, 2.4, 16);
  a.fill([[136, 0], [196, 0], [206, 58], [204, 118], [172, 124], [158, 60]], C.leatherLight, 2.2, 15);
  a.fill([[236, 0], [302, 0], [316, 62], [314, 120], [264, 124], [252, 62]], C.leatherMid, 2.2, 15);
  // Ribbed creases across the cuff (like the reference glove).
  a.line([[146, 44], [204, 38], [264, 38], [326, 46]], 4.5, C.leatherDeep);
  a.line([[158, 88], [212, 82], [268, 82], [330, 90]], 4.5, C.leatherDeep);
  a.line([[172, 128], [224, 121], [278, 121], [336, 129]], 5, C.leatherDeep);

  // Back of the hand.
  a.fill([[172, 128], [334, 120], [354, 172], [352, 222], [334, 262], [268, 274], [190, 280], [160, 240], [156, 180]], C.leatherDark, 2.4, 15);
  a.fill([[180, 136], [246, 128], [254, 186], [226, 236], [184, 262], [166, 212]], C.leatherLight, 2.2, 14);
  a.fill([[270, 134], [334, 148], [346, 218], [322, 258], [276, 262], [290, 198]], C.leatherMid, 2.2, 14);
  a.line([[306, 138], [320, 178], [312, 224]], 3.5, C.leatherDeep);
  a.line([[198, 148], [208, 188], [200, 226]], 3.5, C.leatherDeep);

  // Four fingers draped over the top skull.
  finger(a, [200, 270], [172, 356], 46, 40, 51);
  finger(a, [244, 268], [220, 366], 48, 40, 53);
  finger(a, [286, 262], [268, 362], 48, 40, 55);
  finger(a, [324, 252], [318, 348], 44, 36, 57);

  // Thumb gripping the right side of the top skull.
  a.fill([[310, 180], [348, 164], [384, 214], [402, 266], [396, 300], [350, 300], [330, 244]], C.leatherDark, 2.2, 14);
  a.fill([[328, 180], [346, 172], [374, 214], [388, 256], [374, 264], [352, 230]], C.leatherLight, 2, 12);
  a.line([[354, 196], [378, 234], [392, 268]], 3.5, C.leatherDeep);
  a.fill([[342, 296], [398, 300], [398, 326], [384, 356], [360, 384], [338, 374], [332, 336]], C.skinLight, 1.8, 12);
  a.fill([[384, 356], [398, 326], [396, 348], [372, 382], [352, 380]], C.skinMid, 1.4, 10);
  a.line([[342, 296], [374, 306], [400, 300]], 5, C.leatherDeep);

  // Stud band and four studs on the back of the hand.
  a.fill([[178, 228], [236, 222], [294, 212], [338, 200], [346, 228], [298, 242], [238, 252], [172, 258]], C.leatherBand, 2.2, 14);
  a.fill([[188, 232], [240, 226], [292, 218], [328, 206], [334, 222], [294, 232], [240, 242], [184, 248]], C.leatherMid, 2, 12);
  a.line([[178, 228], [236, 222], [294, 212], [338, 200]], 4.5, C.leatherDeep);
  a.line([[172, 258], [238, 252], [298, 242], [346, 228]], 4.5, C.leatherDeep);
  for (const [x, y] of [[200, 240], [238, 235], [278, 227], [316, 218]]) {
    a.blob(x, y, 12, 12, C.studRim, 1.1);
    a.blob(x, y, 9.4, 9.4, C.studBody, 0.9);
    a.blob(x - 2.5, y - 3, 4.4, 4.4, C.studGlint, 0.7, 10);
  }
  return a.svg();
}

async function render(svg, w, h, outPng, flip = false) {
  let img = sharp(Buffer.from(svg), { density: 72 * 4 });
  if (flip) img = img.flop();
  await img
    .resize(w, h, { kernel: 'lanczos3' })
    .png({ compressionLevel: 9, palette: true, quality: 92, effort: 10 })
    .toFile(outPng);
}

(async () => {
  fs.mkdirSync(path.join(OUT, 'src'), { recursive: true });
  const point = buildHandPoint();
  const grip = buildHandGrip();
  const pointLeft = point
    .replace('viewBox="0 0 512 512">', 'viewBox="0 0 512 512"><g transform="translate(512,0) scale(-1,1)">')
    .replace('</svg>', '</g></svg>');
  fs.writeFileSync(path.join(OUT, 'src', 'hand-point.svg'), point);
  fs.writeFileSync(path.join(OUT, 'src', 'hand-point-left.svg'), pointLeft);
  fs.writeFileSync(path.join(OUT, 'src', 'hand-grip.svg'), grip);
  await render(point, 512, 512, path.join(OUT, 'hand-point.png'));
  await render(point, 512, 512, path.join(OUT, 'hand-point-left.png'), true);
  await render(grip, 512, 800, path.join(OUT, 'hand-grip.png'));
  for (const f of ['hand-point.png', 'hand-point-left.png', 'hand-grip.png']) {
    const st = fs.statSync(path.join(OUT, f));
    console.log(f, st.size + ' B');
  }
})();
