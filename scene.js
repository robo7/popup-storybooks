// scene.js — Number Meadow Picnic: a 3D handcrafted pop-up English storybook for 4-year-olds.
// Teaches number recognition (1-10) and basic addition & subtraction with folded-paper Number Blocks.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold, layeredCard, clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { FLAP_PRESETS } from 'papercraft/lib/paper-sound.js';
import { createHarness } from './harness.js';
import { BLOCK_SPECS, createNumberBlock, createOperatorCard, createStoryProp } from './blocks.js';
import { WATCH_SCENES, PRACTICE_ITEMS, NUMBER_WORDS, StoryAudio, makeChoices } from './story.js';

// ---- 1. Palette (derived for Number Meadow: warm spring cream ground, muted paper foliage, rich block inks) ----
const C = {
  ground: '#d8cfa8',
  washA: '#c6cb9a',
  washB: '#ddd4b0',
  path: '#f1e5c8',
  matBase: '#f0e2c2',
  matStripe: '#cf7454',
  treeA: '#6c9252',
  treeB: '#86a45b',
  treeBlossom: '#dca052',
  pine: '#4d7448',
  bushA: '#548256',
  bushB: '#7a9858',
  hill: '#86a283',
  trunk: '#75492c',
  wall: '#f0dfc2',
  roofRed: '#c55b42',
  roofTeal: '#548697',
  wood: '#a57144',
  stone: '#b6a890',
  window: '#ffc868',
  ink: '#3c2616',
  cream: '#f6ecd6',
};

// Gently bending path entering from bottom-left to the central picnic clearing and winding toward the back cottages
const pathX = (z) => -3.5 + z * 0.45 + Math.sin(z * 0.14 + 0.8) * 3.1 + Math.sin(z * 0.25 - 0.5) * 2.1;

const H = createHarness({
  ground: C.ground,
  stock: '#f6efe0',
  bounds: { x0: -78, x1: 78, z0: -92, z1: 42 },
  view: { pitch: 22, dist: 36, target: [0, 2.3, -3.2], fov: 26, closer: 1.18, subjectY: 0.06 },
  subject: [0, 2.3, -3.2],
  rotate: true,
  testView: { dist: 24, target: [0, 2.1, -3.3] },
  heroHeight: 3.6,
  autoOpen: false,
  flapVoicing: FLAP_PRESETS.soft,
  light: {
    key: '#ffdfb8',
    keyIntensity: 3.0,
    keyDir: [-0.8, 0.95, 0.55],
    fill: '#f2dfc8',
    fillIntensity: 0.82,
    sky: '#fff3e0',
    ground: '#b8a380',
    skyIntensity: 0.44,
    leak: '#9d6334',
    softness: 0.24,
    maxPenumbra: 1.2,
  },
  lens: {
    haze: '#eae0c4',
    hazeStart: 42,
    hazeEnd: 115,
    hazeAmount: 0.34,
    focusBand: 0.44,
    ramp: 0.28,
    maxBlur: 11,
    greenDesat: 0.2,
  },
});

const { flags, THREE } = H;
H.scene.background = new THREE.Color('#eee6cf'); // soft morning cream paper sky above the distant hills
let rnd = P2.rng(2026);
const between = (a, b) => a + rnd() * (b - a);

// ---- 2. Printed Ground Sheet: spring meadow washes, curved stepping path, woven picnic blanket, daisy drifts ----
const MAT = { x0: -9.8, x1: 9.8, z0: -6.8, z1: 0.2 };

H.printGround(({ g, ppu, X, Z, rnd: grnd, washes, torn, band, ribbon, drifts }) => {
  washes([C.washA, C.washA, C.washB, C.washB, '#d0c99e']);

  // Curved torn-paper meadow path
  torn(band(pathX, (z) => 1.55 + Math.sin(z * 0.42) * 0.14), C.path);
  ribbon(pathX, 0.75, P2.rgba('#fbf3df', 0.45), undefined, undefined, 0.18);
  for (const sd of [-1, 1]) {
    ribbon((z) => pathX(z) + sd * 1.72, 0.38, P2.rgba('#7f9458', 0.24), undefined, undefined, 0.14);
  }

  // Cheerful torn-edge stepping stones along the path into the clearing
  for (let z = 14; z >= -26; z -= 3.2) {
    if (z > MAT.z0 - 0.6 && z < MAT.z1 + 0.6) continue;
    const sx = pathX(z) + (grnd() - 0.5) * 0.55;
    g.fillStyle = P2.rgba('#e4d5b4', 0.8);
    g.beginPath();
    g.ellipse(X(sx), Z(z), 0.72 * ppu, 0.52 * ppu, (grnd() - 0.5) * 0.5, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = P2.rgba(C.ink, 0.22);
    g.lineWidth = 0.06 * ppu;
    g.stroke();
  }

  // Central woven-paper picnic blanket (printed cleanly into the ground sheet with soft torn fringe)
  const matPoly = [
    [MAT.x0, MAT.z0], [MAT.x1, MAT.z0], [MAT.x1, MAT.z1], [MAT.x0, MAT.z1],
  ];
  torn(matPoly, C.matBase, 'rgba(255,248,232,0.55)');

  g.save();
  g.beginPath();
  g.rect(X(MAT.x0 + 0.35), Z(MAT.z0 + 0.35), (MAT.x1 - MAT.x0 - 0.7) * ppu, (MAT.z1 - MAT.z0 - 0.7) * ppu);
  g.clip();
  // Warm gingham bands (muted terracotta-coral + butter cream)
  g.fillStyle = P2.rgba(C.matStripe, 0.22);
  for (let x = MAT.x0; x < MAT.x1; x += 2.2) {
    g.fillRect(X(x), Z(MAT.z0), 1.0 * ppu, (MAT.z1 - MAT.z0) * ppu);
  }
  for (let z = MAT.z0; z < MAT.z1; z += 1.9) {
    g.fillRect(X(MAT.x0), Z(z), (MAT.x1 - MAT.x0) * ppu, 0.85 * ppu);
  }
  // Hand-inked stitched border
  g.strokeStyle = P2.rgba(C.ink, 0.35);
  g.lineWidth = 0.1 * ppu;
  g.setLineDash([0.32 * ppu, 0.22 * ppu]);
  g.strokeRect(X(MAT.x0 + 0.55), Z(MAT.z0 + 0.55), (MAT.x1 - MAT.x0 - 1.1) * ppu, (MAT.z1 - MAT.z0 - 1.1) * ppu);
  g.restore();

  // Meadow grass ticks and tiny cream/buttercup/berry wildflowers in drifts
  drifts((x, y) => {
    // keep the picnic mat tidy
    if (x > X(MAT.x0 - 0.5) && x < X(MAT.x1 + 0.5) && y > Z(MAT.z0 - 0.5) && y < Z(MAT.z1 + 0.5)) return;
    if (grnd() < 0.72) {
      g.strokeStyle = P2.rgba(grnd() < 0.5 ? '#6d844b' : '#8da05d', 0.7);
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (grnd() - 0.5) * 3, y - 4.5 - grnd() * 4.5);
      g.stroke();
    } else {
      const pick = grnd();
      g.fillStyle = pick < 0.5 ? '#f5ebd0' : (pick < 0.8 ? '#e3b24a' : '#d26a58');
      for (let q = 0; q < 5; q++) {
        const t = (q / 5) * 6.283;
        g.beginPath();
        g.arc(x + Math.cos(t) * 2.1, y + Math.sin(t) * 2.1, 1.5, 0, 7);
        g.fill();
      }
      g.fillStyle = '#d49a38';
      g.beginPath();
      g.arc(x, y, 1.3, 0, 7);
      g.fill();
    }
  });
});

// ---- 3. Handcrafted Scenery Pieces (layered collage prints, 4-6 variants stamped for fast load) ----
const mound = (w, h, lobes = 7, depth = 0.16) => P2.shape.mound(rnd, { w, h, lobes, depth });
const peak = (w, h, lean = 0.14) => {
  const p = [[w / 2, 0]];
  for (let i = 1; i < 24; i++) {
    const t = i / 24, x = w / 2 - t * w, k = Math.min(1, Math.abs(x / (w / 2) - lean));
    p.push([x, h * (1 - Math.pow(k, 1.65)) * (0.95 + 0.05 * Math.sin(t * 10))]);
  }
  p.push([-w / 2, 0]);
  return p;
};

/** Layered storybook apple / blossom broadleaf tree (chunky crown, fat trunk, countable big leaves & fruit). */
function makeTreePiece(leafCol, fruitCol, h = 8.0) {
  const w = h * 0.78;
  const pts = P2.roughen(
    P2.shape.radial(rnd, {
      cx: 0, cy: h * 0.63, rx: w * 0.48, ry: h * 0.37, lobes: 7, depth: 0.15, wobble: 0.04,
      stalk: { w: w * 0.24, base: 0 },
    }),
    rnd,
  );
  const paint = (P) => {
    const { box, r } = P;
    P.gradient(P2.shade(leafCol, 0.1), P2.shade(leafCol, -0.14), 0.35);
    P.felt(0.8);
    // Fat tapered trunk reaching into the crown
    P.layer((g) => {
      const cx = (box.x0 + box.x1) * 0.5;
      P2.fillLimb(g, cx, box.y0 - 0.1, cx - w * 0.03, box.y0 + h * 0.25, cx, box.y0 + h * 0.56, w * 0.24, w * 0.11);
      P2.fillLimb(g, cx, box.y0 + h * 0.36, cx - w * 0.14, box.y0 + h * 0.46, cx - w * 0.22, box.y0 + h * 0.56, w * 0.1, w * 0.05);
      P2.fillLimb(g, cx, box.y0 + h * 0.39, cx + w * 0.14, box.y0 + h * 0.5, cx + w * 0.22, box.y0 + h * 0.6, w * 0.1, w * 0.05);
    }, C.trunk, { depth: 0.8 });

    // Big countable layered leaf clusters across the crown
    const lLight = P2.shade(leafCol, 0.16);
    const lDark = P2.shade(leafCol, -0.16);
    const cx = (box.x0 + box.x1) * 0.5, cy = box.y0 + h * 0.64;
    P.layer((g) => {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 6.283 + r() * 0.25;
        const rad = (0.3 + r() * 0.55);
        const lx = cx + Math.cos(a) * w * 0.38 * rad;
        const ly = cy + Math.sin(a) * h * 0.28 * rad;
        P2.fillLeaf(g, lx, ly, w * 0.18, a + 0.5, 0.44);
      }
    }, lDark, { depth: 0.65, shadow: 0.7 });
    P.layer((g) => {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * 6.283 + r() * 0.35;
        const rad = (0.2 + r() * 0.5);
        const lx = cx + Math.cos(a) * w * 0.34 * rad - w * 0.04;
        const ly = cy + Math.sin(a) * h * 0.25 * rad + h * 0.03;
        P2.fillLeaf(g, lx, ly, w * 0.17, a - 0.3, 0.45);
      }
    }, lLight, { depth: 0.75, lip: 1.0 });

    // Contrasting fruit / blossoms (apples or cream flowers)
    P.layer((g) => {
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * 6.283 + 0.4;
        const rad = 0.26 + (i % 2) * 0.24;
        P2.draw2.ell(g, cx + Math.cos(a) * w * 0.32 * rad, cy + Math.sin(a) * h * 0.24 * rad, w * 0.068, w * 0.068);
      }
    }, fruitCol, { depth: 0.7, lip: 1.0 });

    P.innerShade(P2.shade(leafCol, -0.5), { alpha: 0.32, blurPx: 8 });
  };
  return [pts, paint];
}

/** Layered tiered conifer pine tree. */
function makePinePiece(h = 8.4) {
  const w = h * 0.58;
  const pts = P2.roughen(
    P2.fromDrawing((g) => {
      P2.draw2.rect(g, -w * 0.13, 0, w * 0.26, h * 0.24, 0.08);
      for (let t = 0; t < 4; t++) {
        const y0 = h * (0.18 + t * 0.18);
        const tw = w * (1.0 - t * 0.18);
        const th = h * 0.34;
        P2.draw2.poly(g, [[-tw * 0.5, y0], [0, y0 + th], [tw * 0.5, y0]]);
      }
    }, { w: w + 0.4, h: h + 0.2, name: 'pine' }),
    rnd,
  );
  const paint = (P) => {
    const { box } = P;
    const cx = (box.x0 + box.x1) * 0.5;
    P.gradient(P2.shade(C.pine, 0.1), P2.shade(C.pine, -0.15), 0.35);
    P.felt(0.8);
    P.layer((g) => P2.draw2.rect(g, cx - w * 0.12, box.y0, w * 0.24, h * 0.24, 0.05), C.trunk, { depth: 0.7 });
    for (let t = 0; t < 4; t++) {
      const y0 = box.y0 + h * (0.2 + t * 0.18);
      const tw = w * (0.94 - t * 0.18);
      const th = h * 0.31;
      const col = P2.shade(C.pine, -0.1 + t * 0.08);
      P.layer((g) => P2.draw2.poly(g, [[cx - tw * 0.5, y0], [cx, y0 + th], [cx + tw * 0.5, y0]]), col, { depth: 0.75, rim: 0.45 });
    }
    P.innerShade('#1f341c', { alpha: 0.35, blurPx: 8 });
  };
  return [pts, paint];
}

/** Layered bush painter with scalloped base, cream flowers, and contrasting berries. */
function makeBushPaint(baseCol, flowerCol = C.cream, berryCol = '#cc4b37', showFlowers = true) {
  return (P) => {
    const { box, r } = P;
    P.gradient(P2.shade(baseCol, 0.12), P2.shade(baseCol, -0.14), 0.4);
    P.felt(0.8);
    P.layer((g) => {
      for (let i = 0; i < 12; i++) {
        const lx = box.x0 + box.w * (0.14 + r() * 0.72);
        const ly = box.y0 + box.h * (0.2 + r() * 0.62);
        P2.fillLeaf(g, lx, ly, box.w * 0.14, (r() - 0.5) * 2.4, 0.44);
      }
    }, P2.shade(baseCol, 0.16), { depth: 0.6 });
    if (showFlowers) {
      P.layer((g) => {
        for (let i = 0; i < 6; i++) {
          const fx = box.x0 + box.w * (0.16 + r() * 0.68);
          const fy = box.y0 + box.h * (0.28 + r() * 0.5);
          P2.draw2.ell(g, fx, fy, box.w * 0.055, box.w * 0.055);
        }
      }, flowerCol, { depth: 0.65 });
      P.layer((g) => {
        for (let i = 0; i < 5; i++) {
          const bx = box.x0 + box.w * (0.2 + r() * 0.6);
          const by = box.y0 + box.h * (0.22 + r() * 0.45);
          P2.draw2.ell(g, bx, by, box.w * 0.036, box.w * 0.036);
        }
      }, berryCol, { depth: 0.55 });
    }
    P.innerShade(P2.shade(baseCol, -0.52), { alpha: 0.34, blurPx: 8 });
  };
}

/** Wooden picket fence card. */
function makeFencePiece() {
  const pts = P2.fromDrawing((g) => {
    P2.draw2.rect(g, -2.5, 0.42, 5.0, 0.24, 0.05);
    P2.draw2.rect(g, -2.5, 1.15, 5.0, 0.24, 0.05);
    for (let i = 0; i < 6; i++) {
      const px = -2.25 + i * 0.9;
      P2.draw2.rect(g, px - 0.22, 0, 0.44, 1.65, 0.14);
    }
  }, { w: 5.4, h: 1.9, name: 'fence' });
  const paint = (P) => {
    P.gradient('#c69a68', '#9c6c3e', 0.4); P.felt(0.75);
    P.marks('hatch', { color: '#6b4222', alpha: 0.3, size: 0.06, angle: 1.5 });
    P.marks('rivet', { color: '#5a361a', alpha: 0.5, size: 0.06, density: 0.7 });
    P.innerShade('#4a2c14', { alpha: 0.3, blurPx: 6 });
  };
  return [pts, paint];
}

/** Meadow mushroom cluster card. */
function makeMushroomPiece() {
  const pts = P2.fromDrawing((g) => {
    P2.draw2.rect(g, -0.32, 0, 0.64, 0.9, 0.12);
    P2.draw2.ell(g, 0, 1.0, 0.92, 0.55);
    P2.draw2.rect(g, 0.62, 0, 0.36, 0.58, 0.1);
    P2.draw2.ell(g, 0.8, 0.62, 0.54, 0.34);
  }, { w: 2.6, h: 1.7, name: 'shroom' });
  const paint = (P) => {
    P.gradient(C.cream, '#d8c5a0', 0.3); P.felt(0.75);
    P.layer((g) => {
      P2.draw2.ell(g, 0, 1.0, 0.9, 0.54);
      P2.draw2.ell(g, 0.8, 0.62, 0.52, 0.32);
    }, '#c9503b', { depth: 0.7 });
    P.layer((g) => {
      P2.draw2.ell(g, -0.38, 1.12, 0.14, 0.12);
      P2.draw2.ell(g, 0.15, 1.24, 0.16, 0.13);
      P2.draw2.ell(g, 0.44, 0.98, 0.11, 0.1);
      P2.draw2.ell(g, 0.8, 0.72, 0.1, 0.09);
    }, C.cream, { depth: 0.55 });
    P.innerShade('#5a2614', { alpha: 0.3, blurPx: 6 });
  };
  return [pts, paint];
}

/** Wooden storybook signpost ("1 · 2 · 3") beside the path. */
function makeSignpostPiece() {
  const pts = P2.fromDrawing((g) => {
    P2.draw2.rect(g, -0.2, 0, 0.4, 2.7, 0.06);
    P2.draw2.rect(g, -1.25, 1.65, 2.5, 0.92, 0.12);
  }, { w: 2.8, h: 2.9, name: 'sign123' });
  const paint = (P) => {
    const { box } = P;
    P.gradient('#b88552', '#8f5f34', 0.35); P.felt(0.75);
    P.layer((g) => P2.draw2.rect(g, -1.16, 1.72, 2.32, 0.78, 0.09), '#efe0c0', { depth: 0.65 });
    P.draw((g) => {
      g.save();
      g.translate(0, 2.1);
      g.scale(1, -1);
      g.font = "700 0.5px Georgia, 'Times New Roman', serif";
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = C.ink;
      g.fillText('1 · 2 · 3', 0, 0);
      g.restore();
    });
    P.innerShade('#4a2c14', { alpha: 0.3, blurPx: 6 });
  };
  return [pts, paint];
}

/** Folded 3D Storybook Cottage (boxFold with pitched roof, scalloped tiles, door, glowing warm windows). */
function placeCottage(x, z, yaw, roofCol, seed) {
  const paintWall = (hasDoor) => (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.wall, 0.06), P2.shade(C.wall, -0.1), 0.35);
    P.felt(0.8);
    // Warm timber trim beams
    P.layer((g) => {
      P2.draw2.rect(g, box.x0, box.y0, box.w, box.h * 0.1, 0.02);
      P2.draw2.rect(g, box.x0, box.y0, box.w * 0.08, box.h, 0.02);
      P2.draw2.rect(g, box.x1 - box.w * 0.08, box.y0, box.w * 0.08, box.h, 0.02);
    }, C.wood, { depth: 0.55 });
    if (hasDoor) {
      // Round-topped storybook wooden door + warm window
      P.layer((g) => {
        P2.draw2.rect(g, box.x0 + box.w * 0.18, box.y0, box.w * 0.26, box.h * 0.56, 0.18);
      }, '#52807a', { depth: 0.65 });
      P.layer((g) => {
        P2.draw2.rect(g, box.x0 + box.w * 0.56, box.y0 + box.h * 0.32, box.w * 0.26, box.h * 0.28, 0.06);
      }, C.wood, { depth: 0.65 });
      P.glow?.((g) => P2.draw2.rect(g, box.x0 + box.w * 0.6, box.y0 + box.h * 0.36, box.w * 0.18, box.h * 0.2, 0.03));
    } else {
      P.layer((g) => {
        P2.draw2.rect(g, box.x0 + box.w * 0.32, box.y0 + box.h * 0.36, box.w * 0.36, box.h * 0.26, 0.06);
      }, C.wood, { depth: 0.65 });
      P.glow?.((g) => P2.draw2.rect(g, box.x0 + box.w * 0.37, box.y0 + box.h * 0.4, box.w * 0.26, box.h * 0.18, 0.03));
    }
    P.innerShade('#5e4028', { alpha: 0.3, blurPx: 8 });
  };
  const paintRoof = (P) => {
    const { box } = P;
    P.gradient(P2.shade(roofCol, 0.1), P2.shade(roofCol, -0.14), 0.35);
    P.felt(0.8);
    P2.scallopTiles(P, box, { color: P2.shade(roofCol, -0.32), rows: 5 });
    P.innerShade('#4a2012', { alpha: 0.3, blurPx: 8 });
  };
  const node = boxFold({
    w: 5.2, d: 4.0, wallH: 3.1, roofH: 2.2, paper: H.paper, seed,
    print: H.cardOpts(x, z),
    paints: { front: paintWall(true), back: paintWall(false), left: paintWall(false), right: paintWall(false), roof: paintRoof },
  });
  H.glowing(node);
  return H.popup(null, null, { node, height: 5.3, x, z, yaw, solid: 2.8 });
}

/** Nested curved sail hillock for soft layered meadow hills in the background. */
function placeHillock(x, z, { w = 13, h = 6.2, n = 3, col = C.hill, yaw = 0 } = {}) {
  const layers = Array.from({ length: n }, (_, k) => ({
    pts: P2.roughen(peak(w * (1 - k * 0.12), h * (1 - k * 0.18), 0.12 + (k % 2 ? 0.08 : -0.05)), rnd),
    paint: (P) => {
      const base = P2.shade(col, -0.16 + k * 0.12);
      P.gradient(P2.shade(base, 0.12), P2.shade(base, -0.1), 0.3);
      P.felt(0.75);
      P.marks('tick', { color: P2.shade(base, -0.32), alpha: 0.35, size: 0.04, density: 0.7 });
      P.innerShade(P2.shade(base, -0.45), { alpha: 0.25, blurPx: 8 });
    },
    z: k * 0.65,
  }));
  return H.popup(null, null, {
    node: layeredCard(layers, H.cardOpts(x, z, 1, null, 0.38)),
    height: h, x, z, yaw,
  });
}

// ---- 4. Populate Number Meadow (or ?test cards) ----
const sceneryHinges = [];
const flowerAnchors = [];
const chimneyAnchors = [];

if (flags.TEST) {
  // Workflow step 2: inspect matte material, shadows, cut edges, and printed blocks up close
  const b1 = createNumberBlock(1, H.paper, 10);
  const b3 = createNumberBlock(3, H.paper, 20);
  const b4 = createNumberBlock(4, H.paper, 30);
  sceneryHinges.push(
    H.popup(null, null, { node: b1, height: b1.userData.height, x: -3.5, z: -3.2, yaw: 0.08 }),
    H.popup(null, null, { node: b3, height: b3.userData.height, x: 0, z: -3.5, yaw: 0 }),
    H.popup(null, null, { node: b4, height: b4.userData.height, x: 3.8, z: -3.2, yaw: -0.08 }),
  );
  const [tPts, tPaint] = makeTreePiece(C.treeA, '#cc4b37', 7.8);
  sceneryHinges.push(H.popup(tPts, tPaint, { x: -6.8, z: -6.5, cross: true, sway: 0.4 }));
} else {
  // Pre-print reusable stamped variants (fast build + rich variety!)
  const treeSpecs = [
    makeTreePiece(C.treeA, '#cc4b37', 8.0),
    makeTreePiece(C.treeB, '#f3e7ca', 7.4),
    makeTreePiece(C.treeBlossom, '#f6ebd4', 7.2),
    makeTreePiece('#5d8850', '#e3a83c', 8.4),
  ].map(([pts, paint]) => ({ pts, mat: H.printed(pts, paint, { cross: true }) }));

  const pineSpec = (() => {
    const [pts, paint] = makePinePiece(8.6);
    return { pts, mat: H.printed(pts, paint, { cross: true }) };
  })();

  const flowerPts = P2.roughen(mound(5.0, 2.0, 9, 0.22), rnd);
  const flowerMats = [
    H.printed(flowerPts, makeBushPaint('#6b8f56', '#f6ecd6', '#e0a838', true)),
    H.printed(flowerPts, makeBushPaint('#7c9a5a', '#f2dfd0', '#cc4b37', true)),
  ];

  const tuftPts = P2.shape.mound(rnd, { w: 3.2, h: 2.1, lobes: 7, depth: 0.38 });
  const tuftMat = H.printed(tuftPts, makeBushPaint('#84985a', C.cream, C.cream, false));

  const rockPts = P2.roughen(mound(3.6, 2.0, 5, 0.12), rnd);
  const rockMat = H.printed(rockPts, (P) => {
    P.gradient(P2.shade(C.stone, 0.12), P2.shade(C.stone, -0.15), 0.4);
    P.felt(0.75);
    P.marks('brick', { color: P2.shade(C.stone, -0.4), alpha: 0.4, size: 0.1 });
    P.innerShade('#4e4030', { alpha: 0.35, blurPx: 8 });
  });

  const [fencePts, fencePaint] = makeFencePiece();
  const fenceMat = H.printed(fencePts, fencePaint);
  const [shroomPts, shroomPaint] = makeMushroomPiece();
  const shroomMat = H.printed(shroomPts, shroomPaint);
  const [signPts, signPaint] = makeSignpostPiece();

  // Back horizon layered hills (tall sweeping storybook hills for the eye-level pop-up stage view)
  sceneryHinges.push(
    placeHillock(-30, -32, { w: 28, h: 12.5, n: 3, col: '#8ca689', yaw: 0.12 }),
    placeHillock(-8, -36, { w: 32, h: 14.2, n: 3, col: '#85a082', yaw: -0.04 }),
    placeHillock(14, -34, { w: 30, h: 13.0, n: 3, col: '#90aa8b', yaw: -0.1 }),
    placeHillock(36, -30, { w: 26, h: 11.5, n: 3, col: '#849e80', yaw: -0.18 }),
    // Distant taller pastel range behind to soften the upper eye-level horizon on mobile portrait
    placeHillock(-18, -50, { w: 42, h: 18.5, n: 2, col: '#9fb49a', yaw: 0.05 }),
    placeHillock(18, -52, { w: 44, h: 19.5, n: 2, col: '#a4b79e', yaw: -0.06 }),
  );

  // Floating cut-paper storybook clouds & warm paper sun above the far hills (visible in eye-level & portrait sky!)
  const cloudPaint = (P) => {
    P.gradient('#faf4e4', '#ece0c4', 0.35);
    P.felt(0.7);
    P.innerShade('#a89372', { alpha: 0.2, blurPx: 8 });
  };
  const cloudSpots = [
    [-14, 15.5, -42, 9.5, 4.0],
    [12, 16.8, -44, 10.5, 4.3],
    [0, 19.2, -48, 8.2, 3.6],
    [-26, 14.0, -40, 8.0, 3.5],
    [27, 14.5, -40, 8.5, 3.6],
  ];
  cloudSpots.forEach(([cx, cy, cz, cw, ch], i) => {
    const cPts = P2.roughen(P2.shape.cloud(P2.rng(700 + i), { w: cw, h: ch, puffs: 5 }), rnd);
    const h = H.popup(cPts, cloudPaint, { x: cx, z: cz, yaw: 0, sway: 0.15 });
    h.group.position.y = cy;
    h.group.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    sceneryHinges.push(h);
  });

  // Warm cut-paper morning sun tucked softly behind the right hill
  const sunPts = P2.shape.radial(P2.rng(777), { cx: 0, cy: 3.4, rx: 3.2, ry: 3.2, lobes: 12, depth: 0.14, wobble: 0.02 });
  const sunPaint = (P) => {
    P.gradient('#f4cc6a', '#e3a63e', 0.35);
    P.felt(0.65);
    P.layer((g) => P2.draw2.ell(g, 0, 3.4, 2.25, 2.25), '#f9df8e', { depth: 0.7 });
  };
  const sunH = H.popup(sunPts, sunPaint, { x: 19, z: -46, yaw: -0.08, sway: 0.08 });
  sunH.group.position.y = 14.5;
  sunH.group.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  sceneryHinges.push(sunH);

  // Two storybook folded cottages framing the meadow
  sceneryHinges.push(
    placeCottage(-15.5, -14.5, 0.32, C.roofRed, 401),
    placeCottage(16.0, -15.0, -0.35, C.roofTeal, 402),
  );
  chimneyAnchors.push([-14.5, 5.2, -14.8], [15.2, 5.2, -15.3]);

  // Signpost "1 · 2 · 3" welcoming visitors along the path
  sceneryHinges.push(H.popup(signPts, signPaint, { x: -10.8, z: 1.5, yaw: 0.25 }));

  // Layered 2-card bushes helper
  function addBush(x, z, scale = 1, yaw = null) {
    const w = between(4.8, 6.4);
    const col = rnd() < 0.55 ? C.bushA : C.bushB;
    const inner = P2.mix(col, '#e8daac', 0.45);
    const node = layeredCard([
      { pts: P2.roughen(mound(w, w * 0.44, 6, 0.18), rnd), paint: makeBushPaint(P2.shade(col, -0.08), C.cream, '#cc4b37', false) },
      { pts: P2.roughen(mound(w * 0.76, w * 0.32, 5, 0.14), rnd), paint: makeBushPaint(inner, C.cream, '#d45a42', true), z: 0.38 },
    ], H.cardOpts(x, z, scale));
    sceneryHinges.push(H.popup(null, null, { node, height: w * 0.44, x, z, yaw, scale, sway: 0.55 }));
  }

  // Keep the central picnic stage completely clear for the Number Blocks
  const inClearing = (x, z) => x > -11.4 && x < 11.4 && z > -8.6 && z < 2.8;
  const nearPath = (x, z) => Math.abs(x - pathX(z)) < 2.2;
  const nearCottage = (x, z) => Math.hypot(x + 15.5, z + 14.5) < 5.0 || Math.hypot(x - 16.0, z + 15.0) < 5.0;

  // Trees framing the clearing (left, back, right) — slotted full crosses
  const treeSpots = [
    [-19, -9], [-14.5, -6], [-21, -2], [-18, 4], [-13.5, -20],
    [-8, -15], [-2, -16.5], [5, -16], [10.5, -14.5], [14.5, -20],
    [15.5, -6.5], [20, -9.5], [19.5, -1.5], [17.5, 4.5], [24, -4],
    [-25, -15], [25, -15], [-9, -22], [3, -22], [19, -21], [-22, -20],
  ];
  treeSpots.forEach(([tx, tz], idx) => {
    const isPine = idx % 4 === 3;
    const spec = isPine ? pineSpec : treeSpecs[idx % treeSpecs.length];
    sceneryHinges.push(
      H.popup(spec.pts, null, {
        x: tx + (rnd() - 0.5) * 1.4,
        z: tz + (rnd() - 0.5) * 1.4,
        cross: true,
        scale: between(0.86, 1.14),
        sway: 0.45,
        materials: spec.mat,
      }),
    );
  });

  // Cozy clusters of 4-6 different pieces around the meadow perimeter
  const clusterSpots = [
    [-13.5, -2.5], [-12.5, -10.0], [-6.5, -11.8], [0.5, -12.4], [7.8, -11.5],
    [13.2, -9.5], [13.8, -2.0], [13.5, 3.8], [-14.8, 4.0], [-20.0, 1.5], [20.5, 1.2],
  ];
  clusterSpots.forEach(([cx, cz], ci) => {
    const members = clusterLayout(cx, cz, { n: 5, size: 4.8, seed: 300 + ci * 17 });
    members.forEach((m, mi) => {
      if (inClearing(m.x, m.z) || nearPath(m.x, m.z) || nearCottage(m.x, m.z)) return;
      if (mi === 0) {
        addBush(m.x, m.z, between(0.85, 1.1), m.yaw);
      } else if (mi === 1) {
        sceneryHinges.push(H.popup(flowerPts, null, { x: m.x, z: m.z, yaw: m.yaw, scale: between(0.8, 1.05), sway: 0.6, materials: flowerMats[(ci + mi) % 2] }));
        flowerAnchors.push([m.x, m.z]);
      } else if (mi === 2) {
        sceneryHinges.push(H.popup(rockPts, null, { x: m.x, z: m.z, yaw: m.yaw, scale: between(0.75, 1.05), materials: rockMat }));
      } else if (mi === 3) {
        sceneryHinges.push(H.popup(shroomPts, null, { x: m.x, z: m.z, yaw: m.yaw, scale: between(0.85, 1.1), materials: shroomMat }));
      } else {
        sceneryHinges.push(H.popup(tuftPts, null, { x: m.x, z: m.z, yaw: m.yaw, scale: between(0.85, 1.15), sway: 0.65, materials: tuftMat }));
      }
    });
  });

  // Wooden picket fences tucked gently behind the picnic clearing
  sceneryHinges.push(
    H.popup(fencePts, null, { x: -8.5, z: -9.8, yaw: 0.16, scale: 0.92, materials: fenceMat }),
    H.popup(fencePts, null, { x: 8.6, z: -9.8, yaw: -0.18, scale: 0.92, materials: fenceMat }),
  );

  // Foreground blurred framing tucked at outer corners so center eye-level view stays 100% open
  const fgSpots = [
    [-16.5, 6.8, 1.15], [16.8, 6.8, 1.15],
    [-21.5, 5.2, 1.2], [21.5, 5.2, 1.2],
  ];
  fgSpots.forEach(([fx, fz, sc], i) => {
    addBush(fx, fz, sc, i % 2 ? 0.12 : -0.12);
    sceneryHinges.push(H.popup(flowerPts, null, { x: fx + (i % 2 === 0 ? 2.4 : -2.4), z: fz + 0.6, scale: sc * 0.9, sway: 0.5, materials: flowerMats[i % 2] }));
  });
}

// ---- 5. World Life: drifting spring petals, fluttering paper butterflies, chimney puffs, cloud shadows, celebration confetti ----
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 42, wind: [0.85, 0.32] });
if (!flags.TEST) {
  life.fallers({ count: 28, cut: 'petal', colors: ['#f6ebd2', '#efc8b4', '#f2d98a'], size: [0.16, 0.26], fall: [0.42, 0.72], sway: 0.5 });
  if (flowerAnchors.length) {
    life.flyers({ count: 9, cut: 'wing', colors: ['#e8b648', '#d97a66', '#f2e6c8'], size: 0.21, anchors: flowerAnchors, height: [0.5, 1.35] });
  }
  if (chimneyAnchors.length) {
    life.puffs({ at: chimneyAnchors, perEmitter: 3, size: [0.18, 0.36], colors: ['#f4ead6', '#ebe0c8'] });
  }
  life.cloudShadows({ count: 3, size: [14, 22], alpha: 0.09, speed: 0.4, color: '#2b2014' });
}
const confetti = life.bursts({
  capacity: 110,
  cut: 'confetti',
  colors: ['#cc4b37', '#dc7b34', '#dfa836', '#638c47', '#4a8da6', '#f6ecd6'],
  size: [0.14, 0.24],
  gravity: 1.45,
  drag: 1.65,
});

H.onStep((t, dt) => {
  life.update(dt, H.target);
  updateStageAnimations(t, dt);
});
H.onRestart(() => life.reset(H.target));

// ---- 6. Dynamic Pop-Up Stage Manager (Number Blocks 1-10, operators, story props) ----
const blockPool = new Map();     // key `${n}#${slot}` -> { hinge, node, n, hopT }
const opPool = new Map();        // key `${sym}` -> { hinge, node }
const propPool = new Map();      // key `${kind}#${slot}` -> { hinge, node }
const activeStage = new Set();   // currently visible & raised stage entries
const foldingOut = new Set();    // entries folding flat to hide once p <= 0.03

function getOrCreateBlock(n, slot = 0) {
  const key = `${n}#${slot}`;
  if (blockPool.has(key)) return blockPool.get(key);
  const node = createNumberBlock(n, H.paper, 900 + n * 53 + slot * 19);
  const h = H.popup(null, null, { node, height: node.userData.height, x: 0, z: -3.2, yaw: 0, level: true, effects: 1 });
  h.group.visible = false;
  h.set(0);
  const entry = { key, kind: 'block', n, hinge: h, node, hopT: -1 };
  node.traverse((o) => { if (o.isMesh) o.userData.stageEntry = entry; });
  blockPool.set(key, entry);
  return entry;
}

function getOrCreateOperator(sym) {
  if (opPool.has(sym)) return opPool.get(sym);
  const node = createOperatorCard(sym, H.paper, 1500 + sym.charCodeAt(0) * 13);
  const h = H.popup(null, null, { node, height: 2.3, x: 0, z: -3.2, yaw: 0, level: true, effects: 1 });
  h.group.visible = false;
  h.set(0);
  const entry = { key: `op:${sym}`, kind: 'op', hinge: h, node, hopT: -1 };
  opPool.set(sym, entry);
  return entry;
}

function getOrCreateProp(kind, slot = 0) {
  const key = `${kind}#${slot}`;
  if (propPool.has(key)) return propPool.get(key);
  const node = createStoryProp(kind, H.paper, 2100 + kind.length * 37 + slot * 29);
  const h = H.popup(null, null, { node, height: 2.2, x: 0, z: -2.5, yaw: 0, level: true, effects: 1 });
  h.group.visible = false;
  h.set(0);
  const entry = { key, kind: 'prop', hinge: h, node, hopT: -1 };
  propPool.set(key, entry);
  return entry;
}

/** Fold down old stage pieces cleanly and unfold new actors/operators/props onto the picnic mat. */
function setStage({ actors = [], operator = null, props = [] }, immediate = false) {
  const nextEntries = [];
  const usedSlots = new Map();

  for (const a of actors) {
    const slot = usedSlots.get(a.n) || 0;
    usedSlots.set(a.n, slot + 1);
    const entry = getOrCreateBlock(a.n, slot);
    nextEntries.push({ entry, x: a.x, z: a.z, yaw: a.yaw ?? (a.x * -0.025), scale: a.scale ?? 1 });
  }
  if (operator) {
    const entry = getOrCreateOperator(operator.sym);
    nextEntries.push({ entry, x: operator.x, z: operator.z, yaw: 0, scale: operator.scale ?? 1 });
  }
  const propSlots = new Map();
  for (const p of props) {
    const slot = propSlots.get(p.kind) || 0;
    propSlots.set(p.kind, slot + 1);
    const entry = getOrCreateProp(p.kind, slot);
    nextEntries.push({ entry, x: p.x, z: p.z, yaw: p.yaw ?? (p.x * -0.03), scale: p.scale ?? 1 });
  }

  const nextSet = new Set(nextEntries.map((item) => item.entry));

  // Fold out pieces leaving the stage
  let outDelay = 0;
  for (const old of activeStage) {
    if (!nextSet.has(old)) {
      foldingOut.add(old);
      H.fold(old.hinge, false, immediate ? 0 : outDelay);
      outDelay += 0.04;
    }
  }
  activeStage.clear();

  // Place & unfold incoming pieces with a calm storybook stagger
  const portrait = window.innerWidth < window.innerHeight;
  const xTight = portrait ? (nextEntries.length >= 6 ? 0.56 : (nextEntries.length >= 4 ? 0.68 : 0.78)) : 1;
  const baseDelay = immediate ? 0.05 : (outDelay > 0 ? 0.22 : 0.06);
  nextEntries.forEach(({ entry, x, z, yaw, scale }, i) => {
    const px = x * xTight;
    const sc = portrait && nextEntries.length >= 6 && entry.kind === 'block' ? scale * 0.84 : scale;
    foldingOut.delete(entry);
    entry.hinge.group.visible = true;
    entry.hinge.group.position.x = px;
    entry.hinge.group.position.z = z;
    entry.hinge.group.rotation.y = yaw;
    entry.node.scale.setScalar(sc);
    entry.baseX = px;
    entry.baseZ = z;
    entry.glide = null;
    H.fold(entry.hinge, true, baseDelay + i * 0.09);
    activeStage.add(entry);
  });
}

function triggerBlockHop(entry, delay = 0) {
  if (!entry || entry.kind !== 'block') return;
  entry.hopT = -delay;
  entry.hopping = true;
}

/** Smooth horizontal hop-glide along the picnic mat for combine/split story animations. */
function startBlockGlide(entry, targetX, duration = 0.95) {
  if (!entry) return;
  entry.glide = {
    x0: entry.hinge.group.position.x,
    x1: targetX,
    t: 0,
    dur: duration,
  };
}

function updateStageAnimations(t, dt) {
  // Hide folded-down pieces cleanly once flat on the picnic mat (FlapSpring exposes .p via hinge.p)
  for (const entry of Array.from(foldingOut)) {
    if (!entry.hinge.pending && entry.hinge.p <= 0.04) {
      entry.hinge.group.visible = false;
      foldingOut.delete(entry);
    }
  }

  // Advance Watch Story beat timeline on the harness clock
  tickWatchStory(dt);

  // Cheerful paper hop, glide & arm wave (rotation & gentle lift, never squash-stretch!)
  for (const entry of activeStage) {
    if (entry.glide) {
      entry.glide.t += dt;
      const u = Math.min(1, entry.glide.t / entry.glide.dur);
      const ease = u * u * (3 - 2 * u);
      entry.hinge.group.position.x = entry.glide.x0 + (entry.glide.x1 - entry.glide.x0) * ease;
      if (entry.kind === 'block') {
        entry.node.userData.prism.position.y = Math.sin(u * Math.PI) * 0.72;
      }
      if (u >= 1) entry.glide = null;
    }

    if (entry.kind !== 'block') continue;
    const prism = entry.node.userData.prism;
    const lArm = entry.node.userData.leftArm;
    const rArm = entry.node.userData.rightArm;
    if (entry.hopping) {
      entry.hopT += dt;
      if (entry.hopT < 0) continue;
      const u = entry.hopT / 0.65;
      if (u >= 1) {
        entry.hopping = false;
        entry.hopT = -1;
        if (!entry.glide) prism.position.y = 0;
        prism.rotation.z = 0;
      } else {
        const bounce = Math.sin(u * Math.PI);
        prism.position.y = bounce * 0.85;
        prism.rotation.z = Math.sin(u * Math.PI * 3) * 0.08 * (1 - u);
        if (lArm) lArm.rotation.z = 0.22 + bounce * 0.55;
        if (rArm) rArm.rotation.z = (entry.n === 5 ? 0.55 : 0.22) + bounce * 0.55;
      }
    } else if (!entry.glide) {
      const w = Math.sin(t * 2.1 + entry.n * 1.3) * 0.06;
      if (lArm) lArm.rotation.z = 0.22 + w;
      if (rArm) rArm.rotation.z = (entry.n === 5 ? 0.55 : 0.22) - w;
    }
  }
}

// ---- 7. Start Harness & Open the Pop-Up World ----
H.start();

// Pre-warm Blocks 1-5 & operators '+' / '-' so Story Pages 1-8 flip instantly
if (!flags.TEST) {
  [1, 2, 3, 4, 5].forEach((n) => getOrCreateBlock(n, 0));
  getOrCreateBlock(1, 1);
  getOrCreateBlock(2, 1);
  getOrCreateOperator('+');
  getOrCreateOperator('-');
}

// Unfold the meadow scenery cleanly on start
let bookOpen = true;
function foldMeadow(open) {
  bookOpen = open;
  const maxOrder = sceneryHinges.length ? Math.max(...sceneryHinges.map((h) => h.order)) : 0;
  for (const h of sceneryHinges) {
    const k = open ? h.order : maxOrder - h.order;
    H.fold(h, open, 0.08 + k * (open ? 0.055 : 0.03) + h.jit);
  }
  for (const entry of activeStage) {
    H.fold(entry.hinge, open, open ? 0.45 : 0.05);
  }
}

H.cue(0.12, () => {
  foldMeadow(true);
  if (!flags.TEST) {
    startWatchScene(0, { autoplay: true, speak: true, immediate: true });
  }
});

// ---- 8. Tap / Click 3D Number Blocks to Count Out Loud ----
const audio = new StoryAudio();
const soundHintBtn = document.getElementById('btn-sound-hint');

function syncSoundHint() {
  if (!soundHintBtn) return;
  const shouldShow = !audio.unlocked && !audio.muted && !flags.TEST && !new URLSearchParams(location.search).has('capture');
  soundHintBtn.hidden = !shouldShow;
}

function handleFirstAudioGesture(e) {
  if (audio.unlocked) return;
  const target = e?.target;
  const isOwnSpeakingBtn = target instanceof Element && Boolean(
    target.closest('button:not(#btn-sound-hint)')
  );
  audio.unlock({ playPending: !isOwnSpeakingBtn });
  syncSoundHint();
}

window.addEventListener('touchstart', handleFirstAudioGesture, { passive: true, capture: true });
window.addEventListener('pointerdown', handleFirstAudioGesture, { passive: true, capture: true });
window.addEventListener('click', handleFirstAudioGesture, { capture: true });
window.addEventListener('keydown', handleFirstAudioGesture, { capture: true });
soundHintBtn?.addEventListener('click', () => {
  audio.unlock();
  syncSoundHint();
  if (state.mode === 'watch' && !audio.pendingSpeech) {
    const b = WATCH_SCENES[state.watchScene]?.beats[state.watchBeat];
    if (b?.speak) audio.speak(b.speak);
  }
});
syncSoundHint();
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = null;

H.renderer.domElement.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});
H.renderer.domElement.addEventListener('pointerup', (e) => {
  if (!downPos || flags.TEST) return;
  const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  downPos = null;
  if (moved > 7) return;

  const rect = H.renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, H.camera);

  const targets = [];
  for (const entry of activeStage) {
    if (entry.kind === 'block' && entry.hinge.group.visible) targets.push(entry.node);
  }
  const hits = raycaster.intersectObjects(targets, true);
  if (!hits.length) return;

  const entry = hits[0].object.userData.stageEntry;
  if (!entry) return;
  onBlockTapped(entry);
});

function countOutLoudText(n) {
  const seq = [];
  for (let i = 1; i <= n; i++) seq.push(NUMBER_WORDS[i]);
  return `${seq.join(', ')}! I am ${NUMBER_WORDS[n]}!`;
}

function onBlockTapped(entry) {
  triggerBlockHop(entry);
  audio.chimeCount(entry.n);
  const x = entry.hinge.group.position.x;
  const z = entry.hinge.group.position.z;
  confetti.spawn([x, entry.node.userData.height * 0.7, z], { count: 14, speed: [0.8, 1.5], upBoost: 0.9 });

  // In Practice item 1 ("Find Number One"), tapping Block 1 solves it right away!
  if (state.mode === 'practice' && state.practiceIndex === 0 && !state.practiceSolved) {
    solvePracticeItem(1);
    return;
  }
  audio.speak(countOutLoudText(entry.n));
  setFeedback(`${NUMBER_WORDS[entry.n]}! (${Array.from({ length: entry.n }, (_, i) => i + 1).join(' · ')})`);
}

// ---- 9. Watch Story First -> Then Practice -> Play 1-10 UI Wiring ----
const ui = {
  shell: document.getElementById('ui-shell'),
  modeWatchBtn: document.getElementById('btn-mode-watch'),
  modePracticeBtn: document.getElementById('btn-mode-practice'),
  modePlayBtn: document.getElementById('btn-mode-play'),
  btnRead: document.getElementById('btn-read'),
  btnMute: document.getElementById('btn-mute'),
  btnFold: document.getElementById('btn-fold'),
  // Watch Story Panel
  watchPanel: document.getElementById('watch-panel'),
  watchBadge: document.getElementById('watch-badge'),
  watchEq: document.getElementById('watch-eq'),
  watchTitle: document.getElementById('watch-title'),
  watchText: document.getElementById('watch-text'),
  watchProgressBar: document.getElementById('watch-progress-bar'),
  watchBtnPlay: document.getElementById('watch-btn-play'),
  watchBtnReplay: document.getElementById('watch-btn-replay'),
  watchBtnPrev: document.getElementById('watch-btn-prev'),
  watchBtnNext: document.getElementById('watch-btn-next'),
  watchBtnPractice: document.getElementById('watch-btn-practice'),
  watchDots: document.getElementById('watch-dots'),
  // Practice Panel
  practicePanel: document.getElementById('practice-panel'),
  practiceBadge: document.getElementById('practice-badge'),
  practiceStars: document.getElementById('practice-stars'),
  practiceEq: document.getElementById('practice-eq'),
  practiceTitle: document.getElementById('practice-title'),
  practiceText: document.getElementById('practice-text'),
  practiceChoices: document.getElementById('practice-choices'),
  practiceFeedback: document.getElementById('practice-feedback'),
  practiceBtnPrev: document.getElementById('practice-btn-prev'),
  practiceBtnNext: document.getElementById('practice-btn-next'),
  practiceDots: document.getElementById('practice-dots'),
  // Play 1-10 Lab controls
  playPanel: document.getElementById('play-panel'),
  playTabMath: document.getElementById('play-tab-math'),
  playTabMeet: document.getElementById('play-tab-meet'),
  playMathBox: document.getElementById('play-math-box'),
  playMeetBox: document.getElementById('play-meet-box'),
  playAVal: document.getElementById('play-a-val'),
  playOpBtn: document.getElementById('play-op-btn'),
  playBVal: document.getElementById('play-b-val'),
  playEqText: document.getElementById('play-eq-text'),
  playChoices: document.getElementById('play-choices'),
  playFeedback: document.getElementById('play-feedback'),
  meetStrip: document.getElementById('meet-strip'),
  meetFeedback: document.getElementById('meet-feedback'),
};

if (flags.TEST || new URLSearchParams(location.search).has('capture')) {
  if (ui.shell) ui.shell.style.display = 'none';
}

const state = {
  mode: 'watch',          // 'watch' | 'practice' | 'play'
  // Watch Story animation state
  watchScene: 0,
  watchBeat: 0,
  watchElapsed: 0,
  watchPlaying: true,
  watchFinished: false,
  // Practice state
  practiceIndex: 0,
  practiceSolved: false,
  earnedStars: new Set(),
  // Play 1-10 state
  playSub: 'math',        // 'math' | 'meet'
  playA: 3,
  playOp: '+',
  playB: 2,
  playSolved: false,
  meetN: 6,
};

/** Render tactile counting dots inside a choice card (grouped cleanly in rows of up to 5). */
function renderDotsHtml(n, color) {
  let html = '<span class="dot-grid">';
  for (let i = 0; i < n; i++) {
    html += `<span class="count-dot" style="background:${color}"></span>`;
  }
  return html + '</span>';
}

function setFeedback(msg) {
  if (state.mode === 'watch' && ui.watchText) ui.watchText.textContent = msg;
  if (state.mode === 'practice' && ui.practiceFeedback) ui.practiceFeedback.textContent = msg;
  if (state.mode === 'play' && state.playSub === 'math' && ui.playFeedback) ui.playFeedback.textContent = msg;
  if (state.mode === 'play' && state.playSub === 'meet' && ui.meetFeedback) ui.meetFeedback.textContent = msg;
}

// ---- 9a. Watch Story Animated Sequencer ----
function renderWatchDots() {
  if (!ui.watchDots) return;
  ui.watchDots.innerHTML = WATCH_SCENES.map((s, i) =>
    `<button class="pip ${i === state.watchScene ? 'active' : ''}" data-scene="${i}" aria-label="Scene ${i + 1}"></button>`
  ).join('');
  ui.watchDots.querySelectorAll('.pip').forEach((btn) => {
    btn.addEventListener('click', () => startWatchScene(Number(btn.dataset.scene), { autoplay: true, speak: true }));
  });
}

function updateWatchControls() {
  if (!ui.watchBtnPlay) return;
  ui.watchBtnPlay.textContent = state.watchFinished ? 'Watch Again' : (state.watchPlaying ? 'Pause' : 'Play');
  ui.watchBtnPrev.disabled = state.watchScene === 0;
  ui.watchBtnNext.disabled = state.watchScene === WATCH_SCENES.length - 1;
  ui.watchBtnPractice.classList.toggle('highlight', state.watchFinished || state.watchScene === WATCH_SCENES.length - 1);
}

function runWatchBeat(sceneIdx, beatIdx, { speak = true, immediate = false } = {}) {
  const scene = WATCH_SCENES[sceneIdx];
  const beat = scene.beats[beatIdx];
  state.watchScene = sceneIdx;
  state.watchBeat = beatIdx;
  state.watchElapsed = 0;

  ui.watchBadge.textContent = scene.badge;
  ui.watchTitle.textContent = scene.title;
  ui.watchEq.textContent = beat.equation;
  ui.watchText.textContent = beat.text;
  renderWatchDots();
  updateWatchControls();

  if (beat.stage) {
    setStage(beat.stage, immediate);
  }
  if (beat.glideToCenter) {
    // Animate active blocks hopping inward to hug together before combining!
    for (const entry of activeStage) {
      if (entry.kind === 'block') {
        startBlockGlide(entry, entry.hinge.group.position.x * 0.16, beat.duration * 0.9);
      }
    }
  }
  if (beat.glideSplitRight) {
    // Animate the subtracted block hopping happily away toward the bunny/bird!
    const blocks = Array.from(activeStage).filter((e) => e.kind === 'block');
    if (blocks.length >= 2) {
      blocks.sort((a, b) => a.hinge.group.position.x - b.hinge.group.position.x);
      startBlockGlide(blocks[blocks.length - 1], blocks[blocks.length - 1].hinge.group.position.x + 2.2, beat.duration * 0.9);
    }
  }
  if (beat.paradeWave) {
    const blocks = Array.from(activeStage).filter((e) => e.kind === 'block').sort((a, b) => a.n - b.n);
    blocks.forEach((b, idx) => triggerBlockHop(b, 0.55 + idx * 0.34));
  } else if (beat.hopAll || beat.celebrate) {
    const delay = beat.stage ? 0.45 : 0.05;
    for (const entry of activeStage) {
      if (entry.kind === 'block') triggerBlockHop(entry, delay);
    }
  }

  if (beat.confettiAt) {
    confetti.spawn(beat.confettiAt, { count: beat.celebrate ? 30 : 14, speed: [1.0, 1.9], upBoost: 1.05 });
  }
  if (speak) {
    if (beat.celebrate) audio.chimeCelebrate();
    else if (beat.chime) audio.chimeCount(beat.chime);
    if (beat.speak) audio.speak(beat.speak);
  }
}

function startWatchScene(sceneIdx, { autoplay = true, speak = true, immediate = false } = {}) {
  const clamped = Math.max(0, Math.min(WATCH_SCENES.length - 1, sceneIdx));
  state.watchFinished = false;
  state.watchPlaying = autoplay;
  runWatchBeat(clamped, 0, { speak, immediate });
}

function tickWatchStory(dt) {
  if (state.mode !== 'watch' || !state.watchPlaying || state.watchFinished) return;
  const scene = WATCH_SCENES[state.watchScene];
  const beat = scene.beats[state.watchBeat];
  state.watchElapsed += dt;

  // Update slim paper progress ribbon across the 8 scenes
  if (ui.watchProgressBar) {
    const beatFrac = Math.min(1, state.watchElapsed / beat.duration);
    const sceneFrac = (state.watchBeat + beatFrac) / scene.beats.length;
    const totalPct = ((state.watchScene + sceneFrac) / WATCH_SCENES.length) * 100;
    ui.watchProgressBar.style.width = `${Math.min(100, totalPct).toFixed(1)}%`;
  }

  if (state.watchElapsed < beat.duration) return;

  // Advance to next beat in this scene, or next scene, or finish story and invite to Practice!
  if (state.watchBeat + 1 < scene.beats.length) {
    runWatchBeat(state.watchScene, state.watchBeat + 1, { speak: true });
  } else if (state.watchScene + 1 < WATCH_SCENES.length) {
    startWatchScene(state.watchScene + 1, { autoplay: true, speak: true });
  } else {
    state.watchPlaying = false;
    state.watchFinished = true;
    ui.watchText.textContent = 'Story complete! Now tap "Start Practice" to try the number puzzles!';
    updateWatchControls();
  }
}

// ---- 9b. Practice Mode with 7 Cut-Paper Star Rewards ----
function renderPracticeStars() {
  if (!ui.practiceStars) return;
  ui.practiceStars.innerHTML = PRACTICE_ITEMS.map((item, i) =>
    `<span class="star-pip ${state.earnedStars.has(i) ? 'earned' : ''}" title="Question ${i + 1}">★</span>`
  ).join('');
}

function renderPracticeItem(idx, { speak = true, immediate = false } = {}) {
  state.practiceIndex = Math.max(0, Math.min(PRACTICE_ITEMS.length - 1, idx));
  const item = PRACTICE_ITEMS[state.practiceIndex];
  state.practiceSolved = state.earnedStars.has(state.practiceIndex);

  ui.practiceBadge.textContent = item.badge;
  ui.practiceTitle.textContent = item.title;
  ui.practiceText.textContent = item.text;
  ui.practiceEq.textContent = state.practiceSolved ? item.solvedEquation : item.equation;
  ui.practiceFeedback.textContent = state.practiceSolved ? item.celebrationText : '';
  renderPracticeStars();

  ui.practiceDots.innerHTML = PRACTICE_ITEMS.map((_, i) =>
    `<button class="pip ${i === state.practiceIndex ? 'active' : ''}" data-p="${i}" aria-label="Practice ${i + 1}"></button>`
  ).join('');
  ui.practiceDots.querySelectorAll('.pip').forEach((btn) => {
    btn.addEventListener('click', () => renderPracticeItem(Number(btn.dataset.p)));
  });

  ui.practiceChoices.innerHTML = '';
  item.choices.forEach((num) => {
    const spec = BLOCK_SPECS[num];
    const col = num === 10 ? '#cc4b37' : spec.color;
    const btn = document.createElement('button');
    btn.className = `choice-card ${state.practiceSolved && num === item.answer ? 'correct' : ''}`;
    btn.innerHTML = `<span class="choice-num" style="color:${col}">${num}</span>${renderDotsHtml(num, col)}`;
    btn.addEventListener('click', () => handlePracticeChoice(num, btn));
    ui.practiceChoices.appendChild(btn);
  });

  ui.practiceBtnPrev.disabled = state.practiceIndex === 0;
  ui.practiceBtnNext.disabled = state.practiceIndex === PRACTICE_ITEMS.length - 1;
  ui.practiceBtnNext.classList.toggle('highlight', state.practiceSolved && state.practiceIndex < PRACTICE_ITEMS.length - 1);

  setStage(state.practiceSolved ? { actors: item.celebrationActors, props: item.celebrationProps } : item.stage, immediate);
  if (speak) audio.speak(item.speakText);
}

function handlePracticeChoice(num, btnEl) {
  const item = PRACTICE_ITEMS[state.practiceIndex];
  if (state.practiceSolved) {
    audio.chimeCount(item.answer);
    audio.speak(item.celebrationText);
    return;
  }
  if (num === item.answer) {
    solvePracticeItem(num, btnEl);
  } else {
    audio.chimeNudge();
    btnEl.classList.remove('nudge');
    void btnEl.offsetWidth;
    btnEl.classList.add('nudge');
    const hint = item.kind === 'sub'
      ? `Almost! Start with ${item.a} and take away ${item.b}. Let's count!`
      : `Almost! Tap the blocks on the mat to count them together!`;
    ui.practiceFeedback.textContent = hint;
    audio.speak(hint);
  }
}

function solvePracticeItem(num, btnEl = null) {
  const item = PRACTICE_ITEMS[state.practiceIndex];
  state.practiceSolved = true;
  state.earnedStars.add(state.practiceIndex);
  renderPracticeStars();

  if (btnEl) btnEl.classList.add('correct');
  ui.practiceChoices.querySelectorAll('.choice-card').forEach((el) => {
    if (Number(el.querySelector('.choice-num')?.textContent) === item.answer) el.classList.add('correct');
  });

  ui.practiceEq.textContent = item.solvedEquation;
  const allDone = state.earnedStars.size === PRACTICE_ITEMS.length;
  ui.practiceFeedback.textContent = allDone
    ? 'All 7 stars earned! Try Play 1–10 to build numbers up to Ten!'
    : item.celebrationText;
  ui.practiceBtnNext.classList.toggle('highlight', state.practiceIndex < PRACTICE_ITEMS.length - 1);

  setStage({ actors: item.celebrationActors, props: item.celebrationProps });
  audio.chimeCelebrate();
  confetti.spawn([0, 3.8, -3.2], { count: allDone ? 48 : 30, speed: [1.1, 2.1], upBoost: 1.15 });
  for (const entry of activeStage) {
    if (entry.kind === 'block') triggerBlockHop(entry, 0.42);
  }
  audio.speak(item.celebrationText);
}

// ---- 10. Play 1-10 Math Lab & Meet 1-10 ----
function clampPlayEquation() {
  if (state.playOp === '+') {
    if (state.playA > 5) state.playA = 5;
    if (state.playB > 5) state.playB = 5;
    if (state.playA + state.playB > 10) state.playB = Math.max(1, 10 - state.playA);
  } else {
    if (state.playA < 2) state.playA = 2;
    if (state.playB >= state.playA) state.playB = Math.max(1, state.playA - 1);
  }
}

function renderPlayMath({ speak = true } = {}) {
  clampPlayEquation();
  state.playSolved = false;
  const ans = state.playOp === '+' ? state.playA + state.playB : state.playA - state.playB;
  const opGlyph = state.playOp === '+' ? '+' : '−';

  ui.playAVal.textContent = String(state.playA);
  ui.playBVal.textContent = String(state.playB);
  ui.playOpBtn.textContent = opGlyph;
  ui.playEqText.textContent = `${state.playA} ${opGlyph} ${state.playB} = ?`;
  ui.playFeedback.textContent = 'Pick a number card to build the answer!';

  // Render 3 friendly cut-paper choices
  ui.playChoices.innerHTML = '';
  makeChoices(ans).forEach((num) => {
    const spec = BLOCK_SPECS[num];
    const col = num === 10 ? '#cc4b37' : spec.color;
    const btn = document.createElement('button');
    btn.className = 'choice-card';
    btn.innerHTML = `<span class="choice-num" style="color:${col}">${num}</span>${renderDotsHtml(num, col)}`;
    btn.addEventListener('click', () => {
      if (num === ans) {
        state.playSolved = true;
        btn.classList.add('correct');
        ui.playEqText.textContent = `${state.playA} ${opGlyph} ${state.playB} = ${ans}`;
        const wordOp = state.playOp === '+' ? 'plus' : 'minus';
        const msg = `Yes! ${NUMBER_WORDS[state.playA]} ${wordOp} ${NUMBER_WORDS[state.playB]} equals ${NUMBER_WORDS[ans]}!`;
        ui.playFeedback.textContent = msg;
        setStage({ actors: [{ n: ans, x: 0, z: -3.5, scale: ans === 7 ? 0.82 : 1 }], props: [{ kind: 'star', x: -4.4, z: -2.6, scale: 0.9 }, { kind: 'star', x: 4.4, z: -2.6, scale: 0.9 }] });
        audio.chimeCelebrate();
        confetti.spawn([0, 4.2, -3.5], { count: 32, speed: [1.1, 2.1], upBoost: 1.15 });
        audio.speak(msg);
      } else {
        audio.chimeNudge();
        btn.classList.remove('nudge'); void btn.offsetWidth; btn.classList.add('nudge');
        ui.playFeedback.textContent = 'Try another card, or tap the blocks to count!';
        audio.speak('Try another card! You can tap the blocks to count.');
      }
    });
    ui.playChoices.appendChild(btn);
  });

  // Position left & right blocks nicely spaced around the operator
  const leftW = BLOCK_SPECS[state.playA].cols * 1.4;
  const rightW = BLOCK_SPECS[state.playB].cols * 1.4;
  setStage({
    actors: [
      { n: state.playA, x: -(2.6 + leftW * 0.65), z: -3.4, scale: state.playA === 7 ? 0.82 : 1 },
      { n: state.playB, x: 2.6 + rightW * 0.65, z: -3.4, scale: state.playB === 7 ? 0.82 : 1 },
    ],
    operator: { sym: state.playOp, x: 0, z: -3.2 },
  });

  if (speak) {
    const wordOp = state.playOp === '+' ? 'plus' : 'minus';
    audio.speak(`What is ${NUMBER_WORDS[state.playA]} ${wordOp} ${NUMBER_WORDS[state.playB]}?`);
  }
}

function renderPlayMeet(n, { speak = true } = {}) {
  state.meetN = n;
  const spec = BLOCK_SPECS[n];
  ui.meetStrip.querySelectorAll('.num-chip').forEach((el) => {
    el.classList.toggle('active', Number(el.dataset.n) === n);
  });
  ui.playEqText.textContent = `${n} · ${NUMBER_WORDS[n]}`;
  ui.meetFeedback.textContent = `${NUMBER_WORDS[n]}! ${n} paper block${n > 1 ? 's' : ''}. Tap ${NUMBER_WORDS[n]} on the meadow to count!`;
  const sc = n === 7 ? 0.82 : 1;
  setStage({
    actors: [{ n, x: 0, z: -3.6, scale: sc }],
    props: [{ kind: 'star', x: -4.8, z: -2.5, scale: 0.85 }, { kind: 'apple', x: 4.8, z: -2.5, scale: 0.85 }],
  });
  if (speak) {
    audio.chimeCount(n);
    audio.speak(`Meet ${NUMBER_WORDS[n]}! ${countOutLoudText(n)}`);
  }
}

function switchMode(mode) {
  state.mode = mode;
  audio.cancelSpeech();
  ui.modeWatchBtn.classList.toggle('active', mode === 'watch');
  ui.modePracticeBtn.classList.toggle('active', mode === 'practice');
  ui.modePlayBtn.classList.toggle('active', mode === 'play');
  ui.watchPanel.hidden = mode !== 'watch';
  ui.practicePanel.hidden = mode !== 'practice';
  ui.playPanel.hidden = mode !== 'play';

  if (mode === 'watch') {
    startWatchScene(state.watchFinished ? 0 : state.watchScene, { autoplay: true, speak: true });
  } else {
    state.watchPlaying = false;
    if (mode === 'practice') {
      renderPracticeItem(state.practiceIndex, { speak: true });
    } else {
      switchPlaySub(state.playSub);
    }
  }
}

function switchPlaySub(sub) {
  state.playSub = sub;
  ui.playTabMath.classList.toggle('active', sub === 'math');
  ui.playTabMeet.classList.toggle('active', sub === 'meet');
  ui.playMathBox.hidden = sub !== 'math';
  ui.playMeetBox.hidden = sub !== 'meet';
  if (sub === 'math') renderPlayMath({ speak: false });
  else renderPlayMeet(state.meetN, { speak: true });
}

// Build Meet 1-10 number chips
if (ui.meetStrip) {
  for (let n = 1; n <= 10; n++) {
    const spec = BLOCK_SPECS[n];
    const btn = document.createElement('button');
    btn.className = 'num-chip';
    btn.dataset.n = String(n);
    btn.textContent = String(n);
    btn.style.setProperty('--chip-col', n === 10 ? '#cc4b37' : spec.color);
    btn.addEventListener('click', () => renderPlayMeet(n, { speak: true }));
    ui.meetStrip.appendChild(btn);
  }
}

// Hook up buttons
ui.modeWatchBtn?.addEventListener('click', () => switchMode('watch'));
ui.modePracticeBtn?.addEventListener('click', () => switchMode('practice'));
ui.modePlayBtn?.addEventListener('click', () => switchMode('play'));
ui.playTabMath?.addEventListener('click', () => switchPlaySub('math'));
ui.playTabMeet?.addEventListener('click', () => switchPlaySub('meet'));

// Watch Story buttons
ui.watchBtnPlay?.addEventListener('click', () => {
  if (state.watchFinished) {
    startWatchScene(0, { autoplay: true, speak: true });
  } else {
    state.watchPlaying = !state.watchPlaying;
    updateWatchControls();
    if (state.watchPlaying) {
      const b = WATCH_SCENES[state.watchScene].beats[state.watchBeat];
      if (b.speak) audio.speak(b.speak);
    } else {
      audio.cancelSpeech();
    }
  }
});
ui.watchBtnReplay?.addEventListener('click', () => startWatchScene(state.watchScene, { autoplay: true, speak: true }));
ui.watchBtnPrev?.addEventListener('click', () => startWatchScene(state.watchScene - 1, { autoplay: true, speak: true }));
ui.watchBtnNext?.addEventListener('click', () => startWatchScene(state.watchScene + 1, { autoplay: true, speak: true }));
ui.watchBtnPractice?.addEventListener('click', () => {
  state.practiceIndex = 0;
  switchMode('practice');
});

// Practice buttons
ui.practiceBtnPrev?.addEventListener('click', () => renderPracticeItem(state.practiceIndex - 1));
ui.practiceBtnNext?.addEventListener('click', () => renderPracticeItem(state.practiceIndex + 1));

ui.btnRead?.addEventListener('click', () => {
  if (state.mode === 'watch') {
    const b = WATCH_SCENES[state.watchScene].beats[state.watchBeat];
    audio.speak(b.speak || b.text);
  } else if (state.mode === 'practice') {
    const item = PRACTICE_ITEMS[state.practiceIndex];
    audio.speak(state.practiceSolved ? item.celebrationText : item.speakText);
  } else if (state.playSub === 'math') {
    const wordOp = state.playOp === '+' ? 'plus' : 'minus';
    audio.speak(`What is ${NUMBER_WORDS[state.playA]} ${wordOp} ${NUMBER_WORDS[state.playB]}?`);
  } else {
    audio.speak(countOutLoudText(state.meetN));
  }
});
ui.btnMute?.addEventListener('click', () => {
  audio.setMuted(!audio.muted);
  if (!audio.muted) audio.unlock();
  syncSoundHint();
  ui.btnMute.textContent = audio.muted ? 'Sound Off' : 'Sound On';
});
ui.btnFold?.addEventListener('click', () => {
  foldMeadow(!bookOpen);
  ui.btnFold.textContent = bookOpen ? 'Fold Book' : 'Open Book';
});

document.getElementById('play-a-dec')?.addEventListener('click', () => {
  state.playA = Math.max(state.playOp === '-' ? 2 : 1, state.playA - 1);
  renderPlayMath({ speak: false });
});
document.getElementById('play-a-inc')?.addEventListener('click', () => {
  state.playA = Math.min(state.playOp === '-' ? 10 : 5, state.playA + 1);
  renderPlayMath({ speak: false });
});
document.getElementById('play-b-dec')?.addEventListener('click', () => {
  state.playB = Math.max(1, state.playB - 1);
  renderPlayMath({ speak: false });
});
document.getElementById('play-b-inc')?.addEventListener('click', () => {
  const maxB = state.playOp === '-' ? Math.max(1, state.playA - 1) : Math.min(5, 10 - state.playA);
  state.playB = Math.min(maxB, state.playB + 1);
  renderPlayMath({ speak: false });
});
ui.playOpBtn?.addEventListener('click', () => {
  state.playOp = state.playOp === '+' ? '-' : '+';
  if (state.playOp === '-' && state.playA < 3) { state.playA = 5; state.playB = 2; }
  renderPlayMath({ speak: false });
});

// Expose debug & capture helpers cleanly
window.__storybook = {
  watchScene: (i) => { switchMode('watch'); startWatchScene(i, { autoplay: true, speak: false, immediate: true }); },
  goPractice: (i = 0) => { state.practiceIndex = i; switchMode('practice'); },
  solvePractice: () => solvePracticeItem(PRACTICE_ITEMS[state.practiceIndex].answer),
  openPlay: (a, op, b) => {
    state.playA = a; state.playOp = op; state.playB = b;
    switchMode('play'); switchPlaySub('math');
  },
  meetNumber: (n) => { switchMode('play'); switchPlaySub('meet'); renderPlayMeet(n, { speak: false }); },
  foldBook: (open) => foldMeadow(open),
};
