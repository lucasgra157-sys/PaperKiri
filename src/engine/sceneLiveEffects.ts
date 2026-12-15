import { PAL, cutEdge, ell, rr, starP } from './paperCraft';
import type { LayoutMode } from './types';

export function drawSceneLiveEffects(
  cx: CanvasRenderingContext2D,
  bgIdx: number,
  layout: LayoutMode,
  amb: number,
  t: number
) {
  const isWide = layout === 'youtube16x9';
  const cw = isWide ? 1920 : 1080;
  const ch = isWide ? 1080 : 1920;

  // 3: Jardim — borboletas de papel voando + pétalas caindo
  if (bgIdx === 3) {
    for (let i = 0; i < 4; i++) {
      const bx = cw * (0.18 + i * 0.22) + Math.sin(amb * (0.9 + i * 0.2) + i) * 110;
      const by = ch * (0.24 + (i % 2) * 0.22) + Math.cos(amb * 1.4 + i * 2) * 48;
      const flap = 0.55 + 0.45 * Math.sin(amb * 9 + i * 1.7);
      cx.save();
      cx.translate(bx, by);
      cx.rotate(Math.sin(amb + i) * 0.2);
      cx.fillStyle = [PAL.pink, PAL.butter, PAL.sky, '#E6B8FF'][i];
      cx.beginPath();
      cx.ellipse(-12 * flap, 0, 14 * flap, 18, -0.3, 0, Math.PI * 2);
      cx.ellipse(12 * flap, 0, 14 * flap, 18, 0.3, 0, Math.PI * 2);
      cx.fill();
      cx.restore();
    }
    for (let i = 0; i < 10; i++) {
      const px = ((i * 193 + amb * 34) % (cw + 80)) - 40;
      const py = ((i * 257 + amb * (55 + (i % 3) * 14)) % (ch + 60)) - 30;
      cx.save();
      cx.translate(px, py);
      cx.rotate(amb * 1.2 + i);
      cx.fillStyle = i % 2 ? 'rgba(255,182,193,0.8)' : 'rgba(255,240,245,0.85)';
      cx.fill(ell(0, 0, 11, 6));
      cx.restore();
    }
  }

  // 4: Praia — 4 faixas de ondas de tesoura deslizando em parallax
  if (bgIdx === 4) {
    const seaTop = isWide ? 600 : 1090;
    const cols = ['#4FC3F7', '#29B6F6', '#03A9F4', '#81D4FA'];
    for (let layer = 0; layer < 4; layer++) {
      const yBase = seaTop + layer * 42;
      const speed = (layer % 2 === 0 ? 1 : -1) * (24 + layer * 14);
      const shift = ((amb * speed) % 160) - 160;
      cx.save();
      const p = new Path2D();
      p.moveTo(-160, yBase + 220);
      p.lineTo(-160, yBase);
      for (let x = shift - 160; x <= cw + 200; x += 80) {
        p.quadraticCurveTo(x + 40, yBase - 24, x + 80, yBase);
      }
      p.lineTo(cw + 200, yBase + 220);
      p.closePath();
      cx.fillStyle = cols[layer];
      cx.fill(p);
      cutEdge(cx, p, { lw: 2, line: 'rgba(255,255,255,0.65)' });
      cx.restore();
    }
  }

  // 5: Castelo — bandeirinhas douradas tremulando nas torres rosa
  if (bgIdx === 5) {
    const towers = isWide ? [260, 500, 1420, 1660] : [140, 320, 760, 940];
    for (let i = 0; i < towers.length; i++) {
      const tx = towers[i];
      const topY = (isWide ? (i % 2 ? 320 : 410) : i % 2 ? 680 : 780) - 140;
      const wave = Math.sin(amb * 6 + i * 1.4) * 10;
      cx.save();
      cx.strokeStyle = PAL.goldD;
      cx.lineWidth = 4;
      cx.beginPath();
      cx.moveTo(tx, topY);
      cx.lineTo(tx, topY - 48);
      cx.stroke();
      const flag = new Path2D();
      flag.moveTo(tx, topY - 46);
      flag.quadraticCurveTo(tx + 32, topY - 40 + wave, tx + 62, topY - 34);
      flag.lineTo(tx, topY - 18);
      flag.closePath();
      cx.fillStyle = PAL.gold;
      cx.fill(flag);
      cx.restore();
    }
  }

  // 6: Fundo do Mar — bolhas subindo
  if (bgIdx === 6) {
    for (let i = 0; i < 16; i++) {
      const bx = ((i * 151) % (cw - 80)) + 40 + Math.sin(amb * 1.5 + i) * 26;
      const by = ch - (((amb * (50 + (i % 4) * 18) + i * 140) % (ch + 80)) - 40);
      const r = 8 + (i % 4) * 5;
      cx.save();
      cx.strokeStyle = 'rgba(255,255,255,0.7)';
      cx.fillStyle = 'rgba(255,255,255,0.22)';
      cx.lineWidth = 2.4;
      cx.beginPath();
      cx.arc(bx, by, r, 0, Math.PI * 2);
      cx.fill();
      cx.stroke();
      cx.restore();
    }
  }

  // 7: Natal — flocos simétricos caindo girando + fumaça da chaminé em espirais
  if (bgIdx === 7) {
    const chx = isWide ? 1640 : 880;
    const chy = isWide ? 620 : 1220;
    for (let i = 0; i < 6; i++) {
      const p = ((amb * 0.4 + i / 6) % 1);
      const sy = chy - p * 260;
      const sx = chx + Math.sin(p * 12 + i) * 24;
      cx.save();
      cx.globalAlpha = (1 - p) * 0.55;
      cx.fillStyle = '#FFFDF7';
      cx.beginPath();
      cx.arc(sx, sy, 12 + p * 24, 0, Math.PI * 2);
      cx.fill();
      cx.restore();
    }
    for (let i = 0; i < 14; i++) {
      const fx = ((i * 167) % cw) + Math.sin(amb + i) * 30;
      const fy = ((i * 193 + amb * (48 + (i % 3) * 16)) % (ch + 60)) - 30;
      cx.save();
      cx.translate(fx, fy);
      cx.rotate(amb * 1.4 + i);
      cx.strokeStyle = 'rgba(255,255,255,0.85)';
      cx.lineWidth = 2.4;
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3;
        cx.beginPath();
        cx.moveTo(-Math.cos(a) * 14, -Math.sin(a) * 14);
        cx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14);
        cx.stroke();
      }
      cx.restore();
    }
  }

  // 8: Palco de Teatro — holofotes cruzando + luzinhas piscando
  if (bgIdx === 8) {
    cx.save();
    for (let s = -1; s <= 1; s += 2) {
      cx.save();
      cx.translate(cw / 2 + s * (cw * 0.28), -20);
      cx.rotate(s * (-0.34 + Math.sin(amb * 1.1) * 0.14));
      const beam = cx.createLinearGradient(0, 0, 0, ch * 0.9);
      beam.addColorStop(0, 'rgba(255,244,180,0.22)');
      beam.addColorStop(1, 'rgba(255,244,180,0)');
      cx.fillStyle = beam;
      cx.beginPath();
      cx.moveTo(-40, 0);
      cx.lineTo(40, 0);
      cx.lineTo(240, ch);
      cx.lineTo(-240, ch);
      cx.closePath();
      cx.fill();
      cx.restore();
    }
    const step = isWide ? 110 : 88;
    const activeMod = Math.floor(amb * 4) % 3;
    for (let i = 0; i * step + 120 < cw - 120; i++) {
      const bx = 120 + i * step;
      const lit = i % 3 === activeMod;
      cx.fillStyle = lit ? '#FFE45E' : 'rgba(255,228,94,0.3)';
      cx.beginPath();
      cx.arc(bx, 42, lit ? 11 : 8, 0, Math.PI * 2);
      cx.fill();
    }
    cx.restore();
  }

  // 9: Espaço — estrelas piscando
  if (bgIdx === 9) {
    for (let i = 0; i < 24; i++) {
      const sx = ((i * 181 + 73) % (cw - 80)) + 40;
      const sy = ((i * 239 + 41) % (ch * 0.72)) + 40;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(amb * 2.4 + i));
      cx.save();
      cx.globalAlpha = tw;
      cx.fillStyle = i % 4 === 0 ? '#FFE45E' : '#FFFFFF';
      cx.fill(starP(sx, sy, 6 + (i % 3) * 4, 2.5, 4, 0));
      cx.restore();
    }
  }

  // 10: Ateliê de Costura — máquina de costura com agulha mexendo + brilho no espelho no final
  if (bgIdx === 10) {
    const mx = isWide ? 1600 : 860;
    const my = isWide ? 820 : 1460;
    cx.save();
    cx.translate(mx, my);
    const body = rr(-95, -56, 190, 96, 16);
    cx.fillStyle = PAL.mint;
    cx.fill(body);
    cutEdge(cx, body, { lw: 2.4 });
    const needleY = Math.sin(amb * 14) * 12;
    cx.strokeStyle = PAL.navy;
    cx.lineWidth = 4;
    cx.beginPath();
    cx.moveTo(-64, -18);
    cx.lineTo(-64, 14 + needleY);
    cx.stroke();
    cx.restore();
    if (t > 48) {
      const mirX = isWide ? 1600 : 860;
      const mirY = isWide ? 490 : 880;
      cx.save();
      cx.globalAlpha = 0.4 + 0.4 * Math.sin(amb * 4);
      cx.fillStyle = '#FFFFFF';
      cx.fill(starP(mirX - 50, mirY - 90, 22, 8, 4, 0));
      cx.restore();
    }
  }

  // 11: Festa Junina — chamas em camadas da fogueira
  if (bgIdx === 11) {
    const bx = isWide ? 1610 : 850;
    const by = isWide ? 830 : 1460;
    const sway = Math.sin(amb * 9) * 14;
    const f1 = new Path2D();
    f1.moveTo(bx - 56, by);
    f1.quadraticCurveTo(bx - 70, by - 90, bx + sway, by - 160);
    f1.quadraticCurveTo(bx + 70, by - 90, bx + 56, by);
    f1.closePath();
    cx.fillStyle = '#FF6B35';
    cx.fill(f1);
    const f2 = new Path2D();
    f2.moveTo(bx - 30, by);
    f2.quadraticCurveTo(bx - 36, by - 60, bx - sway * 0.7, by - 105);
    f2.quadraticCurveTo(bx + 36, by - 60, bx + 30, by);
    f2.closePath();
    cx.fillStyle = '#FFD166';
    cx.fill(f2);
  }

  // 12: Inverno — cristais de neve girando
  if (bgIdx === 12) {
    for (let i = 0; i < 18; i++) {
      const sx = ((i * 197) % cw) + Math.sin(amb + i) * 28;
      const sy = ((i * 223 + amb * (52 + (i % 3) * 18)) % (ch + 60)) - 30;
      cx.save();
      cx.translate(sx, sy);
      cx.rotate(amb * 1.6 + i);
      cx.fillStyle = 'rgba(255,255,255,0.88)';
      cx.fill(starP(0, 0, 12, 5, 6, 0));
      cx.restore();
    }
  }

  // 13: Reino dos Doces — confeitos flutuando
  if (bgIdx === 13) {
    const cols = ['#FF6B9D', '#FFE45E', '#64DFDF', '#A8E6CF'];
    for (let i = 0; i < 16; i++) {
      const sx = ((i * 179) % cw) + Math.sin(amb * 1.3 + i) * 20;
      const sy = ((i * 211 + amb * 42) % (ch + 60)) - 30;
      cx.save();
      cx.translate(sx, sy);
      cx.rotate(amb + i);
      cx.fillStyle = cols[i % 4];
      cx.fill(rr(-10, -4, 20, 8, 4));
      cx.restore();
    }
  }

  // 14: Sala de Aula — aviõezinhos de papel suaves
  if (bgIdx === 14) {
    for (let i = 0; i < 2; i++) {
      const px = ((amb * (90 + i * 30) + i * 700) % (cw + 240)) - 120;
      const py = ch * (0.2 + i * 0.18) + Math.sin(amb * 2 + i) * 32;
      cx.save();
      cx.translate(px, py);
      const plane = new Path2D();
      plane.moveTo(-34, -10);
      plane.lineTo(36, 4);
      plane.lineTo(-22, 16);
      plane.closePath();
      cx.fillStyle = PAL.white;
      cx.fill(plane);
      cutEdge(cx, plane, { lw: 2 });
      cx.restore();
    }
  }

  // 15: Sakura em Tóquio — pétalas de cerejeira caindo suavemente
  if (bgIdx === 15) {
    for (let i = 0; i < 16; i++) {
      const px = ((i * 199 + amb * 42) % (cw + 80)) - 40;
      const py = ((i * 223 + amb * (52 + (i % 3) * 14)) % (ch + 60)) - 30;
      cx.save();
      cx.translate(px, py);
      cx.rotate(amb * 1.4 + i);
      cx.fillStyle = i % 2 ? '#FFAFCC' : '#FFC8DD';
      cx.fill(ell(0, 0, 11, 6));
      cx.restore();
    }
  }

  // 16 & 19: Palácio Hanbok / Reino Dragão — lanternas flutuantes suaves
  if (bgIdx === 16 || bgIdx === 19) {
    for (let i = 0; i < 5; i++) {
      const lx = cw * (0.14 + i * 0.18) + Math.sin(amb + i) * 14;
      const ly = (isWide ? 140 : 220) + Math.cos(amb * 1.3 + i * 2) * 16;
      cx.save();
      cx.fillStyle = i % 2 ? '#FF595E' : '#FFCA3A';
      cx.fill(ell(lx, ly, 26, 34));
      cx.fillStyle = 'rgba(255,244,180,0.45)';
      cx.beginPath();
      cx.arc(lx, ly, 42, 0, Math.PI * 2);
      cx.fill();
      cx.restore();
    }
  }

  // 17: Pelourinho Bahia — fitinhas coloridas balançando + confete
  if (bgIdx === 17) {
    const cols = ['#FF6B9D', '#FFD166', '#4ECDC4', '#A8E6CF'];
    for (let i = 0; i < 12; i++) {
      const rx = ((i * 165) % (cw - 80)) + 40;
      const sway = Math.sin(amb * 3 + i) * 12;
      cx.strokeStyle = cols[i % cols.length];
      cx.lineWidth = 6;
      cx.beginPath();
      cx.moveTo(rx, 0);
      cx.quadraticCurveTo(rx + sway, 90, rx - sway, 175);
      cx.stroke();
    }
  }

  // 18 & 30: Galáxia / Cyberpunk — estrelas cadentes e brilhos neon
  if (bgIdx === 18 || bgIdx === 30) {
    for (let i = 0; i < 18; i++) {
      const sx = ((i * 193 + 50) % (cw - 80)) + 40;
      const sy = ((i * 251 + 40) % (ch * 0.72)) + 40;
      cx.save();
      cx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(amb * 3 + i));
      cx.fillStyle = i % 2 ? '#00F5D4' : '#FF70A6';
      cx.fill(starP(sx, sy, 9, 3.5, 4, 0));
      cx.restore();
    }
  }

  // 21 & 34: Palco K-Pop / Estúdio TV — holofotes neon cruzando + lightsticks piscando
  if (bgIdx === 21 || bgIdx === 34) {
    cx.save();
    for (let s = -1; s <= 1; s += 2) {
      cx.save();
      cx.translate(cw / 2 + s * cw * 0.25, -10);
      cx.rotate(s * (-0.3 + Math.sin(amb * 1.8) * 0.22));
      const g = cx.createLinearGradient(0, 0, 0, ch);
      g.addColorStop(0, s < 0 ? 'rgba(0,245,212,0.22)' : 'rgba(255,0,127,0.22)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      cx.fillStyle = g;
      cx.beginPath();
      cx.moveTo(-36, 0);
      cx.lineTo(36, 0);
      cx.lineTo(230, ch);
      cx.lineTo(-230, ch);
      cx.closePath();
      cx.fill();
      cx.restore();
    }
    cx.restore();
  }

  // 22: Castelo Vampira — morceguinhos de papel voando
  if (bgIdx === 22) {
    for (let i = 0; i < 5; i++) {
      const bx = ((i * 310 + amb * 72) % (cw + 120)) - 60;
      const by = ch * (0.18 + (i % 3) * 0.14) + Math.sin(amb * 3 + i) * 26;
      const flap = Math.sin(amb * 10 + i) * 8;
      cx.save();
      cx.strokeStyle = '#190B28';
      cx.lineWidth = 5;
      cx.beginPath();
      cx.moveTo(bx - 22, by - flap);
      cx.quadraticCurveTo(bx - 8, by - 12, bx, by);
      cx.quadraticCurveTo(bx + 8, by - 12, bx + 22, by - flap);
      cx.stroke();
      cx.restore();
    }
  }

  // 23: Floresta Encantada — vaga-lumes dourados flutuando
  if (bgIdx === 23) {
    for (let i = 0; i < 16; i++) {
      const fx = ((i * 173) % cw) + Math.sin(amb * 1.2 + i) * 44;
      const fy = ((i * 217) % (ch * 0.85)) + Math.cos(amb * 1.4 + i) * 32;
      cx.save();
      cx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(amb * 2.6 + i));
      cx.fillStyle = '#FFE45E';
      cx.beginPath();
      cx.arc(fx, fy, 7, 0, Math.PI * 2);
      cx.fill();
      cx.restore();
    }
  }

  // 25: Ateliê Jornal — tsurus de papel jornal flutuando
  if (bgIdx === 25) {
    for (let i = 0; i < 4; i++) {
      const px = ((amb * (68 + i * 18) + i * 480) % (cw + 220)) - 110;
      const py = ch * (0.18 + (i % 2) * 0.22) + Math.sin(amb * 2 + i) * 24;
      cx.save();
      cx.translate(px, py);
      const wing = new Path2D();
      wing.moveTo(-26, 0);
      wing.lineTo(0, -18);
      wing.lineTo(28, 2);
      wing.lineTo(0, 12);
      wing.closePath();
      cx.fillStyle = '#ECE6D8';
      cx.fill(wing);
      cutEdge(cx, wing, { lw: 1.8 });
      cx.restore();
    }
  }

  // 27: Fogo & Gelo — faíscas à esquerda e flocos à direita
  if (bgIdx === 27) {
    for (let i = 0; i < 10; i++) {
      const sx = ((i * 110) % (cw * 0.45)) + 30;
      const sy = ch - ((amb * 85 + i * 130) % ch);
      cx.fillStyle = 'rgba(255,220,100,0.85)';
      cx.fill(starP(sx, sy, 8, 3, 4, 0));
      const ix = cw * 0.55 + ((i * 110) % (cw * 0.42));
      const iy = (amb * 65 + i * 140) % ch;
      cx.fillStyle = 'rgba(255,255,255,0.85)';
      cx.fill(starP(ix, iy, 9, 4, 6, 0));
    }
  }

  // 32: Parque de Diversões — raios giratórios da roda-gigante
  if (bgIdx === 32) {
    const rx = isWide ? 360 : 280;
    const ry = isWide ? 420 : 680;
    cx.save();
    cx.translate(rx, ry);
    cx.rotate(amb * 0.35);
    cx.strokeStyle = 'rgba(255,92,138,0.55)';
    cx.lineWidth = 4;
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      cx.beginPath();
      cx.moveTo(0, 0);
      cx.lineTo(Math.cos(a) * 188, Math.sin(a) * 188);
      cx.stroke();
      cx.fillStyle = k % 2 ? '#FFE45E' : '#64DFDF';
      cx.fill(rr(Math.cos(a) * 188 - 14, Math.sin(a) * 188 - 12, 28, 24, 6));
    }
    cx.restore();
  }
}
