// =====================================================================  cité steampunk perchée, très dense, sur des pitons séparés
// Plusieurs blocs rocheux aux falaises verticales (hauteurs très inégales, certains avec une terrasse haute), séparés par
// des gouffres où s'accroche la brume, reliés par un maximum de ponts : viaducs de pierre à arches sur piles vertigineuses,
// ponts métalliques en treillis, passerelles suspendues en bois plus bas sur les parois. Bâti très serré : maisons à
// colombages étroites et hautes, tours effilées, deux tours d'horloge exagérées, cheminées fumantes, tuyaux qui enjambent
// les rues, grues qui pendent leur charge au-dessus du vide, échafaudages et monte-charges le long des falaises, roue à
// aubes et cascades. Montagnes enneigées basse-poly qui percent la mer de nuages tout autour.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V3 = THREE.Vector3;

export function buildTown({ std, GLOW, yTop = 30 }) {
  let seed = 23; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const group = new THREE.Group(); group.position.y = yTop;
  const anim = [];

  // ------------------------------------------------------------- blocs rocheux (cellules de Voronoï séparées par des gouffres)
  const CELLS = [
    // hauteurs volontairement très inégales (asymétrie exagérée)
    { x: 0, z: -62, h: 26, R: 58, up: { dh: 18, s: 0.5 } },   // cœur : terrasse haute avec tour d'horloge
    { x: -92, z: -52, h: 10, R: 46, up: { dh: 14, s: 0.45 } },
    { x: -58, z: -138, h: 56, R: 38 },                         // bloc haut aux tours effilées
    { x: 62, z: -140, h: 74, R: 44 },                          // bloc le plus haut : grande horloge, usines
    { x: 108, z: -62, h: 18, R: 40, up: { dh: 12, s: 0.5 } },
    { x: 66, z: 12, h: 6, R: 40 },
    { x: -48, z: 24, h: 0, R: 44, up: { dh: 10, s: 0.42 } },
    { x: -138, z: -122, h: 60, R: 16 },                        // aiguilles habitées
    { x: 152, z: 2, h: 14, R: 15 },
    { x: 8, z: 70, h: -8, R: 17 }
  ];
  const NA = 72;
  CELLS.forEach((c, i) => {
    c.i = i; const rs = [];
    for (let k = 0; k < NA; k++) {
      const a = (k / NA) * Math.PI * 2, dx = Math.cos(a), dz = Math.sin(a);
      const cap = c.R * (1 + 0.12 * Math.sin(3 * a + i) + 0.07 * Math.sin(7 * a + 2 * i));
      let r = 0;
      for (let rr = 0.5; rr <= cap; rr += 0.5) {
        const px = c.x + dx * rr, pz = c.z + dz * rr, di = rr;
        let ok = true;
        for (const o of CELLS) { if (o === c) continue; const gap = 7 + 11 * hash(Math.min(i, o.i) * 7 + Math.max(i, o.i) * 13); if (di > Math.hypot(px - o.x, pz - o.z) - gap) { ok = false; break; } }
        if (!ok) break; r = rr;
      }
      rs.push(r);
    }
    c.r = rs.map((r, k) => (rs[(k + NA - 1) % NA] + 2 * r + rs[(k + 1) % NA]) / 4);
  });
  const rAt = (c, a) => { const f = (((a / (Math.PI * 2)) % 1) + 1) % 1 * NA, k0 = Math.floor(f), t = f - k0; return c.r[k0 % NA] * (1 - t) + c.r[(k0 + 1) % NA] * t; };
  const kC = (c, x, z) => Math.hypot(x - c.x, z - c.z) / Math.max(0.01, rAt(c, Math.atan2(z - c.z, x - c.x)));
  const ptC = (c, a, k, y = c.h) => { const r = rAt(c, a) * k; return new V3(c.x + Math.cos(a) * r, y, c.z + Math.sin(a) * r); };
  const levelAt = (x, z) => { for (const c of CELLS) { const k = kC(c, x, z); if (k < 1) return { c, up: !!(c.up && k < c.up.s), k }; } return null; };
  const groundAt = (x, z) => { const l = levelAt(x, z); return !l ? -Infinity : l.c.h + (l.up ? l.c.up.dh : 0); };
  const outward = (c, p) => new V3(p.x - c.x, 0, p.z - c.z).normalize();
  const center = CELLS.slice(0, 7).reduce((s, c) => s.add(new V3(c.x, 0, c.z)), new V3()).multiplyScalar(1 / 7);

  // ------------------------------------------------------------- matériaux
  const C = (hex) => new THREE.Color(hex);
  const snow = std('#eef1fa', { roughness: 0.95 });
  const stone = std('#5d6279'), stoneDark = std('#474b60'), timber = std('#3d2b21'), plaster = std('#7d5c47'), wood = std('#6b4a32');
  const copper = std('#b8693a', { metalness: 0.55, roughness: 0.38 }), iron = std('#3b3e4c', { metalness: 0.45, roughness: 0.5 });
  const brass = std('#c9a05a', { metalness: 0.6, roughness: 0.35 }), slate = std('#3e4258', { roughness: 0.7 });
  const water = new THREE.MeshStandardMaterial({ color: '#86bdea', emissive: '#1c4c80', emissiveIntensity: 0.45, roughness: 0.15, metalness: 0.1, flatShading: true });
  const warm = new THREE.MeshBasicMaterial({ color: '#ffbf6b' }), voidMat = new THREE.MeshBasicMaterial({ color: '#0a0b16' });
  const colMat = std('#ffffff', { vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }); // roches : double face par sécurité

  function facadeMat(kind, seedLit, base) {
    const S = 256, c = document.createElement('canvas'), e = document.createElement('canvas'); c.width = c.height = e.width = e.height = S;
    const g = c.getContext('2d'), ge = e.getContext('2d'); ge.fillStyle = '#000'; ge.fillRect(0, 0, S, S);
    let s2 = seedLit; const r2 = () => ((s2 = (s2 * 16807) % 2147483647) / 2147483647);
    g.fillStyle = base; g.fillRect(0, 0, S, S);
    if (kind === 'house') {
      g.fillStyle = '#3a291f';
      g.fillRect(0, 0, S, 14); g.fillRect(0, S / 2 - 6, S, 12); g.fillRect(0, S - 14, S, 14);
      for (const x of [0, S / 2 - 6, S - 12]) g.fillRect(x, 0, 12, S);
      g.lineWidth = 9; g.strokeStyle = '#3a291f';
      for (const [x0, y0] of [[0, 0], [S / 2, 0], [0, S / 2], [S / 2, S / 2]]) {
        g.beginPath(); g.moveTo(x0 + 8, y0 + 10); g.lineTo(x0 + 40, y0 + S / 2 - 10); g.stroke();
        g.beginPath(); g.moveTo(x0 + S / 2 - 8, y0 + 10); g.lineTo(x0 + S / 2 - 40, y0 + S / 2 - 10); g.stroke();
      }
      for (const [x0, y0] of [[S / 4, S / 4], [(3 * S) / 4, S / 4], [S / 4, (3 * S) / 4], [(3 * S) / 4, (3 * S) / 4]]) {
        const lit = r2() < 0.62;
        g.fillStyle = '#2a1c14'; g.fillRect(x0 - 19, y0 - 27, 38, 54);
        g.fillStyle = lit ? '#ffb14d' : '#2d3654'; g.fillRect(x0 - 14, y0 - 22, 28, 44);
        g.fillStyle = '#2a1c14'; g.fillRect(x0 - 2, y0 - 22, 4, 44); g.fillRect(x0 - 14, y0 - 2, 28, 4);
        if (lit) { ge.fillStyle = '#ff9a2e'; ge.fillRect(x0 - 14, y0 - 22, 28, 44); ge.fillStyle = '#000'; ge.fillRect(x0 - 2, y0 - 22, 4, 44); ge.fillRect(x0 - 14, y0 - 2, 28, 4); }
      }
    } else {
      g.strokeStyle = 'rgba(30,32,48,.45)'; g.lineWidth = 2;
      for (let y = 0; y < S; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke();
        for (let x = (y / 16) % 2 ? 0 : 16; x < S; x += 32) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 16); g.stroke(); } }
      for (const x0 of [S / 4, (3 * S) / 4]) for (const y0 of [S * 0.3, S * 0.72]) {
        const lit = r2() < 0.55;
        g.fillStyle = '#2b2c3a'; g.beginPath(); g.moveTo(x0 - 20, y0 + 30); g.lineTo(x0 - 20, y0 - 14); g.arc(x0, y0 - 14, 20, Math.PI, 0); g.lineTo(x0 + 20, y0 + 30); g.fill();
        g.fillStyle = lit ? '#ffb14d' : '#2d3654'; g.beginPath(); g.moveTo(x0 - 14, y0 + 25); g.lineTo(x0 - 14, y0 - 12); g.arc(x0, y0 - 12, 14, Math.PI, 0); g.lineTo(x0 + 14, y0 + 25); g.fill();
        if (lit) { ge.fillStyle = '#ff9a2e'; ge.beginPath(); ge.moveTo(x0 - 14, y0 + 25); ge.lineTo(x0 - 14, y0 - 12); ge.arc(x0, y0 - 12, 14, Math.PI, 0); ge.lineTo(x0 + 14, y0 + 25); ge.fill(); }
      }
    }
    const t = new THREE.CanvasTexture(c), te = new THREE.CanvasTexture(e); t.colorSpace = te.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return new THREE.MeshStandardMaterial({ map: t, emissiveMap: te, emissive: '#ffffff', emissiveIntensity: 1.1, roughness: 0.85, flatShading: true });
  }
  const houseMats = [['#8a6650', 1], ['#9b7d60', 2], ['#77606f', 3], ['#a08a72', 4], ['#856a78', 5]].map(([b, k]) => facadeMat('house', k * 977, b));
  const stoneMats = [['#5d6279', 1], ['#686378', 2]].map(([b, k]) => facadeMat('stone', k * 1213, b));
  const pick = (a) => a[Math.floor(rnd() * a.length)];

  // ------------------------------------------------------------- accumulateurs (fusion par matériau)
  const buckets = new Map(), colored = [];
  const M = (x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
    new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new V3(sx, sy, sz));
  const mul = (...m) => { const r = new THREE.Matrix4(); m.forEach((x) => r.multiply(x)); return r; };
  function put(mat, geo, ...mats) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!g.attributes.normal) g.computeVertexNormals();
    const mm = mul(...mats); g.applyMatrix4(mm); registerGeo(geo, mm);
    if (!buckets.has(mat)) buckets.set(mat, []); buckets.get(mat).push(g);
  }
  const BOX = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const CYL = (r0, r1, h, n = 8) => new THREE.CylinderGeometry(r0, r1, h, n);
  // poutre entre deux points
  function beam(mat, a, b, t = 0.3) { const v = new V3().subVectors(b, a), L = v.length(); if (L < 0.01) return;
    put(mat, BOX(t, L, t), new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), v.normalize()), new V3(1, 1, 1))); }
  const glowSprite = (x, y, z, s = 5) => { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: '#ffb35c', transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); g.position.set(x, y, z); g.scale.setScalar(s); group.add(g); };

  const foot = []; // { x, z, r, top }
  const reg = (x, z, r, top) => foot.push({ x, z, r, top });
  const free = (x, z, r) => foot.every((f) => Math.hypot(f.x - x, f.z - z) > f.r + r);
  const emitters = [], built = []; // built : bâtiments posés (pour les tuyaux qui enjambent les rues)

  // ------------------------------------------------------------- volumes de collision, au plus près de la géométrie
  // Chaque boîte posée devient une boîte orientée (OBB) aux dimensions exactes ; cylindres/cônes verticaux → troncs de cône ;
  // toits à deux pans → prismes ; falaises → profil réel de chaque bloc (colonnes, corniche, évasement) ; aiguilles et
  // montagnes → piles de troncs de cône calées sur leurs anneaux. Index spatial en grille pour des requêtes rapides.
  const solids = [], HC = 12, hgrid = new Map();
  function addSolid(sd, x0, z0, x1, z1) {
    solids.push(sd);
    for (let gx = Math.floor(x0 / HC); gx <= Math.floor(x1 / HC); gx++) for (let gz = Math.floor(z0 / HC); gz <= Math.floor(z1 / HC); gz++) {
      const k = gx * 100003 + gz; let l = hgrid.get(k); if (!l) hgrid.set(k, (l = [])); l.push(sd); }
  }
  const _bb = new THREE.Box3(), _c = new V3(), _h = new V3();
  function addOBB(cx, cy, cz, ax, hx, hy, hz) { // ax : [X, Y, Z] unitaires
    const ex = Math.abs(ax[0].x) * hx + Math.abs(ax[1].x) * hy + Math.abs(ax[2].x) * hz, ez = Math.abs(ax[0].z) * hx + Math.abs(ax[1].z) * hy + Math.abs(ax[2].z) * hz;
    addSolid({ t: 0, c: new V3(cx, cy, cz), ax, h: [hx, hy, hz] }, cx - ex, cz - ez, cx + ex, cz + ez);
  }
  function addFrustum(x, z, y0, y1, r0, r1) { if (y1 - y0 < 0.05) return; const r = Math.max(r0, r1); addSolid({ t: 1, x, z, y0, y1, r0, r1 }, x - r, z - r, x + r, z + r); }
  function registerGeo(geo, m) {
    const ty = geo.type;
    if (ty === 'ExtrudeGeometry' || ty === 'SphereGeometry' || ty === 'IcosahedronGeometry') { addConvex(geo, m); return; }
    if (ty !== 'BoxGeometry' && ty !== 'CylinderGeometry' && ty !== 'ConeGeometry') return;
    if (!geo.boundingBox) geo.computeBoundingBox(); _bb.copy(geo.boundingBox); _bb.getCenter(_c); _bb.getSize(_h).multiplyScalar(0.5);
    const e = m.elements, X = new V3(e[0], e[1], e[2]), Y = new V3(e[4], e[5], e[6]), Z = new V3(e[8], e[9], e[10]);
    const sx = X.length(), sy = Y.length(), sz = Z.length(); X.divideScalar(sx); Y.divideScalar(sy); Z.divideScalar(sz);
    const hx = _h.x * sx, hy = _h.y * sy, hz = _h.z * sz, srt = [hx, hy, hz].sort((a, b) => a - b);
    if (srt[1] < 0.2) return; // fils, cordes, rambardes fines : on les ignore
    const c = _c.clone().applyMatrix4(m);
    if (ty !== 'BoxGeometry') { addPolytope(geo, m); return; }
    addOBB(c.x, c.y, c.z, [X, Y, Z], hx, hy, hz);
  }
  // cylindre / cône (prisme ou pyramide à n pans, quelle que soit son orientation) → polyèdre convexe exact : un plan par
  // face latérale + couvercles (+ plan de coupe pour les demi-cylindres)
  function addPolytope(geo, m) {
    const p = geo.parameters, n = p.radialSegments, pos = geo.attributes.position, open = p.openEnded;
    const ring = (row) => { const out = []; for (let k = 0; k <= n; k++) out.push(new V3().fromBufferAttribute(pos, row * (n + 1) + k).applyMatrix4(m)); return out; };
    const top = ring(0), bot = ring(p.heightSegments || 1), pts = [...top, ...bot];
    const cen = pts.reduce((a, q) => a.add(q), new V3()).multiplyScalar(1 / pts.length), planes = [];
    const plane = (a, b, c) => { const nn = new V3().subVectors(b, a).cross(new V3().subVectors(c, a)); if (nn.lengthSq() < 1e-10) return; nn.normalize(); let d = nn.dot(a); if (nn.dot(cen) - d > 0) { nn.negate(); d = -d; } planes.push([nn, d]); };
    for (let k = 0; k < n; k++) { if (top[k].distanceToSquared(top[k + 1]) > 1e-8) plane(top[k], top[k + 1], bot[k]); else plane(top[k], bot[k], bot[k + 1]); }
    const full = Math.abs((p.thetaLength ?? Math.PI * 2) - Math.PI * 2) < 1e-4;
    if (!full) plane(top[0], bot[0], top[n].clone().lerp(bot[n], 0.5).add(new V3().subVectors(top[0], bot[0]).multiplyScalar(0.001)));
    if (!open) { if (top[0].distanceToSquared(top[Math.floor(n / 2)]) > 1e-6) plane(top[0], top[Math.floor(n / 3)], top[Math.floor((2 * n) / 3)]); plane(bot[0], bot[Math.floor(n / 3)], bot[Math.floor((2 * n) / 3)]); }
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (const q of pts) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); }
    addSolid({ t: 5, planes }, x0, z0, x1, z1);
  }
  // forme convexe quelconque (sheds en dents de scie, pignons, dômes de cuves, petites pièces) : un plan par face distincte
  function addConvex(geo, m) {
    if (!geo.boundingBox) geo.computeBoundingBox(); const sz = geo.boundingBox.getSize(new V3()); if ([sz.x, sz.y, sz.z].sort((a, b) => a - b)[1] < 0.4) return;
    const pos = geo.attributes.position, idx = geo.index, nT = (idx ? idx.count : pos.count) / 3, vs = [];
    for (let i = 0; i < pos.count; i++) vs.push(new V3().fromBufferAttribute(pos, i).applyMatrix4(m));
    const cen = vs.reduce((a, q) => a.add(q), new V3()).multiplyScalar(1 / vs.length), planes = [], seen = new Set();
    for (let t = 0; t < nT; t++) {
      const ia = idx ? idx.getX(t * 3) : t * 3, ib = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, ic = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      const nn = new V3().subVectors(vs[ib], vs[ia]).cross(new V3().subVectors(vs[ic], vs[ia])); if (nn.lengthSq() < 1e-10) continue; nn.normalize();
      let d = nn.dot(vs[ia]); if (nn.dot(cen) - d > 0) { nn.negate(); d = -d; }
      const key = `${Math.round(nn.x * 50)},${Math.round(nn.y * 50)},${Math.round(nn.z * 50)},${Math.round(d * 20)}`; if (seen.has(key)) continue; seen.add(key); planes.push([nn, d]);
      if (planes.length > 60) break;
    }
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (const q of vs) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); }
    addSolid({ t: 5, planes }, x0, z0, x1, z1);
  }
  // roche en anneaux (falaise d'un bloc, mur de terrasse, aiguille, montagne) : on teste la VRAIE surface triangulée —
  // rayon horizontal depuis l'axe, à la hauteur du point, contre les triangles voisins → rayon exact de la paroi
  function addRingSolid(rows, ctr, flatTop) {
    const N = rows[0].length, ys = rows.map((r) => r.reduce((a, q) => a + q.y, 0) / N);
    const off = rows.map((r) => Math.atan2(r[0].z - ctr.z, r[0].x - ctr.x));
    let R = 0; for (const r of rows) for (const q of r) R = Math.max(R, Math.hypot(q.x - ctr.x, q.z - ctr.z));
    addSolid({ t: 4, rows, ctr, ys, off, N, flat: flatTop, top: ys[0] }, ctr.x - R, ctr.z - R, ctr.x + R, ctr.z + R);
  }
  const _e1 = new V3(), _e2 = new V3(), _pv = new V3(), _tv = new V3(), _qv = new V3(), _D = new V3(), _O = new V3();
  function rayTri(a, b, c) { // rayon _O + t·_D (horizontal) contre le triangle abc → t ou -1
    _e1.subVectors(b, a); _e2.subVectors(c, a); _pv.crossVectors(_D, _e2); const det = _e1.dot(_pv); if (Math.abs(det) < 1e-9) return -1;
    const inv = 1 / det; _tv.subVectors(_O, a); const u = _tv.dot(_pv) * inv; if (u < -1e-6 || u > 1 + 1e-6) return -1;
    _qv.crossVectors(_tv, _e1); const v = _D.dot(_qv) * inv; if (v < -1e-6 || u + v > 1 + 1e-6) return -1; return _e2.dot(_qv) * inv;
  }
  function ringPen(sd, x, y, z) {
    if (y > sd.top + 0.01 || y < sd.ys[sd.ys.length - 1]) return null;
    const dx = x - sd.ctr.x, dz = z - sd.ctr.z, dist = Math.hypot(dx, dz), th = Math.atan2(dz, dx);
    _O.set(sd.ctr.x, y, sd.ctr.z); _D.set(Math.cos(th), 0, Math.sin(th));
    let r0 = 0; while (r0 < sd.ys.length - 2 && sd.ys[r0 + 1] > y) r0++;
    let hitT = -1, hn = null;
    for (let r = Math.max(0, r0 - 1); r <= Math.min(sd.rows.length - 2, r0 + 1) && hitT < 0; r++) {
      const A = sd.rows[r], B = sd.rows[r + 1], N = sd.N, ic = Math.floor(((((th - sd.off[r]) / (Math.PI * 2)) % 1) + 1) % 1 * N);
      for (let di = -2; di <= 2 && hitT < 0; di++) {
        const i = (ic + di + N) % N, j = (i + 1) % N;
        for (const [a, b, c] of [[A[i], B[i], A[j]], [A[j], B[i], B[j]]]) { const t = rayTri(a, b, c); if (t >= 0) { hitT = t; hn = new V3().subVectors(b, a).cross(new V3().subVectors(c, a)).normalize(); if (hn.x * _D.x + hn.z * _D.z < 0) hn.negate(); break; } }
      }
    }
    if (hitT < 0 || dist >= hitT) return null;
    const dr = (hitT - dist) * Math.max(0.2, Math.abs(hn.x * _D.x + hn.z * _D.z)), dt = sd.flat ? sd.top - y : Infinity;
    return dt < dr ? [dt, 0, 1, 0] : [dr, hn.x, hn.y, hn.z];
  }
  function addPrism(P, w, d, h, rh) { // toit à deux pans : faîtage selon l'axe x de P (longueur w), portée d
    const e = P.elements, v = new V3(e[0], e[1], e[2]).normalize(), u = new V3(e[8], e[9], e[10]).normalize(), c = new V3(0, h, 0).applyMatrix4(P);
    const r = Math.hypot(w / 2, d / 2);
    addSolid({ t: 2, c, u, v, half: d / 2, len2: w / 2, rh }, c.x - r, c.z - r, c.x + r, c.z + r); // pignon exact (les pans de neige sont des boîtes)
  }
  function addBox(x, y0, z, w, h, d, ry = 0) { const cs = Math.cos(ry), sn = Math.sin(ry); addOBB(x, y0 + h / 2, z, [new V3(cs, 0, -sn), new V3(0, 1, 0), new V3(sn, 0, cs)], w / 2, h / 2, d / 2); }
  function addSegment(a, b, w, h) { // poutre / tablier entre deux points (épaisseur h, largeur w)
    const X = new V3().subVectors(b, a), L = X.length(); if (L < 0.01) return; X.divideScalar(L);
    const Z = new V3(-X.z, 0, X.x).normalize(), Y = new V3().crossVectors(Z, X).normalize(), c = a.clone().add(b).multiplyScalar(0.5);
    addOBB(c.x, c.y, c.z, [X, Y, Z], L / 2, h / 2, w / 2);
  }
  // profil (rapport au bord) de la falaise d'un bloc à l'angle a et à la hauteur y
  function cliffK(c, a, y) {
    const lv = c.levels, n = c.col.length, f = ((((a / (Math.PI * 2)) % 1) + 1) % 1) * n, i0 = Math.floor(f) % n, t = f - Math.floor(f), col = c.col[i0] * (1 - t) + c.col[(i0 + 1) % n] * t;
    for (let i = 0; i < lv.length - 1; i++) if (y <= lv[i][0] && y >= lv[i + 1][0]) {
      const s = (lv[i][0] - y) / (lv[i][0] - lv[i + 1][0] || 1), k0 = lv[i][1] * (lv[i][2] ? col : 1), k1 = lv[i + 1][1] * (lv[i + 1][2] ? col : 1);
      return k0 + (k1 - k0) * s;
    }
    return y > lv[0][0] ? 0 : lv[lv.length - 1][1] * col;
  }
  const _q = new V3();
  function penetration(sd, x, y, z) { // → [profondeur, nx, ny, nz] ou null
    if (sd.t === 0) {
      _q.set(x - sd.c.x, y - sd.c.y, z - sd.c.z); let best = null;
      for (let i = 0; i < 3; i++) { const l = _q.dot(sd.ax[i]), d = sd.h[i] - Math.abs(l); if (d <= 0) return null; if (!best || d < best[0]) best = [d, i, Math.sign(l) || 1]; }
      const a = sd.ax[best[1]]; return [best[0], a.x * best[2], a.y * best[2], a.z * best[2]];
    }
    if (sd.t === 1) {
      if (y < sd.y0 || y > sd.y1) return null;
      const dx = x - sd.x, dz = z - sd.z, dist = Math.hypot(dx, dz), r = sd.r0 + (sd.r1 - sd.r0) * ((y - sd.y0) / (sd.y1 - sd.y0));
      if (dist >= r) return null; const dr = r - dist, dt = sd.y1 - y;
      return dt < dr ? [dt, 0, 1, 0] : [dr, dx / (dist || 1), 0, dz / (dist || 1)];
    }
    if (sd.t === 2) {
      const rx = x - sd.c.x, ry = y - sd.c.y, rz = z - sd.c.z, uu = rx * sd.u.x + rz * sd.u.z, vv = rx * sd.v.x + rz * sd.v.z;
      if (ry < 0 || ry > sd.rh || Math.abs(vv) > sd.len2) return null;
      const lim = sd.half * (1 - ry / sd.rh); if (Math.abs(uu) >= lim) return null;
      const L = Math.hypot(sd.rh, sd.half), dS = ((lim - Math.abs(uu)) * sd.rh) / L, dE = sd.len2 - Math.abs(vv), sg = Math.sign(uu) || 1;
      if (dE < dS) { const g = Math.sign(vv) || 1; return [dE, sd.v.x * g, 0, sd.v.z * g]; }
      return [dS, (sd.u.x * sg * sd.rh) / L, sd.half / L, (sd.u.z * sg * sd.rh) / L];
    }
    if (sd.t === 4) return ringPen(sd, x, y, z);
    if (sd.t === 5) { let best = null; for (const [nn, d] of sd.planes) { const dd = d - (nn.x * x + nn.y * y + nn.z * z); if (dd <= 0) return null; if (!best || dd < best[0]) best = [dd, nn.x, nn.y, nn.z]; } return best; }
    // t === 3 : bloc rocheux (paroi + terrasse haute)
    const c = sd.c, dx = x - c.x, dz = z - c.z, a = Math.atan2(dz, dx), dist = Math.hypot(dx, dz), R = rAt(c, a), k = dist / Math.max(R, 0.01);
    let best = null;
    if (y <= c.h) { const kl = cliffK(c, a, y); if (k < kl) { const dr = (kl - k) * R, dt = c.h - y; best = dt < dr ? [dt, 0, 1, 0] : [dr, dx / (dist || 1), 0, dz / (dist || 1)]; } }
    else if (c.up && y <= c.h + c.up.dh && k < c.up.s) { const dr = (c.up.s - k) * R, dt = c.h + c.up.dh - y; best = dt < dr ? [dt, 0, 1, 0] : [dr, dx / (dist || 1), 0, dz / (dist || 1)]; }
    return best;
  }

  // ------------------------------------------------------------- géométrie rocheuse à couleurs de sommets
  const rockC = [C('#5a5f78'), C('#666b85'), C('#4d5168'), C('#6f6a86')], snowC = C('#eef1fa');
  function ringMesh(rows, ctr, colorFn) {
    // enroulement constant pour toute la surface (orientation décidée une seule fois) : les faces quasi horizontales
    // (corniches, gradins) gardent leur normale vers le haut au lieu d'être retournées → plus de trous vus d'en haut
    const N = rows[0].length, tris = [];
    for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < N; i++) {
      const a = rows[r][i], b = rows[r][(i + 1) % N], c = rows[r + 1][i], d = rows[r + 1][(i + 1) % N];
      tris.push([a, c, b], [b, c, d]);
    }
    const n = new V3(), e1 = new V3(), e2 = new V3(); let score = 0;
    for (const [a, b, c] of tris) { e1.subVectors(b, a); e2.subVectors(c, a); n.crossVectors(e1, e2); const mx = (a.x + b.x + c.x) / 3 - ctr.x, mz = (a.z + b.z + c.z) / 3 - ctr.z; score += n.x * mx + n.z * mz; }
    const flip = score < 0, pos = [], col = [];
    for (let [a, b, c] of tris) {
      if (flip) { const t = b; b = c; c = t; }
      e1.subVectors(b, a); e2.subVectors(c, a); n.crossVectors(e1, e2).normalize();
      const cc = colorFn(n, a.clone().add(b).add(c).multiplyScalar(1 / 3));
      for (const p of [a, b, c]) { pos.push(p.x, p.y, p.z); col.push(cc.r, cc.g, cc.b); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    colored.push(g);
  }
  const rockColor = (n) => (n.y > 0.5 ? snowC : rockC[Math.floor(rnd() * 4)]);
  const capShape = (pts, y) => put(snow, new THREE.ShapeGeometry(new THREE.Shape(pts.map((p) => new THREE.Vector2(p.x, -p.z)))).rotateX(-Math.PI / 2), M(0, y + 0.02, 0));

  // falaises : parois verticales en colonnes (chaque colonne garde son relief sur toute la hauteur), corniches enneigées
  for (const c of CELLS) {
    const N = 56, col = []; for (let i = 0; i < N; i++) col.push(0.94 + rnd() * 0.12);
    const ledge = c.h - 18 - rnd() * 20;
    c.col = col; c.ledge = ledge; // gardés pour coller les cascades à la paroi
    // [hauteur, rapport au bord, relief des colonnes, jeu vertical] — pas de jeu vertical près des corniches : les anneaux
    // ne doivent jamais se croiser (sinon faces retournées = trous)
    const levels = c.levels = [[c.h, 1.0, 0, 0], [c.h - 4, 1.01, 0.4, 0], [ledge + 1, 1.02, 1, 0], [ledge, 1.09, 1, 0], [ledge - 2, 1.09, 1, 0], [ledge - 30, 1.11, 1, 5], [-120, 1.16, 1, 8], [-240, 1.26, 1, 0]];
    const rows = levels.map(([y, k, jit, yj]) => { const row = [];
      for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, kk = k * (jit ? col[i] * (0.985 + rnd() * 0.03) : 1), p = ptC(c, a, kk, y + (rnd() - 0.5) * yj); row.push(p); }
      return row; });
    ringMesh(rows, new V3(c.x, 0, c.z), rockColor); c.cliffGeo = colored[colored.length - 1]; // gardée pour plaquer les cascades
    capShape(rows[0], c.h); // dessus = exactement l'anneau du haut de la falaise (pas de fente entre les deux)
    addRingSolid(rows, new V3(c.x, 0, c.z), true); // la falaise réelle (tous ses sommets)
    if (c.up) { // terrasse haute : mur de soutènement en pierre appareillée
      const N2 = 64, t2 = [], b2 = [];
      for (let i = 0; i < N2; i++) { const p = ptC(c, (i / N2) * Math.PI * 2, c.up.s, c.h + c.up.dh); t2.push(p); const q = p.clone(); q.y = c.h - 0.3; b2.push(q); }
      const wc = [C('#6a6e86'), C('#5b5f77')];
      ringMesh([t2, b2], new V3(c.x, 0, c.z), (n, mid) => (n.y > 0.55 ? snowC : wc[Math.floor(mid.y / 2.2 + 50) % 2])); addRingSolid([t2, b2], new V3(c.x, 0, c.z), true);
      capShape(t2, c.h + c.up.dh);
    }
  }

  // ------------------------------------------------------------- aiguilles d'amarrage (CONTACT, GRAPHIC DESIGN) et petites aiguilles
  const SPIRES = [
    { x: -158, z: -168, top: 62, r: 11, pad: true },
    { x: 46, z: -206, top: 84, r: 11, pad: true },
    { x: -175, z: -20, top: -10, r: 12 }, { x: 160, z: -128, top: 4, r: 11 }, { x: 128, z: 74, top: -16, r: 13 }, { x: -120, z: 84, top: -12, r: 11 }
  ];
  for (const S of SPIRES) {
    const N = 9, hs = [S.top, S.top - 2, S.top - 16, S.top - 46, -110, -240], rs = [0.6, 0.66, 0.78, 0.88, 1.05, 1.4];
    const rows = hs.map((y, ri) => { const row = []; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 + ri * 0.15, r = S.r * rs[ri] * (0.85 + rnd() * 0.3); row.push(new V3(S.x + Math.cos(a) * r, y + (ri ? (rnd() - 0.5) * 3 : 0), S.z + Math.sin(a) * r)); } return row; });
    ringMesh(rows, new V3(S.x, 0, S.z), rockColor); capShape(rows[0], S.top);
    addRingSolid(rows, new V3(S.x, 0, S.z), true);
    reg(S.x, S.z, S.r * 0.7, S.top + 2);
  }

  // ------------------------------------------------------------- montagnes enneigées autour (basse-poly, pics exagérés)
  {
    const peaks = [];
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * Math.PI * 2 + rnd() * 0.25, d = 520 + rnd() * 480, x = center.x + Math.cos(a) * d, z = center.z + Math.sin(a) * d * 0.9;
      const R = 70 + rnd() * 110, H = 70 + rnd() * 170 * (z < center.z ? 1.2 : 0.8);
      peaks.push([x, z, R, H]);
      for (let s = 0; s < 2; s++) if (rnd() < 0.6) { const b = rnd() * 6.3; peaks.push([x + Math.cos(b) * R * 0.7, z + Math.sin(b) * R * 0.7, R * 0.55, H * (0.45 + rnd() * 0.3)]); }
    }
    for (const [x, z, R, H] of peaks) {
      const N = 9, rows = [[0.0, H], [0.22, H * 0.78], [0.48, H * 0.48], [0.78, H * 0.16], [1.0, -70]].map(([f, y], ri) => {
        const row = []; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 + ri * 0.3, r = R * f * (ri ? 0.75 + rnd() * 0.5 : 1); row.push(new V3(x + Math.cos(a) * r, y + (ri && ri < 4 ? (rnd() - 0.5) * H * 0.12 : 0), z + Math.sin(a) * r)); } return row; });
      ringMesh(rows, new V3(x, 0, z), (n, mid) => (n.y > 0.42 || mid.y > H * 0.62 ? snowC : rockC[Math.floor(rnd() * 4)]));
      addRingSolid(rows, new V3(x, 0, z), false);
      reg(x, z, R * 0.55, H * 0.8);
    }
  }

  // ------------------------------------------------------------- briques de construction
  function gableRoof(P, w, d, h, rh, eaves = true) {
    const a = Math.atan2(rh, d / 2), L = Math.hypot(d / 2, rh) + 1.0;
    for (const s of [-1, 1]) {
      const cz = s * (d / 4 + 0.25), cy = h + rh / 2;
      put(snow, BOX(w + 1.4, 0.7, L), P, M(0, cy + 0.35, cz, 0, s * a));
      if (eaves) put(timber, BOX(w + 1.6, 0.35, L + 0.2), P, M(0, cy - 0.1, cz, 0, s * a));
    }
    const sh = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, rh)]);
    const gg = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }); gg.translate(0, 0, -w / 2);
    put(plaster, gg, P, M(0, h, 0, Math.PI / 2));
    addPrism(P, w, d, h, rh);
  }
  function pyramidRoof(P, w, y, h) { // flèche à 4 pans enneigée + épi en laiton
    put(slate, new THREE.ConeGeometry(w * 0.78, h, 4), P, M(0, y + h / 2, 0, Math.PI / 4));
    put(snow, new THREE.ConeGeometry(w * 0.5, h * 0.62, 4), P, M(0, y + h * 0.62, 0, Math.PI / 4));
    put(brass, new THREE.IcosahedronGeometry(0.45, 0), P, M(0, y + h + 0.4, 0));
  }
  function chimney(P, x, y, z, h = 4, smoke = true) {
    put(stoneDark, BOX(1.4, h, 1.4), P, M(x, y + h / 2, z)); put(snow, BOX(1.8, 0.35, 1.8), P, M(x, y + h + 0.2, z));
    if (smoke) emitters.push({ p: new V3(x, y + h + 0.5, z).applyMatrix4(P), n: 3, s: 0.6 });
  }
  // maison étroite, haute et penchée vers le vide ; pignon sur la pente, encorbellement, lucarnes
  function house(x, y, z, ry, w, d, h) {
    const P = M(x, y, z, ry), mat = pick(houseMats);
    put(stoneDark, BOX(w + 0.3, 2.6, d + 0.3), P, M(0, 1.3, 0));
    const j = h > 11 && rnd() < 0.7, j2 = j && h > 17 && rnd() < 0.6;
    let top = 2.6, ww = w, dd = d;
    const floors = j2 ? [[w, d, 4.2], [w + 0.8, d + 0.8, 4.4], [w + 1.5, d + 1.5, h - 11.2]] : j ? [[w, d, 4.4], [w + 0.9, d + 0.9, h - 7]] : [[w, d, h - 2.6]];
    for (const [fw, fd, fh] of floors) { put(mat, BOX(fw, fh, fd), P, M(0, top + fh / 2, 0)); if (fw > w) put(timber, BOX(fw + 0.2, 0.4, fd + 0.2), P, M(0, top + 0.1, 0)); top += fh; ww = fw; dd = fd; }
    const rh = ww * (0.95 + rnd() * 0.45);
    gableRoof(mul(P, M(0, 0, 0, Math.PI / 2)), dd, ww, top, rh);
    if (rnd() < 0.5) { const dz = dd * 0.1; put(mat, BOX(2.2, 2.4, 2.2), P, M(ww * 0.28, top + rh * 0.35, dz)); pyramidRoof(mul(P, M(ww * 0.28, 0, dz)), 2.6, top + rh * 0.35 + 1.2, 2.2); }
    chimney(P, -ww * 0.22, top + rh * 0.3, -dd * 0.25, 3 + rnd() * 2, rnd() < 0.28);
    put(timber, BOX(1.8, 3.2, 0.4), P, M(-w * 0.2, 1.6, d / 2 + 0.2));
    if (rnd() < 0.5) put(warm, BOX(0.45, 0.45, 0.45), P, M(-w * 0.2 + 1.5, 3.2, d / 2 + 0.4));
    reg(x, z, Math.hypot(w, d) * 0.42, y + top + rh + 1); built.push({ x, z, y, top: y + top, c: null });
  }
  // tour effilée (pierre ou colombages) à flèche pointue
  function slenderTower(x, y, z, ry, w, h) {
    const P = M(x, y, z, ry), mat = rnd() < 0.5 ? pick(stoneMats) : pick(houseMats);
    put(mat, BOX(w, h, w), P, M(0, h / 2, 0)); put(stoneDark, BOX(w + 0.8, 0.8, w + 0.8), P, M(0, h, 0));
    put(mat, BOX(w + 1.4, 3, w + 1.4), P, M(0, h + 1.5, 0)); // étage en surplomb
    pyramidRoof(P, w + 1.6, h + 3, w * 2.2 + rnd() * 4);
    reg(x, z, w * 0.8, y + h + 3 + w * 2.4); built.push({ x, z, y, top: y + h });
  }
  function pipe(P, a, b, r = 0.7) {
    const v = new V3().subVectors(b, a), L = v.length(), mid = a.clone().add(b).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), v.normalize());
    put(copper, CYL(r, r, L, 8), P, new THREE.Matrix4().compose(mid, q, new V3(1, 1, 1)));
    for (const p of [a, b]) put(copper, CYL(r * 1.35, r * 1.35, 0.7, 8), P, new THREE.Matrix4().compose(p, q, new V3(1, 1, 1)));
  }
  const I = new THREE.Matrix4();
  const gearGeoCache = new Map();
  function gearGeo(r, teeth) {
    const key = `${r}|${teeth}`; if (gearGeoCache.has(key)) return gearGeoCache.get(key);
    const s = new THREE.Shape(), td = r * 0.16, n = teeth * 4;
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, rr = (i % 4 < 2) ? r : r - td; i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    const hole = new THREE.Path(); hole.absarc(0, 0, r * 0.25, 0, Math.PI * 2, true); s.holes.push(hole);
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2 + 0.3, hp = new THREE.Path(); hp.absarc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.16, 0, Math.PI * 2, true); s.holes.push(hp); }
    const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, -0.5);
    gearGeoCache.set(key, g); return g;
  }
  const deco = new THREE.Group(); group.add(deco);
  function gear(parent, x, y, z, ry, r, teeth, speed, mat = copper) {
    const m = new THREE.Mesh(gearGeo(r, teeth), mat); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m);
    m.add(new THREE.Mesh(CYL(r * 0.22, r * 0.22, 1.8, 8).rotateX(Math.PI / 2), brass));
    anim.push((t, dt) => { m.rotation.z += speed * dt; });
  }
  function factory(x, y, z, ry, w, d, h, opt = {}) {
    const P = M(x, y, z, ry), mat = pick(stoneMats);
    put(mat, BOX(w, h, d), P, M(0, h / 2, 0));
    if (opt.saw) {
      const n = Math.max(2, Math.round(w / 5)), sw = w / n;
      for (let k = 0; k < n; k++) {
        const g = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(sw, 0), new THREE.Vector2(sw, 3)]), { depth: d, bevelEnabled: false }); g.translate(-sw / 2, 0, -d / 2);
        put(snow, g, P, M(-w / 2 + sw / 2 + k * sw, h, 0)); put(warm, BOX(0.2, 2.2, d - 1), P, M(-w / 2 + (k + 1) * sw - 0.15, h + 1.4, 0));
      }
    } else if (opt.vault) {
      put(iron, new THREE.CylinderGeometry(d * 0.42, d * 0.42, w * 0.9, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2), P, M(0, h, 0, Math.PI / 2));
      for (let k = -2; k <= 2; k++) put(snow, BOX(0.5, 0.5, d * 0.8), P, M(k * w * 0.18, h + d * 0.42, 0));
    } else { put(stoneDark, BOX(w + 0.8, 1, d + 0.8), P, M(0, h + 0.5, 0)); put(snow, BOX(w + 0.6, 0.5, d + 0.6), P, M(0, h + 1.25, 0)); }
    const nCh = opt.chimneys ?? 1, chH = opt.chH ?? 18;
    for (let k = 0; k < nCh; k++) {
      const cx = (nCh === 1 ? w * 0.28 : (k - (nCh - 1) / 2) * 4.6), cz = -d * 0.22, hh = chH * (0.85 + rnd() * 0.35);
      put(iron, CYL(1.2, 1.9, hh, 10), P, M(cx, h + hh / 2, cz));
      for (const f of [0.35, 0.7, 0.98]) put(copper, CYL(1.9, 1.9, 0.8, 10), P, M(cx, h + hh * f, cz));
      emitters.push({ p: new V3(cx, h + hh + 1, cz).applyMatrix4(P), n: 6, s: 1.3 });
    }
    for (let k = 0; k < (opt.pipes ?? 2); k++) { const px = (k - 0.5) * (w / 3), tp = h * (0.5 + 0.4 * rnd());
      pipe(P, new V3(px, 0.4, d / 2 + 1.1), new V3(px, tp, d / 2 + 1.1), 0.6); put(copper, new THREE.TorusGeometry(1.5, 0.6, 6, 8, Math.PI / 2), P, M(px, tp, d / 2 - 0.4, Math.PI / 2)); }
    if (opt.tank) { put(copper, CYL(2.6, 2.6, 6, 12), P, M(w / 2 + 3.2, 3, 0)); put(iron, new THREE.SphereGeometry(2.6, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), P, M(w / 2 + 3.2, 6, 0)); }
    reg(x, z, Math.hypot(w + (opt.tank ? 7 : 0), d) * 0.45, y + h + (nCh ? chH * 1.2 : 3)); built.push({ x, z, y, top: y + h });
  }
  // tour d'horloge exagérée : très haute, cadrans sur 4 faces, tourelles d'angle, flèche, grue accrochée
  const dialTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#3a2d22'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.fillStyle = '#efe0bd'; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill();
    g.strokeStyle = '#7a5a2e'; g.lineWidth = 4; g.beginPath(); g.arc(128, 128, 96, 0, 7); g.stroke();
    g.fillStyle = '#3a2d22'; g.font = '700 22px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((r, i) => { const a = (i / 12) * Math.PI * 2; g.fillText(r, 128 + Math.sin(a) * 82, 128 - Math.cos(a) * 82); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const dialMat = new THREE.MeshStandardMaterial({ map: dialTex, emissiveMap: dialTex, emissive: '#ffffff', emissiveIntensity: 0.6, roughness: 0.6 });
  function clockTower(x, y, z, ry, w, h) {
    const P = M(x, y, z, ry);
    put(stoneMats[0], BOX(w, h, w), P, M(0, h / 2, 0));
    put(stoneDark, BOX(w + 2, 4, w + 2), P, M(0, 2, 0));
    put(stoneMats[1], BOX(w + 2.4, 9, w + 2.4), P, M(0, h + 4.5, 0)); // chambre de l'horloge en surplomb
    put(stoneDark, BOX(w + 3, 1, w + 3), P, M(0, h, 0)); put(stoneDark, BOX(w + 3, 1, w + 3), P, M(0, h + 9, 0));
    pyramidRoof(P, w + 3, h + 9.5, w * 2.4);
    for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const tx = dx * (w / 2 + 1.4), tz = dz * (w / 2 + 1.4);
      put(stone, CYL(1.1, 1.1, 6, 8), P, M(tx, h + 12, tz)); put(slate, new THREE.ConeGeometry(1.5, 5, 8), P, M(tx, h + 17.5, tz)); put(snow, new THREE.ConeGeometry(1, 3, 8), P, M(tx, h + 18.2, tz)); }
    const R = w * 0.38;
    for (let f = 0; f < 4; f++) {
      const face = new THREE.Group(); face.position.set(x, y + h + 4.5, z); face.rotation.y = ry + (f * Math.PI) / 2; deco.add(face);
      const dial = new THREE.Mesh(new THREE.CircleGeometry(R, 32), dialMat); dial.position.z = w / 2 + 1.25; face.add(dial);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(R + 0.1, 0.35, 6, 32), brass); ring.position.z = w / 2 + 1.3; face.add(ring);
      const hand = (L, wd) => { const p = new THREE.Group(); p.position.z = w / 2 + 1.5; const m = new THREE.Mesh(BOX(wd, L, 0.2), timber); m.position.y = L / 2 - 0.3; p.add(m); face.add(p); return p; };
      const hh = hand(R * 0.55, 0.5), mh = hand(R * 0.82, 0.32);
      anim.push(() => { const now = new Date(), mn = now.getMinutes() + now.getSeconds() / 60, hr = (now.getHours() % 12) + mn / 60; mh.rotation.z = -(mn / 60) * Math.PI * 2; hh.rotation.z = -(hr / 12) * Math.PI * 2; });
    }
    for (const s of [-1, 1]) pipe(P, new V3(s * (w / 2 + 0.9), 0.3, w / 2 - 1), new V3(s * (w / 2 + 0.9), h * 0.85, w / 2 - 1), 0.75);
    const gg = new THREE.Group(); gg.position.set(x, y, z); gg.rotation.y = ry; deco.add(gg);
    gear(gg, -w * 0.18, h * 0.5, w / 2 + 0.7, 0, w * 0.26, 11, 0.4); gear(gg, w * 0.22, h * 0.38, w / 2 + 0.7, 0, w * 0.18, 8, -0.56, brass);
    reg(x, z, w * 0.9, y + h + 9.5 + w * 2.4); built.push({ x, z, y, top: y + h });
  }
  function stairs(x, y, z, ry, h, len, w = 3.4) {
    const P = M(x, y, z, ry), n = Math.max(2, Math.round(h / 0.8));
    for (let i = 0; i < n; i++) put(stone, BOX(w, (i + 1) * (h / n), len / n + 0.05), P, M(0, ((i + 1) * (h / n)) / 2, -len / 2 + (i + 0.5) * (len / n)));
    reg(x, z, Math.max(w, len) / 2 + 1, y + h);
  }
  // échafaudage en bois (tour à croisillons)
  function scaffold(x, z, y0, y1, w = 3) {
    const n = Math.max(1, Math.round((y1 - y0) / 4.5)), dh = (y1 - y0) / n;
    for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) beam(wood, new V3(x + dx * w / 2, y0, z + dz * w / 2), new V3(x + dx * w / 2, y1, z + dz * w / 2), 0.35);
    for (let i = 0; i <= n; i++) { const y = y0 + i * dh;
      for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) {
        beam(wood, new V3(x + a[0] * w / 2, y, z + a[1] * w / 2), new V3(x + b[0] * w / 2, y, z + b[1] * w / 2), 0.25);
        if (i < n) beam(wood, new V3(x + a[0] * w / 2, y, z + a[1] * w / 2), new V3(x + b[0] * w / 2, y + dh, z + b[1] * w / 2), 0.18);
      } }
    reg(x, z, w, y1 + 1); addBox(x, y0, z, w + 0.4, y1 - y0, w + 0.4);
  }
  // pont : viaduc de pierre (arches + piles qui plongent dans le gouffre)
  function viaduct(a, b, ya, yb) {
    const L = Math.hypot(b.x - a.x, b.z - a.z), ry = Math.atan2(-(b.z - a.z), b.x - a.x), pitch = Math.atan2(yb - ya, L), LL = Math.hypot(L, yb - ya);
    const P = mul(M((a.x + b.x) / 2, (ya + yb) / 2, (a.z + b.z) / 2, ry), M(0, 0, 0, 0, 0, pitch));
    put(stone, BOX(LL + 2, 1.6, 4.4), P, M(0, -0.8, 0)); put(snow, BOX(LL + 2, 0.3, 4.4), P, M(0, 0.1, 0));
    for (const s of [-1, 1]) { put(stone, BOX(LL + 2, 1, 0.6), P, M(0, 0.5, s * 2)); for (let i = 0; i <= LL; i += 2.4) put(stone, BOX(0.7, 0.6, 0.7), P, M(-LL / 2 + i, 1.3, s * 2)); }
    const nA = LL > 22 ? 2 : 1, span = LL / nA;
    for (let k = 0; k < nA; k++) {
      put(stone, new THREE.TorusGeometry(span / 2, 1.1, 5, 12, Math.PI), P, M(-LL / 2 + span / 2 + k * span, -1.6 - span / 2, 0)); // arche (intrados)
      for (const s of [-1, 1]) put(stone, new THREE.TorusGeometry(span / 2, 0.5, 4, 12, Math.PI), P, M(-LL / 2 + span / 2 + k * span, -1.6 - span / 2, s * 1.9));
    }
    // piles : aux extrémités le long de la paroi, et au milieu pour les grands ponts (jusqu'au fond du gouffre)
    const mids = nA === 2 ? [0.5] : [];
    for (const t of mids) { const x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, y = ya + (yb - ya) * t - 1.6 - span / 2;
      put(stone, BOX(3, y + 160, 4), M(x, (y - 160) / 2, z, ry)); }
    for (const t of [0, 1]) { const x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, y = (t ? yb : ya) - 1;
      put(stone, BOX(3.2, 26, 4.6), M(x, y - 13, z, ry)); }
    for (let i = 1; i < 8; i++) { const t = i / 8; reg(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, 3, ya + (yb - ya) * t + 3); }
  }
  // pont métallique en treillis (peut être très pentu)
  function truss(a, b, ya, yb) {
    const L = Math.hypot(b.x - a.x, b.z - a.z), ry = Math.atan2(-(b.z - a.z), b.x - a.x), pitch = Math.atan2(yb - ya, L), LL = Math.hypot(L, yb - ya);
    const P = mul(M((a.x + b.x) / 2, (ya + yb) / 2, (a.z + b.z) / 2, ry), M(0, 0, 0, 0, 0, pitch));
    put(iron, BOX(LL, 0.5, 3.2), P); { const e = P.elements, X = new V3(e[0], e[1], e[2]), Y = new V3(e[4], e[5], e[6]), Z = new V3(e[8], e[9], e[10]), c = new V3(0, 1.5, 0).applyMatrix4(P); addOBB(c.x, c.y, c.z, [X, Y, Z], LL / 2, 1.85, 1.75); }
    const n = Math.max(2, Math.round(LL / 3.5));
    for (const s of [-1, 1]) {
      put(iron, BOX(LL, 0.3, 0.3), P, M(0, 3, s * 1.5));
      for (let i = 0; i <= n; i++) put(iron, BOX(0.25, 3, 0.25), P, M(-LL / 2 + (i / n) * LL, 1.5, s * 1.5));
      for (let i = 0; i < n; i++) { const seg = LL / n; put(iron, BOX(Math.hypot(seg, 3), 0.2, 0.2), P, M(-LL / 2 + (i + 0.5) * seg, 1.5, s * 1.5, 0, 0, (i % 2 ? 1 : -1) * Math.atan2(3, seg))); }
    }
    if (Math.abs(pitch) > 0.25) for (let i = 0; i < n * 2; i++) put(iron, BOX(0.25, 0.3, 3), P, M(-LL / 2 + (i + 0.5) * (LL / (n * 2)), 0.35, 0)); // marches
    for (let i = 1; i < 8; i++) { const t = i / 8; reg(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, 2.5, ya + (yb - ya) * t + 4); }
  }
  // passerelle suspendue en bois (plus bas, d'une paroi à l'autre)
  function ropeBridge(a, b, y) {
    const L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(6, Math.round(L / 1.1)), sag = L * 0.08, ry = Math.atan2(-(b.z - a.z), b.x - a.x);
    const at = (t) => new V3(a.x + (b.x - a.x) * t, y - sag * 4 * t * (1 - t), a.z + (b.z - a.z) * t);
    const side = new V3(-(b.z - a.z), 0, b.x - a.x).normalize().multiplyScalar(1.3);
    for (let i = 0; i < n; i++) { const p = at((i + 0.5) / n); put(wood, BOX(0.8, 0.25, 2.6), M(p.x, p.y, p.z, ry)); }
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const p = at(i / n).add(side.clone().multiplyScalar(s)), q = at((i + 1) / n).add(side.clone().multiplyScalar(s)); p.y += 1.5; q.y += 1.5; beam(timber, p, q, 0.12); }
    for (const t of [0, 1]) { const p = at(t); put(wood, BOX(4, 0.5, 4), M(p.x, p.y - 0.3, p.z, ry)); for (const s of [-1, 1]) beam(wood, p.clone().add(side.clone().multiplyScalar(s)).setY(p.y - 6), p.clone().add(side.clone().multiplyScalar(s)).setY(p.y + 2), 0.4); }
  }
  // grue de quai : mât à croisillons, flèche au-dessus du vide, caisse qui se balance
  function crane(c, a) {
    const p = ptC(c, a, 0.95), o = outward(c, p), y = c.h, H = 9 + rnd() * 8, J = 10 + rnd() * 6, ry = Math.atan2(-o.z, o.x);
    scaffold(p.x, p.z, y, y + H, 2.2);
    const tip = p.clone().addScaledVector(o, J); tip.y = y + H + 1;
    const back = p.clone().addScaledVector(o, -4); back.y = y + H + 1;
    beam(iron, back, tip, 0.6); beam(iron, new V3(p.x, y + H + 4, p.z), tip, 0.2); beam(iron, new V3(p.x, y + H + 4, p.z), back, 0.2);
    beam(iron, new V3(p.x, y + H, p.z), new V3(p.x, y + H + 4, p.z), 0.4);
    put(stoneDark, BOX(2, 2, 2), M(back.x, back.y - 1, back.z, ry));
    const pend = new THREE.Group(); pend.position.copy(tip); deco.add(pend);
    const rope = 6 + rnd() * 10, rp = new THREE.Mesh(BOX(0.12, rope, 0.12), iron); rp.position.y = -rope / 2; pend.add(rp);
    const crate = new THREE.Mesh(BOX(2.2, 1.8, 2.2), wood); crate.position.y = -rope - 0.9; pend.add(crate);
    const lamp = new THREE.Mesh(BOX(0.5, 0.5, 0.5), warm); lamp.position.set(0, -rope - 2.1, 0); pend.add(lamp);
    const ph = rnd() * 6; anim.push((t) => { pend.rotation.z = Math.sin(t * 0.9 + ph) * 0.07; pend.rotation.x = Math.cos(t * 0.7 + ph) * 0.05; });
    reg(p.x, p.z, 4, y + H + 5);
  }
  // monte-charge le long d'une paroi : échafaudage + cabine qui monte et descend
  function lift(c, a) {
    const p = ptC(c, a, 1.0), o = outward(c, p), q = p.clone().addScaledVector(o, 2.4), y0 = c.h - 34 - rnd() * 20;
    scaffold(q.x, q.z, y0, c.h + 4, 3);
    const cab = new THREE.Mesh(BOX(2.4, 2.6, 2.4), copper); deco.add(cab);
    const win = new THREE.Mesh(BOX(2.5, 0.9, 2.5), warm); cab.add(win); win.position.y = 0.3;
    const ph = rnd() * 6; anim.push((t) => { const k = 0.5 - 0.5 * Math.cos(t * 0.18 + ph); cab.position.set(q.x, y0 + 1.5 + k * (c.h + 1 - y0), q.z); });
    put(wood, BOX(4, 0.4, 4), M(q.x, y0, q.z)); // palier bas (départ d'une passerelle vers une corniche)
  }

  // ------------------------------------------------------------- ponts entre tous les blocs voisins
  const bridgeLog = [];
  for (let i = 0; i < CELLS.length; i++) for (let j = i + 1; j < CELLS.length; j++) {
    const A = CELLS[i], B = CELLS[j], pairs = [];
    for (let k = 0; k < NA; k++) { const a = (k / NA) * Math.PI * 2, p = ptC(A, a, 0.97);
      let best = null; for (let m = 0; m < NA; m++) { const q = ptC(B, (m / NA) * Math.PI * 2, 0.97), d = Math.hypot(p.x - q.x, p.z - q.z); if (!best || d < best.d) best = { q, d }; }
      if (best.d < 30) pairs.push({ a, p, q: best.q, d: best.d }); }
    pairs.sort((u, v) => u.d - v.d);
    const chosen = [];
    for (const pr of pairs) { if (chosen.length >= 3) break; if (chosen.some((c) => Math.abs(Math.atan2(Math.sin(c.a - pr.a), Math.cos(c.a - pr.a))) < 0.45)) continue; chosen.push(pr); }
    chosen.forEach((pr, n) => {
      const dh = Math.abs(A.h - B.h);
      if (n === 0) { if (dh < 9) viaduct(pr.p, pr.q, A.h, B.h); else truss(pr.p, pr.q, A.h, B.h); }
      else if (n === 1) truss(pr.p, pr.q, A.h, B.h);
      else { const y = Math.min(A.h, B.h) - 10 - rnd() * 18; ropeBridge(pr.p, pr.q, y); scaffold(pr.p.x, pr.p.z, y - 1, A.h, 2.2); scaffold(pr.q.x, pr.q.z, y - 1, B.h, 2.2); }
      // passerelle basse supplémentaire, sous le pont principal
      if (n === 0 && pr.d > 9) { const y = Math.min(A.h, B.h) - 22 - rnd() * 16, sh = new V3(-(pr.q.z - pr.p.z), 0, pr.q.x - pr.p.x).normalize().multiplyScalar(6);
        ropeBridge(pr.p.clone().add(sh), pr.q.clone().add(sh), y); }
      bridgeLog.push([A.i, B.i]);
    });
  }
  // passerelles vers les aiguilles d'amarrage + plateformes
  for (const S of SPIRES.filter((s) => s.pad)) {
    const y = S.top, x = S.x, z = S.z;
    put(iron, BOX(15, 0.7, 11), M(x, y + 2.5, z)); put(snow, BOX(15.3, 0.3, 11.3), M(x, y + 3, z));
    for (const [dx, dz] of [[-6, -4.5], [6, -4.5], [-6, 4.5], [6, 4.5]]) put(iron, BOX(0.7, 2.5, 0.7), M(x + dx, y + 1.25, z + dz));
    put(iron, CYL(0.4, 0.4, 10, 6), M(x + 5, y + 8, z)); put(warm, new THREE.IcosahedronGeometry(0.7, 0), M(x + 5, y + 13.4, z)); glowSprite(x + 5, y + 13.4, z, 6);
    let best = null;
    for (const c of CELLS) for (let k = 0; k < NA; k++) { const p = ptC(c, (k / NA) * Math.PI * 2, 0.96), d = Math.hypot(p.x - x, p.z - z) + Math.abs(c.h - y) * 1.2; if (!best || d < best.d) best = { p, d, c }; }
    truss(new V3(x, 0, z).addScaledVector(new V3(best.p.x - x, 0, best.p.z - z).normalize(), 7), best.p, y + 2.8, best.c.h);
    reg(x, z, 10, y + 6);
  }

  // ------------------------------------------------------------- monuments et équipements
  const C0 = CELLS[0], C3 = CELLS[3];
  clockTower(C3.x + 6, C3.h, C3.z + 4, 0.15, 11, 46);                           // grande horloge (bloc le plus haut)
  clockTower(C0.x - 4, C0.h + C0.up.dh, C0.z - 2, -0.3, 9, 30);                 // horloge du cœur
  factory(C3.x - 18, C3.h, C3.z - 6, 0.2, 16, 12, 12, { chimneys: 3, chH: 30, pipes: 3, vault: true });
  factory(CELLS[4].x + 4, CELLS[4].h + CELLS[4].up.dh, CELLS[4].z, -0.4, 14, 10, 10, { chimneys: 2, chH: 26, tank: true });
  {
    const c = CELLS[4], p = ptC(c, 2.4, 0.62), ry = Math.atan2(outward(c, p).x, outward(c, p).z);
    factory(p.x, c.h, p.z, ry, 12, 10, 20, { chimneys: 0, pipes: 2 });
    const g = new THREE.Group(); g.position.set(p.x, c.h, p.z); g.rotation.y = ry; deco.add(g);
    gear(g, -2, 13, 5.7, 0, 4, 12, 0.5); gear(g, 3.4, 8.5, 5.7, 0, 2.6, 8, -0.76, brass); gear(g, 2.6, 16.8, 5.7, 0, 1.9, 7, -1.05);
  }
  for (const [ci, n] of [[2, 4], [7, 1], [8, 1], [9, 1]]) for (let k = 0; k < n; k++) { const c = CELLS[ci], p = n === 1 ? new V3(c.x, 0, c.z) : ptC(c, rnd() * 6.3, 0.2 + rnd() * 0.5); if (free(p.x, p.z, 3)) slenderTower(p.x, c.h, p.z, rnd() * 3, 5 + rnd() * 2, 24 + rnd() * 18); }
  // escaliers vers les terrasses hautes
  for (const c of CELLS.filter((c) => c.up)) for (const a of [Math.PI / 2 + (rnd() - 0.5), Math.PI / 2 + 2.2 + rnd() * 0.5]) {
    const w = ptC(c, a, c.up.s, c.h), o = outward(c, w), len = c.up.dh * 1.2, m = w.clone().addScaledVector(o, len / 2 + 0.2);
    stairs(m.x, c.h, m.z, Math.atan2(-o.x, -o.z), c.up.dh, len);
  }
  // cascades : l'eau sort d'un aqueduc de cuivre, coule sur le bloc et tombe dans le gouffre ; roue à aubes au bord
  const fallTex = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
    g.fillStyle = 'rgba(190,225,255,.75)'; g.fillRect(0, 0, 64, 256);
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${0.25 + rnd() * 0.6})`; g.fillRect(rnd() * 64, rnd() * 256, 1 + rnd() * 3, 20 + rnd() * 60); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const fallMat = new THREE.MeshBasicMaterial({ map: fallTex, color: '#e6f3ff', transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false });
  const mistMat = new THREE.SpriteMaterial({ map: GLOW, color: '#ece4ff', transparent: true, opacity: 0.55, depthWrite: false });
  const rivers = [], grates = [];
  for (const [ci, a] of [[1, Math.PI + 0.25], [4, -0.15], [6, Math.PI * 0.62]]) {
    const c = CELLS[ci], W = 5, p0 = ptC(c, a + 0.3, 0.3), p1 = ptC(c, a, 0.65), p2 = ptC(c, a, 1.2);
    const curve = new THREE.CatmullRomCurve3([p0, p1, p2], false, 'centripetal');
    let tEnd = 1; for (let i = 0; i <= 300; i++) { const p = curve.getPoint(i / 300); if (kC(c, p.x, p.z) > 0.995) { tEnd = i / 300; break; } }
    // la rivière sort du mur de la terrasse haute par une galerie voûtée fermée d'une grille en fer (réseau souterrain)
    let tS = 0; if (c.up) for (let i = 0; i <= 300; i++) { const p = curve.getPoint(i / 300); if (kC(c, p.x, p.z) >= c.up.s) { tS = i / 300; break; } }
    if (c.up) {
      const S0 = curve.getPoint(tS), aS = Math.atan2(S0.z - c.z, S0.x - c.x), out = new V3(Math.cos(aS), 0, Math.sin(aS));
      const wp = ptC(c, aS, c.up.s, c.h), ry = Math.atan2(out.x, out.z), G = mul(M(wp.x, c.h, wp.z, ry)), gw = W + 1.4, hO = Math.min(6, c.up.dh - 2.5);
      put(voidMat, BOX(gw, hO, 0.3), G, M(0, hO / 2, 0.05));                                   // ouverture sombre
      put(voidMat, new THREE.CylinderGeometry(gw / 2, gw / 2, 0.3, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), G, M(0, hO, 0.05)); // voûte
      for (const sx of [-1, 1]) put(stone, BOX(1.1, hO + 0.4, 1.2), G, M(sx * (gw / 2 + 0.55), (hO + 0.4) / 2, 0.45));   // piédroits
      put(stone, new THREE.TorusGeometry(gw / 2 + 0.55, 0.6, 5, 12, Math.PI), G, M(0, hO, 0.45)); // arc de pierre
      put(stone, BOX(1.2, 1.4, 1.3), G, M(0, hO + gw / 2 + 0.5, 0.5));                         // clé de voûte
      const nb = Math.round(gw / 0.7);
      for (let k = 1; k < nb; k++) { const x = -gw / 2 + (k * gw) / nb, top = hO + Math.sqrt(Math.max(0, (gw / 2) ** 2 - x * x)) - 0.2;
        put(iron, BOX(0.22, top, 0.22), G, M(x, top / 2, 0.5)); put(iron, new THREE.ConeGeometry(0.2, 0.5, 4), G, M(x, -0.05, 0.5, 0, Math.PI)); }
      for (const y of [0.9, hO * 0.5, hO - 0.2]) put(iron, BOX(gw, 0.28, 0.28), G, M(0, y, 0.5));      // traverses
      put(iron, new THREE.TorusGeometry(gw / 2 - 0.1, 0.16, 4, 12, Math.PI), G, M(0, hO, 0.5));
      for (const sx of [-1, 1]) for (const y of [0.9, hO * 0.5, hO - 0.2]) put(brass, BOX(0.35, 0.35, 0.35), G, M(sx * (gw / 2 - 0.15), y, 0.62)); // rivets
      put(snow, BOX(W + 0.6, 0.25, 1.4), G, M(0, 0.3, 1.0));                                   // écume à la sortie de la grille
      grates.push([wp.x, c.h + yTop, wp.z, out.x, out.z]);
      reg(wp.x + out.x * 3, wp.z + out.z * 3, gw / 2 + 3, c.h + hO + 3); reg(wp.x - out.x * 2, wp.z - out.z * 2, gw / 2 + 2, c.h + c.up.dh); // dégagement : aucune maison devant ni au-dessus de la grille
    }
    // ---- rivière + cascade = UNE seule nappe d'eau continue (mêmes colonnes, mêmes UV, mêmes stries animées)
    // départ derrière la grille (dans le mur, caché par l'ouverture sombre) → aucun interstice à la sortie
    let tR = 0; if (c.up) for (let i = 0; i <= 300; i++) { const p = curve.getPoint(i / 300); if (kC(c, p.x, p.z) >= c.up.s - 0.035) { tR = i / 300; break; } }
    const up = new V3(0, 1, 0), NS = 48, NC = 7, M2 = 12;
    const E = curve.getPoint(tEnd); E.y = c.h;
    const aE = Math.atan2(E.z - c.z, E.x - c.x), dir = new V3(Math.cos(aE), 0, Math.sin(aE)), side = new V3(-dir.z, 0, dir.x);
    const rE = rAt(c, aE), yBot = -yTop - 12;
    const onEdge = (q, k = 0.999) => { const a = Math.atan2(q.z - c.z, q.x - c.x); return ptC(c, a, k, q.y); };
    // dernière rangée : posée exactement sur l'arête de la falaise, parallèle à elle (plus d'angle qui dépasse)
    const edgeRow = []; for (let k = 0; k < NC; k++) edgeRow.push(onEdge(E.clone().addScaledVector(side, (-1 + (2 * k) / (NC - 1)) * (W / 2))));
    const rows = [];
    for (let i = 0; i <= NS; i++) {
      const t = tR + (i / NS) * (tEnd - tR), p = curve.getPoint(t), nv = new V3().crossVectors(curve.getTangent(t), up).normalize();
      if (nv.dot(side) < 0) nv.negate();
      const wB = i <= NS - M2 ? 0 : (() => { const x = (i - (NS - M2)) / M2; return x * x * (3 - 2 * x); })(); // la rangée pivote doucement vers l'arête
      const row = [];
      for (let k = 0; k < NC; k++) {
        let q = p.clone().addScaledVector(nv, (-1 + (2 * k) / (NC - 1)) * (W / 2)).lerp(edgeRow[k], wB);
        if (kC(c, q.x, q.z) > 0.999) q = onEdge(q); // rien ne déborde au-dessus du vide
        q.y = c.h; row.push(q);
      }
      rows.push(row);
    }
    const nRiver = rows.length;
    // cascade : chaque sommet projeté sur la vraie paroi (lancer de rayon horizontal), décollé de 0,25
    const cliff = (() => {
      const src = c.cliffGeo.attributes.position, keep = [], win = (W * 1.6) / rE + 0.12;
      for (let t = 0; t < src.count; t += 3) { let mx = 0, mz = 0; for (let q = 0; q < 3; q++) { mx += src.getX(t + q); mz += src.getZ(t + q); }
        const da = Math.atan2(mz / 3 - c.z, mx / 3 - c.x) - aE; if (Math.abs(Math.atan2(Math.sin(da), Math.cos(da))) < win) for (let q = 0; q < 3; q++) keep.push(src.getX(t + q), src.getY(t + q), src.getZ(t + q)); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(keep, 3));
      return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); })();
    const ray = new THREE.Raycaster();
    for (let y = c.h - 0.25; y > yBot; y -= 1.2) {
      const w = (W / 2) * (1 + Math.min(0.6, (c.h - y) * 0.01)), row = [];
      for (let k = 0; k < NC; k++) {
        const u = -1 + (2 * k) / (NC - 1), tgt = edgeRow[k];
        const ad = Math.atan2(tgt.z - c.z, tgt.x - c.x), dk = new V3(Math.cos(ad), 0, Math.sin(ad)); // même rayon que la colonne du haut
        const o = new V3(c.x, y, c.z).addScaledVector(dk, rE * 2).addScaledVector(side, u * (w - W / 2));
        ray.set(o, dk.clone().negate()); ray.far = rE * 2.2;
        const hit = ray.intersectObject(cliff, false)[0];
        let nn = hit && hit.face ? hit.face.normal.clone().setY(0) : dk.clone(); if (nn.lengthSq() < 1e-4) nn = dk.clone(); nn.normalize(); if (nn.dot(dk) < 0) nn.negate();
        row.push(hit ? hit.point.addScaledVector(nn, 0.25) : new V3(c.x, y, c.z).addScaledVector(dk, rE * 1.1));
      }
      rows.push(row);
    }
    // nappe unique : stries continues (v cumulé le long de chaque colonne, de la grille jusqu'aux nuages)
    const fp = [], uv = [], idx = [], vAcc = new Array(NC).fill(0);
    rows.forEach((row, r) => row.forEach((q, k) => { if (r) vAcc[k] += q.distanceTo(rows[r - 1][k]) / 9; const yy = r < nRiver ? c.h + 0.3 : q.y; fp.push(q.x, yy, q.z); uv.push(k / (NC - 1), vAcc[k]); }));
    for (let r = 0; r < rows.length - 1; r++) for (let k = 0; k < NC - 1; k++) { const a0 = r * NC + k, b0 = a0 + NC; idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); }
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); fg.setIndex(idx); group.add(new THREE.Mesh(fg, fallMat));
    // fond d'eau bleu sous la partie rivière (mêmes rangées)
    { const bp = [], bi = []; for (let r = 0; r < nRiver; r++) for (const q of rows[r]) bp.push(q.x, c.h + 0.22, q.z);
      for (let r = 0; r < nRiver - 1; r++) for (let k = 0; k < NC - 1; k++) { const a0 = r * NC + k, b0 = a0 + NC; bi.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); }
      const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); bg.setIndex(bi); bg.computeVertexNormals();
      if (bg.attributes.normal.getY(0) < 0) { for (let q = 0; q < bi.length; q += 3) { const t = bi[q + 1]; bi[q + 1] = bi[q + 2]; bi[q + 2] = t; } bg.setIndex(bi); bg.computeVertexNormals(); }
      put(water, bg); }
    for (let i = 0; i <= 12; i++) { const p = curve.getPoint(tR + (i / 12) * (tEnd - tR)); reg(p.x, p.z, W / 2 + 1, c.h + 1); }
    const prev = rows[rows.length - 1][Math.floor(NC / 2)];
    const kProf = (y) => { const lv = c.levels; for (let i = 0; i < lv.length - 1; i++) if (y <= lv[i][0] && y >= lv[i + 1][0]) { const t = (lv[i][0] - y) / (lv[i][0] - lv[i + 1][0] || 1); return lv[i][1] + (lv[i + 1][1] - lv[i][1]) * t; } return 1.2; };
    const foot0 = prev.clone().addScaledVector(dir, 4); foot0.y = -yTop - 2;
    for (let k = 0; k < 5; k++) { const m = new THREE.Sprite(mistMat.clone()); m.position.copy(foot0).add(new V3((rnd() - 0.5) * 12, rnd() * 6, (rnd() - 0.5) * 12)); const s0 = 11 + rnd() * 8, ph = rnd() * 6; m.scale.setScalar(s0); group.add(m); anim.push((t) => { m.material.opacity = 0.35 + 0.2 * Math.sin(t * 1.3 + ph); }); }
    if (ci === 1) { // roue à aubes contre la falaise, sous la chute
      const yW = c.h - 7, rW = rE * kProf(yW) + 5.5; const wh = new THREE.Group(); wh.position.set(c.x + dir.x * rW, yW, c.z + dir.z * rW); wh.rotation.y = Math.atan2(dir.x, dir.z) + Math.PI / 2; // tourne dans le sens de la chute deco.add(wh);
      const spin = new THREE.Group(); wh.add(spin);
      for (const zz of [-1.6, 1.6]) { const r = new THREE.Mesh(new THREE.TorusGeometry(5, 0.35, 5, 16), wood); r.position.z = zz; spin.add(r); }
      for (let k = 0; k < 12; k++) { const a2 = (k / 12) * Math.PI * 2, pd = new THREE.Mesh(BOX(1.6, 0.3, 3.4), wood); pd.position.set(Math.cos(a2) * 5, Math.sin(a2) * 5, 0); pd.rotation.z = a2; spin.add(pd);
        const sp = new THREE.Mesh(BOX(5, 0.25, 0.25), timber); sp.position.set(Math.cos(a2) * 2.5, Math.sin(a2) * 2.5, 0); sp.rotation.z = a2; spin.add(sp); }
      spin.add(new THREE.Mesh(CYL(0.8, 0.8, 4.4, 8).rotateX(Math.PI / 2), iron));
      anim.push((t, dt) => { spin.rotation.z -= dt * 0.8; });
    }
    rivers.push({ curve, tEnd, W, c });
  }
  anim.push((t, dt) => { fallTex.offset.y -= dt * 1.6; }); // v croît vers le bas de la nappe : décalage négatif = l'eau descend
  // grues et monte-charges sur les bords qui donnent sur le vide
  const outerEdge = (c, a) => { const p = ptC(c, a, 1.0), o = outward(c, p), q = p.clone().addScaledVector(o, 24); return !CELLS.some((d) => d !== c && kC(d, q.x, q.z) < 1.3); };
  let nCr = 0, nLi = 0;
  for (const c of CELLS.slice(0, 7)) for (let k = 0; k < 6; k++) {
    const a = rnd() * Math.PI * 2; if (!outerEdge(c, a)) continue;
    const p = ptC(c, a, 0.95); if (!free(p.x, p.z, 3)) continue;
    if (rnd() < 0.55 && nCr < 12) { crane(c, a); nCr++; } else if (nLi < 8) { lift(c, a); nLi++; }
  }

  /** les 4 coins (et milieux) d'une emprise w × d orientée ry tiennent sur le niveau (pas au-dessus du vide ni dans le mur haut) */
  function fits(c, p, ry, w, d, kIn = 0, kOut = 0.965) {
    const cs = Math.cos(ry), sn = Math.sin(ry);
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const lx = (u * w) / 2, lz = (v * d) / 2, x = p.x + lx * cs + lz * sn, z = p.z - lx * sn + lz * cs, k = kC(c, x, z);
      if (k > kOut || (kIn && k < kIn + 0.04)) return false;
    }
    return true;
  }
  // ------------------------------------------------------------- bâti très dense : rangées serrées le long des bords de chaque niveau
  for (const c of CELLS) {
    const levels = c.up ? [[c.h, 0.95, c.up.s + 0.06], [c.h + c.up.dh, c.up.s * 0.94, 0]] : [[c.h, 0.95, 0]];
    for (const [y, kmax, kmin] of levels) {
      for (let kk = kmax; kk > Math.max(0.12, kmin); kk -= 0.085) {
        let a = rnd() * 0.4;
        while (a < Math.PI * 2) {
          const side = Math.cos(a) * (c.x > 0 ? 1 : -1) > 0.3, ind = rnd() < (side ? 0.22 : 0.1);
          const w = ind ? 9 + rnd() * 5 : 5.5 + rnd() * 3.5, d = ind ? 8 + rnd() * 3 : 6 + rnd() * 2.5;
          const p = ptC(c, a, kk, y), R = Math.hypot(p.x - c.x, p.z - c.z);
          a += (w + 0.35) / Math.max(R, 6);
          const o = outward(c, p), ry = Math.atan2(o.x, o.z) + (rnd() - 0.5) * 0.25;
          const upper = c.up && y !== c.h;
          if (!fits(c, p, ry, w + 1.6, d + 1.6, !upper && c.up ? c.up.s : 0, upper ? c.up.s - 0.03 : 0.965)) continue; // rien ne déborde au-dessus du vide ni du mur
          if (!free(p.x, p.z, Math.min(w, d) * 0.36)) continue;
          const tall = rnd() < 0.09;
          if (tall) slenderTower(p.x, y, p.z, ry, 4.5 + rnd() * 1.5, 18 + rnd() * 16);
          else if (ind) factory(p.x, y, p.z, ry, w, d, 8 + rnd() * 6, { chimneys: rnd() < 0.75 ? 1 : 0, chH: 14 + rnd() * 14, pipes: 2, saw: rnd() < 0.5 });
          else house(p.x, y, p.z, ry, w, d, 9 + rnd() * 11 + (kk > 0.85 ? 4 : 0));
        }
      }
    }
  }
  // tuyaux de cuivre qui enjambent les rues entre bâtiments voisins
  {
    let n = 0;
    for (let i = 0; i < built.length && n < 90; i++) {
      const A = built[i]; if (rnd() > 0.5) continue;
      const B = built.find((b, j) => j !== i && b.y === A.y && Math.hypot(b.x - A.x, b.z - A.z) > 6 && Math.hypot(b.x - A.x, b.z - A.z) < 14);
      if (!B) continue;
      const y = Math.min(A.top, B.top) - 2 - rnd() * 3; if (y < A.y + 4) continue;
      pipe(I, new V3(A.x, y, A.z), new V3(B.x, y, B.z), 0.45 + rnd() * 0.3); n++;
    }
  }
  // réverbères le long des bords
  for (const c of CELLS.slice(0, 7)) for (let k = 0; k < 6; k++) { const a = rnd() * 6.3, p = ptC(c, a, 0.985); if (!free(p.x, p.z, 0.8)) continue;
    put(iron, CYL(0.18, 0.25, 4, 6), M(p.x, c.h + 2, p.z)); put(warm, new THREE.IcosahedronGeometry(0.45, 0), M(p.x, c.h + 4.2, p.z)); glowSprite(p.x, c.h + 4.2, p.z, 4.5); }

  // ------------------------------------------------------------- fusion
  for (const [mat, list] of buckets) { const g = mergeGeometries(list); list.forEach((x) => x.dispose()); group.add(new THREE.Mesh(g, mat)); }
  group.add(new THREE.Mesh(mergeGeometries(colored), colMat));

  // ------------------------------------------------------------- fumée
  {
    // panaches épais : toutes les bouffées dans UN seul nuage de points (1 appel de dessin au lieu de ~800 sprites)
    const puffs = [];
    for (const e of emitters) for (let k = 0, N = e.n * 3; k < N; k++)
      puffs.push({ e, ph: k / N + rnd() * 0.03, drift: new V3(0.7 + rnd() * 0.4, 0, -0.35 - rnd() * 0.3), jit: new V3((rnd() - 0.5) * 1.6, 0, (rnd() - 0.5) * 1.6), sc: 0.85 + rnd() * 0.4, tint: 0.82 + rnd() * 0.18 });
    const n = puffs.length, pos = new Float32Array(n * 3), size = new Float32Array(n), alpha = new Float32Array(n), tint = new Float32Array(n);
    puffs.forEach((p, i) => (tint[i] = p.tint));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aTint', new THREE.BufferAttribute(tint, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { map: { value: GLOW }, color: { value: new THREE.Color('#cfc3dc') }, uHalfH: { value: 400 } }]),
      vertexShader: `attribute float aSize; attribute float aAlpha; attribute float aTint; uniform float uHalfH; varying float vA; varying float vT;
        #include <fog_pars_vertex>
        void main() { vA = aAlpha; vT = aTint; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = aAlpha > 0.001 ? aSize * projectionMatrix[1][1] * uHalfH / max(0.5, -mvPosition.z) : 0.0;
          #include <fog_vertex>
        }`,
      fragmentShader: `uniform sampler2D map; uniform vec3 color; varying float vA; varying float vT;
        #include <fog_pars_fragment>
        void main() { vec4 tx = texture2D(map, gl_PointCoord); gl_FragColor = vec4(color * vT, tx.a * vA); if (gl_FragColor.a < 0.004) discard;
          #include <fog_fragment>
        }`,
      transparent: true, depthWrite: false, fog: true });
    const smoke = new THREE.Points(geo, mat); smoke.frustumCulled = false;
    smoke.onBeforeRender = (r) => { mat.uniforms.uHalfH.value = r.getDrawingBufferSize(_dbs).y / 2; };
    const _dbs = new THREE.Vector2();
    group.add(smoke);
    anim.push((t) => {
      for (let i = 0; i < n; i++) { const p = puffs[i], e = p.e, a = (t * 0.2 + p.ph) % 1;
        const x = e.p.x + p.drift.x * a * 14 * e.s + p.jit.x * a * e.s, z = e.p.z + p.drift.z * a * 14 * e.s + p.jit.z * a * e.s, y = e.p.y + a * 16 * e.s;
        pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
        size[i] = (3.2 + a * 12) * e.s * p.sc; alpha[i] = 0.88 * (1 - a) ** 1.2 * Math.min(1, a * 8); }
      geo.attributes.position.needsUpdate = true; geo.attributes.aSize.needsUpdate = true; geo.attributes.aAlpha.needsUpdate = true;
    });
  }

  // ------------------------------------------------------------- requêtes
  const cell = 6, grid = new Map();
  for (const f of foot) { const r = f.r + 14;
    for (let x = Math.floor((f.x - r) / cell); x <= Math.floor((f.x + r) / cell); x++) for (let z = Math.floor((f.z - r) / cell); z <= Math.floor((f.z + r) / cell); z++) {
      const k = `${x},${z}`; grid.set(k, Math.max(grid.get(k) ?? -1e9, f.top)); } }
  const kMin = (x, z) => Math.min(...CELLS.map((c) => kC(c, x, z)));
  return {
    group, yTop, plateau: { cx: center.x, cz: center.z }, kAt: kMin,
    stats: { buildings: built.length, bridges: bridgeLog.length, emitters: emitters.length }, grates,
    floorAt(x, z) { const g = grid.get(`${Math.floor(x / cell)},${Math.floor(z / cell)}`), base = groundAt(x, z), top = Math.max(base, g ?? -Infinity); return top === -Infinity ? -Infinity : yTop + top + 10; },
    topNear(x, z, r) { let top = yTop + groundAt(x, z); for (const f of foot) if (Math.hypot(f.x - x, f.z - z) < f.r + r) top = Math.max(top, yTop + f.top); return top; },
    update(t, dt) { for (const f of anim) f(t, dt); },
    stats2: () => ({ solids: solids.length }),
    debugAt(x, y, z) { const ly = y - yTop, l = hgrid.get(Math.floor(x / HC) * 100003 + Math.floor(z / HC)) || []; return l.map((sd) => [sd.t, penetration(sd, x, ly, z)]).filter((q) => q[1]).map(([tt, p]) => { const sd = l.find((q) => q.t === tt); return { t: tt, d: +p[0].toFixed(2) }; }); },
    /** pénétration la plus profonde d'un point (monde) dans le décor → { d, n } ou null */
    probe(x, y, z) {
      const ly = y - yTop, l = hgrid.get(Math.floor(x / HC) * 100003 + Math.floor(z / HC)); if (!l) return null; let best = null;
      for (const sd of l) { const p = penetration(sd, x, ly, z); if (p && (!best || p[0] > best[0])) best = p; }
      return best && { d: best[0], n: new V3(best[1], best[2], best[3]) };
    },
    /** dégage un objet (points locaux pts, matrice monde m) du décor ; renvoie la correction appliquée (ou null) */
    resolve(m, pts, iters = 5) {
      const tot = new V3(), p = new V3();
      for (let it = 0; it < iters; it++) {
        let best = null;
        for (const q of pts) { p.copy(q).applyMatrix4(m).add(tot); const r = this.probe(p.x, p.y, p.z); if (r && (!best || r.d > best.d)) best = r; }
        if (!best) break; tot.addScaledVector(best.n, best.d + 0.03);
      }
      return tot.lengthSq() > 0 ? tot : null;
    }
  };
}
