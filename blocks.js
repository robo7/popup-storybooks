// blocks.js — Handcrafted 3D folded-paper Number Blocks (1-10), math operators, and story props.
// Built strictly with papercraft material laws: matte cardstock prisms, layered collage prints (P.layer),
// visible unit-block seams for 1-to-1 counting, lit-side cut edges, and zero z-fighting.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold, layeredCard } from 'papercraft/lib/paperkit-3d.js';

export const BLOCK_SPECS = {
  1:  { cols: 1, rows: 1, name: 'One',   color: '#cc4b37', accent: '#f3d8a8', cheek: '#e58870', feature: 'cyclops' },
  2:  { cols: 1, rows: 2, name: 'Two',   color: '#dc7b34', accent: '#4d6f8a', cheek: '#e89b6a', feature: 'glasses' },
  3:  { cols: 1, rows: 3, name: 'Three', color: '#dfa836', accent: '#cc4b37', cheek: '#e68c64', feature: 'crown'   },
  4:  { cols: 2, rows: 2, name: 'Four',  color: '#638c47', accent: '#3d5e2b', cheek: '#c9886c', feature: 'square'  },
  5:  { cols: 1, rows: 5, name: 'Five',  color: '#4a8da6', accent: '#e4b444', cheek: '#d68a78', feature: 'star'    },
  6:  { cols: 2, rows: 3, name: 'Six',   color: '#7d568c', accent: '#f3e6ca', cheek: '#c97d8e', feature: 'dice'    },
  7:  { cols: 1, rows: 7, name: 'Seven', color: '#7d568c', accent: '#e8bc48', cheek: '#de8a78', feature: 'rainbow' },
  8:  { cols: 2, rows: 4, name: 'Eight', color: '#b8587a', accent: '#4f3a60', cheek: '#df8c98', feature: 'octo'    },
  9:  { cols: 3, rows: 3, name: 'Nine',  color: '#8e887d', accent: '#625d54', cheek: '#cfa08d', feature: 'greys'   },
  10: { cols: 2, rows: 5, name: 'Ten',   color: '#efe3ca', accent: '#cc4b37', cheek: '#e28f78', feature: 'stars10' },
};

const RAINBOW_BANDS = ['#cc4b37', '#dc7b34', '#dfa836', '#638c47', '#4a8da6', '#56689e', '#7d568c'];
const NINE_SHADES = ['#a6a094', '#8e887d', '#757066'];
const INK = '#3c2616';
const CREAM = '#f6ecd6';

export const UNIT = 1.38;      // world units per single square block (crisp & chunky against the meadow)
const DEPTH = 1.05;            // 3D paper prism depth

/** Crisp chunky 5-point paper star polygon centred on (cx, cy). */
function starPoly(cx, cy, outerR, innerR = outerR * 0.48, points = 5) {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / points;
    const rad = i % 2 === 0 ? outerR : innerR;
    pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
  }
  return pts;
}

function cellColor(n, col, row) {
  if (n === 7) return RAINBOW_BANDS[row % RAINBOW_BANDS.length];
  if (n === 9) return NINE_SHADES[col % 3];
  const base = BLOCK_SPECS[n].color;
  // subtle per-block sheet tone shift so each unit block feels like cut cardstock
  const delta = ((col * 3 + row * 5) % 3 - 1) * 0.045;
  return P2.shade(base, delta);
}

/** Paint the front face of a Number Block prism: tiled cardstock squares + expressive layered face + signature details. */
function makeFrontPaint(n) {
  const spec = BLOCK_SPECS[n];
  const { cols, rows, accent, cheek, feature } = spec;

  return (P) => {
    const { box } = P;
    const cw = box.w / cols;
    const ch = box.h / rows;
    P.fill(P2.shade(spec.color, -0.18));
    P.felt(0.75);

    // 1. Each unit square is its own cut-paper tile layer so a 4-year-old can visually count 1..N blocks
    const gap = Math.min(cw, ch) * 0.055;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x0 = box.x0 + c * cw + gap;
        const y0 = box.y0 + r * ch + gap;
        const w = cw - gap * 2;
        const h = ch - gap * 2;
        const col = cellColor(n, c, r);
        P.layer((g) => {
          g.fillStyle = col;
          P2.draw2.rect(g, x0, y0, w, h, Math.min(w, h) * 0.11);
          if (feature === 'stars10') {
            // Ten's red cardstock border & subtle corner star on every unit block
            g.strokeStyle = accent;
            g.lineWidth = Math.min(w, h) * 0.09;
            g.strokeRect(x0 + w * 0.06, y0 + h * 0.06, w * 0.88, h * 0.88);
          }
        }, col, { depth: 0.72, lip: 1.0, shadow: 0.85, shade: 0.55 });
      }
    }

    // 2. Signature body ornaments (buttons for 3, dice spots for 6, star belt for 8, little stars for 10)
    if (feature === 'crown') {
      // Three's three red buttons down the middle
      for (let r = 0; r < 3; r++) {
        const cx = box.x0 + box.w * 0.5;
        const cy = box.y0 + (r + 0.38) * ch;
        if (r === 2) continue; // face sits on top block
        P.layer((g) => {
          P2.draw2.ell(g, cx, cy, cw * 0.14, cw * 0.14);
        }, accent, { depth: 0.6 });
      }
    } else if (feature === 'dice') {
      // Six's 6 cream die-cut spots (one in each block corner/centre)
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (r === rows - 1) continue; // keep top row clear for face
          const cx = box.x0 + (c + 0.5) * cw;
          const cy = box.y0 + (r + 0.5) * ch;
          P.layer((g) => {
            P2.draw2.ell(g, cx, cy, cw * 0.16, cw * 0.16);
          }, accent, { depth: 0.55 });
        }
      }
    } else if (feature === 'stars10') {
      // Small red stars on the lower 8 blocks
      for (let r = 0; r < rows - 1; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = box.x0 + (c + 0.5) * cw;
          const cy = box.y0 + (r + 0.5) * ch;
          const star = starPoly(cx, cy, cw * 0.22);
          P.layer(star, accent, { depth: 0.55 });
        }
      }
    } else if (feature === 'octo') {
      // Eight's hero belt across the middle seam
      const by = box.y0 + ch * 1.42;
      P.layer((g) => {
        P2.draw2.rect(g, box.x0 + gap, by, box.w - gap * 2, ch * 0.24, 0.04);
      }, accent, { depth: 0.65 });
      const star = starPoly(box.x0 + box.w * 0.5, by + ch * 0.12, cw * 0.24);
      P.layer(star, '#e8bc48', { depth: 0.65 });
    }

    // 3. Expressive storybook face centred on the upper band of the character
    const faceRow = rows === 1 ? 0 : rows - 1;
    const fx = box.x0 + box.w * 0.5;
    const fy = box.y0 + (faceRow + 0.52) * ch;
    const fw = Math.min(box.w * 0.84, cw * (cols > 1 ? 1.55 : 0.86));
    const fh = ch * 0.82;

    // Octoblock mask band behind eyes
    if (feature === 'octo') {
      P.layer((g) => {
        P2.draw2.rect(g, fx - fw * 0.48, fy - fh * 0.04, fw * 0.96, fh * 0.36, fh * 0.16);
      }, accent, { depth: 0.6 });
    }

    // Five's signature golden star behind her right eye
    if (feature === 'star') {
      const starPts = starPoly(fx + fw * 0.22, fy + fh * 0.1, fh * 0.34);
      P.layer(starPts, accent, { depth: 0.7 });
    }

    // Rosy paper cheeks
    P.layer((g) => {
      const rx = fw * 0.32;
      P2.draw2.ell(g, fx - rx, fy - fh * 0.12, fh * 0.12, fh * 0.08);
      P2.draw2.ell(g, fx + rx, fy - fh * 0.12, fh * 0.12, fh * 0.08);
    }, cheek, { depth: 0.35, shadow: 0.4 });

    // Eyes (Numberblocks iconic: One has 1 big cheerful eye, Two has round glasses, others have 2 bright eyes)
    if (feature === 'cyclops') {
      const er = fh * 0.25;
      P.layer((g) => P2.draw2.ell(g, fx, fy + fh * 0.1, er, er), CREAM, { depth: 0.7 });
      P.draw((g) => {
        g.fillStyle = INK;
        P2.draw2.ell(g, fx, fy + fh * 0.1, er * 0.52, er * 0.56);
        g.fillStyle = CREAM;
        P2.draw2.ell(g, fx - er * 0.16, fy + fh * 0.1 + er * 0.18, er * 0.16, er * 0.16);
      });
    } else {
      const ex = fw * 0.21;
      const ey = fy + fh * 0.11;
      const er = fh * (cols > 1 ? 0.19 : 0.17);
      if (feature === 'glasses') {
        // Two's cute blue-slate cardstock glasses frames
        P.layer((g) => {
          P2.draw2.ell(g, fx - ex, ey, er * 1.42, er * 1.42);
          P2.draw2.ell(g, fx + ex, ey, er * 1.42, er * 1.42);
          P2.draw2.rect(g, fx - ex * 0.4, ey - er * 0.2, ex * 0.8, er * 0.36, 0.02);
        }, accent, { depth: 0.65 });
      }
      if (feature === 'stars10') {
        // Ten's cheerful red star-rimmed eyes
        for (const s of [-1, 1]) {
          const st = starPoly(fx + s * ex, ey, er * 1.48);
          P.layer(st, accent, { depth: 0.6 });
        }
      }
      P.layer((g) => {
        P2.draw2.ell(g, fx - ex, ey, er, er * 1.05);
        P2.draw2.ell(g, fx + ex, ey, er, er * 1.05);
      }, CREAM, { depth: 0.65 });
      P.draw((g) => {
        g.fillStyle = INK;
        P2.draw2.ell(g, fx - ex, ey, er * 0.5, er * 0.56);
        P2.draw2.ell(g, fx + ex, ey, er * 0.5, er * 0.56);
        g.fillStyle = CREAM;
        P2.draw2.ell(g, fx - ex - er * 0.15, ey + er * 0.17, er * 0.17, er * 0.17);
        P2.draw2.ell(g, fx + ex - er * 0.15, ey + er * 0.17, er * 0.17, er * 0.17);
      });
      // Square eyebrows for Four & Nine
      if (feature === 'square' || feature === 'greys') {
        P.layer((g) => {
          P2.draw2.rect(g, fx - ex - er * 1.0, ey + er * 1.15, er * 2.0, er * 0.45, 0.02);
          P2.draw2.rect(g, fx + ex - er * 1.0, ey + er * 1.15, er * 2.0, er * 0.45, 0.02);
        }, accent, { depth: 0.55 });
      }
    }

    // Warm hand-inked smiling mouth (canvas y is inverted by printCard's y-up transform, so smile curves downward in y!)
    P.draw((g) => {
      const my = fy - fh * 0.13;
      const mw = fw * (feature === 'cyclops' ? 0.26 : 0.28);
      g.strokeStyle = INK;
      g.lineWidth = Math.max(fh * 0.065, P.px * 2.4);
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(fx - mw, my);
      g.quadraticCurveTo(fx, my - fh * 0.24, fx + mw, my);
      g.stroke();
      // Little happy tongue fill on wider smiles
      if (n === 1 || n === 3 || n === 4 || n === 5 || n === 10) {
        g.fillStyle = '#a83c2e';
        g.beginPath();
        g.moveTo(fx - mw * 0.72, my - fh * 0.02);
        g.quadraticCurveTo(fx, my - fh * 0.22, fx + mw * 0.72, my - fh * 0.02);
        g.closePath();
        g.fill();
      }
    });

    P.innerShade(P2.shade(spec.color, -0.55), { alpha: 0.28, blurPx: 8 });
  };
}

/** Paint side or back walls of a Number Block prism with clear unit-block seams. */
function makeSidePaint(n, colsOnFace) {
  const spec = BLOCK_SPECS[n];
  const { rows, feature, accent } = spec;
  return (P) => {
    const { box } = P;
    const cw = box.w / colsOnFace;
    const ch = box.h / rows;
    P.fill(P2.shade(spec.color, -0.22));
    P.felt(0.75);
    const gap = Math.min(cw, ch) * 0.06;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < colsOnFace; c++) {
        const col = P2.shade(cellColor(n, c, r), -0.05);
        P.layer((g) => {
          g.fillStyle = col;
          P2.draw2.rect(g, box.x0 + c * cw + gap, box.y0 + r * ch + gap, cw - gap * 2, ch - gap * 2, Math.min(cw, ch) * 0.1);
          if (feature === 'stars10') {
            g.strokeStyle = accent;
            g.lineWidth = Math.min(cw, ch) * 0.08;
            g.strokeRect(box.x0 + c * cw + gap * 1.5, box.y0 + r * ch + gap * 1.5, cw - gap * 3, ch - gap * 3);
          }
        }, col, { depth: 0.65, lip: 0.9, shadow: 0.8 });
      }
    }
    P.innerShade(P2.shade(spec.color, -0.58), { alpha: 0.3, blurPx: 8 });
  };
}

/** Paint the top lid of a Number Block prism (subdivided by columns). */
function makeTopPaint(n) {
  const spec = BLOCK_SPECS[n];
  const { cols } = spec;
  return (P) => {
    const { box } = P;
    const cw = box.w / cols;
    const gap = Math.min(cw, box.h) * 0.07;
    const topCol = n === 7 ? RAINBOW_BANDS[6] : P2.shade(spec.color, 0.08);
    P.fill(P2.shade(topCol, -0.18));
    P.felt(0.7);
    for (let c = 0; c < cols; c++) {
      const col = n === 9 ? P2.shade(NINE_SHADES[c % 3], 0.08) : topCol;
      P.layer((g) => {
        P2.draw2.rect(g, box.x0 + c * cw + gap, box.y0 + gap, cw - gap * 2, box.h - gap * 2, Math.min(cw, box.h) * 0.1);
      }, col, { depth: 0.6, lip: 1.0, shadow: 0.7 });
    }
  };
}

/** Build the cut-paper Numberling numeral card standing on top of a Number Block. */
function makeNumberlingCard(n, paper, seed) {
  const spec = BLOCK_SPECS[n];
  const isWide = n >= 10;
  const w = isWide ? 1.55 : 1.15;
  const h = 1.38;
  // Rounded storybook plaque on a short cream paper stem
  const pts = P2.fromDrawing((g) => {
    P2.draw2.rect(g, -0.18, 0, 0.36, 0.36, 0.04);
    P2.draw2.rect(g, -w * 0.5, 0.24, w, h - 0.24, 0.28);
  }, { w: w + 0.2, h: h + 0.1, name: `num-${n}` });

  const paint = (P) => {
    const { box } = P;
    P.gradient(CREAM, P2.shade(CREAM, -0.08), 0.3);
    P.felt(0.7);
    // Coloured cut-paper inner badge
    const badgeCol = n === 10 ? '#cc4b37' : (n === 7 ? '#56689e' : spec.color);
    const pad = 0.12;
    P.layer((g) => {
      P2.draw2.rect(g, box.x0 + pad, box.y0 + 0.34, box.w - pad * 2, box.h - 0.46, 0.2);
    }, badgeCol, { depth: 0.65, lip: 1.0, shadow: 0.85 });

    // Bold cream storybook numeral drawn right-side-up (remember printCard's y-up transform!)
    P.draw((g) => {
      const cx = (box.x0 + box.x1) * 0.5;
      const cy = box.y0 + 0.34 + (box.h - 0.46) * 0.5;
      g.save();
      g.translate(cx, cy);
      g.scale(1, -1); // flip back to canvas text-upright
      g.font = `700 ${isWide ? 0.62 : 0.78}px Georgia, 'Times New Roman', serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      // subtle dark ink drop for crisp readability
      g.fillStyle = P2.rgba(INK, 0.55);
      g.fillText(String(n), 0.03, 0.04);
      g.fillStyle = CREAM;
      g.fillText(String(n), 0, 0);
      g.restore();
    });
  };

  return makeCard(pts, {
    paint, paper, seed, thickness: 0.07, edgeWidth: 0.055, pxPerUnit: 56, back: 'mirror', folds: ['bottom'],
  });
}

/** Optional paper crown / star topper for Three & Five. */
function makeAccessoryCard(n, paper, seed) {
  if (n === 3) {
    // Three's iconic 3-pointed jester crown!
    const pts = P2.fromDrawing((g) => {
      P2.draw2.rect(g, -0.52, 0, 1.04, 0.32, 0.06);
      P2.draw2.poly(g, [[-0.52, 0.25], [-0.46, 0.78], [-0.14, 0.35]]);
      P2.draw2.poly(g, [[-0.22, 0.28], [0, 0.92], [0.22, 0.28]]);
      P2.draw2.poly(g, [[0.14, 0.35], [0.46, 0.78], [0.52, 0.25]]);
    }, { w: 1.3, h: 1.05, name: 'crown3' });
    return makeCard(pts, {
      paint: (P) => {
        P.gradient('#d85a3e', '#b53f28', 0.4); P.felt(0.7);
        P.layer((g) => {
          P2.draw2.ell(g, -0.44, 0.76, 0.1, 0.1);
          P2.draw2.ell(g, 0, 0.88, 0.11, 0.11);
          P2.draw2.ell(g, 0.44, 0.76, 0.1, 0.1);
        }, '#f1cf6a', { depth: 0.6 });
      },
      paper, seed, thickness: 0.06, edgeWidth: 0.05, pxPerUnit: 52, back: 'mirror', folds: ['bottom'],
    });
  }
  return null;
}

// Reuse a single, transparent sheet on the front of each counting character.
// Only repaint on a new beat; the underlying paper, face and shadows stay intact.
function countingSheet(prism, cols, rows) {
  const cell = 96;
  const canvas = document.createElement('canvas');
  canvas.width = cols * cell;
  canvas.height = rows * cell;
  const g = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sheet = new THREE.Mesh(
    new THREE.PlaneGeometry(cols * UNIT, rows * UNIT),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false }),
  );
  sheet.position.set(0, rows * UNIT / 2, DEPTH / 2 + 0.065);
  sheet.raycast = () => {}; // taps still belong to the paper character
  prism.add(sheet);
  let hold = 0;
  function paint(count) {
    sheet.visible = count > 0;
    sheet.material.opacity = 1;
    hold = count === cols * rows ? 1.7 : 0;
    if (!sheet.visible) return;
    g.clearRect(0, 0, canvas.width, canvas.height);
    for (let k = 0; k < count; k++) {
      // The first square is at the lower left. Finish a row before moving up.
      const x = (k % cols) * cell;
      const y = (rows - 1 - Math.floor(k / cols)) * cell;
      const current = k === count - 1;
      g.beginPath();
      g.roundRect(x + 6, y + 6, cell - 12, cell - 12, 10);
      // Keep the eyes readable on the last row, even on the one-cell figure.
      const alpha = y === 0 ? 0.025 : current ? 0.18 : 0.07;
      g.fillStyle = `rgba(255,233,120,${alpha})`;
      g.fill();
      g.lineWidth = 8;
      g.strokeStyle = '#dd8a23';
      g.stroke();
      g.lineWidth = current ? 5 : 3;
      g.strokeStyle = current ? '#fffcec' : '#ffec9d';
      g.stroke();
      // A tiny cut-paper twinkle marks the newest square without hiding the face.
      if (current) {
        g.beginPath();
        const cx = x + 14, cy = y + 14;
        g.moveTo(cx, cy - 13);
        for (const [dx, dy] of [[4,-4],[13,0],[4,4],[0,13],[-4,4],[-13,0],[-4,-4]]) {
          g.lineTo(cx + dx, cy + dy);
        }
        g.closePath();
        g.lineWidth = 2;
        g.strokeStyle = '#d48016';
        g.stroke();
        g.fillStyle = '#fffef0';
        g.fill();
      }
    }
    texture.needsUpdate = true;
  }
  function update(dt) {
    if (!hold) return;
    hold = Math.max(0, hold - dt);
    sheet.material.opacity = Math.min(1, hold / 0.45);
    sheet.visible = hold > 0;
  }
  return { paint, update };
}

/**
 * Create a complete 3D folded-paper Number Block (1..10) ready to place via H.popup(null, null, { node, height }).
 * Includes interactive metadata (userData.numberValue, userData.hopPhase) for tap-to-count animations!
 */
export function createNumberBlock(n, paper, seed = 100) {
  const spec = BLOCK_SPECS[n];
  const W = spec.cols * UNIT;
  const H = spec.rows * UNIT;
  const D = DEPTH;
  const footprint = [[-W / 2, 0], [W / 2, 0], [W / 2, -D], [-W / 2, -D]];

  const prism = prismFold(footprint, {
    h: H,
    roof: 'flat',
    paper,
    seed: seed + n * 41,
    thickness: 0.08,
    edgeWidth: 0.065,
    center: true,
    print: { pxPerUnit: 54, effects: 1 },
    paints: {
      wall: [
        makeFrontPaint(n),
        makeSidePaint(n, 1),
        makeSidePaint(n, spec.cols),
        makeSidePaint(n, 1),
      ],
      roof: makeTopPaint(n),
    },
  });

  // Mount cut-paper Numberling badge on the prism's top lid (so it rides the fold cleanly!)
  const numCard = makeNumberlingCard(n, paper, seed + n * 73);
  numCard.position.set(0, 0.02, 0.08);
  prism.userData.top.add(numCard);

  // If Three, add her cute cut-paper crown tucked slightly right & forward so the "3" Numberling stays 100% readable
  const acc = makeAccessoryCard(n, paper, seed + n * 97);
  if (acc) {
    acc.scale.setScalar(0.66);
    acc.position.set(0.46, 0.02, 0.34);
    acc.rotation.z = -0.14;
    prism.userData.top.add(acc);
  }

  // Cute chunky cut-paper side arms (mounted on the prism's outer edges with clearance so they ride up together)
  const armCol = P2.shade(spec.color, -0.06);
  const armPts = P2.fromDrawing((g) => {
    P2.draw2.rect(g, 0, -0.14, 0.42, 0.28, 0.12);
    P2.draw2.ell(g, 0.44, 0.02, 0.16, 0.16);
  }, { w: 0.72, h: 0.5, name: `arm-${n}` });
  const armPaint = (P) => {
    P.gradient(P2.shade(armCol, 0.08), P2.shade(armCol, -0.12), 0.3);
    P.felt(0.7);
    if (n === 5) {
      // Five's golden star glove!
      P.layer((g) => P2.draw2.ell(g, 0.44, 0.02, 0.15, 0.15), '#e4b444', { depth: 0.55 });
    }
  };
  const armY = Math.min(H - UNIT * 0.45, Math.max(UNIT * 0.45, H * 0.52));
  const leftArm = makeCard(armPts, { paint: armPaint, paper, seed: seed + n * 13, thickness: 0.055, edgeWidth: 0.04, pxPerUnit: 48, back: 'mirror', folds: [] });
  leftArm.position.set(-W / 2 - 0.04, armY, 0.06);
  leftArm.rotation.y = Math.PI;
  leftArm.rotation.z = 0.22;
  prism.add(leftArm);

  const rightArm = makeCard(armPts, { paint: armPaint, paper, seed: seed + n * 19, thickness: 0.055, edgeWidth: 0.04, pxPerUnit: 48, back: 'mirror', folds: [] });
  rightArm.position.set(W / 2 + 0.04, armY, 0.06);
  rightArm.rotation.z = n === 5 ? 0.55 : 0.22;
  prism.add(rightArm);

  // Wrap inside a clean animatable container so tap-hop / wave never fights harness hinge rotation
  const wrapper = new prism.constructor();
  wrapper.add(prism);
  wrapper.userData.follow = (p) => {
    prism.userData.follow(p);
    // Keep arms tucked neatly until the prism has mostly stood up
    const ak = Math.max(0.001, Math.min(1, (p - 0.45) / 0.45));
    leftArm.scale.setScalar(ak);
    rightArm.scale.setScalar(ak);
  };
  wrapper.userData.follow(1);
  let lights;
  wrapper.userData.lightCells = (count) => {
    if (!lights && count > 0) lights = countingSheet(prism, spec.cols, spec.rows);
    lights?.paint(Math.min(n, count));
  };
  wrapper.userData.updateLights = (dt) => lights?.update(dt);
  wrapper.userData.prism = prism;
  wrapper.userData.leftArm = leftArm;
  wrapper.userData.rightArm = rightArm;
  wrapper.userData.numberValue = n;
  wrapper.userData.height = H + 1.4;
  wrapper.userData.width = W;
  wrapper.traverse((o) => { if (o.isMesh) o.userData.numberValue = n; });

  return wrapper;
}

/** Build a chunky cut-paper math operator card ('+' or '-' or '='). */
export function createOperatorCard(symbol, paper, seed = 500) {
  const color = symbol === '+' ? '#5c8c58' : (symbol === '-' ? '#c65c42' : '#d89b38');
  const pts = P2.fromDrawing((g) => {
    // Grounded round medallion on a chunky paper foot
    P2.draw2.rect(g, -0.28, 0, 0.56, 0.65, 0.08);
    P2.draw2.ell(g, 0, 1.32, 0.92, 0.92);
  }, { w: 2.1, h: 2.4, name: `op-${symbol}` });

  const paint = (P) => {
    const { box } = P;
    const cx = (box.x0 + box.x1) * 0.5;
    const cy = box.y0 + 1.32;
    P.gradient(CREAM, P2.shade(CREAM, -0.08), 0.35);
    P.felt(0.75);
    P.layer((g) => P2.draw2.ell(g, cx, cy, 0.76, 0.76), color, { depth: 0.75, lip: 1.0, shadow: 0.85 });
    // Layered cream cut-paper symbol
    P.layer((g) => {
      if (symbol === '+') {
        P2.draw2.rect(g, cx - 0.44, cy - 0.13, 0.88, 0.26, 0.08);
        P2.draw2.rect(g, cx - 0.13, cy - 0.44, 0.26, 0.88, 0.08);
      } else if (symbol === '-') {
        P2.draw2.rect(g, cx - 0.44, cy - 0.13, 0.88, 0.26, 0.08);
      } else {
        P2.draw2.rect(g, cx - 0.42, cy + 0.12, 0.84, 0.22, 0.07);
        P2.draw2.rect(g, cx - 0.42, cy - 0.34, 0.84, 0.22, 0.07);
      }
    }, CREAM, { depth: 0.65, lip: 0.9, shadow: 0.8 });
  };

  return makeCard(pts, { paint, paper, seed, thickness: 0.08, edgeWidth: 0.06, pxPerUnit: 52, back: 'mirror', folds: ['bottom'] });
}

/** Cut-paper story props: giant red apple, golden star, meadow bunny, songbird, berry basket. */
export function createStoryProp(kind, paper, seed = 700) {
  if (kind === 'apple') {
    const pts = P2.fromDrawing((g) => {
      P2.draw2.ell(g, -0.22, 0.66, 0.54, 0.62);
      P2.draw2.ell(g, 0.22, 0.66, 0.54, 0.62);
      P2.draw2.rect(g, -0.07, 1.12, 0.14, 0.36, 0.05);
      P2.draw2.ell(g, 0.24, 1.32, 0.28, 0.14, 0.45);
      P2.draw2.rect(g, -0.34, 0, 0.68, 0.2, 0.06);
    }, { w: 1.7, h: 1.65, name: 'prop-apple' });
    return makeCard(pts, {
      paint: (P) => {
        P.gradient('#d4533b', '#aa3625', 0.4); P.felt(0.75);
        P.layer((g) => P2.draw2.ell(g, -0.28, 0.84, 0.18, 0.28, -0.3), '#e67d5e', { depth: 0.5, shadow: 0.4 });
        P.layer((g) => P2.draw2.rect(g, -0.07, 1.12, 0.14, 0.36, 0.05), '#6e4526', { depth: 0.5 });
        P.layer((g) => P2.draw2.ell(g, 0.24, 1.32, 0.28, 0.14, 0.45), '#6d9448', { depth: 0.6 });
        P.innerShade('#5a1e14', { alpha: 0.3, blurPx: 6 });
      },
      paper, seed, thickness: 0.075, edgeWidth: 0.055, pxPerUnit: 52, back: 'mirror', folds: ['bottom'],
    });
  }

  if (kind === 'star') {
    const pts = P2.fromDrawing((g) => {
      P2.draw2.rect(g, -0.14, 0, 0.28, 0.6, 0.05);
      P2.draw2.poly(g, starPoly(0, 1.25, 0.8));
    }, { w: 1.8, h: 2.2, name: 'prop-star' });
    return makeCard(pts, {
      paint: (P) => {
        P.gradient('#ebbd48', '#d09128', 0.35); P.felt(0.7);
        P.layer(starPoly(0, 1.25, 0.5), '#f7df8c', { depth: 0.65 });
        P.draw((g) => {
          g.fillStyle = INK;
          P2.draw2.ell(g, -0.14, 1.32, 0.06, 0.07);
          P2.draw2.ell(g, 0.14, 1.32, 0.06, 0.07);
          g.strokeStyle = INK; g.lineWidth = 0.05; g.lineCap = 'round';
          g.beginPath(); g.moveTo(-0.14, 1.15); g.quadraticCurveTo(0, 1.04, 0.14, 1.15); g.stroke();
        });
      },
      paper, seed, thickness: 0.07, edgeWidth: 0.055, pxPerUnit: 52, back: 'mirror', folds: ['bottom'],
    });
  }

  if (kind === 'bunny') {
    const pts = P2.fromDrawing((g) => {
      P2.draw2.ell(g, 0, 0.56, 0.62, 0.58);
      P2.draw2.ell(g, 0.1, 1.25, 0.44, 0.42);
      P2.draw2.ell(g, -0.08, 1.88, 0.16, 0.44, 0.16);
      P2.draw2.ell(g, 0.24, 1.88, 0.16, 0.44, -0.18);
      P2.draw2.ell(g, -0.58, 0.42, 0.22, 0.22);
      P2.draw2.rect(g, -0.45, 0, 0.9, 0.22, 0.08);
    }, { w: 1.8, h: 2.5, name: 'prop-bunny' });
    return makeCard(pts, {
      paint: (P) => {
        P.gradient('#efe4ce', '#d9c9ad', 0.35); P.felt(0.8);
        P.layer((g) => {
          P2.draw2.ell(g, -0.08, 1.86, 0.08, 0.28, 0.16);
          P2.draw2.ell(g, 0.24, 1.86, 0.08, 0.28, -0.18);
        }, '#dfa194', { depth: 0.45 });
        P.layer((g) => P2.draw2.ell(g, -0.58, 0.42, 0.18, 0.18), '#f8f0df', { depth: 0.55 });
        P.draw((g) => {
          g.fillStyle = INK;
          P2.draw2.ell(g, 0.26, 1.32, 0.06, 0.07);
          g.fillStyle = '#d47c70';
          P2.draw2.ell(g, 0.44, 1.22, 0.06, 0.045);
        });
        P.innerShade('#6e5840', { alpha: 0.25, blurPx: 6 });
      },
      paper, seed, thickness: 0.07, edgeWidth: 0.055, pxPerUnit: 52, back: 'mirror', folds: ['bottom'],
    });
  }

  // Meadow songbird (Page 7)
  const pts = P2.fromDrawing((g) => {
    P2.draw2.ell(g, 0, 0.85, 0.58, 0.46);
    P2.draw2.ell(g, -0.35, 1.22, 0.32, 0.3);
    P2.draw2.poly(g, [[-0.6, 1.28], [-0.9, 1.18], [-0.58, 1.1]]);
    P2.draw2.poly(g, [[0.42, 0.92], [0.95, 1.24], [0.82, 0.72]]);
    P2.draw2.rect(g, -0.22, 0, 0.44, 0.52, 0.08);
  }, { w: 2.0, h: 1.7, name: 'prop-bird' });
  return makeCard(pts, {
    paint: (P) => {
      P.gradient('#5b94ab', '#3e6f85', 0.4); P.felt(0.75);
      P.layer((g) => P2.draw2.ell(g, 0.12, 0.84, 0.36, 0.24, -0.2), '#84b8c9', { depth: 0.65 });
      P.layer((g) => P2.draw2.poly(g, [[-0.6, 1.28], [-0.9, 1.18], [-0.58, 1.1]]), '#e0a038', { depth: 0.5 });
      P.draw((g) => {
        g.fillStyle = CREAM; P2.draw2.ell(g, -0.4, 1.28, 0.09, 0.09);
        g.fillStyle = INK;   P2.draw2.ell(g, -0.42, 1.28, 0.05, 0.055);
      });
    },
    paper, seed, thickness: 0.07, edgeWidth: 0.055, pxPerUnit: 52, back: 'mirror', folds: ['bottom'],
  });
}
