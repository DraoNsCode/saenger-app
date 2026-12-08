// Ein ausgedachtes Noten-PDF für den Klick-Test (keine echten Lieder: die Noten sind privat).
// Zwei A4-Seiten mit breitem weißem Rand, je Zeile zwei Systeme (oben Sopran und Alt, unten Tenor und Bass),
// Taktstriche, Taktzahlen und Notenköpfe. Damit sieht man, ob die Lied-Seite den Rand abschneidet und mehrere Seiten zeigt.

function kreis(x, y, r) {
  const k = r * 0.5523;
  return `${x + r} ${y} m ${x + r} ${y + k} ${x + k} ${y + r} ${x} ${y + r} c ${x - k} ${y + r} ${x - r} ${y + k} ${x - r} ${y} c ${x - r} ${y - k} ${x - k} ${y - r} ${x} ${y - r} c ${x + k} ${y - r} ${x + r} ${y - k} ${x + r} ${y} c f`;
}

function seitenInhalt(nr) {
  const z = [];
  const links = 72;
  const rechts = 523;
  let oben = 770;
  if (nr === 1) {
    z.push(`BT /F1 16 Tf ${links} 790 Td (Testnoten - keine echten Noten) Tj ET`);
    oben = 750;
  }
  let takt = nr === 1 ? 1 : 13;
  let zufall = nr * 7;
  const naechste = () => (zufall = (zufall * 31 + 11) % 97);
  for (let zeile = 0; zeile < 4; zeile++) {
    const y0 = oben - zeile * 160;
    const systeme = [y0, y0 - 64];
    z.push('0.6 w');
    for (const ys of systeme) for (let l = 0; l < 5; l++) z.push(`${links} ${ys - l * 7} m ${rechts} ${ys - l * 7} l S`);
    z.push(`BT /F1 9 Tf ${links} ${y0 + 10} Td (${takt}) Tj ET`);
    const breite = (rechts - links) / 3;
    z.push('1.2 w');
    for (let t = 0; t <= 3; t++) {
      const x = links + t * breite;
      z.push(`${x} ${y0} m ${x} ${y0 - 64 - 28} l S`);
    }
    for (let t = 0; t < 3; t++) {
      for (let n = 0; n < 4; n++) {
        const x = links + t * breite + 18 + n * ((breite - 24) / 4);
        for (const ys of systeme) {
          const a = ys - 3.5 * (naechste() % 8);
          const b = a - 3.5 * (2 + (naechste() % 3));
          z.push(kreis(x, a, 3.4), kreis(x + 1, b, 3.4));
          z.push(`0.8 w ${x + 3.4} ${a} m ${x + 3.4} ${a + 22} l S`);
        }
      }
    }
    z.push(`BT /F1 10 Tf ${links + 4} ${y0 - 42} Td (Ein ge - dach - ter Text zu Takt ${takt}) Tj ET`);
    takt += 3;
  }
  z.push(`BT /F1 9 Tf 290 40 Td (${nr}) Tj ET`);
  return z.join('\n');
}

export function testnotenPdf() {
  const objekte = [];
  const inhalte = [1, 2].map(seitenInhalt);
  objekte[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objekte[2] = '<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >>';
  objekte[3] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 7 0 R >> >> /Contents 5 0 R >>';
  objekte[4] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 7 0 R >> >> /Contents 6 0 R >>';
  objekte[5] = `<< /Length ${inhalte[0].length} >>\nstream\n${inhalte[0]}\nendstream`;
  objekte[6] = `<< /Length ${inhalte[1].length} >>\nstream\n${inhalte[1]}\nendstream`;
  objekte[7] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';
  let pdf = '%PDF-1.4\n';
  const stellen = [];
  for (let i = 1; i < objekte.length; i++) {
    stellen[i] = pdf.length;
    pdf += `${i} 0 obj\n${objekte[i]}\nendobj\n`;
  }
  const xref = pdf.length;
  pdf += `xref\n0 ${objekte.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < objekte.length; i++) pdf += `${String(stellen[i]).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objekte.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
}
