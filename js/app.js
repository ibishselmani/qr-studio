/* QR Studio app. Depends on qr.js, i18n.js, files.js */
/* ---------- language ---------- */
let lang = 'en';
const t = (k, vars) => { let s = (I18N[lang] && I18N[lang][k]) ?? I18N.en[k] ?? k; if (vars) for (const v in vars) s = s.replace('{' + v + '}', vars[v]); return s; };

/* ---------- icons ---------- */
const IC = {
  url:'<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>',
  wifi:'<path d="M2.5 9a14 14 0 0 1 19 0"/><path d="M5.8 12.5a9.5 9.5 0 0 1 12.4 0"/><path d="M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="19.3" r=".9"/>',
  contact:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="11" r="2.2"/><path d="M5.6 16.5a3.6 3.6 0 0 1 6.8 0M15 10h3M15 13.5h3"/>',
  whatsapp:'<path d="M4 20l1.3-3.8A8 8 0 1 1 8 19z"/><path d="M9.3 9.2c.2 2.3 2.4 4.6 5.3 5.3"/>',
  email:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7.5l8.5 6 8.5-6"/>',
  phone:'<path d="M5 4h3.5l2 5-2.5 1.5a11 11 0 0 0 5.5 5.5l1.5-2.5 5 2V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  sms:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  location:'<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  event:'<rect x="4" y="5" width="16" height="16" rx="2.5"/><path d="M16 3v4M8 3v4M4 11h16"/>',
  text:'<path d="M5 6h14M5 12h14M5 18h9"/>',
  instagram:'<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6"/>',
  tiktok:'<path d="M9 18a3 3 0 1 1 0-6"/><path d="M12 4v14M12 4c.5 2.6 2.4 4.3 5 4.5"/>',
  youtube:'<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z"/>',
  telegram:'<path d="M21 4L3 11l6 2.2L18 7l-7 7.2V20l3.3-3.5L18 19z"/>',
  viber:'<path d="M12 3c5 0 8 2.6 8 7.6S17 18 12 18l-3 3v-3.4C5.4 16.6 4 14 4 10.6 4 5.6 7 3 12 3z"/><path d="M9.5 8.5c.3 2.4 2 4 4.5 4.6"/>',
  app:'<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M12 7v7M9 11l3 3 3-3M10.5 18.5h3"/>',
  menu:'<path d="M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10"/><path d="M16 21V3c-2 1-3 4-3 8h3"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  qr:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>',
  ok:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16.5 9.5"/>',
  warn:'<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4.5M12 17.5v.5"/>'
};
const icon = (k, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;

/* ---------- content types ---------- */
const escWifi = s => String(s || '').replace(/([\\;,:"])/g, '\\$1');
const escV = s => String(s || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
const icsDate = v => v ? v.replace(/[-:]/g, '') + (v.length === 16 ? '00' : '') : '';
const fixUrl = s => { let u = String(s || '').trim(); if (!u) return ''; if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u; return u; };
const handle = s => String(s || '').trim().replace(/^https?:\/\/(www\.|m\.)?[^/]+\//i, '').replace(/^@/, '').split(/[/?#\s]/)[0];
const isUrl = s => /^(https?:\/\/|www\.)/i.test(String(s || '').trim());
const digits = s => String(s || '').replace(/\D/g, '').replace(/^00/, '');
const TYPES = {
  url:{f:[{k:'url', l:'f_link', t:'url', ph:'https://bishisystems.com'}], b:d => fixUrl(d.url), label:d => d.url},
  wifi:{f:[{k:'ssid', l:'f_ssid', ph:'MyHomeWiFi'}, {k:'pass', l:'f_pass', ph:'#p_pass', half:1},
      {k:'enc', l:'f_sec', t:'select', o:[['WPA','o_wpa'],['WEP','o_wep'],['nopass','o_nopass']], half:1}, {k:'hidden', l:'f_hidden', t:'check'}],
    b:d => { if (!d.ssid) return ''; const e = d.enc || 'WPA'; return `WIFI:T:${e};S:${escWifi(d.ssid)};${e !== 'nopass' ? `P:${escWifi(d.pass)};` : ''}${d.hidden ? 'H:true;' : ''};`; },
    label:d => d.ssid},
  contact:{f:[{k:'first', l:'f_first', ph:'Ibish', half:1}, {k:'last', l:'f_last', ph:'Selmani', half:1},
      {k:'phone', l:'f_mobile', t:'tel', ph:'+49 151 2345678', half:1}, {k:'email', l:'f_email', t:'email', ph:'name@company.com', half:1},
      {k:'org', l:'f_company', ph:'BishiSystems', half:1}, {k:'job', l:'f_job', ph:'Developer', half:1},
      {k:'web', l:'f_web', t:'url', ph:'https://bishisystems.com'}, {k:'street', l:'f_street', ph:'Hauptstraße 1'},
      {k:'zip', l:'f_zip', ph:'10115', half:1}, {k:'city', l:'f_city', ph:'Berlin', half:1}, {k:'country', l:'f_country', ph:'Germany'}],
    b:d => { if (!(d.first || d.last || d.phone || d.email || d.org)) return '';
      const L = ['BEGIN:VCARD', 'VERSION:3.0', `N:${escV(d.last)};${escV(d.first)};;;`, `FN:${escV([d.first, d.last].filter(Boolean).join(' ') || d.org)}`];
      if (d.org) L.push('ORG:' + escV(d.org)); if (d.job) L.push('TITLE:' + escV(d.job));
      if (d.phone) L.push('TEL;TYPE=CELL:' + d.phone.trim()); if (d.email) L.push('EMAIL:' + d.email.trim());
      if (d.web) L.push('URL:' + d.web.trim());
      if (d.street || d.city || d.zip || d.country) L.push(`ADR;TYPE=WORK:;;${escV(d.street)};${escV(d.city)};;${escV(d.zip)};${escV(d.country)}`);
      L.push('END:VCARD'); return L.join('\n'); },
    label:d => [d.first, d.last].filter(Boolean).join(' ') || d.org},
  whatsapp:{f:[{k:'phone', l:'f_waphone', t:'tel', ph:'+49 151 2345678'}, {k:'msg', l:'f_msgopt', t:'textarea', ph:'#p_wamsg'}],
    b:d => { const n = digits(d.phone); return n ? 'https://wa.me/' + n + (d.msg ? '?text=' + encodeURIComponent(d.msg) : '') : ''; }, label:d => d.phone},
  email:{f:[{k:'to', l:'f_to', t:'email', ph:'name@company.com'}, {k:'subject', l:'f_subject', ph:'#p_subject'}, {k:'body', l:'f_message', t:'textarea', ph:'#p_body'}],
    b:d => { if (!d.to) return ''; const q = []; if (d.subject) q.push('subject=' + encodeURIComponent(d.subject)); if (d.body) q.push('body=' + encodeURIComponent(d.body));
      return 'mailto:' + d.to.trim() + (q.length ? '?' + q.join('&') : ''); }, label:d => d.to},
  phone:{f:[{k:'phone', l:'f_phone', t:'tel', ph:'+49 151 2345678'}],
    b:d => { const n = String(d.phone || '').replace(/[^\d+]/g, ''); return n ? 'tel:' + n : ''; }, label:d => d.phone},
  sms:{f:[{k:'phone', l:'f_phone', t:'tel', ph:'+49 151 2345678'}, {k:'msg', l:'f_message', t:'textarea', ph:'#p_sms'}],
    b:d => { const n = String(d.phone || '').replace(/[^\d+]/g, ''); return n ? `SMSTO:${n}:${d.msg || ''}` : ''; }, label:d => d.phone},
  location:{f:[{k:'addr', l:'f_addr', ph:'Brandenburger Tor, Berlin'}, {k:'lat', l:'f_lat', ph:'52.5163', half:1}, {k:'lng', l:'f_lng', ph:'13.3777', half:1}],
    b:d => { const la = String(d.lat || '').trim(), ln = String(d.lng || '').trim();
      if (la && ln) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(la + ',' + ln)}`;
      return d.addr ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(d.addr.trim()) : ''; },
    label:d => d.addr || `${d.lat}, ${d.lng}`},
  event:{f:[{k:'title', l:'f_evname', ph:'#p_evname'}, {k:'start', l:'f_start', t:'datetime-local', half:1}, {k:'end', l:'f_end', t:'datetime-local', half:1},
      {k:'where', l:'f_where', ph:'Hauptstraße 1, Berlin'}, {k:'desc', l:'f_details', t:'textarea', ph:'#p_details'}],
    b:d => { if (!d.title) return ''; const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', 'SUMMARY:' + escV(d.title)];
      if (d.start) L.push('DTSTART:' + icsDate(d.start)); if (d.end) L.push('DTEND:' + icsDate(d.end));
      if (d.where) L.push('LOCATION:' + escV(d.where)); if (d.desc) L.push('DESCRIPTION:' + escV(d.desc));
      L.push('END:VEVENT', 'END:VCALENDAR'); return L.join('\n'); }, label:d => d.title},
  text:{f:[{k:'text', l:'f_text', t:'textarea', ph:'#p_text'}], b:d => d.text || '', label:d => d.text},
  instagram:{f:[{k:'u', l:'f_handle', ph:'@bishisystems'}], b:d => { const h = handle(d.u); return h ? `https://www.instagram.com/${h}/` : ''; }, label:d => '@' + handle(d.u)},
  tiktok:{f:[{k:'u', l:'f_handle', ph:'@bishisystems'}], b:d => { const h = handle(d.u); return h ? `https://www.tiktok.com/@${h}` : ''; }, label:d => '@' + handle(d.u)},
  youtube:{f:[{k:'u', l:'f_yt', ph:'@bishisystems'}], b:d => { const v = String(d.u || '').trim(); if (!v) return ''; if (isUrl(v)) return fixUrl(v); return `https://www.youtube.com/@${handle(v)}`; }, label:d => d.u},
  telegram:{f:[{k:'u', l:'f_handle', ph:'@bishisystems'}], b:d => { const h = handle(d.u); return h ? `https://t.me/${h}` : ''; }, label:d => '@' + handle(d.u)},
  viber:{f:[{k:'phone', l:'f_waphone', t:'tel', ph:'+49 151 2345678'}], b:d => { const n = digits(d.phone); return n ? `viber://chat?number=%2B${n}` : ''; }, label:d => d.phone},
  app:{f:[{k:'url', l:'f_applink', t:'url', ph:'https://play.google.com/store/apps/details?id=…'}], b:d => fixUrl(d.url), label:d => d.url},
  menu:{f:[{k:'url', l:'f_menulink', t:'url', ph:'https://example.com/menu.pdf'}], b:d => fixUrl(d.url), label:d => d.url}
};

const FG = [['#141318','Ink'],['#2f2a7a','Indigo'],['#0c3b66','Navy'],['#0f6e56','Emerald'],['#8f3a1c','Terracotta'],['#8a6a2f','Gold'],['#7a1f45','Plum']];
const FG2 = [['#b08d57','Gold'],['#1d9e75','Teal'],['#d4537e','Rose'],['#378add','Sky'],['#d85a30','Coral']];
const BG = [['#ffffff','White'],['#fbf7ee','Cream'],['#eef3f1','Mint'],['#f3f0fa','Lilac']];
const SEGS = {
  gradSeg:['grad', [['', 'g_off'], ['linear', 'g_lin'], ['radial', 'g_rad']]],
  dotsSeg:['dots', [['square','d_square'], ['rounded','d_rounded'], ['dots','d_dots'], ['soft','d_soft']]],
  eyesSeg:['eyes', [['square','e_square'], ['rounded','e_rounded'], ['circle','e_circle']]],
  frameSeg:['frame', [['none','fr_none'], ['classic','fr_classic'], ['top','fr_top'], ['bubble','fr_bubble'], ['phone','fr_phone']]],
  eclSeg:['ecl', [['L','ecl_L'], ['M','ecl_M'], ['Q','ecl_Q'], ['H','ecl_H']]]
};

/* ---------- state ---------- */
const DEFAULT = {type:'url', data:{url:{url:'https://bishisystems.com'}},
  style:{fg:'#141318', fg2:'#b08d57', grad:'', bg:'#ffffff', eye:'', dots:'rounded', eyes:'rounded', frame:'none', frameText:'SCAN ME', ecl:'M', transparent:false, logo:null}};
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const fixStyle = s => { s = Object.assign({}, DEFAULT.style, s); if (typeof s.frame === 'boolean') s.frame = s.frame ? 'classic' : 'none'; return s; };
let state = load('qrs-state', null) || structuredClone(DEFAULT);
state.style = fixStyle(state.style); state.data = state.data || {};
if (!TYPES[state.type]) state.type = 'url';
let history = load('qrs-history', []).filter(h => TYPES[h.type]);
let current = null;

const $ = id => document.getElementById(id);
const escX = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const f3 = v => +v.toFixed(3);
const sleep = () => new Promise(r => setTimeout(r, 0));

/* ---------- SVG rendering ---------- */
let gradId = 0;
function rr(x, y, w, h, r) {
  r = Math.min(r, w/2, h/2);
  if (r <= 0) return `M${f3(x)} ${f3(y)}h${f3(w)}v${f3(h)}h${f3(-w)}z`;
  return `M${f3(x+r)} ${f3(y)}h${f3(w-2*r)}a${r} ${r} 0 0 1 ${r} ${r}v${f3(h-2*r)}a${r} ${r} 0 0 1 ${-r} ${r}h${f3(-(w-2*r))}a${r} ${r} 0 0 1 ${-r} ${-r}v${f3(-(h-2*r))}a${r} ${r} 0 0 1 ${r} ${-r}z`;
}
function frameGeom(n, kind) {
  if (kind === 'classic') return {W:n+10, H:n+15, ox:5, oy:5};
  if (kind === 'top') return {W:n+10, H:n+15, ox:5, oy:10};
  if (kind === 'bubble') return {W:n+8, H:n+14.4, ox:4, oy:4};
  if (kind === 'phone') return {W:n+12, H:n+18.6, ox:6, oy:8.6};
  return {W:n+8, H:n+8, ox:4, oy:4};
}
function buildSVG(qr, st, px) {
  const n = qr.size, kind = st.frame || 'none', {W, H, ox, oy} = frameGeom(n, kind);
  const solidBg = st.transparent ? '#ffffff' : st.bg, label = escX(String(st.frameText || 'SCAN ME').slice(0, 24));
  const len = Math.max(4, String(st.frameText || 'SCAN ME').slice(0, 24).length);
  const text = (cx, cy, fill, aw) => { const fs = Math.min(2.6, aw/(len*0.66));
    return `<text x="${f3(cx)}" y="${f3(cy + fs*0.36)}" text-anchor="middle" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-weight="700" font-size="${f3(fs)}" letter-spacing="${f3(fs*0.08)}" fill="${fill}">${label}</text>`; };
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f3(W)} ${f3(H)}"${px ? ` width="${px}" height="${Math.round(px*H/W)}"` : ''} shape-rendering="geometricPrecision">`;
  let paint = st.fg;
  if (st.grad) {
    const id = 'qg' + (++gradId);
    s += st.grad === 'radial'
      ? `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${ox + n/2}" cy="${oy + n/2}" r="${f3(n*0.72)}"><stop offset="0" stop-color="${st.fg}"/><stop offset="1" stop-color="${st.fg2}"/></radialGradient></defs>`
      : `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${ox}" y1="${oy}" x2="${ox + n}" y2="${oy + n}"><stop offset="0" stop-color="${st.fg}"/><stop offset="1" stop-color="${st.fg2}"/></linearGradient></defs>`;
    paint = `url(#${id})`;
  }
  if (kind === 'classic' || kind === 'top') {
    const hy = kind === 'top' ? 6 : 1;
    s += `<path fill-rule="evenodd" fill="${st.fg}" d="${rr(0, 0, W, H, 2.4)}${rr(1, hy, W-2, W-2, 1.6)}"/>`;
    if (!st.transparent) s += `<path fill="${st.bg}" d="${rr(1, hy, W-2, W-2, 1.6)}"/>`;
    s += text(W/2, kind === 'top' ? 3.1 : W + 2.4, solidBg, W - 4);
  } else if (kind === 'bubble') {
    if (!st.transparent) s += `<path fill="${st.bg}" d="${rr(0, 0, W, W, 2)}"/>`;
    const fs = Math.min(2.6, (W - 4)/(len*0.66)), pw = Math.min(W, len*fs*0.7 + 5), py = W + 1.8;
    s += `<path fill="${st.fg}" d="${rr((W - pw)/2, py, pw, 4.6, 2.3)}M${f3(W/2 - 1.2)} ${f3(py + 0.1)}L${f3(W/2)} ${f3(py - 1.1)}L${f3(W/2 + 1.2)} ${f3(py + 0.1)}z"/>`;
    s += text(W/2, py + 2.3, solidBg, pw - 3);
  } else if (kind === 'phone') {
    s += `<path fill-rule="evenodd" fill="${st.fg}" d="${rr(0, 0, W, H, 4)}${rr(1.4, 4, W-2.8, H-6, 2.2)}"/>`;
    if (!st.transparent) s += `<path fill="${st.bg}" d="${rr(1.4, 4, W-2.8, H-6, 2.2)}"/>`;
    s += `<path fill="${solidBg}" fill-opacity=".45" d="${rr(W/2 - 3, 1.5, 6, 1, 0.5)}${rr(W/2 - 3, H - 1.3, 6, 0.5, 0.25)}"/>`;
    s += text(W/2, n + 14.6, st.fg, W - 5);
  } else if (!st.transparent) {
    s += `<rect width="${W}" height="${H}" rx="1.2" fill="${st.bg}"/>`;
  }
  let lx = -1, ls = 0;
  if (st.logo) { ls = Math.round(n*0.22); if ((n - ls) % 2) ls++; lx = (n - ls)/2; }
  const inLogo = (x, y) => lx >= 0 && x >= lx && x < lx + ls && y >= lx && y < lx + ls;
  const inFinder = (x, y) => (x < 7 && y < 7) || (x >= n-7 && y < 7) || (x < 7 && y >= n-7);
  const dark = (x, y) => x >= 0 && y >= 0 && x < n && y < n && qr.modules[y][x] && !inFinder(x, y) && !inLogo(x, y);
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (!dark(x, y)) continue;
    const X = x + ox, Y = f3(y + oy);
    if (st.dots === 'square') d += `M${X} ${Y}h1.02v1.02h-1.02z`;
    else if (st.dots === 'dots') { const r = 0.43; d += `M${f3(X+0.5-r)} ${f3(Y+0.5)}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`; }
    else if (st.dots === 'soft') d += rr(X + 0.06, Y + 0.06, 0.88, 0.88, 0.26);
    else {
      const r = 0.5, u = dark(x, y-1), dn = dark(x, y+1), l = dark(x-1, y), rt = dark(x+1, y);
      const tl = !u && !l, tr = !u && !rt, br = !dn && !rt, bl = !dn && !l;
      d += `M${tl ? X+r : X} ${Y}H${tr ? X+1-r : X+1.02}` + (tr ? `A${r} ${r} 0 0 1 ${X+1} ${f3(Y+r)}` : '')
        + `V${br ? f3(Y+1-r) : f3(Y+1.02)}` + (br ? `A${r} ${r} 0 0 1 ${X+1-r} ${f3(Y+1)}` : '')
        + `H${bl ? X+r : X}` + (bl ? `A${r} ${r} 0 0 1 ${X} ${f3(Y+1-r)}` : '')
        + `V${tl ? f3(Y+r) : Y}` + (tl ? `A${r} ${r} 0 0 1 ${X+r} ${Y}` : '') + 'z';
    }
  }
  s += `<path fill="${paint}" d="${d}"/>`;
  const R = {square:[0, 0, 0], rounded:[2.2, 1.3, 0.9], circle:[3.5, 2.5, 1.5]}[st.eyes] || [0, 0, 0];
  let e = '', ei = '';
  for (const [ex, ey] of [[0, 0], [n-7, 0], [0, n-7]]) {
    e += rr(ex+ox, ey+oy, 7, 7, R[0]) + rr(ex+ox+1, ey+oy+1, 5, 5, R[1]);
    ei += rr(ex+ox+2, ey+oy+2, 3, 3, R[2]);
  }
  const eyePaint = st.eye || paint;
  s += `<path fill-rule="evenodd" fill="${eyePaint}" d="${e}"/><path fill="${eyePaint}" d="${ei}"/>`;
  if (st.logo) {
    s += `<path fill="${solidBg}" d="${rr(lx+ox, lx+oy, ls, ls, 0.9)}"/>`;
    s += `<image href="${st.logo}" x="${f3(lx+ox+0.5)}" y="${f3(lx+oy+0.5)}" width="${ls-1}" height="${ls-1}" preserveAspectRatio="xMidYMid meet"/>`;
  }
  return s + '</svg>';
}
// render an SVG string to a canvas
function svgCanvas(svg, white) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const g = c.getContext('2d'); if (white) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
      g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0); res(c);
    };
    img.onerror = rej;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}
const canvasBlob = (c, type = 'image/png', q) => new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error('blob')), type, q));

/* ---------- UI building ---------- */
function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
  document.querySelectorAll('[data-i18n-ph]').forEach(el => el.placeholder = t(el.dataset.i18nPh));
  document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); el.title = t(el.dataset.i18nAria); });
  Object.entries(SEGS).forEach(([id, [, list]]) => { $(id).innerHTML = list.map(([v, k]) => `<button type="button" data-v="${v}">${escX(t(k))}</button>`).join(''); });
  buildTypes(); buildFields(); update(); renderHistory();
}
function buildTypes() {
  $('types').innerHTML = Object.keys(TYPES).map(k =>
    `<button type="button" class="type${k === state.type ? ' on' : ''}" data-type="${k}" aria-pressed="${k === state.type}">${icon(k)}<span>${escX(t('ty_' + k))}</span></button>`).join('');
}
function buildFields() {
  const ty = TYPES[state.type], data = state.data[state.type] || (state.data[state.type] = {});
  $('contentTitle').textContent = t('tt_' + state.type);
  const box = $('fields'); box.textContent = '';
  ty.f.forEach(fd => {
    const wrap = document.createElement('div'); wrap.className = 'field' + (fd.half ? ' half' : '');
    const id = 'f_' + state.type + '_' + fd.k;
    if (fd.t === 'check') {
      const lab = document.createElement('label'); lab.className = 'check';
      const inp = document.createElement('input'); inp.type = 'checkbox'; inp.id = id; inp.checked = !!data[fd.k];
      inp.addEventListener('change', () => { data[fd.k] = inp.checked; update(); });
      lab.append(inp, document.createTextNode(t(fd.l))); wrap.append(lab); box.append(wrap); return;
    }
    const lab = document.createElement('label'); lab.htmlFor = id; lab.textContent = t(fd.l);
    let inp;
    if (fd.t === 'textarea') inp = document.createElement('textarea');
    else if (fd.t === 'select') { inp = document.createElement('select'); fd.o.forEach(([v, k]) => inp.add(new Option(t(k), v))); }
    else { inp = document.createElement('input'); inp.type = fd.t || 'text'; }
    inp.className = 'input'; inp.id = id;
    if (fd.ph) inp.placeholder = fd.ph[0] === '#' ? t(fd.ph.slice(1)) : fd.ph;
    inp.setAttribute('autocomplete', 'off');
    inp.value = data[fd.k] ?? (fd.t === 'select' ? fd.o[0][0] : '');
    if (fd.t === 'select') data[fd.k] = inp.value;
    inp.addEventListener('input', () => { data[fd.k] = inp.value; update(); });
    wrap.append(lab, inp); box.append(wrap);
  });
}
function swatches(boxId, list, key) {
  const box = $(boxId);
  box.innerHTML = list.map(([c, n]) => `<button type="button" class="swatch" style="background:${c}" data-c="${c}" title="${n}" aria-label="${n}"></button>`).join('')
    + `<span class="color"><input type="color" aria-label="Custom color"></span>`;
  box.addEventListener('click', e => { const b = e.target.closest('.swatch'); if (!b) return; state.style[key] = b.dataset.c; if (key === 'bg') state.style.transparent = false; update(); });
  box.querySelector('input[type=color]').addEventListener('input', e => { state.style[key] = e.target.value; if (key === 'bg') state.style.transparent = false; update(); });
}
function syncStyleUI() {
  const st = state.style;
  [['fgSwatches', 'fg'], ['fg2Swatches', 'fg2'], ['bgSwatches', 'bg']].forEach(([id, k]) =>
    document.querySelectorAll(`#${id} .swatch`).forEach(b => b.classList.toggle('on', !(k === 'bg' && st.transparent) && b.dataset.c === st[k])));
  Object.entries(SEGS).forEach(([id, [k]]) => {
    const val = k === 'ecl' && st.logo ? 'H' : st[k];
    document.querySelectorAll(`#${id} button`).forEach(b => b.classList.toggle('on', b.dataset.v === val));
  });
  $('fg2Row').style.display = st.grad ? '' : 'none';
  $('transparent').checked = st.transparent;
  $('eyeColor').value = st.eye || st.fg; $('eyeReset').style.display = st.eye ? '' : 'none';
  $('frameText').disabled = st.frame === 'none';
  if (document.activeElement !== $('frameText')) $('frameText').value = st.frameText;
  $('logoPrev').style.display = st.logo ? '' : 'none'; if (st.logo) $('logoPrev').src = st.logo;
  $('logoRemove').style.display = st.logo ? '' : 'none'; $('logoLabel').textContent = t(st.logo ? 'change' : 'addlogo');
  $('eclNote').textContent = st.logo ? t('eclnote') : '';
  $('stage').classList.toggle('solid', !st.transparent);
}

/* ---------- main update ---------- */
const eclOf = st => st.logo ? 'H' : st.ecl;
function update() {
  const ty = TYPES[state.type], data = state.data[state.type] || {};
  const payload = ty.b(data);
  syncStyleUI();
  store('qrs-state', state);
  $('err').textContent = '';
  if (!payload) {
    current = null;
    $('qr').innerHTML = `<div class="empty">${icon('qr')}<div>${escX(t('fillin'))}</div></div>`;
    $('meta').innerHTML = ''; return;
  }
  const ecl = eclOf(state.style);
  try { current = {qr: QR.encode(payload, ecl), payload}; }
  catch {
    current = null; $('qr').innerHTML = ''; $('meta').innerHTML = '';
    $('err').textContent = t('toolong') + (ecl !== 'L' ? t('toolong2') : '.');
    return;
  }
  $('qr').innerHTML = buildSVG(current.qr, state.style);
  const q = current.qr;
  $('meta').innerHTML = `<span>${escX(t('version'))} ${q.version}</span><span>${q.size}×${q.size}</span><span>${q.bytes} ${escX(t('bytes'))}</span>`;
  if (q.version > 15) $('err').textContent = t('lots');
  const st = state.style, fgL = Math.max(lum(st.fg), st.grad ? lum(st.fg2) : 0), bgL = st.transparent ? 1 : lum(st.bg);
  if (bgL < fgL) $('err').textContent = t('inverted');
  else if ((bgL + 0.05)/(fgL + 0.05) < 3) $('err').textContent = t('lowcontrast');
}
function lum(hex) {
  const v = parseInt(String(hex).slice(1), 16), c = [v >> 16, (v >> 8) & 255, v & 255].map(x => { x /= 255; return x <= 0.03928 ? x/12.92 : ((x + 0.055)/1.055) ** 2.4; });
  return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2];
}

/* ---------- export ---------- */
function toast(msg) { const el = $('toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('show'), 2400); }
const fileName = ext => `qr-${state.type}-${new Date().toISOString().slice(0, 10)}.${ext}`;
function need() { if (!current) { toast(t('toast_fill')); return false; } return true; }
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const pngBlob = async () => canvasBlob(await svgCanvas(buildSVG(current.qr, state.style, +$('pngSize').value)));
$('dlPng').onclick = async () => { if (!need()) return; try { download(await pngBlob(), fileName('png')); saveHistory(true); toast(t('toast_png')); } catch { toast(t('toast_pngfail')); } };
$('dlSvg').onclick = () => { if (!need()) return; download(new Blob([buildSVG(current.qr, state.style, 1024)], {type:'image/svg+xml'}), fileName('svg')); saveHistory(true); toast(t('toast_svg')); };
$('copyBtn').onclick = async () => {
  if (!need()) return;
  try { await navigator.clipboard.write([new ClipboardItem({'image/png': pngBlob()})]); toast(t('toast_copied')); }
  catch { toast(t('toast_copyfail')); }
};
$('saveBtn').onclick = () => { if (need()) { saveHistory(false); toast(t('toast_saved')); } };

/* ---------- history ---------- */
function saveHistory(quiet) {
  const ty = TYPES[state.type], data = structuredClone(state.data[state.type] || {});
  const label = String(ty.label(data) || '').slice(0, 80);
  const key = state.type + '|' + JSON.stringify(data) + '|' + JSON.stringify(state.style);
  history = history.filter(h => h.key !== key);
  history.unshift({key, type:state.type, data, style:structuredClone(state.style), label, time:Date.now()});
  history = history.slice(0, 10);
  if (!store('qrs-history', history)) { history.forEach(h => h.style.logo = null); store('qrs-history', history); if (!quiet) toast(t('toast_nologo')); }
  renderHistory();
}
function renderHistory() {
  const box = $('hist'); box.textContent = '';
  $('clearHist').style.display = history.length ? '' : 'none';
  if (!history.length) { const e = document.createElement('div'); e.className = 'hist-empty'; e.textContent = t('histempty'); box.append(e); return; }
  history.forEach((h, i) => {
    const el = document.createElement('div'); el.className = 'hitem'; el.tabIndex = 0;
    const th = document.createElement('div'); th.className = 'hthumb';
    const hs = fixStyle(h.style);
    try { th.innerHTML = buildSVG(QR.encode(TYPES[h.type].b(h.data), eclOf(hs)), Object.assign({}, hs, {frame:'none'})); } catch {}
    const tx = document.createElement('div'); tx.className = 'htext';
    const a = document.createElement('div'); a.textContent = h.label || t('ty_' + h.type);
    const sm = document.createElement('small'); sm.textContent = t('ty_' + h.type) + ' · ' + new Date(h.time).toLocaleString(lang, {dateStyle:'medium', timeStyle:'short'});
    tx.append(a, sm);
    const del = document.createElement('button'); del.type = 'button'; del.className = 'hdel'; del.setAttribute('aria-label', t('remove_item')); del.innerHTML = icon('x');
    del.onclick = ev => { ev.stopPropagation(); history.splice(i, 1); store('qrs-history', history); renderHistory(); };
    const open = () => { state.type = h.type; state.data[h.type] = structuredClone(h.data); state.style = fixStyle(structuredClone(h.style)); buildTypes(); buildFields(); update(); window.scrollTo({top:0, behavior:'smooth'}); };
    el.onclick = open; el.onkeydown = ev => { if (ev.key === 'Enter') open(); };
    el.append(th, tx, del); box.append(el);
  });
}
$('clearHist').onclick = () => { if (confirm(t('confirm_clear'))) { history = []; store('qrs-history', history); renderHistory(); } };

/* ---------- scan test ---------- */
async function checkCode(qr, st) {
  const n = qr.size, S = 10;
  const c = await svgCanvas(buildSVG(qr, Object.assign({}, st, {frame:'none'}), (n + 8)*S), true);
  const px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, L = [];
  let lo = 1, hi = 0;
  for (let y = 0; y < n; y++) { const row = []; for (let x = 0; x < n; x++) {
    let sum = 0;
    for (const [dx, dy] of [[4, 4], [5, 4], [4, 5], [5, 5]]) { const i = (((y + 4)*S + dy)*c.width + (x + 4)*S + dx)*4; sum += (0.2126*px[i] + 0.7152*px[i+1] + 0.0722*px[i+2])/255; }
    const v = sum/4; row.push(v); lo = Math.min(lo, v); hi = Math.max(hi, v); } L.push(row); }
  const thr = (lo + hi)/2;
  if (hi - lo < 0.08) return {ok:false};
  try { const r = QR.decode(L.map(row => row.map(v => v < thr))); return {ok:true, ...r}; } catch {}
  try { const r = QR.decode(L.map(row => row.map(v => v >= thr))); return {ok:false, inverted:true, ...r}; } catch {}
  return {ok:false};
}
let camStream = null, camTimer = null, detector = null;
const hasDetector = async () => { try { return 'BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes('qr_code'); } catch { return false; } };
function stopCam() { if (camTimer) clearTimeout(camTimer); camTimer = null; if (camStream) camStream.getTracks().forEach(tr => tr.stop()); camStream = null; $('camVideo').style.display = 'none'; $('camBtn').textContent = t('sc_start'); }
function showCam(found, text) { const box = $('camResult'); box.textContent = ''; if (!found) { box.textContent = text; return; }
  const b = document.createElement('b'); b.textContent = t('sc_found') + ': '; const s = document.createElement('span'); s.textContent = text; box.append(b, s); }
$('scanBtn').onclick = async () => {
  if (!need()) return;
  const box = $('scanResult'); box.className = 'result'; box.textContent = '…'; $('scanDlg').showModal();
  const r = await checkCode(current.qr, state.style);
  box.textContent = '';
  const head = document.createElement('div'); head.className = 'rhead';
  head.innerHTML = icon(r.ok ? 'ok' : 'warn'); const ht = document.createElement('span'); ht.textContent = r.ok ? t('sc_ok') : (r.inverted ? t('sc_inv') : t('sc_bad')); head.append(ht);
  box.classList.add(r.ok ? 'good' : 'bad'); box.append(head);
  if (r.text !== undefined) {
    const cl = document.createElement('div'); cl.className = 'rlabel'; cl.textContent = t('sc_contains');
    const pre = document.createElement('pre'); pre.textContent = r.text.length > 400 ? r.text.slice(0, 400) + '…' : r.text;
    box.append(cl, pre);
  }
  if (r.ok) {
    const pct = Math.max(0, Math.round(r.margin*100));
    const ml = document.createElement('div'); ml.className = 'rlabel'; ml.textContent = `${t('sc_margin')}: ${pct}%`;
    const bar = document.createElement('div'); bar.className = 'bar'; const fill = document.createElement('i'); fill.style.width = pct + '%';
    fill.style.background = pct > 60 ? 'var(--good)' : pct > 25 ? 'var(--accent)' : 'var(--danger)'; bar.append(fill);
    const hint = document.createElement('small'); hint.textContent = t('sc_margin_hint');
    box.append(ml, bar, hint);
  }
  const can = await hasDetector();
  $('camTools').style.display = can ? '' : 'none'; $('camNo').style.display = can ? 'none' : '';
};
$('camBtn').onclick = async () => {
  if (camStream) { stopCam(); return; }
  try {
    detector = detector || new BarcodeDetector({formats:['qr_code']});
    camStream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
    const v = $('camVideo'); v.srcObject = camStream; v.style.display = ''; await v.play();
    $('camBtn').textContent = t('sc_stop'); showCam(false, t('sc_point'));
    const loop = async () => { if (!camStream) return;
      try { const r = await detector.detect(v); if (r.length) { showCam(true, r[0].rawValue); stopCam(); return; } } catch {}
      camTimer = setTimeout(loop, 250); };
    loop();
  } catch { stopCam(); showCam(false, t('sc_camfail')); }
};
$('camFile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { detector = detector || new BarcodeDetector({formats:['qr_code']}); const bmp = await createImageBitmap(f); const r = await detector.detect(bmp);
    showCam(!!r.length, r.length ? r[0].rawValue : t('sc_none')); } catch { showCam(false, t('sc_none')); }
};
$('scanDlg').addEventListener('close', stopCam);

/* ---------- bulk ---------- */
let bulkMode = 'url', bulkFmt = 'png';
const segPick = (id, cb) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
  $(id).querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); cb(b.dataset.v); });
segPick('bulkModeSeg', v => bulkMode = v); segPick('bulkFmtSeg', v => bulkFmt = v);
function parseLine(line) {
  const m = line.match(/^\s*"((?:[^"]|"")*)"\s*[,;\t]\s*(.*)$/) || line.match(/^([^,;\t]*)[,;\t](.*)$/);
  if (m && !/^\s*(https?:\/\/|www\.)/i.test(line)) { const content = m[2].trim().replace(/^"(.*)"$/s, '$1').replace(/""/g, '"'); if (content) return {name: m[1].replace(/""/g, '"').trim(), content}; }
  return {name: '', content: line.trim()};
}
$('bulkFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  f.text().then(txt => { $('bulkText').value = txt.replace(/^\uFEFF/, ''); $('bulkMsg').textContent = ''; }); };
$('bulkBtn').onclick = () => { $('bulkMsg').textContent = ''; $('bulkDlg').showModal(); };
$('bulkGo').onclick = async () => {
  const lines = $('bulkText').value.split(/\r?\n/).filter(l => l.trim());
  const msg = $('bulkMsg');
  if (!lines.length) { msg.textContent = t('bk_empty'); return; }
  if (lines.length > 500) { msg.textContent = t('bk_max'); return; }
  const files = [], used = new Set(), enc = new TextEncoder(), useName = $('bulkLabel').checked, px = +$('pngSize').value;
  $('bulkGo').disabled = true;
  try {
    for (let i = 0; i < lines.length; i++) {
      msg.textContent = `${t('bk_making')} ${i + 1} ${t('bk_of')} ${lines.length}…`; if (i % 5 === 0) await sleep();
      const {name, content} = parseLine(lines[i]);
      const payload = bulkMode === 'url' ? fixUrl(content) : content;
      const st = Object.assign({}, state.style);
      if (useName && name) { st.frameText = name; if (st.frame === 'none') st.frame = 'classic'; }
      let qr; try { qr = QR.encode(payload, eclOf(st)); } catch { continue; }
      let base = (name || String(i + 1).padStart(3, '0')).replace(/[\\/:*?"<>|\x00-\x1f]+/g, '-').trim().slice(0, 60) || 'qr', fn = base, k = 2;
      while (used.has(fn.toLowerCase())) fn = `${base} (${k++})`;
      used.add(fn.toLowerCase());
      const svg = buildSVG(qr, st, px);
      const data = bulkFmt === 'svg' ? enc.encode(svg) : new Uint8Array(await (await canvasBlob(await svgCanvas(svg))).arrayBuffer());
      files.push({name: `${fn}.${bulkFmt}`, data});
    }
    download(Files.zip(files), `qr-codes-${new Date().toISOString().slice(0, 10)}.zip`);
    msg.textContent = `${files.length} ${t('bk_done')}`; toast(t('toast_zip'));
  } finally { $('bulkGo').disabled = false; }
};

/* ---------- print sheet ---------- */
const LAYOUTS = {1:[1, 1], 4:[2, 2], 6:[2, 3], 12:[3, 4], 20:[4, 5], 35:[5, 7]};
let perPage = 6;
segPick('perSeg', v => { perPage = +v; printInfo(); });
function printInfo() {
  if (!current) return;
  const g = frameGeom(current.qr.size, state.style.frame || 'none'), [cols, rows] = LAYOUTS[perPage];
  const cm = Files.sheetWidthCm(g.W, g.H, cols, rows);
  $('prInfo').textContent = t('pr_size', {cm: cm.toFixed(1)}) + (cm < 2 ? ' ' + t('pr_small') : '');
}
$('printBtn').onclick = () => { if (!need()) return; printInfo(); $('printDlg').showModal(); };
$('printGo').onclick = async () => {
  const [cols, rows] = LAYOUTS[perPage], pages = Math.min(20, Math.max(1, Math.round(+$('prPages').value || 1)));
  const px = perPage === 1 ? 1600 : perPage <= 6 ? 1000 : 700;
  const c = await svgCanvas(buildSVG(current.qr, state.style, px), true);
  const bin = atob(c.toDataURL('image/jpeg', 0.95).split(',')[1]), jpeg = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) jpeg[i] = bin.charCodeAt(i);
  const {blob} = Files.pdfSheet(jpeg, c.width, c.height, {cols, rows, pages, cut: $('prCut').checked});
  download(blob, fileName('pdf')); toast(t('toast_pdf'));
};

/* ---------- events ---------- */
$('types').addEventListener('click', e => { const b = e.target.closest('.type'); if (!b) return; state.type = b.dataset.type; buildTypes(); buildFields(); update(); });
Object.entries(SEGS).forEach(([id, [k]]) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; state.style[k] = b.dataset.v; update(); }));
$('transparent').onchange = e => { state.style.transparent = e.target.checked; update(); };
$('eyeColor').oninput = e => { state.style.eye = e.target.value; update(); };
$('eyeReset').onclick = () => { state.style.eye = ''; update(); };
$('frameText').oninput = e => { state.style.frameText = e.target.value; update(); };
$('logoRemove').onclick = () => { state.style.logo = null; update(); };
$('logoFile').onchange = e => {
  const file = e.target.files[0]; e.target.value = '';
  if (!file || !file.type.startsWith('image/')) { if (file) toast(t('toast_img')); return; }
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    const m = 256, k = Math.min(1, m / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.width*k)); c.height = Math.max(1, Math.round(img.height*k));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    state.style.logo = c.toDataURL('image/png'); update();
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast(t('toast_imgfail')); };
  img.src = url;
};
document.querySelectorAll('dialog [data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
function setTheme(th) { document.documentElement.dataset.theme = th; $('themeBtn').innerHTML = icon(th === 'dark' ? 'sun' : 'moon'); store('qrs-theme', th); }
$('themeBtn').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
$('langSel').onchange = e => { lang = e.target.value; store('qrs-lang', lang); applyLang(); };

/* ---------- start ---------- */
setTheme(load('qrs-theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
lang = load('qrs-lang', null) || ((navigator.language || 'en').slice(0, 2).toLowerCase());
if (!I18N[lang]) lang = 'en';
$('langSel').value = lang;
swatches('fgSwatches', FG, 'fg'); swatches('fg2Swatches', FG2, 'fg2'); swatches('bgSwatches', BG, 'bg');
applyLang();
