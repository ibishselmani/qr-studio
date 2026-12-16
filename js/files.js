/* Small ZIP (store) and PDF writers for QR Studio. No outside libraries. */
const Files = (() => {
  const CRC = (() => { const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = u8 => { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };

  // files: [{name, data: Uint8Array}]
  function zip(files) {
    const enc = new TextEncoder(), parts = [], central = [];
    const d = new Date(), time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
      date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    let offset = 0;
    for (const f of files) {
      const name = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, time, true); h.setUint16(12, date, true); h.setUint32(14, crc, true); h.setUint32(18, size, true);
      h.setUint32(22, size, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), name, f.data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
      c.setUint16(10, 0, true); c.setUint16(12, time, true); c.setUint16(14, date, true); c.setUint32(16, crc, true);
      c.setUint32(20, size, true); c.setUint32(24, size, true); c.setUint16(28, name.length, true);
      c.setUint32(42, offset, true);
      central.push(new Uint8Array(c.buffer), name);
      offset += 30 + name.length + size;
    }
    const cdSize = central.reduce((s, p) => s + p.length, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
    e.setUint32(12, cdSize, true); e.setUint32(16, offset, true);
    return new Blob([...parts, ...central, new Uint8Array(e.buffer)], {type: 'application/zip'});
  }

  // A4 PDF with one JPEG drawn many times. jpeg: Uint8Array, w/h: image pixels.
  // layout: {cols, rows, pages, cut}
  function pdfSheet(jpeg, w, h, layout) {
    const PW = 595.28, PH = 841.89, M = 28, enc = s => new Uint8Array([...s].map(c => c.charCodeAt(0) & 255));
    const {cols, rows, pages, cut} = layout, cw = (PW - 2*M)/cols, ch = (PH - 2*M)/rows, aspect = h/w;
    const dw = Math.min(cw*0.86, ch*0.86/aspect), dh = dw*aspect;
    const chunks = [], offs = []; let pos = 0;
    const add = x => { const u = typeof x === 'string' ? enc(x) : x; chunks.push(u); pos += u.length; };
    const obj = (n, body) => { offs[n] = pos; add(`${n} 0 obj\n`); body(); add('\nendobj\n'); };
    add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    const pageIds = Array.from({length: pages}, (_, i) => 4 + i*2);
    obj(1, () => add('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2, () => add(`<< /Type /Pages /Kids [${pageIds.map(i => i + ' 0 R').join(' ')}] /Count ${pages} >>`));
    obj(3, () => { add(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`); add(jpeg); add('\nendstream'); });
    let ops = '';
    if (cut) {
      ops += '0.78 G 0.4 w [3 3] 0 d\n';
      for (let c = 0; c <= cols; c++) ops += `${(M + c*cw).toFixed(2)} ${M} m ${(M + c*cw).toFixed(2)} ${(PH - M).toFixed(2)} l S\n`;
      for (let r = 0; r <= rows; r++) ops += `${M} ${(M + r*ch).toFixed(2)} m ${(PW - M).toFixed(2)} ${(M + r*ch).toFixed(2)} l S\n`;
    }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = M + c*cw + (cw - dw)/2, y = PH - M - (r + 1)*ch + (ch - dh)/2;
      ops += `q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im1 Do Q\n`;
    }
    pageIds.forEach(id => {
      obj(id, () => add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im1 3 0 R >> >> /Contents ${id + 1} 0 R >>`));
      obj(id + 1, () => add(`<< /Length ${ops.length} >>\nstream\n${ops}endstream`));
    });
    const n = 4 + pages*2, xref = pos;
    let x = `xref\n0 ${n}\n0000000000 65535 f \n`;
    for (let i = 1; i < n; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
    add(x + `trailer\n<< /Size ${n} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return {blob: new Blob(chunks, {type: 'application/pdf'}), codeWidthCm: dw/72*2.54};
  }
  const sheetWidthCm = (w, h, cols, rows) => { const PW = 595.28, PH = 841.89, M = 28, cw = (PW - 2*M)/cols, ch = (PH - 2*M)/rows;
    return Math.min(cw*0.86, ch*0.86/(h/w))/72*2.54; };

  return { zip, pdfSheet, sheetWidthCm, crc32 };
})();
