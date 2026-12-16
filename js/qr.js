/* QR code encoder and decoder (ISO/IEC 18004), versions 1-40. Written for QR Studio by BishiSystems. */
const QR = (() => {
  const ECC = {
    L:[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],
    M:[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28],
    Q:[-1,13,22,18,26,18,24,18,22,20,24,28,26,24,20,30,24,28,28,26,30,28,30,30,30,30,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],
    H:[-1,17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30]};
  const BLK = {
    L:[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],
    M:[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49],
    Q:[-1,1,1,2,2,4,4,6,6,8,8,8,10,12,16,12,17,16,18,21,20,23,23,25,27,29,34,34,35,38,40,43,45,48,51,53,56,59,62,65,68],
    H:[-1,1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81]};
  const FMT = {L:1, M:0, Q:3, H:2};

  // GF(256) tables
  const EXP = new Array(512), LOG = new Array(256).fill(0);
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11D; }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  const mul = (a, b) => (a && b) ? EXP[LOG[a] + LOG[b]] : 0;
  const inv = a => EXP[255 - LOG[a]];

  const rawModules = v => { let r = (16*v + 128)*v + 64; if (v >= 2) { const na = Math.floor(v/7) + 2; r -= (25*na - 10)*na - 55; if (v >= 7) r -= 36; } return r; };
  const dataCw = (v, e) => Math.floor(rawModules(v)/8) - ECC[e][v]*BLK[e][v];
  const rsDivisor = d => { const r = new Array(d).fill(0); r[d-1] = 1; let root = 1;
    for (let i = 0; i < d; i++) { for (let j = 0; j < d; j++) { r[j] = mul(r[j], root); if (j+1 < d) r[j] ^= r[j+1]; } root = mul(root, 2); } return r; };
  const rsRemainder = (data, div) => { const r = new Array(div.length).fill(0);
    for (const b of data) { const f = b ^ r.shift(); r.push(0); for (let i = 0; i < div.length; i++) r[i] ^= mul(div[i], f); } return r; };
  const alignPos = v => { if (v === 1) return []; const na = Math.floor(v/7) + 2, size = v*4 + 17;
    const step = v === 32 ? 26 : Math.ceil((v*4 + 4)/(na*2 - 2))*2; const res = [6];
    for (let p = size - 7; res.length < na; p -= step) res.splice(1, 0, p); return res; };
  const MASKS = [
    (x,y) => (x+y)%2 === 0, (x,y) => y%2 === 0, (x,y) => x%3 === 0, (x,y) => (x+y)%3 === 0,
    (x,y) => (Math.floor(x/3) + Math.floor(y/2))%2 === 0, (x,y) => x*y%2 + x*y%3 === 0,
    (x,y) => (x*y%2 + x*y%3)%2 === 0, (x,y) => ((x+y)%2 + x*y%3)%2 === 0];
  const formatBits = (ecl, mask) => { const d = FMT[ecl] << 3 | mask; let rem = d;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9)*0x537); return (d << 10 | rem) ^ 0x5412; };
  // positions of format bit i: [copy1 [x,y], copy2 [x,y]]
  const formatPos = (size, i) => {
    const a = i <= 5 ? [8, i] : i === 6 ? [8, 7] : i === 7 ? [8, 8] : i === 8 ? [7, 8] : [14 - i, 8];
    const b = i < 8 ? [size - 1 - i, 8] : [8, size - 15 + i];
    return [a, b];
  };

  // matrix with all function patterns drawn
  function template(ver, ecl) {
    const size = ver*4 + 17;
    const M = Array.from({length: size}, () => new Array(size).fill(false));
    const F = Array.from({length: size}, () => new Array(size).fill(false));
    const set = (x, y, d) => { M[y][x] = d; F[y][x] = true; };
    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const finder = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy;
      if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4); } };
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    const ap = alignPos(ver), na = ap.length;
    for (let i = 0; i < na; i++) for (let j = 0; j < na; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === na-1) || (i === na-1 && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(ap[i] + dx, ap[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    const drawFormat = mask => { const b = formatBits(ecl, mask);
      for (let i = 0; i < 15; i++) { const bit = ((b >>> i) & 1) === 1, [p, q] = formatPos(size, i); set(p[0], p[1], bit); set(q[0], q[1], bit); }
      set(8, size - 8, true); };
    drawFormat(0);
    if (ver >= 7) {
      let rem = ver; for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11)*0x1F25);
      const b = ver << 12 | rem;
      for (let i = 0; i < 18; i++) { const bit = ((b >>> i) & 1) === 1, a = size - 11 + i % 3, c = Math.floor(i/3); set(a, c, bit); set(c, a, bit); }
    }
    return {size, M, F, drawFormat};
  }
  const zigzag = (size, F, fn) => {
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
        const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
        if (!F[y][x]) fn(x, y);
      }
    }
  };
  const blockLayout = (ver, ecl) => { const nb = BLK[ecl][ver], el = ECC[ecl][ver], raw = Math.floor(rawModules(ver)/8);
    return {nb, el, raw, nShort: nb - raw % nb, shortLen: Math.floor(raw/nb)}; };

  function penalty(M) {
    const n = M.length; let p = 0, dark = 0;
    const A = [1,0,1,1,1,0,1,0,0,0,0], B = [0,0,0,0,1,0,1,1,1,0,1];
    for (let dir = 0; dir < 2; dir++) for (let a = 0; a < n; a++) {
      const line = []; for (let b = 0; b < n; b++) line.push(dir ? M[b][a] : M[a][b]);
      let run = 1;
      for (let b = 1; b < n; b++) { if (line[b] === line[b-1]) run++; else { if (run >= 5) p += run - 2; run = 1; } }
      if (run >= 5) p += run - 2;
      for (let b = 0; b + 11 <= n; b++) {
        let ma = true, mb = true;
        for (let k = 0; k < 11; k++) { const v = line[b+k] ? 1 : 0; if (v !== A[k]) ma = false; if (v !== B[k]) mb = false; }
        if (ma) p += 40; if (mb) p += 40;
      }
    }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (M[y][x]) dark++;
      if (x < n-1 && y < n-1) { const c = M[y][x]; if (c === M[y][x+1] && c === M[y+1][x] && c === M[y+1][x+1]) p += 3; }
    }
    const total = n*n; p += (Math.ceil(Math.abs(dark*20 - total*10)/total) - 1)*10;
    return p;
  }

  function encode(text, ecl = 'M', forceMask = -1) {
    const bytes = Array.from(new TextEncoder().encode(text));
    let ver = 1;
    for (; ver <= 40; ver++) { const cc = ver < 10 ? 8 : 16; if (bytes.length < (1 << cc) && 4 + cc + bytes.length*8 <= dataCw(ver, ecl)*8) break; }
    if (ver > 40) throw new Error('TOO_LONG');
    const bits = []; const put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4); put(bytes.length, ver < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
    const cap = dataCw(ver, ecl)*8;
    put(0, Math.min(4, cap - bits.length)); put(0, (8 - bits.length % 8) % 8);
    for (let pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) put(pad, 8);
    const data = []; for (let i = 0; i < bits.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i+j]; data.push(b); }

    const {nb, el, nShort, shortLen} = blockLayout(ver, ecl), div = rsDivisor(el), blocks = [];
    for (let i = 0, k = 0; i < nb; i++) {
      const dat = data.slice(k, k + shortLen - el + (i < nShort ? 0 : 1)); k += dat.length;
      const ecc = rsRemainder(dat, div); if (i < nShort) dat.push(0); blocks.push(dat.concat(ecc));
    }
    const cw = [];
    for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== shortLen - el || j >= nShort) cw.push(b[i]); });

    const {size, M, F, drawFormat} = template(ver, ecl);
    let i = 0;
    zigzag(size, F, (x, y) => { if (i < cw.length*8) { M[y][x] = ((cw[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; } });
    const applyMask = m => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!F[y][x] && MASKS[m](x, y)) M[y][x] = !M[y][x]; };
    let best = forceMask;
    if (best < 0) {
      let min = Infinity;
      for (let m = 0; m < 8; m++) { applyMask(m); drawFormat(m); const p = penalty(M); if (p < min) { min = p; best = m; } applyMask(m); }
    }
    applyMask(best); drawFormat(best);
    return { size, version: ver, ecl, mask: best, modules: M, bytes: bytes.length };
  }

  /* ---------- decoder (for the scan test) ---------- */
  function rsCorrect(block, nsym) {
    const S = [];
    for (let i = 0; i < nsym; i++) { let r = 0; for (const c of block) r = mul(r, EXP[i]) ^ c; S.push(r); }
    if (S.every(s => s === 0)) return {data: block, errs: 0};
    let C = [1], B = [1], L = 0, m = 1, b = 1;
    for (let n = 0; n < nsym; n++) {
      let d = S[n]; for (let i = 1; i <= L; i++) d ^= mul(C[i] || 0, S[n - i]);
      if (d === 0) { m++; continue; }
      const coef = mul(d, inv(b)), T = C.slice();
      while (C.length < B.length + m) C.push(0);
      for (let i = 0; i < B.length; i++) C[i + m] ^= mul(coef, B[i]);
      if (2*L <= n) { L = n + 1 - L; B = T; b = d; m = 1; } else m++;
    }
    if (2*L > nsym) return null;
    C = C.slice(0, L + 1);
    const locs = [];
    for (let deg = 0; deg < block.length; deg++) {
      const xi = EXP[(255 - deg) % 255]; let v = 0;
      for (let i = C.length - 1; i >= 0; i--) v = mul(v, xi) ^ C[i];
      if (v === 0) locs.push(deg);
    }
    if (locs.length !== L) return null;
    // solve S[n] = sum e_k * X_k^n  (n = 0..L-1)
    const A = [];
    for (let n = 0; n < L; n++) A.push(locs.map(dg => EXP[(dg*n) % 255]).concat([S[n]]));
    for (let col = 0; col < L; col++) {
      let piv = col; while (piv < L && A[piv][col] === 0) piv++;
      if (piv === L) return null;
      [A[col], A[piv]] = [A[piv], A[col]];
      const k = inv(A[col][col]); A[col] = A[col].map(v => mul(v, k));
      for (let r = 0; r < L; r++) if (r !== col && A[r][col]) { const f = A[r][col]; A[r] = A[r].map((v, c) => v ^ mul(f, A[col][c])); }
    }
    const out = block.slice();
    locs.forEach((dg, k) => { out[block.length - 1 - dg] ^= A[k][L]; });
    for (let i = 0; i < nsym; i++) { let r = 0; for (const c of out) r = mul(r, EXP[i]) ^ c; if (r) return null; }
    return {data: out, errs: L};
  }

  function decode(M) {
    const size = M.length, ver = (size - 17)/4;
    if (!Number.isInteger(ver) || ver < 1 || ver > 40) throw new Error('SIZE');
    let best = null;
    for (const ecl of ['L', 'M', 'Q', 'H']) for (let mask = 0; mask < 8; mask++) {
      const b = formatBits(ecl, mask);
      for (let copy = 0; copy < 2; copy++) {
        let dist = 0;
        for (let i = 0; i < 15; i++) { const [x, y] = formatPos(size, i)[copy]; if (M[y][x] !== (((b >>> i) & 1) === 1)) dist++; }
        if (!best || dist < best.dist) best = {ecl, mask, dist};
      }
    }
    if (best.dist > 3) throw new Error('FORMAT');
    const {ecl, mask} = best, {F} = template(ver, ecl);
    const bits = [];
    zigzag(size, F, (x, y) => bits.push(M[y][x] !== MASKS[mask](x, y)));
    const {nb, el, raw, nShort, shortLen} = blockLayout(ver, ecl);
    const cw = []; for (let i = 0; i < raw; i++) { let v = 0; for (let j = 0; j < 8; j++) v = (v << 1) | (bits[i*8 + j] ? 1 : 0); cw.push(v); }
    const blocks = Array.from({length: nb}, () => new Array(shortLen + 1).fill(0));
    let k = 0;
    for (let i = 0; i <= shortLen; i++) for (let j = 0; j < nb; j++) if (i !== shortLen - el || j >= nShort) blocks[j][i] = cw[k++];
    const data = [], errs = [];
    blocks.forEach((b, j) => {
      if (j < nShort) b.splice(shortLen - el, 1);
      const r = rsCorrect(b, el);
      if (!r) throw new Error('DAMAGED');
      errs.push(r.errs); data.push(...r.data.slice(0, b.length - el));
    });
    // parse segments
    let p = 0; const read = n => { let v = 0; for (let i = 0; i < n; i++) { v = (v << 1) | ((data[p >> 3] >>> (7 - (p & 7))) & 1); p++; } return v; };
    const total = data.length*8, out = [], AN = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
    while (total - p >= 4) {
      const mode = read(4);
      if (mode === 0) break;
      if (mode === 4) { const n = read(ver < 10 ? 8 : 16); for (let i = 0; i < n; i++) out.push(read(8)); }
      else if (mode === 1) { let n = read(ver < 10 ? 10 : ver < 27 ? 12 : 14);
        while (n >= 3) { out.push(...String(read(10)).padStart(3, '0').split('').map(c => c.charCodeAt(0))); n -= 3; }
        if (n === 2) out.push(...String(read(7)).padStart(2, '0').split('').map(c => c.charCodeAt(0)));
        else if (n === 1) out.push(String(read(4)).charCodeAt(0)); }
      else if (mode === 2) { let n = read(ver < 10 ? 9 : ver < 27 ? 11 : 13);
        while (n >= 2) { const v = read(11); out.push(AN.charCodeAt(Math.floor(v/45)), AN.charCodeAt(v % 45)); n -= 2; }
        if (n === 1) out.push(AN.charCodeAt(read(6))); }
      else if (mode === 7) read(8);
      else break;
    }
    const maxFix = Math.floor(el/2);
    return { text: new TextDecoder().decode(new Uint8Array(out)), version: ver, ecl, mask, errors: errs, maxFix,
      margin: 1 - Math.max(...errs)/maxFix };
  }

  return { encode, decode };
})();
