// scene.js — Number Meadow Picnic: a 3D handcrafted pop-up English storybook for 4-year-olds.
// Teaches number recognition (1-10) and basic addition & subtraction with folded-paper Number Blocks.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold, layeredCard, clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { FLAP_PRESETS } from 'papercraft/lib/paper-sound.js';
import { createHarness } from './harness.js?v=20261218-4';
import { UNIT, BLOCK_SPECS, createNumberBlock, createOperatorCard, createStoryProp, makeNumberlingCard } from './blocks.js?v=20261218-4';
import { NUMBER_GROUPS, ALL_LESSONS, NUMBER_WORDS, NUMBER_WORDS_ZH, UI_COPY, StoryAudio, makeChoices, getNumberSplits, cycleSplit, swipeStep, mergedPairLayout, splitMergeDelay, nextCustomPair } from './story.js?v=20261218-4';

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
    haze: '#efe7d2',
    hazeStart: 12,
    hazeEnd: 52,
    hazeAmount: 0.46,
    focusBand: 0.22,
    ramp: 0.18,
    maxBlur: 20,
    farGain: 1.75,
    nearGain: 0.9,
    depthWeight: 0.95,
    greenDesat: 0.26,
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
    const h = H.popup(cPts, cloudPaint, { x: cx, z: cz, yaw: 0, sway: 0 });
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
  const sunH = H.popup(sunPts, sunPaint, { x: 19, z: -46, yaw: -0.08, sway: 0 });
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
    sceneryHinges.push(H.popup(null, null, { node, height: w * 0.44, x, z, yaw, scale, sway: 0 }));
  }

  // Keep the central picnic stage completely clear for the Number Blocks
  const inClearing = (x, z) => x > -11.4 && x < 11.4 && z > -8.6 && z < 2.8;
  const nearPath = (x, z) => Math.abs(x - pathX(z)) < 2.2;
  const nearCottage = (x, z) => Math.hypot(x + 15.5, z + 14.5) < 5.0 || Math.hypot(x - 16.0, z + 15.0) < 5.0;

  // Sparse trees framing only the far edges & distant backdrop so center stays calm and focused on the blocks
  const treeSpots = [
    [-19, -11], [-15.5, -8.5], [-21.5, -2], [-18, 4], [-14, -22],
    [15.5, -8.5], [20, -11], [20, -1.5], [17.5, 4.5], [14.5, -22],
    [-25, -17], [25, -17], [-10, -26], [10, -26],
  ];
  treeSpots.forEach(([tx, tz], idx) => {
    const isPine = idx % 4 === 3;
    const spec = isPine ? pineSpec : treeSpecs[idx % treeSpecs.length];
    sceneryHinges.push(
      H.popup(spec.pts, null, {
        x: tx + (rnd() - 0.5) * 1.2,
        z: tz + (rnd() - 0.5) * 1.2,
        cross: true,
        scale: between(0.84, 1.08),
        sway: 0,
        materials: spec.mat,
      }),
    );
  });

  // Minimal outer-perimeter greenery (center behind picnic mat kept clean & uncluttered so blocks stand out)
  const clusterSpots = [
    [-15.0, -3.5], [-14.0, -11.5],
    [14.2, -11.0], [15.0, -3.0],
    [-16.0, 4.2], [15.5, 4.0],
  ];
  clusterSpots.forEach(([cx, cz], ci) => {
    const members = clusterLayout(cx, cz, { n: 3, size: 4.2, seed: 300 + ci * 17 });
    members.forEach((m, mi) => {
      if (inClearing(m.x, m.z) || nearPath(m.x, m.z) || nearCottage(m.x, m.z)) return;
      if (mi === 0) {
        addBush(m.x, m.z, between(0.8, 1.0), m.yaw);
      } else if (mi === 1) {
        sceneryHinges.push(H.popup(flowerPts, null, { x: m.x, z: m.z, yaw: m.yaw, scale: between(0.75, 0.98), sway: 0, materials: flowerMats[(ci + mi) % 2] }));
        flowerAnchors.push([m.x, m.z]);
      } else {
        sceneryHinges.push(H.popup(tuftPts, null, { x: m.x, z: m.z, yaw: m.yaw, scale: between(0.8, 1.05), sway: 0, materials: tuftMat }));
      }
    });
  });

  // Foreground blurred framing tucked at outer corners so center eye-level view stays 100% open
  const fgSpots = [
    [-17.5, 6.8, 1.05], [17.8, 6.8, 1.05],
  ];
  fgSpots.forEach(([fx, fz, sc], i) => {
    addBush(fx, fz, sc, i % 2 ? 0.12 : -0.12);
    sceneryHinges.push(H.popup(flowerPts, null, { x: fx + (i % 2 === 0 ? 2.4 : -2.4), z: fz + 0.6, scale: sc * 0.9, sway: 0, materials: flowerMats[i % 2] }));
  });
}

// ---- 5. Calm Static Scenery (floating petals, butterflies, smoke, cloud shadows & confetti removed for clean focus) ----
const confetti = { spawn() {} };

H.onStep((t, dt) => {
  updateStageAnimations(t, dt);
});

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

const badgePool = new Map();     // key `${n}` -> { hinge, node, n }
function getOrCreateWholeBadge(n) {
  if (badgePool.has(n)) return badgePool.get(n);
  const node = makeNumberlingCard(n, H.paper, 2700 + n * 43);
  node.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  const h = H.popup(null, null, { node, height: 1.4, x: 0, z: -3.4, yaw: 0, level: true, effects: 1 });
  h.group.visible = false;
  h.set(0);
  const entry = { key: `badge:${n}`, kind: 'badge', n, hinge: h, node, hopT: -1 };
  badgePool.set(n, entry);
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
function setStage({ actors = [], operator = null, props = [] }, immediate = false, { upright = false } = {}) {
  // Reused actors must never retain light, height, tilt or merge overrides from a previous page.
  for (const old of activeStage) {
    old.glide = null;
    old.popAnim = null;
    old.armTuck = null;
    old.rideEntry = null;
    if (old.kind !== 'block') continue;
    old.node.userData.lightCells(0);
    old.node.userData.prism.position.y = 0;
    old.node.userData.prism.rotation.z = 0;
    if (old.node.userData.leftArm) {
      old.node.userData.leftArm.visible = true;
      old.node.userData.leftArm.scale.setScalar(1);
    }
    if (old.node.userData.rightArm) {
      old.node.userData.rightArm.visible = true;
      old.node.userData.rightArm.scale.setScalar(1);
    }
    if (old.node.userData.numCard) {
      old.node.userData.numCard.visible = true;
      old.node.userData.numCard.scale.setScalar(1);
    }
    old.hopping = false;
  }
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
    if (p.kind === 'star') continue;
    const slot = propSlots.get(p.kind) || 0;
    propSlots.set(p.kind, slot + 1);
    const entry = getOrCreateProp(p.kind, slot);
    nextEntries.push({ entry, x: p.x, z: p.z, yaw: p.yaw ?? (p.x * -0.03), scale: p.scale ?? 1 });
  }

  const nextSet = new Set(nextEntries.map((item) => item.entry));

  // Fold out pieces leaving the stage (instant hide on immediate mode/group switch to prevent ghost overlap)
  let outDelay = 0;
  for (const old of activeStage) {
    if (!nextSet.has(old)) {
      if (immediate) {
        old.hinge.reset(0);
        old.hinge.group.visible = false;
        foldingOut.delete(old);
      } else {
        foldingOut.add(old);
        H.fold(old.hinge, false, outDelay);
        outDelay += 0.04;
      }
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
    if (entry.kind === 'block') {
      if (entry.node.userData.leftArm) {
        entry.node.userData.leftArm.visible = true;
        entry.node.userData.leftArm.scale.setScalar(1);
      }
      if (entry.node.userData.rightArm) {
        entry.node.userData.rightArm.visible = true;
        entry.node.userData.rightArm.scale.setScalar(1);
      }
      if (entry.node.userData.numCard) {
        entry.node.userData.numCard.visible = true;
        entry.node.userData.numCard.scale.setScalar(1);
      }
    }
    entry.baseX = x;
    entry.baseZ = z;
    entry.glide = null;
    entry.popAnim = null;
    entry.armTuck = null;
    entry.rideEntry = null;
    if (upright) entry.hinge.reset(bookOpen ? 1 : 0);
    else H.fold(entry.hinge, bookOpen, baseDelay + i * 0.09);
    activeStage.add(entry);
  });
}

function triggerBlockHop(entry, delay = 0, counting = false) {
  if (!entry || entry.kind !== 'block') return;
  entry.counting = counting;
  entry.hopT = -delay;
  entry.hopping = true;
}

/** Smooth horizontal hop-glide along the picnic mat for combine/split animations. */
function startBlockGlide(entry, targetX, duration = 0.58, { targetYaw = null, arc = 0.24, fadeNumCard = false, onDone = null } = {}) {
  if (!entry) return;
  entry.glide = {
    x0: entry.hinge.group.position.x,
    x1: targetX,
    yaw0: entry.hinge.group.rotation.y,
    yaw1: targetYaw ?? entry.hinge.group.rotation.y,
    arc,
    fadeNumCard,
    onDone,
    t: 0,
    dur: duration,
  };
}

/** Smoothly shrink an inner arm before blocks slide flush together. */
function startArmTuck(entry, side, duration = 0.2) {
  if (!entry || entry.kind !== 'block') return;
  const arm = side === 'left' ? entry.node.userData.leftArm : entry.node.userData.rightArm;
  if (!arm || !arm.visible) return;
  entry.armTuck = { side, t: 0, dur: duration };
}

/** Springy scale-in pop for freshly merged badges & transformed answer blocks. */
function startPopScale(entry, targetScale, duration = 0.3, { fromScale = 0.04, overshoot = 1.12 } = {}) {
  if (!entry) return;
  entry.node.scale.setScalar(Math.max(0.001, targetScale * fromScale));
  entry.popAnim = { targetScale, fromScale, overshoot, t: 0, dur: duration };
}

function updateStageAnimations(t, dt) {
  // Hide folded-down pieces cleanly once flat on the picnic mat (FlapSpring exposes .p via hinge.p)
  for (const entry of Array.from(foldingOut)) {
    if (!entry.hinge.pending && entry.hinge.p <= 0.04) {
      entry.hinge.group.visible = false;
      foldingOut.delete(entry);
    }
  }

  // Cheerful paper tuck, glide, pop & arm wave (rotation & gentle lift, never body squash-stretch!)
  for (const entry of activeStage) {
    if (entry.armTuck) {
      entry.armTuck.t += dt;
      const u = Math.min(1, entry.armTuck.t / entry.armTuck.dur);
      const arm = entry.armTuck.side === 'left' ? entry.node.userData.leftArm : entry.node.userData.rightArm;
      if (arm) {
        arm.scale.setScalar(Math.max(0.001, 1 - u * u));
        if (u >= 1) arm.visible = false;
      }
      if (u >= 1) entry.armTuck = null;
    }

    if (entry.glide) {
      entry.glide.t += dt;
      const u = Math.min(1, entry.glide.t / entry.glide.dur);
      const ease = u * u * (3 - 2 * u);
      entry.hinge.group.position.x = entry.glide.x0 + (entry.glide.x1 - entry.glide.x0) * ease;
      entry.hinge.group.rotation.y = entry.glide.yaw0 + (entry.glide.yaw1 - entry.glide.yaw0) * ease;
      if (entry.kind === 'block') {
        entry.node.userData.prism.position.y = Math.sin(u * Math.PI) * entry.glide.arc;
        if (entry.glide.fadeNumCard && entry.node.userData.numCard && u > 0.68) {
          const k = Math.max(0.001, 1 - (u - 0.68) / 0.32);
          entry.node.userData.numCard.scale.setScalar(k);
        }
      }
      if (u >= 1) {
        entry.hinge.group.position.x = entry.glide.x1;
        entry.hinge.group.rotation.y = entry.glide.yaw1;
        if (entry.kind === 'block') entry.node.userData.prism.position.y = 0;
        const done = entry.glide.onDone;
        entry.glide = null;
        done?.();
      }
    }

    if (entry.popAnim) {
      entry.popAnim.t += dt;
      const u = Math.min(1, entry.popAnim.t / entry.popAnim.dur);
      const { targetScale, fromScale, overshoot } = entry.popAnim;
      let s;
      if (u < 0.65) {
        const k = 1 - Math.pow(1 - u / 0.65, 3);
        s = fromScale + (overshoot - fromScale) * k;
      } else {
        const k = (u - 0.65) / 0.35;
        const ease = k * k * (3 - 2 * k);
        s = overshoot + (1 - overshoot) * ease;
      }
      entry.node.scale.setScalar(Math.max(0.001, targetScale * s));
      if (u >= 1) {
        entry.node.scale.setScalar(targetScale);
        entry.popAnim = null;
      }
    }

    if (entry.kind === 'badge' && entry.rideEntry) {
      entry.hinge.group.position.y =
        entry.baseY + entry.rideEntry.node.userData.prism.position.y * entry.rideScale;
    }

    if (entry.kind !== 'block') continue;
    entry.node.userData.updateLights(dt);
    const prism = entry.node.userData.prism;
    const lArm = entry.node.userData.leftArm;
    const rArm = entry.node.userData.rightArm;
    if (entry.hopping) {
      entry.hopT += dt;
      if (entry.hopT < 0) continue;
      const u = entry.hopT / (entry.counting ? 0.38 : 0.65);
      if (u >= 1) {
        entry.hopping = false;
        entry.hopT = -1;
        if (!entry.glide) prism.position.y = 0;
        prism.rotation.z = 0;
      } else {
        const bounce = Math.sin(u * Math.PI);
        prism.position.y = bounce * (entry.counting ? 0.34 : 0.85);
        prism.rotation.z = Math.sin(u * Math.PI * 3) * (entry.counting ? 0.025 : 0.08) * (1 - u);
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
  if (!open) {
    audio.cancelSpeech();
    clearAutoNext();
    clearMeetMerge();
  }
  ui.meetNav.hidden = !open || state.mode !== 'meet';
  const maxOrder = sceneryHinges.length ? Math.max(...sceneryHinges.map((h) => h.order)) : 0;
  for (const h of sceneryHinges) {
    const k = open ? h.order : maxOrder - h.order;
    H.fold(h, open, 0.08 + k * (open ? 0.055 : 0.03) + h.jit);
  }
  for (const entry of activeStage) {
    if (!open && entry.kind === 'block') entry.node.userData.lightCells(0);
    H.fold(entry.hinge, open, open ? 0.45 : 0.05);
  }
}

H.cue(0.12, () => {
  if (!bookOpen) return;
  foldMeadow(true);
  if (!flags.TEST && state.mode === 'meet' && !activeStage.size) {
    renderMeet(state.meetN, { speak: true, immediate: true });
  }
});

// ---- 8. Tap / Click 3D Number Blocks & Bilingual State ----
function getInitialLang() {
  try {
    const saved = localStorage.getItem('number_meadow_lang');
    if (saved === 'zh' || saved === 'en') return saved;
  } catch {
    // ignore
  }
  return 'en';
}

const initialLang = getInitialLang();
const audio = new StoryAudio(initialLang);

const state = {
  lang: initialLang,      // 'en' | 'zh'
  mode: 'meet',           // 'meet' | 'practice'
  meetN: 1,
  meetSplit: null,        // null (whole) | [a, b] (split combination a + b = meetN)
  meetMerged: false,
  meetMergeTimer: null,
  meetBadgeTimer: null,
  meetMergeRun: null,
  // Practice sub-mode: 'quiz' (1-10 shape-matched) | 'custom' (Add & Subtract)
  practiceSub: 'quiz',
  practiceIndex: 0,
  practiceSolved: false,
  practiceTopicsOpen: false,
  solvedIds: new Set(),
  autoNextTimer: null,
  practiceTransformTimer: null,
  practiceTransformRun: null,
  // Custom Add & Subtract inside Practice
  customA: 3,
  customOp: '+',
  customB: 2,
  customSolved: false,
};

function t() {
  return UI_COPY[state.lang] || UI_COPY.en;
}
function loc(obj) {
  if (obj == null) return '';
  if (typeof obj === 'string') return obj;
  return obj[state.lang] ?? obj.en ?? '';
}
function numWord(n) {
  return state.lang === 'zh' ? NUMBER_WORDS_ZH[n] : NUMBER_WORDS[n];
}

function clearPracticeTransform() {
  clearTimeout(state.practiceTransformTimer);
  state.practiceTransformTimer = null;
  state.practiceTransformRun = null;
}

function clearAutoNext() {
  clearPracticeTransform();
  if (state.autoNextTimer) {
    clearTimeout(state.autoNextTimer);
    state.autoNextTimer = null;
  }
}

function clearMeetMerge() {
  clearTimeout(state.meetMergeTimer);
  clearTimeout(state.meetBadgeTimer);
  state.meetMergeTimer = null;
  state.meetBadgeTimer = null;
  state.meetMergeRun = null;
  state.meetMerged = false;
}

function blockScale(n) {
  if (n === 7) return 0.76;
  if (n === 10) return 0.86;
  if (n === 8 || n === 5) return 0.92;
  return 1;
}

// ---- 9. Minimal Dynamic Island UI Wiring ----
const ui = {
  shell: document.getElementById('ui-shell'),
  btnLang: document.getElementById('btn-lang'),
  btnFold: document.getElementById('btn-fold'),
  modeMeetBtn: document.getElementById('btn-mode-meet'),
  modePracticeBtn: document.getElementById('btn-mode-practice'),
  btnMute: document.getElementById('btn-mute'),
  iconSoundOn: document.getElementById('icon-sound-on'),
  iconSoundOff: document.getElementById('icon-sound-off'),
  btnTapRead: document.getElementById('btn-tap-read'),
  tapReadLabel: document.getElementById('tap-read-label'),
  // Meet 1-10 Panel
  meetPanel: document.getElementById('meet-panel'),
  meetNav: document.getElementById('meet-nav'),
  meetCycle: document.getElementById('meet-cycle'),
  meetTitle: document.getElementById('meet-title'),
  meetEq: document.getElementById('meet-eq'),
  meetSplits: document.getElementById('meet-splits'),
  meetCatStrip: document.getElementById('meet-cat-strip'),
  meetBtnPrev: document.getElementById('meet-btn-prev'),
  meetBtnNext: document.getElementById('meet-btn-next'),
  // Practice Panel (Quiz + Add & Subtract)
  practicePanel: document.getElementById('practice-panel'),
  practiceTabQuiz: document.getElementById('practice-tab-quiz'),
  practiceTabCustom: document.getElementById('practice-tab-custom'),
  practiceEq: document.getElementById('practice-eq'),
  practiceQuizBox: document.getElementById('practice-quiz-box'),
  practiceCustomBox: document.getElementById('practice-custom-box'),
  practiceTopicDrawer: document.getElementById('practice-topic-drawer'),
  btnPracticeTopics: document.getElementById('btn-practice-topics'),
  practiceCatStrip: document.getElementById('practice-cat-strip'),
  practiceOpTag: document.getElementById('practice-op-tag'),
  practiceChoices: document.getElementById('practice-choices'),
  practiceBtnPrev: document.getElementById('practice-btn-prev'),
  practiceBtnNext: document.getElementById('practice-btn-next'),
  practiceDots: document.getElementById('practice-dots'),
  // Custom Add & Subtract controls inside Practice
  customADec: document.getElementById('custom-a-dec'),
  customAVal: document.getElementById('custom-a-val'),
  customAInc: document.getElementById('custom-a-inc'),
  customOpBtn: document.getElementById('custom-op-btn'),
  customBDec: document.getElementById('custom-b-dec'),
  customBVal: document.getElementById('custom-b-val'),
  customBInc: document.getElementById('custom-b-inc'),
  customBtnNext: document.getElementById('custom-btn-next'),
  customChoices: document.getElementById('custom-choices'),
};

if (flags.TEST || new URLSearchParams(location.search).has('capture')) {
  if (ui.shell) ui.shell.style.display = 'none';
}

function syncTapReadPill() {
  if (!ui.btnTapRead) return;
  if (ui.tapReadLabel) ui.tapReadLabel.textContent = t().tapToRead;
  ui.btnTapRead.classList.toggle('needs-unlock', !audio.unlocked && !audio.muted);
}

function handleFirstAudioGesture(e) {
  if (audio.unlocked) return;
  const target = e?.target;
  const isOwnSpeakingBtn = target instanceof Element && Boolean(
    target.closest('button')
  );
  audio.unlock({ playPending: !isOwnSpeakingBtn });
  syncTapReadPill();
}

window.addEventListener('touchstart', handleFirstAudioGesture, { passive: true, capture: true });
window.addEventListener('pointerdown', handleFirstAudioGesture, { passive: true, capture: true });
window.addEventListener('click', handleFirstAudioGesture, { capture: true });
window.addEventListener('keydown', handleFirstAudioGesture, { capture: true });

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const wholeTapBounds = new THREE.Box3();
const canvas = H.renderer.domElement;
const canTurn = () => !flags.TEST && bookOpen && state.mode === 'meet';
// A page turn must not also orbit the scene. Shift-drag still looks around.
H.allowCameraDrag = (event) => !canTurn() || event.shiftKey;

function turnPage(direction) {
  const n = state.meetN + direction;
  if (canTurn() && n >= 1 && n <= 10) renderMeet(n);
}

function nextCombination(direction = 1) {
  if (!canTurn()) return;
  const n = state.meetN;
  renderMeet(n, { split: cycleSplit(n, state.meetSplit, direction) });
}

// Use one path for touch, pen and mouse. A drag that returns to its start
// is not a tap; a second finger or pointer cancellation aborts the gesture.
function bindGesture(element, swipe, tap) {
  let down = null;
  let suppressClick = false;
  element.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary) { down = null; return; }
    if (e.button !== 0 || e.shiftKey || flags.TEST || !bookOpen) return;
    suppressClick = false;
    down = { x: e.clientX, y: e.clientY, id: e.pointerId, mode: state.mode, moved: false };
    element.setPointerCapture(e.pointerId);
  });
  const cancel = () => { down = null; };
  element.addEventListener('pointercancel', cancel);
  element.addEventListener('lostpointercapture', cancel);
  element.addEventListener('pointermove', (e) => {
    if (down?.id !== e.pointerId) return;
    down.moved ||= Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8;
  });
  element.addEventListener('pointerup', (e) => {
    if (down?.id !== e.pointerId) return;
    const { x, y, mode, moved } = down;
    down = null;
    const dx = e.clientX - x, dy = e.clientY - y;
    suppressClick = moved || Math.hypot(dx, dy) > 8 || state.mode !== mode || !bookOpen;
    if (state.mode !== mode || !bookOpen) return;
    const direction = swipeStep(dx, dy, element.clientWidth);
    if (direction && canTurn()) swipe(direction);
    else if (!suppressClick) tap?.(e);
  });
  if (!tap) {
    // Native button clicks also cover keyboard and assistive activation.
    element.addEventListener('click', (e) => {
      if (!suppressClick || e.detail === 0) swipe(1);
      suppressClick = false;
    });
  }
}

bindGesture(ui.meetCycle, nextCombination);
bindGesture(canvas, turnPage, (e) => {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, H.camera);

  const targets = [];
  for (const entry of activeStage) {
    if (entry.kind === 'block' && entry.hinge.group.visible) targets.push(entry.node);
  }
  const hit = raycaster.intersectObjects(targets, true)[0];
  if (canTurn()) {
    // Keep the original number's badge tappable after it folds away, even
    // while hopping or with a tilted camera. Do not raycast the folded mesh.
    const original = blockPool.get(`${state.meetN}#0`);
    if (original) {
      const { width, height } = original.node.userData;
      const scale = original.node.scale.x;
      const half = width * scale / 2 + 0.4;
      wholeTapBounds.min.set(-half, -0.1, -0.7);
      wholeTapBounds.max.set(half, height * scale + 0.5, 0.7);
      wholeTapBounds.translate(original.hinge.group.position);
    }
    if (hit || (original && raycaster.ray.intersectsBox(wholeTapBounds))) nextCombination();
    return;
  }
  if (hit) {
    const entry = hit.object.userData.stageEntry;
    triggerBlockHop(entry);
    audio.chimeDing();
    audio.speak(numWord(entry.n));
  }
});

function playMeetCount({ delay = 0, speak = true } = {}) {
  const entry = activeStage.values().next().value;
  if (!canTurn() || state.meetSplit || entry?.kind !== 'block') return;
  entry.node.userData.lightCells(0);
  audio.playCount(entry.n, (i) => {
    entry.node.userData.lightCells(i);
    triggerBlockHop(entry, 0, true);
  }, { delay, speak });
}

function readCurrentStage() {
  audio.unlock({ playPending: false });
  syncTapReadPill();
  if (state.mode === 'meet') {
    if (state.meetSplit) {
      renderMeet(state.meetN, { split: state.meetSplit, speak: true, immediate: true });
    } else {
      playMeetCount();
    }
  } else if (state.practiceSub === 'quiz') {
    const item = ALL_LESSONS[state.practiceIndex];
    audio.chimeDing();
    audio.speak(state.practiceSolved ? loc(item.solvedSpeak) : loc(item.askSpeak));
  } else {
    const ans = state.customOp === '+' ? state.customA + state.customB : state.customA - state.customB;
    audio.chimeDing();
    audio.speak(
      state.customSolved
        ? t().playCorrect(state.customA, state.customOp, state.customB, ans)
        : t().playAsk(state.customA, state.customOp, state.customB)
    );
  }
}

ui.btnTapRead?.addEventListener('click', readCurrentStage);

function buildCatStrip(container, onPick) {
  if (!container) return;
  container.innerHTML = '';
  for (let n = 1; n <= 10; n++) {
    const spec = BLOCK_SPECS[n];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-num';
    btn.dataset.num = String(n);
    btn.textContent = String(n);
    btn.style.setProperty('--chip-col', n === 10 ? '#cc4b37' : spec.color);
    btn.addEventListener('click', () => onPick(n));
    container.appendChild(btn);
  }
}

buildCatStrip(ui.meetCatStrip, (num) => {
  if (num === state.meetN) nextCombination();
  else renderMeet(num);
});
ui.meetTitle.addEventListener('click', () => nextCombination());
buildCatStrip(ui.practiceCatStrip, (num) => {
  clearAutoNext();
  setPracticeTopicsOpen(false);
  renderPracticeItem((num - 1) * 4, { speak: true, immediate: true });
});

function setPracticeTopicsOpen(open) {
  state.practiceTopicsOpen = Boolean(open);
  if (ui.practiceTopicDrawer) ui.practiceTopicDrawer.hidden = !state.practiceTopicsOpen;
  if (ui.btnPracticeTopics) {
    ui.btnPracticeTopics.classList.toggle('open', state.practiceTopicsOpen);
    ui.btnPracticeTopics.setAttribute('aria-expanded', String(state.practiceTopicsOpen));
    ui.btnPracticeTopics.textContent = `${t().pickTopic} ${state.practiceTopicsOpen ? '▴' : '▾'}`;
  }
}

ui.btnPracticeTopics?.addEventListener('click', () => {
  setPracticeTopicsOpen(!state.practiceTopicsOpen);
});

function syncCatStrip(container, activeNum, showSolved = false) {
  if (!container) return;
  container.querySelectorAll('.cat-num').forEach((btn) => {
    const n = Number(btn.dataset.num);
    btn.classList.toggle('active', n === activeNum);
    if (!showSolved) btn.setAttribute('aria-pressed', String(n === activeNum));
    if (showSolved) {
      const grp = NUMBER_GROUPS[n - 1];
      const allSolved = grp.lessons.every((ls) => state.solvedIds.has(ls.id));
      btn.classList.toggle('done', allSolved);
    }
  });
}

function updateOpTag(el, kind) {
  if (!el) return;
  el.textContent = kind === 'add' ? t().addTag : t().subTag;
  el.classList.toggle('is-add', kind === 'add');
  el.classList.toggle('is-sub', kind === 'sub');
}

function syncSoundIcons() {
  if (ui.btnMute) {
    ui.btnMute.classList.toggle('is-muted', audio.muted);
    ui.btnMute.setAttribute('aria-pressed', String(audio.muted));
    ui.btnMute.setAttribute('aria-label', t().soundToggleAria);
  }
}

function applyStaticCopy() {
  const c = t();
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
  document.title = c.pageTitle;
  if (ui.btnLang) {
    ui.btnLang.textContent = c.langSwitch;
    ui.btnLang.setAttribute('aria-label', c.langAria);
  }
  if (ui.btnFold) {
    ui.btnFold.textContent = bookOpen ? c.foldBook : c.openBook;
    ui.btnFold.classList.toggle('is-open-cta', !bookOpen);
  }
  ui.meetBtnPrev.setAttribute('aria-label', c.previousNumber);
  ui.meetBtnNext.setAttribute('aria-label', c.nextNumber);
  ui.meetSplits.setAttribute('aria-label', c.splitLabel);
  if (ui.modeMeetBtn) ui.modeMeetBtn.textContent = c.modeMeet;
  if (ui.modePracticeBtn) ui.modePracticeBtn.textContent = c.modePractice;
  if (ui.practiceTabQuiz) ui.practiceTabQuiz.textContent = c.practiceTabQuiz;
  if (ui.practiceTabCustom) ui.practiceTabCustom.textContent = c.practiceTabCustom;
  if (ui.practiceBtnNext) ui.practiceBtnNext.textContent = `${c.next} ›`;
  if (ui.customBtnNext) ui.customBtnNext.textContent = `${c.next} ›`;
  setPracticeTopicsOpen(state.practiceTopicsOpen);
  syncSoundIcons();
  syncTapReadPill();
}

function setLang(lang, { speakNow = false } = {}) {
  const next = lang === 'zh' ? 'zh' : 'en';
  state.lang = next;
  try {
    localStorage.setItem('number_meadow_lang', next);
  } catch {
    // ignore
  }
  clearMeetMerge();
  audio.setLang(next);
  applyStaticCopy();

  if (state.mode === 'meet') {
    syncMeetLabels();
    if (speakNow && bookOpen) readCurrentStage();
  } else if (state.practiceSub === 'quiz') {
    const lesson = ALL_LESSONS[state.practiceIndex];
    updateOpTag(ui.practiceOpTag, lesson.kind);
    if (speakNow) {
      audio.speak(state.practiceSolved ? loc(lesson.solvedSpeak) : loc(lesson.askSpeak));
    }
  } else if (speakNow) {
    const ans = state.customOp === '+' ? state.customA + state.customB : state.customA - state.customB;
    audio.speak(
      state.customSolved
        ? t().playCorrect(state.customA, state.customOp, state.customB, ans)
        : t().playAsk(state.customA, state.customOp, state.customB)
    );
  }
}

ui.btnLang?.addEventListener('click', () => {
  audio.unlock({ playPending: false });
  setLang(state.lang === 'en' ? 'zh' : 'en', { speakNow: true });
});

applyStaticCopy();

function choiceColor(num) {
  if (num === 0) return '#7a6c5d';
  if (num === 10) return '#cc4b37';
  return BLOCK_SPECS[num]?.color ?? BLOCK_SPECS[num - 10]?.color ?? '#cc4b37';
}

function renderDotsHtml(n, color) {
  if (n <= 0) return '<span class="dot-grid"></span>';
  if (n <= 10) {
    let html = '<span class="dot-grid">';
    for (let i = 0; i < n; i++) {
      html += `<span class="count-dot" style="background:${color}"></span>`;
    }
    return html + '</span>';
  }
  let html = '<span class="dot-grid is-teen">';
  for (let i = 0; i < 10; i++) {
    html += '<span class="count-dot" style="background:#cc4b37"></span>';
  }
  for (let i = 10; i < n; i++) {
    html += `<span class="count-dot" style="background:${color}"></span>`;
  }
  return html + '</span>';
}

// ---- 9a. Meet 1-10 Mode (Whole block + all possible a + b split/morph combinations) ----
function syncMeetLabels() {
  const n = state.meetN;
  const split = state.meetSplit;
  const c = t();
  ui.meetTitle.textContent = `${n} · ${numWord(n)}`;
  ui.meetEq.textContent = split ? `${split[0]} + ${split[1]} = ${n}` :
    n === 1 ? c.countOne : c.makeNumber(n);
  ui.meetCycle.classList.toggle('is-one', n === 1);
  ui.meetCycle.classList.toggle('is-sum', Boolean(split));
  const next = cycleSplit(n, split);
  const action = n === 1 ? c.countOne : next ? `${c.nextSum}: ${next[0]} + ${next[1]} = ${n}` : c.wholeNumber(n);
  ui.meetCycle.setAttribute('aria-label', split ? `${ui.meetEq.textContent}. ${action}` : action);
  ui.meetCycle.title = action;
  ui.meetTitle.title = action;
}

function renderMeetSplitBar(n) {
  const strip = ui.meetSplits;
  strip.hidden = n === 1;
  if (strip.dataset.number !== String(n)) {
    strip.dataset.number = String(n);
    strip.replaceChildren();
    for (const pair of [null, ...getNumberSplits(n)]) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'split-chip';
      btn.textContent = pair ? pair.join(' + ') : String(n);
      btn.addEventListener('click', () => renderMeet(n, { split: pair }));
      strip.appendChild(btn);
    }
  }
  const active = state.meetSplit?.[0] ?? 0;
  Array.from(strip.children).forEach((button, index) => {
    button.classList.toggle('active', index === active);
    button.setAttribute('aria-pressed', String(index === active));
  });
  if (!strip.hidden) strip.children[active].scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function triggerMeetMerge(run, n, a, b, sc) {
  if (state.meetMergeRun !== run || !bookOpen || state.mode !== 'meet' || !state.meetSplit || state.meetMerged) return;
  clearTimeout(state.meetMergeTimer);
  state.meetMergeTimer = null;
  state.meetMerged = true;

  let leftEntry = null;
  let rightEntry = null;
  let opEntry = null;
  for (const entry of activeStage) {
    if (entry.kind === 'block') {
      if (!leftEntry) leftEntry = entry;
      else if (!rightEntry) rightEntry = entry;
    } else if (entry.kind === 'op') {
      opEntry = entry;
    }
  }
  if (!leftEntry || !rightEntry) return;

  // Phase A: fold '+' out of the way and tuck inner arms briskly
  if (opEntry) {
    activeStage.delete(opEntry);
    foldingOut.add(opEntry);
    H.fold(opEntry.hinge, false, 0);
  }
  startArmTuck(leftEntry, 'right', 0.12);
  startArmTuck(rightEntry, 'left', 0.12);

  // Phase B: glide flush together in sync with "equals" and pop unified upright badge on arrival
  state.meetBadgeTimer = setTimeout(() => {
    state.meetBadgeTimer = null;
    if (state.meetMergeRun !== run || !bookOpen || state.mode !== 'meet' || !state.meetMerged) return;

    const { leftX, rightX, badgeX } = mergedPairLayout(
      BLOCK_SPECS[a].cols, BLOCK_SPECS[b].cols, UNIT, sc,
      BLOCK_SPECS[a].rows, BLOCK_SPECS[b].rows,
    );
    leftEntry.baseX = leftX;
    rightEntry.baseX = rightX;

    const onArrive = () => {
      if (state.meetMergeRun !== run || !bookOpen || state.mode !== 'meet' || !state.meetMerged) return;
      if (leftEntry.node.userData.numCard) leftEntry.node.userData.numCard.visible = false;
      if (rightEntry.node.userData.numCard) rightEntry.node.userData.numCard.visible = false;

      const topY = Math.max(BLOCK_SPECS[a].rows, BLOCK_SPECS[b].rows) * UNIT * sc + 0.02;
      const badge = getOrCreateWholeBadge(n);
      foldingOut.delete(badge);
      badge.hinge.group.visible = true;
      badge.hinge.group.position.set(badgeX, topY, -3.35);
      badge.hinge.group.rotation.y = 0;
      badge.hinge.reset(bookOpen ? 1 : 0);
      badge.baseY = topY;
      badge.rideEntry = BLOCK_SPECS[a].rows >= BLOCK_SPECS[b].rows ? leftEntry : rightEntry;
      badge.rideScale = sc;
      startPopScale(badge, sc, 0.26, { fromScale: 0.05, overshoot: 1.14 });
      activeStage.add(badge);

      audio.chimeDing(88);
      triggerBlockHop(leftEntry, 0, true);
      triggerBlockHop(rightEntry, 0, true);
    };

    startBlockGlide(leftEntry, leftX, 0.36, { targetYaw: 0, arc: 0.2, fadeNumCard: true });
    startBlockGlide(rightEntry, rightX, 0.36, { targetYaw: 0, arc: 0.2, fadeNumCard: true, onDone: onArrive });
  }, 90);
}

function renderMeet(n, { split = null, speak = true, immediate = true } = {}) {
  clearMeetMerge();
  audio.cancelSpeech();
  state.meetN = Math.max(1, Math.min(10, n));
  state.meetSplit = Array.isArray(split) ? split : null;
  ui.meetNav.hidden = !canTurn();
  syncMeetLabels();
  syncCatStrip(ui.meetCatStrip, state.meetN, false);
  renderMeetSplitBar(state.meetN);
  if (ui.meetBtnPrev) ui.meetBtnPrev.disabled = state.meetN <= 1;
  if (ui.meetBtnNext) ui.meetBtnNext.disabled = state.meetN >= 10;

  if (state.meetSplit) {
    const [a, b] = state.meetSplit;
    const sc = Math.min(blockScale(a), blockScale(b));
    const leftW = BLOCK_SPECS[a].cols * 1.4;
    const rightW = BLOCK_SPECS[b].cols * 1.4;
    setStage({
      actors: [
        { n: a, x: -(2.5 + leftW * 0.68), z: -3.4, scale: sc },
        { n: b, x: 2.5 + rightW * 0.68, z: -3.4, scale: sc },
      ],
      operator: { sym: '+', x: 0, z: -3.2 },
      props: [],
    }, immediate);
    let delay = 0.22;
    for (const entry of activeStage) {
      if (entry.kind === 'block') {
        triggerBlockHop(entry, delay);
        delay += 0.14;
      }
    }
    const run = state.meetMergeRun = {};
    if (speak && !audio.muted && audio.unlocked) {
      audio.chimeDing();
      audio.speak(t().meetSplitSpeak(state.meetN, a, b), {
        onStart: (durationMs) => {
          if (state.meetMergeRun !== run) return;
          clearTimeout(state.meetMergeTimer);
          state.meetMergeTimer = setTimeout(
            () => triggerMeetMerge(run, state.meetN, a, b, sc),
            splitMergeDelay(durationMs, state.lang),
          );
        },
        onDone: () => {
          if (state.meetMergeRun !== run || state.meetMerged) return;
          clearTimeout(state.meetMergeTimer);
          triggerMeetMerge(run, state.meetN, a, b, sc);
        },
      });
      state.meetMergeTimer = setTimeout(() => triggerMeetMerge(run, state.meetN, a, b, sc), 1800);
    } else {
      if (speak && !audio.muted) {
        audio.chimeDing();
        audio.speak(t().meetSplitSpeak(state.meetN, a, b));
      }
      state.meetMergeTimer = setTimeout(() => triggerMeetMerge(run, state.meetN, a, b, sc), 550);
    }
  } else {
    setStage({
      actors: [{ n: state.meetN, x: 0, z: -3.5, scale: blockScale(state.meetN) }],
      props: [],
    }, immediate);
    playMeetCount({ delay: 360, speak });
  }
}

// ---- 9b. Practice Mode (Sub 1: 1-10 Quizzes | Sub 2: Custom Add & Subtract) ----
function renderPracticeItem(idx, { speak = true, immediate = false } = {}) {
  clearAutoNext();
  setPracticeTopicsOpen(false);
  state.practiceIndex = Math.max(0, Math.min(ALL_LESSONS.length - 1, idx));
  const item = ALL_LESSONS[state.practiceIndex];
  state.practiceSolved = state.solvedIds.has(item.id);

  ui.practiceEq.textContent = state.practiceSolved ? item.solvedEq : item.questionEq;
  updateOpTag(ui.practiceOpTag, item.kind);
  // Pass -1 as activeNum so the topic picker NEVER highlights/spoils the current answer number
  syncCatStrip(ui.practiceCatStrip, -1, true);

  const baseIdx = (item.group - 1) * 4;
  ui.practiceDots.innerHTML = [0, 1, 2, 3].map((slot) => {
    const ls = ALL_LESSONS[baseIdx + slot];
    const cls = slot === item.slot ? 'active' : (state.solvedIds.has(ls.id) ? 'solved' : '');
    return `<button class="pip ${cls}" data-idx="${baseIdx + slot}" aria-label="Question ${slot + 1}"></button>`;
  }).join('');
  ui.practiceDots.querySelectorAll('.pip').forEach((btn) => {
    btn.addEventListener('click', () => renderPracticeItem(Number(btn.dataset.idx), { speak: true, immediate: true }));
  });

  ui.practiceChoices.innerHTML = '';
  const choices = makeChoices(item.answer);
  choices.forEach((num) => {
    const spec = BLOCK_SPECS[num];
    const col = num === 10 ? '#cc4b37' : spec.color;
    const btn = document.createElement('button');
    btn.className = `choice-card ${state.practiceSolved && num === item.answer ? 'correct' : ''}`;
    btn.innerHTML = `<span class="choice-num" style="color:${col}">${num}</span>${renderDotsHtml(num, col)}`;
    btn.addEventListener('click', () => handlePracticeChoice(num, btn));
    ui.practiceChoices.appendChild(btn);
  });

  const hasNext = state.practiceIndex < ALL_LESSONS.length - 1;
  ui.practiceBtnPrev.disabled = state.practiceIndex === 0;
  ui.practiceBtnNext.disabled = !hasNext;
  ui.practiceBtnNext.classList.toggle('is-ready', state.practiceSolved && hasNext);

  setStage(state.practiceSolved ? item.answerStage : item.stage, immediate);
  if (speak) audio.speak(state.practiceSolved ? loc(item.solvedSpeak) : loc(item.askSpeak));
}

function handlePracticeChoice(num, btnEl) {
  const item = ALL_LESSONS[state.practiceIndex];
  if (state.practiceSolved) {
    if (state.practiceIndex < ALL_LESSONS.length - 1) {
      renderPracticeItem(state.practiceIndex + 1, { speak: true, immediate: true });
    } else {
      audio.chimeDing();
    }
    return;
  }
  if (num === item.answer) {
    solvePracticeItem(num, btnEl);
  } else {
    audio.cancelSpeech();
    audio.chimePity();
    btnEl.classList.remove('nudge');
    void btnEl.offsetWidth;
    btnEl.classList.add('nudge');
    audio.speakSequence([t().playTryAgainSpeak, loc(item.askSpeak)], { delay: 480, gap: 260 });
  }
}

function playPracticeTransform(op, answerStage) {
  clearPracticeTransform();
  const run = state.practiceTransformRun = {};

  let leftEntry = null;
  let rightEntry = null;
  let opEntry = null;
  for (const entry of activeStage) {
    if (entry.kind === 'block') {
      if (!leftEntry) leftEntry = entry;
      else if (!rightEntry) rightEntry = entry;
    } else if (entry.kind === 'op') {
      opEntry = entry;
    }
  }

  if (opEntry) {
    activeStage.delete(opEntry);
    foldingOut.add(opEntry);
    H.fold(opEntry.hinge, false, 0);
  }
  if (op === '+' && leftEntry && rightEntry) {
    startArmTuck(leftEntry, 'right', 0.12);
    startArmTuck(rightEntry, 'left', 0.12);
    startBlockGlide(leftEntry, -0.55, 0.36, { targetYaw: 0, arc: 0.2, fadeNumCard: true });
    startBlockGlide(rightEntry, 0.55, 0.36, { targetYaw: 0, arc: 0.2, fadeNumCard: true });
  } else if (op === '-' && leftEntry && rightEntry) {
    startBlockGlide(rightEntry, rightEntry.hinge.group.position.x + 3.4, 0.34, { arc: 0.22 });
    activeStage.delete(rightEntry);
    foldingOut.add(rightEntry);
    H.fold(rightEntry.hinge, false, 0.1);
    startBlockGlide(leftEntry, 0, 0.36, { targetYaw: 0, arc: 0.16, fadeNumCard: true });
  }

  state.practiceTransformTimer = setTimeout(() => {
    state.practiceTransformTimer = null;
    if (state.practiceTransformRun !== run || !bookOpen || state.mode !== 'practice') return;
    setStage(answerStage, true, { upright: true });
    for (const entry of activeStage) {
      if (entry.kind !== 'block') continue;
      startPopScale(entry, entry.node.scale.x, 0.3, { fromScale: 0.12, overshoot: 1.1 });
      triggerBlockHop(entry, 0.04, true);
    }
  }, 400);
}

function solvePracticeItem(num, btnEl = null) {
  clearAutoNext();
  const item = ALL_LESSONS[state.practiceIndex];
  state.practiceSolved = true;
  state.solvedIds.add(item.id);
  syncCatStrip(ui.practiceCatStrip, -1, true);

  if (btnEl) btnEl.classList.add('correct');
  ui.practiceChoices.querySelectorAll('.choice-card').forEach((el) => {
    if (Number(el.querySelector('.choice-num')?.textContent) === item.answer) el.classList.add('correct');
  });

  ui.practiceEq.textContent = item.solvedEq;
  const hasNext = state.practiceIndex < ALL_LESSONS.length - 1;
  ui.practiceBtnNext?.classList.toggle('is-ready', hasNext);

  playPracticeTransform(item.op, item.answerStage);
  audio.cancelSpeech();
  audio.chimeCelebrate();
  audio.speakSequence([loc(item.solvedSpeak)], { delay: 500 });

  if (hasNext) {
    const solvedIdx = state.practiceIndex;
    // Give the celebration sound + answer speech room to finish before advancing.
    // A broken audio driver must never freeze a lesson.
    const deadline = performance.now() + 8500;
    const advance = () => {
      state.autoNextTimer = null;
      if (!bookOpen || state.mode !== 'practice' || state.practiceSub !== 'quiz' || state.practiceIndex !== solvedIdx) return;
      if (audio.narrating && performance.now() < deadline) {
        state.autoNextTimer = setTimeout(advance, 150);
        return;
      }
      renderPracticeItem(solvedIdx + 1, { speak: true, immediate: false });
    };
    state.autoNextTimer = setTimeout(advance, 2600);
  }
}

// ---- 9c. Custom Add & Subtract inside Practice ----
function clampCustomEquation(edited = null) {
  state.customA = Math.max(1, Math.min(9, state.customA));
  state.customB = Math.max(1, Math.min(9, state.customB));
  if (state.customOp === '-' && state.customB > state.customA) {
    if (edited === 'b') state.customA = state.customB;
    else if (edited === 'a') state.customB = state.customA;
    else [state.customA, state.customB] = [state.customB, state.customA];
  }
}

function buildCustomAnswerStage(ans) {
  if (ans <= 0) return { actors: [], props: [] };
  if (ans <= 10) {
    return { actors: [{ n: ans, x: 0, z: -3.5, scale: blockScale(ans) }], props: [] };
  }
  const ones = ans - 10;
  const onesW = BLOCK_SPECS[ones].cols * 1.4;
  return {
    actors: [
      { n: 10, x: -2.4, z: -3.5, scale: blockScale(10) },
      { n: ones, x: 1.6 + onesW * 0.65, z: -3.5, scale: blockScale(ones) },
    ],
    props: [],
  };
}

function renderCustomMath({ speak = true, immediate = true, edited = null } = {}) {
  clearAutoNext();
  clampCustomEquation(edited);
  state.customSolved = false;
  const ans = state.customOp === '+' ? state.customA + state.customB : state.customA - state.customB;
  const opGlyph = state.customOp === '+' ? '+' : '−';

  ui.customAVal.textContent = String(state.customA);
  ui.customBVal.textContent = String(state.customB);
  ui.customOpBtn.textContent = opGlyph;
  if (ui.customADec) ui.customADec.disabled = state.customA <= 1;
  if (ui.customAInc) ui.customAInc.disabled = state.customA >= 9;
  if (ui.customBDec) ui.customBDec.disabled = state.customB <= 1;
  if (ui.customBInc) ui.customBInc.disabled = state.customB >= 9;
  ui.customBtnNext?.classList.remove('is-ready');
  ui.practiceEq.textContent = `${state.customA} ${opGlyph} ${state.customB} = ?`;

  const minChoice = state.customOp === '+' ? 2 : 0;
  const maxChoice = state.customOp === '+' ? 18 : 9;
  ui.customChoices.innerHTML = '';
  makeChoices(ans, { min: minChoice, max: maxChoice }).forEach((num) => {
    const col = choiceColor(num);
    const btn = document.createElement('button');
    btn.className = 'choice-card';
    btn.innerHTML = `<span class="choice-num" style="color:${col}">${num}</span>${renderDotsHtml(num, col)}`;
    btn.addEventListener('click', () => {
      if (num === ans) {
        state.customSolved = true;
        btn.classList.add('correct');
        ui.customBtnNext?.classList.add('is-ready');
        ui.practiceEq.textContent = `${state.customA} ${opGlyph} ${state.customB} = ${ans}`;
        playPracticeTransform(state.customOp, buildCustomAnswerStage(ans));
        audio.cancelSpeech();
        audio.chimeCelebrate();
        audio.speakSequence([t().playCorrect(state.customA, state.customOp, state.customB, ans)], { delay: 500 });
      } else {
        audio.cancelSpeech();
        audio.chimePity();
        btn.classList.remove('nudge'); void btn.offsetWidth; btn.classList.add('nudge');
        audio.speakSequence(
          [t().playTryAgainSpeak, t().playAsk(state.customA, state.customOp, state.customB)],
          { delay: 480, gap: 260 },
        );
      }
    });
    ui.customChoices.appendChild(btn);
  });

  const leftW = BLOCK_SPECS[state.customA].cols * 1.4;
  const rightW = BLOCK_SPECS[state.customB].cols * 1.4;
  setStage({
    actors: [
      { n: state.customA, x: -(2.5 + leftW * 0.68), z: -3.4, scale: blockScale(state.customA) },
      { n: state.customB, x: 2.5 + rightW * 0.68, z: -3.4, scale: blockScale(state.customB) },
    ],
    operator: { sym: state.customOp, x: 0, z: -3.2 },
    props: [],
  }, immediate);

  if (speak) audio.speak(t().playAsk(state.customA, state.customOp, state.customB));
  else audio.cancelSpeech(); // the previous equation no longer matches the screen
}

function switchPracticeSub(sub) {
  clearAutoNext();
  setPracticeTopicsOpen(false);
  state.practiceSub = sub;
  ui.practiceTabQuiz.classList.toggle('active', sub === 'quiz');
  ui.practiceTabCustom.classList.toggle('active', sub === 'custom');
  ui.practiceQuizBox.hidden = sub !== 'quiz';
  ui.practiceCustomBox.hidden = sub !== 'custom';
  if (sub === 'quiz') renderPracticeItem(state.practiceIndex, { speak: true, immediate: true });
  else renderCustomMath({ speak: true, immediate: true });
}

// A short screen cannot fit the question above its controls. Frame the
// meadow in the space to their left; keep pointer hit-testing in the same lens.
function fitExercise() {
  if (flags.TEST || ui.shell.style.display === 'none') return;
  const w = window.innerWidth, h = window.innerHeight;
  if (state.mode === 'practice' && w > h && h <= 570) {
    const available = ui.practicePanel.closest('.bottom-stack').getBoundingClientRect().left;
    H.camera.zoom = Math.min(1, available / h);
    H.camera.setViewOffset(w, h, (w - available) / 2, 0, w, h);
  } else if (H.camera.view?.enabled) {
    H.camera.zoom = 1;
    H.camera.clearViewOffset();
  }
}
window.addEventListener('resize', () => {
  fitExercise();
  // Re-flow an already displayed sum on rotation without restarting speech.
  if (!state.meetMerged && activeStage.size === 3) {
    const spacing = window.innerWidth < window.innerHeight ? 0.78 : 1;
    for (const entry of activeStage) entry.hinge.group.position.x = entry.baseX * spacing;
  }
});

function switchMode(mode) {
  clearAutoNext();
  clearMeetMerge();
  state.mode = mode;
  ui.meetNav.hidden = !canTurn();
  audio.cancelSpeech();
  ui.modeMeetBtn.classList.toggle('active', mode === 'meet');
  ui.modePracticeBtn.classList.toggle('active', mode === 'practice');
  ui.meetPanel.hidden = mode !== 'meet';
  ui.practicePanel.hidden = mode !== 'practice';
  fitExercise();

  if (mode === 'meet') {
    renderMeet(state.meetN, { speak: true, immediate: true });
  } else {
    switchPracticeSub(state.practiceSub);
  }
}

// Hook up top dock buttons
ui.btnFold?.addEventListener('click', () => {
  foldMeadow(!bookOpen);
  if (bookOpen && state.mode === 'meet') playMeetCount({ delay: 750 });
  applyStaticCopy();
});
ui.modeMeetBtn?.addEventListener('click', () => switchMode('meet'));
ui.modePracticeBtn?.addEventListener('click', () => switchMode('practice'));
ui.btnMute?.addEventListener('click', () => {
  audio.setMuted(!audio.muted);
  H.setPaperMuted(audio.muted);
  if (!audio.muted) audio.unlock({ playPending: false });
  if (state.mode === 'meet' && !state.meetSplit) playMeetCount();
  applyStaticCopy();
});

// Meet 1-10 arrows, on screen and on the keyboard.
ui.meetBtnPrev.addEventListener('click', () => turnPage(-1));
ui.meetBtnNext.addEventListener('click', () => turnPage(1));
window.addEventListener('keydown', (e) => {
  if (!canTurn() || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat) return;
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  e.preventDefault();
  turnPage(e.key === 'ArrowRight' ? 1 : -1);
});

// Practice sub-tabs & controls
ui.practiceTabQuiz?.addEventListener('click', () => switchPracticeSub('quiz'));
ui.practiceTabCustom?.addEventListener('click', () => switchPracticeSub('custom'));
ui.practiceBtnPrev?.addEventListener('click', () => renderPracticeItem(state.practiceIndex - 1, { speak: true, immediate: true }));
ui.practiceBtnNext?.addEventListener('click', () => renderPracticeItem(state.practiceIndex + 1, { speak: true, immediate: true }));
ui.customBtnNext?.addEventListener('click', () => {
  const [nextA, nextB] = nextCustomPair(state.customOp, state.customA, state.customB);
  state.customA = nextA;
  state.customB = nextB;
  renderCustomMath({ speak: true, immediate: false });
});

// Custom Add & Subtract steppers inside Practice (both boxes allow 1..9; speak on any change)
ui.customADec?.addEventListener('click', () => {
  if (state.customA <= 1) return;
  state.customA -= 1;
  renderCustomMath({ speak: true, edited: 'a' });
});
ui.customAInc?.addEventListener('click', () => {
  if (state.customA >= 9) return;
  state.customA += 1;
  renderCustomMath({ speak: true, edited: 'a' });
});
ui.customBDec?.addEventListener('click', () => {
  if (state.customB <= 1) return;
  state.customB -= 1;
  renderCustomMath({ speak: true, edited: 'b' });
});
ui.customBInc?.addEventListener('click', () => {
  if (state.customB >= 9) return;
  state.customB += 1;
  renderCustomMath({ speak: true, edited: 'b' });
});
ui.customOpBtn?.addEventListener('click', () => {
  state.customOp = state.customOp === '+' ? '-' : '+';
  renderCustomMath({ speak: true, edited: 'op' });
});

// Expose debug & capture helpers cleanly
window.__storybook = {
  setLang: (lang) => setLang(lang, { speakNow: false }),
  meetNumber: (n) => { switchMode('meet'); renderMeet(n, { speak: false, immediate: true }); },
  goPractice: (idx = 0) => { state.practiceIndex = idx; state.practiceSub = 'quiz'; switchMode('practice'); },
  openCustomMath: (a, op, b) => {
    state.customA = a; state.customOp = op; state.customB = b;
    state.practiceSub = 'custom';
    switchMode('practice');
  },
  solvePractice: () => solvePracticeItem(ALL_LESSONS[state.practiceIndex].answer),
  foldBook: (open) => { foldMeadow(open); applyStaticCopy(); },
};
