// JPEG를 한 쪽에 하나씩 담는 작은 PDF. pages: [{jpg: Uint8Array, w, h}], 종이 크기는 mm
function makePDF(pages, mm, title) {
  const enc = new TextEncoder(), out = [], off = []; let at = 0; const put = v => { const b = typeof v === 'string' ? enc.encode(v) : v; out.push(b); at += b.length; }, obj = (n, f) => { off[n] = at; put(n + ' 0 obj\n'); f(); put('\nendobj\n'); }, pt = v => +(v * 72 / 25.4).toFixed(2), [W, H] = mm.map(pt), N = pages.length;
  const hex = '<FEFF' + [...title].map(c => c.charCodeAt(0).toString(16).padStart(4, '0').toUpperCase()).join('') + '>';
  put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10])); obj(1, () => put('<</Type/Catalog/Pages 2 0 R>>')); obj(2, () => put(`<</Type/Pages/Count ${N}/Kids[${pages.map((_, i) => 4 + i * 3 + ' 0 R').join(' ')}]>>`)); obj(3, () => put(`<</Title${hex}>>`));
  pages.forEach((p, i) => { const n = 4 + i * 3, c = `q ${W} 0 0 ${H} 0 0 cm /I Do Q`; obj(n, () => put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<</I ${n + 2} 0 R>>>>/Contents ${n + 1} 0 R>>`)); obj(n + 1, () => put(`<</Length ${c.length}>>stream\n${c}\nendstream`)); obj(n + 2, () => { put(`<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.jpg.length}>>stream\n`); put(p.jpg); put('\nendstream'); }); });
  const x = at, T = 4 + N * 3; put(`xref\n0 ${T}\n0000000000 65535 f \n`); for (let i = 1; i < T; i++) put(String(off[i]).padStart(10, '0') + ' 00000 n \n'); put(`trailer<</Size ${T}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${x}\n%%EOF\n`); const r = new Uint8Array(at); let k = 0; for (const b of out) { r.set(b, k); k += b.length; } return r;
}
if (typeof module !== 'undefined') module.exports = { makePDF };
